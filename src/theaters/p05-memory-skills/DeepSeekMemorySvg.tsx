import { useId } from 'react';
import { motion } from 'motion/react';

const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export interface DeepSeekMemorySvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

export function DeepSeekMemorySvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: DeepSeekMemorySvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-mem-arrow-${uid}`;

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
      aria-label="DeepSeek Harness 历史会话检索、外置长期记忆边界与按需技能预设架构图"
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
      </defs>

      {/* ================= ZONE 1 (Top-Left): Built-in Session Log Full-Text Search ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={18}
          width={378}
          height={290}
          rx={24}
          fill={brandSoft}
          fillOpacity={0.22}
          stroke={brand}
          strokeOpacity={0.32}
          strokeWidth={1.1}
        />
        <text x={36} y={40} fontSize="11.5" fontWeight={700} fill={brand}>
          内核内置 · 历史日志检索
        </text>
        <text
          x={382}
          y={40}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          session-query · FTS5
        </text>
      </motion.g>

      {/* ================= ZONE 2 (Top-Right): Externalized Long-Term Memory Boundary ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4), 0.06)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={420}
          y={18}
          width={200}
          height={290}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text
          x={520}
          y={40}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={700}
          fill="var(--color-text-secondary)"
        >
          长期记忆外置边界
        </text>
        <text
          x={520}
          y={56}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          不进内核 · 两条平行路线
        </text>
      </motion.g>

      {/* ================= ZONE 3 (Bottom): Lazy Skills & Preset Generations ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6), 0.08)}
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={20}
          y={328}
          width={600}
          height={274}
          rx={24}
          fill="var(--color-bg-nested)"
          stroke="var(--color-border-strong)"
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text x={38} y={350} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          技能按需加载与角色预设
        </text>
        <text
          x={602}
          y={350}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          packages/skill/ · preset/
        </text>
      </motion.g>

      {/* ================= CONNECTOR PATHS ================= */}
      {/* 1 -> 2 -> 3 */}
      <motion.path
        d="M 209 116 L 209 136"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(2) ? 1 : 0, opacity: isVisible(2) ? 1 : 0 }}
        transition={pathTransition(isVisible(2))}
        style={{ pointerEvents: 'none' }}
      />
      <motion.path
        d="M 209 202 L 209 222"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(3) ? 1 : 0, opacity: isVisible(3) ? 1 : 0 }}
        transition={pathTransition(isVisible(3))}
        style={{ pointerEvents: 'none' }}
      />

      {/* 6 -> 7 */}
      <motion.path
        d="M 302 406 L 334 406"
        fill="none"
        stroke={brand}
        strokeWidth={1.8}
        markerEnd={`url(#${arrowId})`}
        initial={false}
        animate={{ pathLength: isVisible(7) ? 1 : 0, opacity: isVisible(7) ? 1 : 0 }}
        transition={pathTransition(isVisible(7))}
        style={{ pointerEvents: 'none' }}
      />

      {/* Brand Dashed: 6 & 7 converge cleanly into 8 (agentPreset) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.12)}
        style={{ pointerEvents: 'none' }}
      >
        <path
          d="M 170 446 L 170 468 L 470 468 L 470 446"
          fill="none"
          stroke={brand}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        <path
          d="M 320 468 L 320 492"
          fill="none"
          stroke={brand}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          markerEnd={`url(#${arrowId})`}
        />
        <rect x={246} y={458} width={148} height={20} rx={10} fill="var(--color-bg-nested)" />
        <rect x={246} y={458} width={148} height={20} rx={10} fill={brandSoft} />
        <text x={320} y={472} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
          人设 + 工具 + 技能打包
        </text>
      </motion.g>

      {/* ================= STAGE NODES ================= */}
      {/* 1. Append-only Session Log + SQLite FTS5 */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(1) ? 1 : 0 }}
        transition={nodeTransition(isVisible(1))}
        style={nodeInteractiveStyle(1)}
        onClick={() => handleClick(1, 'fts5-index')}
      >
        <rect x={36} y={54} width={346} height={62} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={54}
          width={346}
          height={62}
          rx={20}
          fill={nodeFill(1, 'fts5-index', true)}
          stroke={nodeStroke(1, 'fts5-index')}
          strokeWidth={2}
        />
        <text
          x={209}
          y={81}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          01 不可变原始日志 + SQLite FTS5
        </text>
        <text
          x={209}
          y={100}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          不受 /compact 影响 · 接口与索引后端解耦
        </text>
      </motion.g>

      {/* 2. 5 Cursor-Free Read-Only Tools */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(2) ? 1 : 0 }}
        transition={nodeTransition(isVisible(2))}
        style={nodeInteractiveStyle(2)}
        onClick={() => handleClick(2, 'query-tools')}
      >
        <rect x={36} y={140} width={346} height={62} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={140}
          width={346}
          height={62}
          rx={20}
          fill={nodeFill(2, 'query-tools', true)}
          stroke={nodeStroke(2, 'query-tools')}
          strokeWidth={2}
        />
        <text
          x={209}
          y={167}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          02 5 个只读检索工具（按需启用）
        </text>
        <text
          x={209}
          y={186}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          搜会话 / 搜事件 / 查血缘 / 查压缩链 / 读原文
        </text>
      </motion.g>

      {/* 3. Isolation & Anti-Overflow Guards */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(3) ? 1 : 0 }}
        transition={nodeTransition(isVisible(3))}
        style={nodeInteractiveStyle(3)}
        onClick={() => handleClick(3, 'query-guards')}
      >
        <rect x={36} y={226} width={346} height={62} rx={20} fill="var(--color-bg-nested)" />
        <rect
          x={36}
          y={226}
          width={346}
          height={62}
          rx={20}
          fill={nodeFill(3, 'query-guards', true)}
          stroke={nodeStroke(3, 'query-guards')}
          strokeWidth={2}
        />
        <text
          x={209}
          y={253}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          03 权限与结果护栏
        </text>
        <text
          x={209}
          y={272}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          cwd 严格隔离 · 限 100 条 · 复用 spill-policy
        </text>
      </motion.g>

      {/* 4. External MCP Memory (Parallel option 1, no arrows) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(4) ? 1 : 0 }}
        transition={nodeTransition(isVisible(4))}
        style={nodeInteractiveStyle(4)}
        onClick={() => handleClick(4, 'mcp-memory')}
      >
        <rect
          x={434}
          y={68}
          width={172}
          height={102}
          rx={18}
          fill={nodeFill(4, 'mcp-memory')}
          stroke={nodeStroke(4, 'mcp-memory')}
          strokeWidth={2}
        />
        <text
          x={520}
          y={97}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill="var(--color-text-primary)"
        >
          04 MCP 外置长期记忆
        </text>
        <text
          x={520}
          y={119}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
        >
          通过 --patch 按需挂载
        </text>
        <text
          x={520}
          y={139}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-secondary)"
        >
          Memorix / Engram
        </text>
        <text
          x={520}
          y={155}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          MCP Reference Graph
        </text>
      </motion.g>

      {/* 5. Domain-Specific Memory Boundary (Parallel option 2, no arrows) */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(5) ? 1 : 0 }}
        transition={nodeTransition(isVisible(5))}
        style={nodeInteractiveStyle(5)}
        onClick={() => handleClick(5, 'domain-memory')}
      >
        <rect
          x={434}
          y={186}
          width={172}
          height={102}
          rx={18}
          fill={nodeFill(5, 'domain-memory')}
          stroke={nodeStroke(5, 'domain-memory')}
          strokeWidth={2}
        />
        <text
          x={520}
          y={216}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight={700}
          fill="var(--color-text-primary)"
        >
          05 业务记忆留给上层
        </text>
        <text
          x={520}
          y={239}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-secondary)"
        >
          不绑死向量库与抽取管线
        </text>
        <text
          x={520}
          y={258}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          CRM / 日记 / 陪伴各自建模
        </text>
      </motion.g>

      {/* 6. Lazy Skill Catalog & Digest */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(6) ? 1 : 0 }}
        transition={nodeTransition(isVisible(6))}
        style={nodeInteractiveStyle(6)}
        onClick={() => handleClick(6, 'skill-catalog')}
      >
        <rect
          x={38}
          y={366}
          width={264}
          height={80}
          rx={20}
          fill={nodeFill(6, 'skill-catalog')}
          stroke={nodeStroke(6, 'skill-catalog')}
          strokeWidth={2}
        />
        <text
          x={170}
          y={395}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          06 按需技能目录与缓存保护
        </text>
        <text
          x={170}
          y={416}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          &lt;available_skills&gt; 500 字摘要
        </text>
        <text
          x={170}
          y={433}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          digest 无变化不重发 · 删空则明文废止
        </text>
      </motion.g>

      {/* 7. Dual Entry & Tri-Source Skills */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(7) ? 1 : 0 }}
        transition={nodeTransition(isVisible(7))}
        style={nodeInteractiveStyle(7)}
        onClick={() => handleClick(7, 'skill-dual-source')}
      >
        <rect
          x={338}
          y={366}
          width={264}
          height={80}
          rx={20}
          fill={nodeFill(7, 'skill-dual-source')}
          stroke={nodeStroke(7, 'skill-dual-source')}
          strokeWidth={2}
        />
        <text
          x={470}
          y={395}
          textAnchor="middle"
          fontSize="13"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          07 工具与 /name 双入口
        </text>
        <text
          x={470}
          y={416}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          共享正文渲染 · 高危可限仅人触发
        </text>
        <text
          x={470}
          y={433}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          支持本地目录 / 内置 Office / 远端 SSH
        </text>
      </motion.g>

      {/* 8. Preset Packaging & Generation Retention */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8))}
        style={nodeInteractiveStyle(8)}
        onClick={() => handleClick(8, 'preset-generation')}
      >
        <rect
          x={38}
          y={496}
          width={564}
          height={88}
          rx={20}
          fill={nodeFill(8, 'preset-generation')}
          stroke={nodeStroke(8, 'preset-generation')}
          strokeWidth={2}
        />
        <text
          x={320}
          y={526}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight={600}
          fill="var(--color-text-primary)"
        >
          08 角色预设与版本代际（agentPreset）
        </text>
        <text
          x={320}
          y={549}
          textAnchor="middle"
          fontSize="11"
          fill="var(--color-text-secondary)"
        >
          将人设、工具与技能打包为预设 · 配置更新后，运行中的老会话继续沿用旧版本
        </text>
        <text
          x={320}
          y={569}
          textAnchor="middle"
          fontSize="10"
          fill="var(--color-text-muted)"
        >
          实际版本记录在会话投影中 · 避免中途规则切换或前缀缓存失效
        </text>
      </motion.g>

      {/* ================= BOTTOM NOTE ================= */}
      <motion.g
        initial={false}
        animate={{ opacity: isVisible(8) ? 1 : 0 }}
        transition={nodeTransition(isVisible(8), 0.1)}
        style={{ pointerEvents: 'none' }}
      >
        <rect x={20} y={626} width={416} height={34} rx={17} fill="var(--color-bg-subtle)" />
        <text
          x={228}
          y={647}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={600}
          fill="var(--color-text-secondary)"
        >
          内核专注原始日志与扩展接口，不强绑向量库或抽取管线
        </text>
      </motion.g>
    </svg>
  );
}
