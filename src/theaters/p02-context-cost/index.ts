import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P02_INTERVIEW_BRIEF } from './script';
import { P02Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'context-cost')!;

export const p02ContextCostModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p02-unified',
      tone: 'mechanism',
      badge: '02 · 上下文与成本',
      title: '上下文工程与成本控制',
      narration: '默认展示完整架构全貌，点击「播放」逐步展开压缩流水线与 KV Cache 防线。',
    },
  ],
  interviewBrief: P02_INTERVIEW_BRIEF,
  Stage: P02Stage,
};
