import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Moon, Play, Sun } from 'lucide-react';
import { PILLARS, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';

const STATUS_BADGE = {
  live: { label: '可交互', bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
  'in-progress': { label: '打磨中', bg: 'var(--color-warning-soft)', color: 'var(--color-warning)' },
  planned: { label: '蓝图就绪', bg: 'var(--color-bg-subtle)', color: 'var(--color-text-muted)' },
} as const;

export function HomePage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      className="min-h-dvh"
      style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Top Bar */}
      <header
        className="sticky top-0 z-10 backdrop-blur-sm"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-bg-canvas) 88%, transparent)',
          borderBottom: '1px solid var(--color-border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 md:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
              }}
            >
              <Layers size={16} />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">How Modern Agents Work</div>
              <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                Modern Agent Runtime Theater
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 sm:flex">
              {(['claude-code', 'deepseek-harness', 'langgraph'] as const).map((sys) => {
                const info = SYSTEM_LABELS[sys];
                return (
                  <span
                    key={sys}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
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
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 md:px-6 md:pt-16">
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <Play size={11} style={{ color: 'var(--color-signal)' }} />
          <span>00 架构基座 + 01~07 现代 Agent 七大核心柱子</span>
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight md:text-5xl md:leading-[1.15]">
          告别静态图文，用分镜演进剧场看懂现代 Agent 的真实运行过程
        </h1>

        <p
          className="mt-4 max-w-2xl text-sm leading-relaxed md:text-base"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          基于 <strong>Claude Code</strong>、<strong>DeepSeek Harness</strong> 与{' '}
          <strong>LangGraph</strong> 真实源码拆解。每一根柱子都采用专属可视化机械装置，按
          「朴素起点 → 撞墙现场 → 架构生长 → 自由拨弄」四拍演进，并内置面试速答与三方选型对照。
        </p>
      </section>

      {/* 00 + 07 Pillars Grid */}
      <main className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PILLARS.map((pillar) => {
            const badge = STATUS_BADGE[pillar.status];
            return (
              <Link
                key={pillar.id}
                to={`/pillar/${pillar.slug}`}
                className="group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  border: '1px solid var(--color-border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-num rounded-md px-2 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {pillar.code}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={{ backgroundColor: badge.bg, color: badge.color }}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <ArrowUpRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: 'var(--color-text-muted)' }}
                    />
                  </div>

                  <h2 className="mt-3 text-lg font-bold tracking-tight">{pillar.title}</h2>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {pillar.question}
                  </p>

                  <div
                    className="mt-3 inline-block rounded-md px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    舞台装置：{pillar.mechanismName}
                  </div>
                </div>

                <div
                  className="mt-4 flex flex-wrap items-center gap-1.5 pt-3"
                  style={{ borderTop: '1px solid var(--color-border-subtle)' }}
                >
                  {pillar.supportedVariants
                    .filter((v) => v !== 'all')
                    .map((v) => {
                      const info = SYSTEM_LABELS[v];
                      return (
                        <span
                          key={v}
                          className="font-mono-num rounded px-2 py-0.5 text-[11px] font-medium"
                          style={{ backgroundColor: info.softVar, color: info.colorVar }}
                        >
                          {info.name}
                        </span>
                      );
                    })}
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
