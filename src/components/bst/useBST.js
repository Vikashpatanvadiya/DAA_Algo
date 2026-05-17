import { useState, useCallback, useRef, useEffect } from 'react';

// ── BST node ──────────────────────────────────────────────────────────────────
function makeNode(val) {
  return { val, left: null, right: null, id: `n${val}_${Date.now()}` };
}

// ── Deep-clone a tree (so each step snapshot is independent) ─────────────────
function cloneTree(node) {
  if (!node) return null;
  return { ...node, left: cloneTree(node.left), right: cloneTree(node.right) };
}

// ─────────────────────────────────────────────────────────────────────────────
// INSERT
// Each step carries: { tree (snapshot), highlight, message }
// The tree snapshot shows the tree AS IT LOOKS at that step:
//   - comparison steps: original tree (node not yet inserted)
//   - insert step: tree WITH the new node already added
// ─────────────────────────────────────────────────────────────────────────────
function bstInsert(root, val) {
  const steps = [];

  // We build the final tree first, then replay with snapshots
  // Strategy: record the path, then emit steps with progressive snapshots

  const path = []; // { node, dir } pairs traversed

  // Phase 1: find insertion point and record path
  function findPath(node, parent, dir) {
    if (!node) {
      path.push({ node: null, parent, dir, isInsert: true });
      return;
    }
    path.push({ node, parent, dir, isInsert: false });
    if (val === node.val) return; // duplicate
    if (val < node.val) findPath(node.left, node, 'left');
    else                findPath(node.right, node, 'right');
  }
  findPath(root, null, null);

  // Phase 2: build the final tree
  function doInsert(node) {
    if (!node) return makeNode(val);
    if (val === node.val) return node;
    if (val < node.val) return { ...node, left: doInsert(node.left) };
    return { ...node, right: doInsert(node.right) };
  }
  const finalTree = doInsert(cloneTree(root));

  // Phase 3: emit steps
  // For comparison steps → show original tree (node not yet inserted)
  // For the final insert step → show finalTree
  for (let i = 0; i < path.length; i++) {
    const { node, parent, dir, isInsert } = path[i];

    if (isInsert) {
      // The new node is now in finalTree — show it highlighted green
      steps.push({
        tree: cloneTree(finalTree),
        highlight: {},   // will be filled below
        message: parent
          ? `${val} ${dir === 'left' ? '<' : '>'} ${parent.val} → inserted as ${dir} child of ${parent.val}`
          : `Tree is empty — ${val} becomes the root`,
        type: 'insert',
      });
      // Find the new node id in finalTree to highlight it
      const newNodeId = findNodeId(finalTree, val);
      if (newNodeId) steps[steps.length - 1].highlight = { [newNodeId]: 'green' };
    } else {
      // Comparison step — show original tree, highlight current node orange
      steps.push({
        tree: cloneTree(root),   // original tree, node not yet inserted
        highlight: { [node.id]: 'orange' },
        message: `${val} ${val < node.val ? '< ' + node.val + ' → go left' : val > node.val ? '> ' + node.val + ' → go right' : '= ' + node.val + ' (duplicate, skip)'}`,
        type: 'compare',
      });
    }
  }

  return { root: finalTree, steps };
}

function findNodeId(root, val) {
  if (!root) return null;
  if (root.val === val) return root.id;
  return findNodeId(root.left, val) || findNodeId(root.right, val);
}

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH — tree never changes, just highlight traversal path
// ─────────────────────────────────────────────────────────────────────────────
function bstSearch(root, val) {
  const steps = [];

  function srch(node) {
    if (!node) {
      steps.push({
        tree: cloneTree(root),
        highlight: {},
        message: `${val} not found in the tree`,
        type: 'not-found',
      });
      return;
    }
    const isFound = node.val === val;
    steps.push({
      tree: cloneTree(root),
      highlight: { [node.id]: isFound ? 'green' : 'orange' },
      message: isFound
        ? `Found ${val}! ✓`
        : `${val} ${val < node.val ? '< ' + node.val + ' → go left' : '> ' + node.val + ' → go right'}`,
      type: isFound ? 'found' : 'compare',
    });
    if (isFound) return;
    if (val < node.val) srch(node.left);
    else                srch(node.right);
  }

  srch(root);
  return { steps };
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE — each step shows the tree at that moment
// ─────────────────────────────────────────────────────────────────────────────
function bstDelete(root, val) {
  const steps = [];

  function findMin(node) {
    while (node.left) node = node.left;
    return node;
  }

  // We need to emit steps with intermediate tree states.
  // Strategy: emit comparison steps with original tree, then emit
  // the deletion step with the final tree.

  // First find the node and record path
  const path = [];
  function findPath(node) {
    if (!node) { path.push({ node: null }); return; }
    path.push({ node });
    if (val < node.val)      findPath(node.left);
    else if (val > node.val) findPath(node.right);
    // else: found, stop
  }
  findPath(root);

  // Build final tree
  function doDelete(node) {
    if (!node) return null;
    if (val < node.val) return { ...node, left: doDelete(node.left) };
    if (val > node.val) return { ...node, right: doDelete(node.right) };
    // Found
    if (!node.left && !node.right) return null;
    if (!node.left)  return node.right;
    if (!node.right) return node.left;
    const succ = findMin(node.right);
    return { ...node, val: succ.val, id: node.id, right: doDelete(node.right) };
  }
  const finalTree = doDelete(cloneTree(root));

  // Emit comparison steps with original tree
  for (const { node } of path) {
    if (!node) {
      steps.push({
        tree: cloneTree(root),
        highlight: {},
        message: `${val} not found in the tree`,
        type: 'not-found',
      });
      return { root, steps };
    }
    if (node.val === val) break; // found — emit deletion steps below
    steps.push({
      tree: cloneTree(root),
      highlight: { [node.id]: 'orange' },
      message: `${val} ${val < node.val ? '< ' + node.val + ' → go left' : '> ' + node.val + ' → go right'}`,
      type: 'compare',
    });
  }

  // Found the node — determine deletion case
  const targetNode = path[path.length - 1].node;
  if (!targetNode || targetNode.val !== val) {
    // Walked off the tree
    steps.push({ tree: cloneTree(root), highlight: {}, message: `${val} not found`, type: 'not-found' });
    return { root, steps };
  }

  if (!targetNode.left && !targetNode.right) {
    // Leaf deletion
    steps.push({
      tree: cloneTree(root),
      highlight: { [targetNode.id]: 'red' },
      message: `${val} is a leaf — highlight it for removal`,
      type: 'delete-leaf',
    });
    steps.push({
      tree: cloneTree(finalTree),
      highlight: {},
      message: `${val} removed from the tree`,
      type: 'delete-done',
    });
  } else if (!targetNode.left || !targetNode.right) {
    const child = targetNode.left || targetNode.right;
    steps.push({
      tree: cloneTree(root),
      highlight: { [targetNode.id]: 'red', [child.id]: 'purple' },
      message: `${val} has one child (${child.val}) — replace with child`,
      type: 'delete-one-child',
    });
    steps.push({
      tree: cloneTree(finalTree),
      highlight: {},
      message: `${val} replaced by ${child.val}`,
      type: 'delete-done',
    });
  } else {
    const succ = findMin(targetNode.right);
    steps.push({
      tree: cloneTree(root),
      highlight: { [targetNode.id]: 'red', [succ.id]: 'purple' },
      message: `${val} has two children — inorder successor is ${succ.val}`,
      type: 'delete-two-children',
    });
    steps.push({
      tree: cloneTree(root),
      highlight: { [targetNode.id]: 'purple' },
      message: `Replace ${val} with successor ${succ.val}, then remove ${succ.val} from right subtree`,
      type: 'replace',
    });
    steps.push({
      tree: cloneTree(finalTree),
      highlight: {},
      message: `Deletion complete — tree restructured`,
      type: 'delete-done',
    });
  }

  return { root: finalTree, steps };
}

// ─────────────────────────────────────────────────────────────────────────────
// TRAVERSAL — tree never changes
// ─────────────────────────────────────────────────────────────────────────────
function bstTraverse(root, type) {
  const steps = [];
  const result = [];

  function emit(node) {
    steps.push({
      tree: cloneTree(root),
      highlight: { [node.id]: 'green' },
      message: `${type}: visiting ${node.val}`,
      sequence: [...result, node.val],
      type: 'traverse',
    });
    result.push(node.val);
  }

  function inorder(node)    { if (!node) return; inorder(node.left); emit(node); inorder(node.right); }
  function preorder(node)   { if (!node) return; emit(node); preorder(node.left); preorder(node.right); }
  function postorder(node)  { if (!node) return; postorder(node.left); postorder(node.right); emit(node); }
  function levelorder(node) {
    if (!node) return;
    const q = [node];
    while (q.length) { const n = q.shift(); emit(n); if (n.left) q.push(n.left); if (n.right) q.push(n.right); }
  }

  if (type === 'inorder')    inorder(root);
  if (type === 'preorder')   preorder(root);
  if (type === 'postorder')  postorder(root);
  if (type === 'levelorder') levelorder(root);

  return { steps, result };
}

// ─────────────────────────────────────────────────────────────────────────────
// BALANCE — visualize restructuring ON the original tree
//
// Strategy:
//   1. Show original tree, highlight unbalanced nodes (balance factor > 1) in red
//   2. Show inorder traversal collecting sorted values — highlight each node
//      visited in sequence (orange → green as collected)
//   3. Show the tree morphing level by level:
//      - Each step highlights the node being "moved" to its new position
//      - Reuse original node IDs where values match so Framer Motion
//        animates the node smoothly to its new position
//   4. Final step shows fully balanced tree
// ─────────────────────────────────────────────────────────────────────────────
function bstBalance(root) {
  const steps = [];
  const origHeight = getHeight(root);

  // ── Step 1: collect sorted values + build id→val map from original tree ──
  const vals = [];
  const origIdMap = new Map(); // val → id (from original tree, reuse for smooth animation)

  function collectInorder(node) {
    if (!node) return;
    collectInorder(node.left);
    vals.push(node.val);
    origIdMap.set(node.val, node.id); // remember original id for this value
    collectInorder(node.right);
  }
  collectInorder(root);

  if (vals.length === 0) return { root: null, steps: [] };

  // ── Step 2: find unbalanced nodes ──
  function getBalanceFactor(node) {
    if (!node) return 0;
    return getHeight(node.left) - getHeight(node.right);
  }

  function findUnbalanced(node, result = []) {
    if (!node) return result;
    const bf = getBalanceFactor(node);
    if (Math.abs(bf) > 1) result.push({ id: node.id, val: node.val, bf });
    findUnbalanced(node.left, result);
    findUnbalanced(node.right, result);
    return result;
  }

  const unbalancedNodes = findUnbalanced(root);
  const unbalancedHighlight = {};
  unbalancedNodes.forEach(({ id }) => { unbalancedHighlight[id] = 'red'; });

  // ── Step 3: build balanced tree reusing original IDs where possible ──
  function buildBalanced(arr, lo, hi) {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    const val = arr[mid];
    // Reuse original node id so Framer Motion animates position change
    const id = origIdMap.get(val) || `n${val}_${Date.now()}`;
    const node = { val, id, left: null, right: null };
    node.left  = buildBalanced(arr, lo, mid - 1);
    node.right = buildBalanced(arr, mid + 1, hi);
    return node;
  }
  const balancedRoot = buildBalanced(vals, 0, vals.length - 1);

  // ── Emit steps ──

  // Step A: show original tree with unbalanced nodes highlighted red
  steps.push({
    tree: cloneTree(root),
    highlight: unbalancedHighlight,
    message: `Tree height = ${origHeight}. Nodes highlighted in red have balance factor > 1 and cause imbalance.`,
    type: 'balance-start',
  });

  // Step B: inorder traversal — highlight each node as it's collected
  const collected = [];
  function emitInorder(node) {
    if (!node) return;
    emitInorder(node.left);
    collected.push(node.val);
    const hl = {};
    collected.forEach((v) => { hl[origIdMap.get(v)] = 'green'; });
    hl[node.id] = 'orange'; // currently visiting
    steps.push({
      tree: cloneTree(root),
      highlight: hl,
      message: `Inorder traversal: collecting ${node.val} → sorted so far: [${collected.join(', ')}]`,
      type: 'balance-collect',
    });
    emitInorder(node.right);
  }
  emitInorder(root);

  // Step C: show sorted array collected
  steps.push({
    tree: cloneTree(root),
    highlight: Object.fromEntries([...origIdMap.entries()].map(([, id]) => [id, 'green'])),
    message: `All ${vals.length} values collected in sorted order: [${vals.join(', ')}]. Now rebuilding with middle element as root.`,
    type: 'balance-sorted',
  });

  // Step D: show the balanced tree being built level by level
  // BFS order of the balanced tree = level-by-level insertion order
  const bfsOrder = [];
  const bfsQueue = [balancedRoot];
  while (bfsQueue.length) {
    const n = bfsQueue.shift();
    if (!n) continue;
    bfsOrder.push(n);
    bfsQueue.push(n.left, n.right);
  }

  // Build partial balanced tree incrementally, emitting a step per node
  // We show the BALANCED tree structure growing, with the new node highlighted
  let partialRoot = null;

  // Insert a node with a specific id (preserves original id for smooth animation)
  function insertWithId(node, v, nodeId) {
    if (!node) return { val: v, id: nodeId, left: null, right: null };
    if (v < node.val) return { ...node, left: insertWithId(node.left, v, nodeId) };
    if (v > node.val) return { ...node, right: insertWithId(node.right, v, nodeId) };
    return node;
  }

  for (let i = 0; i < bfsOrder.length; i++) {
    const { val, id } = bfsOrder[i];
    partialRoot = insertWithId(partialRoot, val, id);

    const isRoot = i === 0;
    steps.push({
      tree: cloneTree(partialRoot),
      highlight: { [id]: isRoot ? 'purple' : 'green' },
      message: isRoot
        ? `${val} is the middle element → becomes the new root`
        : `Placing ${val} in its balanced position (${i + 1}/${bfsOrder.length})`,
      type: 'balance-place',
    });
  }

  // Step E: final balanced tree
  steps.push({
    tree: cloneTree(balancedRoot),
    highlight: {},
    message: `✓ Balanced! Height reduced from ${origHeight} to ${getHeight(balancedRoot)}. All balance factors ≤ 1.`,
    type: 'balance-done',
  });

  return { root: balancedRoot, steps };
}

function getHeight(node) {
  if (!node) return 0;
  return 1 + Math.max(getHeight(node.left), getHeight(node.right));
}
function getStats(root) {
  if (!root) return { nodeCount: 0, height: 0, isBalanced: true };
  function h(n) { return n ? 1 + Math.max(h(n.left), h(n.right)) : 0; }
  function c(n) { return n ? 1 + c(n.left) + c(n.right) : 0; }
  function bal(n) {
    if (!n) return { ok: true, h: 0 };
    const l = bal(n.left), r = bal(n.right);
    return { ok: l.ok && r.ok && Math.abs(l.h - r.h) <= 1, h: 1 + Math.max(l.h, r.h) };
  }
  return { nodeCount: c(root), height: h(root), isBalanced: bal(root).ok };
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useBST() {
  // committedTree = the final tree after the last completed operation
  // displayTree  = what the canvas shows (driven by stepIndex)
  const [committedTree, setCommittedTree] = useState(null);
  const [steps,         setSteps]         = useState([]);
  const [stepIndex,     setStepIndex]     = useState(0);
  const [isPlaying,     setIsPlaying]     = useState(false);
  const [speed,         setSpeed]         = useState(1);
  const [operation,     setOperation]     = useState('');
  const [traversalResult, setTraversalResult] = useState([]);
  const [log,           setLog]           = useState([]);
  const playRef = useRef(null);

  // The tree shown on canvas = current step's snapshot (or committedTree if no steps)
  const currentStep = steps[stepIndex] || null;
  const displayTree = currentStep ? currentStep.tree : committedTree;

  // Auto-play
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const delay = 1200 / speed;
    playRef.current = setInterval(() => {
      setStepIndex((i) => {
        if (i >= steps.length - 1) {
          setIsPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, delay);
    return () => clearInterval(playRef.current);
  }, [isPlaying, steps.length, speed]);

  const addLog = useCallback((msg) => {
    setLog((prev) => [{ msg, ts: Date.now() }, ...prev].slice(0, 50));
  }, []);

  const insert = useCallback((val) => {
    setCommittedTree((prev) => {
      const { root: finalTree, steps: newSteps } = bstInsert(prev, val);
      // Schedule state updates outside the updater using a microtask
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation(`Insert ${val}`);
        setTraversalResult([]);
        if (newSteps.length > 0) addLog(newSteps[newSteps.length - 1].message);
      });
      return finalTree;
    });
  }, [addLog]);

  const remove = useCallback((val) => {
    setCommittedTree((prev) => {
      const { root: finalTree, steps: newSteps } = bstDelete(prev, val);
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation(`Delete ${val}`);
        setTraversalResult([]);
        if (newSteps.length > 0) addLog(newSteps[newSteps.length - 1].message);
      });
      return finalTree;
    });
  }, [addLog]);

  const search = useCallback((val) => {
    setCommittedTree((prev) => {
      const { steps: newSteps } = bstSearch(prev, val);
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation(`Search ${val}`);
        setTraversalResult([]);
        if (newSteps.length > 0) addLog(newSteps[newSteps.length - 1].message);
      });
      return prev;
    });
  }, [addLog]);

  const traverse = useCallback((type) => {
    setCommittedTree((prev) => {
      const { steps: newSteps, result } = bstTraverse(prev, type);
      const label = type.charAt(0).toUpperCase() + type.slice(1);
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation(`${label} traversal`);
        setTraversalResult(result);
        addLog(`${type}: [${result.join(', ')}]`);
      });
      return prev;
    });
  }, [addLog]);

  const balance = useCallback(() => {
    setCommittedTree((prev) => {
      if (!prev) return prev;
      const { root: balancedTree, steps: newSteps } = bstBalance(prev);
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation('Balance Tree (AVL-style)');
        setTraversalResult([]);
        addLog(`Tree balanced — new height: ${getHeight(balancedTree)}`);
      });
      return balancedTree;
    });
  }, [addLog]);

  const reset = useCallback(() => {
    setCommittedTree(null);
    setSteps([]);
    setStepIndex(0);
    setIsPlaying(false);
    setOperation('');
    setTraversalResult([]);
    setLog([]);
  }, []);

  const randomTree = useCallback(() => {
    const vals = Array.from({ length: 9 }, () => Math.floor(Math.random() * 90) + 5);
    const unique = [...new Set(vals)].slice(0, 8);
    let root = null;
    unique.forEach((v) => { root = bstInsert(root, v).root; });
    setCommittedTree(root);
    setSteps([]);
    setStepIndex(0);
    setIsPlaying(false);
    setOperation('Random tree generated');
    setTraversalResult([]);
    addLog(`Random tree: [${unique.join(', ')}]`);
  }, [addLog]);

  const play          = useCallback(() => setIsPlaying(true),  []);
  const pause         = useCallback(() => setIsPlaying(false), []);
  const stepForward   = useCallback(() => { setIsPlaying(false); setStepIndex((i) => Math.min(steps.length - 1, i + 1)); }, [steps.length]);
  const stepBackward  = useCallback(() => { setIsPlaying(false); setStepIndex((i) => Math.max(0, i - 1)); }, []);
  const resetPlayback = useCallback(() => { setIsPlaying(false); setStepIndex(0); }, []);

  return {
    tree: displayTree,
    steps,
    stepIndex,
    isPlaying,
    speed,
    operation,
    traversalResult,
    log,
    stats: getStats(committedTree),
    setSpeed,
    insert,
    remove,
    search,
    traverse,
    balance,
    reset,
    randomTree,
    play,
    pause,
    stepForward,
    stepBackward,
    resetPlayback,
  };
}
