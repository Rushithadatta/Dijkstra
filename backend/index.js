// index.js - Express server
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const { runDijkstra } = require('./dijkstra');
const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', async (req, res) => {
try {
const result = await db.pool.query('SELECT NOW()');
res.json({ 
status: 'healthy', 
timestamp: result.rows[0].now,
message: 'Backend is running and database is connected'
});
} catch (err) {
res.status(503).json({ 
status: 'unhealthy', 
error: err.message,
message: 'Database connection failed'
});
}
});

// Simple helpers to read nodes/edges and dynamic maps
async function loadGraph() {
const { rows: nodes } = await db.query('SELECT id, name, lat, lng FROM nodes ORDER BY id');
const { rows: edges } = await db.query('SELECT id, from_node, to_node, distance FROM edges ORDER BY id');
const { rows: traffic } = await db.query('SELECT edge_id, traffic_level FROM traffic');
const { rows: fuel } = await db.query('SELECT node_id, fuel_price FROM fuel_zone');
const trafficMap = {};
traffic.forEach(t => { trafficMap[t.edge_id] = t.traffic_level; });
const fuelMap = {};
fuel.forEach(f => { fuelMap[f.node_id] = f.fuel_price; });
return { nodes, edges, trafficMap, fuelMap };
}
app.get('/nodes', async (req, res) => {
	try {
		const { rows } = await db.query('SELECT id, name, lat, lng FROM nodes ORDER BY id');
		res.json(rows);
	} catch (err) {
		console.error('GET /nodes error', err.message || err);
		res.status(500).json({ error: err.message || 'failed to load nodes' });
	}
});

app.get('/graph', async (req, res) => {
	try {
		const graph = await loadGraph();
		res.json(graph);
	} catch (err) {
		console.error('GET /graph error', err.message || err);
		res.status(500).json({ error: err.message || 'failed to load graph' });
	}
});
// New API endpoint: accepts a graph object, start and end IDs
app.post('/api/route', async (req, res) => {
	try {
		const { graph, start, end, vehicleLoad = 0, timeWindow = null } = req.body || {};
		if (!graph || !graph.nodes || !graph.edges || start == null || end == null) {
			return res.status(400).json({ error: 'Request must include graph, start and end' });
		}

		const nodes = graph.nodes || [];
		const edges = graph.edges || [];
		const trafficMap = graph.trafficMap || {};
		const fuelMap = graph.fuelMap || {};

		const result = runDijkstra(start, end, vehicleLoad, timeWindow, nodes, edges, trafficMap, fuelMap);
		res.json(result);
	} catch (err) {
		console.error('api/route error', err.message || err);
		res.status(500).json({ error: err.message || 'server error' });
	}
});
app.post('/route', async (req, res) => {
try {
const { from, to, vehicleLoad = 0, timeWindow } = req.body;
const { nodes, edges, trafficMap, fuelMap } = await loadGraph();
const result = runDijkstra(from, to, vehicleLoad, timeWindow, nodes, edges, trafficMap, fuelMap);
// enrich path with node names
const nodeById = Object.fromEntries(nodes.map(n => [n.id, n.name]));
const pathNames = result.path.map(id => ({ id, name: nodeById[id] }));
res.json({ ...result, pathNames });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'server error' });
}
});
// endpoints to update traffic/fuel for mock realtime
app.put('/traffic/:edgeId', async (req, res) => {
const { edgeId } = req.params;
const { trafficLevel } = req.body;
await db.query('UPDATE traffic SET traffic_level = $1 WHERE edge_id = $2', [trafficLevel, edgeId]);
res.json({ ok: true });
});
app.put('/fuel/:nodeId', async (req, res) => {
const { nodeId } = req.params;
const { fuelPrice } = req.body;
await db.query('UPDATE fuel_zone SET fuel_price = $1 WHERE node_id = $2', [fuelPrice, nodeId]);
res.json({ ok: true });
});
// Mock traffic updater (simulates realtime updates)
setInterval(async () => {
try {
await db.query("UPDATE traffic SET traffic_level = (floor(random()*5)::int + 1)");
} catch (e) {
console.error('mock updater error', e.message);
}
}, 10000);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));