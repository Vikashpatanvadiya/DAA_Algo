/**
 * Merge Sort — tree-based step recorder for visualization.
 *
 * Each step: { nodes, activeId, description, variables }
 *
 * Each node: {
 *   id, parentId, childIndex,
 *   array,          — current array content of this node
 *   phase,          — 'divide' (blue) | 'merged' (green)
 *   midMark,        — index of split line (divide phase only)
 *   highlights,     — { compare: idx, taken: idx, placed: idx }
 *                     indices within THIS node's array to highlight
 * }
 *
 * During a merge step the parent node shows a growing merged array
 * with the most-recently-placed cell highlighted (phase stays 'divide'
 * until the merge is complete, then flips to 'merged').
 * The two child nodes highlight the cell currently being compared / taken.
 */
export function mergeSortSteps(input) {
  const steps = [];
  const nodesMap = new Map();
  let idCounter = 0;

  function setNode(id, patch) {
    nodesMap.set(id, { ...nodesMap.get(id), ...patch });
  }

  function cloneNodes() {
    return Array.from(nodesMap.values()).map((n) => ({ ...n, highlights: { ...n.highlights } }));
  }

  function push(description, activeId, variables = {}) {
    steps.push({ nodes: cloneNodes(), activeId, description, variables });
  }

  // Clear all highlights on every node
  function clearAllHighlights() {
    nodesMap.forEach((n) => { nodesMap.set(n.id, { ...n, highlights: {} }); });
  }

  function sort(subArr, parentId, childIndex) {
    const id = idCounter++;
    const n = subArr.length;
    const mid = n > 1 ? Math.floor((n - 1) / 2) : null;

    nodesMap.set(id, {
      id,
      parentId,
      childIndex,
      array: [...subArr],
      phase: 'divide',
      midMark: mid,
      highlights: {},
    });

    if (parentId === null) {
      push(
        `Starting merge sort on [${subArr.join(', ')}]. We will recursively split the array in half, then merge the sorted halves back together.`,
        id,
        { n }
      );
    }

    if (n === 0) {
      return [];
    }

    if (n === 1) {
      push(
        `[${subArr[0]}] is a single element — already sorted.`,
        id,
        { element: subArr[0] }
      );
      setNode(id, { phase: 'merged', midMark: null, highlights: {} });
      push(`[${subArr[0]}] is a base case — marked sorted.`, id, { element: subArr[0] });
      return [...subArr];
    }

    // ── Divide step ──────────────────────────────────────────────────────────
    const leftPart = subArr.slice(0, mid + 1);
    const rightPart = subArr.slice(mid + 1);
    push(
      `Dividing [${subArr.join(', ')}] at index ${mid} → left [${leftPart.join(', ')}] and right [${rightPart.join(', ')}].`,
      id,
      { size: n, mid }
    );

    // ── Recurse ──────────────────────────────────────────────────────────────
    const leftChildId  = idCounter;          // next id will be the left child root
    const leftSorted   = sort(leftPart, id, 0);
    const rightChildId = idCounter;          // next id will be the right child root
    const rightSorted  = sort(rightPart, id, 1);

    // ── Merge phase ───────────────────────────────────────────────────────────
    // Keep the original array visible until merge is done — don't set to []
    // Just mark it as active (still blue) and clear highlights
    setNode(id, { phase: 'divide', midMark: null, highlights: {} });

    push(
      `Both halves sorted. Now merging [${leftSorted.join(', ')}] and [${rightSorted.join(', ')}] into one sorted array.`,
      id,
      { left: leftSorted.join(', '), right: rightSorted.join(', ') }
    );

    const merged = [];
    let i = 0; // pointer into leftSorted
    let j = 0; // pointer into rightSorted

    while (i < leftSorted.length && j < rightSorted.length) {
      // Highlight the two elements being compared
      clearAllHighlights();
      if (leftChildId !== undefined)  setNode(leftChildId,  { highlights: { compare: i } });
      if (rightChildId !== undefined) setNode(rightChildId, { highlights: { compare: j } });
      setNode(id, { array: [...merged] });

      push(
        `Comparing left[${i}] = ${leftSorted[i]} with right[${j}] = ${rightSorted[j]}.`,
        id,
        { 'left[i]': leftSorted[i], 'right[j]': rightSorted[j], i, j }
      );

      if (leftSorted[i] <= rightSorted[j]) {
        clearAllHighlights();
        if (leftChildId !== undefined)  setNode(leftChildId,  { highlights: { taken: i } });
        if (rightChildId !== undefined) setNode(rightChildId, { highlights: { compare: j } });
        merged.push(leftSorted[i]);
        setNode(id, { array: [...merged], highlights: { placed: merged.length - 1 } });
        push(
          `${leftSorted[i]} ≤ ${rightSorted[j]}: take ${leftSorted[i]} from left → position ${merged.length - 1}.`,
          id,
          { taken: leftSorted[i], from: 'left', 'merged so far': merged.join(', ') }
        );
        i++;
      } else {
        clearAllHighlights();
        if (leftChildId !== undefined)  setNode(leftChildId,  { highlights: { compare: i } });
        if (rightChildId !== undefined) setNode(rightChildId, { highlights: { taken: j } });
        merged.push(rightSorted[j]);
        setNode(id, { array: [...merged], highlights: { placed: merged.length - 1 } });
        push(
          `${leftSorted[i]} > ${rightSorted[j]}: take ${rightSorted[j]} from right → position ${merged.length - 1}.`,
          id,
          { taken: rightSorted[j], from: 'right', 'merged so far': merged.join(', ') }
        );
        j++;
      }
    }

    // Copy remaining left elements
    while (i < leftSorted.length) {
      clearAllHighlights();
      if (leftChildId !== undefined) setNode(leftChildId, { highlights: { taken: i } });
      merged.push(leftSorted[i]);
      setNode(id, { array: [...merged], highlights: { placed: merged.length - 1 } });
      push(
        `Copying remaining left element ${leftSorted[i]} → position ${merged.length - 1}.`,
        id,
        { taken: leftSorted[i], from: 'left', 'merged so far': merged.join(', ') }
      );
      i++;
    }

    // Copy remaining right elements
    while (j < rightSorted.length) {
      clearAllHighlights();
      if (rightChildId !== undefined) setNode(rightChildId, { highlights: { taken: j } });
      merged.push(rightSorted[j]);
      setNode(id, { array: [...merged], highlights: { placed: merged.length - 1 } });
      push(
        `Copying remaining right element ${rightSorted[j]} → position ${merged.length - 1}.`,
        id,
        { taken: rightSorted[j], from: 'right', 'merged so far': merged.join(', ') }
      );
      j++;
    }

    // Merge complete — flip parent to green, clear all highlights
    clearAllHighlights();
    setNode(id, { array: [...merged], phase: 'merged', midMark: null, highlights: {} });
    push(
      `Merge complete → [${merged.join(', ')}].`,
      id,
      { result: merged.join(', ') }
    );

    return merged;
  }

  sort([...input], null, 0);

  push('Merge sort complete. The array is fully sorted.', null, { n: input.length });
  return steps;
}
