import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P04_ACTS, P04_INTERVIEW_BRIEF } from './script';
import { P04Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'safety-hitl')!;

export const p04SafetyHitlModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: P04_ACTS,
  interviewBrief: P04_INTERVIEW_BRIEF,
  Stage: P04Stage,
};
