import { motion } from 'framer-motion';

const varDescriptions = {
  // Selection Sort
  i: 'Current position; boundary between sorted and unsorted',
  j: 'Index scanning unsorted part for minimum',
  minIdx: 'Index of smallest element found so far',
  n: 'Length of the array',
  'arr[i]': 'Value currently being inspected',
  'arr[mid]': 'Middle value used to split the search range',
  'arr[minIdx]': 'Current minimum value',
  swapA: 'Value being swapped out',
  swapB: 'Value being swapped in',
  
  // Bubble Sort
  'arr[j+1]': 'Adjacent value being compared',
  
  // Insertion Sort
  key: 'Element to insert into sorted portion',
  'arr[j]': 'Current compared value in the active loop',
  open: 'Empty slot available for insertion',
  shifting: 'Element being shifted right',
  inserted: 'Position where key was inserted',

  // Searching
  target: 'Value we are trying to find',
  currentIndex: 'Current index being checked by linear search',
  comparisons: 'Number of value comparisons made so far',
  left: 'Left boundary of the active search range',
  right: 'Right boundary of the active search range',
  mid: 'Middle index of the active search range',
  result: 'Final index returned by the search',
  sorted: 'Sorted view used for binary search',
};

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
        {entries.map(([key, val]) => (
          <div key={key} className="variable-row">
            <div className="variable-info">
              <code className="var-name">{key}</code>
              {varDescriptions[key] && (
                <span className="var-desc">{varDescriptions[key]}</span>
              )}
            </div>
            <span className="var-value">{String(val)}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
