import { useRef, useLayoutEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import './QuickSortTree.css';

export default function QuickSortTree({ nodes, activeId, description }) {
  const containerRef = useRef(null);
  const nodeRefs = useRef({});
  const [arrows, setArrows] = useState([]);

  // ── Build tree + edges ─────────────────────────────────────────────────────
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

  // ── SVG arrows — only recompute when tree structure changes ────────────────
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
          y2: br.top - box.top,
        };
      }).filter(Boolean);
      setArrows(next);
    });
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeIds]);

  if (!root) return null;

  // ── Render one node + subtree ──────────────────────────────────────────────
  function renderNode(node) {
    if (!node) return null;

    const isActive = node.id === activeId;
    const isSorted = node.phase === 'sorted';
    const isPivot  = node.role  === 'pivot';
    const isLeft   = node.role  === 'left';
    const isRight  = node.role  === 'right';
    const hl       = node.highlights || {};
    const kids     = node.children.filter(Boolean);
    const isEmpty  = node.array.length === 0;

    let nodeClass = 'qs-node';
    if (isPivot)       nodeClass += ' qs-node--pivot';
    else if (isSorted) nodeClass += ' qs-node--sorted';
    else               nodeClass += ' qs-node--unsorted';
    if (isActive)      nodeClass += ' qs-node--active';
    if (isEmpty)       nodeClass += ' qs-node--empty';

    return (
      <div className="qs-col" key={node.id}>
        <div className="qs-node-row">
          {/* Role label above node */}
          {(isPivot || isLeft || isRight) && (
            <span className={`qs-role-badge qs-role-badge--${isPivot ? 'pivot' : isLeft ? 'left' : 'right'}`}>
              {isPivot ? 'Pivot' : isLeft ? '< pivot' : '≥ pivot'}
            </span>
          )}

          <motion.div
            ref={(el) => { nodeRefs.current[node.id] = el; }}
            className={nodeClass}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: isActive ? 1.06 : 1 }}
            transition={{ duration: 0.25 }}
          >
            {isEmpty ? (
              /* Empty partition placeholder */
              <span className="qs-cell qs-cell--empty">∅</span>
            ) : (
              node.array.map((val, idx) => {
                let cellClass = 'qs-cell';
                if (hl.pivot   === idx)                  cellClass += ' qs-cell--pivot';
                if (hl.compare === idx)                  cellClass += ' qs-cell--compare';
                if ((hl.lessThan || []).includes(idx))   cellClass += ' qs-cell--less';

                return (
                  <motion.span
                    key={idx}
                    className={cellClass}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{
                      opacity: 1,
                      scale: hl.pivot === idx ? [1, 1.2, 1]
                           : hl.compare === idx ? [1, 1.12, 1]
                           : 1,
                    }}
                    transition={{ duration: 0.28 }}
                  >
                    {val}
                  </motion.span>
                );
              })
            )}
          </motion.div>
        </div>

        {kids.length > 0 && (
          <div className="qs-children">
            {kids.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="qs-wrapper">
      {description && (
        <motion.div
          className="qs-annotation"
          key={description}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="qs-annotation-text">{description}</p>
        </motion.div>
      )}

      <div className="qs-scroll">
        <div className="qs-canvas" ref={containerRef}>
          <svg className="qs-svg" aria-hidden="true">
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

          <div className="qs-tree-root">
            {renderNode(root)}
          </div>
        </div>
      </div>
    </div>
  );
}
