import { motion } from 'framer-motion';
import './BSTInfoPanel.css';

const COLOR_LEGEND = [
  { color: '#2563eb', label: 'Default node'       },
  { color: '#16a34a', label: 'Visited / inserted' },
  { color: '#f59e0b', label: 'Active / comparing' },
  { color: '#ef4444', label: 'Being deleted'      },
  { color: '#7c3aed', label: 'Successor / replace'},
];

const OP_COMPLEXITY = {
  insert:   { time: 'O(h)', best: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
  delete:   { time: 'O(h)', best: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
  search:   { time: 'O(h)', best: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
  traverse: { time: 'O(n)', best: 'O(n)',     worst: 'O(n)', space: 'O(n)' },
  balance:  { time: 'O(n)', best: 'O(n)',     worst: 'O(n)', space: 'O(n)' },
};

function getOpKey(operation) {
  if (!operation) return null;
  const lower = operation.toLowerCase();
  if (lower.includes('balance'))   return 'balance';
  if (lower.includes('insert'))    return 'insert';
  if (lower.includes('delete'))    return 'delete';
  if (lower.includes('search'))    return 'search';
  if (lower.includes('traversal')) return 'traverse';
  return null;
}

export default function BSTInfoPanel({ stats, operation, currentStep, onBalance }) {
  const opKey = getOpKey(operation);
  const complexity = opKey ? OP_COMPLEXITY[opKey] : null;

  return (
    <div className="bst-info">
      {/* Tree stats */}
      <div className="bst-info-section">
        <span className="bst-info-title">Tree Stats</span>
        <div className="bst-stats-grid">
          <div className="bst-stat">
            <span className="bst-stat-val">{stats.nodeCount}</span>
            <span className="bst-stat-key">Nodes</span>
          </div>
          <div className="bst-stat">
            <span className="bst-stat-val">{stats.height}</span>
            <span className="bst-stat-key">Height</span>
          </div>
          <div className="bst-stat">
            <span className={`bst-stat-val ${stats.isBalanced ? 'bst-stat--good' : 'bst-stat--warn'}`}>
              {stats.isBalanced ? 'Yes' : 'No'}
            </span>
            <span className="bst-stat-key">Balanced</span>
          </div>
        </div>

        {/* Inline balance prompt when unbalanced */}
        {!stats.isBalanced && stats.nodeCount > 0 && (
          <button className="bst-info-balance-btn" onClick={onBalance}>
            ⚖ Balance this tree
          </button>
        )}
      </div>

      {/* Current operation */}
      {operation && (
        <div className="bst-info-section">
          <span className="bst-info-title">Operation</span>
          <div className="bst-op-badge">{operation}</div>
          {complexity && (
            <div className="bst-complexity">
              <div className="bst-cx-row">
                <span>Time</span><code>{complexity.time}</code>
              </div>
              <div className="bst-cx-row">
                <span>Best</span><code>{complexity.best}</code>
              </div>
              <div className="bst-cx-row">
                <span>Worst</span><code>{complexity.worst}</code>
              </div>
              <div className="bst-cx-row">
                <span>Space</span><code>{complexity.space}</code>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Color legend */}
      <div className="bst-info-section">
        <span className="bst-info-title">Color Guide</span>
        <div className="bst-legend">
          {COLOR_LEGEND.map(({ color, label }) => (
            <div key={label} className="bst-legend-row">
              <span className="bst-legend-dot" style={{ background: color }} />
              <span className="bst-legend-label">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
