import { useId } from 'react';

export type ClaudeCodePatternId =
  | 'subagent-fork'
  | 'coordinator'
  | 'agent-teams'
  | 'dynamic-workflows'
  | 'autonomy-fleet';

interface PatternSvgProps {
  patternId: ClaudeCodePatternId;
  className?: string;
}

export function ClaudeCodePatternSvg({
  patternId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: PatternSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-pat-arrow-${uid}`;
  const arrowMutedId = `cc-pat-muted-${uid}`;
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`Claude Code 多 Agent 模式拓扑图：${patternId}`}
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

      {patternId === 'subagent-fork' && (
        <g>
          {/* Top Parent Agent */}
          <rect
            x={190}
            y={20}
            width={260}
            height={66}
            rx={20}
            fill={brandSoft}
            stroke={brand}
            strokeWidth={1.6}
          />
          <text
            x={320}
            y={49}
            textAnchor="middle"
            fontSize="14"
            fontWeight={700}
            fill="var(--color-text-primary)"
          >
            主 Agent · AgentTool 派发
          </text>
          <text x={320} y={70} textAnchor="middle" fontSize="11" fill={brand} fontWeight={600}>
            按是否指定 subagent_type 走两条隔离路径
          </text>

          {/* Branch arrows from Parent */}
          <path
            d="M 255 86 L 255 112 L 166 112 L 166 136"
            fill="none"
            stroke={brand}
            strokeWidth={1.8}
            markerEnd={`url(#${arrowId})`}
          />
          <path
            d="M 385 86 L 385 112 L 474 112 L 474 136"
            fill="none"
            stroke={brand}
            strokeWidth={1.8}
            markerEnd={`url(#${arrowId})`}
          />

          {/* Left Branch: Fresh Subagent */}
          <rect
            x={26}
            y={140}
            width={280}
            height={232}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={44} y={164} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            路线 A · 空白上下文 Subagent
          </text>
          <text x={44} y={182} fontSize="10.5" fill="var(--color-text-muted)">
            隔离探索噪声 · 独立组装工具池
          </text>

          <rect x={42} y={196} width={248} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={166} y={218} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            Explore / Plan / general-purpose
          </text>
          <text x={166} y={236} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            Explore 切 Haiku + omitClaudeMd 省 Token
          </text>

          <rect x={42} y={256} width={248} height={48} rx={14} fill="var(--color-bg-surface)" />
          <text x={166} y={277} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            四层工具过滤 + 默认隔离上下文
          </text>
          <text x={166} y={295} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            WeakRef 单向中止 · 共享任务 store 防僵尸
          </text>

          <rect x={42} y={314} width={248} height={44} rx={14} fill={brandSoft} fillOpacity={0.55} />
          <text x={166} y={334} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={brand}>
            isolation: &apos;worktree&apos; 物理隔离目录
          </text>
          <text x={166} y={349} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
            独立分支防写冲突 · 无改动自动清理
          </text>

          {/* Right Branch: Fork Subagent */}
          <rect
            x={334}
            y={140}
            width={280}
            height={232}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={352} y={164} fontSize="12" fontWeight={700} fill={brand}>
            路线 B · Fork 共享缓存子代理
          </text>
          <text x={352} y={182} fontSize="10.5" fill="var(--color-text-secondary)">
            免复述长上下文 · 复用父级热缓存
          </text>

          <rect x={350} y={196} width={248} height={50} rx={14} fill="var(--color-bg-nested)" />
          <text x={474} y={218} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            直接复用已渲染 System Prompt 字节
          </text>
          <text x={474} y={236} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            不重新计算 · 克隆替换状态保前缀一致
          </text>

          <rect x={350} y={256} width={248} height={48} rx={14} fill="var(--color-bg-nested)" />
          <text x={474} y={277} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            统一占位 tool_result + 末尾独立指令
          </text>
          <text x={474} y={295} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            多个并行 Fork 共享同一份缓存前缀
          </text>

          <rect x={350} y={314} width={248} height={44} rx={14} fill="var(--color-bg-nested)" />
          <text x={474} y={334} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            querySource + 消息标记双防递归 Fork
          </text>
          <text x={474} y={349} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            权限采用 bubble 模式冒泡回父级终端
          </text>

          {/* Converge to Result Delivery */}
          <path
            d="M 166 372 L 166 402 L 474 402 L 474 372"
            fill="none"
            stroke={brand}
            strokeWidth={1.6}
            strokeDasharray="4 3"
          />
          <path
            d="M 320 402 L 320 426"
            fill="none"
            stroke={brand}
            strokeWidth={1.8}
            markerEnd={`url(#${arrowId})`}
          />

          <rect x={54} y={430} width={532} height={66} rx={18} fill="var(--color-bg-nested)" />
          <text x={320} y={457} textAnchor="middle" fontSize="13" fontWeight={600} fill="var(--color-text-primary)">
            结果回传：同步嵌入 / 超过 120 秒自动转后台 &lt;task-notification&gt;
          </text>
          <text x={320} y={479} textAnchor="middle" fontSize="10.5" fill="var(--color-text-muted)">
            原子 notified 标志防重复通知 · 开启分类器时汇报前扫描防间接提示注入
          </text>
        </g>
      )}

      {patternId === 'coordinator' && (
        <g>
          {/* Top Coordinator */}
          <rect
            x={110}
            y={18}
            width={420}
            height={74}
            rx={20}
            fill={brandSoft}
            stroke={brand}
            strokeWidth={1.6}
          />
          <text x={320} y={47} textAnchor="middle" fontSize="14.5" fontWeight={700} fill="var(--color-text-primary)">
            Coordinator 纯编排主模型
          </text>
          <text x={320} y={67} textAnchor="middle" fontSize="11" fontWeight={600} fill={brand}>
            硬剥离读写工具 · 仅留 Agent / SendMessage / TaskStop
          </text>
          <text x={320} y={83} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            绝不亲自改文件 · 只负责拆解、并行派发、消化综合与汇报用户
          </text>

          {/* Fan-out to Research Workers */}
          <path d="M 320 92 L 320 112" fill="none" stroke={brand} strokeWidth={1.8} />
          <path d="M 122 112 L 518 112" fill="none" stroke={brand} strokeWidth={1.6} />
          <path d="M 122 112 L 122 134" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 320 112 L 320 134" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 518 112 L 518 134" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />

          {/* Stage 1: Parallel Research */}
          <rect x={32} y={138} width={180} height={68} rx={16} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} />
          <text x={122} y={166} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">
            研究 Worker A
          </text>
          <text x={122} y={186} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            只读并行 · 定位根因
          </text>

          <rect x={230} y={138} width={180} height={68} rx={16} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} />
          <text x={320} y={166} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">
            研究 Worker B
          </text>
          <text x={320} y={186} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            只读并行 · 扫描调用链
          </text>

          <rect x={428} y={138} width={180} height={68} rx={16} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} />
          <text x={518} y={166} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">
            研究 Worker C
          </text>
          <text x={518} y={186} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            只读并行 · 检查测试覆盖
          </text>

          {/* Converge to Synthesis */}
          <path d="M 122 206 L 122 228 L 518 228 L 518 206" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="4 3" />
          <path d="M 320 228 L 320 250" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Stage 2: Mandatory Synthesis */}
          <rect x={64} y={254} width={512} height={70} rx={18} fill={brandSoft} fillOpacity={0.28} stroke={brand} strokeOpacity={0.4} strokeWidth={1.1} />
          <text x={320} y={281} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={brand}>
            协调器强制综合阶段（不可委托的职责）
          </text>
          <text x={320} y={302} textAnchor="middle" fontSize="10.5" fill="var(--color-text-primary)">
            严禁写 &quot;based on your findings&quot; · 必须产出带精确文件路径与行号的独立指令
          </text>
          <text x={320} y={317} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            可结合 Scratchpad 共享目录传递原始发现，减少中转失真
          </text>

          {/* Fan-out to Impl & Verify */}
          <path d="M 210 324 L 210 354" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 430 324 L 430 354" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Stage 3: Impl & Verify */}
          <rect x={32} y={358} width={280} height={82} rx={18} fill="var(--color-bg-nested)" />
          <text x={172} y={386} textAnchor="middle" fontSize="13" fontWeight={600} fill="var(--color-text-primary)">
            实施 Worker（按文件集串行）
          </text>
          <text x={172} y={407} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            已读目标文件 → SendMessage 续聊
          </text>
          <text x={172} y={425} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            方向走偏 → Spawn 全新 Worker 防锚定
          </text>

          <rect x={328} y={358} width={280} height={82} rx={18} fill="var(--color-bg-nested)" />
          <text x={468} y={386} textAnchor="middle" fontSize="13" fontWeight={600} fill="var(--color-text-primary)">
            独立验证 Worker（新鲜视角）
          </text>
          <text x={468} y={407} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            必须 Spawn 新实例 · 证明代码真有效
          </text>
          <text x={468} y={425} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            可与不重叠文件区的实施阶段并行推进
          </text>

          {/* Bottom Strip */}
          <rect x={64} y={462} width={512} height={40} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={486} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            核心取舍：默认不降级 Worker 模型，避免在复杂实施环节因省费导致质量滑坡
          </text>
        </g>
      )}

      {patternId === 'agent-teams' && (
        <g>
          {/* Left Zone: Peer Mesh + Shared TaskList */}
          <rect
            x={20}
            y={18}
            width={388}
            height={412}
            rx={24}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={42} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            对等协作网（Lead + Teammates）
          </text>
          <text x={390} y={42} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-muted)">
            Tmux / iTerm2 / InProcess
          </text>

          {/* Lead */}
          <rect x={144} y={58} width={140} height={50} rx={15} fill={brandSoft} stroke={brand} strokeWidth={1.5} />
          <text x={214} y={80} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            Team Lead
          </text>
          <text x={214} y={98} textAnchor="middle" fontSize="10" fill={brand}>
            牵头分派 · 收私聊摘要
          </text>

          {/* Teammate A & B */}
          <rect x={42} y={154} width={144} height={58} rx={16} fill="var(--color-bg-surface)" />
          <text x={114} y={179} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">
            Teammate A
          </text>
          <text x={114} y={198} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            按名寻址 · 自动空闲通知
          </text>

          <rect x={242} y={154} width={144} height={58} rx={16} fill="var(--color-bg-surface)" />
          <text x={314} y={179} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">
            Teammate B
          </text>
          <text x={314} y={198} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            普通输出不可见 · 需发信
          </text>

          {/* Peer Mesh arrows */}
          <path d="M 180 108 L 130 150" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 248 108 L 298 150" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path
            d="M 190 183 L 238 183"
            fill="none"
            stroke={brand}
            strokeWidth={1.8}
            markerStart={`url(#${arrowId})`}
            markerEnd={`url(#${arrowId})`}
          />
          <rect x={169} y={124} width={90} height={19} rx={9.5} fill={brandSoft} />
          <text x={214} y={137} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>
            SendMessage
          </text>

          {/* Shared TaskList */}
          <path d="M 114 212 L 114 244" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="4 3" markerEnd={`url(#${arrowId})`} />
          <path d="M 314 212 L 314 244" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="4 3" markerEnd={`url(#${arrowId})`} />

          <rect x={38} y={248} width={352} height={92} rx={18} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={214} y={272} textAnchor="middle" fontSize="13" fontWeight={700} fill={brand}>
            共享任务列表（Team = TaskList）
          </text>
          <text x={214} y={294} textAnchor="middle" fontSize="10.5" fill="var(--color-text-primary)">
            一任务一 JSON + .highwatermark 防编号复用 + blocks/blockedBy
          </text>
          <text x={214} y={313} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            任务级/目录级双粒度锁 · 内存信号 + fs.watch + 5 秒轮询
          </text>
          <text x={214} y={329} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            ~/.claude/tasks/&#123;team&#125;/ · 支持多进程并发认领
          </text>

          {/* Shared Memory & Artifacts */}
          <rect x={38} y={352} width={352} height={60} rx={16} fill="var(--color-bg-surface)" />
          <text x={214} y={377} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            团队共享记忆同步（teamMemorySync）&amp; 共享产出
          </text>
          <text x={214} y={397} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            双向推拉解冲突 · 自动跳过密钥（_mem_secret_skipped）
          </text>

          {/* Right Zone: Cross-Session Security Gate */}
          <rect
            x={424}
            y={18}
            width={196}
            height={412}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.2}
            stroke={brand}
            strokeOpacity={0.38}
            strokeWidth={1.2}
          />
          <text x={522} y={42} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>
            跨会话安全红线
          </text>
          <text x={522} y={59} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
            距离越远，权限闸门越硬
          </text>

          <rect x={438} y={76} width={168} height={94} rx={16} fill="var(--color-bg-nested)" />
          <text x={522} y={100} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            四层通信寻址
          </text>
          <text x={522} y={120} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            name · 点对点同队
          </text>
          <text x={522} y={136} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            * · 全队广播（线性贵）
          </text>
          <text x={522} y={154} textAnchor="middle" fontSize="10" fill={brand} fontWeight={600}>
            uds: 同机 / bridge: 跨机
          </text>

          <rect x={438} y={184} width={168} height={114} rx={16} fill="var(--color-bg-nested)" />
          <text x={522} y={208} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            入站：不给用户授权效力
          </text>
          <text x={522} y={228} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            外部消息绝非用户意图
          </text>
          <text x={522} y={246} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            不可解开 SOFT BLOCK
          </text>
          <text x={522} y={266} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            转发被拒动作即拦死
          </text>
          <text x={522} y={283} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            防跨会话权限洗白
          </text>

          <rect x={438} y={312} width={168} height={100} rx={16} fill="var(--color-bg-nested)" />
          <text x={522} y={336} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            出站：不可豁免闸门
          </text>
          <text x={522} y={356} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            bridge: 跨机发信必问人
          </text>
          <text x={522} y={374} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            safetyCheck 排在
          </text>
          <text x={522} y={391} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            bypassPermissions 之前
          </text>

          {/* Bottom Strip */}
          <rect x={20} y={454} width={600} height={42} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={479} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            信任锚点始终收在真人用户：平级会话只是「输入」，绝非「授权」
          </text>
        </g>
      )}

      {patternId === 'dynamic-workflows' && (
        <g>
          {/* Top Script Controller */}
          <rect
            x={72}
            y={18}
            width={496}
            height={68}
            rx={20}
            fill={brandSoft}
            stroke={brand}
            strokeWidth={1.6}
          />
          <text x={320} y={46} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--color-text-primary)">
            确定性 JS 脚本充当协调器（Workflow 工具 / ultracode）
          </text>
          <text x={320} y={68} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            声明 meta 与 phases · 禁用 Date.now / Math.random 保证可重放
          </text>

          {/* Split to Pipeline vs Parallel */}
          <path d="M 220 86 L 220 112 L 170 112 L 170 132" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 420 86 L 420 112 L 470 112 L 470 132" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Left: pipeline() no barrier */}
          <rect x={24} y={136} width={286} height={192} rx={20} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={42} y={160} fontSize="12.5" fontWeight={700} fill={brand}>
            首选：pipeline() 无屏障流式推进
          </text>
          <text x={42} y={178} fontSize="10" fill="var(--color-text-secondary)">
            每条任务独立穿过所有阶段，快者不等慢者
          </text>

          {/* Item lanes */}
          <rect x={40} y={194} width={96} height={34} rx={10} fill="var(--color-bg-nested)" />
          <text x={88} y={215} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">Item A · 阶段 1</text>
          <path d="M 136 211 L 160 211" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <rect x={164} y={194} width={128} height={34} rx={10} fill="var(--color-bg-nested)" />
          <text x={228} y={215} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">Item A · 阶段 2 复核</text>

          <rect x={40} y={240} width={126} height={34} rx={10} fill="var(--color-bg-nested)" />
          <text x={103} y={261} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">Item B · 较慢阶段 1</text>
          <path d="M 166 257 L 190 257" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <rect x={194} y={240} width={98} height={34} rx={10} fill="var(--color-bg-nested)" />
          <text x={243} y={261} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">Item B · 阶段 2</text>

          <text x={167} y={306} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            总耗时 = 最慢单项链（非各阶段最慢之和）
          </text>

          {/* Right: parallel() barrier */}
          <rect x={330} y={136} width={286} height={192} rx={20} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} strokeDasharray="6 4" />
          <text x={348} y={160} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            按需：parallel() 汇聚屏障
          </text>
          <text x={348} y={178} fontSize="10" fill="var(--color-text-muted)">
            仅在需全量去重、跨项比对或提前退出时启用
          </text>

          <rect x={348} y={194} width={76} height={42} rx={12} fill="var(--color-bg-surface)" />
          <text x={386} y={219} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">叶子 W1</text>
          <rect x={435} y={194} width={76} height={42} rx={12} fill="var(--color-bg-surface)" />
          <text x={473} y={219} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">叶子 W2</text>
          <rect x={522} y={194} width={76} height={42} rx={12} fill="var(--color-bg-surface)" />
          <text x={560} y={219} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">叶子 W3</text>

          <line x1={348} y1={256} x2={598} y2={256} stroke={brand} strokeWidth={1.6} strokeDasharray="4 3" />
          <rect x={410} y={246} width={126} height={20} rx={10} fill="var(--color-bg-nested)" />
          <rect x={410} y={246} width={126} height={20} rx={10} fill={brandSoft} />
          <text x={473} y={260} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={brand}>
            Barrier 齐步等待
          </text>

          <rect x={368} y={276} width={210} height={36} rx={12} fill="var(--color-bg-surface)" />
          <text x={473} y={298} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">
            单点抛错隔离为 null · 汇总去重
          </text>

          {/* Bottom 3 Runtime Guarantees */}
          <rect x={24} y={352} width={186} height={96} rx={18} fill="var(--color-bg-nested)" />
          <text x={117} y={379} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            StructuredOutput 输出校验
          </text>
          <text x={117} y={401} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            传 schema 即注入校验工具
          </text>
          <text x={117} y={419} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            阶段间传强类型对象
          </text>
          <text x={117} y={435} textAnchor="middle" fontSize="9.5" fill={brand}>
            叶子摘除编排工具防再派发
          </text>

          <rect x={227} y={352} width={186} height={96} rx={18} fill="var(--color-bg-nested)" />
          <text x={320} y={379} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            三道硬上限 + 预算
          </text>
          <text x={320} y={401} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            并发 min(16, 核数-2)
          </text>
          <text x={320} y={419} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            单批 4096 · 总数 1000
          </text>
          <text x={320} y={435} textAnchor="middle" fontSize="9.5" fill={brand}>
            budget.remaining() 硬控费
          </text>

          <rect x={430} y={352} width={186} height={96} rx={18} fill="var(--color-bg-nested)" />
          <text x={523} y={379} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            Journal 断点续跑
          </text>
          <text x={523} y={401} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            按调用内容哈希落盘
          </text>
          <text x={523} y={419} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            resumeFromRunId 跳过已完
          </text>
          <text x={523} y={435} textAnchor="middle" fontSize="9.5" fill={brand}>
            可选 worktree 隔离并行写
          </text>

          <rect x={24} y={466} width={592} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-secondary)">
            典型范式：对抗式多票复核（/deep-research 3 票 2/3 反驳）、Judge Panel、Loop-until-dry
          </text>
        </g>
      )}

      {patternId === 'autonomy-fleet' && (
        <g>
          {/* Left Axis: Time-Axis Autonomy (/goal & /loop) */}
          <rect
            x={20}
            y={20}
            width={292}
            height={416}
            rx={24}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={45} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            时间轴自治（同一会话跨轮续跑）
          </text>
          <text x={38} y={63} fontSize="10" fill="var(--color-text-muted)">
            提示词负责决策 · 运行时负责兜底上限
          </text>

          {/* /goal card */}
          <rect x={36} y={80} width={260} height={158} rx={18} fill="var(--color-bg-surface)" />
          <text x={166} y={106} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            /goal · 独立裁判停机循环
          </text>
          <text x={166} y={127} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            封装会话级 Stop Hook · 每轮结束验达成
          </text>
          <text x={166} y={149} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            独立无工具裁判（高推理档，只看对话证据）
          </text>
          <text x={166} y={168} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            API 层 output_config 强约束 JSON Schema
          </text>
          <rect x={54} y={182} width={224} height={42} rx={12} fill="var(--color-bg-nested)" />
          <text x={166} y={200} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
            ok: true 结束 ｜ ok: false 带理由续跑
          </text>
          <text x={166} y={216} textAnchor="middle" fontSize="9.5" fill={brand}>
            impossible: true 需独立核实防忽悠认输
          </text>

          {/* /loop card */}
          <rect x={36} y={256} width={260} height={162} rx={18} fill="var(--color-bg-surface)" />
          <text x={166} y={282} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            /loop · 固定定时与自定节奏
          </text>
          <text x={166} y={303} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            先立即跑一次 · 周期 ≥1h 先引导转云端
          </text>
          <text x={166} y={325} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            有间隔 → CronCreate（会话内，7 天过期）
          </text>
          <text x={166} y={344} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            无间隔 → Monitor 事件 + ScheduleWakeup
          </text>
          <rect x={54} y={358} width={224} height={44} rx={12} fill="var(--color-bg-nested)" />
          <text x={166} y={376} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
            禁止短间隔轮询会自动通知的后台活
          </text>
          <text x={166} y={392} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            推荐 1200s+ 长间隔兜底防任务挂死
          </text>

          {/* Right Axis: Detached Fleet (/bg + Daemon) */}
          <rect
            x={328}
            y={20}
            width={292}
            height={416}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={346} y={45} fontSize="12.5" fontWeight={700} fill={brand}>
            脱终端常驻舰队（/bg · claude agents）
          </text>
          <text x={346} y={63} fontSize="10" fill="var(--color-text-secondary)">
            剪断与终端的绑定 · 关窗口照常运行
          </text>

          <rect x={344} y={80} width={260} height={74} rx={16} fill="var(--color-bg-nested)" />
          <text x={474} y={107} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            /bg 脱离终端 → claude agents 总表
          </text>
          <text x={474} y={128} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            状态色扫出待介入会话 · attach 独占接管
          </text>
          <text x={474} y={144} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            与 --resume 互斥，保障活进程唯一归属
          </text>

          <path d="M 474 154 L 474 178" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={344} y={182} width={260} height={134} rx={16} fill="var(--color-bg-nested)" />
          <text x={474} y={208} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            本地 On-demand Daemon 监管器
          </text>
          <text x={474} y={230} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            按需启动 · 无活自动 idle-exit 不占内存
          </text>
          <text x={474} y={249} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            健康巡检 · 崩溃确认重生 · 孤儿进程收编
          </text>
          <text x={474} y={268} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            预热备用池（spare）· 内存吃紧分级退休
          </text>
          <text x={474} y={292} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>
            新起按需实例绝不顶替运行中的主守护进程
          </text>

          <path d="M 474 316 L 474 340" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={344} y={344} width={260} height={74} rx={16} fill="var(--color-bg-nested)" />
          <text x={474} y={371} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            自主收尾红线：Commit + Draft PR
          </text>
          <text x={474} y={392} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            改完自动提交功能分支并开 draft PR
          </text>
          <text x={474} y={408} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>
            严禁直推 main / force-push / 自动 merge
          </text>

          {/* Bottom note */}
          <rect x={20} y={456} width={600} height={42} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={481} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            时间轴（/goal · /loop）+ 空间轴（Workflow）+ 脱终端（/bg），三个独立维度拼齐无人值守
          </text>
        </g>
      )}
    </svg>
  );
}
