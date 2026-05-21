function createNode() {
  return { keys: [], children: [], isLeaf: true };
}

function cloneNode(node) {
  if (!node) return null;
  return {
    keys: [...node.keys],
    children: node.children.map(cloneNode),
    isLeaf: node.isLeaf,
  };
}

function cloneTree(root) {
  return cloneNode(root);
}

function insert(root, key, steps) {
  steps.push({
    tree: cloneTree(root),
    highlightKey: key,
    description: `Insert ${key}...`,
  });

  if (!root) {
    const node = createNode();
    node.keys.push(key);
    steps.push({
      tree: cloneTree(node),
      highlightKey: key,
      description: `Created [${key}]`,
    });
    return node;
  }

  const result = doInsert(root, key, steps);
  
  if (result.split) {
    const newRoot = createNode();
    newRoot.isLeaf = false;
    newRoot.keys = [result.promotedKey];
    newRoot.children = [result.left, result.right];
    
    steps.push({
      tree: cloneTree(newRoot),
      highlightKey: key,
      description: `Inserted ${key}`,
    });
    return newRoot;
  }

  steps.push({
    tree: cloneTree(root),
    highlightKey: key,
    description: `Inserted ${key}`,
  });

  return root;
}

function doInsert(node, key, steps) {
  if (node.isLeaf) {
    const newKeys = [...node.keys, key].sort((a, b) => a - b);
    
    if (newKeys.length === 3) {
      steps.push({
        tree: cloneTree(node),
        highlightKey: key,
        description: `Node [${node.keys.join(' ')}] is full. Inserting ${key} causes overflow.`,
      });
      
      const midKey = newKeys[1];
      const left = createNode();
      left.keys = [newKeys[0]];
      const right = createNode();
      right.keys = [newKeys[2]];
      
      node.keys = [midKey];
      node.children = [left, right];
      node.isLeaf = false;
      
      steps.push({
        tree: cloneTree(node),
        highlightKey: midKey,
        description: `Split: promote ${midKey}, left=[${newKeys[0]}], right=[${newKeys[2]}]`,
      });
      
      return {
        split: true,
        promotedKey: midKey,
        left,
        right,
      };
    }
    
    node.keys = newKeys;
    return { split: false };
  }

  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;

  const result = doInsert(node.children[i], key, steps);

  if (result.split) {
    const newKeys = [...node.keys];
    const newChildren = [...node.children];

    newKeys.splice(i, 0, result.promotedKey);
    newChildren.splice(i, 1, result.left, result.right);

    if (newKeys.length === 3) {
      const midIdx = 1;
      const midKey = newKeys[midIdx];
      
      const left = createNode();
      left.isLeaf = false;
      left.keys = [newKeys[0]];
      left.children = [newChildren[0], newChildren[1]];
      
      const right = createNode();
      right.isLeaf = false;
      right.keys = [newKeys[2]];
      right.children = [newChildren[2], newChildren[3]];
      
      node.keys = [midKey];
      node.children = [left, right];
      node.isLeaf = false;
      
      steps.push({
        tree: cloneTree(node),
        highlightKey: midKey,
        description: `Parent full after promotion. Split and promote ${midKey}.`,
      });
      
      return {
        split: true,
        promotedKey: midKey,
        left,
        right,
        newRoot: { keys: [midKey], children: [left, right], isLeaf: false },
      };
    }

    node.keys = newKeys;
    node.children = newChildren;
    
    steps.push({
      tree: cloneTree(node),
      highlightKey: result.promotedKey,
      description: `Promoted ${result.promotedKey} to parent`,
    });
    
    return { split: false };
  }

  return { split: false };
}

function findKey(node, key) {
  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;
  if (i < node.keys.length && key === node.keys[i]) return { node, index: i };
  if (node.isLeaf) return null;
  return findKey(node.children[i], key);
}

function getPredecessor(node) {
  while (!node.isLeaf) {
    node = node.children[node.children.length - 1];
  }
  return node.keys[node.keys.length - 1];
}

function getSuccessor(node) {
  while (!node.isLeaf) {
    node = node.children[0];
  }
  return node.keys[0];
}

function deleteKey(root, key, steps) {
  const found = findKey(root, key);
  if (!found) {
    steps.push({
      tree: cloneTree(root),
      deletedKey: key,
      description: `Key ${key} not found in tree.`,
    });
    return root;
  }

  const newRoot = doDelete(root, key, steps);

  steps.push({
    tree: cloneTree(newRoot || root),
    deletedKey: key,
    description: `Deleted ${key}`,
  });

  if (newRoot && newRoot.keys.length === 0 && !newRoot.isLeaf) {
    return newRoot.children[0];
  }
  return newRoot || root;
}

function doDelete(node, key, steps) {
  if (node.isLeaf) {
    const i = node.keys.indexOf(key);
    if (i > -1) node.keys.splice(i, 1);
    return node;
  }

  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;

  if (i < node.keys.length && key === node.keys[i]) {
    const left = node.children[i];
    const right = node.children[i + 1];

    if (left.keys.length > 1) {
      const pred = getPredecessor(left);
      node.keys[i] = pred;
      doDelete(left, pred, steps);
      steps.push({ tree: cloneTree(node), highlightKey: pred, description: `Replaced with predecessor ${pred}` });
      return node;
    } else if (right.keys.length > 1) {
      const succ = getSuccessor(right);
      node.keys[i] = succ;
      doDelete(right, succ, steps);
      steps.push({ tree: cloneTree(node), highlightKey: succ, description: `Replaced with successor ${succ}` });
      return node;
    } else {
      left.keys.push(node.keys[i]);
      left.keys.push(...right.keys);
      left.children = [...left.children, ...right.children];
      node.keys.splice(i, 1);
      node.children.splice(i + 1, 1);
      steps.push({ tree: cloneTree(node), highlightKey: key, description: `Merged children` });
      return doDelete(left, key, steps);
    }
  }

  if (node.children[i].keys.length === 1) {
    if (i > 0 && node.children[i - 1].keys.length > 1) {
      const sibling = node.children[i - 1];
      node.children[i].keys.unshift(node.keys[i - 1]);
      node.keys[i - 1] = sibling.keys.pop();
      if (!node.children[i].isLeaf) {
        node.children[i].children.unshift(sibling.children.pop());
      }
      steps.push({ tree: cloneTree(node), highlightKey: node.keys[i - 1], description: `Borrowed from left` });
    } else if (i < node.children.length - 1 && node.children[i + 1].keys.length > 1) {
      const sibling = node.children[i + 1];
      node.children[i].keys.push(node.keys[i]);
      node.keys[i] = sibling.keys.shift();
      if (!node.children[i].isLeaf) {
        node.children[i].children.push(sibling.children.shift());
      }
      steps.push({ tree: cloneTree(node), highlightKey: node.keys[i], description: `Borrowed from right` });
    } else {
      if (i > 0) {
        node.children[i - 1].keys.push(node.keys[i - 1]);
        node.children[i - 1].keys.push(...node.children[i].keys);
        node.children[i - 1].children = [...node.children[i - 1].children, ...node.children[i].children];
        node.keys.splice(i - 1, 1);
        node.children.splice(i, 1);
        steps.push({ tree: cloneTree(node), highlightKey: node.keys[i - 1], description: `Merged` });
        i = i - 1;
      } else {
        node.children[i].keys.push(node.keys[i]);
        node.children[i].keys.push(...node.children[i + 1].keys);
        node.children[i].children = [...node.children[i].children, ...node.children[i + 1].children];
        node.keys.splice(i, 1);
        node.children.splice(i + 1, 1);
        steps.push({ tree: cloneTree(node), highlightKey: node.keys[i], description: `Merged` });
      }
    }
  }

  return doDelete(node.children[i], key, steps);
}

export function bTreeSteps(input) {
  const operations = input.split(',').map(op => op.trim());
  let root = null;
  const allSteps = [];

  allSteps.push({ tree: null, description: 'Initialize empty 2–3 Tree.' });

  for (const op of operations) {
    const parts = op.split(':');
    const action = parts[0].toLowerCase();
    const key = parseInt(parts[1], 10);

    if (action === 'ins') {
      root = insert(root, key, allSteps);
    } else if (action === 'del') {
      if (root) root = deleteKey(root, key, allSteps);
    }
  }

  return { root, steps: allSteps };
}

export function validate(input) {
  if (!input.trim()) return 'Input is required';
  const operations = input.split(',').map(op => op.trim());
  for (const op of operations) {
    if (!/^(ins|del):\d+$/i.test(op)) {
      return 'Invalid format. Use ins:number or del:number';
    }
  }
  return null;
}
