import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P07Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'observability-eval')!;

export const p07ObservabilityEvalModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p07-unified',
      tone: 'compare',
      badge: '12 · 可观测性、测试与评测',
      title: '指标、事件、Span、test:snapshot 与 .schema.json',
      narration: '对照 prompt.id、tool.blocked_on_user、FEEDBACK_ONLY、dsh-llm-replay 和子图摘要的前 16 位十六进制。',
    },
  ],
  Stage: P07Stage,
};
