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
      title: 'MEMORY_TYPES、session-query、技能目录与 Generation',
      narration: '对照 MEMORY_TYPES、session-query、技能目录预算和 Generation 在两边源码里的实际名字。',
    },
  ],
  Stage: P05Stage,
};
