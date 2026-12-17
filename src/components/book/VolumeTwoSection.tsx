import type { ReactNode } from 'react';
import { GlossaryText } from '@/components/glossary/GlossaryText';

export interface VolumeTwoPoint {
  label: string;
  text: string;
}

export interface VolumeTwoInsight {
  tag: string;
  tone?: 'claude' | 'deepseek' | 'neutral' | 'accent';
  heading: string;
  summary?: string;
  points?: VolumeTwoPoint[];
}

const TAG_COLOR: Record<NonNullable<VolumeTwoInsight['tone']>, string> = {
  claude: 'var(--color-brand-claude)',
  deepseek: 'var(--color-brand-deepseek)',
  accent: 'var(--color-accent)',
  neutral: 'var(--color-text-primary)',
};

const DOT_COLOR: Record<NonNullable<VolumeTwoInsight['tone']>, string> = {
  claude: 'var(--color-brand-claude)',
  deepseek: 'var(--color-brand-deepseek)',
  accent: 'var(--color-accent)',
  neutral: 'var(--color-text-muted)',
};

interface VolumeTwoSectionProps {
  id: string;
  numberLabel: string;
  shortLabel: string;
  title: string;
  lead: string;
  controls?: ReactNode;
  figure: ReactNode;
  insights: VolumeTwoInsight[];
  isFirst?: boolean;
}

export function VolumeTwoSection({
  id,
  numberLabel,
  shortLabel,
  title,
  lead,
  controls,
  figure,
  insights,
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

      {/* Scannable Editorial Breakdown: Bold Lead-in Bullet Points */}
      {insights.length > 0 && (
        <div className="w-full space-y-7 pt-1">
          {insights.map((item) => {
            const tone = item.tone ?? 'neutral';
            return (
              <div key={`${item.tag}-${item.heading}`} className="space-y-2.5">
                <h3
                  className="flex flex-wrap items-baseline gap-2 text-base font-bold leading-snug md:text-[17px]"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <span style={{ color: TAG_COLOR[tone] }}>{item.tag}</span>
                  <span className="font-normal" style={{ color: 'var(--color-text-muted)' }}>
                    ·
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
                  <ul className="space-y-2 pt-0.5">
                    {item.points.map((pt) => (
                      <li
                        key={pt.label}
                        className="flex items-start gap-2.5 text-[14.5px] leading-[1.8]"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.68em] h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: DOT_COLOR[tone] }}
                        />
                        <span>
                          <strong
                            className="font-semibold"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            {pt.label}：
                          </strong>
                          <GlossaryText text={pt.text} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
