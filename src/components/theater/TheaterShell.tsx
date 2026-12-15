import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { PILLARS, STEP_TONE_META, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';
import { prefetchTheaterBySlug } from '@/theaters/registry';
import type { SystemVariant, TheaterModule } from '@/types/theater';
import { InterviewSection } from './InterviewSection';

interface TheaterShellProps {
  module: TheaterModule;
}

const VARIANT_KEY_MAP: Record<string, SystemVariant> = {
  '0': 'all',
  '1': 'claude-code',
  '2': 'deepseek-harness',
  '3': 'rag-chunking',
  '4': 'paradigms',
};

export function TheaterShell({ module }: TheaterShellProps) {
  const { theme, toggleTheme } = useTheme();
  const { meta, acts, Stage, interviewBrief } = module;

  const [actIndex, setActIndex] = useState(0);
  const [activeVariant, setActiveVariant] = useState<SystemVariant>(
    meta.supportedVariants[0] ?? 'all',
  );
  const [sandboxState, setSandboxState] = useState<Record<string, boolean | number | string>>(
    module.defaultSandboxState ?? {},
  );

  useEffect(() => {
    setActIndex(0);
    setActiveVariant(meta.supportedVariants[0] ?? 'all');
    setSandboxState(module.defaultSandboxState ?? {});
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [meta.id, meta.supportedVariants, module.defaultSandboxState]);

  const currentAct = acts[actIndex] ?? acts[0];
  const toneInfo = STEP_TONE_META[currentAct.tone];
  const isSingleCanvas = acts.length <= 1;

  const pillarIdx = PILLARS.findIndex((p) => p.slug === meta.slug);
  const prevPillar = pillarIdx > 0 ? PILLARS[pillarIdx - 1] : null;
  const nextPillar = pillarIdx >= 0 && pillarIdx < PILLARS.length - 1 ? PILLARS[pillarIdx + 1] : null;

  const handleNext = useCallback(() => {
    setActIndex((i) => Math.min(i + 1, acts.length - 1));
  }, [acts.length]);

  const handlePrev = useCallback(() => {
    setActIndex((i) => Math.max(i - 1, 0));
  }, []);

  const handleUpdateSandbox = useCallback(
    (key: string, value: boolean | number | string) => {
      setSandboxState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isSingleCanvas && e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (!isSingleCanvas && e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
      } else if (VARIANT_KEY_MAP[e.key]) {
        const nextVariant = VARIANT_KEY_MAP[e.key];
        if (meta.supportedVariants.includes(nextVariant)) {
          e.preventDefault();
          setActiveVariant(nextVariant);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, isSingleCanvas, meta.supportedVariants, toggleTheme]);

  return (
    <div
      className="flex min-h-dvh flex-col"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Pure Solid Top Bar (Zero Blur, Zero Borders, Full Pill Controls) */}
      <header
        className="sticky top-0 z-20 w-full px-4 py-3.5 md:px-6"
        style={{ backgroundColor: 'var(--color-bg-canvas)' }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <ArrowLeft size={14} />
              <span>全部模块</span>
            </Link>
            <div className="flex items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {meta.code}
              </span>
              <h1 className="text-sm font-semibold md:text-base">{meta.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {meta.era && (
              <span
                className="font-mono-num rounded-full px-3 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--color-accent-soft)',
                  color: 'var(--color-accent)',
                }}
              >
                {meta.era}
              </span>
            )}

            {/* Borderless Pill Tab Track (Only shown for multi-variant comparison modules) */}
            {meta.supportedVariants.length > 1 && (
              <div
                role="tablist"
                aria-label="切换架构视角"
                className="flex items-center rounded-full p-1"
                style={{ backgroundColor: 'var(--color-tab-track)' }}
              >
                {meta.supportedVariants.map((variant) => {
                  const info = SYSTEM_LABELS[variant];
                  const isSelected = activeVariant === variant;
                  const activeBg =
                    variant === 'claude-code'
                      ? 'var(--color-brand-claude)'
                      : variant === 'deepseek-harness'
                        ? 'var(--color-brand-deepseek)'
                        : variant === 'rag-chunking' || variant === 'paradigms'
                          ? 'var(--color-accent)'
                          : 'var(--color-tab-active-bg)';
                  const activeColor =
                    variant === 'all' ? 'var(--color-tab-active-text)' : '#ffffff';

                  return (
                    <button
                      key={variant}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveVariant(variant)}
                      className="rounded-full px-3.5 py-1 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: isSelected ? activeBg : 'transparent',
                        color: isSelected ? activeColor : 'var(--color-text-secondary)',
                      }}
                    >
                      {info.name}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换日间或夜间主题 (快捷键 T)"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Stage + Chapter Interview Q&A Below */}
      <main className="relative flex-1 px-4 pb-16 pt-3 md:px-6 md:pt-4">
        <div className="mx-auto flex w-full max-w-6xl flex-col">
          {/* Multi-step header (only for multi-act modules) */}
          {!isSingleCanvas && (
            <div className="mb-6 flex flex-col gap-2.5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: toneInfo.softVar,
                      color: toneInfo.colorVar,
                    }}
                  >
                    {currentAct.badge}
                  </span>
                  <h2 className="text-base font-bold tracking-tight md:text-lg">{currentAct.title}</h2>
                </div>
                <p
                  className="mt-1.5 text-xs leading-relaxed md:text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {currentAct.narration}
                </p>
              </div>

              {currentAct.sourceAnchors && currentAct.sourceAnchors.length > 0 && (
                <div className="flex flex-wrap gap-1.5 md:justify-end">
                  {currentAct.sourceAnchors.map((anchor, idx) => {
                    const sys = SYSTEM_LABELS[anchor.system];
                    return (
                      <span
                        key={idx}
                        className="font-mono-num inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
                        style={{
                          backgroundColor: sys.softVar,
                          color: sys.colorVar,
                        }}
                        title={anchor.reference}
                      >
                        <span className="font-semibold">{sys.short}</span>
                        <span>{anchor.label}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Primary Interactive Stage */}
          <Stage
            actIndex={actIndex}
            act={currentAct}
            activeVariant={activeVariant}
            isPlaying={false}
            sandboxState={sandboxState}
            onUpdateSandbox={handleUpdateSandbox}
            onSelectAct={setActIndex}
          />

          {/* Chapter Interview Q&A Placed Naturally Below */}
          <InterviewSection meta={meta} brief={interviewBrief} />

          {/* Sequential Prev / Next Chapter Navigation (L1 → L4 → 00 → 07) */}
          {(prevPillar || nextPillar) && (
            <nav
              aria-label="上一章与下一章导航"
              className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {prevPillar ? (
                <Link
                  to={`/pillar/${prevPillar.slug}`}
                  onMouseEnter={() => prefetchTheaterBySlug(prevPillar.slug)}
                  onFocus={() => prefetchTheaterBySlug(prevPillar.slug)}
                  className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--color-bg-nested)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <ArrowLeft size={14} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                        上一章 · {prevPillar.code}
                      </div>
                      <div className="truncate text-sm font-bold">{prevPillar.title}</div>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextPillar && (
                <Link
                  to={`/pillar/${nextPillar.slug}`}
                  onMouseEnter={() => prefetchTheaterBySlug(nextPillar.slug)}
                  onFocus={() => prefetchTheaterBySlug(nextPillar.slug)}
                  className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4 sm:justify-end"
                >
                  <div className="min-w-0 sm:text-right">
                    <div className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                      下一章 · {nextPillar.code}
                    </div>
                    <div className="truncate text-sm font-bold">{nextPillar.title}</div>
                  </div>
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <ArrowRight size={14} />
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Minimal Bottom-Right Step Switcher (only for multi-act modules) */}
        {!isSingleCanvas && (
          <div
            className="fixed bottom-5 right-5 z-20 flex items-center gap-1.5 rounded-full p-1.5"
            style={{ backgroundColor: 'var(--color-bg-surface)' }}
          >
            <span
              className="font-mono-num px-2.5 text-xs font-medium"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {actIndex + 1} / {acts.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              disabled={actIndex === 0}
              aria-label="上一步"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-primary)',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={actIndex === acts.length - 1}
              aria-label="下一步"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-primary)',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
