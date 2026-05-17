/**
 * Bubble Sort — pass-grid step recorder for visualization.
 *
 * Each step: { rows, currentRow, description, variables }
 *
 * rows: array of row snapshots, one per pass completed + the live current pass.
 *   Each row: {
 *     passLabel,   — e.g. "Pass 1"
 *     array,       — full array snapshot for this row
 *     sortedFrom,  — index from which elements are sorted (green)
 *     swapLeft,    — index of left element being swapped (-1 if none)
 *     swapRight,   — index of right element being swapped (-1 if none)
 *     compareLeft, — index of left element being compared (-1 if none)
 *     compareRight,— index of right element being compared (-1 if none)
 *     done,        — true = this row is a completed pass (no active highlights)
 *   }
 * currentRow: index into rows of the active row
 */
export function bubbleSortSteps(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  // rows accumulates as passes complete
  const rows = [];

  function push(description, activeRowPatch = {}, variables = {}) {
    // The last row in rows is the current live row — apply patch to it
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

  // Initial row — no pass started yet
  rows.push({
    passLabel: 'Initial',
    array: [...a],
    sortedFrom: n,
    swapLeft: -1, swapRight: -1,
    compareLeft: -1, compareRight: -1,
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: 0,
    description: `Starting bubble sort on [${a.join(', ')}]. Each pass bubbles the largest unsorted element to its correct position.`,
    variables: { n },
  });

  for (let i = 0; i < n - 1; i++) {
    const sortedFrom = n - i; // elements from this index onward are sorted

    // Start a new live row for this pass
    rows.push({
      passLabel: `Pass ${i + 1}`,
      array: [...a],
      sortedFrom,
      swapLeft: -1, swapRight: -1,
      compareLeft: -1, compareRight: -1,
      done: false,
    });

    push(
      `Pass ${i + 1}: scanning indices 0 → ${n - i - 2}, bubbling the largest unsorted element to index ${n - 1 - i}.`,
      { array: [...a], sortedFrom },
      { pass: i + 1, n }
    );

    let swapped = false;

    for (let j = 0; j < n - i - 1; j++) {
      // Show comparison
      push(
        `Comparing ${a[j]} (index ${j}) and ${a[j + 1]} (index ${j + 1}).`,
        { array: [...a], compareLeft: j, compareRight: j + 1, swapLeft: -1, swapRight: -1, sortedFrom },
        { pass: i + 1, j, 'arr[j]': a[j], 'arr[j+1]': a[j + 1] }
      );

      if (a[j] > a[j + 1]) {
        // Show swap about to happen
        push(
          `${a[j]} > ${a[j + 1]}: swapping.`,
          { array: [...a], swapLeft: j, swapRight: j + 1, compareLeft: -1, compareRight: -1, sortedFrom },
          { pass: i + 1, j, swapA: a[j], swapB: a[j + 1] }
        );

        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;

        // Show result after swap
        push(
          `Swapped → ${a[j]} at index ${j}, ${a[j + 1]} at index ${j + 1}.`,
          { array: [...a], compareLeft: j, compareRight: j + 1, swapLeft: -1, swapRight: -1, sortedFrom },
          { pass: i + 1, j, 'arr[j]': a[j], 'arr[j+1]': a[j + 1] }
        );
      } else {
        push(
          `${a[j]} ≤ ${a[j + 1]}: already in order, no swap.`,
          { array: [...a], compareLeft: j, compareRight: j + 1, swapLeft: -1, swapRight: -1, sortedFrom },
          { pass: i + 1, j, 'arr[j]': a[j], 'arr[j+1]': a[j + 1] }
        );
      }
    }

    // Freeze this row as done
    const newSortedFrom = n - 1 - i;
    rows[rows.length - 1] = {
      ...rows[rows.length - 1],
      array: [...a],
      sortedFrom: newSortedFrom,
      swapLeft: -1, swapRight: -1,
      compareLeft: -1, compareRight: -1,
      done: true,
    };

    push(
      `End of pass ${i + 1}: ${a[n - 1 - i]} is now in its final position at index ${n - 1 - i}.`,
      { array: [...a], sortedFrom: newSortedFrom, swapLeft: -1, swapRight: -1, compareLeft: -1, compareRight: -1, done: true },
      { pass: i + 1, n }
    );

    if (!swapped) {
      // Mark all remaining as sorted
      rows[rows.length - 1] = { ...rows[rows.length - 1], sortedFrom: 0, done: true };
      steps.push({
        rows: rows.map((r) => ({ ...r, sortedFrom: 0 })),
        currentRow: rows.length - 1,
        description: 'No swaps in this pass — array is already sorted! Early exit.',
        variables: { n },
      });
      return steps;
    }
  }

  // Final fully-sorted row
  rows.push({
    passLabel: 'Sorted',
    array: [...a],
    sortedFrom: 0,
    swapLeft: -1, swapRight: -1,
    compareLeft: -1, compareRight: -1,
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: rows.length - 1,
    description: 'Bubble sort complete. The array is fully sorted.',
    variables: { n },
  });

  return steps;
}
