import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BookingPage } from '../pages/BookingPage';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BookingPage />
  </StrictMode>
);
