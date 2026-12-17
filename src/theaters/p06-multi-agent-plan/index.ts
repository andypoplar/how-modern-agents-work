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
      title: 'AgentTool、SendMessage、workflow 与 goal-round-driver',
      narration: '对照 Explore / FORK_AGENT / coordinator 白名单，以及 spawn、fork、maxActiveSubagents、expectedRevision 和 schedule 的补跑规则。',
    },
  ],
  Stage: P06Stage,
};
