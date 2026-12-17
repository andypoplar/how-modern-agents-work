import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P06Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'multi-agent-plan')!;

export const p06MultiAgentPlanModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p06-unified',
      tone: 'compare',
      badge: '11 · 多 Agent 协作与长任务编排',
      title: '子代理隔离、团队防冲突、动态代码工作流与无人值守自治',
      narration: '对照 Claude Code 与 DeepSeek Harness 如何通过子代理委派、团队任务板、确定性脚本工作流与后台自治系统协作推进复杂长任务。',
    },
  ],
  Stage: P06Stage,
};
