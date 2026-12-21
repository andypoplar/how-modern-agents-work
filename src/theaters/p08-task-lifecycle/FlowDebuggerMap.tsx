import type { EngineId, ReplayFrame } from './traceData';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

const NODE_SUBTITLES: Record<number, Record<EngineId, string>> = {
  0: {
    'claude-code': 'QueryEngine · 锁定静态前缀',
    'deepseek-harness': '持久化 Inbox · ToolStep 快照',
  },
  1: {
    'claude-code': '流式提前并行 · readFileCache',
    'deepseek-harness': '先 settle 落盘 · 10 并发池',
  },
  2: {
    'claude-code': '串行写 · PreToolUse 可改参',
    'deepseek-harness': '串行写 · 冻结参数 + guard',
  },
  3: {
    'claude-code': 'OS 沙箱 · 413 被动压缩',
    'deepseek-harness': 'ctx.subprocess · attempt 隔离',
  },
  4: {
    'claude-code': '核查 6 项继续点 · 存 JSONL',
    'deepseek-harness': 'turn-stopping · 写 turn/end',
  },
  5: {
    'claude-code': '沿 parentUuid 链路恢复',
    'deepseek-harness': 'open() 补断口 + maintenance',
  },
};

const NODE_Y = [18, 128, 214, 300, 408, 498] as const;
const NODE_X = 56;
const NODE_W = 224;
const NODE_H = 56;
const CENTER_X = NODE_X + NODE_W / 2; // 168

interface FlowDebuggerMapProps {
  frames: ReplayFrame[];
  frameIndex: number;
  engine: EngineId;
  scenarioId: string;
  onSelectFrame: (index: number) => void;
}

export function FlowDebuggerMap({
  frames,
  frameIndex,
  engine,
  scenarioId,
  onSelectFrame,
}: FlowDebuggerMapProps) {
  const brand =
    engine === 'claude-code' ? 'var(--color-brand-claude)' : 'var(--color-brand-deepseek)';
  const brandSoft =
    engine === 'claude-code'
      ? 'var(--color-brand-claude-soft)'
      : 'var(--color-brand-deepseek-soft)';
  const surface = 'var(--color-bg-surface)';
  const nested = 'var(--color-bg-nested)';
  const textP = 'var(--color-text-primary)';
  const textS = 'var(--color-text-secondary)';
  const textM = 'var(--color-text-muted)';
  const success = 'var(--color-success)';
  const successSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const danger = 'var(--color-danger)';
  const accent = 'var(--color-accent)';

  // Live branch / loop highlights driven by current frame + scenario
  const isLocalCmdBypass = frameIndex === 0 && scenarioId === 'local-cmd';
  const isSerialReadLoop = frameIndex === 1 && scenarioId === 'serial-3';
  const isTestFixLoop = frameIndex === 3 && scenarioId === 'test-loop';
  const isApiRetryLoop = frameIndex === 3 && scenarioId === 'api-error';
  const isHookLoopBack = frameIndex === 4 && scenarioId === 'pullback';
  const isInterruptPath = frameIndex === 5;

  const isMainEdgeReached = (edgeIndex: number) => {
    if (isInterruptPath || isLocalCmdBypass) return false;
    return frameIndex > edgeIndex;
  };

  const edgeColor = (reached: boolean) => (reached ? brand : textM);
  const edgeOpacity = (reached: boolean) => (reached ? 0.92 : 0.32);

  return (
    <div
      className="flex h-full flex-col gap-2.5 rounded-2xl p-3.5"
      style={{ backgroundColor: nested }}
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-[12.5px] font-bold" style={{ color: textP }}>
          执行流程图
        </span>
        <span className="text-[11px] font-medium" style={{ color: textM }}>
          点击任意节点跳转断点
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <svg
          viewBox="0 0 388 568"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Agent 单步调试执行流程图：点击任意阶段节点切换右侧详情"
        >
        <defs>
          <marker
            id="flow-arrow-muted"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={textM} opacity="0.55" />
          </marker>
          <marker
            id="flow-arrow-brand"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={brand} />
          </marker>
          <marker
            id="flow-arrow-warn"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={warn} />
          </marker>
          <marker
            id="flow-arrow-accent"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={accent} />
          </marker>
          <marker
            id="flow-arrow-danger"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0.5 1 L 7 4 L 0.5 7 z" fill={danger} />
          </marker>
        </defs>

        {/* Agent Main Loop Enclosure (wrapping steps 02, 03, 04) */}
        <rect
          x="40"
          y="96"
          width="256"
          height="276"
          rx="18"
          fill={surface}
          opacity="0.72"
        />
        <rect
          x="52"
          y="104"
          width="116"
          height="18"
          rx="9"
          fill={brandSoft}
          opacity={frameIndex >= 1 && frameIndex <= 3 ? 1 : 0.65}
        />
        <text
          x="110"
          y="116.5"
          textAnchor="middle"
          fill={brand}
          fontSize="9.5"
          fontWeight="800"
          fontFamily={FONT}
        >
          Agent 主循环 (while)
        </text>

        {/* Primary Vertical Spine Arrows: 01→02, 02→03, 03→04, 04→05 */}
        {[
          { y1: NODE_Y[0] + NODE_H, y2: NODE_Y[1] - 4, edgeIdx: 0 },
          { y1: NODE_Y[1] + NODE_H, y2: NODE_Y[2] - 4, edgeIdx: 1 },
          { y1: NODE_Y[2] + NODE_H, y2: NODE_Y[3] - 4, edgeIdx: 2 },
          { y1: NODE_Y[3] + NODE_H, y2: NODE_Y[4] - 4, edgeIdx: 3 },
        ].map((seg) => {
          const reached = isMainEdgeReached(seg.edgeIdx);
          return (
            <line
              key={seg.edgeIdx}
              x1={CENTER_X}
              y1={seg.y1}
              x2={CENTER_X}
              y2={seg.y2}
              stroke={edgeColor(reached)}
              strokeWidth={reached ? 2 : 1.5}
              strokeOpacity={edgeOpacity(reached)}
              markerEnd={reached ? 'url(#flow-arrow-brand)' : 'url(#flow-arrow-muted)'}
            />
          );
        })}

        {/* RIGHT OUTER BYPASS (x=372): Local command (/clear or /compact) skipping main loop */}
        <path
          d={`M ${NODE_X + NODE_W} ${NODE_Y[0] + 28} L 364 ${NODE_Y[0] + 28} Q 372 ${NODE_Y[0] + 28} 372 ${NODE_Y[0] + 36} L 372 ${NODE_Y[4] + 20} Q 372 ${NODE_Y[4] + 28} 364 ${NODE_Y[4] + 28} L ${NODE_X + NODE_W + 5} ${NODE_Y[4] + 28}`}
          fill="none"
          stroke={isLocalCmdBypass ? accent : textM}
          strokeWidth={isLocalCmdBypass ? 2.1 : 1.25}
          strokeDasharray={isLocalCmdBypass ? 'none' : '4 3'}
          strokeOpacity={isLocalCmdBypass ? 0.95 : 0.28}
          markerEnd={isLocalCmdBypass ? 'url(#flow-arrow-accent)' : 'url(#flow-arrow-muted)'}
        />
        <text
          x="366"
          y="78"
          textAnchor="end"
          fill={isLocalCmdBypass ? accent : textM}
          fontSize="9"
          fontWeight={isLocalCmdBypass ? '800' : '600'}
          opacity={isLocalCmdBypass ? 1 : 0.58}
          fontFamily={FONT}
        >
          本地命令
        </text>
        <text
          x="366"
          y="90"
          textAnchor="end"
          fill={isLocalCmdBypass ? accent : textM}
          fontSize="9"
          fontWeight={isLocalCmdBypass ? '800' : '600'}
          opacity={isLocalCmdBypass ? 1 : 0.58}
          fontFamily={FONT}
        >
          跳过循环
        </text>

        {/* RIGHT INNER LOOP 1 (x=330): Serial dependent read loop on 02 */}
        <path
          d={`M ${NODE_X + NODE_W} ${NODE_Y[1] + 18} L 322 ${NODE_Y[1] + 18} Q 330 ${NODE_Y[1] + 18} 330 ${NODE_Y[1] + 26} L 330 ${NODE_Y[1] + 34} Q 330 ${NODE_Y[1] + 42} 322 ${NODE_Y[1] + 42} L ${NODE_X + NODE_W + 5} ${NODE_Y[1] + 42}`}
          fill="none"
          stroke={isSerialReadLoop ? warn : textM}
          strokeWidth={isSerialReadLoop ? 2.1 : 1.2}
          strokeDasharray={isSerialReadLoop ? 'none' : '3 3'}
          strokeOpacity={isSerialReadLoop ? 0.95 : 0.28}
          markerEnd={isSerialReadLoop ? 'url(#flow-arrow-warn)' : 'url(#flow-arrow-muted)'}
        />
        <text
          x="336"
          y={NODE_Y[1] + 28}
          fill={isSerialReadLoop ? warn : textM}
          fontSize="8.8"
          fontWeight={isSerialReadLoop ? '800' : '600'}
          opacity={isSerialReadLoop ? 1 : 0.58}
          fontFamily={FONT}
        >
          串行
        </text>
        <text
          x="336"
          y={NODE_Y[1] + 39}
          fill={isSerialReadLoop ? warn : textM}
          fontSize="8.8"
          fontWeight={isSerialReadLoop ? '800' : '600'}
          opacity={isSerialReadLoop ? 1 : 0.58}
          fontFamily={FONT}
        >
          再读
        </text>

        {/* RIGHT INNER LOOP 2 (x=330): Test fail -> Loop back from 04 to 03 */}
        <path
          d={`M ${NODE_X + NODE_W} ${NODE_Y[3] + 24} L 322 ${NODE_Y[3] + 24} Q 330 ${NODE_Y[3] + 24} 330 ${NODE_Y[3] + 16} L 330 ${NODE_Y[2] + 36} Q 330 ${NODE_Y[2] + 28} 322 ${NODE_Y[2] + 28} L ${NODE_X + NODE_W + 5} ${NODE_Y[2] + 28}`}
          fill="none"
          stroke={isTestFixLoop || isApiRetryLoop ? warn : textM}
          strokeWidth={isTestFixLoop || isApiRetryLoop ? 2.2 : 1.3}
          strokeOpacity={isTestFixLoop || isApiRetryLoop ? 0.95 : 0.35}
          markerEnd={
            isTestFixLoop || isApiRetryLoop ? 'url(#flow-arrow-warn)' : 'url(#flow-arrow-muted)'
          }
        />
        <text
          x="336"
          y={NODE_Y[2] + 74}
          fill={isTestFixLoop || isApiRetryLoop ? warn : textM}
          fontSize="9"
          fontWeight={isTestFixLoop || isApiRetryLoop ? '800' : '600'}
          opacity={isTestFixLoop || isApiRetryLoop ? 1 : 0.62}
          fontFamily={FONT}
        >
          {isApiRetryLoop ? '重试' : '失败'}
        </text>
        <text
          x="336"
          y={NODE_Y[2] + 86}
          fill={isTestFixLoop || isApiRetryLoop ? warn : textM}
          fontSize="9"
          fontWeight={isTestFixLoop || isApiRetryLoop ? '800' : '600'}
          opacity={isTestFixLoop || isApiRetryLoop ? 1 : 0.62}
          fontFamily={FONT}
        >
          {isApiRetryLoop ? '恢复' : '返修'}
        </text>

        {/* LEFT INNER LOOP-BACK (x=28): Hook / truncation from 05 back into Main Loop */}
        <path
          d={`M ${NODE_X} ${NODE_Y[4] + 28} L 35 ${NODE_Y[4] + 28} Q 28 ${NODE_Y[4] + 28} 28 ${NODE_Y[4] + 20} L 28 ${NODE_Y[2] + 36} Q 28 ${NODE_Y[2] + 28} 35 ${NODE_Y[2] + 28} L ${NODE_X - 5} ${NODE_Y[2] + 28}`}
          fill="none"
          stroke={isHookLoopBack ? warn : textM}
          strokeWidth={isHookLoopBack ? 2.2 : 1.25}
          strokeDasharray={isHookLoopBack ? 'none' : '4 3'}
          strokeOpacity={isHookLoopBack ? 0.95 : 0.3}
          markerEnd={isHookLoopBack ? 'url(#flow-arrow-warn)' : 'url(#flow-arrow-muted)'}
        />
        <rect x="17" y="382" width="22" height="16" rx="5" fill={nested} />
        <text
          x="28"
          y="393"
          textAnchor="middle"
          fill={isHookLoopBack ? warn : textM}
          fontSize="8.6"
          fontWeight={isHookLoopBack ? '800' : '600'}
          opacity={isHookLoopBack ? 1 : 0.6}
          fontFamily={FONT}
        >
          续跑
        </text>

        {/* LEFT OUTER INTERRUPT RAIL (x=12): Any mid-loop step -> 06 Interrupt & Recovery */}
        <path
          d={`M 40 ${NODE_Y[3] + 28} L 18 ${NODE_Y[3] + 28} Q 12 ${NODE_Y[3] + 28} 12 ${NODE_Y[3] + 36} L 12 ${NODE_Y[5] + 20} Q 12 ${NODE_Y[5] + 28} 20 ${NODE_Y[5] + 28} L ${NODE_X - 5} ${NODE_Y[5] + 28}`}
          fill="none"
          stroke={isInterruptPath ? danger : textM}
          strokeWidth={isInterruptPath ? 2.2 : 1.2}
          strokeDasharray="4 3"
          strokeOpacity={isInterruptPath ? 0.95 : 0.25}
          markerEnd={isInterruptPath ? 'url(#flow-arrow-danger)' : 'url(#flow-arrow-muted)'}
        />

        {/* Subtle label separating normal end (05) from side interrupt/crash (06) */}
        <text
          x={CENTER_X}
          y="486"
          textAnchor="middle"
          fill={isInterruptPath ? danger : textM}
          fontSize="9.2"
          fontWeight="700"
          opacity={isInterruptPath ? 0.95 : 0.65}
          fontFamily={FONT}
        >
          随时可能触发 · 异常与恢复路径
        </text>

        {/* 6 Interactive Flowchart Nodes */}
        {frames.map((f, idx) => {
          const y = NODE_Y[idx];
          const active = idx === frameIndex;
          const visited = !isInterruptPath && idx < frameIndex && idx < 5;
          const isExceptionNode = idx === 5;

          const nodeAccent = isExceptionNode ? danger : brand;
          const nodeSoft = isExceptionNode ? 'var(--color-danger-soft)' : brandSoft;

          const cardFill = active ? nodeSoft : surface;
          const badgeFill = active
            ? nodeAccent
            : visited
              ? successSoft
              : nested;
          const badgeText = active
            ? 'var(--color-btn-primary-text)'
            : visited
              ? success
              : textM;

          return (
            <g
              key={f.code}
              role="button"
              tabIndex={0}
              aria-current={active ? 'step' : undefined}
              aria-label={`跳至第 ${idx + 1} 步：${f.shortTitle}`}
              onClick={() => onSelectFrame(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectFrame(idx);
                }
              }}
              style={{ cursor: 'pointer', outline: 'none' }}
            >
              <rect
                x={NODE_X}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="13"
                fill={cardFill}
              />

              {/* Active inner left breakpoint indicator bar (never touches arrows) */}
              {active && (
                <rect
                  x={NODE_X + 4}
                  y={y + 11}
                  width="3.5"
                  height={NODE_H - 22}
                  rx="1.75"
                  fill={nodeAccent}
                />
              )}

              {/* Step Number / Check Badge */}
              <rect
                x={NODE_X + 14}
                y={y + 15}
                width="26"
                height="26"
                rx="8"
                fill={badgeFill}
              />
              <text
                x={NODE_X + 27}
                y={y + 32}
                textAnchor="middle"
                fill={badgeText}
                fontSize="10.5"
                fontWeight="800"
                fontFamily={MONO}
              >
                {visited ? '✓' : f.code}
              </text>

              {/* Node Title */}
              <text
                x={NODE_X + 49}
                y={y + 25}
                fill={active ? textP : textS}
                fontSize="12.2"
                fontWeight="800"
                fontFamily={FONT}
              >
                {f.shortTitle}
              </text>

              {/* Active Playhead Tag */}
              {active && (
                <text
                  x={NODE_X + NODE_W - 11}
                  y={y + 24}
                  textAnchor="end"
                  fill={nodeAccent}
                  fontSize="9.2"
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  ▶ 当前
                </text>
              )}

              {/* Engine-specific Live Micro-Subtitle */}
              <text
                x={NODE_X + 49}
                y={y + 42}
                fill={active ? nodeAccent : textM}
                fontSize="9.8"
                fontWeight={active ? '700' : '500'}
                fontFamily={FONT}
              >
                {NODE_SUBTITLES[idx][engine]}
              </text>
            </g>
          );
        })}
        </svg>
      </div>
    </div>
  );
}
