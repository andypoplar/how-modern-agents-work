import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { STEP_TONE_META, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';
import type { SystemVariant, TheaterModule } from '@/types/theater';
import { InterviewDrawer } from './InterviewDrawer';

interface TheaterShellProps {
  module: TheaterModule;
}

const VARIANT_KEY_MAP: Record<string, SystemVariant> = {
  '0': 'all',
  '1': 'claude-code',
  '2': 'deepseek-harness',
  '3': 'langgraph',
};

export function TheaterShell({ module }: TheaterShellProps) {
  const { theme, toggleTheme } = useTheme();
  const { meta, acts, Stage, interviewBrief } = module;

  const [actIndex, setActIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVariant, setActiveVariant] = useState<SystemVariant>(
    meta.supportedVariants[0] ?? 'all',
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sandboxState, setSandboxState] = useState<Record<string, boolean | number | string>>(
    module.defaultSandboxState ?? {},
  );

  // Reset state when switching pillars
  useEffect(() => {
    setActIndex(0);
    setIsPlaying(false);
    setActiveVariant(meta.supportedVariants[0] ?? 'all');
    setSandboxState(module.defaultSandboxState ?? {});
  }, [meta.id, meta.supportedVariants, module.defaultSandboxState]);

  const currentAct = acts[actIndex] ?? acts[0];
  const toneInfo = STEP_TONE_META[currentAct.tone];

  const handleNext = useCallback(() => {
    setActIndex((i) => Math.min(i + 1, acts.length - 1));
  }, [acts.length]);

  const handlePrev = useCallback(() => {
    setActIndex((i) => Math.max(i - 1, 0));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setActIndex(0);
    setSandboxState(module.defaultSandboxState ?? {});
  }, [module.defaultSandboxState]);

  const handleUpdateSandbox = useCallback(
    (key: string, value: boolean | number | string) => {
      setSandboxState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  // Auto-play progression
  useEffect(() => {
    if (!isPlaying) return;
    if (actIndex >= acts.length - 1) {
      setIsPlaying(false);
      return;
    }
    const dwell = currentAct.durationMs ?? 4500;
    const timer = window.setTimeout(() => {
      setActIndex((i) => Math.min(i + 1, acts.length - 1));
    }, dwell);
    return () => window.clearTimeout(timer);
  }, [isPlaying, actIndex, acts.length, currentAct.durationMs]);

  // Global Theater Keyboard Shortcuts (See docs/specs/THEATER_SPEC.md)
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

      if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setIsPlaying(false);
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsPlaying(false);
        handlePrev();
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        setDrawerOpen((o) => !o);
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
  }, [handleNext, handlePrev, handleReset, meta.supportedVariants, toggleTheme]);

  return (
    <div
      className="flex min-h-dvh flex-col"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Top Theater Navigation Bar */}
      <header
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderBottom: '1px solid var(--color-border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <ArrowLeft size={14} />
            <span>全部模块</span>
          </Link>
          <div className="flex items-center gap-2">
            <span
              className="font-mono-num rounded px-1.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {meta.code}
            </span>
            <h1 className="text-sm font-semibold md:text-base">{meta.title}</h1>
          </div>
        </div>

        {/* Runtime Perspective Tabs + Utility Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="切换三方架构视角"
            className="flex items-center rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              border: '1px solid var(--color-border-subtle)',
            }}
          >
            {meta.supportedVariants.map((variant) => {
              const info = SYSTEM_LABELS[variant];
              const isSelected = activeVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveVariant(variant)}
                  className="rounded-md px-2.5 py-1 text-xs font-medium transition-all"
                  style={{
                    backgroundColor: isSelected ? 'var(--color-bg-surface)' : 'transparent',
                    color: isSelected ? info.colorVar : 'var(--color-text-muted)',
                    boxShadow: isSelected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  {info.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              border: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-primary)',
            }}
            aria-label="打开面试速答与三方权衡抽屉 (快捷键 I)"
          >
            <BookOpen size={14} />
            <span>面试速答</span>
            <kbd
              className="hidden rounded px-1 text-[10px] sm:inline"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-muted)',
              }}
            >
              I
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="切换日间或夜间主题 (快捷键 T)"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              border: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {/* Main Stage (Occupies 70%+ of Viewport) */}
      <main className="stage-grid relative flex flex-1 flex-col overflow-hidden p-4 md:p-6">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
          <Stage
            actIndex={actIndex}
            act={currentAct}
            activeVariant={activeVariant}
            isPlaying={isPlaying}
            sandboxState={sandboxState}
            onUpdateSandbox={handleUpdateSandbox}
          />
        </div>
      </main>

      {/* Compact Narrative & Source Anchors Strip */}
      <section
        aria-live="polite"
        className="px-4 py-3.5 md:px-6"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderTop: '1px solid var(--color-border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: toneInfo.softVar,
                  color: toneInfo.colorVar,
                }}
              >
                {currentAct.badge}
              </span>
              <h2 className="text-sm font-semibold md:text-base">{currentAct.title}</h2>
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
                    className="font-mono-num inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px]"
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
      </section>

      {/* Unified Theater Playback Controller */}
      <footer
        className="px-4 py-2.5 md:px-6"
        style={{
          backgroundColor: 'var(--color-bg-subtle)',
          borderTop: '1px solid var(--color-border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              aria-label="重置到第 1 幕 (快捷键 R)"
              className="flex h-8 w-8 items-center justify-center rounded-md transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                handlePrev();
              }}
              disabled={actIndex === 0}
              aria-label="上一幕 (快捷键 ←)"
              className="flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
              }}
            >
              <ChevronLeft size={14} />
              <span>上一幕</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? '暂停自动演进' : '开始自动演进 (快捷键 Space)'}
              className="flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--color-signal)' }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '暂停' : '自动演进'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                handleNext();
              }}
              disabled={actIndex === acts.length - 1}
              aria-label="下一幕 (快捷键 →)"
              className="flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
              }}
            >
              <span>下一幕</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Act Progress Dots */}
          <div className="flex flex-1 items-center justify-center gap-2" role="navigation" aria-label="分幕进度">
            {acts.map((act, idx) => {
              const active = idx === actIndex;
              const info = STEP_TONE_META[act.tone];
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActIndex(idx);
                  }}
                  aria-label={`跳至第 ${idx + 1} 幕：${act.title}`}
                  aria-current={active ? 'step' : undefined}
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: active ? '28px' : '10px',
                    backgroundColor: active ? info.colorVar : 'var(--color-border-strong)',
                  }}
                />
              );
            })}
          </div>

          <div
            className="font-mono-num flex items-center gap-3 text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <span>
              {actIndex + 1} / {acts.length}
            </span>
            <span className="hidden sm:inline">← → 切幕 · Space 播放</span>
          </div>
        </div>
      </footer>

      <InterviewDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        meta={meta}
        brief={interviewBrief}
      />
    </div>
  );
}
