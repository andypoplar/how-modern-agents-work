import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface ClaudeCodeDiagramSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function ClaudeCodeDiagramSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: ClaudeCodeDiagramSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-arrow-${uid}`;
  const arrowMutedId = `cc-arrow-muted-${uid}`;

  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';
  const clickable = Boolean(onSelectNode);

  const handleClick = (order: number, id: string) => {
    if (onSelectNode && isVisible(order)) {
      onSelectNode(order, id);
    }
  };

  const nodeTransition = (shown: boolean, extraDelay = 0) => ({
    duration: shown ? 0.75 : 0.4,
    delay: shown ? extraDelay : 0,
    ease: EASE_SOFT,
  });

  const pathTransition = (shown: boolean, duration = 0.7) => ({
    duration: shown ? duration : 0.35,
    ease: EASE_SOFT,
  });

  const nodeInteractiveStyle = (order: number) => ({
    cursor: clickable && isVisible(order) ? 'pointer' : 'default',
    pointerEvents: (clickable && isVisible(order) ? 'auto' : 'none') as 'auto' | 'none',
  });

  return (
    <svg
      viewBox="0 0 640 676"
      className={className}
      role="img"
      aria-label="Claude Code 源码级双层主循环架构图"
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

      {/* ================= OUTER SHELL: QueryEngine (Step 2+) — wraps Steps 2..8 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={82}
          width={600}
          height={514}
          rx={28}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={40} y={106} fontSize="12" fontWeight={700} fill="var(--color-text-secondary)">
          QueryEngine · 会话与 JSONL 持久化
        </text>
      </motion.g>

      {/* ================= INNER LOOP BOX: query() (Step 3+) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={42}
          y={176}
          width={556}
          height={332}
          rx={16}
          fill="var(--color-bg-surface)"
          stroke={brand}
          strokeOpacity={0.35}
          strokeWidth={1.25}
        />
        <text x={60} y={199} fontSize="11.5" fontWeight={700} fill={brand}>
          query() · 推理循环
        </text>
      </motion.g>

      {/* ================= STEP 1: 用户输入 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => handleClick(1, 'input')}
        style={nodeInteractiveStyle(1)}
      >
        <rect
          x={220}
          y={14}
          width={200}
          height={40}
          rx={20}
          fill={isCurrent(1, 'input') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={320}
          y={39}
          textAnchor="middle"
          fontSize="13"
          fontWeight={700}
          fill={isCurrent(1, 'input') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          用户输入
        </text>
      </motion.g>

      {/* Arrow 1 → 2 */}
      <motion.path
        d="M 320 54 L 320 116"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(2) ? 1 : 0,
          opacity: isVisible(2) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= STEP 2: 输入预处理 + 本地命令短路 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0, y: isVisible(2) ? 0 : -6 }}
        transition={nodeTransition(isVisible(2), 0.2)}
        onClick={() => handleClick(2, 'preprocess')}
        style={nodeInteractiveStyle(2)}
      >
        <rect
          x={215}
          y={120}
          width={210}
          height={38}
          rx={16}
          fill={isCurrent(2, 'preprocess') ? brandSoft : 'var(--color-bg-surface)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={320}
          y={144}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={600}
          fill={isCurrent(2, 'preprocess') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          输入预处理
        </text>
      </motion.g>

      {/* Short-circuit branch: Local Slash Command */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 0.78 : 0 }}
        transition={nodeTransition(isVisible(2), 0.25)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 425 139 L 474 139"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 4"
          markerEnd={`url(#${arrowMutedId})`}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2), 0.35)}
        onClick={() => handleClick(2, 'preprocess')}
        style={nodeInteractiveStyle(2)}
      >
        <rect
          x={478}
          y={123}
          width={118}
          height={32}
          rx={16}
          fill="var(--color-bg-surface)"
          stroke="none"
        />
        <text
          x={537}
          y={143}
          textAnchor="middle"
          fontSize="11"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          本地命令返回
        </text>
      </motion.g>

      {/* Arrow 2 → 3 */}
      <motion.path
        d="M 320 158 L 320 212"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(3) ? 1 : 0,
          opacity: isVisible(3) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(3))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= STEP 3: 压缩上下文 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0, y: isVisible(3) ? 0 : -6 }}
        transition={nodeTransition(isVisible(3), 0.22)}
        onClick={() => handleClick(3, 'compact')}
        style={nodeInteractiveStyle(3)}
      >
        <rect
          x={205}
          y={216}
          width={230}
          height={42}
          rx={16}
          fill={isCurrent(3, 'compact') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={320}
          y={242}
          textAnchor="middle"
          fontSize="13"
          fontWeight={700}
          fill={isCurrent(3, 'compact') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          压缩上下文
        </text>
      </motion.g>

      {/* Arrow 3 → 4 */}
      <motion.path
        d="M 320 258 L 320 278 L 210 278 L 210 296"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(4) ? 1 : 0,
          opacity: isVisible(4) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(4))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= STEP 4: 流式调用模型 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0, y: isVisible(4) ? 0 : -6 }}
        transition={nodeTransition(isVisible(4), 0.22)}
        onClick={() => handleClick(4, 'stream')}
        style={nodeInteractiveStyle(4)}
      >
        <rect
          x={110}
          y={300}
          width={200}
          height={44}
          rx={16}
          fill={isCurrent(4, 'stream') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={210}
          y={327}
          textAnchor="middle"
          fontSize="13"
          fontWeight={700}
          fill={isCurrent(4, 'stream') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          流式调用模型
        </text>
      </motion.g>

      {/* ================= STEP 5: 流式工具执行 (Concurrent during stream when tool_use arrives) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(5), 0.15)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 310 322 L 352 322"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      <motion.text
        x={331}
        y={312}
        textAnchor="middle"
        fontSize="9.5"
        fontWeight={600}
        fill={brand}
        initial={false}
        animate={{ opacity: isVisible(5) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(5), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        流式派发
      </motion.text>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0, x: isVisible(5) ? 0 : -8 }}
        transition={nodeTransition(isVisible(5), 0.2)}
        onClick={() => handleClick(5, 'streaming-tools')}
        style={nodeInteractiveStyle(5)}
      >
        <rect
          x={356}
          y={300}
          width={176}
          height={44}
          rx={16}
          fill={isCurrent(5, 'streaming-tools') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={444}
          y={327}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(5, 'streaming-tools') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          流式工具执行
        </text>
      </motion.g>

      {/* ================= STEP 6 (LEFT BRANCH): 恢复与停止检查 (Branch: 无工具) ================= */}
      <motion.path
        d="M 210 344 L 210 412"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(6) ? 1 : 0,
          opacity: isVisible(6) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.text
        x={220}
        y={382}
        textAnchor="start"
        fontSize="10"
        fontWeight={600}
        fill={brand}
        initial={false}
        animate={{ opacity: isVisible(6) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(6), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        无工具
      </motion.text>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0, y: isVisible(6) ? 0 : -6 }}
        transition={nodeTransition(isVisible(6), 0.22)}
        onClick={() => handleClick(6, 'recovery-stop')}
        style={nodeInteractiveStyle(6)}
      >
        <rect
          x={110}
          y={416}
          width={200}
          height={44}
          rx={16}
          fill={isCurrent(6, 'recovery-stop') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={210}
          y={443}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(6, 'recovery-stop') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          恢复与停止检查
        </text>
      </motion.g>

      {/* Left Upward Retry Loop-Back (6 → 3) */}
      <motion.g
        initial={false}
        animate={{
          opacity: isVisible(6) ? (isCurrent(6, 'recovery-stop') ? 1 : 0.72) : 0,
        }}
        transition={nodeTransition(isVisible(6), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 110 438 L 68 438 L 68 237 L 201 237"
          fill="none"
          stroke={isCurrent(6, 'recovery-stop') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(6, 'recovery-stop') ? 1.8 : 1.4}
          strokeDasharray="5 4"
          markerEnd={isCurrent(6, 'recovery-stop') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 350ms ease' }}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6), 0.6)}
        onClick={() => handleClick(6, 'recovery-stop')}
        style={nodeInteractiveStyle(6)}
      >
        <rect x={46} y={254} width={76} height={22} rx={11} fill="var(--color-bg-nested)" stroke="none" />
        <rect
          x={46}
          y={254}
          width={76}
          height={22}
          rx={11}
          fill={isCurrent(6, 'recovery-stop') ? brandSoft : 'transparent'}
          stroke="none"
          style={{ transition: 'fill 350ms ease' }}
        />
        <text
          x={84}
          y={269}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill={isCurrent(6, 'recovery-stop') ? brand : 'var(--color-text-muted)'}
          style={{ transition: 'fill 350ms ease' }}
        >
          ↺ 内部重试
        </text>
      </motion.g>

      {/* ================= STEP 7 (RIGHT BRANCH): 工具收尾与注入附件 (needsFollowUp) ================= */}
      <motion.path
        d="M 262 344 L 262 378 L 392 378 L 392 412"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(7) ? 1 : 0,
          opacity: isVisible(7) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.text
        x={328}
        y={371}
        textAnchor="middle"
        fontSize="10"
        fontWeight={600}
        fill={brand}
        initial={false}
        animate={{ opacity: isVisible(7) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(7), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        有工具
      </motion.text>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 0.85 : 0 }}
        transition={nodeTransition(isVisible(7), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 444 344 L 444 412"
          fill="none"
          stroke={brand}
          strokeWidth={1.5}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0, y: isVisible(7) ? 0 : -6 }}
        transition={nodeTransition(isVisible(7), 0.22)}
        onClick={() => handleClick(7, 'tool-finalize')}
        style={nodeInteractiveStyle(7)}
      >
        <rect
          x={344}
          y={416}
          width={200}
          height={44}
          rx={16}
          fill={isCurrent(7, 'tool-finalize') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={444}
          y={443}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(7, 'tool-finalize') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          工具收尾与注入附件
        </text>
      </motion.g>

      {/* Right Upward Next-Turn Loop-Back (7 → 3) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 544 438 L 574 438 L 574 237 L 439 237"
          fill="none"
          stroke={brand}
          strokeWidth={1.8}
          strokeDasharray="6 4"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.6)}
        onClick={() => handleClick(7, 'tool-finalize')}
        style={nodeInteractiveStyle(7)}
      >
        <rect x={506} y={254} width={84} height={22} rx={11} fill="var(--color-bg-surface)" stroke="none" />
        <rect x={506} y={254} width={84} height={22} rx={11} fill={brandSoft} stroke="none" />
        <text x={548} y={269} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
          ↺ 进入下一轮
        </text>
      </motion.g>

      {/* Exit Arrows (6 & 7 → 8 inside QueryEngine) */}
      <motion.path
        d="M 210 460 L 210 524 L 295 524 L 295 540"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(8) ? 1 : 0,
          opacity: isVisible(8) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 0.78 : 0 }}
        transition={nodeTransition(isVisible(8), 0.25)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 444 460 L 444 524 L 345 524 L 345 540"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 4"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <text
          x={452}
          y={496}
          textAnchor="start"
          fontSize="10"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          达轮次上限
        </text>
      </motion.g>

      {/* ================= STEP 8: 终态校验与结果提取 (Inside QueryEngine) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0, y: isVisible(8) ? 0 : -6 }}
        transition={nodeTransition(isVisible(8), 0.22)}
        onClick={() => handleClick(8, 'budget-return')}
        style={nodeInteractiveStyle(8)}
      >
        <rect
          x={210}
          y={540}
          width={220}
          height={40}
          rx={16}
          fill={isCurrent(8, 'budget-return') ? brandSoft : 'var(--color-bg-surface)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={320}
          y={565}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(8, 'budget-return') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          终态校验与结果提取
        </text>
      </motion.g>

      {/* Final Exit Arrow out of QueryEngine → 输出最终结果 */}
      <motion.path
        d="M 320 580 L 320 622"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(8) ? 1 : 0,
          opacity: isVisible(8) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(8), 0.6)}
        style={{ pointerEvents: 'none' }}
      />
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0, y: isVisible(8) ? 0 : -4 }}
        transition={nodeTransition(isVisible(8), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={220}
          y={626}
          width={200}
          height={38}
          rx={19}
          fill="var(--color-bg-nested)"
          stroke="none"
        />
        <text
          x={320}
          y={650}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          输出最终结果
        </text>
      </motion.g>
    </svg>
  );
}
