import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PlaybackControls from '../components/PlaybackControls';
import './DataStructures.css';

let sqIdCounter = 1;
const makeBlock = (value) => ({ id: `sq-${sqIdCounter++}`, value });

function cloneBlocks(blocks) {
  return blocks.map((block) => ({ ...block }));
}

function buildStackSteps(blocks, operation, value) {
  const working = cloneBlocks(blocks);
  const steps = [];
  if (operation === 'push') {
    const next = makeBlock(value);
    steps.push({ blocks: cloneBlocks(working), description: `Prepare to push ${value} onto the stack.`, active: [] });
    const pushed = [...working, next];
    steps.push({ blocks: cloneBlocks(pushed), description: `${value} is placed on top of the stack.`, active: [next.id] });
    return { finalBlocks: pushed, steps };
  }
  const top = working[working.length - 1];
  steps.push({ blocks: cloneBlocks(working), description: top ? `The current top is ${top.value}. Pop removes that last pushed item first.` : 'The stack is empty, so pop has no effect.', active: top ? [top.id] : [] });
  if (!top) return { finalBlocks: working, steps };
  steps.push({ blocks: cloneBlocks(working), description: `Remove ${top.value} from the top of the stack.`, exit: [top.id], active: [top.id] });
  return { finalBlocks: working.slice(0, -1), steps: [...steps, { blocks: cloneBlocks(working.slice(0, -1)), description: 'The stack shrinks from the top after the pop completes.', active: [] }] };
}

function buildQueueSteps(blocks, operation, value) {
  const working = cloneBlocks(blocks);
  const steps = [];
  if (operation === 'enqueue') {
    const next = makeBlock(value);
    steps.push({ blocks: cloneBlocks(working), description: `Prepare to enqueue ${value} at the rear of the queue.`, active: [] });
    const queued = [...working, next];
    steps.push({ blocks: cloneBlocks(queued), description: `${value} enters at the rear while the front stays the same.`, active: [next.id] });
    return { finalBlocks: queued, steps };
  }
  const front = working[0];
  steps.push({ blocks: cloneBlocks(working), description: front ? `The front of the queue is ${front.value}. Dequeue removes that oldest item first.` : 'The queue is empty, so dequeue has no effect.', active: front ? [front.id] : [] });
  if (!front) return { finalBlocks: working, steps };
  steps.push({ blocks: cloneBlocks(working), description: `Remove ${front.value} from the front of the queue.`, exit: [front.id], active: [front.id] });
  return { finalBlocks: working.slice(1), steps: [...steps, { blocks: cloneBlocks(working.slice(1)), description: 'The queue shifts forward after the dequeue completes.', active: [] }] };
}

export default function StackQueueVisualizer() {
  const [mode, setMode] = useState('stack');
  const [blocks, setBlocks] = useState([makeBlock(12), makeBlock(24), makeBlock(36)]);
  const [value, setValue] = useState('48');
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [log, setLog] = useState([]);

  const currentStep = steps[stepIndex] || null;
  const displayBlocks = currentStep?.blocks || blocks;
  const operationLabel = mode === 'stack' ? ['push', 'pop'] : ['enqueue', 'dequeue'];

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
    size: blocks.length,
    front: blocks[0]?.value ?? 'null',
    rear: blocks[blocks.length - 1]?.value ?? 'null',
  }), [blocks]);

  const runOperation = (operation) => {
    const parsed = Number(value);
    if ((operation === 'push' || operation === 'enqueue') && Number.isNaN(parsed)) return;
    const result = mode === 'stack'
      ? buildStackSteps(blocks, operation, parsed)
      : buildQueueSteps(blocks, operation, parsed);
    setBlocks(result.finalBlocks);
    setSteps(result.steps);
    setStepIndex(0);
    setIsPlaying(true);
    setLog((prev) => [{ ts: Date.now(), msg: result.steps[result.steps.length - 1]?.description || 'Operation complete.' }, ...prev].slice(0, 12));
  };

  const resetDemo = () => {
    setBlocks([makeBlock(12), makeBlock(24), makeBlock(36)]);
    setSteps([]);
    setStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="ds-page">
      <div className="ds-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <h1>Stack &amp; Queue</h1>
        <p className="algo-desc">Watch push, pop, enqueue, and dequeue operations with animated blocks so the order rules stay easy to see.</p>
      </div>

      <div className="ds-layout">
        <aside className="ds-sidebar">
          <div className="ds-card">
            <span className="ds-label">Structure</span>
            <div className="sq-tabs">
              <button type="button" className={`ds-tab ${mode === 'stack' ? 'active' : ''}`} onClick={() => setMode('stack')}>Stack</button>
              <button type="button" className={`ds-tab ${mode === 'queue' ? 'active' : ''}`} onClick={() => setMode('queue')}>Queue</button>
            </div>
            <div className="ds-input-row">
              <input className="ds-input" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Enter value" />
            </div>
            <div className="ds-tabs">
              <button type="button" className="ds-tab active" onClick={() => runOperation(operationLabel[0])}>{operationLabel[0]}</button>
              <button type="button" className="ds-tab" onClick={() => runOperation(operationLabel[1])}>{operationLabel[1]}</button>
            </div>
            <p className="ds-hint">{mode === 'stack' ? 'Stack follows LIFO: last in, first out.' : 'Queue follows FIFO: first in, first out.'}</p>
          </div>

          <div className="ds-card">
            <span className="ds-label">Stats</span>
            <div className="ds-stats">
              <div className="ds-stat"><span className="ds-stat-value">{stats.size}</span><span className="ds-stat-key">Items</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{mode === 'stack' ? stats.rear : stats.front}</span><span className="ds-stat-key">{mode === 'stack' ? 'Top' : 'Front'}</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{mode === 'stack' ? 'LIFO' : stats.rear}</span><span className="ds-stat-key">{mode === 'stack' ? 'Rule' : 'Rear'}</span></div>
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

          <div className="ds-card">
            <span className="ds-label">Utility</span>
            <button type="button" className="btn" onClick={resetDemo}>Reset demo</button>
          </div>
        </aside>

        <main className="ds-main">
          <div className="ds-viz">
            <div className="ds-viz-header">
              <h3 className="ds-viz-title">{mode === 'stack' ? 'Stack blocks' : 'Queue blocks'}</h3>
              <p className="ds-viz-desc">{currentStep?.description || (mode === 'stack' ? 'Push adds on top and pop removes from the top.' : 'Enqueue adds at the rear and dequeue removes from the front.')}</p>
            </div>
            <div className="sq-surface">
              <div className={mode === 'stack' ? 'stack-column' : 'queue-row'}>
                <AnimatePresence initial={false}>
                  {displayBlocks.map((block, index) => {
                    const active = currentStep?.active?.includes(block.id);
                    const exiting = currentStep?.exit?.includes(block.id);
                    const label = mode === 'stack'
                      ? index === displayBlocks.length - 1 ? 'top' : null
                      : index === 0 ? 'front' : index === displayBlocks.length - 1 ? 'rear' : null;
                    return (
                      <motion.div
                        key={block.id}
                        className={`sq-block ${active ? 'active' : ''} ${exiting ? 'exit' : ''}`}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        {label && <span className="sq-label-inline">{label}</span>}
                        {block.value}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="ds-log">
            <span className="ds-label">Step log</span>
            <div className="ds-log-list">
              {(log.length ? log : [{ ts: 0, msg: 'No operations yet. Choose stack or queue and run an action.' }]).map((entry, index) => (
                <div key={`${entry.ts}-${index}`} className={`ds-log-entry ${index === 0 ? 'ds-log-entry--latest' : ''}`}>{entry.msg}</div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
