import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Visualizer from './pages/Visualizer';
import BSTVisualizer from './pages/BSTVisualizer';
import AVLVisualizer from './pages/AVLVisualizer';
import LinkedListVisualizer from './pages/LinkedListVisualizer';
import StackQueueVisualizer from './pages/StackQueueVisualizer';
import HeapVisualizer from './pages/HeapVisualizer';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/algorithm/:slug" element={<Visualizer />} />
        <Route path="/bst" element={<BSTVisualizer />} />
        <Route path="/avl" element={<AVLVisualizer />} />
        <Route path="/linked-list" element={<LinkedListVisualizer />} />
        <Route path="/stack-queue" element={<StackQueueVisualizer />} />
        <Route path="/heap" element={<HeapVisualizer />} />
      </Routes>
    </Layout>
  );
}
