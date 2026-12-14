import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';

const root = document.getElementById('root');

// En producción el HTML llega prerenderizado (tools/prerender.js) y React lo
// hidrata; en desarrollo la página se monta desde cero.
if (root.hasChildNodes()) {
  ReactDOM.hydrateRoot(root, <App />, {
    onRecoverableError: (error) => console.error('[hydration]', error),
  });
} else {
  ReactDOM.createRoot(root).render(<App />);
}
