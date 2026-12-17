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
      title: '前缀缓存、渐进式压缩、摘要防失忆与费用兜底',
      narration: '拆解 Claude Code 与 DeepSeek Harness 如何通过上下文排布守住 KV Cache，按三级阶梯压缩历史，并用预算与防空转防线兜住总成本。',
    },
  ],
  Stage: P02Stage,
};
