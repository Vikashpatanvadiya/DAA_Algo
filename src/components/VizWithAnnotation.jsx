import { motion } from 'framer-motion';
import BarChart from './BarChart';

export default function VizWithAnnotation({ array, highlights = {}, sortedUntil = -1, description }) {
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
      <div className="viz-bars-container">
        <BarChart
          array={array}
          highlights={highlights}
          sortedUntil={sortedUntil}
        />
      </div>
    </div>
  );
}
