import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface DeepSeekToolsSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function DeepSeekToolsSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: DeepSeekToolsSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-tool-arrow-${uid}`;
  const arrowMutedId = `dsh-tool-arrow-muted-${uid}`;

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
      aria-label="DeepSeek Harness 工具系统、PTC 沙箱与三角 Seam 架构图"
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

      {/* ================= ZONE 1: Two-Layer Registry & Dual Mode ================= */}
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
          height={108}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={40} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          两层注册表与调用范式
        </text>
        <text
          x={602}
          y={40}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          packages/core/tools
        </text>
      </motion.g>

      {/* ================= ZONE 2: Left Scheduling & 3-Stage 5-Gate Pipeline ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.06)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={156}
          width={366}
          height={334}
          rx={24}
          fill={brandSoft}
          fillOpacity={0.22}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={36} y={178} fontSize="11.5" fontWeight={700} fill={brand}>
          调度与 5 关流水线
        </text>
        <text
          x={370}
          y={178}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          batch.ts · pipeline.ts
        </text>
      </motion.g>

      {/* ================= ZONE 3: Right PTC Sandbox & Code Workflow ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.06)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={414}
          y={156}
          width={206}
          height={334}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text
          x={517}
          y={178}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={700}
          fill="var(--color-text-secondary)"
        >
          PTC 沙箱与代码工作流
        </text>
      </motion.g>

      {/* ================= ZONE 4: Bottom Tri-Part Seam & MCP Bridge ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={520}
          width={424}
          height={146}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={542} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          底层执行底座与外部桥接
        </text>
        <text
          x={426}
          y={542}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          Seam · mcp-client
        </text>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 */}
      <motion.path
        d="M 312 82 L 340 82"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(2) ? 1 : 0, opacity: isVisible(2) ? 1 : 0 }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />

      {/* 2 -> 3 (Native route: down -> left -> down into batch scheduler, avoiding Zone 2 title) */}
      <motion.path
        d="M 420 110 L 420 140 L 203 140 L 203 190"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(3) ? 1 : 0, opacity: isVisible(3) ? 1 : 0 }}
        transition={pathTransition(isVisible(3))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={282} y={130} width={54} height={20} rx={10} fill="var(--color-bg-surface)" />
        <rect x={282} y={130} width={54} height={20} rx={10} fill={brandSoft} />
        <text x={309} y={144} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
          Native
        </text>
      </motion.g>

      {/* 2 -> 7 (PTC route: straight down into right PTC Sandbox) */}
      <motion.path
        d="M 517 110 L 517 190"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(7) ? 1 : 0, opacity: isVisible(7) ? 1 : 0 }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={494} y={130} width={46} height={20} rx={10} fill="var(--color-bg-surface)" />
        <rect x={494} y={130} width={46} height={20} rx={10} fill={brandSoft} />
        <text x={517} y={144} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
          PTC
        </text>
      </motion.g>

      {/* 3 -> 4 -> 5 -> 6 */}
      <motion.path
        d="M 203 240 L 203 258"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(4) ? 1 : 0, opacity: isVisible(4) ? 1 : 0 }}
        transition={pathTransition(isVisible(4))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.path
        d="M 203 308 L 203 326"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(5) ? 1 : 0, opacity: isVisible(5) ? 1 : 0 }}
        transition={pathTransition(isVisible(5))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.path
        d="M 203 376 L 203 394"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(6) ? 1 : 0, opacity: isVisible(6) ? 1 : 0 }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: PTC Sandbox (7) <-> Host 5-Gate Pipeline (4 & 5) via IPC */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 426 284 L 376 284"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
        <path
          d="M 376 352 L 426 352"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>

      {/* Brand Dashed: Pipeline <-> Bottom Seam & MCP Base (9) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 203 494 L 203 550"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>

      {/* Muted Dashed: 7 -> 8 (workflow-ptc reuses ptc-runtime-node sandbox) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 517 316 L 517 346"
          fill="none"
          stroke="var(--color-text-muted)"
          strokeWidth={1.4}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowMutedId})`}
        />
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. Registry, Restrict & ToolStep */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'registry-step')}
      >
        <rect
          x={38}
          y={54}
          width={274}
          height={56}
          rx={22}
          fill={nodeFill(1, 'registry-step')}
          stroke={nodeStroke(1, 'registry-step')}
          strokeWidth={2}
        />
        <text
          x={175}
          y={79}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 注册裁剪与 ToolStep 快照
        </text>
        <text
          x={175}
          y={97}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          restrict 交集 · 动态开关 · === 锁引用
        </text>
      </motion.g>

      {/* 2. Dual Root Registry */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'dual-root')}
      >
        <rect
          x={344}
          y={54}
          width={258}
          height={56}
          rx={22}
          fill={nodeFill(2, 'dual-root')}
          stroke={nodeStroke(2, 'dual-root')}
          strokeWidth={2}
        />
        <text
          x={473}
          y={79}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 双根注册表 Native ↔ PTC
        </text>
        <text
          x={473}
          y={97}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          setRoot() 切换 · 工具代码零改动
        </text>
      </motion.g>

      {/* 3. Batch Scheduler */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'batch-scheduler')}
      >
        <rect x={36} y={194} width={334} height={46} rx={22} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={194}
          width={334}
          height={46}
          rx={22}
          fill={nodeFill(3, 'batch-scheduler', true)}
          stroke={nodeStroke(3, 'batch-scheduler')}
          strokeWidth={2}
        />
        <text
          x={203}
          y={222}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 批量调度：并发池（上限 10）与独占屏障
        </text>
      </motion.g>

      {/* 4. Stage 1 prepare */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'stage-prepare')}
      >
        <rect x={36} y={262} width={334} height={46} rx={22} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={262}
          width={334}
          height={46}
          rx={22}
          fill={nodeFill(4, 'stage-prepare', true)}
          stroke={nodeStroke(4, 'stage-prepare')}
          strokeWidth={2}
        />
        <text
          x={203}
          y={290}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          04 阶段一 prepare：审批与一票否决守卫
        </text>
      </motion.g>

      {/* 5. Stage 2 dispatch */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'stage-dispatch')}
      >
        <rect x={36} y={330} width={334} height={46} rx={22} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={330}
          width={334}
          height={46}
          rx={22}
          fill={nodeFill(5, 'stage-dispatch', true)}
          stroke={nodeStroke(5, 'stage-dispatch')}
          strokeWidth={2}
        />
        <text
          x={203}
          y={358}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          05 阶段二 dispatch：包装层与双通道输出
        </text>
      </motion.g>

      {/* 6. Stage 3 complete */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'stage-complete')}
      >
        <rect x={36} y={398} width={334} height={46} rx={22} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={398}
          width={334}
          height={46}
          rx={22}
          fill={nodeFill(6, 'stage-complete', true)}
          stroke={nodeStroke(6, 'stage-complete')}
          strokeWidth={2}
        />
        <text
          x={203}
          y={426}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 阶段三 complete：质检与只读广播
        </text>
      </motion.g>

      {/* Footer Note inside Zone 2 */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={36} y={454} width={334} height={24} rx={12} fill="var(--color-bg-nested)" />
        <text
          x={203}
          y={470}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          仅 dispatch 并发重叠 · 前后严格按模型原序提交
        </text>
      </motion.g>

      {/* 7. PTC Sandbox (run_code) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'ptc-sandbox')}
      >
        <rect
          x={428}
          y={194}
          width={178}
          height={122}
          rx={20}
          fill={nodeFill(7, 'ptc-sandbox')}
          stroke={nodeStroke(7, 'ptc-sandbox')}
          strokeWidth={2}
        />
        <text
          x={517}
          y={224}
          textAnchor="middle"
          fontSize="13"
          fontWeight={700}
          fill="var(--color-text-primary)"
        >
          07 PTC 沙箱执行器
        </text>
        <text
          x={517}
          y={246}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
        >
          run_code · TS SDK
        </text>
        <text
          x={517}
          y={268}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-secondary)"
        >
          独立 Node 进程 + OS 沙箱
        </text>
        <text
          x={517}
          y={286}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          Scoped REPL 跨轮留变量
        </text>
        <text
          x={517}
          y={303}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          仅 inspect() 输出进上下文
        </text>
      </motion.g>

      {/* 8. Dynamic Code Workflow (workflow-ptc) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'workflow-ptc')}
      >
        <rect
          x={428}
          y={352}
          width={178}
          height={102}
          rx={20}
          fill={nodeFill(8, 'workflow-ptc')}
          stroke={nodeStroke(8, 'workflow-ptc')}
          strokeWidth={2}
        />
        <text
          x={517}
          y={380}
          textAnchor="middle"
          fontSize="13"
          fontWeight={700}
          fill="var(--color-text-primary)"
        >
          08 动态代码工作流
        </text>
        <text
          x={517}
          y={401}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
        >
          workflow-ptc
        </text>
        <text
          x={517}
          y={422}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-secondary)"
        >
          agent / parallel / pipeline
        </text>
        <text
          x={517}
          y={440}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          编排多子 Agent · 上限 1000
        </text>
      </motion.g>

      {/* 9. Tri-Part Seam & MCP Bridge */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(9) ? 1 : 0 }}
        transition={nodeTransition(isVisible(9))}
        style={nodeInteractiveStyle(9)}
        onClick={() => handleClick(9, 'seam-mcp')}
      >
        <rect
          x={38}
          y={554}
          width={388}
          height={48}
          rx={22}
          fill={nodeFill(9, 'seam-mcp')}
          stroke={nodeStroke(9, 'seam-mcp')}
          strokeWidth={2}
        />
        <text
          x={232}
          y={583}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          09 三角 Seam 解耦与 MCP 外部桥接
        </text>

        {/* Bottom 3 visual badges inside Zone 4 */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x={38} y={614} width={122} height={36} rx={12} fill="var(--color-bg-surface)" />
          <text
            x={99}
            y={636}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            接口 Definition
          </text>

          <rect x={171} y={614} width={122} height={36} rx={12} fill="var(--color-bg-surface)" />
          <text
            x={232}
            y={636}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            后端 local / ssh
          </text>

          <rect x={304} y={614} width={122} height={36} rx={12} fill="var(--color-bg-surface)" />
          <text
            x={365}
            y={636}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            MCP 按需桥接
          </text>
        </g>
      </motion.g>
    </svg>
  );
}
