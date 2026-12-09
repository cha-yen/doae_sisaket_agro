import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { triggerSafeChunkReload } from './shared/components/RouteErrorBoundary.jsx';
import './shared/styles/index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', event => {
    event.preventDefault();
    triggerSafeChunkReload();
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
