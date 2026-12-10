// Reads a graph from Neo4j with the official JavaScript driver (6.x).
//
// Edit NEO4J_CONFIG for your server. These credentials are visible to anyone
// who can load the page, so use a read-only user.

const NEO4J_CONFIG = {
    url: "bolt://localhost:7687",
    user: "neo4j",
    password: "password123",
    database: undefined,   // undefined = the server's default database
    limit: 300             // maximum number of nodes to fetch
};

// Fetches up to NEO4J_CONFIG.limit nodes and the relationships between them in a
// single query, so nodes and links always come from the same snapshot.
const GRAPH_QUERY = `
MATCH (n)
WITH n LIMIT $limit
WITH collect(n) AS nodes
RETURN nodes,
       reduce(acc = [], n IN nodes | acc + [(n)-[r]->(m) WHERE m IN nodes | r]) AS rels
`;

// Picks a short caption for a node from its properties.
function nodeCaption(properties, fallback) {
    for (const key of ["name", "title", "caption", "id"]) {
        if (properties[key] != null) return String(properties[key]);
    }
    const firstString = Object.values(properties).find(v => typeof v === "string");
    return firstString !== undefined ? firstString : fallback;
}

// One "key: value" line per property, for the node's hover tooltip.
function propertiesText(properties) {
    return Object.entries(properties)
        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
        .join("\n");
}

// Resolves to { nodes, links } in the shape renderer.js's setup() expects.
async function getGraph(config = NEO4J_CONFIG) {
    const driver = neo4j.driver(
        config.url,
        neo4j.auth.basic(config.user, config.password),
        { disableLosslessIntegers: true }   // return plain JS numbers instead of Integer objects
    );
    try {
        const { records } = await driver.executeQuery(
            GRAPH_QUERY,
            { limit: neo4j.int(config.limit) },
            { database: config.database, routing: neo4j.routing.READ }
        );
        const record = records[0];
        const nodes = record.get("nodes").map(n => ({
            id: n.elementId,
            name: nodeCaption(n.properties, n.labels.join(":")),
            label: n.labels,
            title: propertiesText(n.properties)
        }));
        const links = record.get("rels").map(r => ({
            source: r.startNodeElementId,
            target: r.endNodeElementId,
            type: r.type
        }));
        return { nodes, links };
    } finally {
        await driver.close();
    }
}
