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
      badge: '14 · 源码级执行流程图',
      title: 'Claude Code 与 DeepSeek Harness 完整执行流程与步骤下钻',
      narration:
        '支持在 Claude Code 与 DeepSeek Harness 之间切换：第一层展示模块边界、核心节点、判断分支与退出路径；点击任意节点即可进入查看内部详细步骤、读写数据与对应源码。',
    },
  ],
  Stage: P08Stage,
};
