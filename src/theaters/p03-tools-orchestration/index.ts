import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P03Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'tools-orchestration')!;

export const p03ToolsOrchestrationModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p03-unified',
      tone: 'compare',
      badge: '08 · 工具系统与扩展编排',
      title: '顺着一次真实排障任务，拆透现代 Agent 工具系统的四道工程关卡',
      narration: '从管理几十上百个工具、并发与脚本编排、单次调用安检流水线，到跨环境运行与大规模 MCP 接入，一步步讲清前因后果与两套系统的真实取舍。',
    },
  ],
  Stage: P03Stage,
};
