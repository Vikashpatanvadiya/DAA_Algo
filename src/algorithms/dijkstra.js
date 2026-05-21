function makeEdgeKey(from, to) {
  return [from, to].sort().join('::');
}

function cloneGraph(graph) {
  return {
    vertices: [...graph.vertices],
    edges: graph.edges.map((e) => ({ ...e })),
  };
}

export function dijkstraSteps(graph, startVertex) {
  const vertices = [...graph.vertices];
  const n = vertices.length;
  const indexMap = new Map(vertices.map((v, i) => [v, i]));
  const startIdx = indexMap.has(startVertex) ? indexMap.get(startVertex) : 0;

  const dist = Array(n).fill(Infinity);
  const prev = Array(n).fill(-1);
  const visited = Array(n).fill(false);
  const pathEdges = [];
  dist[startIdx] = 0;

  const steps = [];

  function pushStep(desc, extras = {}) {
    steps.push({
      graph: cloneGraph(graph),
      description: desc,
      activeNode: extras.activeNode ?? null,
      activeEdge: extras.activeEdge ?? null,
      candidateEdge: extras.candidateEdge ?? null,
      visited: [...visited],
      dist: [...dist],
      prev: [...prev],
      pathEdges: [...pathEdges],
      variables: {
        current: extras.current ?? '-',
        neighbor: extras.neighbor ?? '-',
        edgeWeight: extras.edgeWeight ?? '-',
        newDist: extras.newDist ?? '-',
        settled: visited.filter(Boolean).length,
      },
    });
  }

  pushStep(
    `Initialize Dijkstra from vertex ${vertices[startIdx]}. Distance to source set to 0, all others are ∞.`,
    { activeNode: startIdx, current: vertices[startIdx] }
  );

  for (let count = 0; count < n; count++) {
    let u = -1;
    let minDist = Infinity;

    for (let v = 0; v < n; v++) {
      if (!visited[v] && dist[v] < minDist) {
        minDist = dist[v];
        u = v;
      }
    }

    if (u === -1 || minDist === Infinity) {
      pushStep(
        `No more reachable vertices. Unreachable: ${vertices.filter((_, i) => !visited[i] && dist[i] === Infinity).join(', ') || 'none'}.`,
        { current: '—', neighbor: '—' }
      );
      break;
    }

    visited[u] = true;

    if (prev[u] !== -1) {
      const edgeKey = makeEdgeKey(vertices[prev[u]], vertices[u]);
      pathEdges.push(edgeKey);
    }

    pushStep(
      `Visit vertex ${vertices[u]} with shortest distance ${dist[u]}. Mark it as settled.`,
      {
        activeNode: u,
        current: vertices[u],
        newDist: dist[u],
        neighbor: '—',
      }
    );

    for (const edge of graph.edges) {
      const vi = edge.from === vertices[u] ? indexMap.get(edge.to)
               : edge.to === vertices[u] ? indexMap.get(edge.from)
               : -1;
      if (vi === -1 || visited[vi]) continue;

      const edgeWeight = edge.weight;
      const newDistVal = dist[u] + edgeWeight;
      const edgeKey = makeEdgeKey(vertices[u], vertices[vi]);

      if (newDistVal < dist[vi]) {
        const oldDistVal = dist[vi];
        dist[vi] = newDistVal;
        prev[vi] = u;

        pushStep(
          `Update distance to ${vertices[vi]}: ${oldDistVal === Infinity ? '∞' : oldDistVal} → ${newDistVal} via ${vertices[u]}.`,
          {
            activeNode: vi,
            candidateEdge: edgeKey,
            current: vertices[u],
            neighbor: vertices[vi],
            edgeWeight,
            newDist: newDistVal,
            oldDist: oldDistVal === Infinity ? '∞' : oldDistVal,
          }
        );
      } else {
        pushStep(
          `Check edge ${vertices[u]}-${vertices[vi]} (weight ${edgeWeight}): current distance ${dist[vi]} ≤ ${newDistVal}, no update needed.`,
          {
            candidateEdge: edgeKey,
            current: vertices[u],
            neighbor: vertices[vi],
            edgeWeight,
            newDist: `${dist[vi]} ≤ ${newDistVal}`,
          }
        );
      }
    }
  }

  const reachable = vertices.filter((_, i) => dist[i] !== Infinity);
  pushStep(
    `Dijkstra complete. Shortest distances from ${vertices[startIdx]}: ${reachable.map((v, i) => `${v}=${dist[indexMap.get(v)]}`).join(', ')}.`,
    { current: 'done' }
  );

  return steps;
}
