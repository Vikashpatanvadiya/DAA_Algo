import { useMemo } from 'react';
import { motion } from 'framer-motion';
import './TreeInfoPanel.css';

function treeHeight(node) {
  if (!node) return 0;
  if (node.isLeaf || !node.children || node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(treeHeight));
}

function countNodes(node) {
  if (!node) return 0;
  let count = 1;
  if (node.children) {
    for (const child of node.children) {
      count += countNodes(child);
    }
  }
  return count;
}

function countKeys(node) {
  if (!node) return 0;
  let count = node.keys.length;
  if (node.children) {
    for (const child of node.children) {
      count += countKeys(child);
    }
  }
  return count;
}

function findNodeWithKey(node, key) {
  if (!node) return null;
  if (node.keys.includes(key)) return node;
  if (node.children) {
    for (const child of node.children) {
      const found = findNodeWithKey(child, key);
      if (found) return found;
    }
  }
  return null;
}

function getNodeOrder(node) {
  if (!node) return 0;
  return node.keys.length;
}

function getOperationType(description) {
  if (!description) return null;
  const d = description.toLowerCase();
  if (d.startsWith('insert') || d.includes('insert')) return 'Insert';
  if (d.startsWith('delete') || d.includes('delete') || d.includes('deleted')) return 'Delete';
  if (d.includes('split')) return 'Split';
  if (d.includes('merge')) return 'Merge';
  if (d.includes('borrow')) return 'Borrow';
  if (d.includes('promote')) return 'Promote';
  if (d.includes('created')) return 'Create';
  if (d.includes('not found')) return 'Not Found';
  if (d.includes('initialize')) return 'Init';
  if (d.includes('replaced')) return 'Replace';
  return null;
}

export default function TreeInfoPanel({ step }) {
  const tree = step?.tree;

  const info = useMemo(() => {
    if (!tree) {
      return {
        height: 0,
        nodes: 0,
        keys: 0,
        operation: 'Init',
        key: null,
        nodeType: null,
      };
    }

    const h = treeHeight(tree);
    const n = countNodes(tree);
    const k = countKeys(tree);
    const op = getOperationType(step?.description);
    const highlightKey = step?.highlightKey;
    const deletedKey = step?.deletedKey;
    const activeKey = highlightKey ?? deletedKey;

    let highlightedNode = null;
    if (activeKey !== undefined && activeKey !== null) {
      highlightedNode = findNodeWithKey(tree, activeKey);
    }

    return {
      height: h,
      nodes: n,
      keys: k,
      operation: op,
      key: activeKey,
      nodeType: highlightedNode ? `${getNodeOrder(highlightedNode)}-node` : null,
    };
  }, [tree, step?.description, step?.highlightKey, step?.deletedKey]);

  const opColors = {
    Insert: '#16a34a',
    Delete: '#ef4444',
    Split: '#f59e0b',
    Merge: '#8b5cf6',
    Borrow: '#0ea5e9',
    Promote: '#6366f1',
    Create: '#16a34a',
    'Not Found': '#94a3b8',
    Init: '#94a3b8',
    Replace: '#f59e0b',
  };

  const opColor = info.operation ? opColors[info.operation] || '#64748b' : '#64748b';

  return (
    <motion.div
      className="tree-info-panel"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <h4 className="tree-info-title">Tree Info</h4>

      {info.operation && (
        <div className="tree-op-badge" style={{ borderColor: opColor, color: opColor }}>
          <span className="tree-op-dot" style={{ background: opColor }} />
          {info.operation}
        </div>
      )}

      {info.key !== null && info.key !== undefined && (
        <div className="tree-info-row">
          <span className="tree-info-label">Key</span>
          <span className="tree-info-value tree-info-key">{info.key}</span>
        </div>
      )}

      <div className="tree-info-stats">
        <div className="tree-info-stat">
          <span className="tree-info-stat-val">{info.height}</span>
          <span className="tree-info-stat-key">Height</span>
        </div>
        <div className="tree-info-stat">
          <span className="tree-info-stat-val">{info.nodes}</span>
          <span className="tree-info-stat-key">Nodes</span>
        </div>
        <div className="tree-info-stat">
          <span className="tree-info-stat-val">{info.keys}</span>
          <span className="tree-info-stat-key">Keys</span>
        </div>
      </div>

      {info.nodeType && (
        <div className="tree-info-row">
          <span className="tree-info-label">Active Node</span>
          <span className="tree-info-value">{info.nodeType}</span>
        </div>
      )}

      {step?.description && (
        <div className="tree-info-desc">
          <p>{step.description}</p>
        </div>
      )}
    </motion.div>
  );
}
