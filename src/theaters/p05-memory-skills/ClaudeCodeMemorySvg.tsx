import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface ClaudeCodeMemorySvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function ClaudeCodeMemorySvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: ClaudeCodeMemorySvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-mem-arrow-${uid}`;
  const arrowMutedId = `cc-mem-arrow-muted-${uid}`;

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
      aria-label="Claude Code 轻量文件记忆与渐进式技能架构图"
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

      {/* ================= ZONE A: Built-in File Memory System ================= */}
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
          height={304}
          rx={26}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={40} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          内置轻量文件记忆系统
        </text>
        <text
          x={602}
          y={40}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          src/memdir/ · extractMemories/
        </text>
      </motion.g>

      {/* ================= ZONE B: Progressive Skills System ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={344}
          width={600}
          height={254}
          rx={26}
          fill={brandSoft}
          fillOpacity={0.26}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={38} y={366} fontSize="11.5" fontWeight={700} fill={brand}>
          渐进式技能系统
        </text>
        <text
          x={602}
          y={366}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          src/skills/ · SkillTool
        </text>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 (Write topic file & maintain MEMORY.md index) */}
      <motion.path
        d="M 302 89 L 334 89"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(2) ? 1 : 0, opacity: isVisible(2) ? 1 : 0 }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 1 -> 3 (Scan memory directory frontmatter) */}
      <motion.path
        d="M 150 122 L 150 166"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(3) ? 1 : 0, opacity: isVisible(3) ? 1 : 0 }}
        transition={pathTransition(isVisible(3))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 3 -> 4 (Attach freshness warnings & verify) */}
      <motion.path
        d="M 302 204 L 334 204"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(4) ? 1 : 0, opacity: isVisible(4) ? 1 : 0 }}
        transition={pathTransition(isVisible(4))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: 4 -> 1 (Stop Hook background forked agent writes back to memdir) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.14)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 470 170 L 470 145 L 246 145 L 246 126"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
        <rect x={300} y={135} width={118} height={20} rx={10} fill="var(--color-bg-nested)" />
        <rect x={300} y={135} width={118} height={20} rx={10} fill={brandSoft} />
        <text x={359} y={149} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
          后台提取写回目录
        </text>
      </motion.g>

      {/* 5 -> 6 */}
      <motion.path
        d="M 302 414 L 334 414"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(6) ? 1 : 0, opacity: isVisible(6) ? 1 : 0 }}
        transition={pathTransition(isVisible(6))}
        style={{ pointerEvents: 'none' }}
      />
      {/* 6 -> 7 (Clean corridor y=466 between row 3 and row 4) */}
      <motion.path
        d="M 470 446 L 470 466 L 170 466 L 170 484"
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
        d="M 302 522 L 334 522"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(8) ? 1 : 0, opacity: isVisible(8) ? 1 : 0 }}
        transition={pathTransition(isVisible(8))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: Skill injection down to context exit */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 170 554 L 170 618"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. Closed 4-Type Memory & Path Security */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'closed-memory')}
      >
        <rect
          x={38}
          y={56}
          width={264}
          height={66}
          rx={20}
          fill={nodeFill(1, 'closed-memory')}
          stroke={nodeStroke(1, 'closed-memory')}
          strokeWidth={2}
        />
        <text
          x={170}
          y={84}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 四类封闭记忆与目录安全
        </text>
        <text
          x={170}
          y={104}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          user / feedback / project / reference
        </text>
      </motion.g>

      {/* 2. MEMORY.md Index & Dual Truncation */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'memory-index')}
      >
        <rect
          x={338}
          y={56}
          width={264}
          height={66}
          rx={20}
          fill={nodeFill(2, 'memory-index')}
          stroke={nodeStroke(2, 'memory-index')}
          strokeWidth={2}
        />
        <text
          x={470}
          y={84}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 MEMORY.md 索引与双层截断
        </text>
        <text
          x={470}
          y={104}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          200 行 / 25KB 上限 · 开机自动加载
        </text>
      </motion.g>

      {/* 3. Single-Pass Scan & Sonnet Recall */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'semantic-recall')}
      >
        <rect
          x={38}
          y={170}
          width={264}
          height={68}
          rx={20}
          fill={nodeFill(3, 'semantic-recall')}
          stroke={nodeStroke(3, 'semantic-recall')}
          strokeWidth={2}
        />
        <text
          x={170}
          y={199}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 单次扫描与 Sonnet 语义召回
        </text>
        <text
          x={170}
          y={219}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          前 30 行元数据 · 异步预取最多 5 条
        </text>
      </motion.g>

      {/* 4. Freshness Guard & Background Extraction */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'freshness-extract')}
      >
        <rect
          x={338}
          y={170}
          width={264}
          height={68}
          rx={20}
          fill={nodeFill(4, 'freshness-extract')}
          stroke={nodeStroke(4, 'freshness-extract')}
          strokeWidth={2}
        />
        <text
          x={470}
          y={199}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          04 新鲜度告警与后台记忆提取
        </text>
        <text
          x={470}
          y={219}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          防盲信核验 · Fork 代理共享缓存
        </text>
      </motion.g>

      {/* Zone A Scope Strip */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={38} y={258} width={564} height={42} rx={14} fill="var(--color-bg-surface)" />
        <text
          x={320}
          y={283}
          textAnchor="middle"
          fontSize="11"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          多作用域隔离：个人私有 · 团队共享（TEAMMEM）· 子 Agent 独立记忆 · KAIROS 按日日志
        </text>
      </motion.g>

      {/* 5. Five-Source Loading & 1% Budget Catalog */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'skill-discovery')}
      >
        <rect x={38} y={382} width={264} height={64} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={38}
          y={382}
          width={264}
          height={64}
          rx={20}
          fill={nodeFill(5, 'skill-discovery', true)}
          stroke={nodeStroke(5, 'skill-discovery')}
          strokeWidth={2}
        />
        <text
          x={170}
          y={410}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          05 五源懒加载与 1% 预算目录
        </text>
        <text
          x={170}
          y={429}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          内置优先 · 仅读 Frontmatter
        </text>
      </motion.g>

      {/* 6. Prompt Pipeline & Whitelist Security */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'skill-preprocess')}
      >
        <rect x={338} y={382} width={264} height={64} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={338}
          y={382}
          width={264}
          height={64}
          rx={20}
          fill={nodeFill(6, 'skill-preprocess', true)}
          stroke={nodeStroke(6, 'skill-preprocess')}
          strokeWidth={2}
        />
        <text
          x={470}
          y={410}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 提示词预处理与白名单安全
        </text>
        <text
          x={470}
          y={429}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          参数 / 环境变量 / 本地内联 Shell
        </text>
      </motion.g>

      {/* 7. Dual Invocation: Inline vs Fork */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'skill-exec')}
      >
        <rect x={38} y={488} width={264} height={66} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={38}
          y={488}
          width={264}
          height={66}
          rx={20}
          fill={nodeFill(7, 'skill-exec', true)}
          stroke={nodeStroke(7, 'skill-exec')}
          strokeWidth={2}
        />
        <text
          x={170}
          y={516}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          07 双入口执行：Inline 与 Fork
        </text>
        <text
          x={170}
          y={536}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          /name 与 SkillTool 汇合 · 上下文隔离
        </text>
      </motion.g>

      {/* 8. Post-Compact Skill Recovery */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'skill-recovery')}
      >
        <rect x={338} y={488} width={264} height={66} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={338}
          y={488}
          width={264}
          height={66}
          rx={20}
          fill={nodeFill(8, 'skill-recovery', true)}
          stroke={nodeStroke(8, 'skill-recovery')}
          strokeWidth={2}
        />
        <text
          x={470}
          y={516}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          08 压缩后恢复与代理隔离
        </text>
        <text
          x={470}
          y={536}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          按最近调用回注 · 5K/技能 · 25K 总限
        </text>
      </motion.g>

      {/* ================= BOTTOM EXIT ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={28} y={624} width={384} height={34} rx={17} fill="var(--color-bg-subtle)" />
        <text
          x={220}
          y={645}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          召回记忆与技能均以 &lt;system-reminder&gt; 注入，不破坏前缀
        </text>
      </motion.g>
    </svg>
  );
}
