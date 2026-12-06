import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PremiumExperience } from './components/PremiumExperience';
import './index.css';
import './premium.css';

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <PremiumExperience />
  </>
);
