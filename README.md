# neo4j-d3v4

## Neo4j accessed via the official JavaScript driver, plugged into a D3 force simulation

A proof of concept for anyone wishing to visualize their Neo4j graphs with a pure
JavaScript solution: no build step, no server-side code.

Current versions: [neo4j-driver](https://github.com/neo4j/neo4j-javascript-driver) 6.3.2,
D3 7.9.2, tested against Neo4j 2026.10. The repo name is historical: it started on D3 v4.

[Live preview on GitHub Pages](https://fancellu.github.io/neo4j-d3v4/) (sample data, no database needed)

### renderer.js

Uses the D3 v7 force simulation, with labelled, directed edges, drag, zoom and pan.
Nodes are coloured by label. The main entry point is:

```javascript
setup(links, nodes)
```

- `nodes`: `[{ id, name, label, title }]`. `label` may be a string or an array of labels;
  `title` (optional) is shown on hover.
- `links`: `[{ source, target, type }]`, where `source` and `target` are node ids.

### index.html

The page GitHub Pages serves. Doesn't access Neo4j. Instead it loads the graph from `standalone.json` and passes it to renderer.js.

### neo4jQuery.js

Uses the driver to fetch nodes and the relationships between them in a single query
(`driver.executeQuery`), so both come from the same snapshot. `getGraph()` resolves to
`{ nodes, links }`.

Edit `NEO4J_CONFIG` at the top of the file for your URL, user, password, database and the
maximum number of nodes to fetch (default 300). The credentials are visible to anyone who
can load the page, so use a read-only user.

### live.html

Queries Neo4j via neo4jQuery.js and passes the result to renderer.js:

```javascript
getGraph().then(({ links, nodes }) => setup(links, nodes));
```

## Running locally

Start Neo4j in Docker and load the sample graph:

```sh
docker run -d --name neo4j-d3v4 -p 7474:7474 -p 7687:7687 -e NEO4J_AUTH=neo4j/password123 neo4j:latest
docker exec -i neo4j-d3v4 cypher-shell -u neo4j -p password123 < seed.cypher
```

Then serve the folder with any static server and open `live.html`:

```sh
npx serve          # or: python -m http.server
```

`live.html` also works opened straight from disk. `index.html` doesn't, because
browsers block `fetch` from `file://` URLs.
