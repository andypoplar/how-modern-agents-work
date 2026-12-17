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
      badge: '09 · 权限控制与安全审批',
      title: '权限分级、OS 沙箱、AI 安全审核与纵深攻防',
      narration: '从权限规则与人工审批、命令语法检查与三端 OS 沙箱、隔离主模型自辩的 AI 审核到典型攻防场景，完整拆解两家安全架构。',
    },
  ],
  Stage: P04Stage,
};
