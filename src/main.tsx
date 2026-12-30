import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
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
const archive = sitePath('konvokesyen');
const isArchive =
  location.pathname === archive || location.pathname.startsWith(archive + '/');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {isArchive ? <ConvocationArchive /> : <App />}
      <Toaster
        position="top-center"
        duration={1600}
        offset={76}
        mobileOffset={{ top: 76, left: 12, right: 12 }}
        richColors
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            maxWidth: 'calc(100vw - 24px)',
          },
        }}
      />
    </ErrorBoundary>
  </StrictMode>,
);
