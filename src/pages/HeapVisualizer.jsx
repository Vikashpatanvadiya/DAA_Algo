import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PlaybackControls from '../components/PlaybackControls';
import { parseArrayInput } from '../algorithms';
import './DataStructures.css';

function heapCompare(a, b, type) {
  return type === 'min' ? a < b : a > b;
}

function cloneArray(arr) {
  return [...arr];
}

function buildHeapInsertSteps(heap, value, type) {
  const a = cloneArray(heap);
  const steps = [];
  a.push(value);
  let index = a.length - 1;
  steps.push({
    heap: cloneArray(a),
    description: `Insert ${value} at the end of the array representation first.`,
    active: [index],
  });

  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    steps.push({
      heap: cloneArray(a),
      description: `Compare node ${a[index]} with parent ${a[parent]}.`,
      active: [index],
      compare: [parent],
    });
    if (!heapCompare(a[index], a[parent], type)) break;
    [a[index], a[parent]] = [a[parent], a[index]];
    steps.push({
      heap: cloneArray(a),
      description: `${type === 'min' ? 'Smaller' : 'Larger'} child rises above its parent to restore heap order.`,
      active: [parent],
      compare: [index],
    });
    index = parent;
  }

  steps.push({
    heap: cloneArray(a),
    description: `${type === 'min' ? 'Min' : 'Max'}-heap insertion is complete.`,
    active: [index],
  });
  return { finalHeap: a, steps };
}

function buildHeapifySteps(input, type) {
  const a = cloneArray(input);
  const steps = [{
    heap: cloneArray(a),
    description: `Start heapify from the last non-leaf node and sift values downward.`,
    active: [],
  }];

  function siftDown(index, size) {
    let current = index;
    while (true) {
      const left = current * 2 + 1;
      const right = current * 2 + 2;
      let best = current;

      if (left < size && heapCompare(a[left], a[best], type)) best = left;
      if (right < size && heapCompare(a[right], a[best], type)) best = right;

      steps.push({
        heap: cloneArray(a),
        description: `Check subtree rooted at index ${current}.`,
        active: [current],
        compare: [left, right].filter((item) => item < size),
      });

      if (best === current) break;
      [a[current], a[best]] = [a[best], a[current]];
      steps.push({
        heap: cloneArray(a),
        description: `Swap ${a[best]} with ${a[current]} so the parent satisfies the ${type}-heap rule.`,
        active: [best],
        compare: [current],
      });
      current = best;
    }
  }

  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) {
    siftDown(i, a.length);
  }

  steps.push({
    heap: cloneArray(a),
    description: `${type === 'min' ? 'Min' : 'Max'}-heapify is complete.`,
    active: [],
  });

  return { finalHeap: a, steps };
}

function heapPositions(length) {
  return Array.from({ length }, (_, index) => {
    const depth = Math.floor(Math.log2(index + 1));
    const levelStart = 2 ** depth - 1;
    const offset = index - levelStart;
    const spots = 2 ** depth;
    const x = ((offset + 0.5) / spots) * 100;
    const y = 28 + depth * 82;
    return { x, y };
  });
}

export default function HeapVisualizer() {
  const [heapType, setHeapType] = useState('min');
  const [heap, setHeap] = useState([12, 24, 18, 40, 32]);
  const [arrayInput, setArrayInput] = useState('32, 18, 41, 7, 25, 14');
  const [insertValue, setInsertValue] = useState('11');
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [log, setLog] = useState([]);

  const currentStep = steps[stepIndex] || null;
  const displayHeap = currentStep?.heap || heap;
  const positions = useMemo(() => heapPositions(displayHeap.length), [displayHeap.length]);

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return undefined;
    const timer = setInterval(() => {
      setStepIndex((i) => {
        if (i >= steps.length - 1) {
          setIsPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 1500 / speed);
    return () => clearInterval(timer);
  }, [isPlaying, steps, speed]);

  const stats = useMemo(() => ({
    size: heap.length,
    root: heap[0] ?? 'null',
    height: heap.length ? Math.floor(Math.log2(heap.length)) + 1 : 0,
  }), [heap]);

  const runInsert = () => {
    const parsed = Number(insertValue);
    if (Number.isNaN(parsed)) return;
    const result = buildHeapInsertSteps(heap, parsed, heapType);
    setHeap(result.finalHeap);
    setSteps(result.steps);
    setStepIndex(0);
    setIsPlaying(true);
    setLog((prev) => [{ ts: Date.now(), msg: result.steps[result.steps.length - 1]?.description || 'Insert complete.' }, ...prev].slice(0, 12));
  };

  const runHeapify = () => {
    const parsed = parseArrayInput(arrayInput);
    if (!parsed || parsed.length === 0) return;
    const result = buildHeapifySteps(parsed, heapType);
    setHeap(result.finalHeap);
    setSteps(result.steps);
    setStepIndex(0);
    setIsPlaying(true);
    setLog((prev) => [{ ts: Date.now(), msg: result.steps[result.steps.length - 1]?.description || 'Heapify complete.' }, ...prev].slice(0, 12));
  };

  return (
    <div className="ds-page">
      <div className="ds-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <h1>Heap (Min/Max)</h1>
        <p className="algo-desc">Compare the tree and array forms side by side while insert and heapify operations restore heap order.</p>
      </div>

      <div className="ds-layout">
        <aside className="ds-sidebar">
          <div className="ds-card">
            <span className="ds-label">Heap type</span>
            <div className="ds-tabs">
              <button type="button" className={`ds-tab ${heapType === 'min' ? 'active' : ''}`} onClick={() => setHeapType('min')}>Min-heap</button>
              <button type="button" className={`ds-tab ${heapType === 'max' ? 'active' : ''}`} onClick={() => setHeapType('max')}>Max-heap</button>
            </div>
          </div>

          <div className="ds-card">
            <span className="ds-label">Insert value</span>
            <div className="ds-input-row">
              <input className="ds-input" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} placeholder="Enter value" />
              <button type="button" className="btn btn-secondary" onClick={runInsert}>Insert</button>
            </div>
            <p className="ds-hint">Insert appends the value, then bubbles it up until the heap rule is satisfied again.</p>
          </div>

          <div className="ds-card">
            <span className="ds-label">Heapify from array</span>
            <textarea className="ds-textarea" value={arrayInput} onChange={(e) => setArrayInput(e.target.value)} />
            <button type="button" className="btn btn-secondary" onClick={runHeapify}>Run heapify</button>
            <p className="ds-hint">Heapify starts from the last parent node and sifts values downward to build a valid heap.</p>
          </div>

          <div className="ds-card">
            <span className="ds-label">Stats</span>
            <div className="ds-stats">
              <div className="ds-stat"><span className="ds-stat-value">{stats.size}</span><span className="ds-stat-key">Nodes</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{stats.root}</span><span className="ds-stat-key">Root</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{stats.height}</span><span className="ds-stat-key">Levels</span></div>
            </div>
          </div>

          {steps.length > 0 && (
            <div className="ds-card">
              <span className="ds-label">Playback</span>
              <PlaybackControls
                stepIndex={stepIndex}
                totalSteps={steps.length}
                isPlaying={isPlaying}
                onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
                onNext={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                onPlayPause={() => setIsPlaying((p) => !p)}
                onReset={() => { setStepIndex(0); setIsPlaying(false); }}
                onSpeedChange={setSpeed}
                speed={speed}
              />
            </div>
          )}
        </aside>

        <main className="ds-main">
          <div className="ds-viz">
            <div className="ds-viz-header">
              <h3 className="ds-viz-title">Tree + array view</h3>
              <p className="ds-viz-desc">{currentStep?.description || 'The same heap is shown as a tree and as its level-order array representation.'}</p>
            </div>
            <div className="heap-grid">
              <div className="heap-tree-wrap">
                <h4 className="heap-section-title">Heap tree</h4>
                <div className="heap-tree">
                  {displayHeap.map((value, index) => {
                    const pos = positions[index];
                    const parentIndex = index === 0 ? null : Math.floor((index - 1) / 2);
                    const isActive = currentStep?.active?.includes(index);
                    const isCompare = currentStep?.compare?.includes(index);
                    return (
                      <div key={`${index}-${value}`}>
                        {parentIndex != null && (() => {
                          const parent = positions[parentIndex];
                          const dx = pos.x - parent.x;
                          const dy = pos.y - parent.y;
                          const length = Math.sqrt((dx * 7.2) ** 2 + dy ** 2);
                          const angle = Math.atan2(dy, dx * 7.2) * (180 / Math.PI);
                          return <div className="heap-edge" style={{ left: `${parent.x}%`, top: `${parent.y}px`, width: `${length}px`, transform: `rotate(${angle}deg)` }} />;
                        })()}
                        <motion.div
                          className={`heap-node ${isActive ? 'active' : ''} ${isCompare ? 'compare' : ''}`}
                          style={{ left: `calc(${pos.x}% - 26px)`, top: `${pos.y}px` }}
                          layout
                        >
                          {value}
                        </motion.div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="heap-array-wrap">
                <h4 className="heap-section-title">Array representation</h4>
                <div className="heap-array">
                  {displayHeap.map((value, index) => (
                    <motion.div
                      key={`${index}-${value}`}
                      className={`heap-array-cell ${currentStep?.active?.includes(index) ? 'active' : ''} ${currentStep?.compare?.includes(index) ? 'compare' : ''}`}
                      layout
                    >
                      <span className="heap-index">[{index}]</span>
                      <span className="heap-value">{value}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="ds-log">
            <span className="ds-label">Step log</span>
            <div className="ds-log-list">
              {(log.length ? log : [{ ts: 0, msg: 'No heap operations yet. Try insert or heapify to generate steps.' }]).map((entry, index) => (
                <div key={`${entry.ts}-${index}`} className={`ds-log-entry ${index === 0 ? 'ds-log-entry--latest' : ''}`}>{entry.msg}</div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
