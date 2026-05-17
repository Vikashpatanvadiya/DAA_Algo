import { motion } from 'framer-motion';
import './BSTControls.css';

const OPS = [
  { id: 'insert', label: 'Insert', icon: '＋' },
  { id: 'delete', label: 'Delete', icon: '✕' },
  { id: 'search', label: 'Search', icon: '⌕' },
];

const TRAVERSALS = [
  { id: 'inorder',    label: 'Inorder'    },
  { id: 'preorder',   label: 'Preorder'   },
  { id: 'postorder',  label: 'Postorder'  },
  { id: 'levelorder', label: 'Level-order'},
];

const SPEEDS = [
  { val: 0.5, label: '0.5×' },
  { val: 1,   label: '1×'   },
  { val: 2,   label: '2×'   },
  { val: 3,   label: '3×'   },
];

export default function BSTControls({
  inputVal, setInputVal, activeOp, setActiveOp,
  traversalType, setTraversalType,
  onRun, onTraverse, onBalance, onReset, onRandom, onKeyDown,
  isPlaying, speed, setSpeed,
  stepIndex, totalSteps,
  onPlay, onPause, onStepForward, onStepBackward, onResetPlayback,
  isBalanced, hasTree,
}) {
  const hasSteps = totalSteps > 0;

  return (
    <div className="bst-controls">
      {/* Operation selector */}
      <div className="bst-ctrl-section">
        <span className="bst-ctrl-label">Operation</span>
        <div className="bst-op-tabs">
          {OPS.map((op) => (
            <button
              key={op.id}
              className={`bst-op-tab${activeOp === op.id ? ' active' : ''}`}
              onClick={() => setActiveOp(op.id)}
            >
              <span className="bst-op-icon">{op.icon}</span>
              {op.label}
            </button>
          ))}
        </div>
      </div>

      {/* Value input */}
      <div className="bst-ctrl-section">
        <span className="bst-ctrl-label">Value</span>
        <div className="bst-input-row">
          <input
            type="number"
            className="bst-input"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="e.g. 42"
            min={1} max={999}
          />
          <button className="btn btn-secondary bst-run-btn" onClick={onRun}>
            Run
          </button>
        </div>
      </div>

      {/* Traversal */}
      <div className="bst-ctrl-section">
        <span className="bst-ctrl-label">Traversal</span>
        <div className="bst-trav-grid">
          {TRAVERSALS.map((t) => (
            <button
              key={t.id}
              className={`bst-trav-btn${traversalType === t.id ? ' active' : ''}`}
              onClick={() => setTraversalType(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button className="btn btn-secondary bst-trav-run" onClick={onTraverse}>
          ▶ Run traversal
        </button>
      </div>

      {/* Playback */}
      {hasSteps && (
        <div className="bst-ctrl-section">
          <span className="bst-ctrl-label">Playback</span>
          <div className="bst-progress-bar">
            <div
              className="bst-progress-fill"
              style={{ width: `${totalSteps > 1 ? (stepIndex / (totalSteps - 1)) * 100 : 100}%` }}
            />
          </div>
          <div className="bst-step-counter">{stepIndex + 1} / {totalSteps}</div>
          <div className="bst-playback-btns">
            <button className="bst-pb-btn" onClick={onResetPlayback} title="Reset">⟳</button>
            <button className="bst-pb-btn" onClick={onStepBackward} title="Step back" disabled={stepIndex === 0}>‹</button>
            <button className="bst-pb-btn bst-pb-play" onClick={isPlaying ? onPause : onPlay}>
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button className="bst-pb-btn" onClick={onStepForward} title="Step forward" disabled={stepIndex >= totalSteps - 1}>›</button>
          </div>
          <div className="bst-speed-row">
            <span className="bst-ctrl-label" style={{ marginBottom: 0 }}>Speed</span>
            <div className="bst-speed-btns">
              {SPEEDS.map((s) => (
                <button
                  key={s.val}
                  className={`bst-speed-btn${speed === s.val ? ' active' : ''}`}
                  onClick={() => setSpeed(s.val)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Utility */}
      <div className="bst-ctrl-section bst-util-row">
        <button className="btn bst-util-btn" onClick={onRandom}>🎲 Random tree</button>
        <button className="btn bst-util-btn bst-util-reset" onClick={onReset}>✕ Reset</button>
      </div>

      {/* Balance button — shown when tree exists and is unbalanced */}
      {hasTree && !isBalanced && (
        <div className="bst-ctrl-section">
          <button className="bst-balance-btn" onClick={onBalance}>
            <span className="bst-balance-icon">⚖</span>
            Balance Tree
            <span className="bst-balance-badge">Unbalanced</span>
          </button>
          <p className="bst-balance-hint">
            Rebuilds the BST as a height-balanced tree using sorted inorder values.
          </p>
        </div>
      )}

      {hasTree && isBalanced && (
        <div className="bst-balanced-notice">
          <span>✓</span> Tree is balanced
        </div>
      )}
    </div>
  );
}
