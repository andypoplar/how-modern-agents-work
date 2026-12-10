import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { GLOSSARY_BY_ID, type GlossaryTerm } from '@/data/glossary';

interface GlossaryContextValue {
  activeTerm: GlossaryTerm | null;
  openTerm: (id: string) => void;
  closeTerm: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [activeTermId, setActiveTermId] = useState<string | null>(null);

  const openTerm = useCallback((id: string) => {
    if (GLOSSARY_BY_ID[id]) {
      setActiveTermId(id);
    }
  }, []);

  const closeTerm = useCallback(() => {
    setActiveTermId(null);
  }, []);

  const activeTerm = activeTermId ? GLOSSARY_BY_ID[activeTermId] ?? null : null;

  return (
    <GlossaryContext.Provider value={{ activeTerm, openTerm, closeTerm }}>
      {children}
    </GlossaryContext.Provider>
  );
}

export function useGlossary() {
  const ctx = useContext(GlossaryContext);
  if (!ctx) {
    throw new Error('useGlossary must be used inside GlossaryProvider');
  }
  return ctx;
}
