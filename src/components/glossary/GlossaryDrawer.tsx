import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, BookOpen, Code2, MessageSquare, X } from 'lucide-react';
import { useGlossary } from '@/context/GlossaryContext';
import { GLOSSARY_BY_ID, type GlossaryCategory } from '@/data/glossary';

const CATEGORY_META: Record<
  GlossaryCategory,
  { label: string; colorVar: string; softVar: string }
> = {
  'claude-code': {
    label: 'Claude Code',
    colorVar: 'var(--color-brand-claude)',
    softVar: 'var(--color-brand-claude-soft)',
  },
  'deepseek-harness': {
    label: 'DeepSeek Harness',
    colorVar: 'var(--color-brand-deepseek)',
    softVar: 'var(--color-brand-deepseek-soft)',
  },
  general: {
    label: '通用技术概念',
    colorVar: 'var(--color-text-primary)',
    softVar: 'var(--color-bg-surface)',
  },
};

export function GlossaryDrawer() {
  const { activeTerm, openTerm, closeTerm } = useGlossary();
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [activeTerm?.id]);

  useEffect(() => {
    if (!activeTerm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTerm();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTerm, closeTerm]);

  const cat = activeTerm ? CATEGORY_META[activeTerm.category] : null;
  const relatedTerms =
    activeTerm?.related?.map((id) => GLOSSARY_BY_ID[id]).filter(Boolean) ?? [];

  return (
    <AnimatePresence>
      {activeTerm && cat && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeTerm.term} 名词解释`}
        >
          {/* Solid semi-transparent scrim (no backdrop-blur per design system) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeTerm}
            className="fixed inset-0"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.36)' }}
          />

          {/* Pure Solid Right Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col p-6"
            style={{
              backgroundColor: 'var(--color-bg-canvas)',
              color: 'var(--color-text-primary)',
            }}
          >
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: cat.softVar, color: cat.colorVar }}
                  >
                    {cat.label}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    名词解释
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl font-bold tracking-tight">{activeTerm.term}</h2>
              </div>

              <button
                type="button"
                onClick={closeTerm}
                aria-label="关闭名词解释抽屉"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div ref={bodyRef} className="clean-scrollbar mt-5 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              {/* One-liner Highlight */}
              <div
                className="p-4"
                style={{
                  backgroundColor: cat.softVar,
                  borderRadius: 'var(--radius-card-inner)',
                }}
              >
                <div
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: cat.colorVar }}
                >
                  <BookOpen size={12} />
                  <span>一句话理解</span>
                </div>
                <p
                  className="text-sm font-medium leading-relaxed"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {activeTerm.oneLiner}
                </p>
              </div>

              {/* Core Mechanism */}
              <div className="surface-outer p-5">
                <div
                  className="mb-2 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  核心原理
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {activeTerm.mechanism}
                </p>
              </div>

              {/* Application in Project */}
              <div className="surface-outer p-5">
                <div
                  className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <Code2 size={12} />
                  <span>在系统中的作用</span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {activeTerm.inProject}
                </p>

                {activeTerm.sourceRef && (
                  <code
                    className="font-mono-num mt-3 block whitespace-pre-wrap break-words px-3 py-2 text-[11px] leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      borderRadius: 'var(--radius-strip)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {activeTerm.sourceRef}
                  </code>
                )}
              </div>

              {/* Interview Tip */}
              {activeTerm.interviewTip && (
                <div className="surface-outer p-5">
                  <div
                    className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    <MessageSquare size={12} />
                    <span>面试表达要点</span>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {activeTerm.interviewTip}
                  </p>
                </div>
              )}

              {/* Related Terms */}
              {relatedTerms.length > 0 && (
                <div className="pt-1">
                  <div
                    className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    相关概念
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedTerms.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => openTerm(rel.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                        style={{
                          backgroundColor: 'var(--color-bg-surface)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        <span>{rel.term}</span>
                        <ArrowUpRight size={12} style={{ color: 'var(--color-text-muted)' }} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div
              className="mt-4 flex shrink-0 items-center justify-between pt-2 text-[11px]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <span>按 Esc 或点击空白处关闭</span>
              <span className="font-mono-num">Glossary</span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
