import { ChevronDown, MessageSquareQuote, Scale, Sparkles } from 'lucide-react';
import type { InterviewBrief, PillarMeta } from '@/types/theater';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface InterviewSectionProps {
  meta: PillarMeta;
  brief: InterviewBrief;
}

export function InterviewSection({ meta, brief }: InterviewSectionProps) {
  return (
    <section aria-label={`${meta.title} 面试问答`} className="mt-10 pt-2">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight">面试问答</h2>
        <span className="font-mono-num text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {meta.code} · {meta.title}
        </span>
      </div>

      <div className="space-y-6">
        {/* 30s Elevator Pitch (Outer 24px Pure Solid Card, Zero Border) */}
        <div className="surface-outer p-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <Sparkles size={14} style={{ color: 'var(--color-signal)' }} />
            <span style={{ color: 'var(--color-text-secondary)' }}>30 秒白板口述提纲</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
            <GlossaryText text={brief.elevatorPitch} />
          </p>
        </div>

        {/* Collapsible Q&A (Inner 14px Pure Solid Strips, Zero Borders) */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <MessageSquareQuote size={14} style={{ color: 'var(--color-warning)' }} />
            <span style={{ color: 'var(--color-text-secondary)' }}>高频深挖追问</span>
          </div>
          <div className="space-y-2.5">
            {brief.tradeoffs.map((item, idx) => (
              <details
                key={idx}
                className="group overflow-hidden"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderRadius: 'var(--radius-card-inner)',
                }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold select-none [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 break-words">{item.question}</span>
                  <ChevronDown
                    size={16}
                    className="shrink-0 transition-transform duration-200 group-open:rotate-180"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                </summary>
                <div className="px-3 pb-3">
                  <div
                    className="break-words px-4 py-3.5 text-xs leading-relaxed md:text-sm"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      borderRadius: 'var(--radius-strip)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <GlossaryText text={item.answer} />
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Comparison Table (Outer 24px Pure Solid Card, Zero Outer Border) */}
        {brief.comparison && brief.comparison.length > 0 && (
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <Scale size={14} style={{ color: 'var(--color-success)' }} />
              <span style={{ color: 'var(--color-text-secondary)' }}>源码级实现对照</span>
            </div>
            <div className="surface-outer overflow-x-auto p-2">
              <table className="w-full border-collapse text-left text-xs md:text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3 font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      维度
                    </th>
                    <th className="px-4 py-3 font-semibold" style={{ color: 'var(--color-brand-claude)' }}>
                      Claude Code
                    </th>
                    <th className="px-4 py-3 font-semibold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      DeepSeek Harness
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {brief.comparison.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{ borderTop: '1px solid var(--color-border-subtle)' }}
                    >
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap">{row.dimension}</td>
                      <td className="break-words px-4 py-3.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={row.claudeCode} />
                      </td>
                      <td className="break-words px-4 py-3.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={row.deepseekHarness} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
