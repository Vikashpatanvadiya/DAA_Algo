/**
 * Binary Search — step-by-step recorder for visualization.
 */
export function binarySearchSteps(arr, target) {
  const a = [...arr].sort((x, y) => x - y);
  const steps = [];
  let left = 0;
  let right = a.length - 1;
  let comparisons = 0;

  function inRange(index) {
    return index >= left && index <= right;
  }

  function pushStep(description, highlights = {}, variables = {}) {
    steps.push({
      array: [...a],
      description,
      highlights: {
        rangeLeft: left,
        rangeRight: right,
        ...highlights,
      },
      variables: {
        n: a.length,
        target,
        left,
        right,
        comparisons,
        ...variables,
      },
    });
  }

  pushStep(
    `Starting binary search for ${target}. The array is first viewed in sorted order so we can repeatedly halve the search range.`,
    {},
    { sorted: `[${a.join(', ')}]` }
  );

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    comparisons += 1;

    pushStep(
      `Current range is [${left}..${right}]. Middle index is ${mid}, with value ${a[mid]}.`,
      { mid, compare: mid },
      { mid, 'arr[mid]': a[mid] }
    );

    if (a[mid] === target) {
      pushStep(
        `${a[mid]} matches the target ${target}, so the search is complete.`,
        { found: mid, mid },
        { mid, result: mid, 'arr[mid]': a[mid] }
      );
      return steps;
    }

    if (a[mid] < target) {
      const oldLeft = left;
      left = mid + 1;
      pushStep(
        `${a[mid]} is smaller than ${target}, so discard the left half and continue in [${left}..${right}].`,
        {
          mid,
          discarded: a.map((_, index) => index < left && index >= oldLeft),
        },
        { mid, 'arr[mid]': a[mid] }
      );
    } else {
      const oldRight = right;
      right = mid - 1;
      pushStep(
        `${a[mid]} is larger than ${target}, so discard the right half and continue in [${left}..${right}].`,
        {
          mid,
          discarded: a.map((_, index) => index > right && index <= oldRight),
        },
        { mid, 'arr[mid]': a[mid] }
      );
    }
  }

  pushStep(
    `The search range is empty now, so ${target} does not exist in the array.`,
    { notFound: true },
    { result: -1 }
  );

  return steps;
}
