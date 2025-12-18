// dijkstra.js
// Directed graph, multi-factor edge weights, efficient priority queue

class MinHeap {
  constructor() {
    this.heap = [];
  }

  _swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i) { return 2 * i + 1; }
  _right(i) { return 2 * i + 2; }

  push(item) {
    this.heap.push(item);
    this._siftUp(this.heap.length - 1);
  }

  _siftUp(idx) {
    while (idx > 0) {
      const p = this._parent(idx);
      if (this.heap[p].priority <= this.heap[idx].priority) break;
      this._swap(p, idx);
      idx = p;
    }
  }

  pop() {
    if (this.isEmpty()) return null;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (!this.isEmpty()) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  _siftDown(idx) {
    const n = this.heap.length;
    while (true) {
      const l = this._left(idx);
      const r = this._right(idx);
      let smallest = idx;
      if (l < n && this.heap[l].priority < this.heap[smallest].priority) smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority) smallest = r;
      if (smallest === idx) break;
      this._swap(idx, smallest);
      idx = smallest;
    }
  }

  isEmpty() {
    return this.heap.length === 0;
  }
}

/**
 * computeEdgeWeight
 * - edge: { id, from_node, to_node, distance, ... }
 * - trafficMap: map of edgeId -> trafficLevel (default 1)
 * - fuelMap: map of nodeId -> fuelPrice (per-node fuel zone)
 * - vehicleLoad: numeric (global for the route)
 *
 * NOTE: this returns the cost contribution of a single edge.
 * Time-window penalties must be applied once to the total route (not here).
 */
function computeEdgeWeight(edge, trafficMap = {}, fuelMap = {}, vehicleLoad = 0) {
  const distance = Number(edge.distance) || 0;

  // Traffic is per-edge (edge.id)
  const trafficLevel = (trafficMap && trafficMap[edge.id]) != null ? Number(trafficMap[edge.id]) : 1;
  const trafficPenalty = distance * (trafficLevel - 1) * 0.15;
 // scale factor — tweak if needed

  // Fuel price is per-node zone (we use the destination node's fuel price)
  const fuelPrice = (fuelMap && fuelMap[edge.to_node]) != null ? Number(fuelMap[edge.to_node]) : 80;
  const fuelPenalty = fuelPrice * 0.001; // scaled contribution

  // Vehicle load: global, applied per-edge (you can change to per-distance if desired)
  const loadPenalty = Number(vehicleLoad || 0) * 0.02;

  // Make sure weight is non-negative
  const w = distance + trafficPenalty + fuelPenalty + loadPenalty;
  return Math.max(0, w);
}

/**
 * runDijkstra (directed)
 *
 * - startId, targetId: node ids
 * - vehicleLoad: numeric
 * - timeWindow: { from: <hour 0-23>, to: <hour 0-23>, penalty: <numeric> }
 *      If timeWindow is provided and current hour is outside, time penalty is added ONCE to final cost.
 *      Default penalty is 50 if not set and out of window.
 * - nodes: array of nodes { id, ... }
 * - edges: array of edges { id, from_node, to_node, distance, ... }  // directed
 * - trafficMap: object map edgeId -> trafficLevel
 * - fuelMap: object map nodeId -> fuelPrice
 *
 * Returns: { path: [nodeIds], edgeIds: [edgeIds], cost: numeric, distance: numeric }
 */
function runDijkstra(startId, targetId, vehicleLoad = 0, timeWindow = null, nodes = [], edges = [], trafficMap = {}, fuelMap = {}) {
  // Basic validation
  const nodeSet = new Set(nodes.map(n => n.id));
  if (!nodeSet.has(startId)) throw new Error(`startId ${startId} not found in nodes`);
  if (!nodeSet.has(targetId)) throw new Error(`targetId ${targetId} not found in nodes`);

  // Build adjacency list for directed graph
  const adj = new Map();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    if (!adj.has(e.from_node)) adj.set(e.from_node, []);
    adj.get(e.from_node).push(e);
    // directed: do NOT create reverse edges automatically
  });

  // Prepare Dijkstra structures
  const dist = new Map();
  const prev = new Map(); // prev node and edge used to reach the node
  const visited = new Set();
  nodes.forEach(n => dist.set(n.id, Infinity));
  dist.set(startId, 0);

  // Min-heap priority queue storing { nodeId, priority }
  const heap = new MinHeap();
  heap.push({ nodeId: startId, priority: 0 });

  while (!heap.isEmpty()) {
    const top = heap.pop();
    if (!top) break;
    const u = top.nodeId;

    // Skip stale heap entries
    if (visited.has(u)) continue;
    // If popped distance is larger than stored, skip (stale)
    if (top.priority > dist.get(u)) continue;

    visited.add(u);
    if (u === targetId) break;

    const neighbors = adj.get(u) || [];
    for (const edge of neighbors) {
      const v = edge.to_node;
      if (visited.has(v)) continue;

      const w = computeEdgeWeight(edge, trafficMap, fuelMap, vehicleLoad);
      const alt = dist.get(u) + w;

      if (alt < dist.get(v)) {
        dist.set(v, alt);
        prev.set(v, { from: u, edgeId: edge.id });
        heap.push({ nodeId: v, priority: alt });
      }
    }
  }

  // If target unreachable
  if (!prev.has(targetId) && startId !== targetId) {
    return { path: [], edgeIds: [], cost: Infinity, distance: 0 };
  }

  // Reconstruct path
  const pathNodes = [];
  const pathEdges = [];
  let cur = targetId;
  let totalDistance = 0;
  while (true) {
    pathNodes.push(cur);
    if (cur === startId) break;
    const p = prev.get(cur);
    if (!p) break; // defensive
    pathEdges.push(p.edgeId);
    const edge = edges.find(e => e.id === p.edgeId);
    if (edge) totalDistance += Number(edge.distance) || 0;
    cur = p.from;
  }
  pathNodes.reverse();
  pathEdges.reverse();

  // Final cost: dist[target] + optional single time penalty (if outside window)
  let finalCost = dist.get(targetId);
  if (!Number.isFinite(finalCost)) finalCost = Infinity;

  // Handle time-window penalty ONCE
  if (timeWindow && timeWindow.from != null && timeWindow.to != null) {
    const nowH = new Date().getHours();
    const from = Number(timeWindow.from);
    const to = Number(timeWindow.to);
    const inWindow = (from <= to) ? (nowH >= from && nowH <= to) : (nowH >= from || nowH <= to);
    if (!inWindow) {
      const penalty = (timeWindow.penalty != null) ? Number(timeWindow.penalty) : 50;
      finalCost = (finalCost === Infinity) ? Infinity : finalCost + penalty;
    }
  }

  return {
    path: pathNodes,
    edgeIds: pathEdges,
    cost: Number(finalCost.toFixed(2)),
    distance: Number(totalDistance.toFixed(2))
  };
}

module.exports = { runDijkstra, computeEdgeWeight };
