import { ChevronDown, Code2 } from 'lucide-react';
import { GlossaryText } from '@/components/glossary/GlossaryText';

export interface SourceDetailItem {
  heading: string;
  detail: string;
}

interface SourceDetailsFoldProps {
  title?: string;
  accentColor: string;
  items?: SourceDetailItem[];
  file?: string;
  codeSnippet?: string;
  /** Surface variant: 'surface' when placed directly on L0 canvas, 'nested' when inside an L1 card */
  surface?: 'surface' | 'nested';
}

export function SourceDetailsFold({
  title = '展开源码细节与实现依据',
  accentColor,
  items,
  file,
  codeSnippet,
  surface = 'surface',
}: SourceDetailsFoldProps) {
  const outerBg = surface === 'surface' ? 'var(--color-bg-surface)' : 'var(--color-bg-nested)';
  const innerBg = surface === 'surface' ? 'var(--color-bg-nested)' : 'var(--color-bg-surface)';

  return (
    <details
      className="group overflow-hidden"
      style={{
        backgroundColor: outerBg,
        borderRadius: 'var(--radius-card-inner)',
      }}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold select-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
          <Code2 size={14} style={{ color: accentColor }} />
          <span>{title}</span>
        </span>
        <ChevronDown
          size={15}
          className="shrink-0 transition-transform duration-200 group-open:rotate-180"
          style={{ color: 'var(--color-text-muted)' }}
        />
      </summary>

      <div className="space-y-2.5 px-3.5 pb-3.5 pt-1">
        {items && items.length > 0 && (
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li
                key={item.heading}
                className="rounded-xl px-3 py-2.5 text-[12px] leading-relaxed"
                style={{ backgroundColor: innerBg }}
              >
                <div className="flex items-baseline gap-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  <span className="font-mono-num shrink-0 text-[11px] font-bold" style={{ color: accentColor }}>
                    0{idx + 1}
                  </span>
                  <span>{item.heading}</span>
                </div>
                <p className="mt-1 pl-6 text-[11.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={item.detail} />
                </p>
              </li>
            ))}
          </ul>
        )}

        {(file || codeSnippet) && (
          <div className="rounded-xl px-3 py-2.5" style={{ backgroundColor: innerBg }}>
            {file && (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                  源码位置
                </div>
                <div className="mt-0.5 break-all font-mono text-[11px]" style={{ color: accentColor }}>
                  {file}
                </div>
              </>
            )}
            {codeSnippet && (
              <code
                className="mt-1.5 block whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {codeSnippet}
              </code>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
