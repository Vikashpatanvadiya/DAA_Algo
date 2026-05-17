import { motion } from 'framer-motion';

function cellState(index, highlights) {
  if (highlights?.found === index) return 'found';
  if (highlights?.mid === index) return 'mid';
  if (highlights?.compare === index) return 'compare';
  if (Array.isArray(highlights?.discarded) && highlights.discarded[index]) return 'discarded';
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

export default function SearchArrayViz({ array, highlights = {}, description }) {
  return (
    <div className="viz-with-annotation">
      {description && (
        <motion.div
          className="viz-annotation"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          key={description}
          transition={{ duration: 0.25 }}
        >
          <div className="viz-annotation-content">
            <p className="viz-annotation-text">{description}</p>
          </div>
        </motion.div>
      )}

      <div className="search-viz">
        {array.map((value, index) => {
          const state = cellState(index, highlights);
          return (
            <motion.div
              key={`${index}-${value}`}
              className={`search-cell search-cell--${state}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
              layout
              title={`Index ${index}: ${value}`}
            >
              <span className="search-cell-index">{index}</span>
              <span className="search-cell-value">{value}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
