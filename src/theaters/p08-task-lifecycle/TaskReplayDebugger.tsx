import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Database,
  Layers,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { FlowDebuggerMap } from './FlowDebuggerMap';
import {
  REPLAY_FRAMES,
  type ConsoleEvent,
  type ContextBlock,
  type DiskLogLine,
  type EngineId,
} from './traceData';

type InspectorTab = 'context' | 'disk' | 'mechanism';

const TONE_STYLE = {
  ok: { fg: 'var(--color-success)', bg: 'var(--color-success-soft)' },
  warn: { fg: 'var(--color-warning)', bg: 'var(--color-warning-soft)' },
  danger: { fg: 'var(--color-danger)', bg: 'var(--color-danger-soft)' },
  accent: { fg: 'var(--color-accent)', bg: 'var(--color-accent-soft)' },
  neutral: { fg: 'var(--color-text-secondary)', bg: 'var(--color-bg-surface)' },
} as const;

const VISIBILITY_META: Record<
  DiskLogLine['visibility'],
  { label: string; fg: string; bg: string }
> = {
  model: {
    label: '发给模型',
    fg: 'var(--color-success)',
    bg: 'var(--color-success-soft)',
  },
  'log-only': {
    label: '仅存日志',
    fg: 'var(--color-text-muted)',
    bg: 'var(--color-bg-surface)',
  },
  shadowed: {
    label: '仅界面可见',
    fg: 'var(--color-warning)',
    bg: 'var(--color-warning-soft)',
  },
  repaired: {
    label: '恢复补齐',
    fg: 'var(--color-accent)',
    bg: 'var(--color-accent-soft)',
  },
};

function contextStatusStyle(status: ContextBlock['status'], engine: EngineId) {
  if (status === 'cached') {
    return {
      bar: 'var(--color-success)',
      bg: 'var(--color-success-soft)',
      fg: 'var(--color-success)',
      tag: '前缀缓存',
    };
  }
  if (status === 'new') {
    const brand =
      engine === 'claude-code' ? 'var(--color-brand-claude)' : 'var(--color-brand-deepseek)';
    const soft =
      engine === 'claude-code'
        ? 'var(--color-brand-claude-soft)'
        : 'var(--color-brand-deepseek-soft)';
    return {
      bar: brand,
      bg: soft,
      fg: brand,
      tag: '本步新增',
    };
  }
  if (status === 'replaced') {
    return {
      bar: 'var(--color-text-muted)',
      bg: 'var(--color-bg-surface)',
      fg: 'var(--color-text-muted)',
      tag: '已替换',
    };
  }
  return {
    bar: 'var(--color-text-muted)',
    bg: 'var(--color-bg-surface)',
    fg: 'var(--color-text-muted)',
    tag: '跳过',
  };
}

function ConsoleEventCard({
  ev,
  engine,
  stepNumber,
}: {
  ev: ConsoleEvent;
  engine: EngineId;
  stepNumber?: number;
}) {
  const brandColor =
    engine === 'claude-code' ? 'var(--color-brand-claude)' : 'var(--color-brand-deepseek)';
  const brandSoft =
    engine === 'claude-code'
      ? 'var(--color-brand-claude-soft)'
      : 'var(--color-brand-deepseek-soft)';

  const roleBar =
    ev.role === 'user'
      ? 'var(--color-text-primary)'
      : ev.role === 'assistant'
        ? brandColor
        : ev.role === 'terminal'
          ? 'var(--color-warning)'
          : ev.role === 'diff'
            ? 'var(--color-success)'
            : 'var(--color-text-muted)';

  const badgeTone = ev.badgeTone ? TONE_STYLE[ev.badgeTone] : { fg: brandColor, bg: brandSoft };

  return (
    <div
      className="rounded-xl p-3"
      style={{ backgroundColor: 'var(--color-bg-surface)' }}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="flex min-w-0 items-center gap-2">
          {stepNumber !== undefined ? (
            <span
              className="font-mono-num inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold"
              style={{ backgroundColor: brandSoft, color: brandColor }}
            >
              0{stepNumber}
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: roleBar }}
            />
          )}
          <span
            className="text-[12px] font-bold leading-snug"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {ev.label}
          </span>
        </div>
        {ev.badge && (
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{ color: badgeTone.fg, backgroundColor: badgeTone.bg }}
          >
            {ev.badge}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {ev.lines.map((line, idx) => {
          const isDel = ev.role === 'diff' && line.startsWith('- ');
          const isAdd = ev.role === 'diff' && line.startsWith('+ ');
          const isMono =
            ev.role === 'diff' ||
            ev.role === 'terminal' ||
            ev.role === 'assistant' ||
            ev.role === 'tool';

          return (
            <div
              key={`${idx}-${line.slice(0, 18)}`}
              className={`rounded-lg px-2.5 py-1.5 text-[12px] leading-relaxed ${
                isMono ? 'font-mono break-words' : ''
              }`}
              style={{
                backgroundColor: isDel
                  ? 'var(--color-danger-soft)'
                  : isAdd
                    ? 'var(--color-success-soft)'
                    : 'var(--color-bg-nested)',
                color: isDel
                  ? 'var(--color-danger)'
                  : isAdd
                    ? 'var(--color-success)'
                    : 'var(--color-text-primary)',
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {ev.why && (
        <div className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-relaxed">
          <span
            className="mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: 'var(--color-accent-soft)',
              color: 'var(--color-accent)',
            }}
          >
            目的
          </span>
          <span style={{ color: 'var(--color-text-secondary)' }}>{ev.why}</span>
        </div>
      )}
    </div>
  );
}

export function TaskReplayDebugger() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [engine, setEngine] = useState<EngineId>('claude-code');
  const [scenarioByFrame, setScenarioByFrame] = useState<Record<number, string>>({});
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('context');

  const frame = REPLAY_FRAMES[frameIndex];
  const activeScenarioId = scenarioByFrame[frameIndex] ?? frame.scenarios[0].id;
  const scenario =
    frame.scenarios.find((s) => s.id === activeScenarioId) ?? frame.scenarios[0];
  const snap = scenario.engines[engine];

  const brandColor =
    engine === 'claude-code' ? 'var(--color-brand-claude)' : 'var(--color-brand-deepseek)';
  const brandSoft =
    engine === 'claude-code'
      ? 'var(--color-brand-claude-soft)'
      : 'var(--color-brand-deepseek-soft)';
  const otherEngine: EngineId =
    engine === 'claude-code' ? 'deepseek-harness' : 'claude-code';
  const otherEngineName =
    otherEngine === 'claude-code' ? 'Claude Code' : 'DeepSeek Harness';

  const handleSelectScenario = (scenarioId: string) => {
    setScenarioByFrame((prev) => ({ ...prev, [frameIndex]: scenarioId }));
  };

  const canPrev = frameIndex > 0;
  const canNext = frameIndex < REPLAY_FRAMES.length - 1;

  const isParallelCases = snap.consoleEvents.some((e) =>
    /^(情况|时机|场景)\s*[AB]/.test(e.label),
  );
  const showSequence = !isParallelCases && snap.consoleEvents.length > 1;

  return (
    <div className="surface-outer flex w-full flex-col gap-3.5 p-3.5 sm:p-4">
      {/* Top Debugger Control Bar: Engine Switcher + Step Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5"
        style={{ backgroundColor: 'var(--color-bg-nested)' }}
      >
        <div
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
            const active = engine === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setEngine(item.id)}
                className="rounded-full px-3.5 py-1 text-xs font-bold transition-colors"
                style={{
                  backgroundColor: active ? item.bg : 'transparent',
                  color: active ? item.fg : 'var(--color-text-secondary)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={frameIndex === 0}
            onClick={() => setFrameIndex(0)}
            title="回到第 1 步"
            aria-label="重置到第 1 步"
            className="inline-flex items-center justify-center rounded-full p-1.5 transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => setFrameIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-primary)',
            }}
          >
            <ChevronLeft size={14} />
            <span>上一步</span>
          </button>
          <span
            className="font-mono-num px-1.5 text-xs font-bold"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {frameIndex + 1} / {REPLAY_FRAMES.length}
          </span>
          <button
            type="button"
            disabled={!canNext}
            onClick={() =>
              setFrameIndex((i) => Math.min(REPLAY_FRAMES.length - 1, i + 1))
            }
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              backgroundColor: 'var(--color-btn-primary-bg)',
              color: 'var(--color-btn-primary-text)',
            }}
          >
            <span>下一步</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Main Split Debugger: 50/50 Width & Equal Height */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:items-stretch">
        {/* LEFT COLUMN (50%): Interactive Step-by-Step Flowchart */}
        <div className="h-full">
          <FlowDebuggerMap
            frames={REPLAY_FRAMES}
            frameIndex={frameIndex}
            engine={engine}
            scenarioId={scenario.id}
            onSelectFrame={setFrameIndex}
          />
        </div>

        {/* RIGHT COLUMN (50%): Current Breakpoint Detail Inspector */}
        <div className="flex h-full flex-col gap-3.5">
          {/* Card 1: Current Breakpoint Title + Scenario Pills */}
          <div
            className="flex flex-col gap-2.5 rounded-2xl px-4 py-3"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono-num rounded-full px-2 py-0.5 text-[10.5px] font-extrabold"
                  style={{ backgroundColor: brandSoft, color: brandColor }}
                >
                  断点 {frame.code}
                </span>
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {frame.shortTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setEngine(otherEngine)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-opacity hover:opacity-80"
                style={{
                  backgroundColor:
                    otherEngine === 'claude-code'
                      ? 'var(--color-brand-claude-soft)'
                      : 'var(--color-brand-deepseek-soft)',
                  color:
                    otherEngine === 'claude-code'
                      ? 'var(--color-brand-claude)'
                      : 'var(--color-brand-deepseek)',
                }}
              >
                <ArrowLeftRight size={11} />
                <span>切到 {otherEngineName}</span>
              </button>
            </div>

            <h3
              className="text-[15px] font-bold leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {frame.fullTitle}
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              {frame.scenarios.map((sc) => {
                const selected = sc.id === scenario.id;
                const dot = TONE_STYLE[sc.tone].fg;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectScenario(sc.id)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--color-tab-active-bg)'
                        : 'var(--color-bg-surface)',
                      color: selected
                        ? 'var(--color-tab-active-text)'
                        : 'var(--color-text-secondary)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: dot }}
                    />
                    <span>{sc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Execution Process (Live Actions at This Step) */}
          <div
            className="flex flex-col gap-2.5 rounded-2xl p-3.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal size={14} style={{ color: brandColor }} />
                <span
                  className="text-[12.5px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  执行过程
                </span>
              </div>
              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {showSequence ? '本步按顺序执行' : '本步执行现场'}
              </span>
            </div>

            <div className="flex flex-col">
              {snap.consoleEvents.map((ev, idx) => (
                <div key={`${ev.label}-${idx}`} className="flex flex-col">
                  <ConsoleEventCard
                    ev={ev}
                    engine={engine}
                    stepNumber={showSequence ? idx + 1 : undefined}
                  />
                  {showSequence && idx < snap.consoleEvents.length - 1 && (
                    <div
                      className="flex items-center justify-center py-1"
                      aria-hidden="true"
                    >
                      <ArrowDown
                        size={14}
                        style={{ color: brandColor, opacity: 0.7 }}
                      />
                    </div>
                  )}
                  {!showSequence && idx < snap.consoleEvents.length - 1 && (
                    <div className="h-2.5" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Tabbed State Inspector (fills remaining height to stay aligned with left) */}
          <div
            className="flex flex-1 flex-col gap-3 rounded-2xl p-3.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {/* Borderless Segmented Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="当前步骤状态视图切换"
                className="inline-flex flex-wrap items-center gap-1 rounded-full p-1"
                style={{ backgroundColor: 'var(--color-tab-track)' }}
              >
                {(
                  [
                    {
                      id: 'context',
                      label: 'API 上下文',
                      icon: Layers,
                      iconColor: 'var(--color-success)',
                    },
                    {
                      id: 'disk',
                      label: '磁盘日志',
                      icon: Database,
                      iconColor: 'var(--color-accent)',
                    },
                    {
                      id: 'mechanism',
                      label: '原理解读与源码',
                      icon: BookOpen,
                      iconColor: brandColor,
                    },
                  ] as const
                ).map((tab) => {
                  const active = inspectorTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setInspectorTab(tab.id)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--color-tab-active-bg)'
                          : 'transparent',
                        color: active
                          ? 'var(--color-tab-active-text)'
                          : 'var(--color-text-secondary)',
                      }}
                    >
                      <Icon
                        size={12.5}
                        style={{
                          color: active ? 'var(--color-tab-active-text)' : tab.iconColor,
                        }}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {inspectorTab === 'context'
                  ? '大模型能看到什么'
                  : inspectorTab === 'disk'
                    ? '硬盘实际存了什么'
                    : '为什么这样设计'}
              </span>
            </div>

            {/* TAB 1: API Request Context */}
            {inspectorTab === 'context' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                    style={{
                      backgroundColor: 'var(--color-bg-surface)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {snap.modelCallCount}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                    style={{
                      backgroundColor: TONE_STYLE[snap.cacheTone].bg,
                      color: TONE_STYLE[snap.cacheTone].fg,
                    }}
                  >
                    {snap.cacheStatus}
                  </span>
                </div>

                {/* Segmented KV Cache Strip */}
                <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full">
                  {snap.contextBlocks.map((blk, i) => {
                    const st = contextStatusStyle(blk.status, engine);
                    return (
                      <div
                        key={`${blk.label}-${i}`}
                        className="h-full flex-1 rounded-full transition-colors"
                        style={{
                          backgroundColor: st.bar,
                          opacity:
                            blk.status === 'replaced' || blk.status === 'skipped' ? 0.35 : 0.88,
                        }}
                        title={`${blk.label} (${st.tag})`}
                      />
                    );
                  })}
                </div>

                {/* Concrete Context Block List */}
                <div className="space-y-1.5">
                  {snap.contextBlocks.map((blk, i) => {
                    const st = contextStatusStyle(blk.status, engine);
                    const muted = blk.status === 'replaced' || blk.status === 'skipped';
                    return (
                      <div
                        key={`${blk.label}-${i}`}
                        className="rounded-xl px-3 py-2"
                        style={{
                          backgroundColor: 'var(--color-bg-surface)',
                          opacity: muted ? 0.62 : 1,
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="font-mono text-[12px] font-bold"
                            style={{
                              color: 'var(--color-text-primary)',
                              textDecoration: muted ? 'line-through' : 'none',
                            }}
                          >
                            {blk.label}
                          </span>
                          <span
                            className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ color: st.fg, backgroundColor: st.bg }}
                          >
                            {st.tag}
                          </span>
                        </div>
                        <div
                          className="mt-0.5 text-[12px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {blk.detail}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Disk Persistent Log */}
            {inspectorTab === 'disk' && (
              <div className="space-y-2">
                <div
                  className="font-mono text-[11px]"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {snap.diskFileLabel}
                </div>

                <div className="space-y-1.5">
                  {snap.diskLogs.map((log, i) => {
                    const vis = VISIBILITY_META[log.visibility];
                    return (
                      <div
                        key={`${log.id}-${i}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px]"
                        style={{ backgroundColor: 'var(--color-bg-surface)' }}
                      >
                        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span
                            className="font-mono text-[11px] font-bold"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            {log.id}
                          </span>
                          <span
                            className="font-mono text-[11.5px] font-bold"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            {log.eventType}
                          </span>
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            {log.summary}
                          </span>
                        </div>
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{ color: vis.fg, backgroundColor: vis.bg }}
                        >
                          {vis.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Mechanism, Engine Contrast & Watch-out */}
            {inspectorTab === 'mechanism' && (
              <div className="space-y-2.5 text-[13px] leading-[1.75]">
                <div
                  className="rounded-xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div
                    className="mb-1 text-[11.5px] font-bold"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    这一步发生了什么
                  </div>
                  <p style={{ color: 'var(--color-text-secondary)' }}>
                    {snap.whatHappened}
                  </p>
                </div>

                <div
                  className="rounded-xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div
                    className="mb-1 text-[11.5px] font-bold"
                    style={{ color: brandColor }}
                  >
                    {engine === 'claude-code' ? 'Claude Code 源码机制' : 'DeepSeek Harness 源码机制'}
                  </div>
                  <p style={{ color: 'var(--color-text-secondary)' }}>
                    {snap.engineMechanism}
                  </p>
                </div>

                <div
                  className="rounded-xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="text-[11.5px] font-bold"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      对照 {otherEngineName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEngine(otherEngine)}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold transition-opacity hover:opacity-80"
                      style={{
                        backgroundColor:
                          otherEngine === 'claude-code'
                            ? 'var(--color-brand-claude-soft)'
                            : 'var(--color-brand-deepseek-soft)',
                        color:
                          otherEngine === 'claude-code'
                            ? 'var(--color-brand-claude)'
                            : 'var(--color-brand-deepseek)',
                      }}
                    >
                      <ArrowLeftRight size={10.5} />
                      <span>切到 {otherEngineName}</span>
                    </button>
                  </div>
                  <p style={{ color: 'var(--color-text-secondary)' }}>
                    {snap.otherEngineContrast}
                  </p>
                </div>

                <div
                  className="rounded-xl px-3 py-2.5 text-[12.5px]"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <strong style={{ color: 'var(--color-text-primary)' }}>关键提醒：</strong>
                  {snap.watchOut}
                </div>

                {/* Compact Runtime Metrics */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {snap.runtimeStats.map((st) => {
                    const t = TONE_STYLE[st.tone ?? 'neutral'];
                    return (
                      <div
                        key={st.label}
                        className="rounded-xl px-3 py-2"
                        style={{ backgroundColor: 'var(--color-bg-surface)' }}
                      >
                        <div
                          className="text-[10.5px] font-semibold"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {st.label}
                        </div>
                        <div
                          className="mt-0.5 text-[12px] font-bold"
                          style={{ color: t.fg }}
                        >
                          {st.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
