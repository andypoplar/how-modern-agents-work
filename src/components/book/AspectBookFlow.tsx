import type { ReactNode } from 'react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

export interface AspectBookItem {
  id: string;
  code: string;
  shortLabel?: string;
  title: string;
  lead: string;
  figure: ReactNode;
  insights?: { tag: string; heading: string; body: string }[];
  metaCells?: { label: string; value: string }[];
  keyPoints?: { heading: string; body: string }[];
  example?: { title: string; payload: string };
  sourceDetails?: SourceDetailItem[];
  file?: string;
  codeSnippet?: string;
}

interface AspectBookFlowProps {
  items: AspectBookItem[];
  accentColor: string;
  accentSoft: string;
}

export function AspectBookFlow({
  items,
  accentColor,
}: AspectBookFlowProps) {
  return (
    <div className="w-full space-y-14">
      {items.map((item, idx) => {
        const headingText = item.shortLabel ?? item.title;
        const subheadingText = item.shortLabel && item.title !== item.shortLabel ? item.title : null;
        return (
        <section
          key={item.id}
          id={`sec-${item.id}`}
          data-book-section={`${item.code} ${headingText}`}
          className={`scroll-mt-24 space-y-6 ${idx === 0 ? '' : 'pt-12'}`}
          style={idx === 0 ? undefined : { borderTop: '1px solid var(--color-border-subtle)' }}
        >
          {/* Section Heading (100% aligned with left sidebar TOC) + Editorial Lead Prose */}
          <div className="w-full space-y-2">
            <h2
              className="text-xl font-bold leading-snug tracking-tight md:text-2xl"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <span
                className="font-mono-num mr-2.5 text-lg font-bold md:text-xl"
                style={{ color: accentColor }}
              >
                {item.code}
              </span>
              <GlossaryText text={headingText} />
            </h2>
            {subheadingText && (
              <p
                className="text-[15.5px] font-semibold leading-snug"
                style={{ color: 'var(--color-text-primary)' }}
              >
                <GlossaryText text={subheadingText} />
              </p>
            )}
            <p
              className="text-[15px] leading-[1.85]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <GlossaryText text={item.lead} />
            </p>
          </div>

          {/* Full-Width Unclamped Illustrated Plate */}
          <div className="surface-outer p-3 sm:p-5">
            <div className="book-figure-canvas w-full">{item.figure}</div>
          </div>

          {/* Quiet Typographic Meta Strip (No Grey Boxes) */}
          {item.metaCells && item.metaCells.length > 0 && (
            <dl
              className="grid w-full grid-cols-1 gap-x-8 gap-y-3 py-3 sm:grid-cols-3"
              style={{
                borderTop: '1px solid var(--color-border-subtle)',
                borderBottom: '1px solid var(--color-border-subtle)',
              }}
            >
              {item.metaCells.map((cell) => (
                <div key={cell.label}>
                  <dt
                    className="text-[11px] font-medium"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {cell.label}
                  </dt>
                  <dd
                    className="mt-0.5 text-[13px] font-semibold leading-snug"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {cell.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Pure Book Prose Paragraphs: Insights */}
          {item.insights && item.insights.length > 0 && (
            <div className="w-full space-y-6">
              {item.insights.map((ins) => (
                <div key={ins.tag} className="space-y-1.5">
                  <h3
                    className="flex flex-wrap items-baseline gap-2 text-base font-bold leading-snug md:text-[17px]"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <span style={{ color: accentColor }}>{ins.tag}</span>
                    <span className="font-normal" style={{ color: 'var(--color-text-muted)' }}>
                      ·
                    </span>
                    <span>{ins.heading}</span>
                  </h3>
                  <p
                    className="text-[15px] leading-[1.85]"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={ins.body} />
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Pure Book Prose Paragraphs: Key Mechanisms */}
          {item.keyPoints && item.keyPoints.length > 0 && (
            <div className="w-full space-y-6">
              {item.keyPoints.map((pt, i) => (
                <div key={pt.heading} className="space-y-1.5">
                  <h3
                    className="flex items-baseline gap-2.5 text-base font-bold leading-snug md:text-[17px]"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <span
                      className="font-mono-num shrink-0 text-sm font-bold"
                      style={{ color: accentColor }}
                    >
                      0{i + 1}
                    </span>
                    <span>
                      <GlossaryText text={pt.heading} />
                    </span>
                  </h3>
                  <p
                    className="pl-7 text-[15px] leading-[1.85]"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={pt.body} />
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Concrete Example (Clean Left-Rule Callout, No Heavy Outer Card) */}
          {item.example && (
            <div
              className="w-full space-y-2.5 pl-4"
              style={{ borderLeft: `2px solid ${accentColor}` }}
            >
              <div
                className="text-[15px] font-bold"
                style={{ color: 'var(--color-text-primary)' }}
              >
                <span className="mr-2" style={{ color: accentColor }}>
                  示例
                </span>
                {item.example.title}
              </div>
              <pre
                className="font-mono-num overflow-x-auto whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {item.example.payload}
              </pre>
            </div>
          )}

          {/* Progressive Disclosure: Source Implementation & Code */}
          {(item.sourceDetails?.length || item.file || item.codeSnippet) && (
            <div className="w-full">
              <SourceDetailsFold
                title="展开源码实现与出处"
                accentColor={accentColor}
                items={item.sourceDetails}
                file={item.file}
                codeSnippet={item.codeSnippet}
              />
            </div>
          )}
        </section>
        );
      })}
    </div>
  );
}
