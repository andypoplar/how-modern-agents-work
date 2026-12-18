import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P05Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'memory-skills')!;

export const p05MemorySkillsModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p05-unified',
      tone: 'mechanism',
      badge: '10 · 记忆、知识检索与技能',
      title: '记什么、怎么找、技能怎么按需加载，以及长会话如何不翻车',
      narration: '从日常使用痛点出发，讲清长期记忆、知识检索与技能三者的前因后果，再对照 Claude Code 与 DeepSeek Harness 的真实落地。',
    },
  ],
  Stage: P05Stage,
};
