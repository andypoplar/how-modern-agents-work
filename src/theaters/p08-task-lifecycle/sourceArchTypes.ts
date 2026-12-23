export type EdgeTone = 'brand' | 'ok' | 'warn' | 'danger' | 'muted';

export type TopNodeKind = 'entry' | 'process' | 'gate' | 'exit' | 'recovery';

export interface TopScopeBox {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  variant: 'outer' | 'loop' | 'sub';
}

export interface TopDecisionDiamond {
  id: string;
  label: string;
  sublabel?: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tone: EdgeTone;
}

export interface TopTerminalChip {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: 'ok' | 'warn' | 'danger' | 'muted';
}

export interface FlowEdge {
  id: string;
  d: string;
  tone: EdgeTone;
  dashed?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
  labelAnchor?: 'start' | 'middle' | 'end';
  labelBg?: boolean;
}

export interface SubFlowLane {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: EdgeTone;
}

export interface SubFlowPortal {
  id: string;
  direction: 'in' | 'out';
  label: string;
  sublabel?: string;
  targetNodeId?: string;
  tone: EdgeTone;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SubStepBranch {
  condition: string;
  outcome: string;
  tone: 'ok' | 'warn' | 'danger' | 'accent';
}

export interface SubStepNode {
  id: string;
  seq: string;
  title: string;
  symbol: string;
  sourceRef: string;
  kind: 'step' | 'decision' | 'parallel' | 'guard' | 'exit';
  tone?: EdgeTone;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Why this step exists: the concrete failure or problem it prevents */
  why: string;
  /** How it actually works step by step */
  detail: string;
  reads: string[];
  writes: string[];
  codeSnippet: string;
  branches?: SubStepBranch[];
}

export interface ArchKeyNode {
  id: string;
  order: string;
  moduleScope: string;
  title: string;
  symbol: string;
  brief: string;
  sourceRef: string;
  kind: TopNodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  overview: string;
  subflow: {
    viewBoxHeight: number;
    lanes?: SubFlowLane[];
    portals: SubFlowPortal[];
    steps: SubStepNode[];
    edges: FlowEdge[];
    defaultStepId: string;
  };
}

export interface TracePreset {
  id: string;
  label: string;
  tone: 'ok' | 'accent' | 'warn' | 'danger';
  description: string;
  nodeIds: string[];
  diamondIds: string[];
  terminalIds: string[];
  edgeIds: string[];
}

export interface SourceArchitectureSpec {
  id: 'claude-code' | 'deepseek-harness';
  name: string;
  repoHint: string;
  viewBoxWidth: number;
  viewBoxHeight: number;
  divider: { x: number; y1: number; y2: number };
  legendLabels: {
    spine: string;
    ok: string;
    warn: string;
    danger: string;
    muted: string;
  };
  scopes: TopScopeBox[];
  diamonds: TopDecisionDiamond[];
  terminals: TopTerminalChip[];
  edges: FlowEdge[];
  nodes: ArchKeyNode[];
  traces: TracePreset[];
}
