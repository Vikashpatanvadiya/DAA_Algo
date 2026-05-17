import { useRef, useLayoutEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import './MergeSortTree.css';

export default function MergeSortTree({ nodes, activeId, description }) {
  const containerRef = useRef(null);
  const nodeRefs    = useRef({});
  const [arrows, setArrows] = useState([]);

  // ── Build tree + edge list ─────────────────────────────────────────────────
  const { root, edges } = useMemo(() => {
    if (!nodes || nodes.length === 0) return { root: null, edges: [] };

    const map = {};
    nodes.forEach((n) => { map[n.id] = { ...n, children: [] }; });

    let root = null;
    nodes.forEach((n) => {
      if (n.parentId === null || n.parentId === undefined) {
        root = map[n.id];
      } else if (map[n.parentId]) {
        map[n.parentId].children[n.childIndex] = map[n.id];
      }
    });

    const edges = [];
    function walk(node) {
      if (!node) return;
      node.children.filter(Boolean).forEach((child) => {
        edges.push({ from: node.id, to: child.id });
        walk(child);
      });
    }
    walk(root);

    return { root, edges };
  }, [nodes]);

  // ── Recompute arrows only when tree structure changes ──────────────────────
  const nodeIds = nodes ? nodes.map((n) => n.id).join(',') : '';

  useLayoutEffect(() => {
    if (!containerRef.current || !root || edges.length === 0) {
      setArrows([]);
      return;
    }
    const raf = requestAnimationFrame(() => {
      if (!containerRef.current) return;
      const box = containerRef.current.getBoundingClientRect();
      const next = edges.map(({ from, to }) => {
        const a = nodeRefs.current[from];
        const b = nodeRefs.current[to];
        if (!a || !b) return null;
        const ar = a.getBoundingClientRect();
        const br = b.getBoundingClientRect();
        return {
          key: `${from}-${to}`,
          x1: ar.left + ar.width / 2 - box.left,
          y1: ar.bottom - box.top,
          x2: br.left + br.width / 2 - box.left,
          y2: br.top  - box.top,
        };
      }).filter(Boolean);
      setArrows(next);
    });
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeIds]);

  if (!root) return null;

  // ── Render one node + its subtree ──────────────────────────────────────────
  function renderNode(node) {
    if (!node) return null;
    const isActive = node.id === activeId;
    const isMerged = node.phase === 'merged';
    const kids     = node.children.filter(Boolean);
    const hl       = node.highlights || {};

    return (
      <div className="ms-col" key={node.id}>
        <div className="ms-node-row">
          <motion.div
            ref={(el) => { nodeRefs.current[node.id] = el; }}
            className={[
              'ms-node',
              isMerged ? 'ms-node--merged' : 'ms-node--divide',
              isActive  ? 'ms-node--active'  : '',
            ].join(' ')}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: isActive ? 1.06 : 1 }}
            transition={{ duration: 0.25 }}
          >
            {node.array.map((val, idx) => {
              // Determine cell highlight class
              let cellClass = 'ms-cell';
              if (node.midMark === idx)  cellClass += ' ms-cell--split';
              if (hl.compare === idx)    cellClass += ' ms-cell--compare';
              if (hl.taken   === idx)    cellClass += ' ms-cell--taken';
              if (hl.placed  === idx)    cellClass += ' ms-cell--placed';

              return (
                <motion.span
                  key={idx}
                  className={cellClass}
                  animate={
                    hl.placed === idx
                      ? { scale: [1, 1.25, 1] }
                      : hl.compare === idx || hl.taken === idx
                      ? { scale: [1, 1.15, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.3 }}
                >
                  {val}
                </motion.span>
              );
            })}
          </motion.div>
        </div>

        {kids.length > 0 && (
          <div className="ms-children">
            {kids.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="ms-wrapper">
      {description && (
        <motion.div
          className="ms-annotation"
          key={description}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="ms-annotation-text">{description}</p>
        </motion.div>
      )}

      <div className="ms-scroll">
        <div className="ms-canvas" ref={containerRef}>
          {/* SVG arrows — behind nodes */}
          <svg className="ms-svg" aria-hidden="true">
            {arrows.map(({ key, x1, y1, x2, y2 }) => {
              const cy   = (y1 + y2) / 2;
              const path = `M${x1},${y1} C${x1},${cy} ${x2},${cy} ${x2},${y2}`;
              const pts  = `${x2},${y2} ${x2 - 5},${y2 - 9} ${x2 + 5},${y2 - 9}`;
              return (
                <g key={key}>
                  <path d={path} fill="none" stroke="#94a3b8" strokeWidth="1.8" />
                  <polygon points={pts} fill="#94a3b8" />
                </g>
              );
            })}
          </svg>

          {/* Tree nodes */}
          <div className="ms-tree-root">
            {renderNode(root)}
          </div>
        </div>
      </div>
    </div>
  );
}
