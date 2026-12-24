import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   10.1 Long-Term Memory: Built-in Typed Markdown vs External MCP (920 × 370)
   ========================================================================== */
export function LongTermMemorySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p05-m-cc-${uid}`;
  const arrDSH = `p05-m-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 370"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长期记忆两条架构路线对照图：左侧为 Claude Code 内置四类轻量 Markdown 笔记与排除边界，右侧为 DeepSeek Harness 内核留白、按需外挂 MCP 服务"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* LEFT: Claude Code Built-in Lightweight Markdown */}
      <rect x="16" y="12" width="436" height="346" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="24" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="38.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        路线 A：内置四类轻量 Markdown 笔记
      </text>

      {/* MEMORY.md Index */}
      <rect x="30" y="58" width="408" height="54" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.2" />
      <text x="44" y="79" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        入口目录 MEMORY.md（一行一条，指向具体主题笔记）
      </text>
      <text x="44" y="98" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        载入按 200 行与 25 KB 双重截断，防超长单行撑爆上下文
      </text>

      <line x1="234" y1="112" x2="234" y2="128" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* 4 Closed Memory Types */}
      {[
        { x: 30, w: 96, name: 'user', desc: '用户画像与偏好' },
        { x: 134, w: 96, name: 'feedback', desc: '协作规范与反馈' },
        { x: 238, w: 96, name: 'project', desc: '项目背景与进展' },
        { x: 342, w: 96, name: 'reference', desc: '外部资料索引' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="132" width={t.w} height="58" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="156" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="176" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {t.desc}
          </text>
        </g>
      ))}

      {/* Claude Code Explicit Exclusion Boundary */}
      <rect x="30" y="198" width="408" height="44" rx="10" fill={dangerSoft} />
      <text x="44" y="216" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        × 明确排除：代码结构、路径、Git 历史与 CLAUDE.md 已有内容
      </text>
      <text x="44" y="233" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        凡能现场读代码或查 Git 确认的事实一律不记，防代码改动后旧记录误导模型
      </text>

      <line x1="234" y1="242" x2="234" y2="260" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Storage & Security */}
      <rect x="30" y="264" width="408" height="80" rx="11" fill={warnSoft} />
      <text x="44" y="286" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        为什么这样存：既方便共享，也防恶意仓库投毒
      </text>
      <text x="44" y="307" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 同一仓库多个 Git Worktree 共用同一份自动记忆目录
      </text>
      <text x="44" y="327" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 自定义目录忽略仓库级配置，防被诱导写入系统敏感路径
      </text>

      {/* RIGHT: DeepSeek Harness External MCP Boundary */}
      <rect x="468" y="12" width="436" height="346" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="24" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="38.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        路线 B：内核留白，按需外挂 MCP
      </text>

      {/* Kernel Boundary */}
      <rect x="482" y="58" width="408" height="54" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="496" y="79" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        默认发行版不内置记忆库，避免把通用底座锁死在单一业务
      </text>
      <text x="496" y="98" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        内核专注原始会话日志与全文搜索，长期记忆交由外部插件
      </text>

      <line x1="686" y1="112" x2="686" y2="128" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* 3 External Reference Options */}
      {[
        { x: 482, w: 128, name: 'Memorix', desc: '本地启发式记忆' },
        { x: 622, w: 128, name: 'server-memory', desc: 'JSONL 实体图谱' },
        { x: 762, w: 128, name: 'Engram', desc: '按项目隔离存储' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="132" width={t.w} height="58" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="156" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="176" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {t.desc}
          </text>
        </g>
      ))}

      {/* DeepSeek Harness Schema & Policy Delegation */}
      <rect x="482" y="198" width="408" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="496" y="216" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        收纳边界与数据结构交由外部 MCP 按业务自定
      </text>
      <text x="496" y="233" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        编程偏好、客服工单与知识图谱各有遗忘规则，底座不做单一假设
      </text>

      <line x1="686" y1="242" x2="686" y2="260" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* MCP Integration Notes */}
      <rect x="482" y="264" width="408" height="80" rx="11" fill={okSoft} />
      <text x="496" y="286" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        三份参考配置默认关闭，传 --patch 按需挂载为普通工具
      </text>
      <text x="496" y="307" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 接入后统一命名 mcp__服务名__工具名，无需改内核代码
      </text>
      <text x="496" y="327" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 启动子进程前自动剥离环境凭证，断连支持指数退避重连
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.2 Retrieval by Data Type First, Then CC Recall & DSH FTS5 (920 × 454)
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

  const dataRoutes = [
    {
      x: 30,
      w: 205,
      badge: '资料 1 · 活代码库',
      method: 'Glob / Grep / Read 现场查',
      why: '代码高频改动，切片入库会立刻过时',
      color: ok,
      soft: okSoft,
    },
    {
      x: 247,
      w: 205,
      badge: '资料 2 · 长期偏好笔记',
      method: '目录索引 或 后台预取 Top 5',
      why: '体积小、重相关度，需防陈旧误导',
      color: cc,
      soft: ccSoft,
    },
    {
      x: 464,
      w: 205,
      badge: '资料 3 · 过往聊天日志',
      method: 'SQLite FTS5 本地全文检索',
      why: '精确找回报错栈与决策，零外部依赖',
      color: dsh,
      soft: dshSoft,
    },
    {
      x: 681,
      w: 209,
      badge: '资料 4 · 海量静态文档',
      method: '业务侧外接 RAG / MCP 服务',
      why: 'PDF/制度库变动慢，由业务做切片重排',
      color: accent,
      soft: accentSoft,
    },
  ];

  const ccSteps = [
    {
      y: 174,
      step: '① 模式二选一',
      title: '开预取就跳过整份索引注入',
      desc: '本地默认开预取；省流或单词输入跳过',
      hi: false,
    },
    {
      y: 238,
      step: '② 不挡主请求',
      title: '开头并发挑出最多 5 篇相关记忆',
      desc: '扫前 30 行留最新 200 篇；单篇 4 KB、会话 60 KB',
      hi: true,
    },
    {
      y: 302,
      step: '③ 防旧记录翻车',
      title: '超 1 天直接写“已过 N 天”提醒核对',
      desc: '模型不擅长算时间戳；今昨两天不加噪',
      hi: false,
    },
    {
      y: 366,
      step: '④ 回合后补提',
      title: '共享热缓存的子 Agent 后台写回记忆',
      desc: '主对话已写则跳过；写入权限锁死在记忆目录',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      y: 174,
      step: '① 独立派生索引',
      title: 'FTS5 另建派生库，绝不改原始日志',
      desc: '会话压缩多次，历史原文与报错仍逐字可查',
      hi: false,
    },
    {
      y: 238,
      step: '② 按需挂 5 工具',
      title: '实验包默认不挂，省每轮定义开销',
      desc: '2 个搜索排他执行，3 个追踪与读取可并行',
      hi: true,
    },
    {
      y: 302,
      step: '③ 工作区硬隔离',
      title: '跨会话要求 cwd 严格相等并排自身',
      desc: '隐藏游标与上限（默认 100 条 / 超时 30 秒）',
      hi: false,
    },
    {
      y: 366,
      step: '④ 净化与溢写',
      title: '固定错误码防泄路径，截断复用存盘',
      desc: '不造新截断格式，超长输出交给 spill-policy',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 454"
      className="h-auto w-full select-none"
      role="img"
      aria-label="四类资料检索选型与双实现落地对照图：先区分活代码、偏好笔记、历史日志、静态文档四种检索路线，再展示 Claude Code 记忆召回提炼与 DeepSeek Harness 日志检索流程"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* TOP STRIP: First Choose the Right Retrieval Route by Data Freshness */}
      <rect x="16" y="10" width="888" height="106" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="31" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        第一步：先看你要查哪种资料——变动越快越靠现场直查，变动越慢才值得离线建索引
      </text>

      {dataRoutes.map((r) => (
        <g key={r.badge}>
          <rect x={r.x} y="42" width={r.w} height="62" rx="10" fill="var(--color-bg-surface)" />
          <rect x={r.x + 10} y="50" width="114" height="16" rx="8" fill={r.soft} />
          <text x={r.x + 67} y="61" textAnchor="middle" fill={r.color} fontSize="8.4" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x={r.x + 10} y="80" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
            {r.method}
          </text>
          <text x={r.x + 10} y="95" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
            {r.why}
          </text>
        </g>
      ))}

      {/* BOTTOM LEFT: Claude Code Recall & Extraction */}
      <rect x="16" y="128" width="436" height="314" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="140" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="154.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="155" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        长期笔记：怎么召回、防过期与补写
      </text>

      {ccSteps.map((s, idx) => (
        <g key={s.step}>
          <rect
            x="30"
            y={s.y}
            width="408"
            height="54"
            rx="10"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x="42" y={s.y + 19} fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.step}
          </text>
          <text x="122" y={s.y + 19} fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x="42" y={s.y + 39} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {s.desc}
          </text>
          {idx < ccSteps.length - 1 && (
            <line x1="234" y1={s.y + 54} x2="234" y2={s.y + 62} stroke={cc} strokeWidth="1.4" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* BOTTOM RIGHT: DeepSeek Harness SQLite FTS5 */}
      <rect x="468" y="128" width="436" height="314" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="140" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="154.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="155" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        历史日志：怎么精确查旧账且防越权
      </text>

      {dshSteps.map((s, idx) => (
        <g key={s.step}>
          <rect
            x="482"
            y={s.y}
            width="408"
            height="54"
            rx="10"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x="494" y={s.y + 19} fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.step}
          </text>
          <text x="574" y={s.y + 19} fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x="494" y={s.y + 39} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {s.desc}
          </text>
          {idx < dshSteps.length - 1 && (
            <line x1="686" y1={s.y + 54} x2="686" y2={s.y + 62} stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.3 Progressive Skill Disclosure: Menu First, Recipe on Demand (920 × 386)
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
      tag: '步骤 1 · 减少无关干扰',
      title: '多来源合并，按路径唤醒',
      sub1: '同名优先用本地定义',
      sub2: '带 paths 的技能触及再激活',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 控住菜单厚度',
      title: '目录上限 1% 窗口',
      sub1: '兜底 8,000 字 · 单条 1,536 字',
      sub2: '超限保全内置 · 只补发新项',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 点中再翻菜谱',
      title: '读取正文并替换变量',
      sub1: '自动填入技能目录与会话 ID',
      sub2: '本地受信任技能支持预处理',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 外部来源安检',
      title: 'MCP 技能禁跑命令',
      sub1: '外部技能跳过嵌入 Shell',
      sub2: '含非白名单字段须人工确认',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 精简菜单信封',
      title: '目录包在用户消息里',
      sub1: '单条说明默认截断 500 字符',
      sub2: '置于 <available_skills> 中',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 守住前缀缓存',
      title: '摘要哈希未变不重发',
      sub1: '每步前比对清单与完整性摘要',
      sub2: '变化则追加替换声明不改旧史',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 双入口一致',
      title: '人敲 /技能名 与工具同渲染',
      sub1: '消息任意位置 /技能名 均生效',
      sub2: '目录附带指令防模型重复加载',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 高危锁与远端',
      title: '高危技能仅人触发',
      sub1: '禁模型调用项彻底移出目录',
      sub2: '远端项目技能从目标环境读取',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 386"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能按需加载对照图：先发精简菜单目录，任务命中再读完整正文，对比 Claude Code 与 DeepSeek Harness 在预算、缓存和安全门禁上的设计"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Analogy Banner */}
      <rect x="16" y="10" width="888" height="36" rx="12" fill={okSoft} />
      <text x="460" y="32" textAnchor="middle" fill={ok} fontSize="11" fontWeight="800" fontFamily={FONT}>
        渐进式披露就像点菜：开局只发精简「菜单目录」，命中任务再翻「完整菜谱」，高危技能加一把「仅人触发」锁
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="56" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="67" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="81.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="82" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        用 1% 预算防止菜单过厚，按访问路径动态唤醒条件技能，对外部来源加安检
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="100"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="120" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="140" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="161" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="178" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line x1={s.x + s.w} y1="147" x2={ccSteps[i + 1].x - 5} y2="147" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="222" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="233" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="247.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="248" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        靠摘要哈希守住前缀缓存，统一人工与模型入口，把高危技能锁为仅人触发
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="266"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="286" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="306" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="327" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="344" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line x1={s.x + s.w} y1="313" x2={dshSteps[i + 1].x - 5} y2="313" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.4 Three Real-World Failure Modes: Noise, Compaction Loss & Hot Reload (920 × 384)
   ========================================================================== */
export function SkillIsolationPresetSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p05-i-cc-${uid}`;
  const arrDSH = `p05-i-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长会话三大实战翻车与解法对照图：Claude Code 通过子 Agent 隔离解决噪声污染、通过压缩后重注入解决遗忘；DeepSeek Harness 通过版本引用计数解决预设热更新打断老会话"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* LEFT PANEL: Claude Code — Solving Noise & Compaction Amnesia */}
      <rect x="16" y="12" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="24" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="38.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="39" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        解翻车 1（噪声污染）与 翻车 2（压缩失忆）
      </text>

      {/* Failure 1 header strip */}
      <rect x="30" y="56" width="408" height="24" rx="8" fill={dangerSoft} />
      <text x="42" y="71.5" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        翻车 1：重型技能搜索试错太多，把主对话彻底弄乱 → 按需分两条路径
      </text>

      {/* Two Execution Modes */}
      <rect x="30" y="88" width="198" height="106" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="108" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        轻量技能 · 主对话内联
      </text>
      <text x="42" y="128" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        注入主对话并动态调参
      </text>
      <text x="42" y="148" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        经上下文修改器临时放宽
      </text>
      <text x="42" y="164" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        工具白名单、换模型或调思考
      </text>
      <text x="42" y="180" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        适合流程简短、需延续上下文
      </text>

      <rect x="240" y="88" width="198" height="106" rx="12" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="252" y="108" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        重型探索 · context: fork
      </text>
      <text x="252" y="128" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        派独立子 Agent 隔绝噪声
      </text>
      <text x="252" y="148" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        在独立窗口跑完所有搜索与
      </text>
      <text x="252" y="164" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        试错，只交回提炼后的结论
      </text>
      <text x="252" y="180" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        结束即清理临时调用记录
      </text>

      {/* Arrow down to Failure 2 */}
      <line x1="234" y1="194" x2="234" y2="216" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="30" y="220" width="408" height="24" rx="8" fill={dangerSoft} />
      <text x="42" y="235.5" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        翻车 2：对话太长触发全量压缩，模型把刚加载的技能规程忘了
      </text>

      <rect x="30" y="252" width="408" height="106" rx="12" fill={okSoft} />
      <text x="44" y="274" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        解法：压缩收尾时，按最近调用倒序自动补挂技能正文
      </text>
      <text x="44" y="297" fill="var(--color-text-primary)" fontSize="9.3" fontFamily={FONT}>
        • 单条已激活技能截断至 5,000 Token
      </text>
      <text x="44" y="318" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 全部重新注入技能总预算上限 25,000 Token
      </text>
      <text x="44" y="339" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        • 按 Agent 编号隔离父子记录，长会话后半程依然守规矩
      </text>

      {/* RIGHT PANEL: DeepSeek Harness — Solving Hot Reload Disruption */}
      <rect x="468" y="12" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="24" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="38.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="39" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        解翻车 3（后台热更新打断老会话）
      </text>

      {/* Failure 3 header strip */}
      <rect x="482" y="56" width="408" height="24" rx="8" fill={dangerSoft} />
      <text x="494" y="71.5" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        翻车 3：后台热改角色与技能预设，正跑着的老会话行为割裂且缓存全炸
      </text>

      {/* Preset Bundle Box */}
      <rect x="482" y="88" width="408" height="74" rx="12" fill="var(--color-bg-surface)" />
      <text x="496" y="109" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        声明式角色预设（如 standard / ptc / minimal / cordis）
      </text>
      <text x="496" y="129" fill="var(--color-text-primary)" fontSize="9.3" fontFamily={FONT}>
        将提示词、工具集与技能打包，会话和子 Agent 均可按 ID 选用
      </text>
      <text x="496" y="148" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
        重复 ID 启动即报错，每次挂载独立建版本并统计活跃使用者数
      </text>

      {/* Arrow down to version split */}
      <line x1="686" y1="162" x2="686" y2="192" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
      <text x="696" y="182" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        后台修改或卸载定义（旧版本标为退役）
      </text>

      <rect x="482" y="198" width="198" height="96" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="494" y="219" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        运行中的老会话
      </text>
      <text x="494" y="240" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        稳守旧版直到全部退出
      </text>
      <text x="494" y="260" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        活跃计数未归零绝不销毁作用域
      </text>
      <text x="494" y="277" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        保行为连续，也守住前缀缓存
      </text>

      <rect x="692" y="198" width="198" height="96" rx="12" fill={okSoft} />
      <text x="704" y="219" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        新创建的会话
      </text>
      <text x="704" y="240" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        自动绑定最新预设版本
      </text>
      <text x="704" y="260" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        立刻用上更新后的工具与技能
      </text>
      <text x="704" y="277" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        新老会话互不干扰、平滑过渡
      </text>

      {/* Bottom Persistence Note */}
      <rect x="482" y="308" width="408" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="496" y="328" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        会话日志只记预设 ID（agent-preset/selected）
      </text>
      <text x="496" y="346" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        进程重启后按磁盘最新预设重新挂载，不强留已退役的内存旧实例
      </text>
    </svg>
  );
}
