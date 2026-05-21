import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PlaybackControls from '../components/PlaybackControls';
import './DataStructures.css';

let nodeIdCounter = 1;
const createNode = (value) => ({ id: `ll-${nodeIdCounter++}`, value });

function cloneNodes(nodes) {
  return nodes.map((node) => ({ ...node }));
}

function buildInsertSteps(nodes, value, position) {
  const next = createNode(value);
  const steps = [{
    nodes: cloneNodes(nodes),
    description: `Prepare to insert ${value} at the ${position}.`,
    pointers: {},
  }];

  if (position === 'head') {
    const inserted = [next, ...nodes];
    steps.push({
      nodes: cloneNodes(inserted),
      description: `New node ${value} becomes the new head and points to the old first node.`,
      pointers: { head: next.id, tail: inserted[inserted.length - 1]?.id ?? next.id },
      active: [next.id],
    });
    return { finalNodes: inserted, steps };
  }

  const working = cloneNodes(nodes);
  if (working.length === 0) {
    const inserted = [next];
    steps.push({
      nodes: cloneNodes(inserted),
      description: `The list was empty, so ${value} is both head and tail.`,
      pointers: { head: next.id, tail: next.id },
      active: [next.id],
    });
    return { finalNodes: inserted, steps };
  }

  const tail = working[working.length - 1];
  steps.push({
    nodes: cloneNodes(working),
    description: `Traverse to the tail node ${tail.value} before attaching ${value}.`,
    pointers: { tail: tail.id, curr: tail.id, next: next.id },
    active: [tail.id],
  });
  const inserted = [...working, next];
  steps.push({
    nodes: cloneNodes(inserted),
    description: `Connect ${tail.value}.next to ${value}. ${value} becomes the new tail.`,
    pointers: { head: inserted[0].id, tail: next.id },
    active: [tail.id, next.id],
  });
  return { finalNodes: inserted, steps };
}

function buildDeleteSteps(nodes, value) {
  const working = cloneNodes(nodes);
  const steps = [{
    nodes: cloneNodes(working),
    description: `Search for ${value} to delete it from the list.`,
    pointers: {},
  }];
  let prev = null;
  for (let i = 0; i < working.length; i++) {
    const node = working[i];
    steps.push({
      nodes: cloneNodes(working),
      description: `Visit node ${node.value} at index ${i}.`,
      pointers: {
        ...(prev ? { prev: prev.id } : {}),
        curr: node.id,
        head: working[0]?.id,
        tail: working[working.length - 1]?.id,
      },
      active: [node.id],
    });
    if (node.value === value) {
      const remaining = working.filter((item) => item.id !== node.id);
      steps.push({
        nodes: cloneNodes(working),
        description: `Found ${value}. Reconnect the previous node around it and remove this node.`,
        pointers: {
          ...(prev ? { prev: prev.id } : {}),
          curr: node.id,
        },
        removing: [node.id],
      });
      steps.push({
        nodes: cloneNodes(remaining),
        description: remaining.length
          ? `${value} has been removed. The list closes the gap and updates head or tail if needed.`
          : `${value} was the only node, so the list is now empty.`,
        pointers: {
          ...(remaining[0] ? { head: remaining[0].id } : {}),
          ...(remaining[remaining.length - 1] ? { tail: remaining[remaining.length - 1].id } : {}),
        },
      });
      return { finalNodes: remaining, steps };
    }
    prev = node;
  }

  steps.push({
    nodes: cloneNodes(working),
    description: `${value} is not in the list, so nothing changes.`,
    pointers: {
      ...(working[0] ? { head: working[0].id } : {}),
      ...(working[working.length - 1] ? { tail: working[working.length - 1].id } : {}),
    },
  });
  return { finalNodes: working, steps };
}

function buildReverseSteps(nodes) {
  const working = cloneNodes(nodes);
  const steps = [];

  if (working.length <= 1) {
    steps.push({
      nodes: cloneNodes(working),
      description: 'A list with zero or one node is already reversed.',
      pointers: working[0] ? { head: working[0].id, tail: working[0].id } : {},
    });
    return { finalNodes: working, steps };
  }

  const headId = working[0].id;
  const tailId = working[working.length - 1].id;

  steps.push({
    nodes: cloneNodes(working),
    description: 'Start reversing. Set prev = null, curr = head.',
    pointers: { head: headId, tail: tailId, curr: working[0].id },
    active: [working[0].id],
  });

  let prev = null;
  for (let i = 0; i < working.length; i++) {
    const curr = working[i];
    const next = i + 1 < working.length ? working[i + 1] : null;

    if (next) {
      steps.push({
        nodes: cloneNodes(working),
        description: `At ${curr.value}: save next pointer → ${next.value}.`,
        pointers: {
          ...(prev ? { prev: prev.id } : {}),
          curr: curr.id,
          next: next.id,
          head: headId,
          tail: tailId,
        },
        active: [curr.id, next.id],
      });
    }

    steps.push({
      nodes: cloneNodes(working),
      description: `Redirect ${curr.value}.next → ${prev ? prev.value : 'null'}.`,
      pointers: {
        ...(prev ? { prev: prev.id } : {}),
        curr: curr.id,
        head: headId,
        tail: tailId,
      },
      active: [curr.id],
      redirecting: [curr.id],
    });

    prev = curr;

    if (i + 1 < working.length) {
      steps.push({
        nodes: cloneNodes(working),
        description: `Move forward: prev = ${prev.value}, curr = ${working[i + 1].value}.`,
        pointers: {
          prev: prev.id,
          curr: working[i + 1].id,
          head: headId,
          tail: tailId,
        },
        active: [prev.id, working[i + 1].id],
      });
    }
  }

  const reversed = [...working].reverse();
  steps.push({
    nodes: cloneNodes(reversed),
    description: `All pointers flipped! New head = ${reversed[0].value}, new tail = ${reversed[reversed.length - 1].value}.`,
    pointers: { head: reversed[0].id, tail: reversed[reversed.length - 1].id },
    reversed: reversed.map(n => n.id),
  });

  return { finalNodes: reversed, steps };
}

export default function LinkedListVisualizer() {
  const [nodes, setNodes] = useState([createNode(10), createNode(25), createNode(40)]);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [value, setValue] = useState('18');
  const [op, setOp] = useState('insert');
  const [insertAt, setInsertAt] = useState('tail');
  const [log, setLog] = useState([]);

  const currentStep = steps[stepIndex] || null;
  const displayNodes = currentStep?.nodes || nodes;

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
    size: nodes.length,
    head: nodes[0]?.value ?? 'null',
    tail: nodes[nodes.length - 1]?.value ?? 'null',
  }), [nodes]);

  const runOperation = () => {
    const parsed = Number(value);
    if ((op === 'insert' || op === 'delete') && Number.isNaN(parsed)) return;

    let result;
    if (op === 'insert') result = buildInsertSteps(nodes, parsed, insertAt);
    else if (op === 'delete') result = buildDeleteSteps(nodes, parsed);
    else result = buildReverseSteps(nodes);

    setNodes(result.finalNodes);
    setSteps(result.steps);
    setStepIndex(0);
    setIsPlaying(true);
    setLog((prev) => [{ ts: Date.now(), msg: result.steps[result.steps.length - 1]?.description || 'Operation complete.' }, ...prev].slice(0, 12));
  };

  const resetList = () => {
    const fresh = [createNode(10), createNode(25), createNode(40)];
    setNodes(fresh);
    setSteps([]);
    setStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="ds-page">
      <div className="ds-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <h1>Linked List</h1>
        <p className="algo-desc">Insert, delete, and reverse a singly linked list while watching pointer updates happen step by step.</p>
      </div>

      <div className="ds-layout">
        <aside className="ds-sidebar">
          <div className="ds-card">
            <span className="ds-label">Operation</span>
            <div className="ds-tabs">
              {['insert', 'delete', 'reverse'].map((item) => (
                <button key={item} type="button" className={`ds-tab ${op === item ? 'active' : ''}`} onClick={() => setOp(item)}>
                  {item}
                </button>
              ))}
            </div>
            {op !== 'reverse' && (
              <div className="ds-input-row">
                <input className="ds-input" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Enter value" />
                <button type="button" className="btn btn-secondary" onClick={runOperation}>Run</button>
              </div>
            )}
            {op === 'insert' && (
              <div className="ds-inline-row">
                <select className="ds-select" value={insertAt} onChange={(e) => setInsertAt(e.target.value)}>
                  <option value="head">Insert at head</option>
                  <option value="tail">Insert at tail</option>
                </select>
              </div>
            )}
            {op === 'reverse' && (
              <button type="button" className="btn btn-secondary" onClick={runOperation}>Reverse list</button>
            )}
            <p className="ds-hint">The list is visualized from head to tail, and the pointer labels move during each operation.</p>
          </div>

          <div className="ds-card">
            <span className="ds-label">Stats</span>
            <div className="ds-stats">
              <div className="ds-stat"><span className="ds-stat-value">{stats.size}</span><span className="ds-stat-key">Nodes</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{stats.head}</span><span className="ds-stat-key">Head</span></div>
              <div className="ds-stat"><span className="ds-stat-value">{stats.tail}</span><span className="ds-stat-key">Tail</span></div>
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
            <div className="ds-inline-row">
              <button type="button" className="btn" onClick={resetList}>Reset demo</button>
            </div>
          </div>
        </aside>

        <main className="ds-main">
          <div className="ds-viz">
            <div className="ds-viz-header">
              <h3 className="ds-viz-title">Pointer animation</h3>
              <p className="ds-viz-desc">{currentStep?.description || 'Choose an operation to animate how nodes and pointers change.'}</p>
            </div>
            <div className="ll-track">
              <AnimatePresence initial={false}>
                {displayNodes.map((node, index) => {
                  const pointers = currentStep?.pointers || {};
                  const active = currentStep?.active?.includes(node.id);
                  const removing = currentStep?.removing?.includes(node.id);
                  const reversed = currentStep?.reversed?.includes(node.id);
                  const redirecting = currentStep?.redirecting?.includes(node.id);
                  return (
                    <motion.div key={node.id} className="ll-node-wrap" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}>
                      {pointers.head === node.id && <span className="ll-pointer-chip">head</span>}
                      {pointers.tail === node.id && <span className="ll-pointer-chip tail">tail</span>}
                      {pointers.prev === node.id && <span className="ll-pointer-chip prev">prev</span>}
                      {pointers.curr === node.id && <span className="ll-pointer-chip">curr</span>}
                      {pointers.next === node.id && <span className="ll-pointer-chip next">next</span>}
                      <div className={`ll-node ${active ? 'active' : ''} ${removing ? 'removing' : ''} ${reversed ? 'reversed' : ''} ${redirecting ? 'redirecting' : ''}`}>
                        <span className="ll-node-value">{node.value}</span>
                        <span className="ll-node-next">{index === displayNodes.length - 1 ? 'next → null' : 'next →'}</span>
                      </div>
                      {index < displayNodes.length - 1 && <div className="ll-arrow" />}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          <div className="ds-log">
            <span className="ds-label">Step log</span>
            <div className="ds-log-list">
              {(log.length ? log : [{ ts: 0, msg: 'No operations yet. Try insert, delete, or reverse.' }]).map((entry, index) => (
                <div key={`${entry.ts}-${index}`} className={`ds-log-entry ${index === 0 ? 'ds-log-entry--latest' : ''}`}>{entry.msg}</div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
