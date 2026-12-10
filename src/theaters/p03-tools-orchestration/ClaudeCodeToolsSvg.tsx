import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface ClaudeCodeToolsSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function ClaudeCodeToolsSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: ClaudeCodeToolsSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-tool-arrow-${uid}`;
  const arrowMutedId = `cc-tool-arrow-muted-${uid}`;

  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';
  const clickable = Boolean(onSelectNode);

  const handleClick = (order: number, id: string) => {
    if (onSelectNode && isVisible(order)) {
      onSelectNode(order, id);
    }
  };

  const nodeTransition = (shown: boolean, extraDelay = 0) => ({
    duration: shown ? 0.7 : 0.35,
    delay: shown ? extraDelay : 0,
    ease: EASE_SOFT,
  });

  const pathTransition = (shown: boolean, duration = 0.65) => ({
    duration: shown ? duration : 0.3,
    ease: EASE_SOFT,
  });

  const nodeInteractiveStyle = (order: number) => ({
    cursor: clickable && isVisible(order) ? 'pointer' : 'default',
    pointerEvents: (clickable && isVisible(order) ? 'auto' : 'none') as 'auto' | 'none',
  });

  const nodeStroke = (order: number, id: string) =>
    isCurrent(order, id) ? brand : 'transparent';

  const nodeFill = (order: number, id: string, onTintedContainer = false) =>
    isCurrent(order, id)
      ? brandSoft
      : onTintedContainer
        ? 'var(--color-bg-nested)'
        : 'var(--color-bg-surface)';

  return (
    <svg
      viewBox="0 0 640 690"
      className={className}
      role="img"
      aria-label="Claude Code 工具系统与流式执行流水线架构图"
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={brand} />
        </marker>
        <marker
          id={arrowMutedId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* ================= ZONE A: Tool Pool Assembly & Deferred Discovery ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={18}
          width={600}
          height={160}
          rx={26}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={40} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          工具池组装与按需发现
        </text>
        <text
          x={602}
          y={40}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          src/tools.ts · ToolSearch
        </text>
      </motion.g>

      {/* ================= ZONE B: Streaming Concurrency & 8-Step Execution Pipeline ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={202}
          width={600}
          height={390}
          rx={26}
          fill={brandSoft}
          fillOpacity={0.26}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={38} y={224} fontSize="11.5" fontWeight={700} fill={brand}>
          流式调度与 8 步执行流水线
        </text>
        <text
          x={602}
          y={224}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          src/services/tools/
        </text>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 */}
      <motion.path
        d="M 197 98 L 197 114"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(2) ? 1 : 0, opacity: isVisible(2) ? 1 : 0 }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 2 -> 4 (Main entry into execution pipeline, clean gap right of Zone B title) */}
      <motion.path
        d="M 216 162 L 216 234"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(4) ? 1 : 0, opacity: isVisible(4) ? 1 : 0 }}
        transition={pathTransition(isVisible(4))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 4 -> 5 */}
      <motion.path
        d="M 216 284 L 216 300"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(5) ? 1 : 0, opacity: isVisible(5) ? 1 : 0 }}
        transition={pathTransition(isVisible(5))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 5 -> 6 */}
      <motion.path
        d="M 216 350 L 216 366"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(6) ? 1 : 0, opacity: isVisible(6) ? 1 : 0 }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 6 -> 7 */}
      <motion.path
        d="M 216 416 L 216 432"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(7) ? 1 : 0, opacity: isVisible(7) ? 1 : 0 }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 7 -> 8 */}
      <motion.path
        d="M 216 482 L 216 498"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(8) ? 1 : 0, opacity: isVisible(8) ? 1 : 0 }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 8 -> Bottom Exit */}
      <motion.path
        d="M 216 548 L 216 618"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(8) ? 1 : 0, opacity: isVisible(8) ? 1 : 0 }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: 2 <-> 3 (Deferred discovery via tool_reference) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 358 140 L 414 140"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
        <rect
          x={438}
          y={74}
          width={140}
          height={24}
          rx={12}
          fill="var(--color-bg-surface)"
        />
        <text
          x={508}
          y={90}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
        >
          按需展开 tool_reference
        </text>
      </motion.g>

      {/* Brand Dashed: 4 Streaming Concurrency Parallel Note */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 392 262 L 424 262"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
        <rect
          x={424}
          y={244}
          width={174}
          height={36}
          rx={14}
          fill="var(--color-bg-nested)"
        />
        <text
          x={511}
          y={260}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={700}
          fill={brand}
        >
          只读提前并发 · 写操作独占
        </text>
        <text
          x={511}
          y={273}
          textAnchor="middle"
          fontSize="9.5"
          fill="var(--color-text-muted)"
        >
          Bash 失败级联取消兄弟调用
        </text>
      </motion.g>

      {/* Muted Dashed: Validation / Permission Error -> Structured is_error Result (5 & 6 -> 7) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 392 328 L 510 328 L 510 460 L 398 460"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <path
          d="M 392 394 L 510 394"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        <rect
          x={434}
          y={382}
          width={154}
          height={24}
          rx={12}
          fill="var(--color-bg-nested)"
        />
        <text
          x={511}
          y={398}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          拒绝或报错转 is_error 返回
        </text>
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. Compile-time & Runtime Filtering */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'filter')}
      >
        <rect
          x={40}
          y={54}
          width={314}
          height={44}
          rx={22}
          fill={nodeFill(1, 'filter')}
          stroke={nodeStroke(1, 'filter')}
          strokeWidth={2}
        />
        <text
          x={197}
          y={81}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 编译期裁剪与运行时过滤
        </text>
      </motion.g>

      {/* 2. Partitioned Tool Pool & MCP Merge */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'pool-mcp')}
      >
        <rect
          x={40}
          y={118}
          width={314}
          height={44}
          rx={22}
          fill={nodeFill(2, 'pool-mcp')}
          stroke={nodeStroke(2, 'pool-mcp')}
          strokeWidth={2}
        />
        <text
          x={197}
          y={145}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 工具池分区排序与 MCP 合并
        </text>
      </motion.g>

      {/* 3. Deferred Loading & ToolSearch */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'tool-search')}
      >
        <rect
          x={418}
          y={118}
          width={184}
          height={44}
          rx={22}
          fill={nodeFill(3, 'tool-search')}
          stroke={nodeStroke(3, 'tool-search')}
          strokeWidth={2}
        />
        <text
          x={510}
          y={145}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 延迟加载 ToolSearch
        </text>
      </motion.g>

      {/* 4. StreamingToolExecutor */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'streaming-exec')}
      >
        <rect
          x={40}
          y={240}
          width={352}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={240}
          width={352}
          height={44}
          rx={22}
          fill={nodeFill(4, 'streaming-exec', true)}
          stroke={nodeStroke(4, 'streaming-exec')}
          strokeWidth={2}
        />
        <text
          x={216}
          y={267}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          04 流式并发调度 StreamingToolExecutor
        </text>
      </motion.g>

      {/* 5. Lookup, Validation & Parallel Check */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'validate-hook')}
      >
        <rect
          x={40}
          y={306}
          width={352}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={306}
          width={352}
          height={44}
          rx={22}
          fill={nodeFill(5, 'validate-hook', true)}
          stroke={nodeStroke(5, 'validate-hook')}
          strokeWidth={2}
        />
        <text
          x={216}
          y={333}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          05 查找、两阶段校验与并行前置检查
        </text>
      </motion.g>

      {/* 6. Layered Permissions & Fail-closed Defaults */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'permissions')}
      >
        <rect
          x={40}
          y={372}
          width={352}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={372}
          width={352}
          height={44}
          rx={22}
          fill={nodeFill(6, 'permissions', true)}
          stroke={nodeStroke(6, 'permissions')}
          strokeWidth={2}
        />
        <text
          x={216}
          y={399}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 分层权限裁决与默认收紧防线
        </text>
      </motion.g>

      {/* 7. Tool Call & Three-Tier Result Limits */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'call-result')}
      >
        <rect
          x={40}
          y={438}
          width={352}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={438}
          width={352}
          height={44}
          rx={22}
          fill={nodeFill(7, 'call-result', true)}
          stroke={nodeStroke(7, 'call-result')}
          strokeWidth={2}
        />
        <text
          x={216}
          y={465}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          07 工具执行、进度流与三级大小限制
        </text>
      </motion.g>

      {/* 8. Post Hooks & Self-Describing UI */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'post-ui')}
      >
        <rect
          x={40}
          y={504}
          width={352}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={504}
          width={352}
          height={44}
          rx={22}
          fill={nodeFill(8, 'post-ui', true)}
          stroke={nodeStroke(8, 'post-ui')}
          strokeWidth={2}
        />
        <text
          x={216}
          y={531}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          08 后置 Hook 与工具自渲染 UI
        </text>
      </motion.g>

      {/* ================= BOTTOM EXIT ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={84}
          y={624}
          width={264}
          height={34}
          rx={17}
          fill="var(--color-bg-subtle)"
        />
        <text
          x={216}
          y={645}
          textAnchor="middle"
          fontSize="12"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          按原始顺序回传 tool_result 进下一轮
        </text>
      </motion.g>
    </svg>
  );
}
