import { useEffect, useId, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Layers,
  Route,
} from 'lucide-react';
import { CLAUDE_CODE_ARCH } from './claudeCodeArchData';
import { DEEPSEEK_HARNESS_ARCH } from './deepseekHarnessArchData';
import type {
  ArchKeyNode,
  EdgeTone,
  FlowEdge,
  SourceArchitectureSpec,
  SubStepNode,
} from './sourceArchTypes';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

type EngineId = 'claude-code' | 'deepseek-harness';

const ARCH_SPECS: Record<EngineId, SourceArchitectureSpec> = {
  'claude-code': CLAUDE_CODE_ARCH,
  'deepseek-harness': DEEPSEEK_HARNESS_ARCH,
};

function makeToneMap(brand: string, brandSoft: string): Record<EdgeTone, { fg: string; soft: string }> {
  return {
    brand: { fg: brand, soft: brandSoft },
    ok: { fg: 'var(--color-success)', soft: 'var(--color-success-soft)' },
    warn: { fg: 'var(--color-warning)', soft: 'var(--color-warning-soft)' },
    danger: { fg: 'var(--color-danger)', soft: 'var(--color-danger-soft)' },
    muted: { fg: 'var(--color-text-muted)', soft: 'var(--color-bg-subtle)' },
  };
}

function makeBranchTone(brand: string, brandSoft: string) {
  return {
    ok: { fg: 'var(--color-success)', bg: 'var(--color-success-soft)' },
    warn: { fg: 'var(--color-warning)', bg: 'var(--color-warning-soft)' },
    danger: { fg: 'var(--color-danger)', bg: 'var(--color-danger-soft)' },
    accent: { fg: brand, bg: brandSoft },
  } as const;
}

function estimatePillWidth(text: string, fontSize = 10): number {
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) > 255 ? fontSize * 0.98 : fontSize * 0.56;
  }
  return Math.ceil(width) + 12;
}

function SvgArrowDefs({ prefix, brand }: { prefix: string; brand: string }) {
  return (
    <defs>
      {(
        [
          ['brand', brand],
          ['ok', 'var(--color-success)'],
          ['warn', 'var(--color-warning)'],
          ['danger', 'var(--color-danger)'],
          ['muted', 'var(--color-text-muted)'],
        ] as const
      ).map(([tone, fill]) => (
        <marker
          key={tone}
          id={`${prefix}-${tone}`}
          viewBox="0 0 8 8"
          refX="6.5"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={fill} />
        </marker>
      ))}
    </defs>
  );
}

function FlowEdgePath({
  edge,
  markerPrefix,
  toneMap,
  dimmed,
  emphasized,
  labelBgFill,
}: {
  edge: FlowEdge;
  markerPrefix: string;
  toneMap: Record<EdgeTone, { fg: string; soft: string }>;
  dimmed?: boolean;
  emphasized?: boolean;
  labelBgFill: string;
}) {
  const color = toneMap[edge.tone].fg;
  const opacity = dimmed ? 0.24 : 0.94;
  const strokeWidth = emphasized ? 2.45 : edge.dashed ? 1.55 : 1.9;
  const anchor = edge.labelAnchor ?? 'middle';
  const pillW = edge.label ? estimatePillWidth(edge.label, 9.8) : 0;
  const pillX =
    edge.labelX === undefined
      ? 0
      : anchor === 'start'
        ? edge.labelX - 5
        : anchor === 'end'
          ? edge.labelX - pillW + 5
          : edge.labelX - pillW / 2;

  return (
    <g opacity={opacity} style={{ transition: 'opacity 180ms ease' }}>
      <path
        d={edge.d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={edge.dashed ? '5 3.5' : 'none'}
        markerEnd={`url(#${markerPrefix}-${edge.tone})`}
      />
      {edge.label && edge.labelX !== undefined && edge.labelY !== undefined && (
        <g>
          {edge.labelBg && (
            <rect
              x={pillX}
              y={edge.labelY - 11.5}
              width={pillW}
              height="16"
              rx="8"
              fill={labelBgFill}
            />
          )}
          <text
            x={edge.labelX}
            y={edge.labelY}
            textAnchor={anchor}
            fill={color}
            fontSize="9.8"
            fontWeight={emphasized ? '800' : '700'}
            fontFamily={FONT}
          >
            {edge.label}
          </text>
        </g>
      )}
    </g>
  );
}

export function SourceArchitectureTheater() {
  const [engineId, setEngineId] = useState<EngineId>('claude-code');
  const [drilledNodeId, setDrilledNodeId] = useState<string | null>(null);
  const [activeStepId, setActiveStepId] = useState<string>('');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [activeTraceId, setActiveTraceId] = useState<string | null>(null);

  const spec = ARCH_SPECS[engineId];
  const totalSubSteps = spec.nodes.reduce(
    (sum, node) => sum + node.subflow.steps.length,
    0,
  );
  const uid = useId().replace(/:/g, '');

  const brand =
    engineId === 'claude-code'
      ? 'var(--color-brand-claude)'
      : 'var(--color-brand-deepseek)';
  const brandSoft =
    engineId === 'claude-code'
      ? 'var(--color-brand-claude-soft)'
      : 'var(--color-brand-deepseek-soft)';
  const toneMap = makeToneMap(brand, brandSoft);
  const branchTone = makeBranchTone(brand, brandSoft);

  const drilledNode: ArchKeyNode | null = drilledNodeId
    ? (spec.nodes.find((n) => n.id === drilledNodeId) ?? null)
    : null;

  const drilledIndex = drilledNode
    ? spec.nodes.findIndex((n) => n.id === drilledNode.id)
    : -1;
  const prevNode = drilledIndex > 0 ? spec.nodes[drilledIndex - 1] : null;
  const nextNode =
    drilledIndex >= 0 && drilledIndex < spec.nodes.length - 1
      ? spec.nodes[drilledIndex + 1]
      : null;

  const activeStep: SubStepNode | null = drilledNode
    ? (drilledNode.subflow.steps.find((s) => s.id === activeStepId) ??
      drilledNode.subflow.steps.find((s) => s.id === drilledNode.subflow.defaultStepId) ??
      drilledNode.subflow.steps[0] ??
      null)
    : null;

  const activeTrace = activeTraceId
    ? (spec.traces.find((t) => t.id === activeTraceId) ?? null)
    : null;

  const hoveredNode = hoveredNodeId
    ? (spec.nodes.find((n) => n.id === hoveredNodeId) ?? null)
    : null;

  const switchEngine = (next: EngineId) => {
    if (next === engineId) return;
    setEngineId(next);
    setDrilledNodeId(null);
    setActiveStepId('');
    setHoveredNodeId(null);
    setActiveTraceId(null);
  };

  const openNode = (nodeId: string) => {
    const target = spec.nodes.find((n) => n.id === nodeId);
    if (!target) return;
    setDrilledNodeId(target.id);
    setActiveStepId(target.subflow.defaultStepId);
    setHoveredNodeId(null);
  };

  const closeDrilldown = () => {
    setDrilledNodeId(null);
    setHoveredNodeId(null);
  };

  useEffect(() => {
    if (!drilledNodeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrilldown();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drilledNodeId]);

  const surface = 'var(--color-bg-surface)';
  const nested = 'var(--color-bg-nested)';
  const subtle = 'var(--color-bg-subtle)';
  const hairline = 'var(--color-border-subtle)';
  const strongBorder = 'var(--color-border-strong)';
  const textP = 'var(--color-text-primary)';
  const textS = 'var(--color-text-secondary)';
  const textM = 'var(--color-text-muted)';

  const engineSwitcher = (
    <div
      role="tablist"
      aria-label="切换源码引擎架构图"
      className="inline-flex items-center gap-1 rounded-full p-1"
      style={{ backgroundColor: 'var(--color-tab-track)' }}
    >
      {(
        [
          {
            id: 'claude-code',
            label: 'Claude Code',
            fg: 'var(--color-brand-claude)',
            bg: 'var(--color-brand-claude-soft)',
          },
          {
            id: 'deepseek-harness',
            label: 'DeepSeek Harness',
            fg: 'var(--color-brand-deepseek)',
            bg: 'var(--color-brand-deepseek-soft)',
          },
        ] as const
      ).map((item) => {
        const active = engineId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => switchEngine(item.id)}
            className="rounded-full px-3.5 py-1 text-xs font-extrabold transition-colors"
            style={{
              backgroundColor: active ? item.bg : 'transparent',
              color: active ? item.fg : textS,
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );

  /* ========================================================================
     LAYER 2: DRILL-IN SUB-FLOWCHART + SOURCE INSPECTOR
     ======================================================================== */
  if (drilledNode && activeStep) {
    const subIdx = drilledNode.subflow.steps.findIndex((s) => s.id === activeStep.id);
    const prevSub = subIdx > 0 ? drilledNode.subflow.steps[subIdx - 1] : null;
    const nextSub =
      subIdx >= 0 && subIdx < drilledNode.subflow.steps.length - 1
        ? drilledNode.subflow.steps[subIdx + 1]
        : null;

    return (
      <div className="surface-outer flex w-full flex-col gap-3.5 p-3.5 sm:p-5">
        {/* Layer 2 Breadcrumb & Sibling Node Switcher */}
        <div
          className="flex flex-col gap-2.5 rounded-2xl px-4 py-3.5"
          style={{ backgroundColor: nested }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={closeDrilldown}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-btn-primary-bg)',
                  color: 'var(--color-btn-primary-text)',
                }}
              >
                <ArrowLeft size={13} />
                <span>返回总览</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={closeDrilldown}
                  className="font-semibold transition-opacity hover:opacity-75"
                  style={{ color: textM, background: 'transparent' }}
                >
                  {spec.name} 总览
                </button>
                <span style={{ color: textM }}>/</span>
                <span
                  className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-extrabold"
                  style={{ backgroundColor: brandSoft, color: brand }}
                >
                  节点 {drilledNode.order}
                </span>
                <span className="font-bold" style={{ color: textP }}>
                  {drilledNode.title}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {engineSwitcher}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!prevNode}
                  onClick={() => prevNode && openNode(prevNode.id)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-35"
                  style={{ backgroundColor: surface, color: textS }}
                >
                  <ChevronLeft size={13} />
                  <span>{prevNode ? `${prevNode.order} 上一节点` : '首个节点'}</span>
                </button>
                <button
                  type="button"
                  disabled={!nextNode}
                  onClick={() => nextNode && openNode(nextNode.id)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-35"
                  style={{ backgroundColor: surface, color: textS }}
                >
                  <span>{nextNode ? `${nextNode.order} 下一节点` : '末尾节点'}</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>

          <p className="text-[13px] leading-relaxed" style={{ color: textS }}>
            {drilledNode.overview}
          </p>
        </div>

        {/* Layer 2 Dedicated Internal Sub-Flowchart SVG */}
        <div
          className="w-full overflow-x-auto rounded-2xl p-2.5 sm:p-3.5"
          style={{ backgroundColor: nested }}
        >
          <div className="mb-2 flex items-center gap-2 px-1">
            <Layers size={13.5} style={{ color: brand }} />
            <span className="text-xs font-extrabold" style={{ color: textP }}>
              内部详细步骤（{drilledNode.subflow.steps.length} 步）
            </span>
          </div>

          <svg
            viewBox={`0 0 1040 ${drilledNode.subflow.viewBoxHeight}`}
            className="h-auto w-full min-w-[760px] select-none"
            role="img"
            aria-label={`${spec.name} · ${drilledNode.title} 内部源码执行子流程图`}
          >
            <SvgArrowDefs prefix={`sub-${engineId}-${uid}`} brand={brand} />

            {/* Optional Parallel / Scoped Lanes */}
            {drilledNode.subflow.lanes?.map((lane) => {
              const t = toneMap[lane.tone];
              return (
                <g key={lane.id}>
                  <rect
                    x={lane.x}
                    y={lane.y}
                    width={lane.w}
                    height={lane.h}
                    rx="16"
                    fill={surface}
                    stroke={t.fg}
                    strokeWidth="1"
                    strokeDasharray="5 4"
                    strokeOpacity="0.45"
                  />
                  <text
                    x={lane.x + 14}
                    y={lane.y + 18}
                    fill={t.fg}
                    fontSize="10"
                    fontWeight="800"
                    fontFamily={FONT}
                  >
                    {lane.label}
                  </text>
                </g>
              );
            })}

            {/* Sub-flow Edges */}
            {drilledNode.subflow.edges.map((edge) => (
              <FlowEdgePath
                key={edge.id}
                edge={edge}
                markerPrefix={`sub-${engineId}-${uid}`}
                toneMap={toneMap}
                labelBgFill={nested}
              />
            ))}

            {/* Entry & Exit Portals */}
            {drilledNode.subflow.portals.map((portal) => {
              const t = toneMap[portal.tone];
              const isJumpable = Boolean(portal.targetNodeId);
              return (
                <g
                  key={portal.id}
                  role={isJumpable ? 'button' : undefined}
                  tabIndex={isJumpable ? 0 : undefined}
                  aria-label={isJumpable ? `跳转到：${portal.label}` : portal.label}
                  onClick={() => portal.targetNodeId && openNode(portal.targetNodeId)}
                  onKeyDown={(e) => {
                    if (isJumpable && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      if (portal.targetNodeId) openNode(portal.targetNodeId);
                    }
                  }}
                  style={{ cursor: isJumpable ? 'pointer' : 'default', outline: 'none' }}
                >
                  <rect
                    x={portal.x}
                    y={portal.y}
                    width={portal.w}
                    height={portal.h}
                    rx="12"
                    fill={t.soft}
                    stroke={t.fg}
                    strokeWidth={isJumpable ? 1.25 : 1}
                    strokeDasharray={portal.direction === 'in' ? '4 3' : 'none'}
                  />
                  <text
                    x={portal.x + portal.w / 2}
                    y={portal.y + (portal.sublabel ? 22 : portal.h / 2 + 4)}
                    textAnchor="middle"
                    fill={t.fg}
                    fontSize="11"
                    fontWeight="800"
                    fontFamily={FONT}
                  >
                    {portal.label}
                  </text>
                  {portal.sublabel && (
                    <text
                      x={portal.x + portal.w / 2}
                      y={portal.y + 39}
                      textAnchor="middle"
                      fill={textS}
                      fontSize="9.4"
                      fontWeight="600"
                      fontFamily={FONT}
                    >
                      {portal.sublabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Internal Sub-Step Interactive Nodes */}
            {drilledNode.subflow.steps.map((step) => {
              const isSelected = step.id === activeStep.id;
              const tone = step.tone ?? 'brand';
              const t = toneMap[tone];
              const isWideSeq = step.seq.length > 2 || /[^\x00-\x7f]/.test(step.seq);
              const pillW = isWideSeq ? 36 : 26;

              return (
                <g
                  key={step.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`子步骤 ${step.seq}：${step.title}`}
                  onClick={() => setActiveStepId(step.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveStepId(step.id);
                    }
                  }}
                  style={{ cursor: 'pointer', outline: 'none' }}
                >
                  <rect
                    x={step.x}
                    y={step.y}
                    width={step.w}
                    height={step.h}
                    rx="13"
                    fill={isSelected ? t.soft : nested}
                    stroke={isSelected ? t.fg : strongBorder}
                    strokeWidth={isSelected ? 2 : 1}
                  />

                  <rect
                    x={step.x + 10}
                    y={step.y + 10}
                    width={pillW}
                    height="20"
                    rx="6"
                    fill={isSelected ? t.fg : t.soft}
                  />
                  <text
                    x={step.x + 10 + pillW / 2}
                    y={step.y + 23.5}
                    textAnchor="middle"
                    fill={isSelected ? 'var(--color-btn-primary-text)' : t.fg}
                    fontSize="9.8"
                    fontWeight="800"
                    fontFamily={MONO}
                  >
                    {step.seq}
                  </text>

                  <text
                    x={step.x + 16 + pillW}
                    y={step.y + 24}
                    fill={textP}
                    fontSize={step.w < 190 ? '11.2' : '12'}
                    fontWeight="800"
                    fontFamily={FONT}
                  >
                    {step.title}
                  </text>

                  <text
                    x={step.x + 12}
                    y={step.y + step.h - 13}
                    fill={isSelected ? t.fg : textS}
                    fontSize={step.w < 190 ? '9.8' : '10.4'}
                    fontWeight="600"
                    fontFamily={FONT}
                  >
                    {step.symbol}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Layer 2 Sub-Step Detailed Inspector */}
        <div
          className="flex flex-col gap-4 rounded-2xl p-4 sm:p-5"
          style={{ backgroundColor: nested }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                style={{
                  backgroundColor: toneMap[activeStep.tone ?? 'brand'].soft,
                  color: toneMap[activeStep.tone ?? 'brand'].fg,
                }}
              >
                步骤 {activeStep.seq}
              </span>
              <h3 className="text-[16px] font-bold" style={{ color: textP }}>
                {activeStep.title}
              </h3>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={!prevSub}
                onClick={() => prevSub && setActiveStepId(prevSub.id)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-35"
                style={{ backgroundColor: surface, color: textS }}
              >
                <ChevronLeft size={13} />
                <span>上一步</span>
              </button>
              <button
                type="button"
                disabled={!nextSub}
                onClick={() => nextSub && setActiveStepId(nextSub.id)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-35"
                style={{ backgroundColor: surface, color: textS }}
              >
                <span>下一步</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Core Purpose (Why) + Concrete Mechanism (How) */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl p-3.5" style={{ backgroundColor: surface }}>
              <div
                className="mb-1.5 text-[12px] font-extrabold"
                style={{ color: brand }}
              >
                为什么要做这一步（解决什么问题）
              </div>
              <p className="text-[13.5px] leading-[1.75]" style={{ color: textP }}>
                {activeStep.why}
              </p>
            </div>

            <div className="rounded-xl p-3.5" style={{ backgroundColor: surface }}>
              <div
                className="mb-1.5 text-[12px] font-extrabold"
                style={{ color: textP }}
              >
                具体怎么做
              </div>
              <p className="text-[13.5px] leading-[1.75]" style={{ color: textS }}>
                {activeStep.detail}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            {/* Left: State Contract + Conditional Branches */}
            <div className="flex flex-col gap-3 lg:col-span-6">
              <div className="rounded-xl p-3.5" style={{ backgroundColor: surface }}>
                <div className="mb-2 text-[12px] font-extrabold" style={{ color: textP }}>
                  这一步读取与修改的数据
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold"
                      style={{ backgroundColor: subtle, color: textS }}
                    >
                      读取
                    </span>
                    {activeStep.reads.map((r) => (
                      <code
                        key={r}
                        className="rounded-md px-2 py-0.5 text-[11px]"
                        style={{ backgroundColor: nested, color: textP }}
                      >
                        {r}
                      </code>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold"
                      style={{ backgroundColor: brandSoft, color: brand }}
                    >
                      写入
                    </span>
                    {activeStep.writes.map((w) => (
                      <code
                        key={w}
                        className="rounded-md px-2 py-0.5 text-[11px]"
                        style={{ backgroundColor: nested, color: textP }}
                      >
                        {w}
                      </code>
                    ))}
                  </div>
                </div>
              </div>

              {activeStep.branches && activeStep.branches.length > 0 && (
                <div className="space-y-1.5">
                  <div
                    className="flex items-center gap-1.5 text-[12px] font-extrabold"
                    style={{ color: textP }}
                  >
                    <GitBranch size={12.5} style={{ color: 'var(--color-warning)' }} />
                    <span>常见分支情况</span>
                  </div>
                  <div className="space-y-1.5">
                    {activeStep.branches.map((br) => {
                      const t = branchTone[br.tone];
                      return (
                        <div
                          key={br.condition}
                          className="rounded-xl px-3 py-2 text-[12.5px] leading-relaxed"
                          style={{ backgroundColor: surface }}
                        >
                          <span
                            className="mr-1.5 inline-block rounded-md px-1.5 py-0.5 text-[10.5px] font-bold"
                            style={{ backgroundColor: t.bg, color: t.fg }}
                          >
                            {br.condition}
                          </span>
                          <span style={{ color: textS }}>{br.outcome}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Core Processing Logic */}
            <div className="flex flex-col gap-1.5 lg:col-span-6">
              <span className="text-[12px] font-extrabold" style={{ color: textP }}>
                核心处理逻辑
              </span>
              <pre
                className="flex-1 overflow-x-auto rounded-xl px-3.5 py-3 font-mono text-[11.5px] leading-[1.72]"
                style={{ backgroundColor: surface, color: textP }}
              >
                <code>{activeStep.codeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     LAYER 1: TOP-LEVEL FIXED SKELETON ARCHITECTURE BLUEPRINT
     ======================================================================== */
  return (
    <div className="surface-outer flex w-full flex-col gap-3.5 p-3.5 sm:p-5">
      {/* Top Header: Dual-Engine Switcher + Optional Trace Highlight Switcher */}
      <div
        className="flex flex-col gap-3 rounded-2xl px-4 py-3.5"
        style={{ backgroundColor: nested }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {engineSwitcher}

          <span className="text-xs font-medium" style={{ color: textM }}>
            点击任意关键节点，展开该阶段的内部详细步骤
          </span>
        </div>

        {/* Semantic Legend + Optional Trace Path Toggle (Default = All Fixed Branches Clear) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] font-semibold">
            {(
              [
                { label: spec.legendLabels.spine, color: brand, dashed: false },
                { label: spec.legendLabels.ok, color: 'var(--color-success)', dashed: false },
                { label: spec.legendLabels.warn, color: 'var(--color-warning)', dashed: true },
                { label: spec.legendLabels.danger, color: 'var(--color-danger)', dashed: true },
                { label: spec.legendLabels.muted, color: textM, dashed: true },
              ] as const
            ).map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5" style={{ color: textS }}>
                <svg width="20" height="8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="20"
                    y2="4"
                    stroke={item.color}
                    strokeWidth="2"
                    strokeDasharray={item.dashed ? '4 2.5' : 'none'}
                  />
                </svg>
                <span>{item.label}</span>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 text-[11px] font-bold"
              style={{ color: textM }}
            >
              <Route size={12} />
              <span>高亮路径：</span>
            </span>

            <button
              type="button"
              aria-pressed={activeTraceId === null}
              onClick={() => setActiveTraceId(null)}
              className="rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors"
              style={{
                backgroundColor:
                  activeTraceId === null ? 'var(--color-tab-active-bg)' : surface,
                color:
                  activeTraceId === null ? 'var(--color-tab-active-text)' : textS,
              }}
            >
              全部显示
            </button>

            {spec.traces.map((tr) => {
              const active = activeTraceId === tr.id;
              const dot = branchTone[tr.tone].fg;
              return (
                <button
                  key={tr.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTraceId(active ? null : tr.id)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--color-tab-active-bg)' : surface,
                    color: active ? 'var(--color-tab-active-text)' : textS,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dot }}
                  />
                  <span>{tr.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTrace && (
          <p
            className="rounded-xl px-3 py-2 text-[12.5px] leading-relaxed"
            style={{ backgroundColor: surface, color: textS }}
          >
            <strong style={{ color: textP }}>{activeTrace.label}：</strong>
            {activeTrace.description}
          </p>
        )}
      </div>

      {/* Main Layer 1 Interactive Architecture SVG */}
      <div
        className="w-full overflow-x-auto rounded-2xl p-2 sm:p-3.5"
        style={{ backgroundColor: nested }}
      >
        <svg
          viewBox={`0 0 ${spec.viewBoxWidth} ${spec.viewBoxHeight}`}
          className="h-auto w-full min-w-[780px] select-none"
          role="img"
          aria-label={`${spec.name} 顶层源码执行架构图：包含固定模块边界、显式判断分支、早退出口与 9 个可点击下钻的关键节点`}
        >
          <SvgArrowDefs prefix={`top-${engineId}-${uid}`} brand={brand} />

          {/* 1. Module Scope Containers */}
          {spec.scopes.map((scope) => {
            const isLoop = scope.variant === 'loop';
            const isSub = scope.variant === 'sub';
            const fill = isLoop ? surface : isSub ? nested : surface;
            const stroke = isLoop ? brand : strongBorder;
            const labelPillW = estimatePillWidth(scope.label, 10.4) + 14;

            return (
              <g key={scope.id}>
                <rect
                  x={scope.x}
                  y={scope.y}
                  width={scope.w}
                  height={scope.h}
                  rx={isLoop ? '22' : '16'}
                  fill={fill}
                  fillOpacity={isSub ? 0.55 : 0.72}
                  stroke={stroke}
                  strokeWidth={isLoop ? 1.4 : 1}
                  strokeDasharray={isLoop ? '6 4' : isSub ? '4 4' : 'none'}
                  strokeOpacity={isLoop ? 0.55 : 0.7}
                />
                <rect
                  x={scope.x + 14}
                  y={scope.y + 8}
                  width={labelPillW}
                  height="20"
                  rx="10"
                  fill={isLoop ? brandSoft : subtle}
                />
                <text
                  x={scope.x + 14 + labelPillW / 2}
                  y={scope.y + 21.5}
                  textAnchor="middle"
                  fill={isLoop ? brand : textS}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily={MONO}
                >
                  {scope.label}
                </text>

                {scope.sublabel && (
                  <text
                    x={scope.x + scope.w - 14}
                    y={scope.y + 21}
                    textAnchor="end"
                    fill={textM}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily={FONT}
                  >
                    {scope.sublabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* Subtle Divider Inside Loop Between Tool Branch & Completion Branch */}
          <line
            x1={spec.divider.x}
            y1={spec.divider.y1}
            x2={spec.divider.x}
            y2={spec.divider.y2}
            stroke={hairline}
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* 2. All Fixed Control & Lifecycle Edges */}
          {spec.edges.map((edge) => {
            const isDimmed =
              activeTrace !== null && !activeTrace.edgeIds.includes(edge.id);
            const isEmphasized =
              activeTrace !== null && activeTrace.edgeIds.includes(edge.id);
            return (
              <FlowEdgePath
                key={edge.id}
                edge={edge}
                markerPrefix={`top-${engineId}-${uid}`}
                toneMap={toneMap}
                dimmed={isDimmed}
                emphasized={isEmphasized}
                labelBgFill={nested}
              />
            );
          })}

          {/* 3. Fixed Explicit Decision Gates (Hexagonal Chamfer) */}
          {spec.diamonds.map((dm) => {
            const isDimmed =
              activeTrace !== null && !activeTrace.diamondIds.includes(dm.id);
            const t = toneMap[dm.tone];
            const ch = 18;
            const rx = Math.max(dm.rx, 92);
            const pts = [
              `${dm.cx - rx + ch},${dm.cy - dm.ry}`,
              `${dm.cx + rx - ch},${dm.cy - dm.ry}`,
              `${dm.cx + rx},${dm.cy}`,
              `${dm.cx + rx - ch},${dm.cy + dm.ry}`,
              `${dm.cx - rx + ch},${dm.cy + dm.ry}`,
              `${dm.cx - rx},${dm.cy}`,
            ].join(' ');
            return (
              <g
                key={dm.id}
                opacity={isDimmed ? 0.34 : 1}
                style={{ transition: 'opacity 180ms ease' }}
              >
                <polygon
                  points={pts}
                  fill={nested}
                  stroke={t.fg}
                  strokeWidth="1.5"
                />
                <text
                  x={dm.cx}
                  y={dm.cy - 2}
                  textAnchor="middle"
                  fill={t.fg}
                  fontSize="11.2"
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  {dm.label}
                </text>
                {dm.sublabel && (
                  <text
                    x={dm.cx}
                    y={dm.cy + 12}
                    textAnchor="middle"
                    fill={textM}
                    fontSize="8.8"
                    fontWeight="600"
                    fontFamily={MONO}
                  >
                    {dm.sublabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* 4. Fixed Terminal / Early-Return Exit Chips */}
          {spec.terminals.map((term) => {
            const isDimmed =
              activeTrace !== null && !activeTrace.terminalIds.includes(term.id);
            const t = toneMap[term.tone];
            return (
              <g
                key={term.id}
                opacity={isDimmed ? 0.34 : 1}
                style={{ transition: 'opacity 180ms ease' }}
              >
                <rect
                  x={term.x}
                  y={term.y}
                  width={term.w}
                  height={term.h}
                  rx="11"
                  fill={t.soft}
                  stroke={t.fg}
                  strokeWidth="1.15"
                  strokeDasharray="3.5 2.5"
                />
                <text
                  x={term.x + term.w / 2}
                  y={term.y + 17}
                  textAnchor="middle"
                  fill={t.fg}
                  fontSize="10.4"
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  {term.label}
                </text>
                {term.sublabel && (
                  <text
                    x={term.x + term.w / 2}
                    y={term.y + 32}
                    textAnchor="middle"
                    fill={textS}
                    fontSize="8.9"
                    fontWeight="600"
                    fontFamily={MONO}
                  >
                    {term.sublabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* 5. 9 Drillable Source-Level Key Nodes */}
          {spec.nodes.map((node) => {
            const isHovered = hoveredNodeId === node.id;
            const isDimmed =
              activeTrace !== null && !activeTrace.nodeIds.includes(node.id);
            const accent =
              node.kind === 'exit'
                ? 'var(--color-success)'
                : node.kind === 'recovery'
                  ? textS
                  : brand;
            const accentSoft =
              node.kind === 'exit'
                ? 'var(--color-success-soft)'
                : node.kind === 'recovery'
                  ? subtle
                  : brandSoft;
            const stepCount = node.subflow.steps.length;

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`进入节点 ${node.order}：${node.title}（包含 ${stepCount} 个内部子步骤）`}
                onClick={() => openNode(node.id)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId((cur) => (cur === node.id ? null : cur))}
                onFocus={() => setHoveredNodeId(node.id)}
                onBlur={() => setHoveredNodeId((cur) => (cur === node.id ? null : cur))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openNode(node.id);
                  }
                }}
                opacity={isDimmed && !isHovered ? 0.36 : 1}
                style={{ cursor: 'pointer', outline: 'none', transition: 'opacity 180ms ease' }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="14"
                  fill={isHovered ? accentSoft : nested}
                  stroke={isHovered ? accent : strongBorder}
                  strokeWidth={isHovered ? 1.85 : 1.15}
                />

                {/* Step Number Badge */}
                <rect
                  x={node.x + 12}
                  y={node.y + Math.round((node.h - 28) / 2)}
                  width="28"
                  height="28"
                  rx="8"
                  fill={isHovered ? accent : accentSoft}
                />
                <text
                  x={node.x + 26}
                  y={node.y + Math.round(node.h / 2) + 4}
                  textAnchor="middle"
                  fill={isHovered ? 'var(--color-btn-primary-text)' : accent}
                  fontSize="11"
                  fontWeight="800"
                  fontFamily={MONO}
                >
                  {node.order}
                </text>

                {/* Crisp Title */}
                <text
                  x={node.x + 50}
                  y={node.y + 24}
                  fill={textP}
                  fontSize="12.2"
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  {node.title}
                </text>

                {/* Monospace Primary Symbol */}
                <text
                  x={node.x + 50}
                  y={node.y + 44}
                  fill={isHovered ? accent : textS}
                  fontSize="10.2"
                  fontWeight="600"
                  fontFamily={MONO}
                >
                  {node.symbol}
                </text>

                {/* Drill-In Affordance Pill */}
                <rect
                  x={node.x + node.w - 66}
                  y={node.y + Math.round((node.h - 24) / 2)}
                  width="54"
                  height="24"
                  rx="12"
                  fill={isHovered ? accent : surface}
                />
                <text
                  x={node.x + node.w - 39}
                  y={node.y + Math.round(node.h / 2) + 3.5}
                  textAnchor="middle"
                  fill={isHovered ? 'var(--color-btn-primary-text)' : accent}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  {stepCount} 步 ↗
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Hover Preview Strip */}
      <div
        className="flex min-h-[44px] flex-wrap items-center rounded-2xl px-4 py-3"
        style={{ backgroundColor: nested }}
      >
        {hoveredNode ? (
          <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
            <span
              className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-extrabold"
              style={{ backgroundColor: brandSoft, color: brand }}
            >
              节点 {hoveredNode.order}
            </span>
            <span className="font-bold" style={{ color: textP }}>
              {hoveredNode.title}
            </span>
            <span style={{ color: textS }}>— {hoveredNode.brief}</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-[12.5px]" style={{ color: textS }}>
            <Layers size={14} style={{ color: brand }} />
            <span>
              点击图中任意带 <strong style={{ color: brand }}>「N 步 ↗」</strong> 的节点，查看该阶段的
              <strong style={{ color: textP }}>内部详细步骤</strong>（{spec.name} · 共 {spec.nodes.length} 个核心节点 · {totalSubSteps} 个步骤）。
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
