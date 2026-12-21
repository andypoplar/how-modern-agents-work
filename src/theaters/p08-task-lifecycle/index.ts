import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P08Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'task-lifecycle')!;

export const p08TaskLifecycleModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p08-unified',
      tone: 'flow',
      badge: '13 · 端到端全流程实战',
      title: '一次真实任务在 Claude Code 与 DeepSeek Harness 里的完整执行链路',
      narration:
        '通过 6 帧交互式双引擎单步回放台，同屏检视执行过程、API 请求上下文和磁盘持久化日志，从接收输入、读取文件、修改代码、运行测试到结束保存与中断恢复，完整对照 Claude Code 与 DeepSeek Harness 的真实实现。',
    },
  ],
  Stage: P08Stage,
};
