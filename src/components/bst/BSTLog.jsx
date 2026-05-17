import { motion, AnimatePresence } from 'framer-motion';
import './BSTLog.css';

export default function BSTLog({ log, traversalResult, currentStep }) {
  return (
    <div className="bst-log-wrap">
      {/* Traversal result */}
      {traversalResult && traversalResult.length > 0 && (
        <div className="bst-log-section">
          <span className="bst-log-title">Traversal Result</span>
          <div className="bst-trav-result">
            {traversalResult.map((v, i) => (
              <motion.span
                key={i}
                className="bst-trav-chip"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
              >
                {v}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {/* Step log */}
      {log && log.length > 0 && (
        <div className="bst-log-section">
          <span className="bst-log-title">Step Log</span>
          <div className="bst-log-list">
            <AnimatePresence initial={false}>
              {log.slice(0, 12).map((entry, i) => (
                <motion.div
                  key={entry.ts}
                  className={`bst-log-entry${i === 0 ? ' bst-log-entry--latest' : ''}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="bst-log-dot" />
                  {entry.msg}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
