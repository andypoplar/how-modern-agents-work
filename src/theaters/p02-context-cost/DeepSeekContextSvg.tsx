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
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';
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
      aria-label="DeepSeek Harness 上下文工程与成本控制架构图"
    >
      {/* ================= BAND 1: Horizontal Context Bar (Node 0 Locked | Append-only Tail) ================= */}
      <g>
        <rect x={16} y={10} width={608} height={194} rx={22} fill="var(--color-bg-nested)" />
        <text x={32} y={32} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          01 一次请求的上下文横条（前锁死 · 后只追加）
        </text>
        <text
          x={608}
          y={32}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          自动前缀缓存 · 无需手动打断点
        </text>

        {/* Top Zone Headers */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x={28} y={44} width={274} height={22} rx={11} fill={brandSoft} />
          <text x={165} y={58.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            首轮锁死区 · 会话中绝不回改
          </text>

          <rect
            x={312}
            y={44}
            width={296}
            height={22}
            rx={11}
            fill="var(--color-bg-surface)"
          />
          <text
            x={460}
            y={58.5}
            textAnchor="middle"
            fontSize="10"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            末尾只追加区 · 插件变更不碰旧前缀
          </text>
        </g>

        {/* Segment 1: tools[] */}
        <g style={interactiveStyle(1)} onClick={() => handleClick(1, 'dsh-tools')}>
          <path
            d="M 40 74 H 153 V 144 H 40 A 12 12 0 0 1 28 132 V 86 A 12 12 0 0 1 40 74 Z"
            fill={nodeFill(1, 'dsh-tools', 'var(--color-bg-surface)')}
            stroke={nodeStroke(1, 'dsh-tools')}
            strokeWidth={2}
          />
          <text
            x={90.5}
            y={104}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            tools[]
          </text>
          <text
            x={90.5}
            y={124}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            固定顺序 / PTC
          </text>
        </g>

        <line
          x1={154}
          y1={84}
          x2={154}
          y2={134}
          stroke="var(--color-border-strong)"
          strokeOpacity={0.6}
          strokeWidth={1}
          style={{ pointerEvents: 'none' }}
        />

        {/* Segment 2: Node 0 System Prompt (Locked) */}
        <g style={interactiveStyle(2)} onClick={() => handleClick(2, 'system-prefix')}>
          <rect
            x={155}
            y={74}
            width={147}
            height={70}
            rx={4}
            fill={nodeFill(2, 'system-prefix', 'var(--color-bg-surface)')}
            stroke={nodeStroke(2, 'system-prefix')}
            strokeWidth={2}
          />
          <text
            x={228.5}
            y={104}
            textAnchor="middle"
            fontSize="12"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            第 0 条 system
          </text>
          <text
            x={228.5}
            y={124}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            开场锁死 · 禁写 cwd
          </text>
        </g>

        {/* Locked vs Append-only Divider */}
        <g style={{ pointerEvents: 'none' }}>
          <line
            x1={307}
            y1={44}
            x2={307}
            y2={152}
            stroke={brand}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <circle cx={307} cy={109} r={4} fill={brand} />
        </g>

        {/* Segment 3: History + Persistent Context Plugins */}
        <g style={interactiveStyle(3)} onClick={() => handleClick(3, 'context-plugins')}>
          <rect
            x={312}
            y={74}
            width={158}
            height={70}
            rx={4}
            fill={nodeFill(3, 'context-plugins', 'var(--color-bg-surface)')}
            stroke={nodeStroke(3, 'context-plugins')}
            strokeWidth={2}
          />
          <text
            x={391}
            y={104}
            textAnchor="middle"
            fontSize="12"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            对话 + 独立上下文
          </text>
          <text
            x={391}
            y={124}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            消息 · AGENTS.md · 时间
          </text>
        </g>

        <line
          x1={471}
          y1={84}
          x2={471}
          y2={134}
          stroke="var(--color-border-strong)"
          strokeOpacity={0.6}
          strokeWidth={1}
          style={{ pointerEvents: 'none' }}
        />

        {/* Segment 4: Tail System Patch */}
        <g style={interactiveStyle(4)} onClick={() => handleClick(4, 'system-patch')}>
          <path
            d="M 472 74 H 596 A 12 12 0 0 1 608 86 V 132 A 12 12 0 0 1 596 144 H 472 V 74 Z"
            fill={nodeFill(4, 'system-patch', 'var(--color-bg-surface)')}
            stroke={nodeStroke(4, 'system-patch')}
            strokeWidth={2}
          />
          <text
            x={540}
            y={104}
            textAnchor="middle"
            fontSize="12"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            末尾 system 补丁
          </text>
          <text
            x={540}
            y={124}
            textAnchor="middle"
            fontSize="9.8"
            fill="var(--color-text-secondary)"
          >
            变更追尾 · 压缩重整
          </text>
        </g>

        {/* Bottom Auto-Cache Explanation Strip */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x={28} y={162} width={580} height={26} rx={13} fill={brandSoft} />
          <text x={318} y={178.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            服务端自动前缀缓存 · 第 0 条起只增不改即持续命中，等 /compact 再把末尾补丁合并回第 0 条
          </text>
        </g>
      </g>

      {/* ================= BAND 2: Tool-Phase Guards (Pre-Log, Zero Cache Damage) ================= */}
      <g>
        <rect x={16} y={214} width={608} height={128} rx={22} fill="var(--color-bg-nested)" />
        <text x={32} y={236} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          02 工具执行期 · 源头止血与防空转
        </text>
        <text
          x={608}
          y={236}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          进日志前生效 · 对旧前缀缓存零损伤
        </text>

        {/* Card 1: Spill Policy */}
        <g style={interactiveStyle(5)} onClick={() => handleClick(5, 'spill-policy')}>
          <rect
            x={30}
            y={248}
            width={188}
            height={80}
            rx={15}
            fill={nodeFill(5, 'spill-policy', 'var(--color-bg-surface)')}
            stroke={nodeStroke(5, 'spill-policy')}
            strokeWidth={2}
          />
          <rect x={80} y={258} width={88} height={18} rx={9} fill={brandSoft} />
          <text x={124} y={270.5} textAnchor="middle" fontSize="9.2" fontWeight={700} fill={brand}>
            大输出源头拦截
          </text>
          <text
            x={124}
            y={294}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            入库前存盘
          </text>
          <text
            x={124}
            y={313}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            留头尾各 50% · 全文存磁盘
          </text>
        </g>

        {/* Card 2: Timeout Policy */}
        <g style={interactiveStyle(6)} onClick={() => handleClick(6, 'timeout-policy')}>
          <rect
            x={226}
            y={248}
            width={188}
            height={80}
            rx={15}
            fill={nodeFill(6, 'timeout-policy', 'var(--color-bg-surface)')}
            stroke={nodeStroke(6, 'timeout-policy')}
            strokeWidth={2}
          />
          <rect x={276} y={258} width={88} height={18} rx={9} fill="var(--color-bg-nested)" />
          <text
            x={320}
            y={270.5}
            textAnchor="middle"
            fontSize="9.2"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            防慢工具拖死
          </text>
          <text
            x={320}
            y={294}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            慢工具定时中止
          </text>
          <text
            x={320}
            y={313}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            协作式取消 · 返超时报错
          </text>
        </g>

        {/* Card 3: Repeat Tool Reminder */}
        <g style={interactiveStyle(7)} onClick={() => handleClick(7, 'repeat-guard')}>
          <rect
            x={422}
            y={248}
            width={188}
            height={80}
            rx={15}
            fill={nodeFill(7, 'repeat-guard', 'var(--color-bg-surface)')}
            stroke={nodeStroke(7, 'repeat-guard')}
            strokeWidth={2}
          />
          <rect x={472} y={258} width={88} height={18} rx={9} fill="var(--color-bg-nested)" />
          <text
            x={516}
            y={270.5}
            textAnchor="middle"
            fontSize="9.2"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            防原地死循环
          </text>
          <text
            x={516}
            y={294}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            重复调用提醒
          </text>
          <text
            x={516}
            y={313}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-secondary)"
          >
            连续 3 / 5 / 8 次温和纠偏
          </text>
        </g>
      </g>

      {/* ================= BAND 3: Pressure Gate & Tiered Compaction ================= */}
      <g>
        <rect x={16} y={352} width={608} height={222} rx={22} fill="var(--color-bg-nested)" />
        <text x={32} y={374} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
          03 容量门控与分级减压
        </text>
        <text
          x={608}
          y={374}
          textAnchor="end"
          fontSize="10.5"
          fontWeight={600}
          fill="var(--color-text-muted)"
        >
          不紧张时不碰历史 · 达线先免费减压再调摘要
        </text>

        {/* Row 1: Pressure Gate & Token Meter */}
        <g style={interactiveStyle(8)} onClick={() => handleClick(8, 'pressure-gate')}>
          <rect
            x={30}
            y={386}
            width={580}
            height={48}
            rx={14}
            fill={nodeFill(8, 'pressure-gate', 'var(--color-bg-surface)')}
            stroke={nodeStroke(8, 'pressure-gate')}
            strokeWidth={2}
          />
          <rect x={44} y={399} width={54} height={22} rx={8} fill={brandSoft} />
          <text x={71} y={413.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            门控计量
          </text>
          <text
            x={110}
            y={407}
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            统一日志计量与切模型保护
          </text>
          <text x={110} y={424} fontSize="10.2" fill="var(--color-text-secondary)">
            零调用算清用量 · min(窗口×80%, 窗口−输出−65K) · 切小模型先压窗
          </text>
        </g>

        {/* Row 2 Left: Free Tool Result Pruner */}
        <g style={interactiveStyle(9)} onClick={() => handleClick(9, 'tool-pruner')}>
          <rect
            x={30}
            y={444}
            width={284}
            height={54}
            rx={14}
            fill={nodeFill(9, 'tool-pruner', 'var(--color-bg-surface)')}
            stroke={nodeStroke(9, 'tool-pruner')}
            strokeWidth={2}
          />
          <text
            x={44}
            y={467}
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            免费裁剪旧工具
          </text>
          <rect x={256} y={454} width={46} height={18} rx={9} fill="var(--color-bg-nested)" />
          <text
            x={279}
            y={466.5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            免费
          </text>
          <text x={44} y={486} fontSize="10" fill="var(--color-text-secondary)">
            超 8,192 字剪为 4,096 + 1,024，达标免摘要
          </text>
        </g>

        {/* Row 2 Right: Image Offload */}
        <g style={interactiveStyle(10)} onClick={() => handleClick(10, 'image-offload')}>
          <rect
            x={326}
            y={444}
            width={284}
            height={54}
            rx={14}
            fill={nodeFill(10, 'image-offload', 'var(--color-bg-surface)')}
            stroke={nodeStroke(10, 'image-offload')}
            strokeWidth={2}
          />
          <text
            x={340}
            y={467}
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            按序卸载旧图片
          </text>
          <rect x={538} y={454} width={60} height={18} rx={9} fill="var(--color-bg-nested)" />
          <text
            x={568}
            y={466.5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            零配额重试
          </text>
          <text x={340} y={486} fontSize="10" fill="var(--color-text-secondary)">
            图片超限按时间卸最老 K 张换只读路径
          </text>
        </g>

        {/* Row 3: Cache-Preserving Basic Compaction */}
        <g style={interactiveStyle(11)} onClick={() => handleClick(11, 'compaction-basic')}>
          <rect
            x={30}
            y={508}
            width={580}
            height={54}
            rx={14}
            fill={nodeFill(11, 'compaction-basic', 'var(--color-bg-surface)')}
            stroke={nodeStroke(11, 'compaction-basic')}
            strokeWidth={2}
          />
          <rect x={44} y={524} width={54} height={22} rx={8} fill={brandSoft} />
          <text x={71} y={538.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            兜底摘要
          </text>
          <text
            x={110}
            y={531}
            fontSize="12.5"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            复用热缓存生成摘要（compaction-basic）
          </text>
          <text x={110} y={549} fontSize="10.2" fill="var(--color-text-secondary)">
            留近期 16% 原文且不劈开工具对 · 原样回放前缀吃热缓存 · 1M 切 64K 旧模型代写
          </text>
        </g>
      </g>

      {/* ================= BAND 4: Shared Foundation — Append-only Session Log & Surface ================= */}
      <g>
        <rect
          x={16}
          y={584}
          width={608}
          height={96}
          rx={22}
          fill={brandSoft}
          fillOpacity={0.28}
        />
        <g style={interactiveStyle(12)} onClick={() => handleClick(12, 'surface-spine')}>
          <rect
            x={28}
            y={596}
            width={584}
            height={72}
            rx={16}
            fill="var(--color-bg-nested)"
          />
          <rect
            x={28}
            y={596}
            width={584}
            height={72}
            rx={16}
            fill={nodeFill(12, 'surface-spine', 'var(--color-bg-nested)')}
            stroke={nodeStroke(12, 'surface-spine')}
            strokeWidth={2}
          />
          <text x={44} y={622} fontSize="12.5" fontWeight={700} fill={brand}>
            04 跨插件协同底座 · 只追加会话日志与双视图（Session Log & Surface）
          </text>
          <text x={44} y={643} fontSize="10.5" fill="var(--color-text-secondary)">
            所有防线互不直接调用，只往日志末尾追加替换标记与持久锁：旧行一字不改，模型读精简视图，前端留完整原文
          </text>
        </g>
      </g>
    </svg>
  );
}
