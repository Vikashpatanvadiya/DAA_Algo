import { useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import './BSTCanvas.css';

const NODE_R = 28;   // node radius px
const V_GAP  = 90;   // vertical distance between levels (center to center)
const H_GAP  = 20;   // minimum horizontal gap between adjacent nodes

// ─────────────────────────────────────────────────────────────────────────────
// Reingold-Tilford style layout
//   Pass 1: assign a preliminary x to each node (post-order)
//   Pass 2: walk the tree and shift subtrees apart so they don't overlap
//   Pass 3: convert to absolute x positions (pre-order)
// ─────────────────────────────────────────────────────────────────────────────
function layoutTree(root) {
  if (!root) return { positions: new Map(), edges: [], width: 0, height: 0 };

  const UNIT = NODE_R * 2 + H_GAP; // one "slot" width

  // Step 1 — assign preliminary x and modifier
  function firstWalk(node) {
    node._lw = 0; // left contour width
    node._mod = 0;

    if (!node.left && !node.right) {
      node._x = 0;
      return;
    }

    if (node.left)  firstWalk(node.left);
    if (node.right) firstWalk(node.right);

    if (node.left && node.right) {
      // Center parent over children
      node._x = (node.left._x + node.right._x) / 2;
      // Ensure right child is far enough right
      const minSep = UNIT;
      const shift = node.left._x + minSep - node.right._x;
      if (shift > 0) {
        node.right._x += shift;
        node.right._mod += shift;
      }
      node._x = (node.left._x + node.right._x) / 2;
    } else if (node.left) {
      node._x = node.left._x;
    } else {
      node._x = node.right._x;
    }
  }

  // Step 2 — resolve overlaps between subtrees at each depth
  // Collect all nodes by depth, then push apart any that are too close
  function collectByDepth(node, depth, byDepth) {
    if (!node) return;
    if (!byDepth[depth]) byDepth[depth] = [];
    byDepth[depth].push(node);
    collectByDepth(node.left,  depth + 1, byDepth);
    collectByDepth(node.right, depth + 1, byDepth);
  }

  // Step 3 — apply modifiers (pre-order) to get final x
  function secondWalk(node, modSum) {
    if (!node) return;
    node._finalX = node._x + modSum;
    secondWalk(node.left,  modSum + node._mod + (node.left  ? 0 : 0));
    secondWalk(node.right, modSum + node._mod + (node.right ? 0 : 0));
  }

  // Better approach: assign x by in-order traversal index
  // This guarantees no overlaps and correct BST left-right ordering
  let counter = 0;
  function inorderAssign(node) {
    if (!node) return;
    inorderAssign(node.left);
    node._col = counter++;
    inorderAssign(node.right);
  }

  // Assign depth
  function assignDepth(node, d) {
    if (!node) return;
    node._depth = d;
    assignDepth(node.left,  d + 1);
    assignDepth(node.right, d + 1);
  }

  inorderAssign(root);
  assignDepth(root, 0);

  // Now compute x as center of subtree's in-order range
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

  // Build positions map
  const positions = new Map();
  let minX = Infinity;

  function buildPositions(node) {
    if (!node) return;
    const x = node._cx * UNIT;
    const y = node._depth * V_GAP + NODE_R + 24;
    positions.set(node.id, { x, y });
    if (x < minX) minX = x;
    buildPositions(node.left);
    buildPositions(node.right);
  }
  buildPositions(root);

  // Shift all nodes so minimum x = NODE_R + padding
  const PAD = NODE_R + 24;
  const shift = PAD - minX;
  positions.forEach((pos, id) => {
    positions.set(id, { x: pos.x + shift, y: pos.y });
  });

  // Collect edges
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

  // Bounding box
  let maxX = 0, maxY = 0;
  positions.forEach(({ x, y }) => {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  });

  return {
    positions,
    edges,
    width:  maxX + NODE_R + PAD,
    height: maxY + NODE_R + 32,
  };
}

// ── Color map ─────────────────────────────────────────────────────────────────
const COLOR_MAP = {
  green:  { bg: '#16a34a', border: '#15803d', glow: 'rgba(22,163,74,0.5)',   text: '#fff' },
  orange: { bg: '#f59e0b', border: '#d97706', glow: 'rgba(245,158,11,0.5)',  text: '#fff' },
  red:    { bg: '#ef4444', border: '#dc2626', glow: 'rgba(239,68,68,0.5)',    text: '#fff' },
  purple: { bg: '#7c3aed', border: '#6d28d9', glow: 'rgba(124,58,237,0.5)',  text: '#fff' },
  yellow: { bg: '#eab308', border: '#ca8a04', glow: 'rgba(234,179,8,0.5)',    text: '#1e293b' },
  blue:   { bg: '#2563eb', border: '#1d4ed8', glow: 'rgba(37,99,235,0.3)',   text: '#fff' },
  gray:   { bg: '#94a3b8', border: '#64748b', glow: 'rgba(100,116,139,0.2)', text: '#fff' },
};

// AVL default — blue like the reference image
const AVL_DEFAULT_COLOR = {
  bg: 'var(--accent)', border: 'var(--accent)', glow: 'var(--accent-dim)', text: '#fff',
};

const DEFAULT_COLOR = {
  bg: 'var(--accent)', border: 'var(--accent)', glow: 'var(--accent-dim)', text: '#fff',
};

function nodeColor(id, highlight, isAVL) {
  const key = highlight?.[id];
  if (key) return COLOR_MAP[key];
  return isAVL ? AVL_DEFAULT_COLOR : DEFAULT_COLOR;
}

// ── Balance factor helpers ────────────────────────────────────────────────────
function nodeHeight(node) { return node?.height ?? 0; }
function balanceFactor(node) {
  if (!node) return 0;
  return nodeHeight(node.left) - nodeHeight(node.right);
}

// Build a map of id → { bf, height } for all nodes in the tree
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

// ── Component ─────────────────────────────────────────────────────────────────
export default function BSTCanvas({ tree, currentStep, traversalResult, showAVL = false }) {
  const { positions, edges, width, height } = useMemo(() => layoutTree(tree), [tree]);
  const nodes    = useMemo(() => flatNodes(tree), [tree]);
  const avlMeta  = useMemo(() => showAVL ? buildAVLMeta(tree) : new Map(), [tree, showAVL]);
  const highlight = currentStep?.highlight || {};
  const prefersReducedMotion = useReducedMotion();

  const [pan,  setPan]  = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const canvasRef  = useRef(null);
  const dragging   = useRef(false);
  const lastPos    = useRef({ x: 0, y: 0 });

  // Pan
  const onMouseDown = (e) => { dragging.current = true; lastPos.current = { x: e.clientX, y: e.clientY }; };
  const onMouseMove = (e) => {
    if (!dragging.current) return;
    setPan((p) => ({ x: p.x + e.clientX - lastPos.current.x, y: p.y + e.clientY - lastPos.current.y }));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseUp = () => { dragging.current = false; };

  // Zoom
  const onWheel = (e) => {
    e.preventDefault();
    setZoom((z) => Math.min(2.5, Math.max(0.3, z - e.deltaY * 0.001)));
  };
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Reset view when tree changes
  useEffect(() => { setPan({ x: 0, y: 0 }); setZoom(1); }, [tree]);

  const canvasW = Math.max(width,  500);
  const canvasH = Math.max(height, 380);
  const isAnimated = !prefersReducedMotion;

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      className="bst-canvas-wrap"
      ref={canvasRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onDoubleClick={resetViewport}
    >
      {/* Zoom controls */}
      <div className="bst-zoom-controls">
        <button
          className="bst-zoom-btn"
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
        >
          +
        </button>
        <span className="bst-zoom-label">{Math.round(zoom * 100)}%</span>
        <button
          className="bst-zoom-btn"
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.3, z - 0.15))}
        >
          −
        </button>
        <button
          className="bst-zoom-btn"
          type="button"
          aria-label="Reset viewport"
          title="Reset viewport"
          onClick={resetViewport}
        >
          ⊙
        </button>
      </div>

      {/* Empty state */}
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

      {/* Tree canvas */}
      {tree && (
        <div
          className="bst-canvas-inner"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'top center',
            width: canvasW,
            height: canvasH,
          }}
        >
          {/* SVG edges — straight lines, no arrows */}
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
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={isAnimated ? { opacity: 0, pathLength: 0 } : false}
                  animate={{ opacity: 1, pathLength: 1 }}
                  transition={isAnimated ? { duration: 0.28, ease: [0, 0, 0.2, 1] } : { duration: 0 }}
                />
              );
            })}
          </svg>

          {/* Nodes */}
          <AnimatePresence>
            {nodes.map((node) => {
              const pos = positions.get(node.id);
              if (!pos) return null;
              const col      = nodeColor(node.id, highlight, showAVL);
              const isActive = !!highlight[node.id];
              const meta     = avlMeta.get(node.id);
              const bf       = meta?.bf ?? null;
              const bfColor  = bf === null ? null : Math.abs(bf) > 1 ? '#ef4444' : bf !== 0 ? '#64748b' : '#64748b';

              return (
                <motion.div
                  key={node.id}
                  className="bst-node-wrap"
                  data-active={isActive ? 'true' : 'false'}
                  style={{
                    left: pos.x - NODE_R,
                    top: showAVL ? pos.y - NODE_R - 18 : pos.y - NODE_R,
                  }}
                  initial={isAnimated ? { scale: 0.88, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={isAnimated ? { scale: 0.88, opacity: 0 } : undefined}
                  transition={isAnimated ? { type: 'spring', stiffness: 320, damping: 24 } : { duration: 0 }}
                >
                  {/* Balance factor label — shown above node for AVL */}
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

                  {/* Node circle */}
                  <motion.div
                    className="bst-node"
                    style={{
                      width:      NODE_R * 2,
                      height:     NODE_R * 2,
                      background: col.bg,
                      border:     `2.5px solid ${col.border}`,
                      color:      col.text,
                      boxShadow:  isActive
                        ? `0 0 0 4px ${col.glow}, 0 10px 24px rgba(15, 23, 42, 0.12)`
                        : `0 6px 18px rgba(15, 23, 42, 0.08)`,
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

      {/* Step caption */}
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

      {/* Traversal sequence chips */}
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
