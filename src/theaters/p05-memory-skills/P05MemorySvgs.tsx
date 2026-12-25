import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type MemoryStorageScene = 'storage' | 'scopes';
export type RecallExtractScene = 'recall' | 'extract';
export type RetrievalScene = 'routing' | 'fts5';
export type SkillDiscoveryScene = 'preprocess' | 'budget';
export type StabilityScene = 'exec-safety' | 'long-session';

/* ==========================================================================
   10.1b Three Common Memory Approaches (920 × 400)
   ========================================================================== */
export function ThreeMemorySchoolsSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const schools = [
    {
      x: 18,
      w: 286,
      badge: '方案 1 · 轻量文件记忆',
      rep: 'Claude Code（src/memdir/）',
      color: cc,
      soft: ccSoft,
      philosophy: '只记代码查不到的元信息，防过时漂移',
      storage: '固定 4 类 Markdown + 200 行/25 KB 索引',
      recall: '目录注入或异步预取 Top 5 + 距今天数提醒',
      write: '模型主动写 + Stop Hook 后台 Fork 自动提取',
      fit: '个人或团队编程助手、单人长期协作场景',
    },
    {
      x: 317,
      w: 286,
      badge: '方案 2 · 内核留白 + 外挂 MCP',
      rep: 'DeepSeek Harness',
      color: dsh,
      soft: dshSoft,
      philosophy: '长期记忆强绑定业务，内核不硬编码',
      storage: '内核仅管只追加日志 + SQLite FTS5 索引库',
      recall: '5 只读工具查原始日志（cwd 隔离）+ 技能懒加载',
      write: '--patch 外挂 MCP（Memorix / Engram 等）',
      fit: '通用 Agent 运行时、多业务企业底座平台',
    },
    {
      x: 616,
      w: 286,
      badge: '方案 3 · 业务侧自建记忆系统',
      rep: '垂直客服 / CRM / 长期陪伴',
      color: accent,
      soft: accentSoft,
      philosophy: '记忆本身即核心业务数据，需强数据建模',
      storage: '结构化主表（唯一归属）+ 向量库 + 关系图谱',
      recall: '常规加载近期记录与画像 + 混合 RAG / 搜索',
      write: '统一写入与冲突消解 + 变更时更新上下文缓存',
      fit: '重关系链与时间线、无自动化校验的垂直业务',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 400"
      className="h-auto w-full select-none"
      role="img"
      aria-label="三种常见长期记忆方案对比：轻量文件记忆、内核留白配原始日志检索与 MCP 外挂、以及业务侧自建记忆系统"
    >
      <rect x="18" y="10" width="884" height="36" rx="12" fill="var(--color-bg-nested)" />
      <text x="460" y="32" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        选型第一问：长期记忆是“协作辅助”，还是“核心业务数据”？三种常见方案对应不同工程边界
      </text>

      {schools.map((s) => (
        <g key={s.badge}>
          <rect x={s.x} y="58" width={s.w} height="330" rx="16" fill="var(--color-bg-nested)" />
          <rect x={s.x + 14} y="72" width={s.w - 28} height="24" rx="10" fill={s.soft} />
          <text x={s.x + s.w / 2} y="88" textAnchor="middle" fill={s.color} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.badge}
          </text>
          <text x={s.x + s.w / 2} y="114" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="800" fontFamily={MONO}>
            {s.rep}
          </text>

          {[
            { y: 128, k: '核心前提', v: s.philosophy },
            { y: 180, k: '存储结构', v: s.storage },
            { y: 232, k: '召回方式', v: s.recall },
            { y: 284, k: '写入与扩展', v: s.write },
          ].map((row) => (
            <g key={row.k}>
              <rect x={s.x + 14} y={row.y} width={s.w - 28} height="44" rx="9" fill="var(--color-bg-surface)" />
              <text x={s.x + 24} y={row.y + 16} fill={s.color} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
                {row.k}
              </text>
              <text x={s.x + 24} y={row.y + 34} fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
                {row.v}
              </text>
            </g>
          ))}

          <rect x={s.x + 14} y="336" width={s.w - 28} height="40" rx="9" fill={s.soft} />
          <text x={s.x + 24} y="352" fill={s.color} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
            最适用场景
          </text>
          <text x={s.x + 24} y="368" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={FONT}>
            {s.fit}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.1a Knowledge Boundaries (920 × 410)
   ========================================================================== */
export function KnowledgeBoundarySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrAccent = `p05-b-acc-${uid}`;
  const arrCC = `p05-b-cc-${uid}`;
  const arrDSH = `p05-b-dsh-${uid}`;
  const arrOk = `p05-b-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 410"
      className="h-auto w-full select-none"
      role="img"
      aria-label="跨会话记忆、知识检索与技能的职责边界图：拆清项目规范、同会话状态、跨会话记忆、知识检索与可复用技能如何进入单次推理上下文"
    >
      <defs>
        <marker id={arrAccent} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Top Target: Current Turn Context Window */}
      <rect x="18" y="12" width="884" height="66" rx="16" fill={accentSoft} stroke={accent} strokeWidth="1.2" />
      <text x="36" y="36" fill={accent} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        当前这一次模型推理的有限上下文窗口（承接第 7–9 章：缓存要稳、工具可控、权限有底线）
      </text>
      <text x="36" y="58" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        核心难题：上下文之外有大量长期信息与流程——不能全塞进去爆窗，也不能开新会话就变回失忆白纸，必须按用途与生命周期分层加载
      </text>

      {/* Arrows upward into Context Window */}
      <line x1="160" y1="112" x2="160" y2="82" stroke={warn} strokeWidth="1.6" markerEnd={`url(#${arrAccent})`} />
      <line x1="460" y1="112" x2="460" y2="82" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
      <line x1="760" y1="112" x2="760" y2="82" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      <rect x="78" y="87" width="164" height="19" rx="9" fill={warnSoft} />
      <text x="160" y="100" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        启动加载 / 仅当前会话有效
      </text>

      <rect x="362" y="87" width="196" height="19" rx="9" fill={ccSoft} />
      <text x="460" y="100" textAnchor="middle" fill={cc} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        跨会话事实：轻量索引 + 按需检索
      </text>

      <rect x="664" y="87" width="192" height="19" rx="9" fill={okSoft} />
      <text x="760" y="100" textAnchor="middle" fill={ok} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        跨会话流程：先发目录 + 命中再读
      </text>

      {/* Column 1: Non-Memory Cousins (Avoid Confusion!) */}
      <rect x="18" y="114" width="284" height="282" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="138" fill={warn} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        先划出去：3 样常与“记忆”混淆的东西
      </text>

      <rect x="32" y="150" width="256" height="72" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="169" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        CLAUDE.md / 项目规范
      </text>
      <text x="44" y="187" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        人手写并签入 Git，管“项目是什么规矩”
      </text>
      <text x="44" y="204" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        每次会话必载，不需要 Agent 再抄进记忆
      </text>

      <rect x="32" y="232" width="256" height="72" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="251" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        Session Memory（同会话笔记）
      </text>
      <text x="44" y="269" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        带 sessionId，只记录当前这一场聊了啥
      </text>
      <text x="44" y="286" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        用途：压缩时免一次摘要 LLM 调用（≠ 长期记忆）
      </text>

      <rect x="32" y="314" width="256" height="68" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="333" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        Plan / Task（方案与进度）
      </text>
      <text x="44" y="351" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        管当前任务的实施步骤和勾选进度
      </text>
      <text x="44" y="368" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        任务一完就退场，不该污染跨会话长期记忆
      </text>

      {/* Column 2: Memory + Retrieval (Knowing What) */}
      <rect x="318" y="114" width="284" height="282" rx="16" fill="var(--color-bg-nested)" />
      <text x="332" y="138" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        本章前半（10.2–10.4）：找“事实与资料”
      </text>

      <rect x="332" y="150" width="256" height="106" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1" />
      <text x="344" y="169" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        01 · 长期记忆（Memory）→ 10.2 / 10.3
      </text>
      <text x="344" y="188" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        存“代码与 Git 里查不到的跨会话元信息”
      </text>
      <text x="344" y="207" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 偏好 / 纠正原因 / 项目决策 / 外部系统指针
      </text>
      <text x="344" y="224" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 难点：怎么写不漂移、异步召回、后台自动提取
      </text>
      <text x="344" y="241" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        • DSH 刻意留白，按需通过 MCP 挂载外部库
      </text>

      <rect x="332" y="268" width="256" height="114" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1" />
      <text x="344" y="287" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        02 · 知识检索（Retrieval）→ 10.4
      </text>
      <text x="344" y="306" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        查“已经存在、但窗口装不下的四类资料”
      </text>
      <text x="344" y="325" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 当前代码：工具实时查 · 偏好笔记：语义预取
      </text>
      <text x="344" y="342" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 历史会话日志：SQLite FTS5 无游标检索
      </text>
      <text x="344" y="361" fill={accent} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        • 海量静态 PDF / 手册 → 详见第 11 章 RAG
      </text>

      {/* Column 3: Skills + Presets (Knowing How) */}
      <rect x="618" y="114" width="284" height="282" rx="16" fill="var(--color-bg-nested)" />
      <text x="632" y="138" fill={ok} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        本章后半（10.5–10.6）：复用标准流程
      </text>

      <rect x="632" y="150" width="256" height="118" rx="11" fill={okSoft} stroke={ok} strokeWidth="1" />
      <text x="644" y="169" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        03 · 技能（Skills）→ 10.5 / 10.6
      </text>
      <text x="644" y="188" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        存“可复用的 AI 标准操作流程（SOP）”
      </text>
      <text x="644" y="207" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 开局只给精简目录，命中任务再展开正文
      </text>
      <text x="644" y="224" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 4 步预处理管道 + 预算/哈希保缓存
      </text>
      <text x="644" y="241" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • Inline vs Fork 隔离 + 白名单安全 + 压缩后恢复
      </text>
      <text x="644" y="257" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        • 双入口：人敲 /name 与模型调用汇合同一逻辑
      </text>

      <rect x="632" y="280" width="256" height="102" rx="11" fill="var(--color-bg-surface)" />
      <text x="644" y="299" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        角色预设打包（agent-preset）→ 10.6
      </text>
      <text x="644" y="318" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        把人设 + 工具集 + 技能集打包成版本化角色
      </text>
      <text x="644" y="335" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        靠引用计数保证后台热更新不打断老会话
      </text>
      <text x="644" y="358" fill={accent} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        → 与 Fork 共同引出第 12 章多 Agent 分工
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.2 Long-Term Memory Design: Storage Boundary & Multi-Scope (920 × 410)
   ========================================================================== */
export function LongTermMemorySvg({ scene }: { scene: MemoryStorageScene }) {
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
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrCC = `p05-m-cc-${uid}`;
  const arrDSH = `p05-m-dsh-${uid}`;

  if (scene === 'scopes') {
    const scopes = [
      {
        x: 18,
        y: 62,
        w: 434,
        h: 152,
        badge: '作用域 1 · 个人项目记忆（默认）',
        path: '~/.claude/projects/{sanitized-git-root}/memory/',
        color: cc,
        soft: ccSoft,
        lines: [
          '• 同一 Git 仓库的多个 Worktree 按主仓库根共享一份记忆，防孤岛化',
          '• 三级路径覆盖（环境变量 → 用户设置 → 默认路径），故意忽略 projectSettings',
          '• 启动预创建目录 + DIR_EXISTS_GUIDANCE，消灭模型多余的 ls / mkdir 回合',
          '• 仅单人私有：保存个人偏好、行为反馈与本地工作习惯',
        ],
      },
      {
        x: 468,
        y: 62,
        w: 434,
        h: 152,
        badge: '作用域 2 · 团队共享记忆（TEAMMEM）',
        path: '~/.claude/projects/{git-root}/memory/team/',
        color: ok,
        soft: okSoft,
        lines: [
          '• 与私有目录并存，各自维护独立 MEMORY.md 索引并一同载入上下文',
          '• <scope> 分流：user 始终私有；feedback 偏私有但团队约定可共享',
          '• project（里程碑/决策）与 reference（外部看板指针）默认偏团队共享',
          '• 硬红线：提示词明令禁止在团队记忆中写入 API Key 或凭证等敏感数据',
        ],
      },
      {
        x: 18,
        y: 230,
        w: 434,
        h: 162,
        badge: '作用域 3 · 子 Agent 独立记忆（agentMemory）',
        path: '~/.claude/agent-memory/{agentType}/  |  .claude/agent-memory*/',
        color: dsh,
        soft: dshSoft,
        lines: [
          '• 按 agentType 隔离探索型 / 测试型等子 Agent 的专属操作技巧，不污染主记忆',
          '• 支持三档作用域：user（跨项目通用）/ project（签入仓库）/ local（仅本机）',
          '• 路径中的冒号经 sanitizeAgentTypeForPath() 替换为破折号兼容文件系统',
          '• 复用 buildMemoryPrompt() 装配，独立维护索引并按需语义召回',
        ],
      },
      {
        x: 468,
        y: 230,
        w: 434,
        h: 162,
        badge: '进阶形态 · KAIROS 按日日志 + /dream 整理',
        path: '~/.claude/projects/{hash}/logs/YYYY/MM/YYYY-MM-DD.md',
        color: accent,
        soft: accentSoft,
        lines: [
          '• 面向长期运行会话：先按日期追加流水日志，省去每轮维护 MEMORY.md 的写冲突',
          '• 定期由 /dream 技能把多天原始日记整理成结构化主题记忆文件',
          '• 与 skipIndex 实验（tengu_moth_copse）思路一致：都在降低“写文件+改索引”出错率',
          '• 写入零心智负担、整理离线批量做，适合高频长周期协作',
        ],
      },
    ];

    return (
      <svg
        viewBox="0 0 920 408"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Claude Code 多级记忆作用域与进阶形态：个人项目记忆、团队共享记忆、子 Agent 独立记忆以及 KAIROS 按日追加与整理"
      >
        <rect x="18" y="10" width="884" height="38" rx="12" fill="var(--color-bg-nested)" />
        <text x="460" y="33" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
          一套记忆目录不够用时怎么隔离？按“个人、团队、子 Agent、长期日志”切分四类作用域
        </text>

        {scopes.map((s) => (
          <g key={s.badge}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="15" fill="var(--color-bg-nested)" />
            <rect x={s.x + 14} y={s.y + 12} width="246" height="22" rx="10" fill={s.soft} />
            <text x={s.x + 24} y={s.y + 26.5} fill={s.color} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
              {s.badge}
            </text>
            <rect x={s.x + 14} y={s.y + 40} width={s.w - 28} height="22" rx="7" fill="var(--color-bg-surface)" />
            <text x={s.x + 22} y={s.y + 54.5} fill={s.color} fontSize="8.8" fontWeight="700" fontFamily={MONO}>
              {s.path}
            </text>
            {s.lines.map((line, i) => (
              <text
                key={line}
                x={s.x + 16}
                y={s.y + 80 + i * 19}
                fill={i === 3 ? 'var(--color-text-muted)' : 'var(--color-text-secondary)'}
                fontSize="8.8"
                fontFamily={FONT}
              >
                {line}
              </text>
            ))}
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 920 410"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长期记忆两条架构路线对照图：左侧 Claude Code 写入过滤、固定四类记忆、双层截断与防路径篡改；右侧 DeepSeek Harness 内核留白与按需 MCP 外挂"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* LEFT: Claude Code */}
      <rect x="16" y="12" width="436" height="386" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="24" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="38.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        内置四类轻量 Markdown：先拦再记
      </text>

      {/* Gate 0: Exclusion List */}
      <rect x="30" y="56" width="408" height="52" rx="10" fill={dangerSoft} />
      <text x="42" y="75" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        第 1 关 · 写入过滤（WHAT_NOT_TO_SAVE）：可推导事实一律不存
      </text>
      <text x="42" y="95" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        × 代码路径/结构 · × Git 历史 · × 调试修复步骤 · × CLAUDE.md 已有内容
      </text>

      <line x1="234" y1="108" x2="234" y2="124" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* 4 Closed Types */}
      {[
        { x: 30, w: 96, name: 'user', desc: '画像与偏好', sub: '始终私有' },
        { x: 134, w: 96, name: 'feedback', desc: '纠正 + 肯定', sub: 'Why & How' },
        { x: 238, w: 96, name: 'project', desc: '进展与决策', sub: '转绝对日期' },
        { x: 342, w: 96, name: 'reference', desc: '外部系统指针', sub: '看板/频道' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="128" width={t.w} height="70" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="149" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="167" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={FONT}>
            {t.desc}
          </text>
          <text x={t.x + t.w / 2} y="185" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            {t.sub}
          </text>
        </g>
      ))}

      <line x1="234" y1="198" x2="234" y2="214" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* MEMORY.md Index + Dual Truncation */}
      <rect x="30" y="218" width="408" height="72" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="42" y="238" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        入口索引 MEMORY.md（仅一行链接）+ 独立主题 .md 文件
      </text>
      <text x="42" y="257" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        • 双层截断：200 行 + 25,000 字节（防 200 行内单行 197 KB 撑爆上下文）
      </text>
      <text x="42" y="276" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 截断警告附带修复指引；skipIndex 实验直接省去两步写索引
      </text>

      <line x1="234" y1="290" x2="234" y2="306" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Storage & Security */}
      <rect x="30" y="310" width="408" height="74" rx="11" fill={warnSoft} />
      <text x="42" y="330" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        落盘防坑：Worktree 共享 + 拒绝恶意仓库篡改写路径
      </text>
      <text x="42" y="349" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        • findCanonicalGitRoot() 让同一仓库所有 Worktree 共享记忆
      </text>
      <text x="42" y="368" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • autoMemoryDirectory 故意跳过 projectSettings，防恶意仓指向 ~/.ssh
      </text>

      {/* RIGHT: DeepSeek Harness */}
      <rect x="468" y="12" width="436" height="386" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="24" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="38.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="39" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        内核刻意留白，按需外挂 MCP
      </text>

      {/* Kernel Boundary */}
      <rect x="482" y="56" width="408" height="52" rx="10" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="494" y="75" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        56 个内置能力分组里没有 packages/memory/——是有意识克制
      </text>
      <text x="494" y="95" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        内核只守两件事：① 不可变原始事件日志与检索 ② 标准 MCP/工具接口
      </text>

      <line x1="686" y1="108" x2="686" y2="124" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* 3 External Reference MCPs */}
      {[
        { x: 482, w: 128, name: 'Memorix', desc: '本地启发式记忆', sub: '按 Git 项目隔离' },
        { x: 622, w: 128, name: 'server-memory', desc: 'JSONL 实体图谱', sub: '子串匹配非向量' },
        { x: 762, w: 128, name: 'Engram', desc: 'Go 轻量记忆库', sub: '按项目隔离存储' },
      ].map((t) => (
        <g key={t.name}>
          <rect x={t.x} y="128" width={t.w} height="70" rx="10" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="149" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
            {t.name}
          </text>
          <text x={t.x + t.w / 2} y="167" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={FONT}>
            {t.desc}
          </text>
          <text x={t.x + t.w / 2} y="185" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            {t.sub}
          </text>
        </g>
      ))}

      <line x1="686" y1="198" x2="686" y2="214" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Why Decouple */}
      <rect x="482" y="218" width="408" height="72" rx="11" fill="var(--color-bg-surface)" />
      <text x="494" y="238" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        为什么不把 Embedding、向量库与遗忘算法写死在内核？
      </text>
      <text x="494" y="257" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 编程偏好、客服工单分级、陪伴人物关系的数据结构与遗忘规则完全不同
      </text>
      <text x="494" y="276" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 强行内置会把通用底座锁死在特定向量库、模型账号与数据迁移成本上
      </text>

      <line x1="686" y1="290" x2="686" y2="306" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* MCP Runtime Protection */}
      <rect x="482" y="310" width="408" height="74" rx="11" fill={okSoft} />
      <text x="494" y="330" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        挂载方式：默认关闭，传 --patch 按需挂成标准工具（复用第 8.8 节防护）
      </text>
      <text x="494" y="349" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        • 统一工具名 mcp__服务名__工具名，提示词仅补一句提供方无关引导
      </text>
      <text x="494" y="368" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 启动子进程前自动剥离环境凭证，断连支持指数退避重连
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.3 Semantic Recall, Freshness Defense & Background Extraction (920 × 412)
   ========================================================================== */
export function MemoryRecallExtractSvg({ scene }: { scene: RecallExtractScene }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrCC = `p05-re-cc-${uid}`;
  const arrOk = `p05-re-ok-${uid}`;

  if (scene === 'extract') {
    const steps = [
      {
        x: 24,
        w: 196,
        step: 'Step 1 · 触发与互斥',
        title: 'Stop Hook 检查两道闸',
        lines: [
          '主 Agent 无新工具调用结束',
          'hasMemoryWritesSince()：',
          '主对话已写记忆 → 直接跳过',
          '按回合间隔限频，减少无效触发',
        ],
        fill: 'var(--color-bg-surface)',
        tone: cc,
      },
      {
        x: 244,
        w: 204,
        step: 'Step 2 · 并发合并',
        title: '串行互斥 + 合并新回合',
        lines: [
          'inProgress = true 时新回合',
          '不并行开第二个提取 Agent',
          '暂存 pendingContext（后覆盖前）',
          '当前跑完立刻补跑增量消息',
        ],
        fill: warnSoft,
        tone: warn,
      },
      {
        x: 472,
        w: 204,
        step: 'Step 3 · 共享缓存执行',
        title: 'Fork 复用父级热缓存',
        lines: [
          'runForkedAgent() 共享前缀',
          '免去重算系统提示与长历史',
          'Turn 1 并行读已有记忆清单',
          'Turn 2 并行写入（硬上限 5 轮）',
        ],
        fill: ccSoft,
        tone: cc,
        hi: true,
      },
      {
        x: 700,
        w: 196,
        step: 'Step 4 · 最小权限白名单',
        title: '权限锁死在记忆目录',
        lines: [
          'Read / Grep / Glob：放行',
          'Bash：仅只读查文件命令',
          'Edit / Write：限 isAutoMemPath',
          '其余工具一律拒绝（零越权）',
        ],
        fill: okSoft,
        tone: ok,
      },
    ];

    return (
      <svg
        viewBox="0 0 920 380"
        className="h-auto w-full select-none"
        role="img"
        aria-label="后台记忆提取 Agent 完整链路：Stop Hook 互斥与节流、串行互斥与增量合并、共享父级缓存两轮并行读写以及最小权限白名单"
      >
        <defs>
          <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
          </marker>
        </defs>

        <rect x="16" y="12" width="888" height="44" rx="12" fill={ccSoft} />
        <text x="460" y="38" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
          聊完忘了手动说“记住”？Stop Hook 在后台派生 Fork 提取 Agent：不抢主对话、避免写冲突、复用父级热缓存
        </text>

        <rect x="16" y="68" width="888" height="196" rx="16" fill="var(--color-bg-nested)" />
        {steps.map((s, idx) => (
          <g key={s.step}>
            <rect
              x={s.x}
              y="84"
              width={s.w}
              height="164"
              rx="12"
              fill={s.fill}
              stroke={s.hi ? cc : 'none'}
              strokeWidth="1.2"
            />
            <text x={s.x + 12} y="106" fill={s.tone} fontSize="9" fontWeight="800" fontFamily={FONT}>
              {s.step}
            </text>
            <text x={s.x + 12} y="127" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
              {s.title}
            </text>
            {s.lines.map((l, li) => (
              <text key={l} x={s.x + 12} y={152 + li * 22} fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
                {l}
              </text>
            ))}
            {idx < steps.length - 1 && (
              <line x1={s.x + s.w} y1="166" x2={steps[idx + 1].x - 5} y2="166" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />
            )}
          </g>
        ))}

        {/* Bottom 3-column summary: Extraction Prompt Constraints */}
        <rect x="16" y="276" width="888" height="92" rx="14" fill="var(--color-bg-nested)" />
        <text x="32" y="299" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
          为什么这个后台 Agent 能做到“快、省钱、不重复”？三个提示词硬约束：
        </text>

        {[
          { x: 32, w: 274, k: '仅限增量范围', v: 'MUST 只提取自上次游标后的最新 N 条消息，绝不重扫老历史' },
          { x: 322, w: 274, k: '去重先读清单', v: '开局注入已有记忆 manifest，优先更新已有条目而非新建重复文件' },
          { x: 612, w: 274, k: '分两轮并行读写', v: '指令明确 Turn 1 并行读、Turn 2 并行写，通常 2 轮即可完成' },
        ].map((c) => (
          <g key={c.k}>
            <rect x={c.x} y="310" width={c.w} height="46" rx="9" fill="var(--color-bg-surface)" />
            <text x={c.x + 10} y="328" fill={cc} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
              {c.k}
            </text>
            <text x={c.x + 10} y="346" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
              {c.v}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 920 412"
      className="h-auto w-full select-none"
      role="img"
      aria-label="语义召回与防过时误导流水线：互斥开关、单次遍历扫描、调用前预过滤、Sonnet 语义选 Top 5、预算上限、距今天数警告与 isPartialView 保护"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Top Row: Two Mutually Exclusive Modes */}
      <rect x="16" y="10" width="888" height="72" rx="14" fill="var(--color-bg-nested)" />
      <text x="30" y="30" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        入口分叉：两条互斥的召回模式（避免既塞全量目录又每轮重复召回）
      </text>

      <rect x="30" y="40" width="414" height="32" rx="9" fill="var(--color-bg-surface)" />
      <text x="42" y="60" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        <tspan fill={warn} fontWeight="800">模式 A（关预取）：</tspan>启动直接把 MEMORY.md（≤200行/25KB）进用户上下文
      </text>

      <rect x="460" y="40" width="430" height="32" rx="9" fill={ccSoft} stroke={cc} strokeWidth="1" />
      <text x="472" y="60" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
        <tspan fill={cc} fontWeight="800">模式 B（开预取·本地默认）：</tspan>跳过全量索引，每轮开头异步并发挑 Top 5
      </text>

      {/* Middle 4-Step Async Recall Pipeline */}
      <rect x="16" y="94" width="888" height="170" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="116" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        异步语义预取四步流水线（pendingMemoryPrefetch 与主模型流式生成并行，用户零额外等待）
      </text>

      {[
        {
          x: 30,
          w: 196,
          step: '① 单次遍历扫描',
          title: 'read-then-sort',
          l1: '并行读全部 .md 前 30 行',
          l2: '同时取 mtime 按新→旧排序',
          l3: '留最新 200 篇，syscall 减半',
          hi: false,
        },
        {
          x: 248,
          w: 198,
          step: '② 调用前预过滤',
          title: '保住 5 个召回槽位',
          l1: '先剔除 alreadySurfaced',
          l2: '防 Sonnet 重复选已展示记忆',
          l3: '省流模式/单词输入直接跳过',
          hi: false,
        },
        {
          x: 468,
          w: 204,
          step: '③ Sonnet 语义筛选',
          title: 'sideQuery 选 ≤ 5 篇',
          l1: '看 [type] 文件(时间): description',
          l2: '结合 recentTools 精准去噪：',
          l3: '排除用法文档，保留踩坑警告',
          hi: true,
        },
        {
          x: 694,
          w: 196,
          step: '④ 预算与报文注入',
          title: 'isMeta 用户消息注入',
          l1: '单篇 4 KB（单轮 ≤ 20 KB）',
          l2: '整场 60 KB，压缩后自动重置',
          l3: '包入 <system-reminder>',
          hi: false,
          done: true,
        },
      ].map((s, idx, arr) => (
        <g key={s.step}>
          <rect
            x={s.x}
            y="128"
            width={s.w}
            height="122"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 11} y="148" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.step}
          </text>
          <text x={s.x + 11} y="167" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 11} y="189" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            {s.l1}
          </text>
          <text x={s.x + 11} y="208" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            {s.l2}
          </text>
          <text x={s.x + 11} y="227" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
            {s.l3}
          </text>
          {idx < arr.length - 1 && (
            <line x1={s.x + s.w} y1="189" x2={arr[idx + 1].x - 5} y2="189" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* Bottom Row: Three Anti-Drift & Editing Defenses */}
      <rect x="16" y="276" width="888" height="124" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="298" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        召回之后的三道安全与准确性护栏（防过时误导、遵守用户“忽略”指令、防部分视图改坏文件）
      </text>

      <rect x="30" y="310" width="276" height="78" rx="11" fill={warnSoft} />
      <text x="42" y="329" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        护栏 1 · 直接标注距今天数（非时间戳）
      </text>
      <text x="42" y="348" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        今昨两天不加提示；超 1 天直写 “47 days ago”
      </text>
      <text x="42" y="366" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        模型不擅长算日期差，天数立刻触发警觉
      </text>

      <rect x="322" y="310" width="276" height="78" rx="11" fill={accentSoft} />
      <text x="334" y="329" fill={accent} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        护栏 2 · 核验而非盲信（0/2 → 3/3）
      </text>
      <text x="334" y="348" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        记忆提到文件/函数先用 Glob/Grep 核实
      </text>
      <text x="334" y="366" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        用户说“忽略记忆”时视为不存在，不反驳
      </text>

      <rect x="614" y="310" width="276" height="78" rx="11" fill={dangerSoft} />
      <text x="626" y="329" fill={danger} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        护栏 3 · isPartialView 防编辑错位
      </text>
      <text x="626" y="348" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        自动注入剥了注释/截断，≠ 磁盘原文
      </text>
      <text x="626" y="366" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        要求 Edit/Write 前先调用 Read，防匹配失败
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.4 Retrieval Routing & DeepSeek Harness SQLite FTS5 (920 × 404)
   ========================================================================== */
export function RetrievalSessionQuerySvg({ scene }: { scene: RetrievalScene }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrDSH = `p05-q-dsh-${uid}`;

  if (scene === 'fts5') {
    const tools = [
      { name: 'session_search', mode: '独占', modeTone: warn, modeBg: warnSoft, desc: '按词项搜其他历史会话（自动排除当前会话防自引用）' },
      { name: 'session_event_search', mode: '独占', modeTone: warn, modeBg: warnSoft, desc: '钻进单会话搜具体命中事件（搜当前会话截停在当前步之前）' },
      { name: 'session_trace', mode: '并发', modeTone: ok, modeBg: okSoft, desc: '查会话父子调用树（祖先链 + 派生的子 Agent 后代树）' },
      { name: 'session_event_trace', mode: '并发', modeTone: ok, modeBg: okSoft, desc: '查事件替换与源引用链（追踪 Surface 压缩/摘要前原事件）' },
      { name: 'session_event_read', mode: '并发', modeTone: ok, modeBg: okSoft, desc: '精准读取一条未删节完整原始事件 JSON（可选相邻摘要）' },
    ];

    const guards = [
      {
        title: '护栏 1 · 工作区隔离与防越权探测',
        tone: danger,
        bg: dangerSoft,
        l1: '身份只认 exec.agent，跨会话要求 cwd 严格相等',
        l2: '乱猜 sessionId 返回同“不存在”；调用树越界节点抹去真实 ID',
      },
      {
        title: '护栏 2 · 无游标、不交 limit 给模型',
        tone: warn,
        bg: warnSoft,
        l1: '刻意隐藏 cursor / offset / limit（默认 100 条 / 超时 30 秒）',
        l2: '防模型传 limit: 500 爆窗或拿过期游标死循环翻页',
      },
      {
        title: '护栏 3 · 复用通用大结果存盘',
        tone: dsh,
        bg: dshSoft,
        l1: '读出超大老事件时不写私有截断格式',
        l2: '直接交给通用 spill-policy 存盘预览，与第 8.6 节保持一致',
      },
      {
        title: '护栏 4 · 错误码净化与按需列表包',
        tone: ok,
        bg: okSoft,
        l1: 'SQLite 诊断仅写内部日志，对外统一固定错误码防泄露路径',
        l2: '需分页浏览会话元数据时，按需搭配 list_workspace / list_session',
      },
    ];

    return (
      <svg
        viewBox="0 0 920 412"
        className="h-auto w-full select-none"
        role="img"
        aria-label="DeepSeek Harness 跨会话原始日志检索架构：不可变原始日志派生 SQLite FTS5 索引、五只读工具分工与四道安全护栏"
      >
        <defs>
          <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
          </marker>
        </defs>

        {/* Top Source-to-Index Strip */}
        <rect x="16" y="10" width="888" height="68" rx="14" fill="var(--color-bg-nested)" />
        <rect x="30" y="22" width="236" height="44" rx="10" fill="var(--color-bg-surface)" />
        <text x="42" y="40" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
          只追加原始 Session Log
        </text>
        <text x="42" y="57" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
          压缩十次也不删改，报错栈逐字留存
        </text>

        <line x1="266" y1="44" x2="306" y2="44" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

        <rect x="312" y="22" width="268" height="44" rx="10" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
        <text x="324" y="40" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
          独立派生库：SQLite FTS5 全文索引
        </text>
        <text x="324" y="57" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
          session-query（接口层）↔ session-query-sqlite
        </text>

        <line x1="580" y1="44" x2="620" y2="44" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

        <rect x="626" y="22" width="264" height="44" rx="10" fill="var(--color-bg-surface)" />
        <text x="638" y="40" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={MONO}>
          dsh-tool-session-query
        </text>
        <text x="638" y="57" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
          默认组合不挂载，按需启用省每轮工具定义开销
        </text>

        {/* Left: 5 Read-only Tools */}
        <rect x="16" y="90" width="436" height="310" rx="16" fill="var(--color-bg-nested)" />
        <text x="30" y="114" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          面向模型的 5 个只读工具（2 独占游标搜索 + 3 并发追踪读取）
        </text>

        {tools.map((t, idx) => {
          const y = 126 + idx * 53;
          return (
            <g key={t.name}>
              <rect x="30" y={y} width="408" height="45" rx="10" fill="var(--color-bg-surface)" />
              <text x="42" y={y + 18} fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
                {t.name}
              </text>
              <rect x="386" y={y + 7} width="42" height="17" rx="8" fill={t.modeBg} />
              <text x="407" y={y + 18.5} textAnchor="middle" fill={t.modeTone} fontSize="8.2" fontWeight="800" fontFamily={FONT}>
                {t.mode}
              </text>
              <text x="42" y={y + 36} fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
                {t.desc}
              </text>
            </g>
          );
        })}

        {/* Right: 4 Hard Safety Guardrails */}
        <rect x="468" y="90" width="436" height="310" rx="16" fill="var(--color-bg-nested)" />
        <text x="482" y="114" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          防大模型越权、爆窗与路径泄露的 4 道安全护栏
        </text>

        {guards.map((g, idx) => {
          const y = 126 + idx * 67;
          return (
            <g key={g.title}>
              <rect x="482" y={y} width="408" height="58" rx="10" fill={g.bg} />
              <text x="494" y={y + 18} fill={g.tone} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
                {g.title}
              </text>
              <text x="494" y={y + 35} fill="var(--color-text-primary)" fontSize="8.5" fontFamily={FONT}>
                {g.l1}
              </text>
              <text x="494" y={y + 50} fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
                {g.l2}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  const routes = [
    {
      x: 24,
      w: 206,
      freq: '变动极快（分钟级）',
      name: '资料 1 · 当前代码库',
      method: 'Glob / Grep / Read 实时查',
      l1: '代码随时重构，离线向量索引',
      l2: '还没同步完就已经过期',
      cost: '零索引延迟 · 100% 准确',
      color: ok,
      soft: okSoft,
    },
    {
      x: 246,
      w: 206,
      freq: '中低频更新（天/周级）',
      name: '资料 2 · 长期偏好笔记',
      method: '目录索引 或 异步预取 Top 5',
      l1: '体积小但重语义关联，须附',
      l2: '陈旧天数提醒先核验代码',
      cost: '单篇 4 KB · 整场 60 KB',
      color: cc,
      soft: ccSoft,
    },
    {
      x: 468,
      w: 206,
      freq: '只追加、永不修改',
      name: '资料 3 · 过往聊天日志',
      method: 'SQLite FTS5 本地全文检索',
      l1: '多为精确定位报错堆栈、命令',
      l2: '参数与当时拍板的决策原文',
      cost: '零外部依赖 · 毫秒找回原文',
      color: dsh,
      soft: dshSoft,
    },
    {
      x: 690,
      w: 206,
      freq: '变动很慢（月/季级）',
      name: '资料 4 · 海量静态文档',
      method: '业务侧外接 RAG / MCP',
      l1: 'PDF / 制度手册需版面解析、',
      l2: '父子分块与混合检索重排',
      cost: '详见第 11 章 RAG 流水线 →',
      color: accent,
      soft: accentSoft,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="四类资料按变动频率选型图：当前代码库实时查询、长期偏好笔记语义预取、历史日志 SQLite FTS5 全文检索、海量静态文档外接 RAG"
    >
      {/* Top Frequency Spectrum Bar */}
      <rect x="16" y="12" width="888" height="46" rx="12" fill="var(--color-bg-nested)" />
      <text x="34" y="39" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        ← 变动越快：越靠工具实时查询（不做离线切片）
      </text>
      <text x="460" y="39" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        按资料变动频率选型
      </text>
      <text x="886" y="39" textAnchor="end" fill={accent} fontSize="10" fontWeight="800" fontFamily={FONT}>
        变动越慢：越值得离线建索引与重排 →
      </text>

      {/* Four Route Cards */}
      <rect x="16" y="70" width="888" height="274" rx="16" fill="var(--color-bg-nested)" />
      {routes.map((r) => (
        <g key={r.name}>
          <rect x={r.x} y="86" width={r.w} height="242" rx="13" fill="var(--color-bg-surface)" />
          <rect x={r.x + 12} y="98" width={r.w - 24} height="20" rx="9" fill={r.soft} />
          <text x={r.x + r.w / 2} y="111.5" textAnchor="middle" fill={r.color} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
            {r.freq}
          </text>

          <text x={r.x + 12} y="140" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {r.name}
          </text>

          <rect x={r.x + 12} y="152" width={r.w - 24} height="34" rx="8" fill={r.soft} />
          <text x={r.x + r.w / 2} y="173" textAnchor="middle" fill={r.color} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
            {r.method}
          </text>

          <text x={r.x + 12} y="208" fill="var(--color-text-muted)" fontSize="8.4" fontWeight="700" fontFamily={FONT}>
            为什么选这条路
          </text>
          <text x={r.x + 12} y="226" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {r.l1}
          </text>
          <text x={r.x + 12} y="244" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {r.l2}
          </text>

          <rect x={r.x + 12} y="280" width={r.w - 24} height="34" rx="8" fill="var(--color-bg-nested)" />
          <text x={r.x + r.w / 2} y="301" textAnchor="middle" fill={r.color} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            {r.cost}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   10.5 Skill Authoring Pipeline & Progressive Discovery (920 × 412)
   ========================================================================== */
export function SkillPipelineDiscoverySvg({ scene }: { scene: SkillDiscoveryScene }) {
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

  const arrCC = `p05-sp-cc-${uid}`;
  const arrDSH = `p05-sp-dsh-${uid}`;
  const arrOk = `p05-sp-ok-${uid}`;

  if (scene === 'budget') {
    const ccStages = [
      { x: 30, w: 196, k: '1. 五来源排序去重', t: 'bundled 优先级最高', l1: '内置 → 文件 → 工作流 → 插件 → MCP', l2: 'realpath() 解符号链接去重' },
      { x: 250, w: 204, k: '2. 按路径按需激活', t: 'paths 技能按需进入目录', l1: '如 src/components/** 规则', l2: '读/改到匹配文件才激活' },
      { x: 478, w: 204, k: '3. 三阶段 1% 预算', t: '默认 8K 字 · 单条 1,536 字', l1: '① 全量 ② 保全内置、余项均分', l2: '③ 不足 20 字降级仅显示名称', hi: true },
      { x: 706, w: 184, k: '4. 按 Agent 增量发', t: 'sentSkillNames 去重', l1: '包装为 <system-reminder>', l2: '仅补发本会话新增技能' },
    ];

    const dshStages = [
      { x: 30, w: 196, k: '1. 精简目录消息', t: '<available_skills>', l1: '单条说明默认截断 500 字', l2: '作为持久用户消息进入上下文' },
      { x: 250, w: 204, k: '2. 清单哈希保缓存', t: 'digest 未变绝不重发', l1: '每步 pre-step 比对列表哈希', l2: '变更仅末尾追加不改旧史', hi: true },
      { x: 478, w: 204, k: '3. 清空后声明失效', t: '删光技能防模型幻觉', l1: '追加空目录声明旧名已失效', l2: '末尾附防重复加载指令' },
      { x: 706, w: 184, k: '4. 高危限人触发', t: '禁模型调用仅人敲 /', l1: '高危项彻底移出模型目录', l2: '远端项目技能自动切目标机' },
    ];

    return (
      <svg
        viewBox="0 0 920 396"
        className="h-auto w-full select-none"
        role="img"
        aria-label="技能按需发现与缓存保护对照图：Claude Code 五来源优先级与三阶段 1% 预算算法对比 DeepSeek Harness 清单哈希保缓存与高危限人触发"
      >
        <defs>
          <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
          </marker>
          <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
          </marker>
        </defs>

        <rect x="16" y="10" width="888" height="36" rx="12" fill={okSoft} />
        <text x="460" y="32" textAnchor="middle" fill={ok} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
          发现与执行彻底分离：启动只读 Frontmatter 元数据，完整 Markdown 正文推迟到真正调用那一刻才读取
        </text>

        {/* Claude Code Track */}
        <rect x="16" y="58" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
        <rect x="30" y="69" width="98" height="22" rx="11" fill={ccSoft} />
        <text x="79" y="83.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          Claude Code
        </text>
        <text x="140" y="84" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
          三阶段 1% 预算控制目录总长度 + 按访问路径激活技能 + 增量防重复
        </text>

        {ccStages.map((s, idx) => (
          <g key={s.k}>
            <rect x={s.x} y="102" width={s.w} height="98" rx="12" fill={s.hi ? ccSoft : 'var(--color-bg-surface)'} stroke={s.hi ? cc : 'none'} strokeWidth="1.2" />
            <text x={s.x + 11} y="121" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
              {s.k}
            </text>
            <text x={s.x + 11} y="141" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
              {s.t}
            </text>
            <text x={s.x + 11} y="162" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
              {s.l1}
            </text>
            <text x={s.x + 11} y="180" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
              {s.l2}
            </text>
            {idx < ccStages.length - 1 && (
              <line x1={s.x + s.w} y1="151" x2={ccStages[idx + 1].x - 5} y2="151" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />
            )}
          </g>
        ))}

        {/* DSH Track */}
        <rect x="16" y="226" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
        <rect x="30" y="237" width="130" height="22" rx="11" fill={dshSoft} />
        <text x="95" y="251.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          DeepSeek Harness
        </text>
        <text x="172" y="252" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
          靠 digest 差异比对守住前缀缓存 + 高危技能仅人触发 + 远端项目目录自动切换
        </text>

        {dshStages.map((s, idx) => (
          <g key={s.k}>
            <rect x={s.x} y="270" width={s.w} height="98" rx="12" fill={s.hi ? dshSoft : 'var(--color-bg-surface)'} stroke={s.hi ? dsh : 'none'} strokeWidth="1.2" />
            <text x={s.x + 11} y="289" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
              {s.k}
            </text>
            <text x={s.x + 11} y="309" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
              {s.t}
            </text>
            <text x={s.x + 11} y="330" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
              {s.l1}
            </text>
            <text x={s.x + 11} y="348" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
              {s.l2}
            </text>
            {idx < dshStages.length - 1 && (
              <line x1={s.x + s.w} y1="319" x2={dshStages[idx + 1].x - 5} y2="319" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />
            )}
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 920 398"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能双入口汇合与执行前四步预处理管道：用户输入与模型调用汇合后依次经过基础目录前缀、参数替换、环境变量替换与本地内联 Shell 执行"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Dual Entry on Top */}
      <rect x="16" y="12" width="888" height="82" rx="14" fill="var(--color-bg-nested)" />
      <text x="30" y="33" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        两条触发入口，汇合到同一份提示词渲染与执行逻辑（消除手敲与模型调行为分叉）
      </text>

      <rect x="30" y="44" width="388" height="38" rx="10" fill={okSoft} />
      <text x="44" y="67" fill="var(--color-text-primary)" fontSize="9.3" fontFamily={FONT}>
        <tspan fill={ok} fontWeight="800">入口 A · 人工触发：</tspan>在消息任意位置输入 /review 安全性
      </text>

      <rect x="498" y="44" width="392" height="38" rx="10" fill={ccSoft} />
      <text x="512" y="67" fill="var(--color-text-primary)" fontSize="9.3" fontFamily={FONT}>
        <tspan fill={cc} fontWeight="800">入口 B · 模型触发：</tspan>按 when_to_use 判断并调 SkillTool / skill
      </text>

      <line x1="224" y1="82" x2="430" y2="112" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />
      <line x1="694" y1="82" x2="490" y2="112" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

      {/* 4-Step Preprocessing Pipeline */}
      <rect x="16" y="114" width="888" height="174" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="137" fill={ok} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        执行前 4 步提示词预处理管道（原始 SKILL.md 绝不原样直接发送给大模型）
      </text>

      {[
        {
          x: 30,
          w: 194,
          step: 'Step 1 · 目录定位',
          title: '插入基础目录前缀',
          l1: 'Base directory for this skill:',
          l2: '让正文可引用同目录 templates/',
          l3: '自包含目录替代零散单文件',
        },
        {
          x: 248,
          w: 202,
          step: 'Step 2 · 参数绑定',
          title: '替换用户传入参数',
          l1: '$ARGUMENTS（全量参数）',
          l2: '$file（无花括号命名参数）',
          l3: '$0 / 无占位符则自动追加末尾',
        },
        {
          x: 474,
          w: 202,
          step: 'Step 3 · 环境变量',
          title: '替换运行时内置变量',
          l1: '${CLAUDE_SKILL_DIR}（统一 /）',
          l2: '${CLAUDE_SESSION_ID}',
          l3: '花括号语法专用于内置环境变量',
        },
        {
          x: 700,
          w: 190,
          step: 'Step 4 · 动态命令',
          title: '并行执行 !`shell` 块',
          l1: '如 !`git branch --show-current`',
          l2: 'Promise.all 并行 + 逐条过权限',
          l3: '把实时输出直接嵌回提示词',
          hi: true,
        },
      ].map((s, idx, arr) => (
        <g key={s.step}>
          <rect x={s.x} y="150" width={s.w} height="122" rx="12" fill={s.hi ? okSoft : 'var(--color-bg-surface)'} stroke={s.hi ? ok : 'none'} strokeWidth="1.2" />
          <text x={s.x + 11} y="170" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.step}
          </text>
          <text x={s.x + 11} y="189" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 11} y="211" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={MONO}>
            {s.l1}
          </text>
          <text x={s.x + 11} y="230" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            {s.l2}
          </text>
          <text x={s.x + 11} y="249" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
            {s.l3}
          </text>
          {idx < arr.length - 1 && (
            <line x1={s.x + s.w} y1="211" x2={arr[idx + 1].x - 5} y2="211" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />
          )}
        </g>
      ))}

      {/* Security Gate for MCP Skills */}
      <rect x="16" y="300" width="888" height="86" rx="14" fill={dangerSoft} />
      <text x="32" y="324" fill={danger} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        安全关键路径显式拦截：来自外部 MCP 的技能（loadedFrom === &apos;mcp&apos;）必须跳过 Step 3 路径暴露与 Step 4 内联 Shell
      </text>
      <rect x="32" y="336" width="414" height="36" rx="9" fill="var(--color-bg-surface)" />
      <text x="44" y="358" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        <tspan fill={danger} fontWeight="800">禁跑内联 Shell：</tspan>远程提示词夹带 !`rm -rf /` 绝不会被本地执行
      </text>
      <rect x="462" y="336" width="426" height="36" rx="9" fill="var(--color-bg-surface)" />
      <text x="474" y="358" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        <tspan fill={warn} fontWeight="800">禁替本地目录变量：</tspan>不把宿主机 ${'{CLAUDE_SKILL_DIR}'} 暴露给远端
      </text>
    </svg>
  );
}

/* ==========================================================================
   10.6 Execution, Safety Trust Model & Long-Session Stability (920 × 412)
   ========================================================================== */
export function SkillExecStabilitySvg({ scene }: { scene: StabilityScene }) {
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

  const arrCC = `p05-st-cc-${uid}`;
  const arrDSH = `p05-st-dsh-${uid}`;

  if (scene === 'long-session') {
    return (
      <svg
        viewBox="0 0 920 398"
        className="h-auto w-full select-none"
        role="img"
        aria-label="长会话与多会话稳定机制对照图：左侧 Claude Code 压缩后按 5K/25K 预算重新注入已用技能；右侧 DeepSeek Harness 角色预设版本引用计数平滑热更新"
      >
        <defs>
          <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
          </marker>
          <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
          </marker>
        </defs>

        {/* LEFT: Claude Code Post-Compact Skill Restoration */}
        <rect x="16" y="12" width="436" height="374" rx="16" fill="var(--color-bg-nested)" />
        <rect x="30" y="24" width="98" height="22" rx="11" fill={ccSoft} />
        <text x="79" y="38.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          Claude Code
        </text>
        <text x="138" y="39" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
          长会话压缩失忆 → 按预算重新注入
        </text>

        <rect x="30" y="58" width="408" height="58" rx="11" fill="var(--color-bg-surface)" />
        <text x="42" y="78" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
          ① 每次调用技能实时登记（按 agentId 隔离）
        </text>
        <text x="42" y="99" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
          addInvokedSkill(name, path, content, agentId)
        </text>

        <line x1="234" y1="116" x2="234" y2="136" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

        <rect x="30" y="140" width="408" height="54" rx="11" fill={dangerSoft} />
        <text x="42" y="160" fill={danger} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
          ② 第 45 轮触发全量压缩（承接第 7.5 / 7.6 节）
        </text>
        <text x="42" y="180" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
          早期技能细则被压缩摘要淹没，不补救则第 50 轮行为偏离规范
        </text>

        <line x1="234" y1="194" x2="234" y2="214" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

        <rect x="30" y="218" width="408" height="154" rx="12" fill={okSoft} />
        <text x="44" y="240" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
          ③ 压缩收尾：createSkillAttachmentIfNeeded() 重新注入
        </text>
        <text x="44" y="264" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
          • 按 invokedAt 倒序优先恢复最近用过的技能
        </text>
        <text x="44" y="286" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
          • 单条上限 5,000 Token（留头部设定、截尾部细节）
        </text>
        <text x="44" y="308" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
          • 全部已激活技能总预算封顶 25,000 Token，超限丢弃最久未用项
        </text>
        <text x="44" y="330" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
          • 父子 Agent 互不串台；Fork 子 Agent 结束即 clearInvokedSkills
        </text>
        <text x="44" y="354" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
          结果：长会话后半程仍严格按技能规范行事
        </text>

        {/* RIGHT: DeepSeek Harness Preset Reference Counting */}
        <rect x="468" y="12" width="436" height="374" rx="16" fill="var(--color-bg-nested)" />
        <rect x="482" y="24" width="128" height="22" rx="11" fill={dshSoft} />
        <text x="546" y="38.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
          DeepSeek Harness
        </text>
        <text x="620" y="39" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
          后台热更新预设 → 引用计数平滑过渡
        </text>

        <rect x="482" y="58" width="408" height="72" rx="11" fill="var(--color-bg-surface)" />
        <text x="494" y="78" fill={dsh} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
          声明式角色预设（agent-preset：人设 + 工具集 + 技能集打包）
        </text>
        <text x="494" y="98" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
          内置 standard / ptc / minimal / cordis，子 Agent 也可按 ID 选用
        </text>
        <text x="494" y="117" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
          重复 ID 启动即报错；每次挂载生成独立版本实例并计活跃使用者数
        </text>

        <line x1="686" y1="130" x2="686" y2="158" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
        <text x="696" y="148" fill={dsh} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
          后台热修改/卸载预设（v1 标退役，v2 上线）
        </text>

        <rect x="482" y="164" width="198" height="114" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
        <text x="494" y="185" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
          运行中的老会话（v1）
        </text>
        <text x="494" y="206" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
          refCount &gt; 0 绝不销毁
        </text>
        <text x="494" y="227" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
          老会话继续使用 v1 直到退出
        </text>
        <text x="494" y="246" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
          避免中途行为割裂与缓存失效
        </text>
        <text x="494" y="265" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
          归零后自动回收旧插件作用域
        </text>

        <rect x="692" y="164" width="198" height="114" rx="12" fill={okSoft} />
        <text x="704" y="185" fill={ok} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
          新创建的会话（v2）
        </text>
        <text x="704" y="206" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
          自动绑定最新版本
        </text>
        <text x="704" y="227" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
          立刻启用新版提示词与技能
        </text>
        <text x="704" y="246" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
          空白会话切换亦可挂入 v2
        </text>
        <text x="704" y="265" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
          新老会话并行互不干扰
        </text>

        <rect x="482" y="292" width="408" height="80" rx="11" fill={warnSoft} />
        <text x="494" y="313" fill={warn} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
          进程重启恢复策略：只记 ID，预设已删则拒绝恢复（Fail-Closed）
        </text>
        <text x="494" y="334" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
          • 日志仅记 agent-preset/selected（预设 ID），重启按磁盘最新配置挂载
        </text>
        <text x="494" y="354" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
          • 若原预设已被删除则直接拒绝恢复，绝不静默切到其他预设导致权限漂移
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 920 404"
      className="h-auto w-full select-none"
      role="img"
      aria-label="技能执行模型与安全信任防线：左侧对比 Inline 内联与 Fork 隔离及 allowed-tools 常见误区；右侧展示五级信任链、白名单默认拒绝、Hook 叠加与防符号链接提取"
    >
      {/* LEFT: Inline vs Fork + Permission Pitfall */}
      <rect x="16" y="12" width="436" height="380" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="36" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        执行模式二选一：Inline 内联执行 vs Fork 隔离子 Agent
      </text>

      <rect x="30" y="50" width="198" height="178" rx="12" fill="var(--color-bg-surface)" />
      <rect x="42" y="62" width="112" height="20" rx="9" fill={ccSoft} />
      <text x="98" y="75.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        Inline（默认内联）
      </text>
      <text x="42" y="102" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        共享主对话 + 动态调整参数
      </text>
      <text x="42" y="124" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 可引用上文全部讨论细节
      </text>
      <text x="42" y="143" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 经 contextModifier 临时：
      </text>
      <text x="42" y="161" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        └ 追加工具预批准规则
      </text>
      <text x="42" y="178" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        └ 覆盖 model / effort 档位
      </text>
      <text x="42" y="202" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        代价：中间工具输出占主窗口
      </text>

      <rect x="240" y="50" width="198" height="178" rx="12" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <rect x="252" y="62" width="118" height="20" rx="9" fill="var(--color-bg-surface)" />
      <text x="311" y="75.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        context: fork
      </text>
      <text x="252" y="102" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        独立子 Agent 隔绝噪声
      </text>
      <text x="252" y="124" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 独立历史，不带回探索噪声
      </text>
      <text x="252" y="143" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 只把最终结论文本交回主对话
      </text>
      <text x="252" y="161" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 可指定轻量模型（如 Sonnet）
      </text>
      <text x="252" y="178" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 结束即清临时技能调用记录
      </text>
      <text x="252" y="202" fill={ok} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        适合：代码审查、大范围扫描
      </text>

      {/* Critical Misconception Callout */}
      <rect x="30" y="242" width="408" height="136" rx="12" fill={dangerSoft} />
      <text x="44" y="264" fill={danger} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        生产高频误区：allowed-tools ≠ 只读安全边界！
      </text>
      <text x="44" y="287" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
        1. allowed-tools 仅用于预批准、减少确认弹窗，并不会移除其他工具
      </text>
      <text x="44" y="309" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
        2. 审查技能若保留 Bash，即使没有 Edit/Write 仍可用 Shell 改写文件
      </text>
      <text x="44" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        3. 真要锁死只读，必须叠加第 9 章的权限规则、OS 沙箱与子 Agent 工具池
      </text>
      <text x="44" y="355" fill={danger} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        （Fork 是上下文与失败隔离边界，不是靠一句提示词就能成立的保密沙箱）
      </text>

      {/* RIGHT: 5-Level Trust & Forward-Compatible Safety */}
      <rect x="468" y="12" width="436" height="380" rx="16" fill="var(--color-bg-nested)" />
      <text x="482" y="36" fill={ok} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        技能安全四重防线：信任分级、白名单属性、Hook 叠加与安全提取
      </text>

      {/* 5 Trust Levels */}
      <rect x="482" y="50" width="408" height="86" rx="12" fill="var(--color-bg-surface)" />
      <text x="494" y="70" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        防线 1 · 五级来源信任链（越靠右限制越严）
      </text>
      {[
        { x: 494, w: 72, name: 'managed', sub: '企业最高', bg: okSoft, c: ok },
        { x: 572, w: 72, name: 'bundled', sub: '官方内置', bg: okSoft, c: ok },
        { x: 650, w: 80, name: 'user/proj', sub: '白名单放行', bg: ccSoft, c: cc },
        { x: 736, w: 68, name: 'plugin', sub: '需显式启', bg: warnSoft, c: warn },
        { x: 810, w: 68, name: 'MCP', sub: '禁 Shell', bg: dangerSoft, c: danger },
      ].map((lv) => (
        <g key={lv.name}>
          <rect x={lv.x} y="82" width={lv.w} height="42" rx="8" fill={lv.bg} />
          <text x={lv.x + lv.w / 2} y="100" textAnchor="middle" fill={lv.c} fontSize="8.6" fontWeight="800" fontFamily={MONO}>
            {lv.name}
          </text>
          <text x={lv.x + lv.w / 2} y="116" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>
            {lv.sub}
          </text>
        </g>
      ))}

      {/* SAFE_SKILL_PROPERTIES Whitelist */}
      <rect x="482" y="148" width="408" height="72" rx="11" fill={okSoft} />
      <text x="494" y="168" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        防线 2 · SAFE_SKILL_PROPERTIES 白名单（默认拒绝未知属性）
      </text>
      <text x="494" y="188" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        仅含安全白名单属性的技能自动放行；未来新增敏感属性默认需人确认
      </text>
      <text x="494" y="207" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        白名单漏配 = 多问一次人；黑名单漏配 = 直接变安全漏洞
      </text>

      {/* Skill Hooks Stacking */}
      <rect x="482" y="232" width="408" height="66" rx="11" fill="var(--color-bg-surface)" />
      <text x="494" y="252" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        防线 3 · 技能级 Hook 懒注册且不可绕过全局 Hook
      </text>
      <text x="494" y="272" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        调用时才注册并经 Zod 容错校验；与 settings.json 全局 Hook 叠加，全局先执行
      </text>
      <text x="494" y="289" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        企业安全合规检查绝不会被单个技能覆写绕开
      </text>

      {/* Safe Resource Extraction */}
      <rect x="482" y="310" width="408" height="68" rx="11" fill={warnSoft} />
      <text x="494" y="330" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        防线 4 · 内置资源防符号链接攻击安全提取
      </text>
      <text x="494" y="349" fill="var(--color-text-primary)" fontSize="8.7" fontFamily={FONT}>
        O_NOFOLLOW | O_EXCL 写临时目录 &lt;temp&gt;/bundled-skills/&#123;ver&#125;/&#123;nonce&#125;/
      </text>
      <text x="494" y="367" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        拒绝 .. 路径遍历、0o700/0o600 仅属主权限、memoize 防并发竞争写入
      </text>
    </svg>
  );
}
