import { useMemo } from 'react';
import { motion } from 'framer-motion';
import './GraphViz.css';

const makeEdgeKey = (from, to) => [from, to].sort().join('::');

function buildPositions(vertices, width, height) {
  const count = Math.max(vertices.length, 1);
  const pad = 60;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - pad;

  return vertices.map((_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return {
      vertex: vertices[i],
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  });
}

function getEdgeClass(edgeKey, step, algoType) {
  const mstSet = new Set(step.mstEdges || []);
  const pathSet = new Set(step.pathEdges || []);
  const isCandidate = step.candidateEdge === edgeKey;
  const isActive = step.activeEdge === edgeKey;

  if (algoType === 'dijkstra') {
    if (isActive) return 'gv-edge--active';
    if (isCandidate) return 'gv-edge--candidate';
    if (pathSet.has(edgeKey)) return 'gv-edge--path';
    return 'gv-edge';
  }

  if (mstSet.has(edgeKey)) return 'gv-edge--mst';
  if (isActive) return 'gv-edge--active';
  if (isCandidate) return 'gv-edge--candidate';
  return 'gv-edge';
}

export default function GraphViz({ step, algoType = 'prim' }) {
  if (!step?.graph) return null;

  const { vertices, edges } = step.graph;
  const vCount = Math.max(vertices.length, 1);
  const vbW = Math.max(480, Math.min(800, vCount * 80));
  const vbH = Math.round(vbW * 0.65);

  const positions = useMemo(() => buildPositions(vertices, vbW, vbH), [vertices, vbW, vbH]);
  const posMap = new Map(positions.map((item) => [item.vertex, item]));

  return (
    <div className="gv">
      {step.description && (
        <motion.div
          className="gv-annotation"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          key={step.description}
          transition={{ duration: 0.2 }}
        >
          <p className="gv-annotation-text">{step.description}</p>
        </motion.div>
      )}

      <div className="gv-canvas">
        <svg
          className="gv-svg"
          viewBox={`0 0 ${vbW} ${vbH}`}
          width={vbW}
          height={vbH}
          role="img"
          aria-label={`${algoType} graph visualization`}
        >
          {edges.map((edge) => {
            const from = posMap.get(edge.from);
            const to = posMap.get(edge.to);
            if (!from || !to) return null;
            const edgeId = makeEdgeKey(edge.from, edge.to);
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${edge.weight}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  className={getEdgeClass(edgeId, step, algoType)}
                />
                <rect
                  x={mx - 12}
                  y={my - 9}
                  width={24}
                  height={18}
                  rx={4}
                  className="gv-weight-bg"
                />
                <text x={mx} y={my} className="gv-weight" textAnchor="middle" dominantBaseline="middle">
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {positions.map((position, index) => {
            const isMST = step.inMST?.[index];
            const isVisited = step.visited?.[index];
            const isActive = step.activeNode === index;
            const distVal = step.dist?.[index];

            let nodeClass = 'gv-node';
            if (isActive) nodeClass += ' gv-node--active';
            else if (isMST) nodeClass += ' gv-node--mst';
            else if (isVisited) nodeClass += ' gv-node--visited';

            return (
              <g key={position.vertex}>
                <motion.circle
                  cx={position.x}
                  cy={position.y}
                  r="26"
                  className={nodeClass}
                  initial={false}
                  animate={{ scale: isActive ? 1.12 : 1 }}
                  transition={{ duration: 0.25 }}
                />
                <text
                  x={position.x}
                  y={position.y + 1}
                  className="gv-node-label"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {position.vertex}
                </text>
                {algoType === 'dijkstra' && distVal !== undefined && (
                  <text
                    x={position.x}
                    y={position.y + 20}
                    className={`gv-dist${distVal === Infinity ? ' gv-dist--inf' : ''}`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {distVal === Infinity ? '∞' : distVal}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
