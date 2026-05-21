import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getAlgorithms } from '../data/algorithms';
import './Home.css';

const categoryLabels = {
  sorting: 'Sorting',
  searching: 'Searching',
  graph: 'Graph',
  'dynamic-programming': 'Dynamic Programming',
  greedy: 'Greedy',
  'data-structures': 'Data Structures',
};

// Static data-structure entries (not in algorithms.js since they have custom routes)
const DATA_STRUCTURES = [
  {
    slug: null,
    href: '/bst',
    name: 'Binary Search Tree',
    category: 'data-structures',
    timeComplexity: { average: 'O(log n)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: null,
    href: '/avl',
    name: 'AVL Tree',
    category: 'data-structures',
    timeComplexity: { average: 'O(log n)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: 'b-tree',
    href: '/algorithm/b-tree',
    name: 'B-Tree',
    category: 'data-structures',
    timeComplexity: { average: 'O(log n)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: '2-3-tree',
    href: '/algorithm/2-3-tree',
    name: '2–3 Tree',
    category: 'data-structures',
    timeComplexity: { average: 'O(log n)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: null,
    href: '/linked-list',
    name: 'Linked List',
    category: 'data-structures',
    timeComplexity: { average: 'O(n)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: null,
    href: '/stack-queue',
    name: 'Stack & Queue',
    category: 'data-structures',
    timeComplexity: { average: 'O(1)' },
    spaceComplexity: 'O(n)',
  },
  {
    slug: null,
    href: '/heap',
    name: 'Heap (Min/Max)',
    category: 'data-structures',
    timeComplexity: { average: 'O(log n)' },
    spaceComplexity: 'O(n)',
  },
];

export default function Home() {
  const algorithms = useMemo(() => getAlgorithms(), []);

  const byCategory = algorithms.reduce((acc, algo) => {
    (acc[algo.category] = acc[algo.category] || []).push(algo);
    return acc;
  }, {});

  // Inject data structures
  byCategory['data-structures'] = DATA_STRUCTURES;

  return (
    <div className="home">
      <section className="hero">
        <h1>Visualize & learn algorithms</h1>
        <p className="hero-desc">
          Step through each algorithm with clear explanations, time complexity, and your own inputs.
        </p>
      </section>

      <section className="catalog">
        {Object.entries(byCategory).map(([category, items]) => (
          <div key={category} className="category-block">
            <h2 className="category-title">{categoryLabels[category] || category}</h2>
            <div className="algo-grid">
              {items.map((algo, i) => (
                <motion.div
                  key={algo.href || algo.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link to={algo.href || `/algorithm/${algo.slug}`} className="algo-card">
                    <span className="algo-name">{algo.name}</span>
                    <span className="algo-meta">
                      {algo.timeComplexity.average} · {algo.spaceComplexity}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
