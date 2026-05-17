import { useRef, useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './BubbleSortViz.css';

/**
 * Bubble Sort grid visualization.
 *
 * Props:
 *   rows        — array of row snapshots
 *   currentRow  — index of the active (live) row
 *   description — step description string
 */
export default function BubbleSortViz({ rows, currentRow, description }) {
  const gridRef   = useRef(null);
  const cellRefs  = useRef({});  // key: `${rowIdx}-${colIdx}`
  const [arrows, setArrows] = useState([]);

  // Recompute swap arrows whenever rows change
  const rowKey = rows ? rows.map((r) => `${r.array.join(',')}-${r.swapLeft}`).join('|') : '';

  useLayoutEffect(() => {
    if (!gridRef.current || !rows) { setArrows([]); return; }

    const raf = requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const box = gridRef.current.getBoundingClientRect();
      const next = [];

      rows.forEach((row, ri) => {
        if (row.swapLeft >= 0 && row.swapRight >= 0) {
          const lEl = cellRefs.current[`${ri}-${row.swapLeft}`];
          const rEl = cellRefs.current[`${ri}-${row.swapRight}`];
          if (lEl && rEl) {
            const lr = lEl.getBoundingClientRect();
            const rr = rEl.getBoundingClientRect();
            next.push({
              key: `swap-${ri}`,
              x1: lr.left + lr.width / 2 - box.left,
              x2: rr.left + rr.width / 2 - box.left,
              y:  lr.top  + lr.height / 2 - box.top,
              h:  lr.height,
            });
          }
        }
      });

      setArrows(next);
    });

    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowKey]);

  if (!rows || rows.length === 0) return null;

  return (
    <div className="bs-wrapper">
      {/* Description annotation */}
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

          {/* SVG swap arrows overlay */}
          <svg className="bs-svg" aria-hidden="true">
            {arrows.map(({ key, x1, x2, y, h }) => {
              const mid = (x1 + x2) / 2;
              const arc = h * 0.7;
              // Top arc: left → right
              const topPath = `M${x1},${y - 4} Q${mid},${y - arc} ${x2},${y - 4}`;
              // Bottom arc: right → left
              const botPath = `M${x2},${y + 4} Q${mid},${y + arc} ${x1},${y + 4}`;
              const aw = 7; const ah = 6;
              return (
                <g key={key}>
                  {/* Top arc with arrowhead pointing right */}
                  <path d={topPath} fill="none" stroke="var(--highlight)" strokeWidth="2.2" />
                  <polygon
                    points={`${x2},${y - 4} ${x2 - aw},${y - 4 - ah} ${x2 - aw},${y - 4 + ah}`}
                    fill="var(--highlight)"
                  />
                  {/* Bottom arc with arrowhead pointing left */}
                  <path d={botPath} fill="none" stroke="var(--highlight)" strokeWidth="2.2" />
                  <polygon
                    points={`${x1},${y + 4} ${x1 + aw},${y + 4 - ah} ${x1 + aw},${y + 4 + ah}`}
                    fill="var(--highlight)"
                  />
                </g>
              );
            })}
          </svg>

          {/* Pass rows */}
          <div className="bs-grid">
            {rows.map((row, ri) => {
              const isCurrentRow = ri === currentRow;
              return (
                <div className="bs-row" key={ri}>
                  {/* Pass label */}
                  <div className={`bs-pass-label ${isCurrentRow ? 'bs-pass-label--active' : ''}`}>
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
