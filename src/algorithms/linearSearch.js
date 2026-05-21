/**
 * Linear Search — step-by-step recorder for visualization.
 */
export function linearSearchSteps(arr, target) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  function pushStep(description, highlights = {}, variables = {}) {
    steps.push({
      array: [...a],
      description,
      highlights: { ...highlights },
      variables: { n, target, ...variables },
    });
  }

  pushStep(
    `Starting linear search for ${target}. We scan from left to right and compare each value until we find the target.`,
    {},
    { n, target, currentIndex: 0, comparisons: 0 }
  );

  for (let i = 0; i < n; i++) {
    pushStep(
      `Check index ${i}. Compare ${a[i]} with target ${target}.`,
      { compare: i },
      { currentIndex: i, 'arr[i]': a[i], comparisons: i + 1 }
    );

    if (a[i] === target) {
      pushStep(
        `Found ${target} at index ${i}. Linear search stops here.`,
        { found: i },
        { result: i, 'arr[i]': a[i], comparisons: i + 1 }
      );
      return steps;
    }

    const checked = Array.from({ length: i + 1 }, (_, k) => k);
    pushStep(
      `${a[i]} is not the target, so move to the next element.`,
      { checked, compare: i },
      { currentIndex: i + 1, 'arr[i]': a[i], comparisons: i + 1 }
    );
  }

  pushStep(
    `Reached the end of the array. ${target} is not present.`,
    { notFound: true },
    { result: -1, comparisons: n }
  );

  return steps;
}
