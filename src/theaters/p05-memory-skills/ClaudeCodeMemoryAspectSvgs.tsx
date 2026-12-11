import { useId } from 'react';

export type ClaudeCodeMemoryAspectId =
  | 'memory-what'
  | 'memory-when'
  | 'skill-disclosure'
  | 'skill-isolation';

interface AspectSvgProps {
  aspectId: ClaudeCodeMemoryAspectId;
  className?: string;
}

export function ClaudeCodeMemoryAspectSvg({
  aspectId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: AspectSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-mem-asp-arrow-${uid}`;
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`Claude Code 记忆与技能结构图：${aspectId}`}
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

      {aspectId === 'memory-what' && (
        <g>
          {/* Top-Left: Closed 4-Type Taxonomy (What TO Save) */}
          <rect
            x={20}
            y={18}
            width={344}
            height={232}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            存什么 · 封闭四类记忆（Closed Taxonomy）
          </text>
          <text x={38} y={60} fontSize="10" fill="var(--color-text-secondary)">
            只存无法从当前代码和 Git 推导的元信息
          </text>

          <rect x={36} y={74} width={150} height={74} rx={14} fill="var(--color-bg-nested)" />
          <text x={111} y={98} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">user</text>
          <text x={111} y={117} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">身份角色与协作偏好</text>
          <text x={111} y={133} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">个人私有作用域</text>

          <rect x={198} y={74} width={150} height={74} rx={14} fill="var(--color-bg-nested)" />
          <text x={273} y={98} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">feedback</text>
          <text x={273} y={117} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">纠正与正面肯定并重</text>
          <text x={273} y={133} textAnchor="middle" fontSize="9.5" fill={brand}>强制写清 Why 与场景</text>

          <rect x={36} y={160} width={150} height={74} rx={14} fill="var(--color-bg-nested)" />
          <text x={111} y={184} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">project</text>
          <text x={111} y={203} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">项目决策与进展状态</text>
          <text x={111} y={219} textAnchor="middle" fontSize="9.5" fill={brand}>相对日期转绝对日期</text>

          <rect x={198} y={160} width={150} height={74} rx={14} fill="var(--color-bg-nested)" />
          <text x={273} y={184} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">reference</text>
          <text x={273} y={203} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">外部文档与系统指针</text>
          <text x={273} y={219} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">看板 / 监控 / Wiki 位置</text>

          {/* Top-Right: What NOT to Save */}
          <rect
            x={380}
            y={18}
            width={240}
            height={232}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={398} y={43} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            绝不存什么（防过时铁律）
          </text>
          <text x={398} y={60} fontSize="10" fill="var(--color-text-muted)">
            代码一改记忆立刻失真，直接查仓库更准
          </text>

          <rect x={396} y={76} width={208} height={44} rx={12} fill="var(--color-bg-surface)" />
          <text x={500} y={96} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">不存代码结构与文件路径</text>
          <text x={500} y={112} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">重构即过时，用 Glob / Grep 现查</text>

          <rect x={396} y={130} width={208} height={44} rx={12} fill="var(--color-bg-surface)" />
          <text x={500} y={150} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">不存 Git 提交历史与现状</text>
          <text x={500} y={166} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">直接读 git log / blame 才是准确来源</text>

          <rect x={396} y={184} width={208} height={50} rx={12} fill="var(--color-bg-surface)" />
          <text x={500} y={205} textAnchor="middle" fontSize="11" fontWeight={600} fill={brand}>安全红线：排除 projectSettings</text>
          <text x={500} y={222} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">防恶意仓库改写路径指向 ~/.ssh</text>

          {/* Bottom: Directory & Index Layering */}
          <rect x={20} y={270} width={600} height={172} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={295} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            分层存储：~/.claude/projects/&#123;git-root&#125;/memory/
          </text>
          <text x={602} y={295} textAnchor="end" fontSize="10" fontWeight={600} fill={brand}>
            Worktree 自动共享同一仓库根
          </text>

          <rect x={38} y={312} width={250} height={74} rx={16} fill={brandSoft} fillOpacity={0.35} stroke={brand} strokeOpacity={0.4} strokeWidth={1.1} />
          <text x={163} y={338} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            MEMORY.md（入口索引）
          </text>
          <text x={163} y={358} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            只放一行链接与简介 · 与 CLAUDE.md 同载
          </text>
          <text x={163} y={375} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            200 行 + 25KB 双层截断（附修复指引）
          </text>

          <path d="M 288 349 L 332 349" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={336} y={312} width={266} height={74} rx={16} fill="var(--color-bg-surface)" />
          <text x={469} y={338} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            独立主题 .md 文件（正文容器）
          </text>
          <text x={469} y={358} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            YAML frontmatter 记 name / description / type
          </text>
          <text x={469} y={375} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            仅被语义召回选中或查阅时才读正文
          </text>

          {/* Scope strip inside bottom box */}
          <rect x={38} y={398} width={564} height={32} rx={12} fill="var(--color-bg-surface)" />
          <text x={320} y={418} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-secondary)">
            多作用域隔离：个人私有 · 团队共享（TEAMMEM）· 子 Agent 独立记忆 · KAIROS 按日日志
          </text>

          <rect x={20} y={462} width={600} height={38} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={485} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            与 CLAUDE.md 分工：CLAUDE.md 由人写“项目规范”，MEMORY.md 由 Agent 记“与你的协作偏好”
          </text>
        </g>
      )}

      {aspectId === 'memory-when' && (
        <g>
          {/* Top Half: WHEN TO READ (Recall Loop) */}
          <rect
            x={20}
            y={18}
            width={600}
            height={210}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            什么时候取 · 读时召回与防盲信提醒
          </text>
          <text x={602} y={43} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-secondary)">
            开机载索引 · 轮次中后台异步预取隐藏延迟
          </text>

          <rect x={36} y={60} width={174} height={92} rx={16} fill="var(--color-bg-nested)" />
          <text x={123} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">1. 单次扫元数据</text>
          <text x={123} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">并行读前 30 行 + mtime</text>
          <text x={123} y={124} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">按时间留最新 200 篇</text>
          <text x={123} y={141} textAnchor="middle" fontSize="9.5" fill={brand}>剔除本会话已展示记录</text>

          <path d="M 210 106 L 229 106" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={60} width={174} height={92} rx={16} fill="var(--color-bg-nested)" />
          <text x={320} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">2. 异步语义召回</text>
          <text x={320} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">Sonnet sideQuery 筛选</text>
          <text x={320} y={124} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">单次最多 5 条防爆窗</text>
          <text x={320} y={141} textAnchor="middle" fontSize="9.5" fill={brand}>按 recentTools 去常规噪声</text>

          <path d="M 407 106 L 426 106" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={60} width={174} height={92} rx={16} fill="var(--color-bg-nested)" />
          <text x={517} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">3. 贴龄告警 + 核验</text>
          <text x={517} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">换算 today / N days ago</text>
          <text x={517} y={124} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">超 1 天附加过时提醒</text>
          <text x={517} y={141} textAnchor="middle" fontSize="9.5" fill={brand}>断言代码前必须先核实</text>

          <rect x={36} y={168} width={568} height={44} rx={14} fill="var(--color-bg-nested)" />
          <text x={320} y={187} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">
            以 &lt;system-reminder&gt; 注入对话尾部，绝不改写静态系统提示词前缀
          </text>
          <text x={320} y={203} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            若用户明确要求“忽略某条记忆”，直接视为不存在
          </text>

          {/* Bottom Half: WHEN TO WRITE (Extraction Loop) */}
          <rect
            x={20}
            y={248}
            width={600}
            height={196}
            rx={24}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={273} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            什么时候写 · 双通道写入与后台自动沉淀
          </text>
          <text x={602} y={273} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-muted)">
            显式指令即刻写 · 回合结束无感自动提炼
          </text>

          {/* Explicit write */}
          <rect x={36} y={292} width={220} height={134} rx={16} fill="var(--color-bg-surface)" />
          <text x={146} y={320} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            通道 A · 主对话直接写
          </text>
          <text x={146} y={343} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            用户明确叮嘱“记住这个”
          </text>
          <text x={146} y={362} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            或触发 /remember 命令
          </text>
          <text x={146} y={387} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            直接写主题 .md 并更新索引
          </text>
          <text x={146} y={406} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>
            记录写入标记，通知后台互斥跳过
          </text>

          {/* Auto Stop Hook Extraction */}
          <rect x={274} y={292} width={330} height={134} rx={16} fill="var(--color-bg-surface)" />
          <text x={439} y={320} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            通道 B · Stop Hook 后台共享缓存提取
          </text>
          <text x={439} y={343} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            hasMemoryWritesSince 互斥跳过重复提取
          </text>
          <text x={439} y={364} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            runForkedAgent() 复用父级热缓存 · 通常 2 轮完成
          </text>
          <text x={439} y={383} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            权限死锁在“只读 + 仅限写 memoryDir”
          </text>
          <text x={439} y={404} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            上次未跑完又来新回合 → pendingContext 暂存防写乱
          </text>

          <rect x={20} y={464} width={600} height={38} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={487} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            读靠异步预取藏延迟，写靠共享热缓存省成本，靠贴龄核验守住准确度底线
          </text>
        </g>
      )}

      {aspectId === 'skill-disclosure' && (
        <g>
          {/* Layer 1: Five Sources */}
          <rect x={20} y={18} width={600} height={116} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            五类技能来源按优先级合并（同名命中第一条，内置不可被覆盖）
          </text>
          <rect x={36} y={58} width={104} height={58} rx={14} fill={brandSoft} stroke={brand} strokeWidth={1.3} />
          <text x={88} y={83} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>1. bundled</text>
          <text x={88} y={101} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">内置最高优先</text>

          <rect x={152} y={58} width={104} height={58} rx={14} fill="var(--color-bg-surface)" />
          <text x={204} y={83} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">2. fs 目录</text>
          <text x={204} y={101} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">realpath 去重</text>

          <rect x={268} y={58} width={104} height={58} rx={14} fill="var(--color-bg-surface)" />
          <text x={320} y={83} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">3. workflow</text>
          <text x={320} y={101} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">工作流脚本</text>

          <rect x={384} y={58} width={104} height={58} rx={14} fill="var(--color-bg-surface)" />
          <text x={436} y={83} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">4. plugin</text>
          <text x={436} y={101} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">扩展插件包</text>

          <rect x={500} y={58} width={104} height={58} rx={14} fill="var(--color-bg-surface)" />
          <text x={552} y={83} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">5. MCP 远程</text>
          <text x={552} y={101} textAnchor="middle" fontSize="9.5" fill={brand}>不可信隔离</text>

          <path d="M 320 134 L 320 158" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 2: Progressive Disclosure (Catalog Budget) */}
          <rect
            x={20}
            y={162}
            width={600}
            height={122}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={187} fontSize="12.5" fontWeight={700} fill={brand}>
            阶段 1 · 开局渐进式披露（只读 Frontmatter，总预算 = 上下文窗口 1%）
          </text>

          <rect x={36} y={202} width={182} height={64} rx={14} fill="var(--color-bg-nested)" />
          <text x={127} y={226} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">内置技能永不截断</text>
          <text x={127} y={246} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">超限时其余均分，极端仅列名</text>

          <rect x={229} y={202} width={182} height={64} rx={14} fill="var(--color-bg-nested)" />
          <text x={320} y={226} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">按 agentId 增量发送</text>
          <text x={320} y={246} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">&lt;system-reminder&gt; 不碰前缀</text>

          <rect x={422} y={202} width={182} height={64} rx={14} fill="var(--color-bg-nested)" />
          <text x={513} y={226} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">按 paths 条件浮现</text>
          <text x={513} y={246} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">仅在匹配目录才展示技能</text>

          <path d="M 320 284 L 320 308" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 3: Prompt Preprocessing & Security Whitelist */}
          <rect x={20} y={312} width={600} height={134} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={337} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            阶段 2 · 命中后四步预处理与白名单安全检查
          </text>

          <rect x={36} y={352} width={274} height={76} rx={14} fill="var(--color-bg-surface)" />
          <text x={173} y={376} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">四步正文预处理流水线</text>
          <text x={173} y={396} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">① 根目录前缀 → ② 参数替换($ARGUMENTS)</text>
          <text x={173} y={413} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">③ 环境变量 → ④ 本地内联 !`shell` 动态输出</text>

          <rect x={326} y={352} width={278} height={76} rx={14} fill="var(--color-bg-surface)" />
          <text x={465} y={376} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>纵深安全红线</text>
          <text x={465} y={396} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">if (loadedFrom !== &quot;mcp&quot;) 远程显式禁 Shell</text>
          <text x={465} y={413} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">SAFE_SKILL_PROPERTIES 白名单 + O_NOFOLLOW</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            核心思路：发现要轻（1% 预算）、信任分等（MCP 禁 Shell）、授权靠前向白名单
          </text>
        </g>
      )}

      {aspectId === 'skill-isolation' && (
        <g>
          {/* Top: Dual Entry */}
          <rect x={110} y={20} width={186} height={58} rx={16} fill="var(--color-bg-nested)" />
          <text x={203} y={46} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">用户手动 /name</text>
          <text x={203} y={64} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">明确触发指定技能</text>

          <rect x={344} y={20} width={186} height={58} rx={16} fill="var(--color-bg-nested)" />
          <text x={437} y={46} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">模型调 SkillTool</text>
          <text x={437} y={64} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">识别意图自主加载</text>

          {/* Converge */}
          <path d="M 203 78 L 203 98 L 437 98 L 437 78" fill="none" stroke={brand} strokeWidth={1.6} />
          <path d="M 320 98 L 320 120" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Branch to Inline vs Fork */}
          <path d="M 320 124 L 166 124 L 166 144" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 320 124 L 474 124 L 474 144" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />

          {/* Left: Inline Mode */}
          <rect
            x={24}
            y={148}
            width={284}
            height={178}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={42} y={173} fontSize="12.5" fontWeight={700} fill={brand}>
            Inline 模式（默认 · 共享主对话）
          </text>
          <text x={42} y={191} fontSize="10" fill="var(--color-text-secondary)">
            可自然引用先前的讨论上下文
          </text>

          <rect x={40} y={204} width={252} height={48} rx={14} fill="var(--color-bg-nested)" />
          <text x={166} y={225} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">正文直接注入主对话</text>
          <text x={166} y={243} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">复用 processPromptSlashCommand</text>

          <rect x={40} y={262} width={252} height={50} rx={14} fill="var(--color-bg-nested)" />
          <text x={166} y={283} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>携带 contextModifier 动态调参</text>
          <text x={166} y={301} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">顺带改后续回合 allowedTools / model / effort</text>

          {/* Right: Fork Mode */}
          <rect
            x={332}
            y={148}
            width={284}
            height={178}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={350} y={173} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            Fork 模式（context: fork 独立隔离）
          </text>
          <text x={350} y={191} fontSize="10" fill="var(--color-text-muted)">
            跑完整测试或快速扫描，绝不污染主窗口
          </text>

          <rect x={348} y={204} width={252} height={48} rx={14} fill="var(--color-bg-surface)" />
          <text x={474} y={225} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">runAgent() 派生独立子代理</text>
          <text x={474} y={243} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">全部中间工具输出留在子上下文</text>

          <rect x={348} y={262} width={252} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={474} y={283} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">只带回最终结果 + 结束即清理</text>
          <text x={474} y={301} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">clearInvokedSkillsForAgent(agentId)</text>

          {/* Bottom: Post-Compact Recovery */}
          <rect x={24} y={346} width={592} height={104} rx={22} fill="var(--color-bg-nested)" />
          <text x={42} y={372} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            长会话防遗忘 · 全量压缩后按预算自动回注已激活技能
          </text>

          <rect x={42} y={386} width={270} height={48} rx={14} fill="var(--color-bg-surface)" />
          <text x={177} y={407} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={brand}>按 invokedAt 降序 · 留头截尾</text>
          <text x={177} y={425} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">单技能上限 5,000 Token · 总预算 25,000</text>

          <rect x={328} y={386} width={270} height={48} rx={14} fill="var(--color-bg-surface)" />
          <text x={463} y={407} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">按 agentId 严格隔离不串台</text>
          <text x={463} y={425} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">子代理技能不泄漏回父级恢复列表</text>

          <rect x={24} y={468} width={592} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={490} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            既能让技能动态改主对话档位，也能隔离噪声，长对话压缩后仍不丢失操作规范
          </text>
        </g>
      )}
    </svg>
  );
}
