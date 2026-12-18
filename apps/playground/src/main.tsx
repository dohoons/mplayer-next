import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@dohoons/mplayer/styles.css';
import './custom-skin';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
