import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { sitePath } from './utils/sitePath';
import App from './App';
import { ConvocationArchive } from './components/Convocation';
import { ErrorBoundary } from './components/ErrorBoundary';
import '@fontsource-variable/crimson-pro/index.css';
import './index.css';
import './convocation.css';
import './planner.css';
import './presentation.css';
import './stories.css';
import './visitor.css';
import './mobile.css';
import './interactions.css';
import './enrolment.css';
import './learning.css';
import './finder.css';
const archive = sitePath('konvokesyen');
const isArchive =
  location.pathname === archive || location.pathname.startsWith(archive + '/');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {isArchive ? <ConvocationArchive /> : <App />}
    </ErrorBoundary>
  </StrictMode>,
);
