const MAX_KEYS = 3;

function createNode(isLeaf = true) {
  return { keys: [], children: [], isLeaf };
}

function cloneTree(node) {
  if (!node) return null;
  return {
    keys: [...node.keys],
    children: node.children.map(cloneTree),
    isLeaf: node.isLeaf,
  };
}

function treeToString(node, indent = '') {
  if (!node) return '';
  let result = indent + '[' + node.keys.join(', ') + ']';
  if (!node.isLeaf) {
    for (const child of node.children) {
      result += '\n' + treeToString(child, indent + '  ');
    }
  }
  return result;
}

function insert(root, key, steps) {
  steps.push({
    tree: cloneTree(root),
    highlightKey: key,
    description: `Insert ${key}...`,
  });

  if (!root) {
    const newNode = createNode(true);
    newNode.keys.push(key);
    steps.push({
      tree: cloneTree(newNode),
      highlightKey: key,
      description: `Created [${key}]`,
    });
    return newNode;
  }

  if (root.keys.length >= MAX_KEYS) {
    const newRoot = createNode(false);
    newRoot.children.push(root);

    splitRoot(newRoot, 0, steps);
    root = newRoot;

    steps.push({
      tree: cloneTree(root),
      highlightKey: key,
      description: `Root split complete, inserted ${key}`,
    });
  }

  insertIntoNode(root, key, steps);

  steps.push({
    tree: cloneTree(root),
    highlightKey: key,
    description: `Inserted ${key}`,
  });

  return root;
}

function splitRoot(parent, i, steps) {
  const child = parent.children[i];
  const midIdx = Math.floor(child.keys.length / 2);
  const midKey = child.keys[midIdx];

  const leftNode = createNode(child.isLeaf);
  leftNode.keys = child.keys.slice(0, midIdx);
  
  const rightNode = createNode(child.isLeaf);
  rightNode.keys = child.keys.slice(midIdx + 1);

  if (!child.isLeaf) {
    leftNode.children = child.children.slice(0, midIdx + 1);
    rightNode.children = child.children.slice(midIdx + 1);
  }

  parent.children[i] = leftNode;
  parent.children.splice(i + 1, 0, rightNode);
  parent.keys.splice(i, 0, midKey);

  steps.push({
    tree: cloneTree(parent),
    highlightKey: midKey,
    description: `Promoted ${midKey}`,
  });
}

function insertIntoNode(node, key, steps) {
  if (node.isLeaf) {
    let i = node.keys.length - 1;
    while (i >= 0 && key < node.keys[i]) i--;
    node.keys.splice(i + 1, 0, key);
    return;
  }

  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;

  const child = node.children[i];

  if (child.keys.length >= MAX_KEYS) {
    splitChild(node, i, steps);
    if (key > node.keys[i]) i++;
  }

  insertIntoNode(node.children[i], key, steps);
}

function splitChild(parent, i, steps) {
  const child = parent.children[i];
  const midIdx = Math.floor(child.keys.length / 2);
  const midKey = child.keys[midIdx];

  const leftNode = createNode(child.isLeaf);
  leftNode.keys = child.keys.slice(0, midIdx);

  const rightNode = createNode(child.isLeaf);
  rightNode.keys = child.keys.slice(midIdx + 1);

  if (!child.isLeaf) {
    leftNode.children = child.children.slice(0, midIdx + 1);
    rightNode.children = child.children.slice(midIdx + 1);
  }

  parent.children[i] = leftNode;
  parent.children.splice(i + 1, 0, rightNode);
  parent.keys.splice(i, 0, midKey);

  steps.push({
    tree: cloneTree(parent),
    highlightKey: midKey,
    description: `Split, promoted ${midKey}`,
  });
}

function deleteKey(root, key, steps) {
  const found = search(root, key);
  if (!found) {
    steps.push({
      tree: cloneTree(root),
      deletedKey: key,
      description: `${key} not found`,
    });
    return root;
  }

  doDelete(root, key, steps);

  steps.push({
    tree: cloneTree(root),
    deletedKey: key,
    description: `Deleted ${key}`,
  });

  if (root.keys.length === 0 && !root.isLeaf) {
    root = root.children[0];
  }

  return root;
}

function search(node, key) {
  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;
  if (i < node.keys.length && key === node.keys[i]) return { node, index: i };
  if (node.isLeaf) return null;
  return search(node.children[i], key);
}

function doDelete(node, key, steps) {
  let i = 0;
  while (i < node.keys.length && key > node.keys[i]) i++;

  if (i < node.keys.length && key === node.keys[i]) {
    if (node.isLeaf) {
      node.keys.splice(i, 1);
    } else {
      deleteFromInternal(node, i, key, steps);
    }
    return;
  }

  if (node.isLeaf) return;

  const childIndex = i;
  if (node.children[childIndex].keys.length === 1) {
    const hadSibling = (i > 0 && node.children[i - 1]?.keys.length > 1) ||
                       (i < node.children.length - 1 && node.children[i + 1]?.keys.length > 1);
    ensureChild(node, childIndex, steps);
    if (!hadSibling && i > 0) {
      doDelete(node.children[childIndex - 1], key, steps);
      return;
    }
  }

  doDelete(node.children[childIndex], key, steps);
}

function deleteFromInternal(node, i, key, steps) {
  const leftChild = node.children[i];
  const rightChild = node.children[i + 1];

  if (leftChild.keys.length > 1) {
    const pred = getPredecessor(leftChild);
    node.keys[i] = pred;
    steps.push({
      tree: cloneTree(node),
      highlightKey: pred,
      description: `Replaced with predecessor ${pred}`,
    });
  } else if (rightChild.keys.length > 1) {
    const succ = getSuccessor(rightChild);
    node.keys[i] = succ;
    steps.push({
      tree: cloneTree(node),
      highlightKey: succ,
      description: `Replaced with successor ${succ}`,
    });
  } else {
    mergeNodes(node, i, steps);
    doDelete(node.children[i], key, steps);
  }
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

function ensureChild(parent, i, steps) {
  if (i > 0 && parent.children[i - 1].keys.length > 1) {
    borrowFromLeft(parent, i, steps);
  } else if (i < parent.children.length - 1 && parent.children[i + 1].keys.length > 1) {
    borrowFromRight(parent, i, steps);
  } else {
    if (i > 0) {
      mergeNodes(parent, i - 1, steps);
    } else {
      mergeNodes(parent, i, steps);
    }
  }
}

function borrowFromLeft(parent, i, steps) {
  const child = parent.children[i];
  const sibling = parent.children[i - 1];
  const parentKey = parent.keys[i - 1];

  child.keys.unshift(parentKey);
  sibling.keys.pop();

  if (!child.isLeaf) {
    child.children.unshift(sibling.children.pop());
  }

  parent.keys[i - 1] = sibling.keys[sibling.keys.length - 1];

  steps.push({
    tree: cloneTree(parent),
    highlightKey: child.keys[0],
    description: `Borrowed from left sibling`,
  });
}

function borrowFromRight(parent, i, steps) {
  const child = parent.children[i];
  const sibling = parent.children[i + 1];
  const parentKey = parent.keys[i];

  child.keys.push(parentKey);
  sibling.keys.shift();

  if (!child.isLeaf) {
    child.children.push(sibling.children.shift());
  }

  parent.keys[i] = sibling.keys[0];

  steps.push({
    tree: cloneTree(parent),
    highlightKey: child.keys[child.keys.length - 1],
    description: `Borrowed from right sibling`,
  });
}

function mergeNodes(parent, i, steps) {
  const leftChild = parent.children[i];
  const rightChild = parent.children[i + 1];
  const parentKey = parent.keys[i];

  leftChild.keys.push(parentKey);
  leftChild.keys.push(...rightChild.keys);
  leftChild.children.push(...rightChild.children);

  parent.keys.splice(i, 1);
  parent.children.splice(i + 1, 1);

  steps.push({
    tree: cloneTree(parent),
    highlightKey: parentKey,
    description: `Merged around ${parentKey}`,
  });
}

export function generateSteps(input) {
  const operations = input.split(',').map(op => op.trim());
  let root = null;
  const allSteps = [];

  for (const op of operations) {
    const parts = op.split(':');
    const action = parts[0].toLowerCase();
    const key = parseInt(parts[1], 10);

    if (action === 'ins') {
      root = insert(root, key, allSteps);
    } else if (action === 'del') {
      if (root) {
        root = deleteKey(root, key, allSteps);
      }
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