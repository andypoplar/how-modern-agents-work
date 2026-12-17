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
      aria-label="长期记忆对照图：Claude Code 的 MEMORY_TYPES 与 MEMORY.md 截断 vs DeepSeek Harness 默认不含记忆库、三份 MCP 参考配置默认关闭"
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
        MEMORY_TYPES 只记推不出来的事实；DeepSeek Harness 默认不带长期记忆库
      </text>

      {/* LEFT: Claude Code Built-in Closed Taxonomy */}
      <rect x="16" y="54" width="436" height="306" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        MEMORY_TYPES：user / feedback / project / reference
      </text>

      {/* MEMORY.md Index */}
      <rect x="30" y="98" width="408" height="58" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.2" />
      <text x="44" y="120" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        MEMORY.md 索引入口（truncateEntrypointContent）
      </text>
      <text x="44" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        MAX_ENTRYPOINT_LINES = 200，MAX_ENTRYPOINT_BYTES = 25_000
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
        目录：worktree 共用，不读 projectSettings
      </text>
      <text x="44" y="309" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • findCanonicalGitRoot：同一仓库的 worktree 共用 auto-memory 目录
      </text>
      <text x="44" y="328" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • autoMemoryDirectory 不读 projectSettings
      </text>

      {/* RIGHT: DeepSeek Harness External MCP Boundary */}
      <rect x="468" y="54" width="436" height="306" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        默认发行不含长期记忆库
      </text>

      {/* Kernel Boundary */}
      <rect x="482" y="98" width="408" height="58" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="496" y="120" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        历史检索是 ctx.sessionQuery + FTS5
      </text>
      <text x="496" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        长期偏好只通过可选的 MCP patch 接进来
      </text>

      <line x1="686" y1="156" x2="686" y2="178" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* 3 External Options */}
      {[
        { x: 482, w: 128, name: 'Memorix', desc: '参考 patch，默认关' },
        { x: 622, w: 128, name: 'server-memory', desc: '本地 JSONL 图谱' },
        { x: 762, w: 128, name: 'Engram', desc: '参考 patch，默认关' },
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
        工具名是 mcp__&lt;serverName&gt;__&lt;tool&gt;
      </text>
      <text x="496" y="309" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • 不传 --patch 时这三份配置都不启动
      </text>
      <text x="496" y="328" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • server-memory 存实体、关系、观察，不是向量检索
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
      title: '最多预取 5 条',
      sub1: 'tengu_moth_copse 默认关',
      sub2: '打开后用默认 Sonnet',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '读 · 步骤 3',
      title: 'memoryFreshnessText',
      sub1: '今天和昨天不附加',
      sub2: '更老则写明天数',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '写 · 回合后',
      title: 'extractMemories',
      sub1: 'handleStopHooks 里启动',
      sub2: '已写过则跳过',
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
      tag: '取 · 实验包',
      title: '五个只读工具',
      sub1: 'session_search 等',
      sub2: '默认组合不挂这个包',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '安全 · 隔离防探针',
      title: 'cwd 必须相等',
      sub1: '参数里没有 cursor/limit',
      sub2: 'maxSearchResults 默认 100',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '保护 · 复用管线',
      title: '错误码与 spill',
      sub1: '本包不截断正文',
      sub2: '另挂 dsh-spill-policy',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 412"
      className="h-auto w-full select-none"
      role="img"
      aria-label="记忆读写与检索对照图：Claude Code 的 startRelevantMemoryPrefetch 与 extractMemories，DeepSeek Harness 的 session-query-sqlite 与实验性 tool-session-query"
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
        query 开头可预取；tengu_moth_copse 默认关闭。回合结束走 extractMemories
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
        session-query-sqlite 建 FTS5；五个模型工具在实验包，默认不挂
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
        仓库用 Glob/Grep/Read，历史会话用 FTS5
      </text>

      {[
        { x: 30, w: 280, label: '仓库文件 → Glob / Grep / Read', sub: '两个运行时都不内置文档切片流水线' },
        { x: 322, w: 276, label: '历史会话 → session-query-sqlite', sub: 'FTS5 索引建在原始会话日志上' },
        { x: 610, w: 278, label: '静态文档切片是业务侧的事', sub: 'BM25 和 Cross-Encoder 不在这两个运行时里' },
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
      tag: '步骤 1 · 加载顺序',
      title: 'bundled 排在前面',
      sub1: '然后是目录、workflow、插件',
      sub2: 'MCP 后合并，同名留本地',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 1% 预算目录',
      title: '1% 字符预算',
      sub1: '单条最多 1536 字符',
      sub2: '按 agentId 只补发新技能',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 替换',
      title: '替换目录与会话变量',
      sub1: '${CLAUDE_SKILL_DIR}',
      sub2: '${CLAUDE_SESSION_ID}',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 信任安检',
      title: 'MCP 不跑嵌入 Shell',
      sub1: 'loadedFrom === mcp 时跳过',
      sub2: '其余字段不能自动 allow',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 极简目录',
      title: 'available_skills',
      sub1: '描述默认最多 500 字符',
      sub2: '包在 system-reminder 里',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · digest 保缓存',
      title: 'digest 没变不重发',
      sub1: 'agent/pre-step 比对摘要',
      sub2: '清空时声明旧名字作废',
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
      title: '仅 /name 能触发',
      sub1: 'disable-model-invocation',
      sub2: '非本地根走 environment',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能目录对照图：Claude Code 的 1% 字符预算和 1536 字符上限 vs DeepSeek Harness 的 available_skills 与 digest"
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
        目录预算是窗口的 1%，单条描述最多 1536 字符；MCP 技能不跑嵌入 Shell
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
        available_skills 单条默认 500 字符；digest 没变不重发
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
      aria-label="技能执行对照图：Claude Code 的 context fork 与 POST_COMPACT 预算 vs DeepSeek Harness 的 agentPreset 与 Generation.users"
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
        主对话或 context: fork，压缩后再注入
      </text>

      {/* Two Execution Modes */}
      <rect x="30" y="60" width="198" height="114" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="81" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        主对话（默认）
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
        context: fork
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
        executeForkedSkill
      </text>

      {/* Arrow down to Post-Compact Retention */}
      <line x1="234" y1="174" x2="234" y2="202" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
      <text x="244" y="193" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        长对话触发全量压缩时
      </text>

      <rect x="30" y="208" width="408" height="112" rx="12" fill={okSoft} />
      <text x="44" y="230" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        POST_COMPACT：按 invokedAt 倒序再注入
      </text>
      <text x="44" y="254" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        • truncateToTokens 到 POST_COMPACT_MAX_TOKENS_PER_SKILL = 5000
      </text>
      <text x="44" y="276" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 总和不超过 POST_COMPACT_SKILLS_TOKEN_BUDGET = 25000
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
        agentPreset 与 Generation.users
      </text>

      {/* Preset Bundle Box */}
      <rect x="482" y="60" width="408" height="80" rx="12" fill="var(--color-bg-surface)" />
      <text x="496" y="82" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        web-app 预设：standard / ptc / minimal / cordis
      </text>
      <text x="496" y="104" fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
        经 @deepseek-ai/dsh-agent-preset 注册，select 按 id 选用
      </text>
      <text x="496" y="124" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        register() 遇到重复 id 会抛错
      </text>

      {/* Split arrow to Gen 1 vs Gen 2 */}
      <line x1="686" y1="140" x2="686" y2="168" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
      <text x="696" y="159" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        卸下定义时 retired = true
      </text>

      <rect x="482" y="174" width="198" height="86" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="494" y="195" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        已加入的 Agent
      </text>
      <text x="494" y="216" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        users 没归零就不 dispose
      </text>
      <text x="494" y="236" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        collect() 看到 users !== 0 就返回
      </text>
      <text x="494" y="250" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        这一挂载的 scope 先不 dispose
      </text>

      <rect x="692" y="174" width="198" height="86" rx="12" fill={okSoft} />
      <text x="704" y="195" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        之后的 select()
      </text>
      <text x="704" y="216" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        新的 select() 挂当前挂载
      </text>
      <text x="704" y="236" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        挂上当前还在的 Generation
      </text>
      <text x="704" y="250" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        会话事件只记预设 id
      </text>

      {/* Bottom Persistence Note */}
      <rect x="482" y="274" width="408" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="496" y="294" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        会话里记下的是预设 id
      </text>
      <text x="496" y="310" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        事件名是 agent-preset/selected；重启后按当前声明重新挂载
      </text>
    </svg>
  );
}
