CREATE TABLE IF NOT EXISTS nodes (
id SERIAL PRIMARY KEY,
name TEXT NOT NULL,
lat DOUBLE PRECISION,
lng DOUBLE PRECISION
);


CREATE TABLE IF NOT EXISTS edges (
id SERIAL PRIMARY KEY,
from_node INT REFERENCES nodes(id),
to_node INT REFERENCES nodes(id),
distance DOUBLE PRECISION NOT NULL
);


CREATE TABLE IF NOT EXISTS traffic (
id SERIAL PRIMARY KEY,
edge_id INT REFERENCES edges(id),
traffic_level INT DEFAULT 1
);


CREATE TABLE IF NOT EXISTS fuel_zone (
id SERIAL PRIMARY KEY,
node_id INT REFERENCES nodes(id),
fuel_price DOUBLE PRECISION DEFAULT 85
);


-- Seed nodes (simple positions for visualization only)
TRUNCATE TABLE traffic, fuel_zone, edges, nodes RESTART IDENTITY CASCADE;


INSERT INTO nodes (name, lat, lng) VALUES
('Vijayawada', 16.5062, 80.6480),
('Guntur', 16.3067, 80.4365),
('Ongole', 15.5057, 80.0499),
('Nellore', 14.4426, 79.9865),
('Tirupati', 13.6288, 79.4192),
('Kadapa', 14.4674, 78.8242),
('Anantapur', 14.6810, 77.6000),
('Kurnool', 15.8281, 78.0373),
('Vizianagaram', 18.1164, 83.4160),
('Srikakulam', 18.2967, 83.8982),



-- edges (bidirectional assumed by Dijkstra impl)
INSERT INTO edges (from_node, to_node, distance) VALUES
(1, 2, 35),
(2, 3, 110),
(3, 4, 100),
(4, 5, 130),
(5, 6, 140),
(1, 3, 150),
(2, 4, 190),
(3, 5, 220),
(2, 5, 220),
(6, 7, 125),   
(7, 8, 115),  
(8, 2, 220),   
(4, 9, 450),   
(9, 10, 65),   
(10, 5, 480),
(3, 9, 400),  
(2, 10, 500);

-- seed traffic & fuel
INSERT INTO traffic (edge_id, traffic_level)
SELECT id, (floor(random()*5)::int + 1) FROM edges
WHERE id > (SELECT MAX(id) FROM traffic);

INSERT INTO fuel_zone (node_id, fuel_price)
SELECT id, (80 + floor(random()*20)) FROM nodes
WHERE id > (SELECT MAX(node_id) FROM fuel_zone);
