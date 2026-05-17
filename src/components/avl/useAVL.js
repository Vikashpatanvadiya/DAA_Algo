import { useState, useCallback, useRef, useEffect } from 'react';

// ── Node factory ──────────────────────────────────────────────────────────────
let _idCounter = 0;
function makeNode(val) {
  return { val, left: null, right: null, height: 1, id: `avl_${val}_${++_idCounter}` };
}

function cloneTree(node) {
  if (!node) return null;
  return { ...node, left: cloneTree(node.left), right: cloneTree(node.right) };
}

// ── AVL helpers ───────────────────────────────────────────────────────────────
function h(node) { return node ? node.height : 0; }
function bf(node) { return node ? h(node.left) - h(node.right) : 0; }
function updateHeight(node) {
  if (node) node.height = 1 + Math.max(h(node.left), h(node.right));
}

// ── Rotations ─────────────────────────────────────────────────────────────────
function rotateRight(y) {
  const x  = y.left;
  const T2 = x.right;
  x.right = y;
  y.left  = T2;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft(x) {
  const y  = x.right;
  const T2 = y.left;
  y.left  = x;
  x.right = T2;
  updateHeight(x);
  updateHeight(y);
  return y;
}

// ── Pure AVL insert (returns new root) ────────────────────────────────────────
function avlInsertPure(root, val) {
  if (!root) return makeNode(val);
  if (val < root.val) root = { ...root, left:  avlInsertPure(root.left,  val) };
  else if (val > root.val) root = { ...root, right: avlInsertPure(root.right, val) };
  else return root; // duplicate

  updateHeight(root);
  const balance = bf(root);

  if (balance > 1 && val < root.left.val)  return rotateRight(root);           // LL
  if (balance < -1 && val > root.right.val) return rotateLeft(root);            // RR
  if (balance > 1 && val > root.left.val) {                                     // LR
    root = { ...root, left: rotateLeft(root.left) };
    return rotateRight(root);
  }
  if (balance < -1 && val < root.right.val) {                                   // RL
    root = { ...root, right: rotateRight(root.right) };
    return rotateLeft(root);
  }
  return root;
}

// ── Pure AVL delete ───────────────────────────────────────────────────────────
function findMin(node) { while (node.left) node = node.left; return node; }

function avlDeletePure(root, val) {
  if (!root) return null;
  if (val < root.val)      root = { ...root, left:  avlDeletePure(root.left,  val) };
  else if (val > root.val) root = { ...root, right: avlDeletePure(root.right, val) };
  else {
    if (!root.left || !root.right) return root.left || root.right;
    const succ = findMin(root.right);
    root = { ...root, val: succ.val, id: root.id, right: avlDeletePure(root.right, succ.val) };
  }

  updateHeight(root);
  const balance = bf(root);

  if (balance > 1 && bf(root.left) >= 0)  return rotateRight(root);
  if (balance > 1 && bf(root.left) < 0) {
    root = { ...root, left: rotateLeft(root.left) };
    return rotateRight(root);
  }
  if (balance < -1 && bf(root.right) <= 0) return rotateLeft(root);
  if (balance < -1 && bf(root.right) > 0) {
    root = { ...root, right: rotateRight(root.right) };
    return rotateLeft(root);
  }
  return root;
}

// ── Step-recording insert ─────────────────────────────────────────────────────
// Records: BST traversal path, insertion, then each rotation with before/after
function avlInsertSteps(root, val) {
  const steps = [];

  // Phase 1: record traversal path (like BST)
  const path = [];
  function findPath(node, parent, dir) {
    if (!node) { path.push({ node: null, parent, dir, isInsert: true }); return; }
    path.push({ node, parent, dir, isInsert: false });
    if (val === node.val) return;
    if (val < node.val) findPath(node.left, node, 'left');
    else                findPath(node.right, node, 'right');
  }
  findPath(root, null, null);

  // Phase 2: build tree after plain BST insert (before rotations)
  function doInsert(node) {
    if (!node) return makeNode(val);
    if (val === node.val) return node;
    if (val < node.val) return { ...node, left: doInsert(node.left) };
    return { ...node, right: doInsert(node.right) };
  }
  const afterInsert = doInsert(cloneTree(root));

  // Emit traversal steps
  for (const { node, parent, dir, isInsert } of path) {
    if (isInsert) {
      const newId = findNodeId(afterInsert, val);
      steps.push({
        tree: cloneTree(afterInsert),
        highlight: newId ? { [newId]: 'green' } : {},
        message: parent
          ? `${val} ${dir === 'left' ? '<' : '>'} ${parent.val} → inserted as ${dir} child of ${parent.val}`
          : `Tree empty — ${val} becomes root`,
        type: 'insert',
        rotationType: null,
      });
    } else {
      steps.push({
        tree: cloneTree(root),
        highlight: { [node.id]: 'orange' },
        message: `${val} ${val < node.val ? '< ' + node.val + ' → go left' : val > node.val ? '> ' + node.val + ' → go right' : '= ' + node.val + ' (duplicate)'}`,
        type: 'compare',
        rotationType: null,
      });
    }
  }

  // Phase 3: walk back up, check balance, emit rotation steps
  // We simulate the AVL rebalancing bottom-up and record each rotation
  function rebalanceWithSteps(node, insertedVal) {
    if (!node) return null;

    if (insertedVal < node.val) node = { ...node, left:  rebalanceWithSteps(node.left,  insertedVal) };
    else if (insertedVal > node.val) node = { ...node, right: rebalanceWithSteps(node.right, insertedVal) };
    else return node; // duplicate

    updateHeight(node);
    const balance = bf(node);

    if (Math.abs(balance) > 1) {
      // Determine rotation type
      let rotType = null;
      let beforeTree = cloneTree(node); // snapshot before rotation

      if (balance > 1 && insertedVal < node.left.val) {
        rotType = 'LL';
        steps.push({
          tree: cloneTree(afterInsert),
          highlight: { [node.id]: 'red', [node.left.id]: 'orange' },
          message: `Node ${node.val} is unbalanced (BF = ${balance}). Left-Left case → Right Rotation on ${node.val}`,
          type: 'rotation-detect',
          rotationType: 'LL',
          balanceFactor: balance,
          nodeVal: node.val,
        });
        node = rotateRight(node);
      } else if (balance < -1 && insertedVal > node.right.val) {
        rotType = 'RR';
        steps.push({
          tree: cloneTree(afterInsert),
          highlight: { [node.id]: 'red', [node.right.id]: 'orange' },
          message: `Node ${node.val} is unbalanced (BF = ${balance}). Right-Right case → Left Rotation on ${node.val}`,
          type: 'rotation-detect',
          rotationType: 'RR',
          balanceFactor: balance,
          nodeVal: node.val,
        });
        node = rotateLeft(node);
      } else if (balance > 1 && insertedVal > node.left.val) {
        rotType = 'LR';
        steps.push({
          tree: cloneTree(afterInsert),
          highlight: { [node.id]: 'red', [node.left.id]: 'orange', [node.left.right?.id]: 'purple' },
          message: `Node ${node.val} is unbalanced (BF = ${balance}). Left-Right case → Left Rotation on ${node.left.val}, then Right Rotation on ${node.val}`,
          type: 'rotation-detect',
          rotationType: 'LR',
          balanceFactor: balance,
          nodeVal: node.val,
        });
        node = { ...node, left: rotateLeft(node.left) };
        node = rotateRight(node);
      } else if (balance < -1 && insertedVal < node.right.val) {
        rotType = 'RL';
        steps.push({
          tree: cloneTree(afterInsert),
          highlight: { [node.id]: 'red', [node.right.id]: 'orange', [node.right.left?.id]: 'purple' },
          message: `Node ${node.val} is unbalanced (BF = ${balance}). Right-Left case → Right Rotation on ${node.right.val}, then Left Rotation on ${node.val}`,
          type: 'rotation-detect',
          rotationType: 'RL',
          balanceFactor: balance,
          nodeVal: node.val,
        });
        node = { ...node, right: rotateRight(node.right) };
        node = rotateLeft(node);
      }

      if (rotType) {
        steps.push({
          tree: cloneTree(node),
          highlight: { [node.id]: 'green' },
          message: `${rotType} rotation complete. ${node.val} is now the subtree root. Tree is balanced here.`,
          type: 'rotation-done',
          rotationType: rotType,
        });
      }
    }

    return node;
  }

  const finalTree = rebalanceWithSteps(cloneTree(afterInsert), val);

  // Final balanced state
  steps.push({
    tree: cloneTree(finalTree),
    highlight: {},
    message: `Insert ${val} complete. AVL property maintained — all balance factors ≤ 1.`,
    type: 'done',
    rotationType: null,
  });

  return { root: finalTree, steps };
}

// ── Step-recording delete ─────────────────────────────────────────────────────
function avlDeleteSteps(root, val) {
  const steps = [];

  // Traversal path
  const path = [];
  function findPath(node) {
    if (!node) { path.push({ node: null }); return; }
    path.push({ node });
    if (val < node.val)      findPath(node.left);
    else if (val > node.val) findPath(node.right);
  }
  findPath(root);

  // Emit comparison steps
  for (const { node } of path) {
    if (!node) {
      steps.push({ tree: cloneTree(root), highlight: {}, message: `${val} not found`, type: 'not-found', rotationType: null });
      return { root, steps };
    }
    if (node.val === val) break;
    steps.push({
      tree: cloneTree(root),
      highlight: { [node.id]: 'orange' },
      message: `${val} ${val < node.val ? '< ' + node.val + ' → go left' : '> ' + node.val + ' → go right'}`,
      type: 'compare',
      rotationType: null,
    });
  }

  const target = path[path.length - 1].node;
  if (!target || target.val !== val) {
    steps.push({ tree: cloneTree(root), highlight: {}, message: `${val} not found`, type: 'not-found', rotationType: null });
    return { root, steps };
  }

  // Show deletion
  if (!target.left && !target.right) {
    steps.push({ tree: cloneTree(root), highlight: { [target.id]: 'red' }, message: `${val} is a leaf — remove it`, type: 'delete-leaf', rotationType: null });
  } else if (!target.left || !target.right) {
    const child = target.left || target.right;
    steps.push({ tree: cloneTree(root), highlight: { [target.id]: 'red', [child.id]: 'purple' }, message: `${val} has one child — replace with ${child.val}`, type: 'delete-one', rotationType: null });
  } else {
    const succ = findMin(target.right);
    steps.push({ tree: cloneTree(root), highlight: { [target.id]: 'red', [succ.id]: 'purple' }, message: `${val} has two children — inorder successor is ${succ.val}`, type: 'delete-two', rotationType: null });
  }

  // Build tree after deletion (before rebalancing)
  const afterDelete = avlDeletePure(cloneTree(root), val);

  steps.push({
    tree: cloneTree(afterDelete),
    highlight: {},
    message: `${val} removed. Now checking balance factors up the tree...`,
    type: 'delete-done',
    rotationType: null,
  });

  // Rebalance with steps
  function rebalanceDelete(node) {
    if (!node) return null;
    node = { ...node, left: rebalanceDelete(node.left), right: rebalanceDelete(node.right) };
    updateHeight(node);
    const balance = bf(node);

    if (Math.abs(balance) > 1) {
      let rotType = null;
      if (balance > 1 && bf(node.left) >= 0) {
        rotType = 'LL';
        steps.push({ tree: cloneTree(afterDelete), highlight: { [node.id]: 'red', [node.left.id]: 'orange' }, message: `Node ${node.val} unbalanced (BF=${balance}) after deletion. LL → Right Rotation`, type: 'rotation-detect', rotationType: 'LL' });
        node = rotateRight(node);
      } else if (balance > 1 && bf(node.left) < 0) {
        rotType = 'LR';
        steps.push({ tree: cloneTree(afterDelete), highlight: { [node.id]: 'red', [node.left.id]: 'orange' }, message: `Node ${node.val} unbalanced (BF=${balance}) after deletion. LR → Left then Right Rotation`, type: 'rotation-detect', rotationType: 'LR' });
        node = { ...node, left: rotateLeft(node.left) };
        node = rotateRight(node);
      } else if (balance < -1 && bf(node.right) <= 0) {
        rotType = 'RR';
        steps.push({ tree: cloneTree(afterDelete), highlight: { [node.id]: 'red', [node.right.id]: 'orange' }, message: `Node ${node.val} unbalanced (BF=${balance}) after deletion. RR → Left Rotation`, type: 'rotation-detect', rotationType: 'RR' });
        node = rotateLeft(node);
      } else if (balance < -1 && bf(node.right) > 0) {
        rotType = 'RL';
        steps.push({ tree: cloneTree(afterDelete), highlight: { [node.id]: 'red', [node.right.id]: 'orange' }, message: `Node ${node.val} unbalanced (BF=${balance}) after deletion. RL → Right then Left Rotation`, type: 'rotation-detect', rotationType: 'RL' });
        node = { ...node, right: rotateRight(node.right) };
        node = rotateLeft(node);
      }
      if (rotType) {
        steps.push({ tree: cloneTree(node), highlight: { [node.id]: 'green' }, message: `${rotType} rotation complete. Subtree rooted at ${node.val} is balanced.`, type: 'rotation-done', rotationType: rotType });
      }
    }
    return node;
  }

  const finalTree = rebalanceDelete(cloneTree(afterDelete));

  steps.push({
    tree: cloneTree(finalTree),
    highlight: {},
    message: `Delete ${val} complete. AVL property maintained.`,
    type: 'done',
    rotationType: null,
  });

  return { root: finalTree, steps };
}

// ── Search (same as BST) ──────────────────────────────────────────────────────
function avlSearchSteps(root, val) {
  const steps = [];
  function srch(node) {
    if (!node) { steps.push({ tree: cloneTree(root), highlight: {}, message: `${val} not found`, type: 'not-found', rotationType: null }); return; }
    const found = node.val === val;
    steps.push({
      tree: cloneTree(root),
      highlight: { [node.id]: found ? 'green' : 'orange' },
      message: found ? `Found ${val}! ✓` : `${val} ${val < node.val ? '< ' + node.val + ' → go left' : '> ' + node.val + ' → go right'}`,
      type: found ? 'found' : 'compare',
      rotationType: null,
    });
    if (!found) { if (val < node.val) srch(node.left); else srch(node.right); }
  }
  srch(root);
  return { steps };
}

// ── Traversal ─────────────────────────────────────────────────────────────────
function avlTraverseSteps(root, type) {
  const steps = [], result = [];
  function emit(node) {
    steps.push({ tree: cloneTree(root), highlight: { [node.id]: 'green' }, message: `${type}: visiting ${node.val}`, sequence: [...result, node.val], type: 'traverse', rotationType: null });
    result.push(node.val);
  }
  function inorder(n)    { if (!n) return; inorder(n.left); emit(n); inorder(n.right); }
  function preorder(n)   { if (!n) return; emit(n); preorder(n.left); preorder(n.right); }
  function postorder(n)  { if (!n) return; postorder(n.left); postorder(n.right); emit(n); }
  function levelorder(n) { if (!n) return; const q=[n]; while(q.length){const c=q.shift();emit(c);if(c.left)q.push(c.left);if(c.right)q.push(c.right);} }
  if (type==='inorder')    inorder(root);
  if (type==='preorder')   preorder(root);
  if (type==='postorder')  postorder(root);
  if (type==='levelorder') levelorder(root);
  return { steps, result };
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function findNodeId(root, val) {
  if (!root) return null;
  if (root.val === val) return root.id;
  return findNodeId(root.left, val) || findNodeId(root.right, val);
}

function getStats(root) {
  if (!root) return { nodeCount: 0, height: 0, isBalanced: true };
  function ht(n) { return n ? 1 + Math.max(ht(n.left), ht(n.right)) : 0; }
  function cnt(n) { return n ? 1 + cnt(n.left) + cnt(n.right) : 0; }
  return { nodeCount: cnt(root), height: ht(root), isBalanced: true }; // AVL is always balanced
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useAVL() {
  const [committedTree, setCommittedTree] = useState(null);
  const [steps,         setSteps]         = useState([]);
  const [stepIndex,     setStepIndex]     = useState(0);
  const [isPlaying,     setIsPlaying]     = useState(false);
  const [speed,         setSpeed]         = useState(1);
  const [operation,     setOperation]     = useState('');
  const [traversalResult, setTraversalResult] = useState([]);
  const [log,           setLog]           = useState([]);
  const playRef = useRef(null);

  const currentStep = steps[stepIndex] || null;
  const displayTree = currentStep ? currentStep.tree : committedTree;

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const delay = 1200 / speed;
    playRef.current = setInterval(() => {
      setStepIndex((i) => { if (i >= steps.length - 1) { setIsPlaying(false); return i; } return i + 1; });
    }, delay);
    return () => clearInterval(playRef.current);
  }, [isPlaying, steps.length, speed]);

  const addLog = useCallback((msg) => {
    setLog((prev) => [{ msg, ts: Date.now() }, ...prev].slice(0, 50));
  }, []);

  const runOp = useCallback((getFinalAndSteps, opName) => {
    setCommittedTree((prev) => {
      const { root: finalTree, steps: newSteps } = getFinalAndSteps(prev);
      Promise.resolve().then(() => {
        setSteps(newSteps);
        setStepIndex(0);
        setIsPlaying(false);
        setOperation(opName);
        setTraversalResult([]);
        if (newSteps.length > 0) addLog(newSteps[newSteps.length - 1].message);
      });
      return finalTree;
    });
  }, [addLog]);

  const insert = useCallback((val) => {
    runOp((prev) => avlInsertSteps(prev, val), `Insert ${val}`);
  }, [runOp]);

  const remove = useCallback((val) => {
    runOp((prev) => avlDeleteSteps(prev, val), `Delete ${val}`);
  }, [runOp]);

  const search = useCallback((val) => {
    setCommittedTree((prev) => {
      const { steps: newSteps } = avlSearchSteps(prev, val);
      Promise.resolve().then(() => {
        setSteps(newSteps); setStepIndex(0); setIsPlaying(false);
        setOperation(`Search ${val}`); setTraversalResult([]);
        if (newSteps.length > 0) addLog(newSteps[newSteps.length - 1].message);
      });
      return prev;
    });
  }, [addLog]);

  const traverse = useCallback((type) => {
    setCommittedTree((prev) => {
      const { steps: newSteps, result } = avlTraverseSteps(prev, type);
      const label = type.charAt(0).toUpperCase() + type.slice(1);
      Promise.resolve().then(() => {
        setSteps(newSteps); setStepIndex(0); setIsPlaying(false);
        setOperation(`${label} traversal`); setTraversalResult(result);
        addLog(`${type}: [${result.join(', ')}]`);
      });
      return prev;
    });
  }, [addLog]);

  const reset = useCallback(() => {
    setCommittedTree(null); setSteps([]); setStepIndex(0);
    setIsPlaying(false); setOperation(''); setTraversalResult([]); setLog([]);
  }, []);

  const randomTree = useCallback(() => {
    const vals = [...new Set(Array.from({ length: 9 }, () => Math.floor(Math.random() * 90) + 5))].slice(0, 8);
    let root = null;
    vals.forEach((v) => { root = avlInsertPure(root, v); });
    setCommittedTree(root); setSteps([]); setStepIndex(0);
    setIsPlaying(false); setOperation('Random AVL tree'); setTraversalResult([]);
    addLog(`Random tree: [${vals.join(', ')}]`);
  }, [addLog]);

  const play          = useCallback(() => setIsPlaying(true), []);
  const pause         = useCallback(() => setIsPlaying(false), []);
  const stepForward   = useCallback(() => { setIsPlaying(false); setStepIndex((i) => Math.min(steps.length - 1, i + 1)); }, [steps.length]);
  const stepBackward  = useCallback(() => { setIsPlaying(false); setStepIndex((i) => Math.max(0, i - 1)); }, []);
  const resetPlayback = useCallback(() => { setIsPlaying(false); setStepIndex(0); }, []);

  return {
    tree: displayTree,
    steps, stepIndex, isPlaying, speed, operation, traversalResult, log,
    stats: getStats(committedTree),
    currentStep,
    setSpeed, insert, remove, search, traverse, reset, randomTree,
    play, pause, stepForward, stepBackward, resetPlayback,
  };
}
