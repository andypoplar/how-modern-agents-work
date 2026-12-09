import type { ComponentType } from 'react';

/**
 * Three natural narrative modes matched to each module's engineering nature
 * (See docs/specs/THEATER_SPEC.md)
 */
export type NarrativeMode = 'walkthrough' | 'escalation' | 'comparison';

/**
 * Semantic phase tags for individual steps inside a module.
 * Modules choose only the phases that naturally fit their story (never forced).
 */
export type StepTone = 'flow' | 'stress' | 'mechanism' | 'compare' | 'experiment';

/**
 * Supported Agent Runtime perspectives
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
  tone: StepTone;
  /** Concise phase badge shown next to step title (e.g. "Step 01 · Plan" / "水位 90%" / "同题对照") */
  badge: string;
  title: string;
  narration: string;
  /** Optional concise technical takeaway */
  keyInsight?: string;
  /** Real codebase references backing this step */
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
