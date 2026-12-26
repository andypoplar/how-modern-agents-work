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
      badge: '13 · 可观测性、测试与评测',
      title: '从四类可观测数据、核心排查、安全上报到工程回放、效果评测与发版门禁',
      narration:
        '按「记什么 → 看什么 → 怎么安全上报 → 代码怎么测 → 效果怎么评 → 线上与长期发版怎么把关」的递进脉络，系统拆解 Claude Code 与 DeepSeek Harness 的可观测性、隐私脱敏、无密钥回放、效果评测与自动化发版门禁。',
    },
  ],
  Stage: P07Stage,
};
