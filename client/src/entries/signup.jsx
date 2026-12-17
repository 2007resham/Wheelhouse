import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SignupPage } from '../pages/SignupPage';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SignupPage />
  </StrictMode>
);
