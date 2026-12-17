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
      title: '工具按需加载、并发与代码编排、执行流水线及 MCP 治理',
      narration: '从工具注册与快照一致性、流式并发与 PTC 代码编排、单次调用流水线到跨环境解耦与 MCP 生产接入，全景对照两家架构。',
    },
  ],
  Stage: P03Stage,
};
