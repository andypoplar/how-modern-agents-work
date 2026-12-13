import { LLM_PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { L01_ACTS, L01_INTERVIEW_BRIEF } from './script';
import { L01Stage } from './Stage';

const meta = LLM_PILLARS.find((p) => p.slug === 'llm-transformer')!;

export const l01TransformerModule: TheaterModule = {
  meta,
  acts: L01_ACTS,
  interviewBrief: L01_INTERVIEW_BRIEF,
  Stage: L01Stage,
};
