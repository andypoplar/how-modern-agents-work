import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P05_INTERVIEW_BRIEF } from './script';
import { P05Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'memory-skills')!;

export const p05MemorySkillsModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p05-unified',
      tone: 'mechanism',
      badge: '05 · 记忆与技能',
      title: '记忆、知识检索与技能',
      narration: '默认展示完整架构全貌，点击「播放」逐步展开记忆索引、跨会话检索与渐进式技能链路。',
    },
  ],
  interviewBrief: P05_INTERVIEW_BRIEF,
  Stage: P05Stage,
};
