import { LLM_PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { L04_ACTS, L04_INTERVIEW_BRIEF } from './script';
import { L04Stage } from './Stage';

const meta = LLM_PILLARS.find((p) => p.slug === 'llm-reasoning-agentic')!;

export const l04ReasoningAgenticModule: TheaterModule = {
  meta,
  acts: L04_ACTS,
  interviewBrief: L04_INTERVIEW_BRIEF,
  Stage: L04Stage,
};
