import React from './vendor/react.js';
import { createRoot } from './vendor/react-dom-client.js';
import { App } from './App.jsx';

const mount = document.querySelector('#app');
createRoot(mount).render(<App />);
