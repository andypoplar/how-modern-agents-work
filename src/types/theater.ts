import type { ComponentType } from 'react';

/**
 * Four-Beat Evolution Method (See docs/specs/THEATER_SPEC.md)
 */
export type BeatType = 'baseline' | 'wall' | 'evolution' | 'sandbox';

/**
 * Supported Agent Runtime perspectives across theaters
 */
export type SystemVariant = 'all' | 'claude-code' | 'deepseek-harness' | 'langgraph';

export type PillarStatus = 'planned' | 'in-progress' | 'live';

export interface SourceAnchor {
  system: Exclude<SystemVariant, 'all'>;
  label: string;
  reference: string;
}

export interface TheaterAct {
  id: string;
  beat: BeatType;
  title: string;
  narration: string;
  /** Optional concise technical takeaway shown as a compact pill */
  keyInsight?: string;
  /** Real codebase references backing this act */
  sourceAnchors?: SourceAnchor[];
  /** Suggested auto-play dwell duration in milliseconds (default 4500) */
  durationMs?: number;
}

export interface TradeoffQA {
  question: string;
  answer: string;
}

export interface ComparisonRow {
  dimension: string;
  claudeCode?: string;
  deepseekHarness?: string;
  langGraph?: string;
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
}

export interface PillarMeta {
  id: string;
  code: string;
  slug: string;
  title: string;
  subtitle: string;
  question: string;
  mechanismName: string;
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
