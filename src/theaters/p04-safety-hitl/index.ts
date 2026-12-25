import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P04Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'safety-hitl')!;

export const p04SafetyHitlModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p04-unified',
      tone: 'compare',
      badge: '09 · 权限控制与安全防线',
      title: '给 Agent 接上文件和终端后的 6 道安全防线：权限、防绕过、OS 沙箱、人工与 AI 审批、防提示注入',
      narration:
        '承接第 8 章的工具与 MCP 体系，按实际落地顺序拆解 Claude Code、DeepSeek Harness 与 LangGraph 的核心安全机制：权限怎么设、执行前怎么防命令和路径绕过、操作系统沙箱怎么锁住脚本和外网、人工审批如何兼顾本地与跨天恢复、AI 自动审核怎么防被主模型误导，以及如何防提示注入与密钥泄露。',
    },
  ],
  Stage: P04Stage,
};
