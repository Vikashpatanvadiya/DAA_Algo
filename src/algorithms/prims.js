function makeEdgeKey(from, to) {
  return [from, to].sort().join('::');
}

function cloneGraph(graph) {
  return {
    vertices: [...graph.vertices],
    edges: graph.edges.map((edge) => ({ ...edge })),
  };
}

export function primsSteps(graph, startVertex) {
  const vertices = [...graph.vertices];
  const n = vertices.length;
  const indexMap = new Map(vertices.map((vertex, index) => [vertex, index]));
  const matrix = Array.from({ length: n }, () => Array(n).fill(Infinity));

  for (let i = 0; i < n; i++) matrix[i][i] = 0;
  for (const edge of graph.edges) {
    const u = indexMap.get(edge.from);
    const v = indexMap.get(edge.to);
    if (u == null || v == null) continue;
    matrix[u][v] = edge.weight;
    matrix[v][u] = edge.weight;
  }

  const startIndex = indexMap.has(startVertex) ? indexMap.get(startVertex) : 0;
  const parent = Array(n).fill(-1);
  const key = Array(n).fill(Infinity);
  const inMST = Array(n).fill(false);
  const mstEdges = [];
  let totalWeight = 0;
  key[startIndex] = 0;

  const steps = [];

  function pushStep(description, extras = {}) {
    steps.push({
      graph: cloneGraph(graph),
      description,
      activeNode: extras.activeNode ?? null,
      activeEdge: extras.activeEdge ?? null,
      candidateEdge: extras.candidateEdge ?? null,
      mstEdges: [...mstEdges],
      inMST: [...inMST],
      variables: {
        u: extras.u ?? '-',
        v: extras.v ?? '-',
        minKey: extras.minKey ?? '-',
        selectedEdge: extras.selectedEdge ?? '-',
        totalWeight,
        mstCount: mstEdges.length,
      },
    });
  }

  pushStep(
    `Initialize Prim's Algorithm from ${vertices[startIndex]}. Its key becomes 0, and every other vertex starts with key = INF.`,
    { activeNode: startIndex, u: vertices[startIndex], minKey: 0, iteration: 0 }
  );

  for (let count = 0; count < n; count++) {
    let u = -1;
    let min = Infinity;

    for (let v = 0; v < n; v++) {
      if (!inMST[v] && key[v] < min) {
        min = key[v];
        u = v;
      }
    }

    if (u === -1) {
      pushStep(
        'No more reachable vertices remain, so the graph is disconnected and Prim’s traversal stops here.',
        { iteration: count + 1 }
      );
      break;
    }

    pushStep(
      `Choose vertex ${vertices[u]} because it has the smallest key among vertices not yet in the MST.`,
      { activeNode: u, u: vertices[u], minKey: min === Infinity ? 'INF' : min, iteration: count + 1 }
    );

    inMST[u] = true;

    if (parent[u] !== -1) {
      const chosenEdge = makeEdgeKey(vertices[parent[u]], vertices[u]);
      mstEdges.push(chosenEdge);
      totalWeight += matrix[u][parent[u]];
      pushStep(
        `Add edge ${vertices[parent[u]]}-${vertices[u]} with weight ${matrix[u][parent[u]]} to the MST.`,
        {
          activeNode: u,
          activeEdge: chosenEdge,
          selectedEdge: `${vertices[parent[u]]}-${vertices[u]} (${matrix[u][parent[u]]})`,
          u: vertices[u],
          iteration: count + 1,
        }
      );
    }

    for (let v = 0; v < n; v++) {
      if (matrix[u][v] === 0 || matrix[u][v] === Infinity || inMST[v]) continue;

      const candidate = makeEdgeKey(vertices[u], vertices[v]);
      pushStep(
        `Inspect edge ${vertices[u]}-${vertices[v]} with weight ${matrix[u][v]}.`,
        {
          activeNode: u,
          candidateEdge: candidate,
          u: vertices[u],
          v: vertices[v],
          iteration: count + 1,
        }
      );

      if (matrix[u][v] < key[v]) {
        key[v] = matrix[u][v];
        parent[v] = u;
        pushStep(
          `Update vertex ${vertices[v]}: key becomes ${matrix[u][v]} and parent becomes ${vertices[u]}.`,
          {
            activeNode: v,
            candidateEdge: candidate,
            u: vertices[u],
            v: vertices[v],
            iteration: count + 1,
          }
        );
      }
    }
  }

  const mstSummary = [];
  for (let i = 0; i < n; i++) {
    if (parent[i] !== -1) mstSummary.push(`${vertices[parent[i]]}-${vertices[i]} (${matrix[i][parent[i]]})`);
  }

  pushStep(
    `Prim's Algorithm is complete. The MST edges are ${mstSummary.join(', ')} and the total weight is ${totalWeight}.`,
    {
      iteration: n,
      selectedEdge: mstSummary.join(', ') || '-',
    }
  );

  return steps;
}
