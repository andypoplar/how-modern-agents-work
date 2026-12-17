import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P01Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'execution-state')!;

export const p01ExecutionStateModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p01-unified',
      tone: 'flow',
      badge: '06 · 执行循环与会话持久化',
      title: '双主循环架构拆解、会话持久化与中断恢复',
      narration: '分别拆解 Claude Code 与 DeepSeek Harness 的完整主循环，并讲清会话历史持久化以及请求失败、中途取消和进程重启三类通用恢复机制。',
    },
  ],
  Stage: P01Stage,
};
