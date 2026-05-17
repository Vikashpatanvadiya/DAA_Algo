/**
 * Selection Sort — pass-grid step recorder for visualization.
 *
 * Each step: { rows, currentRow, description, variables }
 *
 * rows: array of row snapshots, one per pass.
 *   Each row: {
 *     passLabel,   — e.g. "i = 0"
 *     array,       — full array snapshot for this row
 *     sortedUntil, — index up to which elements are sorted (green), -1 = none
 *     currentIdx,  — the i position (start of unsorted region, orange)
 *     minIdx,      — index of current minimum (purple)
 *     compareIdx,  — index currently being scanned (-1 if none)
 *     swapLeft,    — left index of swap bracket (-1 if none)
 *     swapRight,   — right index of swap bracket (-1 if none)
 *     swapLabel,   — label shown below swap bracket (e.g. "swapping")
 *     done,        — true = row is frozen (pass complete)
 *   }
 * currentRow: index of the active row
 */
export function selectionSortSteps(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  const rows = [];

  function push(description, activeRowPatch = {}, variables = {}) {
    const liveRows = rows.map((r, i) =>
      i === rows.length - 1 ? { ...r, ...activeRowPatch } : { ...r }
    );
    steps.push({
      rows: liveRows,
      currentRow: rows.length - 1,
      description,
      variables,
    });
  }

  // Initial row
  rows.push({
    passLabel: 'Initial',
    array: [...a],
    sortedUntil: -1,
    currentIdx: -1,
    minIdx: -1,
    compareIdx: -1,
    swapLeft: -1,
    swapRight: -1,
    swapLabel: '',
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: 0,
    description: `Starting selection sort on [${a.join(', ')}]. Each pass finds the minimum in the unsorted region and places it at the front.`,
    variables: { n },
  });

  for (let i = 0; i < n - 1; i++) {
    // Start a new live row for this pass
    rows.push({
      passLabel: `i = ${i}`,
      array: [...a],
      sortedUntil: i - 1,
      currentIdx: i,
      minIdx: i,
      compareIdx: -1,
      swapLeft: -1,
      swapRight: -1,
      swapLabel: '',
      done: false,
    });

    push(
      `Pass ${i + 1}: position i = ${i}. Assume minimum is at index ${i} (value ${a[i]}). Scanning right to find a smaller element.`,
      { array: [...a], minIdx: i, currentIdx: i },
      { i, minIdx: i, 'arr[i]': a[i], n }
    );

    let minIdx = i;

    for (let j = i + 1; j < n; j++) {
      push(
        `Comparing index ${j} (${a[j]}) with current min at index ${minIdx} (${a[minIdx]}).`,
        { array: [...a], minIdx, currentIdx: i, compareIdx: j },
        { i, j, minIdx, 'arr[j]': a[j], 'arr[minIdx]': a[minIdx], n }
      );

      if (a[j] < a[minIdx]) {
        minIdx = j;
        push(
          `New minimum found: ${a[minIdx]} at index ${minIdx}.`,
          { array: [...a], minIdx, currentIdx: i, compareIdx: j },
          { i, j, minIdx, 'new min': a[minIdx], n }
        );
      }
    }

    // Show the minimum found, clear compare highlight
    push(
      `Minimum in unsorted region is ${a[minIdx]} at index ${minIdx}.`,
      { array: [...a], minIdx, currentIdx: i, compareIdx: -1 },
      { i, minIdx, 'min value': a[minIdx], n }
    );

    if (minIdx !== i) {
      // Show swap bracket
      push(
        `Swapping ${a[i]} (index ${i}) with minimum ${a[minIdx]} (index ${minIdx}).`,
        { array: [...a], minIdx, currentIdx: i, compareIdx: -1, swapLeft: i, swapRight: minIdx, swapLabel: 'swapping' },
        { i, minIdx, swapA: a[i], swapB: a[minIdx], n }
      );

      [a[i], a[minIdx]] = [a[minIdx], a[i]];

      // Freeze row as done with sorted result
      rows[rows.length - 1] = {
        ...rows[rows.length - 1],
        array: [...a],
        sortedUntil: i,
        currentIdx: -1,
        minIdx: -1,
        compareIdx: -1,
        swapLeft: -1,
        swapRight: -1,
        swapLabel: '',
        done: true,
      };

      push(
        `${a[i]} is now in its correct sorted position at index ${i}.`,
        { array: [...a], sortedUntil: i, currentIdx: -1, minIdx: -1, swapLeft: -1, swapRight: -1, swapLabel: '', done: true },
        { i, minIdx, n }
      );
    } else {
      // No swap needed — freeze row
      rows[rows.length - 1] = {
        ...rows[rows.length - 1],
        array: [...a],
        sortedUntil: i,
        currentIdx: -1,
        minIdx: -1,
        compareIdx: -1,
        swapLeft: -1,
        swapRight: -1,
        swapLabel: '',
        done: true,
      };

      push(
        `${a[i]} is already the minimum — no swap needed. Index ${i} is sorted.`,
        { array: [...a], sortedUntil: i, currentIdx: -1, minIdx: -1, swapLeft: -1, swapRight: -1, done: true },
        { i, minIdx, n }
      );
    }
  }

  // Final fully-sorted row
  rows.push({
    passLabel: 'Sorted',
    array: [...a],
    sortedUntil: n - 1,
    currentIdx: -1,
    minIdx: -1,
    compareIdx: -1,
    swapLeft: -1,
    swapRight: -1,
    swapLabel: '',
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: rows.length - 1,
    description: 'Selection sort complete. The array is fully sorted.',
    variables: { n },
  });

  return steps;
}
