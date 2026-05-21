import { motion, AnimatePresence } from 'framer-motion';
import './SearchArrayViz.css';

function cellState(index, highlights) {
  if (highlights?.found === index) return 'found';
  if (highlights?.mid === index) return 'mid';
  if (highlights?.compare === index) return 'compare';
  if (Array.isArray(highlights?.discarded) && highlights.discarded.includes(index)) return 'discarded';
  if (
    typeof highlights?.rangeLeft === 'number' &&
    typeof highlights?.rangeRight === 'number' &&
    index >= highlights.rangeLeft &&
    index <= highlights.rangeRight
  ) {
    return 'range';
  }
  if (highlights?.checked === index) return 'checked';
  return 'default';
}

const cellVariants = {
  default: { scale: 1, y: 0 },
  range: { scale: 1.04, y: -2 },
  compare: { scale: 1.1, y: -6 },
  mid: { scale: 1.12, y: -8 },
  found: { scale: 1.18, y: -10 },
  discarded: { scale: 0.92, y: 4 },
  checked: { scale: 0.96, y: 2 },
};

const springTransition = {
  type: 'spring',
  stiffness: 300,
  damping: 22,
  mass: 0.5,
};

export default function SearchArrayViz({ array, highlights = {}, description }) {
  const hasRange = typeof highlights.rangeLeft === 'number' && typeof highlights.rangeRight === 'number';
  const rangeSize = hasRange ? highlights.rangeRight - highlights.rangeLeft + 1 : array.length;
  const totalSize = array.length;
  const rangePercent = totalSize > 0 ? (rangeSize / totalSize) * 100 : 0;

  return (
    <div className="search-viz-wrap">
      {description && (
        <motion.div
          className="search-annotation"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          key={description}
          transition={{ duration: 0.2 }}
        >
          <p className="search-annotation-text">{description}</p>
        </motion.div>
      )}

      {hasRange && (
        <div className="search-range-bar">
          <div className="search-range-track">
            <div
              className="search-range-fill"
              style={{
                left: `${(highlights.rangeLeft / totalSize) * 100}%`,
                width: `${rangePercent}%`,
              }}
            />
          </div>
          <div className="search-range-labels">
            <span className="search-range-label">
              <span className="search-range-label-key">Left</span>
              <span className="search-range-label-val">{highlights.rangeLeft}</span>
            </span>
            <span className="search-range-label">
              <span className="search-range-label-key">Range</span>
              <span className="search-range-label-val">{rangeSize} element{rangeSize !== 1 ? 's' : ''}</span>
            </span>
            <span className="search-range-label">
              <span className="search-range-label-key">Right</span>
              <span className="search-range-label-val">{highlights.rangeRight}</span>
            </span>
          </div>
        </div>
      )}

      <div className="search-grid">
        {array.map((value, index) => {
          const state = cellState(index, highlights);
          const isMid = highlights?.mid === index;
          const isFound = highlights?.found === index;

          return (
            <motion.div
              key={index}
              className="search-cell-wrap"
              layout
            >
              <AnimatePresence mode="wait">
                {(isMid || isFound) && (
                  <motion.div
                    key={`pointer-${index}`}
                    className="search-pointer"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                  >
                    <span className="search-pointer-arrow">▼</span>
                    <span className={`search-pointer-label${isFound ? ' search-pointer-label--found' : ''}`}>
                      {isFound ? 'FOUND' : 'mid'}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div
                className={`search-cell search-cell--${state}`}
                initial={false}
                animate={cellVariants[state]}
                transition={springTransition}
                title={`Index ${index}: ${value}`}
              >
                <span className="search-cell-index">{index}</span>
                <span className="search-cell-value">{value}</span>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
