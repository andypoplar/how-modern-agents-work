import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   10.1 Long-Term Memory: Built-in Lightweight Markdown vs External MCP (920 × 372)
   ========================================================================== */
export function LongTermMemorySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p05-m-cc-${uid}`;
  const arrDSH = `p05-m-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 372"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长期记忆架构分水岭对照图：Claude Code 内置四类封闭 Markdown 记忆与双截断索引 vs DeepSeek Harness 内核外置按需挂载 MCP 记忆引擎"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Strategy Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        长期记忆分水岭：工具型编码助手重在轻量与防过时；通用底座刻意不内置，避免把向量库与业务模型写死在内核
      </text>

      {/* LEFT: Claude Code Built-in Closed Taxonomy */}
      <rect x="16" y="54" width="436" height="306" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        内置四类封闭 Markdown 记忆（只存不可推导事实）
      </text>

      {/* MEMORY.md Index */}
      <rect x="30" y="98" width="408" height="58" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.2" />
      <text x="44" y="120" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        MEMORY.md 索引入口（只留一行链接与简介，开机加载）
      </text>
      <text x="44" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        200 行 + 25,000 字节双层截断 · 绝不存读当前代码或 Git 即可确认的现状
      </text>

      <line x1="234" y1="156" x2="234" y2="178" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* 4 Closed Memory Types */}
      {[
        { x: 30, w: 96, name: 'user', desc: '身份与偏好' },
        { x: 134, w: 96, name: 'feedback', desc: '纠正与肯定' },
        { x: 238, w: 96, name: 'project', desc: '绝对日期决策' },
        { x: 342, w: 96, name: 'reference', desc: '外部系统入口' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="182" width={t.w} height="58" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="206" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {t.desc}
          </text>
        </g>
      ))}

      <line x1="234" y1="240" x2="234" y2="262" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Storage & Security */}
      <rect x="30" y="266" width="408" height="78" rx="11" fill={warnSoft} />
      <text x="44" y="288" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        目录隔离与防路径投毒
      </text>
      <text x="44" y="309" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 同一仓库多个 Git Worktree 共享记忆目录，每条主题独立 .md 文件
      </text>
      <text x="44" y="328" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 自定义路径刻意排除仓库自带的 projectSettings，防恶意指向 ~/.ssh
      </text>

      {/* RIGHT: DeepSeek Harness External MCP Boundary */}
      <rect x="468" y="54" width="436" height="306" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        内核刻意不内置长期记忆（外置 MCP / 插件）
      </text>

      {/* Kernel Boundary */}
      <rect x="482" y="98" width="408" height="58" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="496" y="120" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        内核只守两件事：原始会话日志检索 + 干净扩展接口
      </text>
      <text x="496" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        默认发行版不含记忆库，避免把向量库、模型账号与遗忘算法耦合进底座
      </text>

      <line x1="686" y1="156" x2="686" y2="178" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* 3 External Options */}
      {[
        { x: 482, w: 128, name: 'Memorix', desc: '按 Git 项目隔离' },
        { x: 622, w: 128, name: 'MCP Graph', desc: '实体与关系图谱' },
        { x: 762, w: 128, name: 'Engram / 自建', desc: '本地库或业务表' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="182" width={t.w} height="58" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="206" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {t.desc}
          </text>
        </g>
      ))}

      <line x1="686" y1="240" x2="686" y2="262" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Three Schools Summary */}
      <rect x="482" y="266" width="408" height="78" rx="11" fill={okSoft} />
      <text x="496" y="288" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        按业务边界自由挂载（mcp__&lt;server&gt;__save / search）
      </text>
      <text x="496" y="309" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 编码助手：读源码比靠记忆更准，按需挂轻量 MCP 即可
      </text>
      <text x="496" y="328" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 客服 CRM / 陪伴应用：由上层业务插件独立建结构化主表与关系图谱
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.2 Memory Read/Write, Session Query & External RAG Routing (920 × 412)
   ========================================================================== */
export function MemoryRetrievalSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrCC = `p05-r-cc-${uid}`;
  const arrDSH = `p05-r-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 196,
      tag: '读 · 步骤 1',
      title: '单次扫描前 30 行',
      sub1: '并行读元数据与修改时间',
      sub2: '按时间留最新 200 篇候选',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '读 · 步骤 2',
      title: '后台异步语义预取',
      sub1: '主回复期调 Sonnet 并行挑 ≤5 条',
      sub2: '过滤已展示与当前噪声工具',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '读 · 步骤 3',
      title: '新鲜度告警与核实',
      sub1: '换算人类可读天数（如47天）',
      sub2: '超 1 天警告 · 断言前查代码',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '写 · 回合后',
      title: '共享缓存后台提炼',
      sub1: 'Stop Hook 派生子代理提取',
      sub2: '主对话已写则互斥跳过',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '写 · 原始日志',
      title: '每步自动追加不删改',
      sub1: '本地 SQLite FTS5 全文索引',
      sub2: '压缩多次原文仍逐字可查',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '取 · 5 个只读工具',
      title: '全文搜索 + 血缘追踪',
      sub1: 'session_search / event_search',
      sub2: 'trace 查父子树与压缩链',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '安全 · 隔离防探针',
      title: 'cwd 严等 + 隐藏分页',
      sub1: '鉴权取自运行上下文非入参',
      sub2: '隐藏 cursor/limit，上限 100',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '保护 · 复用管线',
      title: '存盘溢写 + 错误净化',
      sub1: '超大事件交通用存盘截断',
      sub2: '底层诊断转安全错误码',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 412"
      className="h-auto w-full select-none"
      role="img"
      aria-label="记忆读写与知识检索架构图：Claude Code 异步语义预取与后台提取、DeepSeek Harness SQLite FTS5 原始日志检索，以及外部文档库离线 RAG 与实时检索选型"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Track A: Claude Code Read/Write */}
      <rect x="16" y="10" width="888" height="148" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="21" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="35.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="36" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        记忆读写：主回复期并行预取记忆 + 天数新鲜度核验，回合结束后共享热缓存后台提炼
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="54"
            width={s.w}
            height="90"
            rx="11"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="73" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="93" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="113" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="130" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line x1={s.x + s.w} y1="99" x2={ccSteps[i + 1].x - 5} y2="99" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness SQLite FTS5 */}
      <rect x="16" y="168" width="888" height="148" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="179" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="193.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="194" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        跨会话历史检索：基于不可改原始日志建本地 SQLite FTS5 索引，配 4 道防越权爆窗约束
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="212"
            width={s.w}
            height="90"
            rx="11"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="231" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="251" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="271" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="288" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line x1={s.x + s.w} y1="257" x2={dshSteps[i + 1].x - 5} y2="257" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />
          )}
        </g>
      ))}

      {/* Bottom Strip: External Knowledge Retrieval Routing */}
      <rect x="16" y="326" width="888" height="76" rx="14" fill="var(--color-bg-nested)" />
      <rect x="30" y="338" width="96" height="20" rx="10" fill={accentSoft} />
      <text x="78" y="351.5" textAnchor="middle" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        知识检索选型
      </text>
      <text x="138" y="352" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        不同数据源该用离线 RAG 还是实时搜索？
      </text>

      {[
        { x: 30, w: 280, label: '海量静态文档 → 离线 4 阶段 RAG', sub: '版面解析 → 切片双索引 → 混召重排 → 溯源生成' },
        { x: 322, w: 276, label: '超长强引用文档 → 目录树按需翻阅', sub: '厚财报/法律合同建层级目录树，免切碎条款引用' },
        { x: 610, w: 278, label: '活代码与会话日志 → 实时检索零切片', sub: '频繁变动的数据走 Grep/Read 或 SQLite FTS5' },
      ].map((r) => (
        <g key={r.label}>
          <rect x={r.x} y="362" width={r.w} height="32" rx="8" fill="var(--color-bg-surface)" />
          <text x={r.x + 10} y="375" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
            {r.label}
          </text>
          <text x={r.x + 10} y="388" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
            {r.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.3 Progressive Skill Disclosure & Security Isolation (920 × 384)
   ========================================================================== */
export function SkillDisclosureSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p05-s-cc-${uid}`;
  const arrDSH = `p05-s-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 五源合并',
      title: '内置优先 · 去重防覆盖',
      sub1: '内置 > 文件 > 工作流 > 插件 > MCP',
      sub2: '同名命中第一条防外部覆盖',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 1% 预算目录',
      title: '增量下发不破前缀缓存',
      sub1: '目录限窗口 1%（单条 ≤250 字）',
      sub2: '经 <system-reminder> 增量发',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 四步预处理',
      title: '静态手册转动态上下文',
      sub1: '补根目录 + 替换参数与变量',
      sub2: '本地技能并行执行嵌入命令',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 信任安检',
      title: 'MCP 禁命令 + 前向白名单',
      sub1: '远程 MCP 技能显式禁跑 Shell',
      sub2: '未列白名单属性默认须审批',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 极简目录',
      title: '只发名称与 500 字简介',
      sub1: '作为持久 user 消息下发目录',
      sub2: '禁止看标题臆断，动手先领全文',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · digest 保缓存',
      title: '指纹无变绝不重发目录',
      sub1: '步前比对目录 digest 指纹',
      sub2: '删空时追空目录明文废止旧名',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 双入口同渲染',
      title: '/name 与 skill() 复用渲染',
      sub1: '人工手势与模型调用注入同正文',
      sub2: '目录自带指令防止重复加载',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 权限与远端',
      title: '高危仅人触 + SSH 发现',
      sub1: '可标记高危技能不进模型目录',
      sub2: '切远端 SSH 自动扫远端技能',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能按需披露与安全隔离对照图：Claude Code 五源合并、1% 预算增量目录与远程 MCP 禁 Shell vs DeepSeek Harness digest 指纹保缓存与远端发现"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Principle Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
      <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11" fontWeight="800" fontFamily={FONT}>
        渐进式披露原则：把「发现目录」与「加载正文」拆开——开局省 Token 保缓存，命中后再按信任等级预处理
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        五源按优先级合并，目录限窗口 1% 预算增量披露，远程 MCP 技能显式禁跑内联命令
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="98"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="118" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="138" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="159" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="176" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line x1={s.x + s.w} y1="145" x2={ccSteps[i + 1].x - 5} y2="145" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="220" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="231" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="245.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="246" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        500 字摘要目录 + digest 指纹保前缀缓存，高危技能限仅人触发，来源解耦支持远端 SSH 发现
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="264"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="284" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="304" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="325" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="342" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line x1={s.x + s.w} y1="311" x2={dshSteps[i + 1].x - 5} y2="311" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.4 Skill Execution Isolation, Compaction Retention & Preset Generations (920 × 346)
   ========================================================================== */
export function SkillIsolationPresetSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p05-i-cc-${uid}`;
  const arrDSH = `p05-i-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 346"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能执行隔离、压缩保活与角色代际版本隔离对照图：Claude Code Inline 与 Fork 双模式加压缩后重新注入 vs DeepSeek Harness 声明式角色预设与配置代际隔离"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* LEFT PANEL: Claude Code Inline/Fork + Post-Compact Re-injection */}
      <rect x="16" y="12" width="436" height="322" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="24" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="38.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        Inline / Fork 执行隔离 + 压缩后保活
      </text>

      {/* Two Execution Modes */}
      <rect x="30" y="60" width="198" height="114" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="81" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        模式 A · Inline（默认）
      </text>
      <text x="42" y="101" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        注入主对话并动态调参
      </text>
      <text x="42" y="122" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        可动态调整后续回合模型、
      </text>
      <text x="42" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        可用工具或思考深度，并可
      </text>
      <text x="42" y="154" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        挂不覆盖全局策略的局部 Hook
      </text>

      <rect x="240" y="60" width="198" height="114" rx="12" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="252" y="81" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        模式 B · Fork（隔离）
      </text>
      <text x="252" y="101" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        派生独立子代理隔噪声
      </text>
      <text x="252" y="122" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        在独立上下文跑完所有中间
      </text>
      <text x="252" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        工具调用，只交回最终结论
      </text>
      <text x="252" y="154" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        适合跑全量测试或批量扫描
      </text>

      {/* Arrow down to Post-Compact Retention */}
      <line x1="234" y1="174" x2="234" y2="202" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
      <text x="244" y="193" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        长对话触发全量压缩时
      </text>

      <rect x="30" y="208" width="408" height="112" rx="12" fill={okSoft} />
      <text x="44" y="230" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        压缩后按预算重新注入已激活技能（防长会话遗忘规范）
      </text>
      <text x="44" y="254" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 按最近调用时间倒序补回，单技能上限 5,000 Token（留头截尾）
      </text>
      <text x="44" y="276" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 技能恢复总预算上限 25,000 Token，避免挤占正常对话空间
      </text>
      <text x="44" y="298" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • 按 agentId 隔离父子代理记录，Fork 结束立刻清理临时状态
      </text>

      {/* RIGHT PANEL: DeepSeek Harness Presets + Generation Isolation */}
      <rect x="468" y="12" width="436" height="322" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="24" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="38.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        角色预设打包 + 代际版本隔离
      </text>

      {/* Preset Bundle Box */}
      <rect x="482" y="60" width="408" height="80" rx="12" fill="var(--color-bg-surface)" />
      <text x="496" y="82" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        声明式角色预设（agentPreset = 人设 + 工具集 + 技能集）
      </text>
      <text x="496" y="104" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        把角色人设、允许工具与默认技能整体打包（如 standard / ptc / minimal）
      </text>
      <text x="496" y="124" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        派生子代理时可直接按名选用，无需在每处重复拼接提示词与工具白名单
      </text>

      {/* Split arrow to Gen 1 vs Gen 2 */}
      <line x1="686" y1="140" x2="686" y2="168" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
      <text x="696" y="159" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        后台热更新配置发布第 2 代
      </text>

      <rect x="482" y="174" width="198" height="86" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="494" y="195" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        运行中的老会话
      </text>
      <text x="494" y="216" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        稳守第 1 代预设不漂移
      </text>
      <text x="494" y="236" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        不中途改提示词与工具清单
      </text>
      <text x="494" y="250" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        同时保住既有前缀 KV Cache
      </text>

      <rect x="692" y="174" width="198" height="86" rx="12" fill={okSoft} />
      <text x="704" y="195" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        新会话 / 空白会话
      </text>
      <text x="704" y="216" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        自动切入第 2 代新配置
      </text>
      <text x="704" y="236" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        无需重启宿主进程即可生效
      </text>
      <text x="704" y="250" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        避免新旧行为混杂
      </text>

      {/* Bottom Persistence Note */}
      <rect x="482" y="274" width="408" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="496" y="294" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        生效版本记录在会话事件投影中
      </text>
      <text x="496" y="310" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        跨端恢复与重启续跑时严格还原对应代际的工具清单与提示词
      </text>
    </svg>
  );
}
