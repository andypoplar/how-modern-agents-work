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

// Matches ==highlighted phrase== without colliding with JS === or == operators
const MARK_HIGHLIGHT_RE = /(?<!=)==(?!=)([^\n]+?)(?<!=)==(?!=)/g;

interface TextSpan {
  key: string;
  text: string;
  termId: string | null;
}

interface TextChunk {
  key: string;
  highlighted: boolean;
  spans: TextSpan[];
}

function splitGlossarySpans(
  chunkText: string,
  chunkKey: string,
  seen: Set<string>,
  firstOccurrenceOnly: boolean,
): TextSpan[] {
  const parts = chunkText.split(GLOSSARY_MATCH_REGEX);
  return parts.map((part, idx) => {
    const termId = resolveGlossaryId(part);
    if (!termId) {
      return { key: `${chunkKey}-${idx}`, text: part, termId: null };
    }
    if (firstOccurrenceOnly && seen.has(termId)) {
      return { key: `${chunkKey}-${idx}`, text: part, termId: null };
    }
    seen.add(termId);
    return { key: `${chunkKey}-${idx}`, text: part, termId };
  });
}

export function GlossaryText({ text, firstOccurrenceOnly = true }: GlossaryTextProps) {
  const { openTerm } = useGlossary();

  const chunks = useMemo<TextChunk[]>(() => {
    const seen = new Set<string>();
    const result: TextChunk[] = [];
    let lastIndex = 0;
    let chunkIndex = 0;

    for (const match of text.matchAll(MARK_HIGHLIGHT_RE)) {
      const idx = match.index ?? 0;
      if (idx > lastIndex) {
        const plain = text.slice(lastIndex, idx);
        const key = `p-${chunkIndex++}`;
        result.push({
          key,
          highlighted: false,
          spans: splitGlossarySpans(plain, key, seen, firstOccurrenceOnly),
        });
      }
      const inner = match[1] ?? '';
      if (inner.length > 0) {
        const key = `m-${chunkIndex++}`;
        result.push({
          key,
          highlighted: true,
          spans: splitGlossarySpans(inner, key, seen, firstOccurrenceOnly),
        });
      }
      lastIndex = idx + match[0].length;
    }

    if (lastIndex < text.length) {
      const tail = text.slice(lastIndex);
      const key = `p-${chunkIndex++}`;
      result.push({
        key,
        highlighted: false,
        spans: splitGlossarySpans(tail, key, seen, firstOccurrenceOnly),
      });
    }

    return result;
  }, [text, firstOccurrenceOnly]);

  const renderSpans = (spans: TextSpan[]) =>
    spans.map((seg) => {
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
          className="inline cursor-pointer bg-transparent p-0 text-left text-inherit no-underline decoration-wavy decoration-[1.25px] underline-offset-[4px] hover:underline focus-visible:underline"
          style={{
            textDecorationColor: accent,
          }}
        >
          {seg.text}
        </button>
      );
    });

  return (
    <>
      {chunks.map((chunk) =>
        chunk.highlighted ? (
          <mark
            key={chunk.key}
            className="rounded-[5px] px-1 py-[1px] font-medium box-decoration-clone"
            style={{
              backgroundColor: 'var(--color-mark-bg)',
              color: 'var(--color-mark-text)',
            }}
          >
            {renderSpans(chunk.spans)}
          </mark>
        ) : (
          <Fragment key={chunk.key}>{renderSpans(chunk.spans)}</Fragment>
        ),
      )}
    </>
  );
}
