export interface ClaudeCodeContextSvgProps {
  isVisible: (order: number) => boolean;
  isCurrent: (order: number, id: string) => boolean;
  onSelectNode?: (order: number, id: string) => void;
  className?: string;
}

const COMPACTION_LEVELS = [
  {
    id: 'l1-budget',
    order: 5,
    level: 'L1',
    title: '超大工具输出存盘',
    desc: '超 50K 字符存磁盘留 2KB 预览，跨轮占位字节一致',
    cost: '免费',
    costWidth: 58,
    y: 254,
    highlightCost: false,
  },
  {
    id: 'l2-snip',
    order: 6,
    level: 'L2',
    title: '历史消息剪裁（Snip）',
    desc: '模型调 Snip 或 /force-snip 打标剥离，扣减后续阈值',
    cost: '免费',
    costWidth: 58,
    y: 310,
    highlightCost: false,
  },
  {
    id: 'l3-microcompact',
    order: 7,
    level: 'L3',
    title: '旧工具清理（Microcompact）',
    desc: '缓存冷本地清成占位；缓存热发 cache_edits 且后续每轮原位重发',
    cost: '免费 / 热删',
    costWidth: 74,
    y: 366,
    highlightCost: false,
  },
  {
    id: 'l4-collapse',
    order: 8,
    level: 'L4',
    title: '局部折叠（Context Collapse）',
    desc: '不改原文；平时 90% 渐进提交抑制 L5，遇 PTL 一次性全量提交',
    cost: '低成本',
    costWidth: 58,
    y: 422,
    highlightCost: false,
  },
  {
    id: 'l5-autocompact',
    order: 9,
    level: 'L5',
    title: '自动全量压缩（Autocompact）',
    desc: '复用 summary.md 或 9 段摘要，回注 5 文件 + PTL 兜底',
    cost: '兜底调模型',
    costWidth: 74,
    y: 478,
    highlightCost: true,
  },
] as const;

export function ClaudeCodeContextSvg({
  isVisible,
  isCurrent,
  onSelectNode,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: ClaudeCodeContextSvgProps) {
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';
  const clickable = Boolean(onSelectNode);

  const handleClick = (order: number, id: string) => {
    if (onSelectNode && isVisible(order)) {
      onSelectNode(order, id);
    }
  };

  const interactiveStyle = (order: number) => ({
    cursor: clickable && isVisible(order) ? 'pointer' : 'default',
    pointerEvents: (clickable && isVisible(order) ? 'auto' : 'none') as 'auto' | 'none',
  });

  const nodeStroke = (order: number, id: string) =>
    isCurrent(order, id) ? brand : 'transparent';

  const nodeFill = (order: number, id: string, defaultFill: string) =>
    isCurrent(order, id) ? brandSoft : defaultFill;

  return (
    <svg
      viewBox="0 0 640 690"
      className={className}
      role="img"
      aria-label="Claude Code 上下文工程与成本控制架构图"
    >
      {/* ================= BAND 1: Single Unified Horizontal Context Bar (Static | Dynamic) ================= */}
      <g>
        <rect
          x={16}
          y={10}
          width={608}
          height={196}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <text x={32} y={33} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          01 一次请求的上下文横条（前静态 · 后动态）
        </text>
        <text
          x={608}
          y={33}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          tools → system → messages
        </text>

        {/* Top Zone Headers (Static | Dynamic Cached | Fresh Turn Tail) */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x={28} y={46} width={236} height={22} rx={11} fill={brandSoft} />
          <text x={146} y={60.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            静态区 · 跨会话不变
          </text>

          <rect
            x={274}
            y={46}
            width={246}
            height={22}
            rx={11}
            fill="var(--color-bg-surface)"
          />
          <text
            x={397}
            y={60.5}
            textAnchor="middle"
            fontSize="10"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            动态区 · 命中上轮缓存
          </text>

          <rect
            x={530}
            y={46}
            width={80}
            height={22}
            rx={11}
            fill="var(--color-bg-surface)"
          />
          <text
            x={570}
            y={60.5}
            textAnchor="middle"
            fontSize="9.8"
            fontWeight={600}
            fill="var(--color-text-muted)"
          >
            新输入
          </text>
        </g>

        {/* Left Static Half: tools[] + system static */}
        <g style={interactiveStyle(1)} onClick={() => handleClick(1, 'api-tools')}>
          <path
            d="M 40 76 H 138 V 148 H 40 A 12 12 0 0 1 28 136 V 88 A 12 12 0 0 1 40 76 Z"
            fill={nodeFill(1, 'api-tools', 'var(--color-bg-surface)')}
            stroke={nodeStroke(1, 'api-tools')}
            strokeWidth={2}
          />
          <text
            x={83}
            y={107}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            tools[]
          </text>
          <text
            x={83}
            y={127}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            内置 + MCP
          </text>
        </g>

        {/* Hairline separator inside static half */}
        <line
          x1={139}
          y1={86}
          x2={139}
          y2={138}
          stroke="var(--color-border-strong)"
          strokeOpacity={0.6}
          strokeWidth={1}
          style={{ pointerEvents: 'none' }}
        />

        <g style={interactiveStyle(2)} onClick={() => handleClick(2, 'api-system-static')}>
          <rect
            x={140}
            y={76}
            width={124}
            height={72}
            rx={4}
            fill={nodeFill(2, 'api-system-static', 'var(--color-bg-surface)')}
            stroke={nodeStroke(2, 'api-system-static')}
            strokeWidth={2}
          />
          <text
            x={202}
            y={107}
            textAnchor="middle"
            fontSize="12"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            system 静态段
          </text>
          <text
            x={202}
            y={127}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            核心指令 · 规则
          </text>
        </g>

        {/* Divider 1: cache_control 1 (Static / Dynamic Boundary) */}
        <g style={{ pointerEvents: 'none' }}>
          <line
            x1={269}
            y1={46}
            x2={269}
            y2={166}
            stroke={brand}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <circle cx={269} cy={112} r={4} fill={brand} />
        </g>

        {/* Middle Dynamic Cached Half: system dynamic + history messages[] */}
        <g style={interactiveStyle(3)} onClick={() => handleClick(3, 'api-system-dynamic')}>
          <rect
            x={274}
            y={76}
            width={114}
            height={72}
            rx={4}
            fill={nodeFill(3, 'api-system-dynamic', 'var(--color-bg-surface)')}
            stroke={nodeStroke(3, 'api-system-dynamic')}
            strokeWidth={2}
          />
          <text
            x={331}
            y={107}
            textAnchor="middle"
            fontSize="11.8"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            system 动态段
          </text>
          <text
            x={331}
            y={127}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            风格 · 初始 Git
          </text>
        </g>

        {/* Hairline separator inside dynamic half */}
        <line
          x1={389}
          y1={86}
          x2={389}
          y2={138}
          stroke="var(--color-border-strong)"
          strokeOpacity={0.6}
          strokeWidth={1}
          style={{ pointerEvents: 'none' }}
        />

        <g style={interactiveStyle(4)} onClick={() => handleClick(4, 'api-messages')}>
          <rect
            x={390}
            y={76}
            width={130}
            height={72}
            rx={4}
            fill={nodeFill(4, 'api-messages', 'var(--color-bg-surface)')}
            stroke={nodeStroke(4, 'api-messages')}
            strokeWidth={2}
          />
          <text
            x={455}
            y={107}
            textAnchor="middle"
            fontSize="12"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            历史 messages
          </text>
          <text
            x={455}
            y={127}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            CLAUDE.md · 对话
          </text>
        </g>

        {/* Divider 2: cache_control 2 (Cached History / Fresh New Turn Boundary) */}
        <g style={{ pointerEvents: 'none' }}>
          <line
            x1={525}
            y1={46}
            x2={525}
            y2={166}
            stroke={brand}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <circle cx={525} cy={112} r={4} fill={brand} />
        </g>

        {/* Right Fresh Tail: New Turn Input (computed fresh, becomes cached next turn) */}
        <g style={interactiveStyle(4)} onClick={() => handleClick(4, 'api-messages')}>
          <path
            d="M 530 76 H 598 A 12 12 0 0 1 610 88 V 136 A 12 12 0 0 1 598 148 H 530 V 76 Z"
            fill={nodeFill(4, 'api-messages', 'var(--color-bg-surface)')}
            stroke={
              isCurrent(4, 'api-messages') ? brand : 'var(--color-border-strong)'
            }
            strokeWidth={isCurrent(4, 'api-messages') ? 2 : 1.2}
            strokeDasharray={isCurrent(4, 'api-messages') ? undefined : '4 3'}
          />
          <text
            x={570}
            y={107}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            本轮新增
          </text>
          <text
            x={570}
            y={127}
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--color-text-muted)"
          >
            新消息/工具
          </text>
        </g>

        {/* Bottom Cache Control & Pricing Strip aligned to exact dividers */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x={28} y={168} width={241} height={24} rx={12} fill={brandSoft} />
          <text x={148.5} y={183.5} textAnchor="middle" fontSize="9.8" fontWeight={700} fill={brand}>
            cache_control ① · 复用静态前缀
          </text>

          <rect
            x={274}
            y={168}
            width={251}
            height={24}
            rx={12}
            fill="var(--color-bg-surface)"
          />
          <text
            x={399.5}
            y={183.5}
            textAnchor="middle"
            fontSize="9.8"
            fontWeight={600}
            fill={brand}
          >
            cache_control ② · 复用前序历史
          </text>

          <rect
            x={530}
            y={168}
            width={80}
            height={24}
            rx={12}
            fill="var(--color-bg-surface)"
          />
          <text
            x={570}
            y={183.5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={600}
            fill="var(--color-text-muted)"
          >
            按原价算
          </text>
        </g>
      </g>

      {/* ================= BAND 2: Vertical 5-Level Progressive Compaction (No Arrows) ================= */}
      <g>
        <rect
          x={16}
          y={218}
          width={608}
          height={328}
          rx={22}
          fill="var(--color-bg-nested)"
        />
        <text x={32} y={241} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          02 消息历史膨胀 · 5 级渐进压缩
        </text>
        <text
          x={608}
          y={241}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          价格由低到高 · 优先本地免费腾空间
        </text>

        {COMPACTION_LEVELS.map((item) => {
          const active = isCurrent(item.order, item.id);
          return (
            <g
              key={item.id}
              style={interactiveStyle(item.order)}
              onClick={() => handleClick(item.order, item.id)}
            >
              <rect
                x={30}
                y={item.y}
                width={580}
                height={48}
                rx={14}
                fill={nodeFill(item.order, item.id, 'var(--color-bg-surface)')}
                stroke={nodeStroke(item.order, item.id)}
                strokeWidth={2}
              />

              {/* Level Pill */}
              <rect
                x={44}
                y={item.y + 13}
                width={38}
                height={22}
                rx={8}
                fill={active ? brand : brandSoft}
              />
              <text
                x={63}
                y={item.y + 27.5}
                textAnchor="middle"
                fontSize="11"
                fontWeight={700}
                fill={active ? '#FFFFFF' : brand}
              >
                {item.level}
              </text>

              {/* Title & Desc */}
              <text
                x={94}
                y={item.y + 21}
                fontSize="12.5"
                fontWeight={700}
                fill="var(--color-text-primary)"
              >
                {item.title}
              </text>
              <text
                x={94}
                y={item.y + 38}
                fontSize="10.5"
                fill="var(--color-text-secondary)"
              >
                {item.desc}
              </text>

              {/* Cost Tag */}
              <rect
                x={598 - item.costWidth}
                y={item.y + 13}
                width={item.costWidth}
                height={22}
                rx={11}
                fill={item.highlightCost ? brandSoft : 'var(--color-bg-nested)'}
              />
              <text
                x={598 - item.costWidth / 2}
                y={item.y + 27.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight={600}
                fill={item.highlightCost ? brand : 'var(--color-text-secondary)'}
              >
                {item.cost}
              </text>
            </g>
          );
        })}
      </g>

      {/* ================= BAND 3: Prompt Cache Guard & Cost Budget ================= */}
      <g>
        <rect
          x={16}
          y={558}
          width={608}
          height={122}
          rx={22}
          fill={brandSoft}
          fillOpacity={0.28}
        />
        <text x={32} y={581} fontSize="11.5" fontWeight={700} fill={brand}>
          03 缓存保护与成本预算
        </text>
        <text
          x={608}
          y={581}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill={brand}
          fillOpacity={0.85}
        >
          护住前缀命中率 · 兜住费用上限
        </text>

        {/* Left Card: 4-Layer Cache Guard */}
        <g style={interactiveStyle(10)} onClick={() => handleClick(10, 'cache-guard')}>
          <rect
            x={30}
            y={594}
            width={282}
            height={72}
            rx={16}
            fill="var(--color-bg-nested)"
          />
          <rect
            x={30}
            y={594}
            width={282}
            height={72}
            rx={16}
            fill={nodeFill(10, 'cache-guard', 'var(--color-bg-nested)')}
            stroke={nodeStroke(10, 'cache-guard')}
            strokeWidth={2}
          />
          <text
            x={171}
            y={624}
            textAnchor="middle"
            fontSize="13"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            四层前缀缓存保护与归因
          </text>
          <text
            x={171}
            y={645}
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--color-text-secondary)"
          >
            DANGEROUS_ 护栏 · 只开不关锁定 · 哈希归因
          </text>
        </g>

        {/* Right Card: Token Metering & Cost Budget */}
        <g style={interactiveStyle(11)} onClick={() => handleClick(11, 'budget-meter')}>
          <rect
            x={328}
            y={594}
            width={282}
            height={72}
            rx={16}
            fill="var(--color-bg-nested)"
          />
          <rect
            x={328}
            y={594}
            width={282}
            height={72}
            rx={16}
            fill={nodeFill(11, 'budget-meter', 'var(--color-bg-nested)')}
            stroke={nodeStroke(11, 'budget-meter')}
            strokeWidth={2}
          />
          <text
            x={469}
            y={624}
            textAnchor="middle"
            fontSize="13"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            用量估算、输出节流与总预算
          </text>
          <text
            x={469}
            y={645}
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--color-text-secondary)"
          >
            锚点零延迟估算 · 8K→64K · 跨压缩结转
          </text>
        </g>
      </g>
    </svg>
  );
}
