import {StrictMode} from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root')!;
const paymentStatus = new URLSearchParams(window.location.search).get('status');
const isPrerenderedHome =
  window.location.pathname === '/' &&
  !['approved', 'pending', 'rejected'].includes(paymentStatus ?? '') &&
  rootElement.hasChildNodes();

const app = (
  <StrictMode>
    <LazyMotion features={domAnimation}>
      <App />
    </LazyMotion>
  </StrictMode>
);

if (isPrerenderedHome) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
