import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P02Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'context-cost')!;

export const p02ContextCostModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p02-unified',
      tone: 'mechanism',
      badge: '07 · 上下文工程与成本控制',
      title: '前缀缓存、渐进式压缩、摘要后恢复与费用兜底',
      narration: '拆解 Claude Code 与 DeepSeek Harness 如何排布上下文以复用 KV Cache，按压缩流水线减压，并用预算、超时和重复调用提醒兜住费用。',
    },
  ],
  Stage: P02Stage,
};
