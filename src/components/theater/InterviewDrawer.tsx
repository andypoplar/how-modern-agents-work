import { useEffect, useRef } from 'react';
import { X, MessageSquareQuote, Scale, Sparkles } from 'lucide-react';
import type { InterviewBrief, PillarMeta } from '@/types/theater';

interface InterviewDrawerProps {
  open: boolean;
  onClose: () => void;
  meta: PillarMeta;
  brief: InterviewBrief;
}

export function InterviewDrawer({ open, onClose, meta, brief }: InterviewDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="interview-dialog"
      aria-label={`${meta.title} 面试速答抽屉`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex h-full flex-col">
        <header
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
        >
          <div>
            <div
              className="font-mono-num text-xs uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Pillar {meta.code} · Interview Brief
            </div>
            <h2 className="mt-0.5 text-base font-semibold">{meta.title} — 面试速答与权衡</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭面试速答抽屉"
            className="flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:opacity-80"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <X size={16} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* 30s Elevator Pitch */}
          <section>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <Sparkles size={14} style={{ color: 'var(--color-signal)' }} />
              <span style={{ color: 'var(--color-text-secondary)' }}>30 秒白板口述提纲</span>
            </div>
            <p
              className="rounded-lg p-4 text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                border: '1px solid var(--color-border-subtle)',
              }}
            >
              {brief.elevatorPitch}
            </p>
          </section>

          {/* High-Frequency Trade-off Q&A */}
          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <MessageSquareQuote size={14} style={{ color: 'var(--color-warning)' }} />
              <span style={{ color: 'var(--color-text-secondary)' }}>高频深挖追问与 Trade-off</span>
            </div>
            <div className="space-y-3">
              {brief.tradeoffs.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-4"
                  style={{
                    backgroundColor: 'var(--color-bg-canvas)',
                    border: '1px solid var(--color-border-subtle)',
                  }}
                >
                  <div className="text-sm font-medium">{item.question}</div>
                  <p
                    className="mt-2 text-xs leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3-Way Runtime Comparison */}
          {brief.comparison && brief.comparison.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <Scale size={14} style={{ color: 'var(--color-success)' }} />
                <span style={{ color: 'var(--color-text-secondary)' }}>三方工业级实现对照</span>
              </div>
              <div
                className="overflow-x-auto rounded-lg"
                style={{ border: '1px solid var(--color-border-subtle)' }}
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                      <th className="px-3 py-2 font-semibold">维度</th>
                      <th className="px-3 py-2 font-semibold" style={{ color: 'var(--color-brand-claude)' }}>
                        Claude Code
                      </th>
                      <th className="px-3 py-2 font-semibold" style={{ color: 'var(--color-brand-deepseek)' }}>
                        DSH
                      </th>
                      <th className="px-3 py-2 font-semibold" style={{ color: 'var(--color-brand-langgraph)' }}>
                        LangGraph
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {brief.comparison.map((row, idx) => (
                      <tr
                        key={idx}
                        style={{ borderTop: '1px solid var(--color-border-subtle)' }}
                      >
                        <td className="px-3 py-2 font-medium">{row.dimension}</td>
                        <td className="px-3 py-2" style={{ color: 'var(--color-text-secondary)' }}>
                          {row.claudeCode ?? '—'}
                        </td>
                        <td className="px-3 py-2" style={{ color: 'var(--color-text-secondary)' }}>
                          {row.deepseekHarness ?? '—'}
                        </td>
                        <td className="px-3 py-2" style={{ color: 'var(--color-text-secondary)' }}>
                          {row.langGraph ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <footer
          className="flex items-center justify-between px-6 py-3 text-xs"
          style={{
            borderTop: '1px solid var(--color-border-subtle)',
            color: 'var(--color-text-muted)',
          }}
        >
          <span>按 Esc 或 I 关闭抽屉</span>
          <span className="font-mono-num">how-modern-agents-work</span>
        </footer>
      </div>
    </dialog>
  );
}
