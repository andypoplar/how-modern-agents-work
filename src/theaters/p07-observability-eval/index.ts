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
      title: '数据分层、隐私脱敏、无密钥回放验收与发版工程门禁',
      narration: '对照 Claude Code 与 DeepSeek Harness 如何通过分层遥测、出口脱敏、无密钥回放、双轨灰度与持久化哈希门禁保障复杂 Agent 系统可排查、可迭代。',
    },
  ],
  Stage: P07Stage,
};
