import type { ReactNode } from 'react';
import { GlossaryText } from '@/components/glossary/GlossaryText';

export type VolumeTwoTone = 'claude' | 'deepseek' | 'neutral' | 'accent';

export interface VolumeTwoPoint {
  label: string;
  text: string;
  tone?: VolumeTwoTone;
  /** Optional inline exhibit (e.g. concise MarkdownCodeBlock) rendered directly beneath this point */
  example?: ReactNode;
}

export interface VolumeTwoInsight {
  tag: string;
  tone?: VolumeTwoTone;
  heading: string;
  summary?: string;
  points?: VolumeTwoPoint[];
}

const TAG_STYLE: Record<VolumeTwoTone, { color: string; bg: string }> = {
  claude: {
    color: 'var(--color-brand-claude)',
    bg: 'var(--color-brand-claude-soft)',
  },
  deepseek: {
    color: 'var(--color-brand-deepseek)',
    bg: 'var(--color-brand-deepseek-soft)',
  },
  accent: {
    color: 'var(--color-accent)',
    bg: 'var(--color-accent-soft)',
  },
  neutral: {
    color: 'var(--color-text-secondary)',
    bg: 'var(--color-bg-subtle)',
  },
};

const DOT_COLOR: Record<VolumeTwoTone, string> = {
  claude: 'var(--color-brand-claude)',
  deepseek: 'var(--color-brand-deepseek)',
  accent: 'var(--color-accent)',
  neutral: 'var(--color-text-muted)',
};

function resolvePointBrandTone(point: VolumeTwoPoint): 'claude' | 'deepseek' | null {
  if (point.tone === 'claude' || point.tone === 'deepseek') return point.tone;
  if (point.label === 'Claude Code' || point.label.startsWith('Claude Code ')) return 'claude';
  if (point.label === 'DeepSeek Harness' || point.label.startsWith('DeepSeek Harness ')) {
    return 'deepseek';
  }
  return null;
}

export interface VolumeTwoConcept {
  term: string;
  desc: string;
}

interface VolumeTwoSectionProps {
  id: string;
  numberLabel: string;
  shortLabel: string;
  title: string;
  lead: string;
  concepts?: VolumeTwoConcept[];
  controls?: ReactNode;
  figure: ReactNode;
  insights: VolumeTwoInsight[];
  footer?: ReactNode;
  isFirst?: boolean;
}

export function VolumeTwoSection({
  id,
  numberLabel,
  shortLabel,
  title,
  lead,
  concepts,
  controls,
  figure,
  insights,
  footer,
  isFirst = false,
}: VolumeTwoSectionProps) {
  return (
    <section
      id={id}
      data-book-section={`${numberLabel} ${shortLabel}`}
      className={`scroll-mt-24 space-y-6 ${isFirst ? '' : 'pt-12'}`}
      style={isFirst ? undefined : { borderTop: '1px solid var(--color-border-subtle)' }}
    >
      {/* Compact Section Header */}
      <div className="w-full space-y-2">
        <h2
          className="text-xl font-bold leading-snug tracking-tight md:text-2xl"
          style={{ color: 'var(--color-text-primary)' }}
        >
          <span
            className="font-mono-num mr-2.5 text-lg font-bold md:text-xl"
            style={{ color: 'var(--color-accent)' }}
          >
            {numberLabel}
          </span>
          {shortLabel}
        </h2>
        <p
          className="text-[15.5px] font-semibold leading-snug"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {title}
        </p>
        <p
          className="text-[14.5px] leading-[1.8]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <GlossaryText text={lead} />
        </p>

        {/* Optional Clean Concept Primer Before Figure */}
        {concepts && concepts.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-x-8 gap-y-4 pt-2 ${concepts.length > 1 ? 'sm:grid-cols-2' : ''}`}
          >
            {concepts.map((c) => (
              <div
                key={c.term}
                className="space-y-1 pl-3.5"
                style={{ borderLeft: '2px solid var(--color-border-strong)' }}
              >
                <div
                  className="text-[14px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {c.term}
                </div>
                <p
                  className="text-[13.8px] leading-[1.75]"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <GlossaryText text={c.desc} />
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full-Width Compact Illustrated Plate */}
      <div className="surface-outer flex flex-col gap-4 p-3 sm:p-5">
        {controls && (
          <div
            className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {controls}
          </div>
        )}
        <div className="book-figure-canvas w-full">{figure}</div>
      </div>

      {/* Scannable Editorial Breakdown: Bold Lead-in Bullet Points (+ Optional Inline Examples) */}
      {insights.length > 0 && (
        <div className="w-full space-y-8 pt-1">
          {insights.map((item) => {
            const tone = item.tone ?? 'neutral';
            return (
              <div key={`${item.tag}-${item.heading}`} className="space-y-3">
                <h3
                  className="flex flex-wrap items-center gap-2.5 text-base font-bold leading-snug md:text-[17px]"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <span
                    className="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-bold leading-snug"
                    style={{
                      color: TAG_STYLE[tone].color,
                      backgroundColor: TAG_STYLE[tone].bg,
                    }}
                  >
                    {item.tag}
                  </span>
                  <span>{item.heading}</span>
                </h3>

                {item.summary && (
                  <p
                    className="text-[14.5px] leading-[1.82]"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={item.summary} />
                  </p>
                )}

                {item.points && item.points.length > 0 && (
                  <ul className="space-y-3.5 pt-0.5">
                    {item.points.map((pt) => {
                      const brandTone = resolvePointBrandTone(pt);
                      const dotTone = brandTone ?? pt.tone ?? tone;
                      return (
                        <li
                          key={pt.label}
                          className="flex items-start gap-2.5 text-[14.5px] leading-[1.8]"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[0.68em] h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: DOT_COLOR[dotTone] }}
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div>
                              {brandTone ? (
                                <strong
                                  className="mr-2 inline-flex items-center rounded-md px-2 py-0.5 text-[12.5px] font-bold leading-snug align-baseline"
                                  style={{
                                    color: TAG_STYLE[brandTone].color,
                                    backgroundColor: TAG_STYLE[brandTone].bg,
                                  }}
                                >
                                  {pt.label}
                                </strong>
                              ) : (
                                <strong
                                  className="font-semibold"
                                  style={{ color: 'var(--color-text-primary)' }}
                                >
                                  {pt.label}：
                                </strong>
                              )}
                              <GlossaryText text={pt.text} />
                            </div>
                            {pt.example && <div className="min-w-0 pt-0.5">{pt.example}</div>}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {footer && <div className="pt-1">{footer}</div>}
    </section>
  );
}
