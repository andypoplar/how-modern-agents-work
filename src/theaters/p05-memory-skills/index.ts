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
      title: '长期记忆边界、历史检索与 RAG、技能渐进披露及版本隔离',
      narration: '对照 Claude Code 与 DeepSeek Harness 在长期记忆、跨会话检索、外部 RAG 选型及技能按需加载与隔离上的工程取舍。',
    },
  ],
  Stage: P05Stage,
};
