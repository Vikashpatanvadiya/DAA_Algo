import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import BSTCanvas from '../components/bst/BSTCanvas';
import BSTControls from '../components/bst/BSTControls';
import BSTInfoPanel from '../components/bst/BSTInfoPanel';
import BSTLog from '../components/bst/BSTLog';
import { useBST } from '../components/bst/useBST';
import './BSTVisualizer.css';

export default function BSTVisualizer() {
  const {
    tree,
    steps,
    stepIndex,
    isPlaying,
    speed,
    operation,
    traversalResult,
    log,
    stats,
    setSpeed,
    insert,
    remove,
    search,
    traverse,
    balance,
    reset,
    randomTree,
    play,
    pause,
    stepForward,
    stepBackward,
    resetPlayback,
  } = useBST();

  const [inputVal, setInputVal] = useState('');
  const [activeOp, setActiveOp] = useState('insert');
  const [traversalType, setTraversalType] = useState('inorder');

  const handleRun = useCallback(() => {
    const val = parseInt(inputVal, 10);
    if (isNaN(val)) return;
    if (activeOp === 'insert') insert(val);
    else if (activeOp === 'delete') remove(val);
    else if (activeOp === 'search') search(val);
    setInputVal('');
    // Auto-start playback after a short delay so steps are set first
    setTimeout(() => play(), 80);
  }, [inputVal, activeOp, insert, remove, search, play]);

  const handleTraverse = useCallback(() => {
    traverse(traversalType);
    setTimeout(() => play(), 80);
  }, [traverse, traversalType, play]);

  const handleBalance = useCallback(() => {
    balance();
    setTimeout(() => play(), 80);
  }, [balance, play]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleRun();
  };

  const currentStep = steps[stepIndex] || null;

  return (
    <div className="bst-page">
      {/* Header */}
      <div className="bst-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <div className="bst-header-title">
          <h1>Binary Search Tree</h1>
          <p className="algo-desc">
            Interactive BST visualization — insert, delete, search, and traverse with step-by-step animations.
          </p>
        </div>
      </div>

      <div className="bst-layout">
        {/* ── Left: Controls ── */}
        <aside className="bst-sidebar">
          <BSTControls
            inputVal={inputVal}
            setInputVal={setInputVal}
            activeOp={activeOp}
            setActiveOp={setActiveOp}
            traversalType={traversalType}
            setTraversalType={setTraversalType}
            onRun={handleRun}
            onTraverse={handleTraverse}
            onBalance={handleBalance}
            onReset={reset}
            onRandom={randomTree}
            onKeyDown={handleKeyDown}
            isPlaying={isPlaying}
            speed={speed}
            setSpeed={setSpeed}
            stepIndex={stepIndex}
            totalSteps={steps.length}
            onPlay={play}
            onPause={pause}
            onStepForward={stepForward}
            onStepBackward={stepBackward}
            onResetPlayback={resetPlayback}
            isBalanced={stats.isBalanced}
            hasTree={!!tree}
          />
          <BSTInfoPanel
            stats={stats}
            operation={operation}
            currentStep={currentStep}
            onBalance={handleBalance}
          />
        </aside>

        {/* ── Center: Canvas ── */}
        <main className="bst-main">
          <BSTCanvas
            tree={tree}
            currentStep={currentStep}
            traversalResult={traversalResult}
          />
          <BSTLog log={log} traversalResult={traversalResult} currentStep={currentStep} />
        </main>
      </div>
    </div>
  );
}
