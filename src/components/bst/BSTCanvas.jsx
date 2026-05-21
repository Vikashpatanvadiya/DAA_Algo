import { useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import './BSTCanvas.css';

const NODE_R = 24;
const V_GAP  = 72;
const H_GAP  = 16;

function layoutTree(root) {
  if (!root) return { positions: new Map(), edges: [], width: 0, height: 0 };

  const UNIT = NODE_R * 2 + H_GAP;

  let counter = 0;
  function inorderAssign(node) {
    if (!node) return;
    inorderAssign(node.left);
    node._col = counter++;
    inorderAssign(node.right);
  }

  function assignDepth(node, d) {
    if (!node) return;
    node._depth = d;
    assignDepth(node.left, d + 1);
    assignDepth(node.right, d + 1);
  }

  inorderAssign(root);
  assignDepth(root, 0);

  function subtreeCenter(node) {
    if (!node) return null;
    const lc = subtreeCenter(node.left);
    const rc = subtreeCenter(node.right);
    if (lc === null && rc === null) {
      node._cx = node._col;
    } else if (lc === null) {
      node._cx = rc;
    } else if (rc === null) {
      node._cx = lc;
    } else {
      node._cx = (lc + rc) / 2;
    }
    return node._cx;
  }
  subtreeCenter(root);

  const positions = new Map();
  let minX = Infinity;

  function buildPositions(node) {
    if (!node) return;
    const x = node._cx * UNIT;
    const y = node._depth * V_GAP + NODE_R + 20;
    positions.set(node.id, { x, y });
    if (x < minX) minX = x;
    buildPositions(node.left);
    buildPositions(node.right);
  }
  buildPositions(root);

  const PAD = NODE_R + 20;
  const shift = PAD - minX;
  positions.forEach((pos, id) => {
    positions.set(id, { x: pos.x + shift, y: pos.y });
  });

  const edges = [];
  function collectEdges(node) {
    if (!node) return;
    ['left', 'right'].forEach((side) => {
      const child = node[side];
      if (child) {
        const p = positions.get(node.id);
        const c = positions.get(child.id);
        if (p && c) edges.push({ x1: p.x, y1: p.y, x2: c.x, y2: c.y, id: `${node.id}-${child.id}` });
        collectEdges(child);
      }
    });
  }
  collectEdges(root);

  let maxX = 0, maxY = 0;
  positions.forEach(({ x, y }) => {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  });

  return {
    positions,
    edges,
    width: maxX + NODE_R + PAD,
    height: maxY + NODE_R + 28,
  };
}

const COLOR_MAP = {
  green:  { bg: '#16a34a', border: '#15803d', glow: 'rgba(22,163,74,0.5)',   text: '#fff' },
  orange: { bg: '#f59e0b', border: '#d97706', glow: 'rgba(245,158,11,0.5)',  text: '#fff' },
  red:    { bg: '#ef4444', border: '#dc2626', glow: 'rgba(239,68,68,0.5)',    text: '#fff' },
  purple: { bg: '#7c3aed', border: '#6d28d9', glow: 'rgba(124,58,237,0.5)',  text: '#fff' },
  yellow: { bg: '#eab308', border: '#ca8a04', glow: 'rgba(234,179,8,0.5)',    text: '#1e293b' },
  blue:   { bg: '#2563eb', border: '#1d4ed8', glow: 'rgba(37,99,235,0.3)',   text: '#fff' },
  gray:   { bg: '#94a3b8', border: '#64748b', glow: 'rgba(100,116,139,0.2)', text: '#fff' },
};

const DEFAULT_COLOR = {
  bg: 'var(--accent)', border: 'var(--accent)', glow: 'var(--accent-dim)', text: '#fff',
};

function nodeColor(id, highlight) {
  const key = highlight?.[id];
  if (key) return COLOR_MAP[key];
  return DEFAULT_COLOR;
}

function nodeHeight(node) { return node?.height ?? 0; }
function balanceFactor(node) {
  if (!node) return 0;
  return nodeHeight(node.left) - nodeHeight(node.right);
}

function buildAVLMeta(root) {
  const meta = new Map();
  function walk(node) {
    if (!node) return;
    meta.set(node.id, {
      bf: balanceFactor(node),
      height: node.height ?? 1,
    });
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  return meta;
}

function flatNodes(root) {
  const list = [];
  function walk(node) {
    if (!node) return;
    list.push(node);
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  return list;
}

export default function BSTCanvas({ tree, currentStep, traversalResult, showAVL = false }) {
  const { positions, edges, width, height } = useMemo(() => layoutTree(tree), [tree]);
  const nodes    = useMemo(() => flatNodes(tree), [tree]);
  const avlMeta  = useMemo(() => showAVL ? buildAVLMeta(tree) : new Map(), [tree, showAVL]);
  const highlight = currentStep?.highlight || {};
  const prefersReducedMotion = useReducedMotion();
  const isAnimated = !prefersReducedMotion;

  const canvasW = Math.max(width, 400);
  const canvasH = Math.max(height, 320);

  return (
    <div className="bst-canvas-wrap">
      {!tree && (
        <div className="bst-empty">
          <span className="bst-empty-icon" aria-hidden="true">🌳</span>
          <p className="bst-empty-title">{showAVL ? 'Start shaping your AVL tree' : 'Start building your BST'}</p>
          <p className="bst-empty-copy">
            Add a few values and the canvas will grow into a clearer, step-by-step tree view.
          </p>
          <p className="bst-empty-hint">Try: 50, 30, 70, 20, 40, 60, 80</p>
        </div>
      )}

      {tree && (
        <div
          className="bst-canvas-inner"
          style={{ width: canvasW, height: canvasH }}
        >
          <svg
            className="bst-edges-svg"
            width={canvasW}
            height={canvasH}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          >
            {edges.map(({ x1, y1, x2, y2, id }) => {
              const dx = x2 - x1, dy = y2 - y1;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              const ux = dx / len, uy = dy / len;
              const sx = x1 + ux * (NODE_R + 1);
              const sy = y1 + uy * (NODE_R + 1);
              const ex = x2 - ux * (NODE_R + 1);
              const ey = y2 - uy * (NODE_R + 1);
              return (
                <motion.line
                  key={id}
                  x1={sx}
                  y1={sy}
                  x2={ex}
                  y2={ey}
                  stroke="var(--accent-soft)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={isAnimated ? { opacity: 0, pathLength: 0 } : false}
                  animate={{ opacity: 1, pathLength: 1 }}
                  transition={isAnimated ? { duration: 0.25, ease: [0, 0, 0.2, 1] } : { duration: 0 }}
                />
              );
            })}
          </svg>

          <AnimatePresence>
            {nodes.map((node) => {
              const pos = positions.get(node.id);
              if (!pos) return null;
              const col      = nodeColor(node.id, highlight);
              const isActive = !!highlight[node.id];
              const meta     = avlMeta.get(node.id);
              const bf       = meta?.bf ?? null;
              const bfColor  = bf === null ? null : Math.abs(bf) > 1 ? '#ef4444' : '#64748b';

              return (
                <motion.div
                  key={node.id}
                  className="bst-node-wrap"
                  data-active={isActive ? 'true' : 'false'}
                  style={{
                    left: pos.x - NODE_R,
                    top: showAVL ? pos.y - NODE_R - 16 : pos.y - NODE_R,
                  }}
                  initial={isAnimated ? { scale: 0.88, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={isAnimated ? { scale: 0.88, opacity: 0 } : undefined}
                  transition={isAnimated ? { type: 'spring', stiffness: 320, damping: 24 } : { duration: 0 }}
                >
                  {showAVL && bf !== null && (
                    <motion.span
                      className="bst-bf-label"
                      key={`bf-${node.id}-${bf}`}
                      initial={isAnimated ? { opacity: 0, y: 4 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={isAnimated ? { duration: 0.2 } : { duration: 0 }}
                      style={{ color: bfColor }}
                    >
                      {bf > 0 ? `+${bf}` : bf}
                    </motion.span>
                  )}

                  <motion.div
                    className="bst-node"
                    style={{
                      width:      NODE_R * 2,
                      height:     NODE_R * 2,
                      background: col.bg,
                      border:     `2.5px solid ${col.border}`,
                      color:      col.text,
                      boxShadow:  isActive
                        ? `0 0 0 4px ${col.glow}, 0 8px 20px rgba(15, 23, 42, 0.12)`
                        : `0 4px 14px rgba(15, 23, 42, 0.08)`,
                    }}
                    animate={isAnimated ? { scale: isActive ? 1.08 : 1, y: isActive ? -1 : 0 } : { scale: 1, y: 0 }}
                    transition={isAnimated ? { type: 'spring', stiffness: 320, damping: 24 } : { duration: 0 }}
                    title={showAVL ? `Value: ${node.val} | BF: ${bf} | H: ${meta?.height}` : `Value: ${node.val}`}
                  >
                    <span className="bst-node-val">{node.val}</span>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {currentStep && (
        <motion.div
          className="bst-caption"
          key={currentStep.message}
          initial={isAnimated ? { opacity: 0, y: 6 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={isAnimated ? { duration: 0.2 } : { duration: 0 }}
        >
          {currentStep.message}
        </motion.div>
      )}

      {currentStep?.sequence && currentStep.sequence.length > 0 && (
        <div className="bst-traversal-seq">
          {currentStep.sequence.map((v, i) => (
            <motion.span
              key={i}
              className="bst-seq-chip"
              initial={isAnimated ? { scale: 0 } : false}
              animate={{ scale: 1 }}
              transition={isAnimated ? { delay: i * 0.04 } : { duration: 0 }}
            >
              {v}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}
