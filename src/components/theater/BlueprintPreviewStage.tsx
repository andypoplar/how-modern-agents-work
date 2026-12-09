import { NARRATIVE_MODE_META, STEP_TONE_META, SYSTEM_LABELS } from '@/data/pillars';
import type { PillarMeta, StageProps } from '@/types/theater';

/**
 * Fallback blueprint preview stage shown for pillars whose custom interactive
 * mechanism is scheduled next.
 */
export function createBlueprintStage(meta: PillarMeta) {
  return function BlueprintPreviewStage({ act, activeVariant }: StageProps) {
    const tone = STEP_TONE_META[act.tone];
    const mode = NARRATIVE_MODE_META[meta.narrativeMode];
    const variantInfo = SYSTEM_LABELS[activeVariant];

    return (
      <div
        className="mx-auto w-full max-w-3xl rounded-2xl p-6 md:p-8"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: mode.softVar, color: mode.colorVar }}
            >
              {mode.label}
            </span>
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-medium"
              style={{ backgroundColor: tone.softVar, color: tone.colorVar }}
            >
              {act.badge}
            </span>
          </div>
          <span
            className="font-mono-num rounded-full px-3 py-1 text-xs font-medium"
            style={{ backgroundColor: variantInfo.softVar, color: variantInfo.colorVar }}
          >
            当前视角：{variantInfo.name}
          </span>
        </div>

        <div className="mt-5">
          <div
            className="font-mono-num text-xs uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            交互演示：{meta.mechanismName}
          </div>
          <h3 className="mt-1 text-xl font-bold">{act.title}</h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {act.narration}
          </p>
        </div>

        <div
          className="mt-6 rounded-xl p-4"
          style={{
            backgroundColor: 'var(--color-bg-subtle)',
            border: '1px dashed var(--color-border-strong)',
          }}
        >
          <div
            className="mb-2 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            本模块将演示的核心源码过程
          </div>
          <ul className="space-y-1.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>
            {meta.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono-num text-xs" style={{ color: 'var(--color-signal)' }}>
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };
}
