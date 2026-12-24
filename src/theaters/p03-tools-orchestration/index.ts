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
      title: '顺着一次真实排障任务，拆透现代 Agent 工具系统的八道生产关卡',
      narration: '从工具编写、注册防错与稳定调用，到工具增多后的缓存保护与按需展开、并发与写操作屏障、PTC 沙箱脚本、单次调用流水线、大结果存文件与缓存稳定、跨环境验证与 MCP 防护，完整讲清生产级工程取舍。',
    },
  ],
  Stage: P03Stage,
};
