import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Moon,
  Sun,
} from 'lucide-react';
import { PILLARS, STEP_TONE_META, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';
import { useReadingProgress } from '@/context/ReadingProgressContext';
import { prefetchTheaterBySlug } from '@/theaters/registry';
import { BookSidebar } from '@/components/book/BookSidebar';
import type { BookSectionAnchor, SystemVariant, TheaterModule } from '@/types/theater';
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
  const { markVisited } = useReadingProgress();
  const { meta, acts, Stage, interviewBrief } = module;

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState<BookSectionAnchor[]>(
    meta.sections ?? [],
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [actIndex, setActIndex] = useState(0);
  const [activeVariant, setActiveVariant] = useState<SystemVariant>(
    meta.supportedVariants[0] ?? 'all',
  );
  const [sandboxState, setSandboxState] = useState<Record<string, boolean | number | string>>(
    module.defaultSandboxState ?? {},
  );

  useEffect(() => {
    markVisited(meta.slug);
  }, [markVisited, meta.slug]);

  useEffect(() => {
    setActIndex(0);
    setActiveVariant(meta.supportedVariants[0] ?? 'all');
    setSandboxState(module.defaultSandboxState ?? {});
    setMobileSidebarOpen(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [meta.id, meta.supportedVariants, module.defaultSandboxState]);

  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    let rafId = 0;
    const collect = () => {
      const nodes = container.querySelectorAll<HTMLElement>('[data-book-section][id]');
      const next: BookSectionAnchor[] = [];
      nodes.forEach((el) => {
        const label = el.dataset.bookSection?.trim();
        if (el.id && label) {
          next.push({ id: el.id, label });
        }
      });
      setDiscoveredSections((prev) => {
        if (
          prev.length === next.length &&
          prev.every((p, idx) => p.id === next[idx].id && p.label === next[idx].label)
        ) {
          return prev;
        }
        return next;
      });
    };

    const scheduleCollect = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(collect);
    };

    scheduleCollect();
    const observer = new MutationObserver(scheduleCollect);
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-book-section', 'id'],
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [meta.slug, activeVariant, actIndex]);

  const currentAct = acts[actIndex] ?? acts[0];
  const toneInfo = STEP_TONE_META[currentAct.tone];
  const isSingleCanvas = acts.length <= 1;

  const pillarIdx = PILLARS.findIndex((p) => p.slug === meta.slug);
  const prevPillar = pillarIdx > 0 ? PILLARS[pillarIdx - 1] : null;
  const nextPillar =
    pillarIdx >= 0 && pillarIdx < PILLARS.length - 1 ? PILLARS[pillarIdx + 1] : null;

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
    /* Outer Inset Frame: Sidebar + Equal Top/Right/Bottom Frame Margin Share --color-bg-sidebar */
    <div
      className="flex min-h-dvh w-full lg:h-dvh lg:overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg-sidebar)', color: 'var(--color-text-primary)' }}
    >
      {/* Always-Visible Desktop Sidebar + Mobile Drawer */}
      <BookSidebar
        currentSlug={meta.slug}
        activeSections={discoveredSections}
        scrollContainerRef={scrollContainerRef}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Right Inset Wrapper: Equal Top, Right, Bottom Margin Matching Sidebar Color */}
      <div className="flex min-w-0 flex-1 flex-col lg:py-3 lg:pr-3">
        {/* Floating Rounded Reading Sheet */}
        <div
          ref={scrollContainerRef}
          className="clean-scrollbar relative flex min-h-dvh flex-1 flex-col lg:min-h-0 lg:overflow-y-auto lg:rounded-[24px]"
          style={{ backgroundColor: 'var(--color-bg-canvas)' }}
        >
          {/* Sheet Top Header (No Progress Bar, No Desktop Collapse Button) */}
          <header
            className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 md:px-8 md:py-4"
            style={{ backgroundColor: 'var(--color-bg-canvas)' }}
          >
            {/* Mobile-only Directory & Return Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="打开全书目录"
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <List size={14} />
                <span>目录</span>
              </button>
              <Link
                to="/"
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <ArrowLeft size={14} />
                <span>返回</span>
              </Link>
            </div>

            {/* Desktop Left: Clean Chapter Label aligned with content */}
            <div
              className="font-mono-num hidden items-center gap-2 text-xs font-medium lg:flex"
              style={{ color: 'var(--color-accent)' }}
            >
              <span>第 {meta.code} 章</span>
              {meta.era && (
                <span style={{ color: 'var(--color-text-muted)' }}>· {meta.era}</span>
              )}
            </div>

            {/* Right: Variant Switcher + Theme Toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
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
          </header>

          {/* Main Reading Column Inside the Rounded Sheet */}
          <main className="relative flex-1 px-5 pb-20 pt-2 md:px-10 md:pt-4">
            <div ref={contentRef} className="mx-auto flex w-full max-w-5xl flex-col">
              {/* Clean Single-Layer Chapter Opener */}
              <section
                className="mb-8 space-y-2.5 pb-6 md:mb-10"
                style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
              >
                <div
                  className="font-mono-num flex flex-wrap items-center gap-2 text-xs font-medium lg:hidden"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <span>第 {meta.code} 章</span>
                  {meta.era && (
                    <span style={{ color: 'var(--color-text-muted)' }}>· {meta.era}</span>
                  )}
                </div>

                <h1 className="text-2xl font-bold tracking-tight md:text-[32px] md:leading-[1.2]">
                  {meta.title}
                </h1>

                <p
                  className="w-full text-[15px] leading-[1.8]"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {meta.summary}
                </p>
              </section>

              {/* Multi-step header (only for multi-act modules) */}
              {!isSingleCanvas && (
                <div className="mb-6 flex flex-col gap-2.5 md:flex-row md:items-end md:justify-between">
                  <div className="w-full">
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
                      <h2 className="text-base font-bold tracking-tight md:text-lg">
                        {currentAct.title}
                      </h2>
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

              {/* End-of-Chapter Deep Dive & Trade-off Q&A (Optional per chapter) */}
              {interviewBrief && <InterviewSection meta={meta} brief={interviewBrief} />}

              {/* Book Page-Turner Navigation */}
              <nav
                aria-label="上一章与下一章翻页"
                className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {prevPillar ? (
                  <Link
                    to={`/pillar/${prevPillar.slug}`}
                    onMouseEnter={() => prefetchTheaterBySlug(prevPillar.slug)}
                    onFocus={() => prefetchTheaterBySlug(prevPillar.slug)}
                    className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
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
                        <div
                          className="font-mono-num text-[11px] font-medium"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          上一章 · 第 {prevPillar.code} 章
                        </div>
                        <div className="truncate text-sm font-bold">{prevPillar.title}</div>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <Link
                    to="/"
                    className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: 'var(--color-bg-nested)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        <BookOpen size={14} />
                      </span>
                      <div className="min-w-0">
                        <div
                          className="text-[11px] font-medium"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          目录
                        </div>
                        <div className="truncate text-sm font-bold">返回首页</div>
                      </div>
                    </div>
                  </Link>
                )}

                {nextPillar ? (
                  <Link
                    to={`/pillar/${nextPillar.slug}`}
                    onMouseEnter={() => prefetchTheaterBySlug(nextPillar.slug)}
                    onFocus={() => prefetchTheaterBySlug(nextPillar.slug)}
                    className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4 sm:justify-end"
                  >
                    <div className="min-w-0 sm:text-right">
                      <div
                        className="font-mono-num text-[11px] font-medium"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        下一章 · 第 {nextPillar.code} 章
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
                ) : (
                  <Link
                    to="/"
                    className="surface-card-link group flex items-center justify-between gap-3 px-5 py-4 sm:justify-end"
                  >
                    <div className="min-w-0 sm:text-right">
                      <div
                        className="text-[11px] font-medium"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        全书完结
                      </div>
                      <div className="truncate text-sm font-bold">返回首页目录</div>
                    </div>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--color-bg-nested)',
                        color: 'var(--color-accent)',
                      }}
                    >
                      <BookOpen size={14} />
                    </span>
                  </Link>
                )}
              </nav>
            </div>

            {/* Minimal Bottom-Right Step Switcher (only for multi-act modules) */}
            {!isSingleCanvas && (
              <div
                className="fixed bottom-6 right-7 z-20 flex items-center gap-1.5 rounded-full p-1.5"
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
      </div>
    </div>
  );
}
