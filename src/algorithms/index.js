import { selectionSortSteps } from './selectionSort';
import { bubbleSortSteps } from './bubbleSort';
import { insertionSortSteps } from './insertionSort';
import { mergeSortSteps } from './mergeSort';
import { quickSortSteps } from './quickSort';
import { linearSearchSteps } from './linearSearch';
import { binarySearchSteps } from './binarySearch';

const runners = {
  'selection-sort': selectionSortSteps,
  'bubble-sort': bubbleSortSteps,
  'insertion-sort': insertionSortSteps,
  'merge-sort': mergeSortSteps,
  'quick-sort': quickSortSteps,
  'linear-search': linearSearchSteps,
  'binary-search': binarySearchSteps,
};

export function getSteps(slug, input, options = {}) {
  const run = runners[slug];
  if (!run) return null;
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
