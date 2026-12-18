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
      title: '从排障、脱敏、离线回放到发版门禁：让 Agent 可排查、可放心迭代',
      narration:
        '按「遇到什么问题 → 通用解法是什么 → Claude Code 与 DeepSeek Harness 怎么落地」的顺序，拆解可观测分层、隐私防泄密、无密钥录制回放与持续发版门禁。',
    },
  ],
  Stage: P07Stage,
};
