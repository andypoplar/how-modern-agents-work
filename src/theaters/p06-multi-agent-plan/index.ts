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
      title: '子 Agent 委派、团队任务板、批量流水线与长任务护栏',
      narration:
        '对照 Claude Code 与 DeepSeek Harness 在子 Agent 隔离与复用、多成员并发防冲突、确定性脚本工作流，以及长任务续行与定时调度上的工程设计。',
    },
  ],
  Stage: P06Stage,
};
