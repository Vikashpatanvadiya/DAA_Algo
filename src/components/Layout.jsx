import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Layout.css';

export default function Layout({ children }) {
  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <span className="logo-icon">◉</span>
          <span>AlgoVisualizer</span>
        </Link>
        <p className="tagline">Learn algorithms step by step</p>
      </header>
      <motion.main
        className="main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.main>
    </div>
  );
}
