import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import VizWithAnnotation from '../components/VizWithAnnotation';
import MergeSortTree from '../components/MergeSortTree';
import QuickSortTree from '../components/QuickSortTree';
import BubbleSortViz from '../components/BubbleSortViz';
import SelectionSortViz from '../components/SelectionSortViz';
import InsertionSortViz from '../components/InsertionSortViz';
import SearchArrayViz from '../components/SearchArrayViz';
import GraphViz from '../components/GraphViz';
import BTreeViz from '../components/BTreeViz';
import TreeInfoPanel from '../components/TreeInfoPanel';
import ErrorBoundary from '../components/ErrorBoundary';
import PlaybackControls from '../components/PlaybackControls';
import VariablesPanel from '../components/VariablesPanel';
import { getSteps, parseArrayInput } from '../algorithms';
import { getAlgorithmBySlug } from '../data/algorithms';
import './Visualizer.css';

const GRAPH_ALGOS = new Set(['prims-algorithm', 'kruskals-algorithm', 'dijkstras-algorithm']);
const TREE_ALGOS = new Set(['b-tree', '2-3-tree']);

const defaultInputs = {
  'selection-sort': '64, 25, 12, 22, 11',
  'bubble-sort': '64, 34, 25, 12, 22, 11, 90',
  'insertion-sort': '12, 11, 13, 5, 6',
  'merge-sort': '38, 27, 43, 3, 9, 82, 10',
  'quick-sort': '20, 2, 9, 7, 12, 15, 1, 6, 8',
  'linear-search': '7, 3, 9, 1, 5',
  'binary-search': '2, 4, 6, 8, 10, 12, 14',
  'prims-algorithm': 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
  'kruskals-algorithm': 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
  'dijkstras-algorithm': 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
  'b-tree': 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, ins:17, ins:25',
  '2-3-tree': 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, ins:17',
};

const defaultTargets = {
  'linear-search': '1',
  'binary-search': '10',
};

const defaultStartVertices = {
  'prims-algorithm': 'A',
  'kruskals-algorithm': 'A',
  'dijkstras-algorithm': 'A',
};

export default function Visualizer() {
  const { slug } = useParams();
  const algo = useMemo(() => getAlgorithmBySlug(slug), [slug]);
  const [inputStr, setInputStr] = useState(defaultInputs[slug] || '5, 2, 8, 1, 9');
  const [targetStr, setTargetStr] = useState(defaultTargets[slug] || '');
  const [startVertex, setStartVertex] = useState(defaultStartVertices[slug] || '');
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [activeTab, setActiveTab] = useState('visualize');
  const playRef = useRef(null);
  const isSearchAlgo = slug === 'linear-search' || slug === 'binary-search';
  const isGraphAlgo = GRAPH_ALGOS.has(slug);
  const isTreeAlgo = TREE_ALGOS.has(slug);

  useEffect(() => {
    if (!algo || !slug) return;
    if (isGraphAlgo) {
      const opts = { startVertex: startVertex.trim() || undefined };
      const s = getSteps(slug, inputStr, opts);
      setSteps(s || []);
      setStepIndex(0);
      return;
    }
    if (isTreeAlgo) {
      const s = getSteps(slug, inputStr, {});
      setSteps(s || []);
      setStepIndex(0);
      return;
    }
    const parsed = parseArrayInput(inputStr);
    if (!parsed || parsed.length === 0) {
      setSteps([]);
      setStepIndex(0);
      return;
    }
    const target = isSearchAlgo ? Number(targetStr) : undefined;
    if (isSearchAlgo && Number.isNaN(target)) {
      setSteps([]);
      setStepIndex(0);
      return;
    }
    const s = getSteps(slug, parsed, { target });
    setSteps(s || []);
    setStepIndex(0);
  }, [slug]);

  const runVisualization = useCallback(() => {
    if (isGraphAlgo) {
      const opts = { startVertex: startVertex.trim() || undefined };
      const s = getSteps(slug, inputStr, opts);
      setSteps(s || []);
      setStepIndex(0);
      return;
    }
    if (isTreeAlgo) {
      const s = getSteps(slug, inputStr, {});
      setSteps(s || []);
      setStepIndex(0);
      return;
    }
    const parsed = parseArrayInput(inputStr);
    if (!parsed || parsed.length === 0) {
      setSteps([]);
      setStepIndex(0);
      return;
    }
    const target = isSearchAlgo ? Number(targetStr) : undefined;
    if (isSearchAlgo && Number.isNaN(target)) {
      setSteps([]);
      setStepIndex(0);
      return;
    }
    const s = getSteps(slug, parsed, { target });
    setSteps(s || []);
    setStepIndex(0);
  }, [slug, inputStr, targetStr, startVertex, isSearchAlgo, isGraphAlgo, isTreeAlgo]);

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const delay = 1500 / speed;
    playRef.current = setInterval(() => {
      setStepIndex((i) => {
        if (i >= steps.length - 1) {
          setIsPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, delay);
    return () => clearInterval(playRef.current);
  }, [isPlaying, steps.length, speed]);

  useEffect(() => {
    setInputStr(defaultInputs[slug] || '5, 2, 8, 1, 9');
    setTargetStr(defaultTargets[slug] || '');
    setStartVertex(defaultStartVertices[slug] || '');
  }, [slug]);

  const currentStep = steps[stepIndex];
  const hasSteps = steps.length > 0 && currentStep;

  if (!algo) {
    return (
      <div className="visualizer-page error-state">
        <p>Algorithm not found.</p>
        <Link to="/">← Back to catalog</Link>
      </div>
    );
  }

  return (
    <div className="visualizer-page">
      <div className="visualizer-header">
        <Link to="/" className="back-link">← All algorithms</Link>
        <h1>{algo.name}</h1>
        <p className="algo-desc">{algo.description}</p>
      </div>

      <div className="tabs">
        {['visualize', 'code', 'complexity', 'test-cases'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'visualize' && '▶ Visualize'}
            {tab === 'code' && '{ } Code'}
            {tab === 'complexity' && '⏱ Complexity'}
            {tab === 'test-cases' && '✓ Test cases'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'visualize' && (
          <motion.div
            key="visualize"
            className="tab-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="user-input-section">
              <label>
                <span>{isGraphAlgo ? 'Weighted edges (from-to-weight)' : isTreeAlgo ? 'Operations (ins:X, del:X)' : 'Your array (comma or space separated)'}</span>
                {isGraphAlgo ? (
                  <textarea
                    value={inputStr}
                    onChange={(e) => setInputStr(e.target.value)}
                    placeholder="e.g. A-B-4, A-C-2, B-C-1"
                    className="input-array input-graph"
                  />
                ) : isTreeAlgo ? (
                  <textarea
                    value={inputStr}
                    onChange={(e) => setInputStr(e.target.value)}
                    placeholder="e.g. ins:10, ins:20, ins:5, del:6"
                    className="input-array input-graph"
                  />
                ) : (
                  <input
                    type="text"
                    value={inputStr}
                    onChange={(e) => setInputStr(e.target.value)}
                    placeholder="e.g. 64, 25, 12, 22, 11"
                    className="input-array"
                  />
                )}
              </label>
              {isSearchAlgo && (
                <label>
                  <span>Target value</span>
                  <input
                    type="text"
                    value={targetStr}
                    onChange={(e) => setTargetStr(e.target.value)}
                    placeholder="e.g. 10"
                    className="input-array input-target"
                  />
                </label>
              )}
              {isGraphAlgo && (
                <label>
                  <span>Start vertex</span>
                  <input
                    type="text"
                    value={startVertex}
                    onChange={(e) => setStartVertex(e.target.value)}
                    placeholder="e.g. A"
                    className="input-array input-target"
                  />
                </label>
              )}
              <button type="button" className="btn btn-secondary" onClick={runVisualization}>
                Run with this input
              </button>
            </div>

            {hasSteps && (
              <>
                <div className="step-progress" role="progressbar" aria-valuenow={stepIndex + 1} aria-valuemin={1} aria-valuemax={steps.length}>
                  <div className="step-progress-fill" style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} />
                </div>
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
                <div className="viz-with-vars">
                    <div className={`viz-area${(slug === 'merge-sort' || slug === 'quick-sort' || slug === 'bubble-sort' || slug === 'selection-sort' || slug === 'insertion-sort' || isGraphAlgo || isTreeAlgo) ? ' viz-area--tree' : ''}`}>
                    <ErrorBoundary>
                      {slug === 'merge-sort' ? (
                        <MergeSortTree
                          nodes={currentStep.nodes}
                          activeId={currentStep.activeId}
                          description={currentStep.description}
                        />
                      ) : slug === 'quick-sort' ? (
                        <QuickSortTree
                          nodes={currentStep.nodes}
                          activeId={currentStep.activeId}
                          description={currentStep.description}
                        />
                      ) : slug === 'bubble-sort' ? (
                        <BubbleSortViz
                          rows={currentStep.rows}
                          currentRow={currentStep.currentRow}
                          description={currentStep.description}
                        />
                      ) : slug === 'selection-sort' ? (
                        <SelectionSortViz
                          rows={currentStep.rows}
                          currentRow={currentStep.currentRow}
                          description={currentStep.description}
                        />
                      ) : slug === 'insertion-sort' ? (
                        <InsertionSortViz
                          rows={currentStep.rows}
                          currentRow={currentStep.currentRow}
                          description={currentStep.description}
                        />
                      ) : isSearchAlgo ? (
                        <SearchArrayViz
                          array={currentStep.array}
                          highlights={currentStep.highlights}
                          description={currentStep.description}
                        />
                      ) : isGraphAlgo ? (
                        <GraphViz step={currentStep} algoType={slug === 'kruskals-algorithm' ? 'kruskal' : slug === 'dijkstras-algorithm' ? 'dijkstra' : 'prim'} />
                      ) : isTreeAlgo ? (
                        <BTreeViz step={currentStep} />
                      ) : (
                        <VizWithAnnotation
                          array={currentStep.array}
                          highlights={currentStep.highlights}
                          sortedUntil={currentStep.sortedUntil}
                          description={currentStep.description}
                        />
                      )}
                    </ErrorBoundary>
                  </div>
                  {isTreeAlgo ? (
                    <TreeInfoPanel step={currentStep} />
                  ) : (
                    <VariablesPanel variables={currentStep.variables} />
                  )}
                </div>
              </>
            )}

            {!hasSteps && (
              <p className="text-muted">
                {isTreeAlgo
                  ? 'Enter operations like ins:10, ins:20, del:6 then click "Run with this input".'
                  : isGraphAlgo
                  ? 'Enter weighted edges like A-B-4 plus a start vertex, then click "Run with this input".'
                  : isSearchAlgo
                  ? 'Enter a valid array and target value, then click "Run with this input".'
                  : 'Enter a valid array (e.g. 5, 2, 8, 1) and click "Run with this input".'}
              </p>
            )}
          </motion.div>
        )}

        {activeTab === 'code' && (
          <motion.div
            key="code"
            className="tab-panel code-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="code-block">
              <pre><code>{algo.cCode || '// Code not available'}</code></pre>
            </div>
          </motion.div>
        )}

        {activeTab === 'complexity' && (
          <motion.div
            key="complexity"
            className="tab-panel complexity-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="complexity-grid">
              <div className="complexity-card">
                <h4>Time complexity</h4>
                <ul>
                  {algo.timeComplexity?.best && <li><strong>Best:</strong> <code>{algo.timeComplexity.best}</code></li>}
                  {algo.timeComplexity?.average && <li><strong>Average:</strong> <code>{algo.timeComplexity.average}</code></li>}
                  {algo.timeComplexity?.worst && <li><strong>Worst:</strong> <code>{algo.timeComplexity.worst}</code></li>}
                </ul>
              </div>
              <div className="complexity-card">
                <h4>Space complexity</h4>
                <p><code>{algo.spaceComplexity}</code></p>
              </div>
              {(algo.stable != null || algo.inPlace != null) && (
                <div className="complexity-card">
                  <h4>Properties</h4>
                  <ul>
                    {algo.stable != null && <li>Stable: {algo.stable ? 'Yes' : 'No'}</li>}
                    {algo.inPlace != null && <li>In-place: {algo.inPlace ? 'Yes' : 'No'}</li>}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'test-cases' && (
          <motion.div
            key="test-cases"
            className="tab-panel test-cases-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-muted">Use these examples as input in the Visualize tab to see the algorithm in action.</p>
            <div className="test-cases-list">
              {(algo.testCases || []).map((tc, i) => (
                <div key={i} className="test-case-card">
                  <div className="test-case-desc">{tc.description}</div>
                  <div className="test-case-io">
                    <span>Input: <code>{JSON.stringify(tc.input)}</code></span>
                    <span>Output: <code>{JSON.stringify(tc.expectedOutput)}</code></span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => {
                      setInputStr(Array.isArray(tc.input) ? tc.input.join(', ') : String(tc.input));
                      if (tc.target != null) setTargetStr(String(tc.target));
                      if (tc.startVertex != null) setStartVertex(String(tc.startVertex));
                      setActiveTab('visualize');
                    }}
                  >
                    Use this input
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
