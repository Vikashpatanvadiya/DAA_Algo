/**
 * Insertion Sort — pass-grid step recorder for visualization.
 *
 * Each step: { rows, currentRow, description, variables }
 *
 * rows: array of row snapshots, one per pass.
 *   Each row: {
 *     passLabel,    — e.g. "i = 1"
 *     array,        — full array snapshot for this row
 *     sortedUntil,  — index up to which elements are sorted (green), -1 = none
 *     currentIdx,   — the i position (key element to insert)
 *     compareIdx,   — index currently being compared (-1 if none)
 *     shiftingIdx,  — index being shifted right (-1 if none)
 *     openIdx,      — open slot where key will be placed (-1 if none)
 *     insertedIdx,  — where key was just placed (-1 if none)
 *     done,         — true = row is frozen (pass complete)
 *   }
 * currentRow: index of the active row
 */
export function insertionSortSteps(arr) {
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
    compareIdx: -1,
    shiftingIdx: -1,
    openIdx: -1,
    insertedIdx: -1,
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: 0,
    description: `Starting insertion sort on [${a.join(', ')}]. Each element is picked in turn and inserted into its correct position among the previously processed elements.`,
    variables: { n },
  });

  for (let i = 1; i < n; i++) {
    const key = a[i];

    // Start a new live row for this pass
    rows.push({
      passLabel: `i = ${i}`,
      array: [...a],
      sortedUntil: i - 1,
      currentIdx: i,
      compareIdx: -1,
      shiftingIdx: -1,
      openIdx: -1,
      insertedIdx: -1,
      done: false,
    });

    push(
      `Pass ${i}: pick key = ${key} at index ${i}. Insert it into the sorted portion [0..${i - 1}].`,
      { array: [...a], currentIdx: i, sortedUntil: i - 1 },
      { i, key, n }
    );

    let j = i - 1;

    while (j >= 0 && a[j] > key) {
      push(
        `Compare ${a[j]} (index ${j}) > ${key} (key). Shift ${a[j]} right to index ${j + 1}.`,
        { array: [...a], compareIdx: j, shiftingIdx: j + 1, currentIdx: i },
        { i, j, key, 'arr[j]': a[j], n }
      );

      a[j + 1] = a[j];

      push(
        `Shifted ${a[j + 1]} to index ${j + 1}. Slot ${j} is now open.`,
        { array: [...a], shiftingIdx: j + 1, openIdx: j, compareIdx: -1, currentIdx: i },
        { i, j, key, n }
      );

      j--;
    }

    a[j + 1] = key;

    // Freeze row as done
    rows[rows.length - 1] = {
      ...rows[rows.length - 1],
      array: [...a],
      sortedUntil: i,
      currentIdx: -1,
      compareIdx: -1,
      shiftingIdx: -1,
      openIdx: -1,
      insertedIdx: j + 1,
      done: true,
    };

    push(
      `Inserted key (${key}) at index ${j + 1}. Sorted portion is now [0..${i}].`,
      { array: [...a], sortedUntil: i, insertedIdx: j + 1, currentIdx: -1, openIdx: -1, shiftingIdx: -1, compareIdx: -1, done: true },
      { i, j: j + 1, key, n }
    );
  }

  // Final fully-sorted row
  rows.push({
    passLabel: 'Sorted',
    array: [...a],
    sortedUntil: n - 1,
    currentIdx: -1,
    compareIdx: -1,
    shiftingIdx: -1,
    openIdx: -1,
    insertedIdx: -1,
    done: true,
  });

  steps.push({
    rows: rows.map((r) => ({ ...r })),
    currentRow: rows.length - 1,
    description: 'Insertion sort complete. The array is fully sorted.',
    variables: { n },
  });

  return steps;
}
