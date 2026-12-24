import { useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronRight, Code2, Copy } from 'lucide-react';

type TokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'keyword'
  | 'type'
  | 'fn'
  | 'number'
  | 'punct';

interface CodeToken {
  kind: TokenKind;
  text: string;
}

const TOKEN_COLOR: Record<TokenKind, string> = {
  plain: 'var(--color-code-text)',
  comment: 'var(--color-code-comment)',
  string: 'var(--color-code-string)',
  keyword: 'var(--color-code-keyword)',
  type: 'var(--color-code-type)',
  fn: 'var(--color-code-fn)',
  number: 'var(--color-code-number)',
  punct: 'var(--color-code-punct)',
};

const KEYWORDS = new Set([
  'export',
  'import',
  'from',
  'const',
  'let',
  'var',
  'function',
  'async',
  'await',
  'return',
  'if',
  'else',
  'for',
  'of',
  'in',
  'new',
  'throw',
  'try',
  'catch',
  'finally',
  'typeof',
  'true',
  'false',
  'null',
  'undefined',
]);

const BUILTIN_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'unknown',
  'any',
  'void',
  'never',
  'object',
  'Record',
  'Promise',
  'Tool',
  'ToolContext',
  'RequestOptions',
  'Error',
  'JSON',
]);

// Single-pass lexical matcher for TypeScript / JavaScript / JSON snippets
const TS_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*\()|\b[A-Za-z_$][A-Za-z0-9_$]*\b|[{}()[\].,:;?!=<>+\-*/&|]+)/g;

function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(TS_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ kind: 'plain', text: line.slice(lastIndex, idx) });
    }
    const text = match[0];
    let kind: TokenKind = 'plain';

    if (text.startsWith('//') || text.startsWith('/*')) {
      kind = 'comment';
    } else if (text.startsWith("'") || text.startsWith('"') || text.startsWith('`')) {
      kind = 'string';
    } else if (/^\d/.test(text)) {
      kind = 'number';
    } else if (/^[A-Za-z_$]/.test(text)) {
      const nextChar = line.slice(idx + text.length).match(/^\s*\(/);
      if (KEYWORDS.has(text)) {
        kind = 'keyword';
      } else if (BUILTIN_TYPES.has(text) || /^[A-Z][A-Za-z0-9_]*$/.test(text)) {
        kind = 'type';
      } else if (nextChar) {
        kind = 'fn';
      } else {
        kind = 'plain';
      }
    } else {
      kind = 'punct';
    }

    tokens.push({ kind, text });
    lastIndex = idx + text.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
  }

  return tokens;
}

export interface CodeVariantItem {
  id: string;
  label: string;
  tone?: 'success' | 'danger' | 'claude' | 'deepseek' | 'neutral';
  filename?: string;
  language?: string;
  caption?: string;
  code: string;
}

interface MarkdownCodeBlockProps {
  title?: string;
  badge?: string;
  badgeTone?: 'success' | 'danger' | 'claude' | 'deepseek' | 'neutral';
  language?: string;
  caption?: string;
  code?: string;
  variants?: CodeVariantItem[];
  showLineNumbers?: boolean;
  className?: string;
}

const VARIANT_TONE_COLOR: Record<NonNullable<CodeVariantItem['tone']>, string> = {
  success: 'var(--color-success)',
  danger: 'var(--color-danger)',
  claude: 'var(--color-brand-claude)',
  deepseek: 'var(--color-brand-deepseek)',
  neutral: 'var(--color-text-secondary)',
};

const BADGE_STYLE: Record<
  NonNullable<MarkdownCodeBlockProps['badgeTone']>,
  { color: string; bg: string }
> = {
  success: { color: 'var(--color-success)', bg: 'var(--color-success-soft)' },
  danger: { color: 'var(--color-danger)', bg: 'var(--color-danger-soft)' },
  claude: { color: 'var(--color-brand-claude)', bg: 'var(--color-brand-claude-soft)' },
  deepseek: { color: 'var(--color-brand-deepseek)', bg: 'var(--color-brand-deepseek-soft)' },
  neutral: { color: 'var(--color-text-secondary)', bg: 'var(--color-bg-nested)' },
};

export function MarkdownCodeBlock({
  title,
  badge,
  badgeTone = 'neutral',
  language = 'ts',
  caption,
  code = '',
  variants,
  showLineNumbers = true,
  className = '',
}: MarkdownCodeBlockProps) {
  const [activeId, setActiveId] = useState<string>(variants?.[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const activeVariant = variants?.find((v) => v.id === activeId) ?? variants?.[0];
  const displayCode = (activeVariant?.code ?? code).trim();
  const displayLang = activeVariant?.language ?? language;
  const displayTitle = activeVariant?.filename ?? title;
  const displayCaption = activeVariant?.caption ?? caption;

  const tokenizedLines = useMemo(
    () => displayCode.split('\n').map((line) => ({ raw: line, tokens: tokenizeLine(line) })),
    [displayCode],
  );

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(displayCode).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      });
    }
  };

  return (
    <div
      className={`flex min-w-0 flex-col overflow-hidden ${className}`}
      style={{
        backgroundColor: 'var(--color-code-bg)',
        borderRadius: 'var(--radius-card-inner)',
      }}
    >
      {/* Markdown Fenced Code Header */}
      <div
        className="flex flex-nowrap items-center justify-between gap-2 px-3.5 py-2"
        style={{ backgroundColor: 'var(--color-code-header)' }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          {badge && (
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold leading-none"
              style={{
                backgroundColor: BADGE_STYLE[badgeTone].bg,
                color: BADGE_STYLE[badgeTone].color,
              }}
            >
              {badge}
            </span>
          )}
          <span
            className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wide"
            style={{
              backgroundColor: 'var(--color-bg-nested)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {displayLang}
          </span>
          {displayTitle && (
            <span
              className="min-w-0 truncate font-mono text-[11.5px] font-semibold"
              title={displayTitle}
              style={{ color: 'var(--color-text-primary)' }}
            >
              {displayTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {variants && variants.length > 1 && (
            <div
              role="tablist"
              aria-label="代码示例切换"
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-bg-nested)' }}
            >
              {variants.map((v) => {
                const selected = v.id === activeVariant?.id;
                const dotColor = v.tone ? VARIANT_TONE_COLOR[v.tone] : undefined;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(v.id)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--color-tab-active-bg)'
                        : 'transparent',
                      color: selected
                        ? 'var(--color-tab-active-text)'
                        : 'var(--color-text-secondary)',
                    }}
                  >
                    {dotColor && !selected && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                    )}
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-nested)',
              color: copied
                ? 'var(--color-success)'
                : 'var(--color-text-secondary)',
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? '已复制' : '复制'}</span>
          </button>
        </div>
      </div>

      {/* Optional One-Line Caption */}
      {displayCaption && (
        <div
          className="px-3.5 py-2 text-[12px] leading-relaxed"
          style={{
            color: 'var(--color-text-secondary)',
            borderBottom: '1px solid var(--color-border-subtle)',
          }}
        >
          {displayCaption}
        </div>
      )}

      {/* Highlighted Code Body */}
      <pre className="clean-scrollbar m-0 flex-1 overflow-x-auto py-3 font-mono text-[12px] leading-[1.7]">
        <code className="block min-w-max">
          {tokenizedLines.map((lineObj, lineIndex) => {
            const isDangerHint = lineObj.raw.includes('// ❌');
            const isSuccessHint = lineObj.raw.includes('// ✅');
            const lineBg = isDangerHint
              ? 'var(--color-danger-soft)'
              : isSuccessHint
                ? 'var(--color-success-soft)'
                : undefined;

            return (
              <div
                key={lineIndex}
                className="flex px-3.5"
                style={lineBg ? { backgroundColor: lineBg } : undefined}
              >
                {showLineNumbers && (
                  <span
                    aria-hidden="true"
                    className="font-mono-num mr-3.5 inline-block w-5 shrink-0 select-none text-right text-[11px]"
                    style={{ color: 'var(--color-code-gutter)' }}
                  >
                    {lineIndex + 1}
                  </span>
                )}
                <span className="whitespace-pre">
                  {lineObj.tokens.length === 0 ? (
                    ' '
                  ) : (
                    lineObj.tokens.map((tok, ti) => (
                      <span
                        key={ti}
                        style={{
                          color: TOKEN_COLOR[tok.kind],
                          fontStyle: tok.kind === 'comment' ? 'italic' : undefined,
                          fontWeight: tok.kind === 'keyword' ? 600 : undefined,
                        }}
                      >
                        {tok.text}
                      </span>
                    ))
                  )}
                </span>
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

interface CodeExampleFoldProps {
  label: string;
  badge?: string;
  badgeTone?: 'success' | 'danger' | 'claude' | 'deepseek' | 'neutral';
  defaultOpen?: boolean;
  children: ReactNode;
}

/** Quiet, zero-border collapsible wrapper for inline code examples (low visual weight when collapsed) */
export function CodeExampleFold({
  label,
  badge,
  defaultOpen = false,
  children,
}: CodeExampleFoldProps) {
  return (
    <details open={defaultOpen} className="group min-w-0">
      <summary
        className="-ml-2 inline-flex max-w-full cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] font-normal select-none transition-colors text-[var(--color-text-muted)] hover:bg-[var(--color-bg-surface)] hover:text-[var(--color-text-primary)] group-open:text-[var(--color-text-secondary)] [&::-webkit-details-marker]:hidden"
      >
        <ChevronRight
          size={13}
          className="shrink-0 opacity-75 transition-transform duration-150 group-open:rotate-90"
        />
        <Code2 size={12.5} className="shrink-0 opacity-70" />
        <span className="min-w-0 truncate">
          {badge ? (
            <>
              <span className="opacity-85">{badge}</span>
              <span className="mx-1 opacity-45">·</span>
            </>
          ) : null}
          <span>{label}</span>
        </span>
      </summary>
      <div className="mt-2 min-w-0">{children}</div>
    </details>
  );
}

interface CodeCompareRowProps {
  goodTitle: string;
  goodCode: string;
  badTitle: string;
  badCode: string;
  language?: string;
}

/** Side-by-side comparison row: left column = recommended (正解), right column = anti-pattern (反例) */
export function CodeCompareRow({
  goodTitle,
  goodCode,
  badTitle,
  badCode,
  language = 'ts',
}: CodeCompareRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-stretch">
      <MarkdownCodeBlock
        badge="正解"
        badgeTone="success"
        title={goodTitle}
        language={language}
        code={goodCode}
        className="h-full"
      />
      <MarkdownCodeBlock
        badge="反例"
        badgeTone="danger"
        title={badTitle}
        language={language}
        code={badCode}
        className="h-full"
      />
    </div>
  );
}
