import { Suspense, lazy, useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { GlossaryProvider, useGlossary } from '@/context/GlossaryContext';
import { HomePage } from '@/pages/HomePage';

const PillarPage = lazy(() =>
  import('@/pages/PillarPage').then((m) => ({ default: m.PillarPage })),
);

const GlossaryDrawer = lazy(() =>
  import('@/components/glossary/GlossaryDrawer').then((m) => ({ default: m.GlossaryDrawer })),
);

function GlossaryDrawerHost() {
  const { activeTerm } = useGlossary();
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (activeTerm && !hasOpened) {
      setHasOpened(true);
    }
  }, [activeTerm, hasOpened]);

  if (!hasOpened && !activeTerm) return null;

  return (
    <Suspense fallback={null}>
      <GlossaryDrawer />
    </Suspense>
  );
}

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center p-6 text-xs font-medium"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-secondary)' }}
    >
      正在加载交互图解…
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <GlossaryProvider>
        <HashRouter>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/pillar/:slug" element={<PillarPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </HashRouter>
        <GlossaryDrawerHost />
      </GlossaryProvider>
    </ThemeProvider>
  );
}
