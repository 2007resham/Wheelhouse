import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BikeDetailPage } from '../pages/BikeDetailPage';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BikeDetailPage />
  </StrictMode>
);
