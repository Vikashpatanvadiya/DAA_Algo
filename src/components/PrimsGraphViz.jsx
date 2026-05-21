import { motion } from 'framer-motion';

function makeEdgeKey(from, to) {
  return [from, to].sort().join('::');
}

function buildPositions(vertices) {
  const count = Math.max(vertices.length, 1);
  const radius = count <= 4 ? 120 : 150;
  const centerX = 280;
  const centerY = 180;

  return vertices.map((vertex, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      vertex,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });
}

export default function PrimsGraphViz({ step }) {
  if (!step?.graph) return null;

  const { vertices, edges } = step.graph;
  const positions = buildPositions(vertices);
  const posMap = new Map(positions.map((item) => [item.vertex, item]));
  const mstSet = new Set(step.mstEdges || []);

  return (
    <div className="viz-with-annotation">
      {step.description && (
        <motion.div
          className="viz-annotation"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          key={step.description}
          transition={{ duration: 0.25 }}
        >
          <div className="viz-annotation-content">
            <p className="viz-annotation-text">{step.description}</p>
          </div>
        </motion.div>
      )}

      <div className="prims-viz">
        <svg className="prims-svg" viewBox="0 0 560 360" role="img" aria-label="Prim's algorithm graph visualization">
          {edges.map((edge) => {
            const from = posMap.get(edge.from);
            const to = posMap.get(edge.to);
            if (!from || !to) return null;
            const edgeId = makeEdgeKey(edge.from, edge.to);
            const isMST = mstSet.has(edgeId);
            const isActive = step.activeEdge === edgeId;
            const isCandidate = step.candidateEdge === edgeId;
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${edge.weight}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  className={`prims-edge${isMST ? ' prims-edge--mst' : ''}${isActive ? ' prims-edge--active' : ''}${isCandidate ? ' prims-edge--candidate' : ''}`}
                />
                <rect
                  x={mx - 12}
                  y={my - 9}
                  width={24}
                  height={18}
                  rx={4}
                  className="prims-weight-bg"
                />
                <text x={mx} y={my} className="prims-weight" textAnchor="middle" dominantBaseline="middle">
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {positions.map((position, index) => {
            const isDone = step.inMST?.[index];
            const isActive = step.activeNode === index;
            return (
              <g key={position.vertex}>
                <motion.circle
                  cx={position.x}
                  cy={position.y}
                  r="24"
                  className={`prims-node${isDone ? ' prims-node--done' : ''}${isActive ? ' prims-node--active' : ''}`}
                  layout
                />
                <text x={position.x} y={position.y} className="prims-node-label">
                  {position.vertex}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
