import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAVL } from '../components/avl/useAVL';
import BSTCanvas from '../components/bst/BSTCanvas';
import BSTLog from '../components/bst/BSTLog';
import './AVLVisualizer.css';

const OPS = [
  { id: 'insert', label: 'Insert', icon: '＋' },
  { id: 'delete', label: 'Delete', icon: '✕' },
  { id: 'search', label: 'Search', icon: '⌕' },
];

const TRAVERSALS = [
  { id: 'inorder',    label: 'Inorder'     },
  { id: 'preorder',   label: 'Preorder'    },
  { id: 'postorder',  label: 'Postorder'   },
  { id: 'levelorder', label: 'Level-order' },
];

const SPEEDS = [
  { val: 0.5, label: '0.5×' },
  { val: 1,   label: '1×'   },
  { val: 2,   label: '2×'   },
  { val: 3,   label: '3×'   },
];

const ROTATION_INFO = {
  LL: {
    label: 'LL — Right Rotation',
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe',
    desc: 'Left child\'s left subtree is too tall. Rotate the unbalanced node to the right.',
    diagram: 'z → y → x  ⟹  y becomes root, z goes right',
  },
  RR: {
    label: 'RR — Left Rotation',
    color: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
    desc: 'Right child\'s right subtree is too tall. Rotate the unbalanced node to the left.',
    diagram: 'x → y → z  ⟹  y becomes root, x goes left',
  },
  LR: {
    label: 'LR — Left-Right Rotation',
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a',
    desc: 'Left child\'s right subtree is too tall. First rotate left child left, then rotate root right.',
    diagram: 'z → x → y  ⟹  Left rotate x, then Right rotate z',
  },
  RL: {
    label: 'RL — Right-Left Rotation',
    color: '#dc2626',
    bg: '#fef2f2',
    border: '#fecaca',
    desc: 'Right child\'s left subtree is too tall. First rotate right child right, then rotate root left.',
    diagram: 'x → z → y  ⟹  Right rotate z, then Left rotate x',
  },
};

export default function AVLVisualizer() {
  const {
    tree, steps, stepIndex, isPlaying, speed, operation,
    traversalResult, log, stats, currentStep,
    setSpeed, insert, remove, search, traverse,
    reset, randomTree, play, pause, stepForward, stepBackward, resetPlayback,
  } = useAVL();

  const [inputVal,      setInputVal]      = useState('');
  const [activeOp,      setActiveOp]      = useState('insert');
  const [traversalType, setTraversalType] = useState('inorder');

  const handleRun = useCallback(() => {
    const val = parseInt(inputVal, 10);
    if (isNaN(val)) return;
    if (activeOp === 'insert') insert(val);
    else if (activeOp === 'delete') remove(val);
    else if (activeOp === 'search') search(val);
    setInputVal('');
    setTimeout(() => play(), 80);
  }, [inputVal, activeOp, insert, remove, search, play]);

  const handleTraverse = useCallback(() => {
    traverse(traversalType);
    setTimeout(() => play(), 80);
  }, [traverse, traversalType, play]);

  const hasSteps = steps.length > 0;
  const rotType  = currentStep?.rotationType;
  const rotInfo  = rotType ? ROTATION_INFO[rotType] : null;

  return (
    <div className="avl-page">
      {/* Header */}
      <div className="avl-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <div>
          <h1>AVL Tree</h1>
          <p className="algo-desc">
            Self-balancing BST — every insert and delete automatically triggers rotations to keep height O(log n).
          </p>
        </div>
      </div>

      <div className="avl-layout">
        {/* ── Left sidebar ── */}
        <aside className="avl-sidebar">
          {/* Operation */}
          <div className="avl-card">
            <span className="avl-label">Operation</span>
            <div className="avl-op-tabs">
              {OPS.map((op) => (
                <button
                  key={op.id}
                  className={`avl-op-tab${activeOp === op.id ? ' active' : ''}`}
                  onClick={() => setActiveOp(op.id)}
                >
                  <span>{op.icon}</span>{op.label}
                </button>
              ))}
            </div>

            <span className="avl-label" style={{ marginTop: '0.75rem' }}>Value</span>
            <div className="avl-input-row">
              <input
                type="number"
                className="avl-input"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRun()}
                placeholder="e.g. 42"
                min={1} max={999}
              />
              <button className="btn btn-secondary" onClick={handleRun}>Run</button>
            </div>
          </div>

          {/* Traversal */}
          <div className="avl-card">
            <span className="avl-label">Traversal</span>
            <div className="avl-trav-grid">
              {TRAVERSALS.map((t) => (
                <button
                  key={t.id}
                  className={`avl-trav-btn${traversalType === t.id ? ' active' : ''}`}
                  onClick={() => setTraversalType(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button className="btn btn-secondary avl-trav-run" onClick={handleTraverse}>
              ▶ Run traversal
            </button>
          </div>

          {/* Playback */}
          {hasSteps && (
            <div className="avl-card">
              <span className="avl-label">Playback</span>
              <div className="avl-progress">
                <div className="avl-progress-fill" style={{ width: `${steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 100}%` }} />
              </div>
              <div className="avl-step-counter">{stepIndex + 1} / {steps.length}</div>
              <div className="avl-pb-btns">
                <button className="avl-pb-btn" onClick={resetPlayback}>⟳</button>
                <button className="avl-pb-btn" onClick={stepBackward} disabled={stepIndex === 0}>‹</button>
                <button className="avl-pb-btn avl-pb-play" onClick={isPlaying ? pause : play}>
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button className="avl-pb-btn" onClick={stepForward} disabled={stepIndex >= steps.length - 1}>›</button>
              </div>
              <div className="avl-speed-row">
                <span className="avl-label" style={{ marginBottom: 0 }}>Speed</span>
                <div className="avl-speed-btns">
                  {SPEEDS.map((s) => (
                    <button
                      key={s.val}
                      className={`avl-speed-btn${speed === s.val ? ' active' : ''}`}
                      onClick={() => setSpeed(s.val)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="avl-card">
            <span className="avl-label">Tree Stats</span>
            <div className="avl-stats">
              <div className="avl-stat">
                <span className="avl-stat-val">{stats.nodeCount}</span>
                <span className="avl-stat-key">Nodes</span>
              </div>
              <div className="avl-stat">
                <span className="avl-stat-val">{stats.height}</span>
                <span className="avl-stat-key">Height</span>
              </div>
              <div className="avl-stat">
                <span className={`avl-stat-val ${stats.isBalanced !== false ? 'avl-stat--good' : 'avl-stat--bad'}`}>{stats.isBalanced !== false ? 'Yes' : 'No'}</span>
                <span className="avl-stat-key">Balanced</span>
              </div>
            </div>
            {operation && (
              <div className="avl-op-badge">{operation}</div>
            )}
          </div>

          {/* Complexity */}
          <div className="avl-card">
            <span className="avl-label">Complexity</span>
            <div className="avl-cx-table">
              {[['Search', 'O(log n)', 'O(log n)', 'O(log n)'],
                ['Insert', 'O(log n)', 'O(log n)', 'O(log n)'],
                ['Delete', 'O(log n)', 'O(log n)', 'O(log n)']].map(([op, b, a, w]) => (
                <div key={op} className="avl-cx-row">
                  <span className="avl-cx-op">{op}</span>
                  <code>{b}</code>
                </div>
              ))}
              <div className="avl-cx-row avl-cx-space">
                <span className="avl-cx-op">Space</span>
                <code>O(n)</code>
              </div>
            </div>
          </div>

          {/* Utility */}
          <div className="avl-util-row">
            <button className="btn avl-util-btn" onClick={randomTree}>🎲 Random</button>
            <button className="btn avl-util-btn avl-util-reset" onClick={reset}>✕ Reset</button>
          </div>
        </aside>

        {/* ── Main area ── */}
        <main className="avl-main">
          {/* Rotation indicator */}
          <AnimatePresence mode="wait">
            {rotInfo && (
              <motion.div
                key={rotType}
                className="avl-rotation-banner"
                style={{ background: rotInfo.bg, borderColor: rotInfo.border, color: rotInfo.color }}
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div className="avl-rot-header">
                  <span className="avl-rot-badge" style={{ background: rotInfo.color }}>{rotType}</span>
                  <span className="avl-rot-label">{rotInfo.label}</span>
                </div>
                <p className="avl-rot-desc">{rotInfo.desc}</p>
                <code className="avl-rot-diagram">{rotInfo.diagram}</code>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Canvas */}
          <BSTCanvas
            tree={tree}
            currentStep={currentStep}
            traversalResult={traversalResult}
            showAVL={true}
          />

          {/* Log */}
          <BSTLog log={log} traversalResult={traversalResult} currentStep={currentStep} />
        </main>
      </div>
    </div>
  );
}
