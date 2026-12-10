import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P03_INTERVIEW_BRIEF } from './script';
import { P03Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'tools-orchestration')!;

export const p03ToolsOrchestrationModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: [
    {
      id: 'p03-unified',
      tone: 'compare',
      badge: '03 · 工具与编排',
      title: '工具系统与扩展编排',
      narration: '默认展示完整架构全貌，点击「播放」逐步展开工具池、执行流水线与 PTC 编排链路。',
    },
  ],
  interviewBrief: P03_INTERVIEW_BRIEF,
  Stage: P03Stage,
};
