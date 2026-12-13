import { LLM_PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { L03_ACTS, L03_INTERVIEW_BRIEF } from './script';
import { L03Stage } from './Stage';

const meta = LLM_PILLARS.find((p) => p.slug === 'llm-alignment-open')!;

export const l03AlignmentOpenModule: TheaterModule = {
  meta,
  acts: L03_ACTS,
  interviewBrief: L03_INTERVIEW_BRIEF,
  Stage: L03Stage,
};
