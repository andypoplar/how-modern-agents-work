import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P02Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'context-cost')!;

export const p02ContextCostModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p02-unified',
      tone: 'mechanism',
      badge: '07 · 上下文工程与成本控制',
      title: '顺着一次 50 轮真实重构任务，拆解生产级上下文构建、前缀缓存、渐进压缩与超限熔断',
      narration:
        '从第 1 轮请求体的三层排布出发，依次走通前缀缓存保护与失效诊断、基于服务端 usage 锚点的增量估算与窗口预算分配、发送前消息格式校验、不调用模型的旧工具输出清理、全量结构化摘要与活跃文件恢复，以及 HTTP 413 应急恢复与连续失败熔断。',
    },
  ],
  Stage: P02Stage,
};
