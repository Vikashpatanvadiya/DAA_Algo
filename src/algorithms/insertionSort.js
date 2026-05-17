/**
 * Insertion Sort — step-by-step recorder for visualization.
 * Each step includes: array snapshot, description, highlights, sortedUntil, and variables.
 */
export function insertionSortSteps(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  function pushStep(description, highlights = {}, sortedUntil = -1, variables = {}) {
    steps.push({
      array: [...a],
      description,
      highlights: { ...highlights },
      sortedUntil,
      variables,
    });
  }

  pushStep(
    'Starting insertion sort. We build a sorted portion on the left one element at a time, inserting each new element into its correct position.',
    { sorted: 0 },
    0,
    { n }
  );

  for (let i = 1; i < n; i++) {
    const key = a[i];
    pushStep(
      `Pick element at index ${i} (value = ${key}) — this is the key to insert into the sorted portion [0..${i - 1}].`,
      { key: i },
      i - 1,
      { i, key, n }
    );

    let j = i - 1;

    if (a[j] <= key) {
      pushStep(
        `${a[j]} ≤ ${key}: the key is already in the right place. No shifts needed.`,
        { compare: j, key: i },
        i - 1,
        { i, j, key, n, 'arr[j]': a[j] }
      );
    }

    while (j >= 0 && a[j] > key) {
      pushStep(
        `Comparing: ${a[j]} (at index ${j}) > ${key} (key). Shift ${a[j]} one position right to index ${j + 1}.`,
        { compare: j, shifting: j + 1, key: j },
        i - 1,
        { i, j, key, n, 'arr[j]': a[j] }
      );
      a[j + 1] = a[j];
      pushStep(
        `Shifted ${a[j + 1]} from index ${j} to index ${j + 1}. Slot ${j} is now open.`,
        { shifting: j + 1, open: j },
        i - 1,
        { i, j, key, n }
      );
      j--;
    }

    a[j + 1] = key;
    pushStep(
      `Inserting key (${key}) at index ${j + 1}. The sorted portion is now [0..${i}].`,
      { inserted: j + 1 },
      i,
      { i, j: j + 1, key, n }
    );
  }

  pushStep('Insertion sort complete. The array is now fully sorted.', {}, n - 1, { n });
  return steps;
}
