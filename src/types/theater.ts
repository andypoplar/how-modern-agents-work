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
export type SystemVariant =
  | 'all'
  | 'claude-code'
  | 'deepseek-harness'
  | 'rag-chunking'
  | 'paradigms';

export type PillarStatus = 'planned' | 'in-progress' | 'live';

export type PillarTrack = 'llm' | 'agent';

export type SemanticTone = 'neutral' | 'claude' | 'deepseek' | 'signal' | 'accent' | 'success' | 'warning';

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

export interface QABullet {
  label: string;
  text: string;
}

export interface QAPoint {
  title: string;
  detail?: string;
  bullets?: QABullet[];
  example?: string;
}

export interface TradeoffColumn {
  label: string;
  tone?: Exclude<SemanticTone, 'neutral'>;
  points: QAPoint[];
}

export interface TradeoffQA {
  question: string;
  summary?: string;
  claudeCode?: QAPoint[];
  deepseekHarness?: QAPoint[];
  columns?: TradeoffColumn[];
  answer?: string;
}

export interface ComparisonRow {
  dimension: string;
  claudeCode: string;
  deepseekHarness: string;
}

export interface ElevatorPoint {
  label: string;
  text: string;
  tone?: SemanticTone;
}

export interface InterviewBrief {
  elevatorPitch: string;
  elevatorPoints?: ElevatorPoint[];
  tradeoffs: TradeoffQA[];
  comparison?: ComparisonRow[];
  comparisonTitle?: string;
  comparisonHeaders?: [string, string, string];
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

export interface BookSectionAnchor {
  id: string;
  label: string;
}

export interface PillarMeta {
  id: string;
  /** Two-digit book chapter number string, e.g. '01' .. '12' */
  code: string;
  /** Numeric chapter order (1 .. 12) */
  chapterNumber: number;
  /** Book volume: 1 = LLM Underlying Principles, 2 = Modern Agent Core Architecture */
  part: 1 | 2;
  /** Estimated interactive reading time in minutes */
  readingMinutes: number;
  /** In-chapter scroll anchors displayed under the active chapter in BookSidebar */
  sections?: BookSectionAnchor[];
  slug: string;
  track?: PillarTrack;
  era?: string;
  title: string;
  subtitle: string;
  /** Plain one-sentence explanation of what this module covers (shown first on homepage cards) */
  summary: string;
  /** 2-3 short mechanism keywords that tell the reader what is inside at a glance */
  topics: string[];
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
  interviewBrief?: InterviewBrief;
  Stage: ComponentType<StageProps>;
}
