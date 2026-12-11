import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P01_INTERVIEW_BRIEF } from './script';
import { P01Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'execution-state')!;

export const p01ExecutionStateModule: TheaterModule = {
  meta: {
    ...meta,
    // Start directly on Claude Code while we polish it first
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p01-unified',
      tone: 'flow',
      badge: '01 · 执行引擎',
      title: '双方案主循环与状态持久化',
      narration: '默认展示完整架构全貌，点击「播放」从上到下逐步展开整个执行回路。',
    },
  ],
  interviewBrief: P01_INTERVIEW_BRIEF,
  Stage: P01Stage,
};
