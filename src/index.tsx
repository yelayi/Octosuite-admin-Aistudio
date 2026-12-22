import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initWcLibrary } from './wc/core';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Load the shared web component library before the first render, so its providers and
// hooks are available synchronously. Startup continues without it if it is unreachable.
initWcLibrary().finally(() => {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      {/* BrowserRouter (not HashRouter): the shared library's Topbar navigates with history.pushState. */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
});
