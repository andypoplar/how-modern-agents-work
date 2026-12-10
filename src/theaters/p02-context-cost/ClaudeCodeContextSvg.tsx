import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface ClaudeCodeContextSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function ClaudeCodeContextSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: ClaudeCodeContextSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-ctx-arrow-${uid}`;
  const arrowMutedId = `cc-ctx-arrow-muted-${uid}`;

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
      aria-label="Claude Code 上下文工程与成本控制架构图"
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

      {/* ================= ENTRY BADGE ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={58}
          y={8}
          width={272}
          height={28}
          rx={14}
          fill="var(--color-bg-subtle)"
        />
        <text
          x={194}
          y={26}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          每轮进入 query() · tokenCountWithEstimation
        </text>
      </motion.g>

      {/* Entry -> Node 1 */}
      <motion.path
        d="M 194 36 L 194 82"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(1) ? 1 : 0,
          opacity: isVisible(1) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(1))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= ZONE A: 5-Stage Progressive Compaction Pipeline ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={50}
          width={596}
          height={420}
          rx={28}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={72} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          5 级渐进式压缩流水线
        </text>
        <text
          x={598}
          y={72}
          textAnchor="end"
          fontSize="11"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          代价由低到高 · src/query.ts
        </text>
      </motion.g>

      {/* ================= ZONE B: Request Assembly & Prompt Cache Chain ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={488}
          width={596}
          height={110}
          rx={26}
          fill={brandSoft}
          fillOpacity={0.28}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={38} y={510} fontSize="11.5" fontWeight={700} fill={brand}>
          请求组装与 4 层缓存链
        </text>
        <text
          x={598}
          y={510}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          tools[] → system 边界 → messages
        </text>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 */}
      <motion.path
        d="M 194 130 L 194 146"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(2) ? 1 : 0, opacity: isVisible(2) ? 1 : 0 }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 2 -> 3 */}
      <motion.path
        d="M 194 192 L 194 208"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(3) ? 1 : 0, opacity: isVisible(3) ? 1 : 0 }}
        transition={pathTransition(isVisible(3))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 3 -> 4 */}
      <motion.path
        d="M 194 254 L 194 270"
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
        d="M 194 316 L 194 332"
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
        d="M 194 378 L 194 394"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(6) ? 1 : 0, opacity: isVisible(6) ? 1 : 0 }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 6 -> 7 (Main vertical into Request Assembly — clean gap between title end x=165 and right subtitle x=425) */}
      <motion.path
        d="M 194 440 L 194 522"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(7) ? 1 : 0, opacity: isVisible(7) ? 1 : 0 }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 7 -> API Dispatch Pill */}
      <motion.path
        d="M 194 576 L 194 618"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(7) ? 1 : 0, opacity: isVisible(7) ? 1 : 0 }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: Microcompact (3) -> Cache Chain (7) via cache_edits */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 348 233 L 392 233 L 392 480 L 296 480 L 296 522"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
        <rect
          x={354}
          y={278}
          width={76}
          height={20}
          rx={10}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={354}
          y={278}
          width={76}
          height={20}
          rx={10}
          fill={brandSoft}
        />
        <text
          x={392}
          y={292}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill={brand}
        >
          cache_edits
        </text>
      </motion.g>

      {/* Brand Dashed: API Dispatch -> Cache Break Detection (8) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 302 640 L 434 640 L 434 582"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
        <rect
          x={338}
          y={630}
          width={68}
          height={20}
          rx={10}
          fill="var(--color-bg-surface)"
        />
        <rect
          x={338}
          y={630}
          width={68}
          height={20}
          rx={10}
          fill={brandSoft}
        />
        <text
          x={372}
          y={644}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill={brand}
        >
          哈希归因
        </text>
      </motion.g>

      {/* Muted Dashed: API 413 PTL -> Reactive Compact (9) -> Post-Compact Recovery (6) */}
      {/* Kept safely above y=608 so bottom-right legend has full clearance even in compact dual view */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 302 628 L 352 628 L 352 606 L 626 606 L 626 357 L 608 357"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <path
          d="M 521 379 L 521 419 L 354 419"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <rect
          x={552}
          y={456}
          width={60}
          height={20}
          rx={10}
          fill="var(--color-bg-surface)"
        />
        <text
          x={582}
          y={470}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          413 PTL
        </text>
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. Tool Result Budget */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'budget')}
      >
        <rect
          x={40}
          y={88}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(1, 'budget')}
          stroke={nodeStroke(1, 'budget')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={114}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 Tool Result 预算裁剪
        </text>
      </motion.g>

      {/* 2. History Snip */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'snip')}
      >
        <rect
          x={40}
          y={150}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(2, 'snip')}
          stroke={nodeStroke(2, 'snip')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={176}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 History Snip
        </text>
      </motion.g>

      {/* 3. Microcompact */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'microcompact')}
      >
        <rect
          x={40}
          y={212}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(3, 'microcompact')}
          stroke={nodeStroke(3, 'microcompact')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={238}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 Microcompact（冷替换 / 热编辑）
        </text>
      </motion.g>

      {/* 4. Context Collapse */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'collapse')}
      >
        <rect
          x={40}
          y={274}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(4, 'collapse')}
          stroke={nodeStroke(4, 'collapse')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={300}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          04 Context Collapse（读时投影）
        </text>
      </motion.g>

      {/* 5. Autocompact */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'autocompact')}
      >
        <rect
          x={40}
          y={336}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(5, 'autocompact')}
          stroke={nodeStroke(5, 'autocompact')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={362}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          05 Autocompact（双通道 + 熔断）
        </text>
      </motion.g>

      {/* 6. Post-Compact Recovery & Cleanup */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'post-compact')}
      >
        <rect
          x={40}
          y={398}
          width={308}
          height={42}
          rx={21}
          fill={nodeFill(6, 'post-compact')}
          stroke={nodeStroke(6, 'post-compact')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={424}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 压缩后恢复与清理
        </text>
      </motion.g>

      {/* 9. 413 Reactive Compact (Right Branch in Zone A) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9))}
        style={nodeInteractiveStyle(9)}
        onClick={() => handleClick(9, 'reactive')}
      >
        <rect
          x={438}
          y={336}
          width={166}
          height={42}
          rx={21}
          fill={nodeFill(9, 'reactive')}
          stroke={nodeStroke(9, 'reactive')}
          strokeWidth={2}
        />
        <text
          x={521}
          y={362}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          09 Reactive Compact
        </text>
      </motion.g>

      {/* 7. Prefix Split & Session Latch */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'cache-chain')}
      >
        <rect
          x={40}
          y={528}
          width={308}
          height={48}
          rx={24}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={40}
          y={528}
          width={308}
          height={48}
          rx={24}
          fill={nodeFill(7, 'cache-chain', true)}
          stroke={nodeStroke(7, 'cache-chain')}
          strokeWidth={2}
        />
        <text
          x={194}
          y={557}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          07 前缀分段与缓存锁存
        </text>
      </motion.g>

      {/* 8. Prompt Cache Break Detection */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'cache-detect')}
      >
        <rect
          x={374}
          y={528}
          width={224}
          height={48}
          rx={24}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={374}
          y={528}
          width={224}
          height={48}
          rx={24}
          fill={nodeFill(8, 'cache-detect', true)}
          stroke={nodeStroke(8, 'cache-detect')}
          strokeWidth={2}
        />
        <text
          x={486}
          y={557}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          08 缓存断裂检测
        </text>
      </motion.g>

      {/* ================= BOTTOM EXIT: API REQUEST / RESPONSE ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={86}
          y={624}
          width={216}
          height={34}
          rx={17}
          fill="var(--color-bg-subtle)"
        />
        <text
          x={194}
          y={645}
          textAnchor="middle"
          fontSize="12"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          发起模型请求 · 回收 usage
        </text>
      </motion.g>
    </svg>
  );
}
