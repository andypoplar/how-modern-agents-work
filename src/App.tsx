import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { GlossaryProvider } from '@/context/GlossaryContext';
import { GlossaryDrawer } from '@/components/glossary/GlossaryDrawer';
import { HomePage } from '@/pages/HomePage';
import { PillarPage } from '@/pages/PillarPage';

export function App() {
  return (
    <ThemeProvider>
      <GlossaryProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pillar/:slug" element={<PillarPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
        <GlossaryDrawer />
      </GlossaryProvider>
    </ThemeProvider>
  );
}
