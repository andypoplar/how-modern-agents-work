import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P05_INTERVIEW_BRIEF } from './script';
import { P05Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'memory-skills')!;

export const p05MemorySkillsModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['rag-chunking', 'claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p05-unified',
      tone: 'mechanism',
      badge: '05 · 记忆与技能',
      title: '记忆、知识检索与技能',
      narration: '按“存什么、何时写与取、技能披露、隔离与版本”四大核心维度拆解结构机制，无需按线性流程阅读。',
    },
  ],
  interviewBrief: P05_INTERVIEW_BRIEF,
  Stage: P05Stage,
};
