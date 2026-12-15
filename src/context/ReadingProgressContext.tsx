import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PILLARS } from '@/data/pillars';

const STORAGE_KEY = 'hmaw-last-chapter-v1';
const VALID_SLUGS = new Set(PILLARS.map((p) => p.slug));

function loadLastSlug(): string | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_SLUGS.has(saved)) return saved;
  } catch {
    // Ignore storage restrictions
  }
  return null;
}

interface ReadingProgressContextValue {
  lastVisitedSlug: string | null;
  markVisited: (slug: string) => void;
}

const ReadingProgressContext = createContext<ReadingProgressContextValue | null>(null);

export function ReadingProgressProvider({ children }: { children: ReactNode }) {
  const [lastVisitedSlug, setLastVisitedSlug] = useState<string | null>(loadLastSlug);

  useEffect(() => {
    if (!lastVisitedSlug) return;
    try {
      localStorage.setItem(STORAGE_KEY, lastVisitedSlug);
    } catch {
      // Ignore storage restrictions
    }
  }, [lastVisitedSlug]);

  const markVisited = useCallback((slug: string) => {
    if (!VALID_SLUGS.has(slug)) return;
    setLastVisitedSlug((prev) => (prev === slug ? prev : slug));
  }, []);

  const value = useMemo<ReadingProgressContextValue>(
    () => ({ lastVisitedSlug, markVisited }),
    [lastVisitedSlug, markVisited],
  );

  return (
    <ReadingProgressContext.Provider value={value}>
      {children}
    </ReadingProgressContext.Provider>
  );
}

export function useReadingProgress() {
  const ctx = useContext(ReadingProgressContext);
  if (!ctx) {
    throw new Error('useReadingProgress must be used inside ReadingProgressProvider');
  }
  return ctx;
}
