import { LLM_PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { L02_ACTS, L02_INTERVIEW_BRIEF } from './script';
import { L02Stage } from './Stage';

const meta = LLM_PILLARS.find((p) => p.slug === 'llm-training-scaling')!;

export const l02TrainingScalingModule: TheaterModule = {
  meta,
  acts: L02_ACTS,
  interviewBrief: L02_INTERVIEW_BRIEF,
  Stage: L02Stage,
};
