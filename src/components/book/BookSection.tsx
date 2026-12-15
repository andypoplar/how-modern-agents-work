import type { ReactNode } from 'react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

export interface BookInsight {
  tag: string;
  heading: string;
  body: string;
}

interface BookSectionProps {
  id: string;
  numberLabel: string;
  shortLabel?: string;
  title: string;
  lead: string;
  controls: ReactNode;
  figure: ReactNode;
  insights: BookInsight[];
  detailsTitle?: string;
  details?: SourceDetailItem[];
  formula?: string;
  extraFooter?: ReactNode;
  isFirst?: boolean;
}

export function BookSection({
  id,
  numberLabel,
  shortLabel,
  title,
  lead,
  controls,
  figure,
  insights,
  detailsTitle = '展开核心机制与补充说明',
  details,
  formula,
  extraFooter,
  isFirst = false,
}: BookSectionProps) {
  return (
    <section
      id={id}
      data-book-section={`${numberLabel} ${shortLabel ?? title}`}
      className={`scroll-mt-24 space-y-6 ${isFirst ? '' : 'pt-12'}`}
      style={isFirst ? undefined : { borderTop: '1px solid var(--color-border-subtle)' }}
    >
      {/* Section Heading + Editorial Lead Prose */}
      <div className="max-w-3xl space-y-2.5">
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
          {title}
        </h2>
        <p
          className="text-[15px] leading-[1.85]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <GlossaryText text={lead} />
        </p>
      </div>

      {/* Full-Width Unclamped Interactive Figure Plate */}
      <div className="surface-outer flex flex-col gap-4 p-3 sm:p-5">
        <div
          className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5"
          style={{ backgroundColor: 'var(--color-bg-nested)' }}
        >
          {controls}
        </div>

        <div className="book-figure-canvas w-full">{figure}</div>
      </div>

      {/* Pure Book Prose Paragraphs (No Grey Cards) */}
      {insights.length > 0 && (
        <div className="max-w-3xl space-y-6 pt-1">
          {insights.map((item) => (
            <div key={item.tag} className="space-y-1.5">
              <h3
                className="flex flex-wrap items-baseline gap-2 text-base font-bold leading-snug md:text-[17px]"
                style={{ color: 'var(--color-text-primary)' }}
              >
                <span style={{ color: 'var(--color-accent)' }}>{item.tag}</span>
                <span className="font-normal" style={{ color: 'var(--color-text-muted)' }}>
                  ·
                </span>
                <span>{item.heading}</span>
              </h3>
              <p
                className="text-[15px] leading-[1.85]"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <GlossaryText text={item.body} />
              </p>
            </div>
          ))}
        </div>
      )}

      {extraFooter}

      {/* Optional Deep-Dive Details Fold */}
      {details && details.length > 0 && (
        <SourceDetailsFold
          title={detailsTitle}
          accentColor="var(--color-accent)"
          items={details}
          codeSnippet={formula}
        />
      )}
    </section>
  );
}
