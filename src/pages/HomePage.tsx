import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Moon, Sun } from 'lucide-react';
import { PILLARS, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';

export function HomePage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      className="min-h-dvh"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Pure Solid Top Bar (Zero Blur, Zero Borders) */}
      <header
        className="sticky top-0 z-10 w-full px-4 py-4 md:px-6"
        style={{ backgroundColor: 'var(--color-bg-canvas)' }}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--color-bg-surface)' }}
            >
              <Layers size={16} />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">How Modern Agents Work</div>
              <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                Interactive Architecture Guide
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 sm:flex">
              {(['claude-code', 'deepseek-harness'] as const).map((sys) => {
                const info = SYSTEM_LABELS[sys];
                return (
                  <span
                    key={sys}
                    className="rounded-full px-3 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: info.softVar, color: info.colorVar }}
                  >
                    {info.name}
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换主题"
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

      {/* Hero Section */}
      <section className="w-full px-4 pb-9 pt-7 md:px-6 md:pt-11">
        <div className="mx-auto w-full max-w-6xl">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight md:text-[44px] md:leading-[1.18]">
            看懂现代 Agent 怎么工作：
            <br className="hidden sm:inline" />
            交互式架构图解与源码对照
          </h1>

          <p
            className="mt-3.5 max-w-2xl text-sm leading-relaxed md:text-[15px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            拆解 <strong style={{ color: 'var(--color-text-primary)' }}>Claude Code</strong> 与{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>DeepSeek Harness</strong>{' '}
            真实源码，按 8 个核心子系统，先讲清核心原理，再按需展开实现细节与面试对照。
          </p>
        </div>
      </section>

      {/* 00 + 07 Pillars Grid (Pure Solid Cards, 28px Outer Radius, Zero Borders) */}
      <main className="w-full px-4 pb-20 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-2">
          {PILLARS.map((pillar) => (
            <Link
              key={pillar.id}
              to={`/pillar/${pillar.slug}`}
              className="surface-card-link group flex flex-col justify-between p-6 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--color-bg-nested)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {pillar.code}
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                      {pillar.subtitle}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                </div>

                <h2 className="mt-3 text-lg font-bold tracking-tight">{pillar.title}</h2>
                <p
                  className="mt-1.5 text-[13px] leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {pillar.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {pillar.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
