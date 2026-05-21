import { useMemo } from 'react';
import { motion } from 'framer-motion';
import './BTreeViz.css';

function computeLayout(root) {
  if (!root) return { positions: {}, nodeSizes: {}, viewBox: '0 0 100 100' };

  const nodeWidth = 48;
  const nodeHeight = 30;
  const hGap = 12;
  const vGap = 60;

  const positions = {};
  const nodeSizes = {};

  function getNodeWidth(keyCount) {
    if (keyCount <= 1) return nodeWidth;
    if (keyCount === 2) return nodeWidth + 16;
    return nodeWidth + 32;
  }

  function calculateSubtreeWidth(node) {
    const w = getNodeWidth(node.keys.length);
    if (node.isLeaf || !node.children || node.children.length === 0) {
      return w;
    }
    let childrenWidth = 0;
    for (const child of node.children) {
      childrenWidth += calculateSubtreeWidth(child);
    }
    return Math.max(w, childrenWidth + (node.children.length - 1) * hGap);
  }

  function positionNode(node, x, y, path) {
    const w = getNodeWidth(node.keys.length);
    nodeSizes[path] = { width: w, height: nodeHeight };
    positions[path] = { x, y, width: w, height: nodeHeight };

    if (!node.isLeaf && node.children && node.children.length > 0) {
      const childY = y + vGap;
      const totalChildrenWidth = node.children.reduce((sum, child) => sum + calculateSubtreeWidth(child), 0);
      const gapsWidth = (node.children.length - 1) * hGap;
      let startX = x - (totalChildrenWidth + gapsWidth) / 2;

      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        const childWidth = calculateSubtreeWidth(child);
        const childX = startX + childWidth / 2;
        positionNode(child, childX, childY, `${path}-${i}`);
        startX += childWidth + hGap;
      }
    }
  }

  const rootWidth = calculateSubtreeWidth(root);
  positionNode(root, rootWidth / 2 + 40, 40, '0');

  const allPositions = Object.values(positions);
  if (allPositions.length === 0) return { positions: {}, nodeSizes: {}, viewBox: '0 0 100 100' };

  const minX = Math.min(...allPositions.map(p => p.x - p.width / 2));
  const maxX = Math.max(...allPositions.map(p => p.x + p.width / 2));
  const maxY = Math.max(...allPositions.map(p => p.y + p.height / 2));

  const padding = 30;
  return {
    positions,
    nodeSizes,
    viewBox: `0 0 ${maxX - minX + padding * 2} ${maxY + padding}`,
  };
}

function extractNodesAndEdges(node, path = '0') {
  if (!node) return { nodes: [], edges: [] };
  
  const result = [{
    id: path,
    keys: [...node.keys],
    isLeaf: node.isLeaf,
  }];

  const edges = [];

  if (!node.isLeaf && node.children && node.children.length > 0) {
    for (let i = 0; i < node.children.length; i++) {
      const childPath = `${path}-${i}`;
      edges.push({ fromId: path, toId: childPath });
      const childResult = extractNodesAndEdges(node.children[i], childPath);
      result.push(...childResult.nodes);
      edges.push(...childResult.edges);
    }
  }

  return { nodes: result, edges };
}

export default function BTreeViz({ step }) {
  const tree = step?.tree;

  const { nodes, edges, layout } = useMemo(() => {
    if (!tree) return { nodes: [], edges: [], layout: null };

    const { nodes: allNodes, edges: allEdges } = extractNodesAndEdges(tree);
    const computedLayout = computeLayout(tree);
    
    return { nodes: allNodes, edges: allEdges, layout: computedLayout };
  }, [tree]);

  if (!tree || !layout) return null;

  const highlightKey = step.highlightKey;
  const deletedKey = step.deletedKey;

  const viewBoxParts = layout.viewBox.split(' ').map(Number);
  const svgWidth = viewBoxParts[2];
  const svgHeight = viewBoxParts[3];

  return (
    <div className="btree-viz">
      {step.description && (
        <motion.div
          className="btree-annotation"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          key={step.description}
          transition={{ duration: 0.2 }}
        >
          <p className="btree-annotation-text">{step.description}</p>
        </motion.div>
      )}

      <div className="btree-canvas">
        <svg
          className="btree-svg"
          viewBox={layout.viewBox}
          width={svgWidth}
          height={svgHeight}
          role="img"
          aria-label="2-3 Tree visualization"
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="7"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
            </marker>
          </defs>

          {edges.map((edge, i) => {
            const fromPos = layout.positions[edge.fromId];
            const toPos = layout.positions[edge.toId];
            if (!fromPos || !toPos) return null;

            return (
              <line
                key={`edge-${edge.fromId}-${edge.toId}`}
                x1={fromPos.x}
                y1={fromPos.y + fromPos.height / 2}
                x2={toPos.x}
                y2={toPos.y - toPos.height / 2}
                className="btree-edge"
                markerEnd="url(#arrowhead)"
              />
            );
          })}

          {nodes.map((node) => {
            const pos = layout.positions[node.id];
            if (!pos) return null;

            const nodeSize = layout.nodeSizes[node.id];
            const isHighlighted = highlightKey !== undefined && node.keys.includes(highlightKey);
            const isDeleted = deletedKey !== undefined && node.keys.includes(deletedKey);

            return (
              <g key={node.id} transform={`translate(${pos.x - nodeSize.width / 2}, ${pos.y - nodeSize.height / 2})`}>
                <motion.rect
                  width={nodeSize.width}
                  height={nodeSize.height}
                  rx="6"
                  className={`btree-node${isHighlighted ? ' btree-node--highlight' : ''}${isDeleted ? ' btree-node--deleted' : ''}`}
                  initial={false}
                  animate={{
                    scale: isHighlighted || isDeleted ? 1.08 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                />

                {node.keys.length === 2 && (
                  <line
                    x1={nodeSize.width / 2}
                    y1="4"
                    x2={nodeSize.width / 2}
                    y2={nodeSize.height - 4}
                    className="btree-divider"
                  />
                )}
                
                {node.keys.length === 3 && (
                  <>
                    <line
                      x1={nodeSize.width / 3}
                      y1="4"
                      x2={nodeSize.width / 3}
                      y2={nodeSize.height - 4}
                      className="btree-divider"
                    />
                    <line
                      x1={(nodeSize.width * 2) / 3}
                      y1="4"
                      x2={(nodeSize.width * 2) / 3}
                      y2={nodeSize.height - 4}
                      className="btree-divider"
                    />
                  </>
                )}

                {node.keys.map((key, ki) => {
                  let keyX;
                  if (node.keys.length === 1) {
                    keyX = nodeSize.width / 2;
                  } else if (node.keys.length === 2) {
                    keyX = ki === 0 ? nodeSize.width / 4 : (nodeSize.width * 3) / 4;
                  } else {
                    keyX = (nodeSize.width * (ki + 1)) / 4;
                  }
                  const isKeyHighlighted = highlightKey === key;
                  const isKeyDeleted = deletedKey === key;

                  return (
                    <text
                      key={`${node.id}-key-${ki}`}
                      x={keyX}
                      y={nodeSize.height / 2 + 1}
                      className={`btree-key${isKeyHighlighted ? ' btree-key--highlight' : ''}${isKeyDeleted ? ' btree-key--deleted' : ''}`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {key}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
