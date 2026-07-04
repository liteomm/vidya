import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { err: Error | null }> {
  state: { err: Error | null } = { err: null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  render() {
    if (this.state.err) {
      return (
        <div className="h-full flex flex-col items-center justify-center neural-bg text-center px-6">
          <div className="text-2xl font-bold gradient-text mb-3">VIDYA LITE</div>
          <div className="text-red-400 text-xs break-all p-2 bg-black/30 rounded mb-4">
            {this.state.err.message}
          </div>
          <button
            className="px-5 py-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white text-sm"
            onClick={() => window.location.reload()}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
