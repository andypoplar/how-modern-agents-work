import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { BOOK_PARTS, PILLARS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';
import { useReadingProgress } from '@/context/ReadingProgressContext';
import { prefetchTheaterBySlug } from '@/theaters/registry';
import { BrandMark } from '@/components/book/BrandMark';
import type { PillarMeta } from '@/types/theater';

function ChapterRow({
  pillar,
  isLastVisited,
}: {
  pillar: PillarMeta;
  isLastVisited: boolean;
}) {
  return (
    <li>
      <Link
        to={`/pillar/${pillar.slug}`}
        onMouseEnter={() => prefetchTheaterBySlug(pillar.slug)}
        onFocus={() => prefetchTheaterBySlug(pillar.slug)}
        className="group -mx-3 flex items-start gap-4 rounded-[20px] px-4 py-4 transition-colors hover:bg-[var(--color-bg-surface)] sm:-mx-4 sm:gap-5 sm:px-5 sm:py-4"
        style={{
          backgroundColor: isLastVisited ? 'var(--color-bg-surface)' : undefined,
        }}
      >
        {/* Soft Rounded Chapter Number */}
        <span
          className="font-mono-num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{
            backgroundColor: isLastVisited
              ? 'var(--color-accent-soft)'
              : 'var(--color-bg-surface)',
            color: isLastVisited ? 'var(--color-accent)' : 'var(--color-text-secondary)',
          }}
        >
          {pillar.code}
        </span>

        {/* Title + Concise Summary */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3
              className="text-[15.5px] font-bold leading-snug tracking-tight sm:text-base"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {pillar.title}
            </h3>
            {isLastVisited && (
              <span className="text-xs font-semibold" style={{ color: 'var(--color-accent)' }}>
                上次读到
              </span>
            )}
          </div>
          <p
            className="mt-1 text-[13.5px] leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {pillar.summary}
          </p>
        </div>

        {/* Right Metadata + Arrow */}
        <div className="flex shrink-0 items-center gap-3 pt-1">
          {pillar.era && (
            <span
              className="font-mono-num hidden text-xs sm:inline"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {pillar.era}
            </span>
          )}

          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-0.5"
            style={{
              color: isLastVisited ? 'var(--color-accent)' : 'var(--color-text-muted)',
            }}
          />
        </div>
      </Link>
    </li>
  );
}

export function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { lastVisitedSlug } = useReadingProgress();

  const firstChapter = PILLARS[0];
  const resumeChapter = lastVisitedSlug
    ? PILLARS.find((p) => p.slug === lastVisitedSlug) ?? null
    : null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleTheme]);

  return (
    <div
      className="min-h-dvh"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Minimal Book Masthead */}
      <header
        className="sticky top-0 z-10 w-full px-5 py-4 md:px-8"
        style={{ backgroundColor: 'var(--color-bg-canvas)' }}
      >
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
          <div className="group flex items-center gap-3 select-none">
            <BrandMark size={30} />
            <span className="text-sm font-bold tracking-tight">How Modern Agents Work</span>
          </div>

          <div className="flex items-center gap-5">
            <nav aria-label="章节分区快速跳转" className="hidden items-center gap-5 sm:flex">
              <button
                type="button"
                onClick={() => scrollToSection('part-1')}
                className="bg-transparent p-0 text-xs font-medium transition-opacity hover:opacity-70"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                大模型原理
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('part-2')}
                className="bg-transparent p-0 text-xs font-medium transition-opacity hover:opacity-70"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Agent 架构
              </button>
            </nav>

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

      {/* Clean Editorial Book Title Opening */}
      <section className="w-full px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-12">
        <div className="mx-auto w-full max-w-5xl">
          <div className="max-w-3xl space-y-5">
            <div
              className="font-mono-num text-xs font-medium tracking-wide"
              style={{ color: 'var(--color-accent)' }}
            >
              交互式技术图册 · 共 {PILLARS.length} 章
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-[48px] md:leading-[1.16]">
              从大模型底层原理，
              <br />
              到现代 Agent 如何工作
            </h1>

            <p
              className="max-w-3xl text-sm leading-relaxed md:text-[15.5px]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              前 4 章用交互图解打通{' '}
              <strong style={{ color: 'var(--color-text-primary)' }}>
                2017–2026 大模型底层演进
              </strong>
              （Transformer、规模法则、对齐与推理模型）；后 9 章对照{' '}
              <strong style={{ color: 'var(--color-text-primary)' }}>Claude Code</strong> 与{' '}
              <strong style={{ color: 'var(--color-text-primary)' }}>DeepSeek Harness</strong>{' '}
              真实源码，逐章拆解现代 Agent 的核心架构子系统，并用一次真实任务端到端串联后台全链路。
            </p>

            {/* Primary Reading Action + Quiet Progress */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
              <Link
                to={`/pillar/${(resumeChapter ?? firstChapter).slug}`}
                onMouseEnter={() => prefetchTheaterBySlug((resumeChapter ?? firstChapter).slug)}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-btn-primary-bg)',
                  color: 'var(--color-btn-primary-text)',
                }}
              >
                <span>
                  {resumeChapter
                    ? `继续阅读 · 第 ${resumeChapter.code} 章`
                    : '开始阅读 · 第 01 章'}
                </span>
                <ArrowRight size={14} />
              </Link>

              {resumeChapter && resumeChapter.slug !== firstChapter.slug && (
                <Link
                  to={`/pillar/${firstChapter.slug}`}
                  onMouseEnter={() => prefetchTheaterBySlug(firstChapter.slug)}
                  className="text-xs font-medium transition-opacity hover:opacity-75"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  从第 01 章开始
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Borderless Rounded Minimalist Table of Contents */}
      <main className="w-full px-5 pb-24 md:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-14">
          {BOOK_PARTS.map((part) => (
            <section key={part.part} id={`part-${part.part}`} className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold tracking-tight md:text-[22px]">
                    {part.title}
                  </h2>
                  <p
                    className="max-w-3xl text-[13.5px] leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {part.description}
                  </p>
                </div>

                <span
                  className="font-mono-num text-xs font-medium"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {part.rangeLabel} · 共 {part.pillars.length} 章
                </span>
              </div>

              <ol className="space-y-1.5">
                {part.pillars.map((pillar) => (
                  <ChapterRow
                    key={pillar.id}
                    pillar={pillar}
                    isLastVisited={lastVisitedSlug === pillar.slug}
                  />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
