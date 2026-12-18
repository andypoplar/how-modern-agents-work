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
      title: '前缀缓存、渐进式压缩、摘要后恢复与成本控制',
      narration: '拆解 Claude Code 与 DeepSeek Harness 如何排布上下文以复用 KV Cache，按由轻到重的压缩阶梯控制上下文长度，并用预算上限、超时与重复调用控制总成本。',
    },
  ],
  Stage: P02Stage,
};
