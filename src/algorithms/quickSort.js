/**
 * Quick Sort — tree-based step recorder for visualization.
 *
 * KEY DESIGN: child nodes (left, pivot, right) are created BEFORE the scan
 * loop so the tree always matches the description text. As each element is
 * compared, it is immediately appended to the live left or right child node.
 *
 * Each step: { nodes, activeId, description, variables }
 *
 * Node shape:
 *   { id, parentId, childIndex, array, phase, role, highlights }
 *   phase:  'unsorted' | 'sorted'
 *   role:   'partition' | 'pivot' | 'left' | 'right'
 *   highlights: { pivot: idx, compare: idx, lessThan: [idxs] }
 *
 * childIndex: 0 = left, 1 = pivot, 2 = right
 */
export function quickSortSteps(input) {
  const steps = [];
  const nodesMap = new Map();
  let idCounter = 0;

  function setNode(id, patch) {
    nodesMap.set(id, { ...nodesMap.get(id), ...patch });
  }

  function cloneNodes() {
    return Array.from(nodesMap.values()).map((n) => ({
      ...n,
      highlights: {
        ...n.highlights,
        lessThan: [...(n.highlights.lessThan || [])],
      },
    }));
  }

  function push(description, activeId, variables = {}) {
    steps.push({ nodes: cloneNodes(), activeId, description, variables });
  }

  function clearAllHighlights() {
    nodesMap.forEach((n) => {
      nodesMap.set(n.id, { ...n, highlights: { lessThan: [] } });
    });
  }

  function sort(subArr, parentId, childIndex) {
    const id = idCounter++;

    // Register this partition node
    nodesMap.set(id, {
      id,
      parentId,
      childIndex,
      array: [...subArr],
      phase: 'unsorted',
      role: 'partition',
      highlights: { lessThan: [] },
    });

    // Intro step for root only
    if (parentId === null) {
      push(
        `Starting quick sort on [${subArr.join(', ')}]. We pick a pivot, partition elements into less-than and greater-or-equal groups, then recursively sort each group.`,
        id,
        { n: subArr.length }
      );
    }

    // ── Base case ────────────────────────────────────────────────────────────
    if (subArr.length <= 1) {
      setNode(id, { phase: 'sorted' });
      push(
        subArr.length === 0
          ? `Empty partition — nothing to sort.`
          : `[${subArr[0]}] is a single element — already sorted.`,
        id,
        { element: subArr[0] ?? '—' }
      );
      return [...subArr];
    }

    // ── Choose pivot (last element) ──────────────────────────────────────────
    const pivotVal = subArr[subArr.length - 1];
    const pivotIdx = subArr.length - 1;

    setNode(id, { highlights: { pivot: pivotIdx, lessThan: [] } });
    push(
      `Partition [${subArr.join(', ')}]: pivot = ${pivotVal} (last element).`,
      id,
      { pivot: pivotVal, size: subArr.length }
    );

    // ── Create child nodes BEFORE the scan so tree matches text ──────────────
    const pivotNodeId = idCounter++;
    nodesMap.set(pivotNodeId, {
      id: pivotNodeId,
      parentId: id,
      childIndex: 1,
      array: [pivotVal],
      phase: 'sorted',
      role: 'pivot',
      highlights: { lessThan: [] },
    });

    const leftNodeId = idCounter++;
    nodesMap.set(leftNodeId, {
      id: leftNodeId,
      parentId: id,
      childIndex: 0,
      array: [],           // grows as elements are scanned
      phase: 'unsorted',
      role: 'left',
      highlights: { lessThan: [] },
    });

    const rightNodeId = idCounter++;
    nodesMap.set(rightNodeId, {
      id: rightNodeId,
      parentId: id,
      childIndex: 2,
      array: [],           // grows as elements are scanned
      phase: 'unsorted',
      role: 'right',
      highlights: { lessThan: [] },
    });

    // Show the three child nodes appearing
    push(
      `Created left partition (< ${pivotVal}), pivot [${pivotVal}], and right partition (≥ ${pivotVal}). Now scanning each element.`,
      id,
      { pivot: pivotVal }
    );

    // ── Scan loop — update child nodes live ───────────────────────────────────
    const lessThan  = [];
    const greaterEq = [];
    const lessThanIdxs = [];

    for (let k = 0; k < subArr.length - 1; k++) {
      const val = subArr[k];
      const goesLeft = val < pivotVal;

      // Highlight: pivot cell + current compare cell on parent
      clearAllHighlights();
      setNode(id, {
        highlights: {
          pivot: pivotIdx,
          compare: k,
          lessThan: [...lessThanIdxs],
        },
      });

      // Show the comparison — child nodes already visible
      push(
        `Compare ${val} with pivot ${pivotVal}: ${val} ${goesLeft ? `< ${pivotVal} → goes to LEFT partition.` : `≥ ${pivotVal} → goes to RIGHT partition.`}`,
        id,
        { comparing: val, pivot: pivotVal, decision: goesLeft ? 'left' : 'right' }
      );

      // Place element into the correct child node immediately
      if (goesLeft) {
        lessThan.push(val);
        lessThanIdxs.push(k);
        setNode(leftNodeId, { array: [...lessThan] });
        clearAllHighlights();
        setNode(id, { highlights: { pivot: pivotIdx, lessThan: [...lessThanIdxs] } });
        setNode(leftNodeId, { highlights: { lessThan: [lessThan.length - 1] } });
        push(
          `${val} placed into left partition → [${lessThan.join(', ')}].`,
          leftNodeId,
          { placed: val, 'left partition': lessThan.join(', ') }
        );
      } else {
        greaterEq.push(val);
        setNode(rightNodeId, { array: [...greaterEq] });
        clearAllHighlights();
        setNode(id, { highlights: { pivot: pivotIdx, lessThan: [...lessThanIdxs] } });
        setNode(rightNodeId, { highlights: { lessThan: [greaterEq.length - 1] } });
        push(
          `${val} placed into right partition → [${greaterEq.join(', ')}].`,
          rightNodeId,
          { placed: val, 'right partition': greaterEq.join(', ') }
        );
      }
    }

    // ── Partition complete ────────────────────────────────────────────────────
    clearAllHighlights();
    setNode(id, { highlights: { lessThan: [] } });
    push(
      `Partition complete: left [${lessThan.join(', ') || '∅'}] | pivot [${pivotVal}] | right [${greaterEq.join(', ') || '∅'}]. Now recursively sorting each side.`,
      id,
      { left: lessThan.join(', ') || '∅', pivot: pivotVal, right: greaterEq.join(', ') || '∅' }
    );

    // ── Recurse — replace placeholder nodes with real recursive results ───────
    // Remove the placeholder left/right nodes; sort() will re-create them
    nodesMap.delete(leftNodeId);
    nodesMap.delete(rightNodeId);

    const leftSorted  = sort(lessThan,  id, 0);
    const rightSorted = sort(greaterEq, id, 2);

    // ── Mark this partition as fully sorted ───────────────────────────────────
    clearAllHighlights();
    const fullSorted = [...leftSorted, pivotVal, ...rightSorted];
    setNode(id, { array: [...fullSorted], phase: 'sorted', highlights: { lessThan: [] } });
    push(
      `Partition [${subArr.join(', ')}] fully sorted → [${fullSorted.join(', ')}].`,
      id,
      { result: fullSorted.join(', ') }
    );

    return fullSorted;
  }

  sort([...input], null, 0);

  push('Quick sort complete. The array is fully sorted.', null, { n: input.length });
  return steps;
}
