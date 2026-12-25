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
      badge: '12 · 多 Agent 协作与长任务编排',
      title: '从单兵瓶颈到后台常驻：4 种协作模式、子 Agent 隔离、协调器与团队锁、跨会话安全、脚本流水线与长任务续跑',
      narration:
        '围绕“全仓 50 个接口安全排查、跨模块重构、验证与持续巡检”，分 7 节源码级对照 Claude Code 与 DeepSeek Harness 在子 Agent 隔离与缓存复用、Plan 模式与协调器分工、共享任务板并发锁与文件隔离、跨会话安全、脚本批量工作流，以及长目标续跑、定时防拥堵与脱离终端后台运行上的工程实现。',
    },
  ],
  Stage: P06Stage,
};
