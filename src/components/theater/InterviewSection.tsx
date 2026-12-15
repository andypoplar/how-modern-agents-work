import { ChevronDown, MessageSquareQuote, Scale, Sparkles } from 'lucide-react';
import type { InterviewBrief, PillarMeta, QAPoint, SemanticTone } from '@/types/theater';
import { GlossaryText } from '@/components/glossary/GlossaryText';

const TONE_STYLE: Record<SemanticTone, { color: string; soft: string }> = {
  neutral: { color: 'var(--color-text-primary)', soft: 'var(--color-bg-surface)' },
  claude: { color: 'var(--color-brand-claude)', soft: 'var(--color-brand-claude-soft)' },
  deepseek: { color: 'var(--color-brand-deepseek)', soft: 'var(--color-brand-deepseek-soft)' },
  signal: { color: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
  accent: { color: 'var(--color-accent)', soft: 'var(--color-accent-soft)' },
  success: { color: 'var(--color-success)', soft: 'var(--color-success-soft)' },
  warning: { color: 'var(--color-warning)', soft: 'var(--color-warning-soft)' },
};

interface InterviewSectionProps {
  meta: PillarMeta;
  brief: InterviewBrief;
}

interface FrameworkColumnProps {
  label: string;
  brandColor: string;
  brandSoft: string;
  points: QAPoint[];
}

function FrameworkColumn({ label, brandColor, brandSoft, points }: FrameworkColumnProps) {
  return (
    <div
      className="flex min-w-0 flex-col rounded-xl p-4"
      style={{ backgroundColor: 'var(--color-bg-nested)' }}
    >
      <div className="mb-3 flex items-center gap-2">
        <span
          className="font-mono-num inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: brandSoft,
            color: brandColor,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: brandColor }} />
          {label}
        </span>
      </div>

      <ul className="space-y-3">
        {points.map((pt, idx) => (
          <li
            key={idx}
            className="min-w-0 rounded-xl p-3 text-xs leading-relaxed md:text-[13px]"
            style={{ backgroundColor: 'var(--color-bg-surface)' }}
          >
            <div className="flex items-baseline gap-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              <span className="font-mono-num shrink-0 text-[11px] font-bold" style={{ color: brandColor }}>
                0{idx + 1}
              </span>
              <span className="min-w-0 break-words">
                <GlossaryText text={pt.title} />
              </span>
            </div>

            {pt.detail && (
              <p
                className="mt-1.5 pl-6 break-words text-xs leading-relaxed md:text-[12.5px]"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <GlossaryText text={pt.detail} />
              </p>
            )}

            {pt.bullets && pt.bullets.length > 0 && (
              <div className="mt-2 space-y-1.5 pl-6">
                {pt.bullets.map((b, bIdx) => (
                  <div key={bIdx} className="flex items-start gap-2 text-[12px] leading-snug">
                    <span
                      className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: brandSoft,
                        color: brandColor,
                      }}
                    >
                      {b.label}
                    </span>
                    <span className="min-w-0 break-words" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={b.text} />
                    </span>
                  </div>
                ))}
              </div>
            )}

            {pt.example && (
              <div
                className="mt-2 ml-6 rounded-lg px-2.5 py-1.5 text-[11.5px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <GlossaryText text={pt.example} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InterviewSection({ meta, brief }: InterviewSectionProps) {
  return (
    <section
      id="sec-interview"
      data-book-section="面试问答与权衡"
      aria-label={`${meta.title} 面试问答`}
      className="mt-10 scroll-mt-24 pt-2"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold tracking-tight md:text-2xl">面试问答</h2>
        <span className="font-mono-num text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {meta.code} · {meta.title}
        </span>
      </div>

      <div className="space-y-6">
        {/* 30s Elevator Pitch (Outer Pure Solid Card, Zero Border) */}
        <div className="surface-outer p-6">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <Sparkles size={14} style={{ color: 'var(--color-signal)' }} />
            <span style={{ color: 'var(--color-text-secondary)' }}>30 秒白板口述提纲</span>
          </div>
          {brief.elevatorPoints && brief.elevatorPoints.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {brief.elevatorPoints.map((pt, idx) => {
                const tone = pt.tone ?? 'neutral';
                const { color: badgeColor, soft: badgeBg } = TONE_STYLE[tone];
                const spanClass = tone === 'neutral' ? 'md:col-span-2' : '';
                return (
                  <div
                    key={idx}
                    className={`rounded-xl p-3.5 ${spanClass}`}
                    style={{ backgroundColor: 'var(--color-bg-nested)' }}
                  >
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{ backgroundColor: badgeBg, color: badgeColor }}
                    >
                      {pt.label}
                    </span>
                    <p
                      className="mt-2 text-[13px] leading-relaxed"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      <GlossaryText text={pt.text} />
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
              <GlossaryText text={brief.elevatorPitch} />
            </p>
          )}
        </div>

        {/* Collapsible Q&A (Inner Pure Solid Strips, Zero Borders) */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <MessageSquareQuote size={14} style={{ color: 'var(--color-warning)' }} />
            <span style={{ color: 'var(--color-text-secondary)' }}>高频深挖追问</span>
          </div>
          <div className="space-y-2.5">
            {brief.tradeoffs.map((item, idx) => {
              const hasGenericColumns = item.columns && item.columns.length > 0;
              const hasColumns =
                hasGenericColumns ||
                (item.claudeCode && item.claudeCode.length > 0) ||
                (item.deepseekHarness && item.deepseekHarness.length > 0);

              return (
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

                  <div className="space-y-3 px-3 pb-3">
                    {item.summary && (
                      <div
                        className="flex flex-wrap items-baseline gap-2 break-words rounded-xl px-4 py-3 text-xs leading-relaxed md:text-[13px]"
                        style={{
                          backgroundColor: 'var(--color-bg-nested)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                          style={{
                            backgroundColor: 'var(--color-bg-surface)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          答题抓手
                        </span>
                        <span className="min-w-0 flex-1">
                          <GlossaryText text={item.summary} />
                        </span>
                      </div>
                    )}

                    {hasGenericColumns ? (
                      <div
                        className={`grid grid-cols-1 gap-3 ${
                          item.columns!.length > 1 ? 'md:grid-cols-2' : ''
                        }`}
                      >
                        {item.columns!.map((col, colIdx) => {
                          const style = TONE_STYLE[col.tone ?? 'signal'];
                          return (
                            <FrameworkColumn
                              key={colIdx}
                              label={col.label}
                              brandColor={style.color}
                              brandSoft={style.soft}
                              points={col.points}
                            />
                          );
                        })}
                      </div>
                    ) : hasColumns ? (
                      <div
                        className={`grid grid-cols-1 gap-3 ${
                          item.claudeCode?.length && item.deepseekHarness?.length
                            ? 'md:grid-cols-2'
                            : ''
                        }`}
                      >
                        {item.claudeCode && item.claudeCode.length > 0 && (
                          <FrameworkColumn
                            label="Claude Code"
                            brandColor="var(--color-brand-claude)"
                            brandSoft="var(--color-brand-claude-soft)"
                            points={item.claudeCode}
                          />
                        )}
                        {item.deepseekHarness && item.deepseekHarness.length > 0 && (
                          <FrameworkColumn
                            label="DeepSeek Harness"
                            brandColor="var(--color-brand-deepseek)"
                            brandSoft="var(--color-brand-deepseek-soft)"
                            points={item.deepseekHarness}
                          />
                        )}
                      </div>
                    ) : (
                      item.answer && (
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
                      )
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </div>

        {/* Comparison Table (Outer Pure Solid Card, Zero Outer Border) */}
        {brief.comparison && brief.comparison.length > 0 && (
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <Scale size={14} style={{ color: 'var(--color-success)' }} />
              <span style={{ color: 'var(--color-text-secondary)' }}>
                {brief.comparisonTitle ?? '源码级实现对照'}
              </span>
            </div>
            <div className="surface-outer overflow-x-auto p-2">
              <table className="w-full border-collapse text-left text-xs md:text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3 font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      {brief.comparisonHeaders?.[0] ?? '维度'}
                    </th>
                    <th
                      className="px-4 py-3 font-semibold"
                      style={{
                        color: brief.comparisonHeaders
                          ? 'var(--color-accent)'
                          : 'var(--color-brand-claude)',
                      }}
                    >
                      {brief.comparisonHeaders?.[1] ?? 'Claude Code'}
                    </th>
                    <th
                      className="px-4 py-3 font-semibold"
                      style={{
                        color: brief.comparisonHeaders
                          ? 'var(--color-signal)'
                          : 'var(--color-brand-deepseek)',
                      }}
                    >
                      {brief.comparisonHeaders?.[2] ?? 'DeepSeek Harness'}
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
