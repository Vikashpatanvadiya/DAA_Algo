import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '1rem', color: '#ef4444', fontFamily: 'monospace', fontSize: '0.85rem' }}>
          <strong>Visualization error:</strong> {this.state.error.message}
        </div>
      );
    }
    return this.props.children;
  }
}
