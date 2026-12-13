import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Apply the saved theme before drawing any links or cards.
try {
  document.documentElement.classList.toggle('night', localStorage.getItem('asif-mode') === 'night');
} catch {
  // Storage may be disabled for local previews.
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
