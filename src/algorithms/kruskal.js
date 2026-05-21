function makeEdgeKey(from, to) {
  return [from, to].sort().join('::');
}

function cloneGraph(graph) {
  return {
    vertices: [...graph.vertices],
    edges: graph.edges.map((e) => ({ ...e })),
  };
}

class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }

  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else { this.parent[rb] = ra; this.rank[ra]++; }
    return true;
  }

  state() {
    return this.parent.map((p, i) => `${i}→${p}`).join(', ');
  }
}

export function kruskalSteps(graph, startVertex) {
  const vertices = [...graph.vertices];
  const n = vertices.length;
  const indexMap = new Map(vertices.map((v, i) => [v, i]));
  const uf = new UnionFind(n);
  const mstEdges = [];
  const inMST = Array(n).fill(false);
  let totalWeight = 0;

  const sortedEdges = [...graph.edges].sort((a, b) => a.weight - b.weight);

  const steps = [];

  function pushStep(desc, extras = {}) {
    steps.push({
      graph: cloneGraph(graph),
      description: desc,
      activeNode: extras.activeNode ?? null,
      activeEdge: extras.activeEdge ?? null,
      candidateEdge: extras.candidateEdge ?? null,
      mstEdges: [...mstEdges],
      inMST: [...inMST],
      totalWeight,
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
    `Initialize Kruskal's Algorithm with ${n} vertices and ${sortedEdges.length} edges. Edges sorted by weight.`,
    { u: '-', v: '-', minKey: '-', selectedEdge: '-' }
  );

  for (let i = 0; i < sortedEdges.length; i++) {
    const edge = sortedEdges[i];
    const ui = indexMap.get(edge.from);
    const vi = indexMap.get(edge.to);
    const edgeId = makeEdgeKey(edge.from, edge.to);

    pushStep(
      `Inspect edge ${edge.from}-${edge.to} with weight ${edge.weight}.`,
      {
        candidateEdge: edgeId,
        u: edge.from,
        v: edge.to,
        minKey: edge.weight,
        selectedEdge: '-',
      }
    );

    if (uf.union(ui, vi)) {
      mstEdges.push(edgeId);
      totalWeight += edge.weight;
      inMST[ui] = true;
      inMST[vi] = true;

      pushStep(
        `Add edge ${edge.from}-${edge.to} to the MST (no cycle). Total weight: ${totalWeight}.`,
        {
          activeEdge: edgeId,
          activeNode: edgeId,
          u: edge.from,
          v: edge.to,
          minKey: edge.weight,
          selectedEdge: `${edge.from}-${edge.to}`,
        }
      );
    } else {
      pushStep(
        `Skip edge ${edge.from}-${edge.to} — it would form a cycle.`,
        {
          candidateEdge: edgeId,
          u: edge.from,
          v: edge.to,
          minKey: edge.weight,
          selectedEdge: '-',
        }
      );
    }

    if (mstEdges.length === n - 1) {
      pushStep(
        `MST complete! All ${n} vertices connected. Total weight: ${totalWeight}.`,
        { u: '-', v: '-', minKey: '-', selectedEdge: `${mstEdges.length} edges added` }
      );
      return steps;
    }
  }

  pushStep(
    `Kruskal's finished. The graph may be disconnected. MST has ${mstEdges.length} edge(s) with total weight ${totalWeight}.`,
    { u: '-', v: '-', minKey: '-', selectedEdge: `${mstEdges.length} edges added` }
  );

  return steps;
}
