// Sample graph matching standalone.json. Load it with:
//   docker exec -i neo4j-d3v4 cypher-shell -u neo4j -p password123 < seed.cypher
MERGE (peter:Person {name: "Peter"})
MERGE (michael:Person {name: "Michael"})
MERGE (neo:Database {name: "Neo4j"})
MERGE (graphdb:Database {name: "Graph Database"})
MERGE (peter)-[:KNOWS {since: 2010}]->(michael)
MERGE (peter)-[:FOUNDED]->(neo)
MERGE (michael)-[:WORKS_ON]->(neo)
MERGE (neo)-[:IS_A]->(graphdb);
