import { useRef, useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './BubbleSortViz.css';

/**
 * Bubble Sort grid visualization.
 *
 * Props:
 *   rows        — array of row snapshots
 *   currentRow  — index of the active row
 *   description — step description string
 */
export default function BubbleSortViz({ rows, currentRow, description }) {
  const gridRef  = useRef(null);
  const cellRefs = useRef({});
  const [connectors, setConnectors] = useState([]);

  // Recompute connectors whenever rows change
  const rowKey = rows
    ? rows.map((r) => `${r.array.join(',')}-${r.swapLeft}-${r.compareLeft}-${r.sortedFrom}`).join('|')
    : '';

  useLayoutEffect(() => {
    if (!gridRef.current || !rows) { setConnectors([]); return; }

    const raf = requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const box = gridRef.current.getBoundingClientRect();
      const next = [];

      rows.forEach((row, ri) => {
        // Swap bracket: swapLeft ↔ swapRight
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
              label: 'swapping',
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
    <div className="bs-wrapper">
      {description && (
        <motion.div
          className="bs-annotation"
          key={description}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="bs-annotation-text">{description}</p>
        </motion.div>
      )}

      <div className="bs-scroll">
        <div className="bs-grid-wrap" ref={gridRef}>

          {/* SVG connectors overlay */}
          <svg className="bs-svg" aria-hidden="true">
            {connectors.map(({ key, type, x1, x2, y1, cellH, label }) => {
              const dropY = y1 + 10;
              const bracketH = 18;
              const midX = (x1 + x2) / 2;
              const arrowH = 7;
              const arrowW = 5;
              const color = type === 'swap' ? 'var(--highlight)' : 'var(--accent)';

              // Bracket path: down from x1, across to x2, up to x2
              const bracketPath = [
                `M${x1},${dropY}`,
                `L${x1},${dropY + bracketH}`,
                `L${x2},${dropY + bracketH}`,
                `L${x2},${dropY}`,
              ].join(' ');

              // Arrowheads pointing up at both ends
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
          <div className="bs-grid">
            {rows.map((row, ri) => {
              const isCurrentRow = ri === currentRow;
              const hasConnector = connectors.some((c) => c.key.endsWith(`-${ri}`));

              return (
                <div
                  className={`bs-row${hasConnector ? ' bs-row--has-connector' : ''}`}
                  key={ri}
                >
                  {/* Pass label */}
                  <div className={`bs-pass-label${isCurrentRow ? ' bs-pass-label--active' : ''}`}>
                    {row.passLabel}
                  </div>

                  {/* Cells */}
                  <div className="bs-cells">
                    {row.array.map((val, ci) => {
                      const isSorted   = ci >= row.sortedFrom;
                      const isSwapL    = row.swapLeft  === ci;
                      const isSwapR    = row.swapRight === ci;
                      const isCompareL = row.compareLeft  === ci;
                      const isCompareR = row.compareRight === ci;

                      let cellClass = 'bs-cell';
                      if (isSorted)              cellClass += ' bs-cell--sorted';
                      else if (isSwapL || isSwapR) cellClass += ' bs-cell--swap';
                      else if (isCompareL || isCompareR) cellClass += ' bs-cell--compare';
                      else if (isCurrentRow)     cellClass += ' bs-cell--active';
                      else                       cellClass += ' bs-cell--done';

                      return (
                        <motion.div
                          key={ci}
                          ref={(el) => { cellRefs.current[`${ri}-${ci}`] = el; }}
                          className={cellClass}
                          initial={false}
                          animate={{
                            scale: (isSwapL || isSwapR) ? [1, 1.15, 1] : 1,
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
