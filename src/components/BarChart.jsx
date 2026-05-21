import { motion, AnimatePresence } from 'framer-motion';

// Enhanced animation variants with more dramatic effects
const barVariants = {
  default: { 
    y: 0, 
    scale: 1, 
    zIndex: 0,
    rotate: 0,
  },
  compare: { 
    y: -12, 
    scale: 1.08, 
    zIndex: 3,
    rotate: [-1, 1, -1, 0],
  },
  compareRight: { 
    y: -12, 
    scale: 1.08, 
    zIndex: 3,
    rotate: [1, -1, 1, 0],
  },
  min: { 
    y: -16, 
    scale: 1.12, 
    zIndex: 4,
    rotate: 0,
  },
  swap: { 
    y: -32, 
    scale: 1.18, 
    zIndex: 5,
    rotate: [0, -3, 3, 0],
  },
  sorted: { 
    y: 0, 
    scale: 1, 
    zIndex: 1,
    rotate: 0,
  },
  key: {
    y: -20,
    scale: 1.15,
    zIndex: 4,
    rotate: 0,
  },
  shifting: {
    y: -8,
    scale: 1.05,
    zIndex: 2,
    rotate: [0, 2, -2, 0],
  },
  inserted: {
    y: [-16, 0],
    scale: [1.2, 1],
    zIndex: 2,
    rotate: [5, -5, 0],
  },
};

const springTransition = {
  type: 'spring',
  stiffness: 260,
  damping: 22,
  mass: 0.5,
};

const swapTransition = {
  type: 'spring',
  stiffness: 200,
  damping: 18,
  mass: 0.4,
};

export default function BarChart({ array, highlights = {}, sortedUntil = -1 }) {
  const max = Math.max(...array, 1);

  return (
    <div className="bar-chart">
      <div className="bar-chart-bars">
        <AnimatePresence mode="popLayout">
          {array.map((value, i) => {
            const isSorted = i <= sortedUntil;
            const isCompare = highlights.compare === i;
            const isCompareRight = highlights.compareRight === i;
            const isMin = highlights.min === i;
            const isSwap = highlights.swapLeft === i || highlights.swapRight === i;
            const isKey = highlights.key === i;
            const isShifting = highlights.shifting === i;
            const isInserted = highlights.inserted === i;
            const isOpen = highlights.open === i;

            let state = 'default';
            let transition = springTransition;
            
            // Priority-based state determination
            if (isSwap) {
              state = 'swap';
              transition = swapTransition;
            } else if (isInserted) {
              state = 'inserted';
              transition = swapTransition;
            } else if (isKey) {
              state = 'key';
            } else if (isShifting) {
              state = 'shifting';
            } else if (isMin) {
              state = 'min';
            } else if (isCompareRight) {
              state = 'compareRight';
            } else if (isCompare) {
              state = 'compare';
            } else if (isSorted) {
              state = 'sorted';
            }

            return (
              <motion.div
                key={`${i}-${value}`}
                className="bar-wrapper"
                layout
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className={`bar bar--${state}`}
                  layout
                  initial={false}
                  animate={{
                    height: `${Math.max((value / max) * 100, 10)}%`,
                    ...barVariants[state],
                  }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={transition}
                  title={`Index ${i}: ${value}`}
                  whileHover={{ scale: 1.05, y: -4 }}
                >
                  <motion.span
                    className="bar-label"
                    initial={false}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    key={value}
                  >
                    {value}
                  </motion.span>
                </motion.div>
                <motion.span 
                  className="bar-index"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {i}
                </motion.span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
