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
      narration: '按“注册与发现、调用范式、执行流水线、跨环境与 MCP 治理”四大核心切面拆解，不再把不同维度硬串成单向流程。',
    },
  ],
  interviewBrief: P03_INTERVIEW_BRIEF,
  Stage: P03Stage,
};
