import { Fragment, useMemo } from 'react';
import { useGlossary } from '@/context/GlossaryContext';
import {
  GLOSSARY_BY_ID,
  GLOSSARY_MATCH_REGEX,
  resolveGlossaryId,
  type GlossaryCategory,
} from '@/data/glossary';

interface GlossaryTextProps {
  text: string;
  /** Highlight each glossary term at most once per text block to keep reading clean. */
  firstOccurrenceOnly?: boolean;
}

const HOVER_COLOR: Record<GlossaryCategory, string> = {
  'claude-code': 'var(--color-brand-claude)',
  'deepseek-harness': 'var(--color-brand-deepseek)',
  general: 'var(--color-text-primary)',
};

export function GlossaryText({ text, firstOccurrenceOnly = true }: GlossaryTextProps) {
  const { openTerm } = useGlossary();

  const segments = useMemo(() => {
    const parts = text.split(GLOSSARY_MATCH_REGEX);
    const seen = new Set<string>();
    return parts.map((part, idx) => {
      const termId = resolveGlossaryId(part);
      if (!termId) {
        return { key: idx, text: part, termId: null as string | null };
      }
      if (firstOccurrenceOnly && seen.has(termId)) {
        return { key: idx, text: part, termId: null as string | null };
      }
      seen.add(termId);
      return { key: idx, text: part, termId };
    });
  }, [text, firstOccurrenceOnly]);

  return (
    <>
      {segments.map((seg) => {
        if (!seg.termId) {
          return <Fragment key={seg.key}>{seg.text}</Fragment>;
        }
        const entry = GLOSSARY_BY_ID[seg.termId];
        const accent = entry ? HOVER_COLOR[entry.category] : 'var(--color-text-primary)';
        return (
          <button
            key={seg.key}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openTerm(seg.termId!);
            }}
            title={entry ? `点击查看「${entry.term}」解释` : '点击查看名词解释'}
            className="inline cursor-pointer bg-transparent p-0 text-left text-inherit underline decoration-wavy decoration-[1.25px] underline-offset-[4px] transition-opacity hover:opacity-75"
            style={{
              textDecorationColor: accent,
              color: 'var(--color-text-primary)',
            }}
          >
            {seg.text}
          </button>
        );
      })}
    </>
  );
}
