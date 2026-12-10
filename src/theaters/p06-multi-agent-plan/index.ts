import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P06_INTERVIEW_BRIEF } from './script';
import { P06Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'multi-agent-plan')!;

export const p06MultiAgentPlanModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p06-unified',
      tone: 'mechanism',
      badge: '06 · 多 Agent 与长任务',
      title: '多 Agent 协作与长任务编排',
      narration: '按任务复杂度切分 5 种并列协作模式，点击切换各模式专属拓扑图，或在双方案对照中横向对比选型。',
    },
  ],
  interviewBrief: P06_INTERVIEW_BRIEF,
  Stage: P06Stage,
};
