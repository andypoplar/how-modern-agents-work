import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface DeepSeekDiagramSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

const LEDGER_ENTRIES = [
  { order: 3, id: 'inbox-phase', y: 117, label: 'inbox/spliced', syncY: 135, fromX: 356, bidirectional: true },
  { order: 5, id: 'surface-request', y: 282, label: 'Surface 投影', syncY: 300, fromX: 356, bidirectional: true },
  { order: 6, id: 'stream-commit', y: 357, label: 'assistant (seq)', syncY: 375, fromX: 356, bidirectional: false },
  { order: 8, id: 'tools-recovery', y: 474, label: 'tool/call · result', syncY: 501, fromX: 416, bidirectional: false },
  { order: 9, id: 'turn-end', y: 604, label: 'turn/end', syncY: 622, fromX: 356, bidirectional: false },
] as const;

export function DeepSeekDiagramSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[640px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: DeepSeekDiagramSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-arrow-${uid}`;
  const arrowMutedId = `dsh-arrow-muted-${uid}`;

  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';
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
      viewBox="0 0 660 748"
      className={className}
      role="img"
      aria-label="DeepSeek Harness 三层解耦、三层循环与 Append-only 事件日志架构图"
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

      {/* ================= LEFT OUTER SHELL: ReactLoopAgent (Step 3+) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={16}
          y={84}
          width={458}
          height={578}
          rx={26}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={34} y={107} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          ReactLoopAgent · 三态机与 Turn 循环
        </text>
      </motion.g>

      {/* ================= LEFT INNER LOOP BOX: Turn / Step Loop (Step 4+) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={38}
          y={170}
          width={418}
          height={392}
          rx={16}
          fill="var(--color-bg-surface)"
          stroke={brand}
          strokeOpacity={0.35}
          strokeWidth={1.25}
        />
        <text x={54} y={192} fontSize="11" fontWeight={700} fill={brand}>
          Turn / Step 循环（727 行核心）
        </text>
      </motion.g>

      {/* ================= RIGHT COMPANION SPINE: Append-only Session Log (Step 3+) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.15)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={494}
          y={84}
          width={150}
          height={578}
          rx={22}
          fill="var(--color-bg-nested)"
          stroke={brand}
          strokeOpacity={0.28}
          strokeWidth={1.1}
          strokeDasharray="5 4"
        />
        <text x={569} y={105} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={brand}>
          Session Log · 状态持久化
        </text>
        <text x={569} y={652} textAnchor="middle" fontSize="9.5" fontWeight={600} fill="var(--color-text-muted)">
          Append-only 事件日志
        </text>
      </motion.g>

      {/* Ledger Sync Lines with explicit Read/Write Arrows & Clickable Event Blocks */}
      {LEDGER_ENTRIES.map((entry) => {
        const shown = isVisible(entry.order);
        const lit = isCurrent(entry.order, entry.id);
        const marker = lit ? `url(#${arrowId})` : `url(#${arrowMutedId})`;
        const startX = entry.bidirectional ? entry.fromX + 4 : entry.fromX;
        return (
          <g key={entry.id}>
            <motion.g
              initial={false}
              animate={{ opacity: shown ? (lit ? 1 : 0.62) : 0 }}
              transition={nodeTransition(shown, 0.25)}
              style={{ pointerEvents: 'none' }}
            >
              <path
                d={`M ${startX} ${entry.syncY} L 500 ${entry.syncY}`}
                fill="none"
                stroke={lit ? brand : 'var(--color-text-muted)'}
                strokeWidth={lit ? 1.5 : 1.2}
                strokeDasharray="4 4"
                markerStart={entry.bidirectional ? marker : undefined}
                markerEnd={marker}
                style={{ transition: 'stroke 300ms ease' }}
              />
            </motion.g>
            <motion.g
              initial={false}
              animate={{ opacity: shown ? 1 : 0, x: shown ? 0 : 6 }}
              transition={nodeTransition(shown, 0.28)}
              onClick={() => handleClick(entry.order, entry.id)}
              style={nodeInteractiveStyle(entry.order)}
            >
              <rect
                x={504}
                y={entry.y}
                width={130}
                height={36}
                rx={12}
                fill={lit ? brandSoft : 'var(--color-bg-surface)'}
                stroke="none"
                style={{ transition: 'fill 350ms ease' }}
              />
              <text
                x={569}
                y={entry.y + 22}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={600}
                fill={lit ? brand : 'var(--color-text-secondary)'}
                style={{ transition: 'fill 350ms ease' }}
              >
                {entry.label}
              </text>
            </motion.g>
          </g>
        );
      })}

      {/* ================= STEP 1: AgentRegistry ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => handleClick(1, 'registry')}
        style={nodeInteractiveStyle(1)}
      >
        <rect
          x={146}
          y={14}
          width={200}
          height={40}
          rx={20}
          fill={isCurrent(1, 'registry') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={39}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(1, 'registry') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          AgentRegistry
        </text>
      </motion.g>

      {/* ================= STEP 2: AgentLoop ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 0.85 : 0 }}
        transition={nodeTransition(isVisible(2), 0.15)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 494 34 L 350 34"
          fill="none"
          stroke={isCurrent(2, 'agent-loop') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(2, 'agent-loop') ? 1.6 : 1.3}
          strokeDasharray="4 4"
          markerEnd={isCurrent(2, 'agent-loop') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 300ms ease' }}
        />
        <text
          x={422}
          y={26}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill={isCurrent(2, 'agent-loop') ? brand : 'var(--color-text-muted)'}
        >
          setFactory
        </text>
        <path
          d="M 520 54 L 520 69 L 418 69 L 418 82"
          fill="none"
          stroke={isCurrent(2, 'agent-loop') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(2, 'agent-loop') ? 1.6 : 1.3}
          strokeDasharray="4 4"
          markerEnd={isCurrent(2, 'agent-loop') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 300ms ease' }}
        />
        <text
          x={468}
          y={62}
          textAnchor="middle"
          fontSize="9"
          fontWeight={600}
          fill={isCurrent(2, 'agent-loop') ? brand : 'var(--color-text-muted)'}
        >
          create / dispose
        </text>
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0, x: isVisible(2) ? 0 : 8 }}
        transition={nodeTransition(isVisible(2), 0.18)}
        onClick={() => handleClick(2, 'agent-loop')}
        style={nodeInteractiveStyle(2)}
      >
        <rect
          x={494}
          y={14}
          width={150}
          height={40}
          rx={20}
          fill={isCurrent(2, 'agent-loop') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={569}
          y={39}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(2, 'agent-loop') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          AgentLoop
        </text>
      </motion.g>

      {/* Runtime Message Flow: 1 → 3 */}
      <motion.path
        d="M 246 54 L 246 112"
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

      {/* ================= STEP 3: Inbox 双队列与三态机 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0, y: isVisible(3) ? 0 : -6 }}
        transition={nodeTransition(isVisible(3), 0.2)}
        onClick={() => handleClick(3, 'inbox-phase')}
        style={nodeInteractiveStyle(3)}
      >
        <rect
          x={136}
          y={116}
          width={220}
          height={38}
          rx={16}
          fill={isCurrent(3, 'inbox-phase') ? brandSoft : 'var(--color-bg-surface)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={140}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(3, 'inbox-phase') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          Inbox 双队列与三态机
        </text>
      </motion.g>

      {/* Arrow 3 → 4 */}
      <motion.path
        d="M 246 154 L 246 202"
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

      {/* ================= STEP 4: preStep 快照与拦截 + 短路 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0, y: isVisible(4) ? 0 : -6 }}
        transition={nodeTransition(isVisible(4), 0.22)}
        onClick={() => handleClick(4, 'prestep')}
        style={nodeInteractiveStyle(4)}
      >
        <rect
          x={136}
          y={206}
          width={220}
          height={40}
          rx={16}
          fill={isCurrent(4, 'prestep') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={231}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(4, 'prestep') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          preStep 快照与拦截
        </text>
      </motion.g>

      {/* Short-circuit branch: pre-step reject → 写 turn/end */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 0.78 : 0 }}
        transition={nodeTransition(isVisible(4), 0.28)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 356 226 L 376 226"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.3}
          strokeDasharray="3 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.35)}
        onClick={() => handleClick(4, 'prestep')}
        style={nodeInteractiveStyle(4)}
      >
        <rect x={379} y={211} width={70} height={30} rx={15} fill="var(--color-bg-nested)" stroke="none" />
        <text
          x={414}
          y={230}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          写 turn/end
        </text>
      </motion.g>

      {/* Arrow 4 → 5 */}
      <motion.path
        d="M 246 246 L 246 276"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(5) ? 1 : 0,
          opacity: isVisible(5) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(5))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= STEP 5: 日志写入与 Surface 派生 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0, y: isVisible(5) ? 0 : -6 }}
        transition={nodeTransition(isVisible(5), 0.22)}
        onClick={() => handleClick(5, 'surface-request')}
        style={nodeInteractiveStyle(5)}
      >
        <rect
          x={136}
          y={280}
          width={220}
          height={40}
          rx={16}
          fill={isCurrent(5, 'surface-request') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={305}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(5, 'surface-request') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          日志写入与 Surface 派生
        </text>
      </motion.g>

      {/* Arrow 5 → 6 */}
      <motion.path
        d="M 246 320 L 246 350"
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

      {/* ================= STEP 6: 流式调用与 seq 提交 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0, y: isVisible(6) ? 0 : -6 }}
        transition={nodeTransition(isVisible(6), 0.22)}
        onClick={() => handleClick(6, 'stream-commit')}
        style={nodeInteractiveStyle(6)}
      >
        <rect
          x={136}
          y={354}
          width={220}
          height={42}
          rx={16}
          fill={isCurrent(6, 'stream-commit') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={380}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(6, 'stream-commit') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          流式调用与 seq 提交
        </text>
      </motion.g>

      {/* Inner Left Retry Loop (6 → 5) */}
      <motion.g
        initial={false}
        animate={{
          opacity: isVisible(6) ? (isCurrent(6, 'stream-commit') ? 1 : 0.72) : 0,
        }}
        transition={nodeTransition(isVisible(6), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 136 375 L 98 375 L 98 300 L 132 300"
          fill="none"
          stroke={isCurrent(6, 'stream-commit') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(6, 'stream-commit') ? 1.8 : 1.4}
          strokeDasharray="5 4"
          markerEnd={isCurrent(6, 'stream-commit') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 350ms ease' }}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6), 0.55)}
        onClick={() => handleClick(6, 'stream-commit')}
        style={nodeInteractiveStyle(6)}
      >
        <rect x={64} y={327} width={68} height={22} rx={11} fill="var(--color-bg-nested)" stroke="none" />
        <rect
          x={64}
          y={327}
          width={68}
          height={22}
          rx={11}
          fill={isCurrent(6, 'stream-commit') ? brandSoft : 'transparent'}
          stroke="none"
          style={{ transition: 'fill 350ms ease' }}
        />
        <text
          x={98}
          y={342}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill={isCurrent(6, 'stream-commit') ? brand : 'var(--color-text-muted)'}
          style={{ transition: 'fill 350ms ease' }}
        >
          ↺ 插件重试
        </text>
      </motion.g>

      {/* ================= STEP 7 (LEFT BRANCH): turn-stopping 检查 ================= */}
      <motion.path
        d="M 206 396 L 206 426 L 148 426 L 148 466"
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
        x={158}
        y={450}
        textAnchor="start"
        fontSize="10"
        fontWeight={600}
        fill={brand}
        initial={false}
        animate={{ opacity: isVisible(7) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(7), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        无工具
      </motion.text>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0, y: isVisible(7) ? 0 : -6 }}
        transition={nodeTransition(isVisible(7), 0.22)}
        onClick={() => handleClick(7, 'turn-stopping')}
        style={nodeInteractiveStyle(7)}
      >
        <rect
          x={76}
          y={470}
          width={144}
          height={44}
          rx={16}
          fill={isCurrent(7, 'turn-stopping') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={148}
          y={497}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={700}
          fill={isCurrent(7, 'turn-stopping') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          turn-stopping 检查
        </text>
      </motion.g>

      {/* Outer Left Loop-Back (7 → 4) */}
      <motion.g
        initial={false}
        animate={{
          opacity: isVisible(7) ? (isCurrent(7, 'turn-stopping') ? 1 : 0.72) : 0,
        }}
        transition={nodeTransition(isVisible(7), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 76 492 L 54 492 L 54 226 L 132 226"
          fill="none"
          stroke={isCurrent(7, 'turn-stopping') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(7, 'turn-stopping') ? 1.8 : 1.4}
          strokeDasharray="5 4"
          markerEnd={isCurrent(7, 'turn-stopping') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 350ms ease' }}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.55)}
        onClick={() => handleClick(7, 'turn-stopping')}
        style={nodeInteractiveStyle(7)}
      >
        <rect x={42} y={246} width={68} height={22} rx={11} fill="var(--color-bg-nested)" stroke="none" />
        <rect
          x={42}
          y={246}
          width={68}
          height={22}
          rx={11}
          fill={isCurrent(7, 'turn-stopping') ? brandSoft : 'transparent'}
          stroke="none"
          style={{ transition: 'fill 350ms ease' }}
        />
        <text
          x={76}
          y={261}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill={isCurrent(7, 'turn-stopping') ? brand : 'var(--color-text-muted)'}
          style={{ transition: 'fill 350ms ease' }}
        >
          ↺ 钩子续跑
        </text>
      </motion.g>

      {/* ================= STEP 8 (RIGHT BRANCH): 工具执行与异常补齐 ================= */}
      <motion.path
        d="M 286 396 L 286 426 L 344 426 L 344 466"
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
      <motion.text
        x={334}
        y={450}
        textAnchor="end"
        fontSize="10"
        fontWeight={600}
        fill={brand}
        initial={false}
        animate={{ opacity: isVisible(8) ? 0.9 : 0 }}
        transition={nodeTransition(isVisible(8), 0.2)}
        style={{ pointerEvents: 'none' }}
      >
        有工具
      </motion.text>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0, y: isVisible(8) ? 0 : -6 }}
        transition={nodeTransition(isVisible(8), 0.22)}
        onClick={() => handleClick(8, 'tools-recovery')}
        style={nodeInteractiveStyle(8)}
      >
        <rect
          x={272}
          y={470}
          width={144}
          height={44}
          rx={16}
          fill={isCurrent(8, 'tools-recovery') ? brandSoft : 'var(--color-bg-nested)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={344}
          y={497}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={700}
          fill={isCurrent(8, 'tools-recovery') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          工具执行与异常补齐
        </text>
      </motion.g>

      {/* Tool concluded edge (8 → 7) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 0.78 : 0 }}
        transition={nodeTransition(isVisible(8), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 272 492 L 224 492"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <text x={246} y={484} textAnchor="middle" fontSize="8.5" fontWeight={600} fill="var(--color-text-muted)">
          concluded
        </text>
      </motion.g>

      {/* Right Loop-Back (8 → 4: next Step) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 416 482 L 436 482 L 436 262 L 330 262 L 330 248"
          fill="none"
          stroke={brand}
          strokeWidth={1.8}
          strokeDasharray="6 4"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.55)}
        onClick={() => handleClick(8, 'tools-recovery')}
        style={nodeInteractiveStyle(8)}
      >
        <rect x={372} y={404} width={76} height={22} rx={11} fill="var(--color-bg-surface)" stroke="none" />
        <rect x={372} y={404} width={76} height={22} rx={11} fill={brandSoft} stroke="none" />
        <text x={410} y={419} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={brand}>
          ↺ 下一 Step
        </text>
      </motion.g>

      {/* Exit Arrow (7 → 9 inside ReactLoopAgent) */}
      <motion.path
        d="M 148 514 L 148 584 L 246 584 L 246 598"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(9) ? 1 : 0,
          opacity: isVisible(9) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(9))}
        style={{ pointerEvents: 'none' }}
      />

      {/* ================= STEP 9: 写入 turn/end 与退出判定 ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0, y: isVisible(9) ? 0 : -6 }}
        transition={nodeTransition(isVisible(9), 0.22)}
        onClick={() => handleClick(9, 'turn-end')}
        style={nodeInteractiveStyle(9)}
      >
        <rect
          x={136}
          y={602}
          width={220}
          height={40}
          rx={16}
          fill={isCurrent(9, 'turn-end') ? brandSoft : 'var(--color-bg-surface)'}
          stroke="none"
          style={{ transition: 'fill 400ms ease' }}
        />
        <text
          x={246}
          y={627}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill={isCurrent(9, 'turn-end') ? brand : 'var(--color-text-primary)'}
          style={{ transition: 'fill 400ms ease' }}
        >
          写入 turn/end 与退出判定
        </text>
      </motion.g>

      {/* Outer Left Turn Loop-Back (9 → 3) */}
      <motion.g
        initial={false}
        animate={{
          opacity: isVisible(9) ? (isCurrent(9, 'turn-end') ? 1 : 0.72) : 0,
        }}
        transition={nodeTransition(isVisible(9), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 136 622 L 26 622 L 26 135 L 132 135"
          fill="none"
          stroke={isCurrent(9, 'turn-end') ? brand : 'var(--color-text-muted)'}
          strokeWidth={isCurrent(9, 'turn-end') ? 1.8 : 1.4}
          strokeDasharray="5 4"
          markerEnd={isCurrent(9, 'turn-end') ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
          style={{ transition: 'stroke 350ms ease' }}
        />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9), 0.55)}
        onClick={() => handleClick(9, 'turn-end')}
        style={nodeInteractiveStyle(9)}
      >
        <rect x={36} y={124} width={82} height={22} rx={11} fill="var(--color-bg-surface)" stroke="none" />
        <rect
          x={36}
          y={124}
          width={82}
          height={22}
          rx={11}
          fill={isCurrent(9, 'turn-end') ? brandSoft : 'transparent'}
          stroke="none"
          style={{ transition: 'fill 350ms ease' }}
        />
        <text
          x={77}
          y={139}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill={isCurrent(9, 'turn-end') ? brand : 'var(--color-text-muted)'}
          style={{ transition: 'fill 350ms ease' }}
        >
          ↺ 下一轮 Turn
        </text>
      </motion.g>

      {/* Final Exit Arrow out of ReactLoopAgent → 回到 idle / 输出终态 */}
      <motion.path
        d="M 246 642 L 246 690"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{
          pathLength: isVisible(9) ? 1 : 0,
          opacity: isVisible(9) ? 1 : 0,
        }}
        transition={pathTransition(isVisible(9), 0.6)}
        style={{ pointerEvents: 'none' }}
      />
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0, y: isVisible(9) ? 0 : -4 }}
        transition={nodeTransition(isVisible(9), 0.35)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={146}
          y={694}
          width={200}
          height={38}
          rx={19}
          fill="var(--color-bg-nested)"
          stroke="none"
        />
        <text
          x={246}
          y={718}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          回到 idle / 输出终态
        </text>
      </motion.g>
    </svg>
  );
}
