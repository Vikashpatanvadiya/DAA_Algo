import { motion } from 'framer-motion';
import './VariablesPanel.css';

const varDescriptions = {
  i: 'Current position',
  j: 'Scan index',
  minIdx: 'Minimum index found',
  n: 'Array length',
  'arr[i]': 'Current value',
  'arr[mid]': 'Middle value',
  'arr[minIdx]': 'Current minimum',
  swapA: 'Swap out value',
  swapB: 'Swap in value',
  'arr[j+1]': 'Adjacent value',
  'arr[j]': 'Compared value',
  open: 'Available slot',
  shifting: 'Shifting element',
  inserted: 'Insert position',
  target: 'Target value',
  currentIndex: 'Current index',
  comparisons: 'Comparisons made',
  left: 'Left boundary',
  right: 'Right boundary',
  mid: 'Middle index',
  result: 'Return index',
  sorted: 'Sorted view',
  start: 'Start vertex',
  iteration: 'Current pass',
  u: 'Selected vertex',
  v: 'Neighbor vertex',
  minKey: 'Smallest key',
  parent: 'Parent vertex',
  inMST: 'MST inclusion',
  selectedEdge: 'Selected edge',
  totalWeight: 'MST total weight',
  mstCount: 'MST edges count',
  current: 'Current vertex',
  neighbor: 'Neighbor vertex',
  edgeWeight: 'Edge weight',
  newDist: 'New distance',
  oldDist: 'Old distance',
  settled: 'Settled vertices',
  weight: 'Edge weight',
  decision: 'Accept or reject',
  selectedEdges: 'MST edges count',
  pass: 'Current pass number',
};

function getVarDescription(key, val) {
  return varDescriptions[key];
}

function formatValue(val) {
  if (typeof val === 'object') return JSON.stringify(val);
  const str = String(val);
  if (str.length > 40) return str.substring(0, 38) + '\u2026';
  return str;
}

export default function VariablesPanel({ variables }) {
  if (!variables || Object.keys(variables).length === 0) return null;

  const entries = Object.entries(variables);

  return (
    <motion.div
      className="variables-panel"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <h4 className="variables-title">Variables</h4>
      <div className="variables-list">
        {entries.map(([key, val]) => {
          const desc = getVarDescription(key, val);
          const isLongValue = typeof val === 'string' && val.startsWith('[');

          return (
            <div key={key} className={`variable-row${isLongValue ? ' variable-row--long' : ''}`}>
              <div className="variable-info">
                <code className="var-name">{key}</code>
                {desc && (
                  <span className="var-desc">{desc}</span>
                )}
              </div>
              <span className={`var-value${isLongValue ? ' var-value--long' : ''}`} title={typeof val === 'object' ? JSON.stringify(val) : String(val)}>
                {formatValue(val)}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
