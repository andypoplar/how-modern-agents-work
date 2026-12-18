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
      title: '权限裁决、操作系统沙箱、人工审批挂起恢复与纵深防御',
      narration:
        '系统梳理现代 Agent 的安全工程主干：从最小权限与拒绝优先裁决、内核级沙箱隔离、检查点挂起恢复的人工审批（HITL），到应对间接提示注入与凭据泄露的纵深防御。',
    },
  ],
  Stage: P04Stage,
};
