import { selectionSortSteps } from './selectionSort';
import { bubbleSortSteps } from './bubbleSort';
import { insertionSortSteps } from './insertionSort';
import { mergeSortSteps } from './mergeSort';
import { quickSortSteps } from './quickSort';
import { linearSearchSteps } from './linearSearch';
import { binarySearchSteps } from './binarySearch';
import { primsSteps } from './prims';
import { kruskalSteps } from './kruskal';
import { dijkstraSteps } from './dijkstra';
import { generateSteps as bTreeSteps } from './bTree';
import { bTreeSteps as tree23Steps } from './tree23';

const runners = {
  'selection-sort': selectionSortSteps,
  'bubble-sort': bubbleSortSteps,
  'insertion-sort': insertionSortSteps,
  'merge-sort': mergeSortSteps,
  'quick-sort': quickSortSteps,
  'linear-search': linearSearchSteps,
  'binary-search': binarySearchSteps,
  'prims-algorithm': primsSteps,
  'kruskals-algorithm': kruskalSteps,
  'dijkstras-algorithm': dijkstraSteps,
  'b-tree': bTreeSteps,
  '2-3-tree': tree23Steps,
};

const GRAPH_ALGOS = new Set(['prims-algorithm', 'kruskals-algorithm', 'dijkstras-algorithm']);
const TREE_ALGOS = new Set(['b-tree', '2-3-tree']);

export function getSteps(slug, input, options = {}) {
  const run = runners[slug];
  if (!run) return null;
  if (GRAPH_ALGOS.has(slug)) {
    const graph = typeof input === 'string' ? parseGraphInput(input) : input;
    if (!graph || graph.vertices.length === 0 || graph.edges.length === 0) return null;
    if (slug === 'kruskals-algorithm') return run(graph, options.startVertex);
    return run(graph, options.startVertex);
  }
  if (TREE_ALGOS.has(slug)) {
    const result = run(input, options);
    return result?.steps || [];
  }
  const arr = Array.isArray(input) ? input : parseArrayInput(input);
  if (!arr || arr.length === 0) return null;
  if (slug === 'linear-search' || slug === 'binary-search') {
    if (typeof options.target !== 'number' || Number.isNaN(options.target)) return null;
    return run(arr, options.target);
  }
  return run(arr);
}

export function parseArrayInput(str) {
  if (typeof str !== 'string') return null;
  const trimmed = str.trim().replace(/^\[|\]$/g, '');
  if (!trimmed) return [];
  const parts = trimmed.split(/[\s,]+/).filter(Boolean);
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => Number.isNaN(n))) return null;
  return nums;
}

export function parseGraphInput(str) {
  if (typeof str !== 'string') return null;
  const chunks = str
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (chunks.length === 0) return null;

  const vertices = [];
  const seen = new Set();
  const edges = [];

  for (const chunk of chunks) {
    const match = chunk.match(/^([A-Za-z0-9]+)\s*-\s*([A-Za-z0-9]+)\s*-\s*(-?\d+)$/);
    if (!match) return null;
    const [, from, to, rawWeight] = match;
    const weight = Number(rawWeight);
    if (!seen.has(from)) {
      seen.add(from);
      vertices.push(from);
    }
    if (!seen.has(to)) {
      seen.add(to);
      vertices.push(to);
    }
    edges.push({ from, to, weight });
  }

  return { vertices, edges };
}
