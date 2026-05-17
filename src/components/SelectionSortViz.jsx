import { useRef, useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './SelectionSortViz.css';

/**
 * Selection Sort grid visualization.
 *
 * Props:
 *   rows        — array of row snapshots
 *   currentRow  — index of the active row
 *   description — step description string
 */
export default function SelectionSortViz({ rows, currentRow, description }) {
  const gridRef  = useRef(null);
  const cellRefs = useRef({});   // key: `${rowIdx}-${colIdx}`
  const [connectors, setConnectors] = useState([]);

  // Recompute connectors whenever rows change
  const rowKey = rows
    ? rows.map((r) => `${r.array.join(',')}-${r.minIdx}-${r.swapLeft}-${r.compareIdx}`).join('|')
    : '';

  useLayoutEffect(() => {
    if (!gridRef.current || !rows) { setConnectors([]); return; }

    const raf = requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const box = gridRef.current.getBoundingClientRect();
      const next = [];

      rows.forEach((row, ri) => {
        // Swap bracket: currentIdx ↔ minIdx
        if (row.swapLeft >= 0 && row.swapRight >= 0 && row.swapLeft !== row.swapRight) {
          const lEl = cellRefs.current[`${ri}-${row.swapLeft}`];
          const rEl = cellRefs.current[`${ri}-${row.swapRight}`];
          if (lEl && rEl) {
            const lr = lEl.getBoundingClientRect();
            const rr = rEl.getBoundingClientRect();
            next.push({
              key: `swap-${ri}`,
              type: 'swap',
              x1: lr.left + lr.width / 2 - box.left,
              x2: rr.left + rr.width / 2 - box.left,
              y1: lr.bottom - box.top,
              cellH: lr.height,
              label: row.swapLabel || '',
            });
          }
        }

        // Min pointer: arrow from currentIdx down to minIdx (when different)
        if (
          row.minIdx >= 0 &&
          row.currentIdx >= 0 &&
          row.minIdx !== row.currentIdx &&
          row.swapLeft < 0   // don't show during swap (swap bracket takes over)
        ) {
          const lEl = cellRefs.current[`${ri}-${row.currentIdx}`];
          const rEl = cellRefs.current[`${ri}-${row.minIdx}`];
          if (lEl && rEl) {
            const lr = lEl.getBoundingClientRect();
            const rr = rEl.getBoundingClientRect();
            next.push({
              key: `min-${ri}`,
              type: 'min',
              x1: lr.left + lr.width / 2 - box.left,
              x2: rr.left + rr.width / 2 - box.left,
              y1: lr.bottom - box.top,
              cellH: lr.height,
              label: `min = ${rows[ri].array[row.minIdx]}`,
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
    <div className="ss-wrapper">
      {description && (
        <motion.div
          className="ss-annotation"
          key={description}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="ss-annotation-text">{description}</p>
        </motion.div>
      )}

      <div className="ss-scroll">
        <div className="ss-grid-wrap" ref={gridRef}>

          {/* SVG connectors overlay */}
          <svg className="ss-svg" aria-hidden="true">
            {connectors.map(({ key, type, x1, x2, y1, cellH, label }) => {
              const dropY  = y1 + 10;          // vertical drop below cell
              const bracketH = 18;             // how far down the bracket goes
              const midX   = (x1 + x2) / 2;
              const arrowH = 7;
              const arrowW = 5;
              const color  = type === 'swap' ? 'var(--highlight)' : 'var(--accent)';

              // Bracket path: down from x1, across to x2, up to x2
              // Then arrowheads pointing up at both ends
              const bracketPath = [
                `M${x1},${dropY}`,
                `L${x1},${dropY + bracketH}`,
                `L${x2},${dropY + bracketH}`,
                `L${x2},${dropY}`,
              ].join(' ');

              // Arrowhead at x1 pointing up
              const a1 = `${x1},${dropY} ${x1 - arrowW},${dropY + arrowH} ${x1 + arrowW},${dropY + arrowH}`;
              // Arrowhead at x2 pointing up
              const a2 = `${x2},${dropY} ${x2 - arrowW},${dropY + arrowH} ${x2 + arrowW},${dropY + arrowH}`;

              return (
                <g key={key}>
                  <path d={bracketPath} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
                  <polygon points={a1} fill={color} />
                  <polygon points={a2} fill={color} />
                  {label && (
                    <text
                      x={midX}
                      y={dropY + bracketH + 16}
                      textAnchor="middle"
                      fontSize="11"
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

          {/* Pass rows */}
          <div className="ss-grid">
            {rows.map((row, ri) => {
              const isCurrentRow = ri === currentRow;
              // Extra bottom padding on rows that have a connector below them
              const hasConnector = connectors.some((c) => c.key.endsWith(`-${ri}`));

              return (
                <div
                  className={`ss-row${hasConnector ? ' ss-row--has-connector' : ''}`}
                  key={ri}
                >
                  {/* Pass label */}
                  <div className={`ss-pass-label${isCurrentRow ? ' ss-pass-label--active' : ''}`}>
                    {row.passLabel}
                  </div>

                  {/* Cells */}
                  <div className="ss-cells">
                    {row.array.map((val, ci) => {
                      const isSorted  = row.sortedUntil >= 0 && ci <= row.sortedUntil;
                      const isCurrent = row.currentIdx === ci;
                      const isMin     = row.minIdx === ci && !isSorted;
                      const isCompare = row.compareIdx === ci;
                      const isSwapL   = row.swapLeft  === ci;
                      const isSwapR   = row.swapRight === ci;

                      let cellClass = 'ss-cell';
                      if (isSorted)              cellClass += ' ss-cell--sorted';
                      else if (isSwapL || isSwapR) cellClass += ' ss-cell--swap';
                      else if (isMin)            cellClass += ' ss-cell--min';
                      else if (isCompare)        cellClass += ' ss-cell--compare';
                      else if (isCurrent)        cellClass += ' ss-cell--current';
                      else if (isCurrentRow)     cellClass += ' ss-cell--active';
                      else                       cellClass += ' ss-cell--done';

                      return (
                        <motion.div
                          key={ci}
                          ref={(el) => { cellRefs.current[`${ri}-${ci}`] = el; }}
                          className={cellClass}
                          initial={false}
                          animate={{
                            scale: (isSwapL || isSwapR) ? [1, 1.15, 1]
                                 : isMin ? [1, 1.1, 1]
                                 : 1,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          {val}
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Right-side annotation */}
                  {row.minIdx >= 0 && !row.done && row.swapLeft < 0 && (
                    <div className="ss-row-note">
                      min at index {row.minIdx}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
