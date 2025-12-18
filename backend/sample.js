const { runDijkstra } = require('./dijkstra');

const nodes = [
  { id: 'A' }, { id: 'B' }, { id: 'C' },{id : 'D'}
];

const edges = [
  { id: 'e1', from_node: 'A', to_node: 'B', distance: 10 },
  { id: 'e2', from_node: 'B', to_node: 'C', distance: 50 },
  { id: 'e3', from_node: 'A', to_node: 'C', distance: 40 },
  { id: 'e4', from_node: 'C', to_node: 'D', distance: 20 },
  {id : 'e5', from_node: 'B', to_node: 'D', distance: 70}
];

const trafficMap = { e1: 1, e2: 2, e3: 2, e4: 3 , e5:0 };
const fuelMap = { A: 80, B: 85, C: 90, D: 50 };

const res = runDijkstra('A', 'D', 200, { from: 9, to: 18, penalty: 30 }, nodes, edges, trafficMap, fuelMap);
console.log(res);
console.log('Path:', res.path);