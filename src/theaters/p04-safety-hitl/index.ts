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
      narration: '从权限模式与人工审批、Bash 静态检查与 OS 沙箱、不含 assistant 正文的 AI 审核到几组攻防场景，对照两家的安全实现。',
    },
  ],
  Stage: P04Stage,
};
