// Force-directed graph renderer for D3 v7.
//
// setup(links, nodes) draws into the first <svg> on the page.
//   nodes: [{ id, name, label, title? }]   label may be a string or an array of labels
//   links: [{ source, target, type }]      source/target are node ids

function setup(links, nodes) {
    const svg = d3.select("svg");
    const width = svg.node().clientWidth || +svg.attr("width");
    const height = svg.node().clientHeight || +svg.attr("height");

    const labelText = d => Array.isArray(d.label) ? d.label.join(":") : (d.label || "");
    const colors = d3.scaleOrdinal(d3.schemeCategory10);

    svg.selectAll("*").remove();

    svg.append("defs").append("marker")
        .attr("id", "arrowhead")
        .attr("viewBox", "-0 -5 10 10")
        .attr("refX", 13)
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 13)
        .attr("markerHeight", 13)
        .append("path")
        .attr("d", "M 0,-5 L 10 ,0 L 0,5")
        .attr("fill", "#999")
        .style("stroke", "none");

    // Everything is drawn inside one group so the whole graph can be zoomed and panned.
    const container = svg.append("g");
    svg.call(d3.zoom()
        .scaleExtent([0.1, 8])
        .on("zoom", event => container.attr("transform", event.transform)));

    const link = container.selectAll(".link")
        .data(links)
        .join("line")
        .attr("class", "link")
        .attr("marker-end", "url(#arrowhead)");

    link.append("title").text(d => d.type);

    const edgepaths = container.selectAll(".edgepath")
        .data(links)
        .join("path")
        .attr("class", "edgepath")
        .attr("fill-opacity", 0)
        .attr("stroke-opacity", 0)
        .attr("id", (d, i) => "edgepath" + i)
        .style("pointer-events", "none");

    const edgelabels = container.selectAll(".edgelabel")
        .data(links)
        .join("text")
        .attr("class", "edgelabel")
        .attr("font-size", 10)
        .attr("fill", "#aaa")
        .style("pointer-events", "none");

    edgelabels.append("textPath")
        .attr("href", (d, i) => "#edgepath" + i)
        .attr("startOffset", "50%")
        .style("text-anchor", "middle")
        .text(d => d.type);

    const node = container.selectAll(".node")
        .data(nodes)
        .join("g")
        .attr("class", "node")
        .call(d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended));

    node.append("circle")
        .attr("r", 8)
        .style("fill", d => colors(labelText(d)));

    node.append("title").text(d => d.title || d.id);

    const text = node.append("text");
    text.append("tspan").attr("x", 0).attr("dy", "1.2em").text(d => d.name);
    text.append("tspan").attr("x", 0).attr("dy", "1.2em").attr("font-style", "italic").text(labelText);

    const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(d => d.id).distance(200))
        .force("charge", d3.forceManyBody())
        .force("center", d3.forceCenter(width / 2, height / 2))
        .on("tick", ticked);

    function ticked() {
        link
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);

        node.attr("transform", d => `translate(${d.x}, ${d.y})`);

        edgepaths.attr("d", d => `M ${d.source.x} ${d.source.y} L ${d.target.x} ${d.target.y}`);

        // Keep edge labels upright when the edge points right-to-left.
        edgelabels.attr("transform", function (d) {
            if (d.target.x < d.source.x) {
                const bbox = this.getBBox();
                const rx = bbox.x + bbox.width / 2;
                const ry = bbox.y + bbox.height / 2;
                return `rotate(180 ${rx} ${ry})`;
            }
            return "rotate(0)";
        });
    }

    function dragstarted(event, d) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }

    function dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }

    function dragended(event, d) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }

    return simulation;
}
