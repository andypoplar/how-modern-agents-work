import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P00_ACTS, P00_INTERVIEW_BRIEF } from './script';
import { P00Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'foundation')!;

export const p00FoundationModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['paradigms', 'claude-code', 'deepseek-harness', 'all'],
  },
  acts: P00_ACTS,
  interviewBrief: P00_INTERVIEW_BRIEF,
  Stage: P00Stage,
};
