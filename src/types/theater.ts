import type { ComponentType } from 'react';

/**
 * Three natural narrative modes matched to each module's engineering nature
 * (See docs/specs/THEATER_SPEC.md)
 */
export type NarrativeMode = 'walkthrough' | 'escalation' | 'comparison';

/**
 * Semantic phase tags for individual steps inside a module.
 */
export type StepTone = 'flow' | 'stress' | 'mechanism' | 'compare' | 'experiment';

/**
 * Supported Agent Runtime perspectives (Claude Code × DeepSeek Harness)
 */
export type SystemVariant = 'all' | 'claude-code' | 'deepseek-harness';

export type PillarStatus = 'planned' | 'in-progress' | 'live';

export interface SourceAnchor {
  system: Exclude<SystemVariant, 'all'>;
  label: string;
  reference: string;
}

export interface TheaterAct {
  id: string;
  tone: StepTone;
  badge: string;
  title: string;
  narration: string;
  keyInsight?: string;
  sourceAnchors?: SourceAnchor[];
  durationMs?: number;
}

export interface QAPoint {
  title: string;
  detail: string;
}

export interface TradeoffQA {
  question: string;
  summary?: string;
  claudeCode?: QAPoint[];
  deepseekHarness?: QAPoint[];
  answer?: string;
}

export interface ComparisonRow {
  dimension: string;
  claudeCode: string;
  deepseekHarness: string;
}

export interface InterviewBrief {
  elevatorPitch: string;
  tradeoffs: TradeoffQA[];
  comparison?: ComparisonRow[];
}

export interface StageProps {
  actIndex: number;
  act: TheaterAct;
  activeVariant: SystemVariant;
  isPlaying: boolean;
  sandboxState: Record<string, boolean | number | string>;
  onUpdateSandbox: (key: string, value: boolean | number | string) => void;
  onSelectAct?: (index: number) => void;
}

export interface PillarMeta {
  id: string;
  code: string;
  slug: string;
  title: string;
  subtitle: string;
  question: string;
  mechanismName: string;
  narrativeMode: NarrativeMode;
  supportedVariants: SystemVariant[];
  status: PillarStatus;
  highlights: string[];
}

export interface TheaterModule {
  meta: PillarMeta;
  acts: TheaterAct[];
  defaultSandboxState?: Record<string, boolean | number | string>;
  interviewBrief: InterviewBrief;
  Stage: ComponentType<StageProps>;
}
