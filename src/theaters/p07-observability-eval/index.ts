import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P07_ACTS, P07_INTERVIEW_BRIEF } from './script';
import { P07Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'observability-eval')!;

export const p07ObservabilityEvalModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['claude-code', 'deepseek-harness', 'all'],
  },
  acts: P07_ACTS,
  interviewBrief: P07_INTERVIEW_BRIEF,
  Stage: P07Stage,
};
