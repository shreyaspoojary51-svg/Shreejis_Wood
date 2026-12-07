import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { GlobalExperience } from './components/GlobalExperience';
import './index.css';
import './premium.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <GlobalExperience />
  </StrictMode>
);
