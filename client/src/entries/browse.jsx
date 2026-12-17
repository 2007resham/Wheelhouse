import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowsePage } from '../pages/BrowsePage';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowsePage />
  </StrictMode>
);
