import { useRef, useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './InsertionSortViz.css';

/**
 * Insertion Sort grid visualization.
 *
 * Props:
 *   rows        — array of row snapshots
 *   currentRow  — index of the active (live) row
 *   description — step description string
 */
export default function InsertionSortViz({ rows, currentRow, description }) {
  const gridRef  = useRef(null);
  const cellRefs = useRef({});
  const [connectors, setConnectors] = useState([]);

  const rowKey = rows
    ? rows.map((r) => `${r.array.join(',')}-${r.currentIdx}-${r.compareIdx}-${r.shiftingIdx}-${r.insertedIdx}`).join('|')
    : '';

  useLayoutEffect(() => {
    if (!gridRef.current || !rows) { setConnectors([]); return; }

    const raf = requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const box = gridRef.current.getBoundingClientRect();
      const next = [];

      rows.forEach((row, ri) => {
        // Arrow from shifting element to open slot
        if (row.shiftingIdx >= 0 && row.openIdx >= 0) {
          const fromEl = cellRefs.current[`${ri}-${row.shiftingIdx}`];
          const toEl = cellRefs.current[`${ri}-${row.openIdx}`];
          if (fromEl && toEl) {
            const fr = fromEl.getBoundingClientRect();
            const tr = toEl.getBoundingClientRect();
            next.push({
              key: `shift-${ri}`,
              type: 'shift',
              x1: fr.left + fr.width / 2 - box.left,
              x2: tr.left + tr.width / 2 - box.left,
              y1: fr.bottom - box.top,
              cellH: fr.height,
              label: 'shift →',
            });
          }
        }

        // Arrow showing where key is inserted
        if (row.insertedIdx >= 0 && row.currentIdx < 0 && !row.done === false) {
          const insEl = cellRefs.current[`${ri}-${row.insertedIdx}`];
          if (insEl) {
            const ir = insEl.getBoundingClientRect();
            next.push({
              key: `insert-${ri}`,
              type: 'insert',
              x: ir.left + ir.width / 2 - box.left,
              y: ir.bottom - box.top,
              cellH: ir.height,
              label: 'inserted',
            });
          }
        }
      });

      setConnectors(next);
    });

    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowKey]);

  if (!rows || rows.length === 0) return null;

  return (
    <div className="is-wrapper">
      {description && (
        <motion.div
          className="is-annotation"
          key={description}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="is-annotation-text">{description}</p>
        </motion.div>
      )}

      <div className="is-scroll">
        <div className="is-grid-wrap" ref={gridRef}>
          <svg className="is-svg" aria-hidden="true">
            {connectors.map(({ key, type, x1, x2, y1, x, cellH, label }) => {
              const dropY = y1 + 10;
              const bracketH = 16;
              const midX = type === 'shift' ? (x1 + x2) / 2 : x;
              const arrowH = 6;
              const arrowW = 5;
              const color = type === 'shift' ? 'var(--warning)' : 'var(--success)';

              if (type === 'shift') {
                const bracketPath = [
                  `M${x1},${dropY}`,
                  `L${x1},${dropY + bracketH}`,
                  `L${x2},${dropY + bracketH}`,
                  `L${x2},${dropY}`,
                ].join(' ');
                const a1 = `${x1},${dropY} ${x1 - arrowW},${dropY + arrowH} ${x1 + arrowW},${dropY + arrowH}`;
                const a2 = `${x2},${dropY} ${x2 - arrowW},${dropY + arrowH} ${x2 + arrowW},${dropY + arrowH}`;

                return (
                  <g key={key}>
                    <path d={bracketPath} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
                    <polygon points={a1} fill={color} />
                    <polygon points={a2} fill={color} />
                    {label && (
                      <text
                        x={midX}
                        y={dropY + bracketH + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="var(--font-sans)"
                        fill={color}
                      >
                        {label}
                      </text>
                    )}
                  </g>
                );
              }

              // Insert arrow pointing down
              return (
                <g key={key}>
                  <line x1={x} y1={dropY} x2={x} y2={dropY + bracketH} stroke={color} strokeWidth="2" />
                  <polygon
                    points={`${x},${dropY + bracketH + arrowH} ${x - arrowW},${dropY + bracketH} ${x + arrowW},${dropY + bracketH}`}
                    fill={color}
                  />
                  {label && (
                    <text
                      x={x}
                      y={dropY + bracketH + arrowH + 14}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="var(--font-sans)"
                      fill={color}
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="is-grid">
            {rows.map((row, ri) => {
              const isCurrentRow = ri === currentRow;
              const hasConnector = connectors.some((c) => c.key.endsWith(`-${ri}`));

              return (
                <div
                  className={`is-row${hasConnector ? ' is-row--has-connector' : ''}`}
                  key={ri}
                >
                  <div className={`is-pass-label${isCurrentRow ? ' is-pass-label--active' : ''}`}>
                    {row.passLabel}
                  </div>

                  <div className="is-cells">
                    {row.array.map((val, ci) => {
                      const isSorted   = row.sortedUntil >= 0 && ci <= row.sortedUntil;
                      const isCurrent  = row.currentIdx === ci;
                      const isCompare  = row.compareIdx === ci;
                      const isShifting = row.shiftingIdx === ci;
                      const isOpen     = row.openIdx === ci;
                      const isInserted = row.insertedIdx === ci;

                      let cellClass = 'is-cell';
                      if (isSorted)              cellClass += ' is-cell--sorted';
                      else if (isInserted)       cellClass += ' is-cell--inserted';
                      else if (isShifting)       cellClass += ' is-cell--shifting';
                      else if (isCompare)        cellClass += ' is-cell--compare';
                      else if (isOpen)           cellClass += ' is-cell--open';
                      else if (isCurrent)        cellClass += ' is-cell--current';
                      else if (isCurrentRow)     cellClass += ' is-cell--active';
                      else                       cellClass += ' is-cell--done';

                      return (
                        <motion.div
                          key={ci}
                          ref={(el) => { cellRefs.current[`${ri}-${ci}`] = el; }}
                          className={cellClass}
                          initial={false}
                          animate={{
                            scale: (isShifting || isInserted) ? [1, 1.12, 1] : 1,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          {val}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
