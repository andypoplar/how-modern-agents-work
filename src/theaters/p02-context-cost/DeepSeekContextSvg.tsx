import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface DeepSeekContextSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function DeepSeekContextSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: DeepSeekContextSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-ctx-arrow-${uid}`;
  const arrowMutedId = `dsh-ctx-arrow-muted-${uid}`;

  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';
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
      aria-label="DeepSeek Harness 上下文工程与成本控制架构图"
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

      {/* ================= LEFT ZONE 1: System Prompt Assembly ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={20}
          width={408}
          height={104}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={42} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          01 请求装配期
        </text>
        <text
          x={410}
          y={42}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          core/system-prompt
        </text>
      </motion.g>

      {/* ================= LEFT ZONE 2: Tool Execution & Ingress Guards ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2), 0.06)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={144}
          width={408}
          height={196}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={166} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          02 工具期防线
        </text>
        <text
          x={410}
          y={166}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          tools/execute · post-execute
        </text>
      </motion.g>

      {/* ================= LEFT ZONE 3: Pressure & Compaction Pipeline ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5), 0.06)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={360}
          width={408}
          height={310}
          rx={24}
          fill={brandSoft}
          fillOpacity={0.22}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={38} y={382} fontSize="11.5" fontWeight={700} fill={brand}>
          03 压力与压缩管线
        </text>
        <text
          x={410}
          y={382}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          pre-step · request-error
        </text>
      </motion.g>

      {/* ================= RIGHT SPINE: Session Log & Surface (Order 9) ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1), 0.1)}
        style={nodeInteractiveStyle(9)}
        onClick={() => handleClick(9, 'surface-spine')}
      >
        <rect
          x={462}
          y={20}
          width={158}
          height={586}
          rx={24}
          fill={isCurrent(9, 'surface-spine') ? brandSoft : 'var(--color-bg-nested)'}
          stroke={isCurrent(9, 'surface-spine') ? brand : 'var(--color-border-strong)'}
          strokeWidth={isCurrent(9, 'surface-spine') ? 2 : 1.1}
        />
        <text
          x={541}
          y={45}
          textAnchor="middle"
          fontSize="12"
          fontWeight={700}
          fill={isCurrent(9, 'surface-spine') ? brand : 'var(--color-text-primary)'}
        >
          Session Log
        </text>
        <text
          x={541}
          y={61}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          Append-only · Surface
        </text>

        {/* Spine Internal Cards (Visual Only) */}
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x={474}
            y={76}
            width={134}
            height={78}
            rx={14}
            fill="var(--color-bg-surface)"
          />
          <text
            x={541}
            y={98}
            textAnchor="middle"
            fontSize="11"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            Node 0 锁死前缀
          </text>
          <text
            x={541}
            y={116}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            system/message
          </text>
          <text
            x={541}
            y={132}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
          >
            补丁追加在末尾
          </text>

          <rect
            x={474}
            y={214}
            width={134}
            height={112}
            rx={14}
            fill="var(--color-bg-surface)"
          />
          <text
            x={541}
            y={238}
            textAnchor="middle"
            fontSize="11"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            surface.nodes
          </text>
          <text
            x={541}
            y={258}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            轻量活跃 seq 数组
          </text>
          <text
            x={541}
            y={276}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
          >
            模型读压缩视图
          </text>
          <text
            x={541}
            y={294}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
          >
            前端留完整原文
          </text>

          <rect
            x={474}
            y={438}
            width={134}
            height={152}
            rx={14}
            fill="var(--color-bg-surface)"
          />
          <text
            x={541}
            y={462}
            textAnchor="middle"
            fontSize="11"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            压缩事件与锁
          </text>
          <text
            x={541}
            y={484}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            compaction/prune
          </text>
          <text
            x={541}
            y={504}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            image/offload
          </text>
          <text
            x={541}
            y={524}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            compaction/start
          </text>
          <text
            x={541}
            y={546}
            textAnchor="middle"
            fontSize="10"
            fontWeight={600}
            fill={brand}
          >
            Surface replace
          </text>
          <text
            x={541}
            y={566}
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--color-text-muted)"
          >
            旧历史字节零修改
          </text>
        </g>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 */}
      <motion.path
        d="M 224 108 L 224 176"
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
        d="M 224 220 L 224 232"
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
        d="M 224 274 L 224 286"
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
        d="M 224 328 L 224 392"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(5) ? 1 : 0, opacity: isVisible(5) ? 1 : 0 }}
        transition={pathTransition(isVisible(5))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 5 -> 6 (Main: Pressure -> Tool Pruner) */}
      <motion.path
        d="M 164 440 L 164 454 L 128 454 L 128 468"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(6) ? 1 : 0, opacity: isVisible(6) ? 1 : 0 }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 6 -> 8 (Still over threshold -> Basic Compaction) */}
      <motion.path
        d="M 128 518 L 128 548"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(8) ? 1 : 0, opacity: isVisible(8) ? 1 : 0 }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 8 -> Spine (Main write: compaction/start + Surface replace) */}
      <motion.path
        d="M 410 574 L 456 574"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(8) ? 1 : 0, opacity: isVisible(8) ? 1 : 0 }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: Left plugins <-> Session Log Spine */}
      {/* 1 <-> Spine (Node 0 lock & tail patch) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 414 82 L 456 82"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      {/* 3 -> Spine (Spill preview appended to log) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 410 255 L 456 255"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>
      {/* 6 -> Spine (compaction/prune + Surface replace) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 218 494 L 224 494 L 224 532 L 456 532"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>

      {/* Muted Dashed: Conditional IMAGE_OFFLOAD_REQUIRED -> 7 -> Spine */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 284 440 L 284 454 L 320 454 L 320 468"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
        <path
          d="M 410 494 L 456 494"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. System Prompt Prefix Lock */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'system-prefix')}
      >
        <rect
          x={38}
          y={56}
          width={372}
          height={52}
          rx={24}
          fill={nodeFill(1, 'system-prefix')}
          stroke={nodeStroke(1, 'system-prefix')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={87}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 System Prompt 前缀锁与尾部补丁
        </text>
      </motion.g>

      {/* 2. Timeout Policy */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'timeout-policy')}
      >
        <rect
          x={38}
          y={180}
          width={372}
          height={40}
          rx={20}
          fill={nodeFill(2, 'timeout-policy')}
          stroke={nodeStroke(2, 'timeout-policy')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={205}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 超时策略 timeout-policy
        </text>
      </motion.g>

      {/* 3. Spill Policy */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'spill-policy')}
      >
        <rect
          x={38}
          y={236}
          width={372}
          height={40}
          rx={20}
          fill={nodeFill(3, 'spill-policy')}
          stroke={nodeStroke(3, 'spill-policy')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={261}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 入库前落盘 spill-policy（头尾 50%）
        </text>
      </motion.g>

      {/* 4. Repeat Tool Reminder */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'repeat-guard')}
      >
        <rect
          x={38}
          y={290}
          width={372}
          height={38}
          rx={19}
          fill={nodeFill(4, 'repeat-guard')}
          stroke={nodeStroke(4, 'repeat-guard')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={314}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          04 重复调用提醒 repeat-tool-reminder
        </text>
      </motion.g>

      {/* 5. Pressure Gate */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'pressure-gate')}
      >
        <rect
          x={38}
          y={396}
          width={372}
          height={44}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={38}
          y={396}
          width={372}
          height={44}
          rx={22}
          fill={nodeFill(5, 'pressure-gate', true)}
          stroke={nodeStroke(5, 'pressure-gate')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={423}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          05 水位压力门控 · W×0.8 / W-O-65536
        </text>
      </motion.g>

      {/* 6. Tool Result Pruner */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'tool-pruner')}
      >
        <rect
          x={38}
          y={472}
          width={180}
          height={46}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={38}
          y={472}
          width={180}
          height={46}
          rx={22}
          fill={nodeFill(6, 'tool-pruner', true)}
          stroke={nodeStroke(6, 'tool-pruner')}
          strokeWidth={2}
        />
        <text
          x={128}
          y={500}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 工具结果裁剪
        </text>
      </motion.g>

      {/* 7. Image Offload */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'image-offload')}
      >
        <rect
          x={230}
          y={472}
          width={180}
          height={46}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={230}
          y={472}
          width={180}
          height={46}
          rx={22}
          fill={nodeFill(7, 'image-offload', true)}
          stroke={nodeStroke(7, 'image-offload')}
          strokeWidth={2}
        />
        <text
          x={320}
          y={500}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          07 图片卸载 offload
        </text>
      </motion.g>

      {/* 8. Basic Compaction (Cache-Preserving Summary) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'compaction-basic')}
      >
        <rect
          x={38}
          y={550}
          width={372}
          height={52}
          rx={24}
          fill="var(--color-bg-nested)"
        />
        <rect
          x={38}
          y={550}
          width={372}
          height={52}
          rx={24}
          fill={nodeFill(8, 'compaction-basic', true)}
          stroke={nodeStroke(8, 'compaction-basic')}
          strokeWidth={2}
        />
        <text
          x={224}
          y={581}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          08 前缀缓存复用摘要 compaction-basic
        </text>
      </motion.g>

      {/* Footer note inside Zone 3 */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={38}
          y={618}
          width={372}
          height={34}
          rx={12}
          fill="var(--color-bg-nested)"
        />
        <text
          x={224}
          y={639}
          textAnchor="middle"
          fontSize="11"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          原样回放前缀复用 KV Cache · 切小模型由旧模型代写
        </text>
      </motion.g>
    </svg>
  );
}
