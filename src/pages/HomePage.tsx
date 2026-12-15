import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Layers, Moon, Sun } from 'lucide-react';
import { AGENT_PILLARS, LLM_PILLARS, SYSTEM_LABELS } from '@/data/pillars';
import { useTheme } from '@/context/ThemeContext';
import { prefetchTheaterBySlug } from '@/theaters/registry';
import type { PillarMeta } from '@/types/theater';

function PillarCard({ pillar, accentTone }: { pillar: PillarMeta; accentTone?: 'llm' | 'agent' }) {
  const isLlm = accentTone === 'llm';

  return (
    <Link
      to={`/pillar/${pillar.slug}`}
      onMouseEnter={() => prefetchTheaterBySlug(pillar.slug)}
      onFocus={() => prefetchTheaterBySlug(pillar.slug)}
      className="surface-card-link group flex flex-col justify-between p-6 hover:-translate-y-0.5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: isLlm ? 'var(--color-accent-soft)' : 'var(--color-bg-nested)',
                color: isLlm ? 'var(--color-accent)' : 'var(--color-text-primary)',
              }}
            >
              {pillar.code}
            </span>
            {pillar.era && (
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {pillar.era}
              </span>
            )}
            {!pillar.era && (
              <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {pillar.subtitle}
              </span>
            )}
          </div>
          <ArrowUpRight
            size={16}
            className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{ color: 'var(--color-text-muted)' }}
          />
        </div>

        <h3 className="mt-3 text-lg font-bold tracking-tight">{pillar.title}</h3>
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
  );
}

export function HomePage() {
  const { theme, toggleTheme } = useTheme();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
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
                From LLM History to Agent Runtime
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <nav aria-label="篇章快速跳转" className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollToSection('llm-foundations')}
                className="rounded-full px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-accent-soft)',
                  color: 'var(--color-accent)',
                }}
              >
                LLM 演进史
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('agent-architecture')}
                className="rounded-full px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                Agent 架构
              </button>
            </nav>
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
      <section className="w-full px-4 pb-8 pt-7 md:px-6 md:pt-11">
        <div className="mx-auto w-full max-w-6xl">
          <h1 className="max-w-4xl text-3xl font-bold tracking-tight md:text-[44px] md:leading-[1.18]">
            从大模型底层演进，到现代 Agent 工程架构：
            <br className="hidden sm:inline" />
            全链路交互式图解指南
          </h1>

          <p
            className="mt-3.5 max-w-3xl text-sm leading-relaxed md:text-[15px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            先用 4 组交互图解打通{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>
              2017–2026 大模型原理与演进史
            </strong>
            （Transformer、Scaling Laws、RLHF/DPO、MoE/MLA 与推理模型），再深入拆解{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>Claude Code</strong> 与{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>DeepSeek Harness</strong>{' '}
            真实源码的 8 大 Agent 核心子系统。
          </p>
        </div>
      </section>

      <main className="w-full px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl space-y-12">
          {/* LLM History & Underlying Principles */}
          <section id="llm-foundations" className="scroll-mt-20">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                  大模型历史与底层原理
                </h2>
                <span
                  className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-accent)',
                  }}
                >
                  2017 → 2026
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                搞懂 Attention、KV Cache、训练缩放、对齐与推理模型，才能真正看清 Agent 运行时为什么这样设计。
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {LLM_PILLARS.map((pillar) => (
                <PillarCard key={pillar.id} pillar={pillar} accentTone="llm" />
              ))}
            </div>
          </section>

          {/* Visual Causal Bridge: LLM → Modern Agent Runtime */}
          <div
            className="flex items-center gap-3 px-6 py-4"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderRadius: 'var(--radius-card-outer)',
            }}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-accent)',
              }}
            >
              <ArrowDown size={15} />
            </div>
            <div className="text-xs leading-relaxed md:text-[13px]" style={{ color: 'var(--color-text-secondary)' }}>
              <strong style={{ color: 'var(--color-text-primary)' }}>能力交接点：</strong>
              当大模型具备长上下文、强推理（o1 / R1）与原生 Tool Calling 后，瓶颈从「单次答对」转向「长程状态、缓存成本、工具编排与安全隔离」——这正是现代 Agent 工程拆解要解决的问题。
            </div>
          </div>

          {/* Modern Agent Engineering Architecture */}
          <section id="agent-architecture" className="scroll-mt-20">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                  现代 Agent 工程拆解
                </h2>
                <div className="flex items-center gap-1.5">
                  {(['claude-code', 'deepseek-harness'] as const).map((sys) => {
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
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                围绕真实源码拆解 8 大核心子系统，同屏对比单体架构与微内核插件架构的工程取舍。
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {AGENT_PILLARS.map((pillar) => (
                <PillarCard key={pillar.id} pillar={pillar} accentTone="agent" />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
