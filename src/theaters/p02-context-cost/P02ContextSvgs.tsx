import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   7.1 Context Assembly & Three-Tier Request Structure (920 × 456)
   ========================================================================== */
export function ContextAssemblySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrMain = `p02-ca-m-${uid}`;

  const tiers = [
    {
      x: 30,
      w: 272,
      badge: '第 1 层 · 跨会话不变（最前）',
      title: '工具定义 + 核心系统提示词',
      line1: '• tools[] 固定顺序排列，避免加载顺序抖动',
      line2: '• 核心身份、安全边界与通用工具使用规范',
      line3: '• 严禁拼入当前时间、目录路径或实时状态',
      fill: okSoft,
      color: ok,
    },
    {
      x: 324,
      w: 272,
      badge: '第 2 层 · 会话启动初始化一次',
      title: '环境快照 + 项目级指令文件',
      line1: '• Git 状态首轮并行采集，超 2,000 字截断',
      line2: '• 显式声明“仅启动时快照，不会实时更新”',
      line3: '• CLAUDE.md / AGENTS.md 与日期放首条消息',
      fill: accentSoft,
      color: accent,
    },
    {
      x: 618,
      w: 272,
      badge: '第 3 层 · 按轮向末尾追加',
      title: '对话历史 + <system-reminder>',
      line1: '• 用户提问、模型回复与配对的 tool_result',
      line2: '• 按需召回的记忆、技能目录与环境变更提醒',
      line3: '• 用 XML 标签隔离系统元数据与用户真实发言',
      fill: 'var(--color-bg-surface)',
      color: 'var(--color-text-primary)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="上下文构建与三层请求结构图：上方展示常见错误拼法与按变化频率分层的三层请求体结构，下方对比 Claude Code 与 DeepSeek Harness 的具体请求字段组织方式"
    >
      <defs>
        <marker id={arrMain} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
      </defs>

      {/* Top Anti-pattern Warning Strip */}
      <rect x="16" y="10" width="888" height="52" rx="14" fill={dangerSoft} />
      <rect x="30" y="24" width="88" height="24" rx="12" fill={danger} />
      <text x="74" y="39.5" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        常见反模式
      </text>
      <text x="132" y="32" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        {'system = `你是编码助手。当前时间: ${now} | 目录: ${cwd} | Git: ${liveGitStatus} | ${allSkills}`'}
      </text>
      <text x="132" y="50" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        后果：开头时间戳每轮变化导致整段前缀缓存失效；实时 Git 未截断易撑爆窗口；系统补充信息混进对话易被模型误当成用户指令
      </text>

      {/* Middle Panel: Three-Tier Assembly by Mutation Frequency */}
      <rect x="16" y="74" width="888" height="174" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="86" width="126" height="22" rx="11" fill={okSoft} />
      <text x="93" y="100.5" textAnchor="middle" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        生产标准分层原则
      </text>
      <text x="168" y="101" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        按“变化频率从低到高”从左往右排布：越稳定的内容越靠前，运行期新增内容只往末尾追加
      </text>

      {tiers.map((t, i) => (
        <g key={t.badge}>
          <rect x={t.x} y="118" width={t.w} height="116" rx="12" fill={t.fill} />
          <text x={t.x + 12} y="138" fill={t.color} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {t.badge}
          </text>
          <text x={t.x + 12} y="158" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {t.title}
          </text>
          <text x={t.x + 12} y="180" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {t.line1}
          </text>
          <text x={t.x + 12} y="198" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {t.line2}
          </text>
          <text x={t.x + 12} y="216" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {t.line3}
          </text>
          {i < tiers.length - 1 && (
            <line
              x1={t.x + t.w}
              y1="176"
              x2={tiers[i + 1].x - 5}
              y2="176"
              stroke={accent}
              strokeWidth="1.6"
              markerEnd={`url(#${arrMain})`}
            />
          )}
        </g>
      ))}

      {/* Bottom Comparison: Claude Code vs DeepSeek Harness Request Layout */}
      <rect x="16" y="260" width="436" height="186" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="272" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="286.5" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="287" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        三顶层字段 + 静态边界 + 首条元消息
      </text>

      <rect x="30" y="304" width="408" height="38" rx="9" fill={ccSoft} />
      <text x="42" y="320" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        tools[] + system（静态段 | DYNAMIC_BOUNDARY | 会话可变段）
      </text>
      <text x="42" y="334" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        不缓存段须调 DANGEROUS_uncachedSystemPromptSection 并写明原因
      </text>

      <rect x="30" y="348" width="408" height="40" rx="9" fill="var(--color-bg-surface)" />
      <text x="42" y="364" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        {'messages[0]: <system-reminder> CLAUDE.md + ISO 日期'}
      </text>
      <text x="42" y="379" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        目录树由远及近加载规则文件，不放进 system 以免降低跨项目缓存共享
      </text>

      <rect x="30" y="394" width="408" height="40" rx="9" fill="var(--color-bg-surface)" />
      <text x="42" y="410" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        {'messages[1..N]: 对话流 + 尾部 <system-reminder> 增量附件'}
      </text>
      <text x="42" y="425" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        预取记忆、技能列表与延迟工具目录仅在内容变化时按需追加到末尾
      </text>

      {/* Right Card: DeepSeek Harness */}
      <rect x="468" y="260" width="436" height="186" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="272" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="286.5" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="287" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        模块化分段注册 + 首条锁定 + 双通道注入
      </text>

      <rect x="482" y="304" width="408" height="38" rx="9" fill={dshSoft} />
      <text x="494" y="320" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        {'Node 0 (system/message): ctx.systemPrompt.section()'}
      </text>
      <text x="494" y="334" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        各插件按 order 排序合并写入节点 0 后锁定；模板禁止写 cwd 等动态变量
      </text>

      <rect x="482" y="348" width="408" height="40" rx="9" fill="var(--color-bg-surface)" />
      <text x="494" y="364" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        {'环境动态通道: ctx.systemPrompt.context() → user/message'}
      </text>
      <text x="494" y="379" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        工作区文档、时间、目录变化包进 system-reminder 追加在后，未变不重发
      </text>

      <rect x="482" y="394" width="408" height="40" rx="9" fill="var(--color-bg-surface)" />
      <text x="494" y="410" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        {'工具指引联动: tool.guidance 随工具启用/禁用同步增删'}
      </text>
      <text x="494" y="425" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        插件运行期变更不改节点 0，改为在对话末尾追加增量更新声明
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.2 Prompt Cache Mechanics & Cache Break Diagnostics (920 × 468)
   ========================================================================== */
export function PromptCacheLayoutSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p02-pc-cc-${uid}`;
  const arrDSH = `p02-pc-dsh-${uid}`;
  const arrWarn = `p02-pc-w-${uid}`;

  return (
    <svg
      viewBox="0 0 920 468"
      className="h-auto w-full select-none"
      role="img"
      aria-label="前缀缓存机制与失效诊断架构图：对比 Claude Code 显式双缓存断点与会话级锁存、DeepSeek Harness 自动前缀缓存与末尾增量系统消息，以及两阶段哈希快照缓存失效诊断"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
      </defs>

      {/* Track A: Claude Code Explicit Breakpoints + Sticky Latch */}
      <rect x="16" y="10" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="36.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="37" fill="var(--color-text-secondary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        显式声明两处 cache_control 断点 + 首轮锁定 TTL（5m/1h）与请求头开关防缓存键中途变化
      </text>

      {/* CC Block 1 */}
      <rect x="30" y="56" width="146" height="64" rx="11" fill={ccSoft} />
      <text x="103" y="76" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        tools[] 工具数组
      </text>
      <text x="103" y="94" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
        内置排前 · MCP 排后
      </text>
      <text x="103" y="110" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        随断点 ① 一并纳入缓存
      </text>

      <line x1="176" y1="88" x2="194" y2="88" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 2 */}
      <rect x="200" y="56" width="168" height="64" rx="11" fill={ccSoft} />
      <text x="284" y="76" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        system 静态前缀
      </text>
      <text x="284" y="94" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
        全用户通用指令与规则
      </text>
      <text x="284" y="110" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        无个人 MCP 可全局共享
      </text>
      <rect x="308" y="47" width="66" height="17" rx="8.5" fill={cc} />
      <text x="341" y="58.8" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        缓存断点 ①
      </text>

      <line x1="382" y1="53" x2="382" y2="123" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="368" y1="88" x2="394" y2="88" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 3 */}
      <rect x="400" y="56" width="170" height="64" rx="11" fill="var(--color-bg-surface)" />
      <text x="485" y="76" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        system 会话可变段
      </text>
      <text x="485" y="94" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        输出风格 · 启动 Git 快照
      </text>
      <text x="485" y="110" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        位于边界后，不破前方缓存
      </text>

      <line x1="570" y1="88" x2="588" y2="88" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 4 */}
      <rect x="594" y="56" width="294" height="64" rx="11" fill="var(--color-bg-surface)" stroke={cc} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="741" y="76" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        messages[] 历史与新增消息
      </text>
      <text x="741" y="94" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        断点 ② 跳过 thinking 标在末尾消息块
      </text>
      <text x="741" y="110" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        旁路辅助请求断点前移，防污染主对话缓存链
      </text>
      <rect x="822" y="47" width="70" height="17" rx="8.5" fill={cc} />
      <text x="857" y="58.8" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        缓存断点 ②
      </text>

      <rect x="30" y="130" width="858" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="459" y="144.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontWeight="600" fontFamily={FONT}>
        第 N+1 轮效果：tools + system + 前 N 轮消息全部命中缓存（输入单价约 10%），服务端仅需计算本轮末尾新增消息
      </text>

      {/* Track B: DeepSeek Harness Auto Prefix Cache + Tail System Patch */}
      <rect x="16" y="176" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="188" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="94" y="202.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="170" y="203" fill="var(--color-text-secondary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        依托服务端自动前缀匹配：首条系统消息写定不改，中途插件增删只在末尾追加 system 更新声明
      </text>

      <rect x="30" y="222" width="146" height="64" rx="11" fill={dshSoft} />
      <text x="103" y="242" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        tools[] 固定排序
      </text>
      <text x="103" y="260" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
        按配置锁定定义顺序
      </text>
      <text x="103" y="276" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        新工具可按路由在历史追加
      </text>

      <line x1="176" y1="254" x2="194" y2="254" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="200" y="222" width="172" height="64" rx="11" fill={dshSoft} />
      <text x="286" y="242" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        Node 0 系统消息锁定
      </text>
      <text x="286" y="260" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
        首轮提交后会话内不改写
      </text>
      <text x="286" y="276" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        保护后续整条对话缓存前缀
      </text>

      <line x1="384" y1="219" x2="384" y2="289" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="372" y1="254" x2="394" y2="254" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="400" y="222" width="234" height="64" rx="11" fill="var(--color-bg-surface)" />
      <text x="517" y="242" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        前 9 轮历史对话与工具结果
      </text>
      <text x="517" y="260" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        未达压缩阈值前保持历史逐字节不动
      </text>
      <text x="517" y="276" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        服务端自动复用最长公共前缀 KV Cache
      </text>

      <line x1="634" y1="254" x2="652" y2="254" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="658" y="222" width="230" height="64" rx="11" fill="var(--color-bg-surface)" stroke={dsh} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="773" y="242" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        末尾增量 system 更新消息
      </text>
      <text x="773" y="260" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="600" fontFamily={FONT}>
        明文声明旧段停用或替换为新规则
      </text>
      <text x="773" y="276" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        等下次压缩重建前缀时再合并回 Node 0
      </text>

      <rect x="30" y="296" width="858" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="459" y="310.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontWeight="600" fontFamily={FONT}>
        协议兼容：支持对话中途 system 的模型原样保留在末尾；仅支持单条顶部 system 的模型由适配层序列化时自动合并回开头
      </text>

      {/* Bottom Panel: Cache Break Detection Loop */}
      <rect x="16" y="342" width="888" height="116" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="354" width="142" height="21" rx="10.5" fill={warnSoft} />
      <text x="101" y="368" textAnchor="middle" fill={warn} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        线上缓存失效排查闭环
      </text>
      <text x="184" y="368.5" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        为什么线上缓存命中率突然归零？用两阶段哈希快照自动定位失效根因（promptCacheBreakDetection）
      </text>

      <rect x="30" y="384" width="268" height="62" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="403" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        1. 请求发出前记录影响缓存键的快照
      </text>
      <text x="42" y="420" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        记录 system 哈希、每个工具 Schema 哈希、
      </text>
      <text x="42" y="435" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        已激活请求头（beta headers）与 TTL 配置
      </text>

      <line x1="298" y1="415" x2="318" y2="415" stroke={warn} strokeWidth="1.6" markerEnd={`url(#${arrWarn})`} />

      <rect x="324" y="384" width="268" height="62" rx="10" fill="var(--color-bg-surface)" />
      <text x="336" y="403" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        2. 响应返回后核对缓存读取量变化
      </text>
      <text x="336" y="420" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        对比 cache_read_input_tokens：若较上轮
      </text>
      <text x="336" y="435" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        下降超过 5% 且减少至少 2,000 Token 判为失效
      </text>

      <line x1="592" y1="415" x2="612" y2="415" stroke={warn} strokeWidth="1.6" markerEnd={`url(#${arrWarn})`} />

      <rect x="618" y="384" width="270" height="62" rx="10" fill={warnSoft} />
      <text x="630" y="403" fill={warn} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        3. 自动归因到三类具体原因之一
      </text>
      <text x="630" y="420" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        ① 间隔超 TTL 过期 · ② 客户端某字段/工具变更
      </text>
      <text x="630" y="435" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        ③ 客户端哈希全未变 → 服务端主动驱逐缓存
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.3 Token Estimation & Context Window Budget Allocation (920 × 422)
   ========================================================================== */
export function TokenBudgetSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const dsh = 'var(--color-brand-deepseek)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrOk = `p02-tb-o-${uid}`;

  return (
    <svg
      viewBox="0 0 920 422"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Token 用量估算与上下文预算分配图：上方展示基于服务端 usage 锚点的增量估算算法，下方展示上下文窗口的输入、安全缓冲与输出预留切分以及当前窗口占用与任务累计预算的分离"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Row 1: Anchor-based Token Estimation */}
      <rect x="16" y="10" width="888" height="170" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="144" height="22" rx="11" fill={okSoft} />
      <text x="102" y="36.5" textAnchor="middle" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 零网络请求用量估算
      </text>
      <text x="186" y="37" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        以最近一次服务端返回的精确 usage 为锚点，仅对后续新增消息按字符比率估算（误差通常 &lt; 5%）
      </text>

      {/* Step 1 */}
      <rect x="30" y="56" width="268" height="108" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="76" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        步骤 1 · 从末尾向前找精确锚点
      </text>
      <text x="42" y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        定位最近带 usage 的模型回复
      </text>
      <text x="42" y="116" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 读取 input + cache_read + cache_creation
      </text>
      <text x="42" y="133" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 跳过同 message.id 的流式分裂记录防漏算
      </text>
      <text x="42" y="150" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        • 首轮尚无 usage 时退化为全量字符粗算
      </text>

      <line x1="298" y1="110" x2="318" y2="110" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* Step 2 */}
      <rect x="324" y="56" width="272" height="108" rx="12" fill="var(--color-bg-surface)" />
      <text x="336" y="76" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        步骤 2 · 仅估算锚点后的新增消息
      </text>
      <text x="336" y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        按内容密度分档保守折算
      </text>
      <text x="336" y="116" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 常规自然语言文本：约 4 字符 ≈ 1 Token
      </text>
      <text x="336" y="133" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 代码与密集 JSON 符号：按 2 字符 ≈ 1 Token
      </text>
      <text x="336" y="150" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        • 图片与文档块按模型多模态尺寸规则折算
      </text>

      <line x1="596" y1="110" x2="616" y2="110" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* Step 3 */}
      <rect x="622" y="56" width="266" height="108" rx="12" fill={okSoft} />
      <text x="634" y="76" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        步骤 3 · 汇总并修正当前有效占用
      </text>
      <text x="634" y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        当前占用 = 锚点值 + 新增估算值
      </text>
      <text x="634" y="116" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 若本轮已做历史剪裁，减去释放量防误判
      </text>
      <text x="634" y="133" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • DSH 确认前缀未变才复用上次 usage 锚点
      </text>
      <text x="634" y="150" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        • 零额外网络 RTT，不拖慢每步主循环决策
      </text>

      {/* Row 2: Context Window Budget Ruler & Dual Accounting */}
      <rect x="16" y="192" width="888" height="220" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="204" width="144" height="22" rx="11" fill={accentSoft} />
      <text x="102" y="218.5" textAnchor="middle" fill={accent} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 窗口预算切分与阈值
      </text>
      <text x="186" y="219" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        总窗口不能吃满到 100% 才压缩：必须扣除输出预留与安全缓冲，并把“窗口占用”与“累计花费”分开记
      </text>

      {/* Budget Ruler Bar (Total Window W) */}
      <rect x="30" y="240" width="530" height="52" rx="10" fill={okSoft} />
      <text x="295" y="262" textAnchor="middle" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        正常对话与工具结果可用区（未达触发线前保持前缀不动以复用缓存）
      </text>
      <text x="295" y="280" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        触发线前 20,000 Token 提前向界面发出容量预警
      </text>

      <rect x="566" y="240" width="162" height="52" rx="10" fill={warnSoft} />
      <text x="647" y="262" textAnchor="middle" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        压缩安全缓冲
      </text>
      <text x="647" y="280" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        CC: 13K~50K · DSH: 64K
      </text>

      <rect x="734" y="240" width="154" height="52" rx="10" fill={accentSoft} />
      <text x="811" y="262" textAnchor="middle" fill={accent} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        输出与摘要预留
      </text>
      <text x="811" y="280" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        默认 8K→64K · 摘要预留 20K
      </text>

      {/* Trigger line marker */}
      <line x1="563" y1="234" x2="563" y2="298" stroke={warn} strokeWidth="2" strokeDasharray="3 2" />
      <text x="563" y="311" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        ▲ 自动压缩触发线
      </text>

      {/* Bottom 2 Comparison Cards */}
      <rect x="30" y="322" width="420" height="78" rx="11" fill="var(--color-bg-surface)" />
      <rect x="30" y="322" width="4" height="78" rx="2" fill={cc} />
      <text x="46" y="341" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        Claude Code：按需申请输出上限 + 跨压缩扣减任务预算
      </text>
      <text x="46" y="359" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 触发线 = 总窗口 − min(最大输出, 20K) − 13K（200K 窗口约 83.5%~89.5%）
      </text>
      <text x="46" y="376" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 限长模式默认申请 8K 输出防虚占服务端算力，截断时自动升至 64K 重试
      </text>
      <text x="46" y="392" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        • 每次压缩后将已用上下文从 taskBudgetRemaining 扣除，预算不因压缩清零
      </text>

      <rect x="468" y="322" width="420" height="78" rx="11" fill="var(--color-bg-surface)" />
      <rect x="468" y="322" width="4" height="78" rx="2" fill={dsh} />
      <text x="484" y="341" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness：保守双上限公式 + 窗口占用与账单模块解耦
      </text>
      <text x="484" y="359" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 触发线 = floor(min(总窗口 × 80%, 总窗口 − 输出预留 − 65,536))
      </text>
      <text x="484" y="376" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 1M 大窗口按 80% 在 800K 触发；200K 窗口（8K 输出）按后者在约 126K 触发
      </text>
      <text x="484" y="392" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        • token-meter 只管当前窗口容量决策，整场会话累计计费由独立模块记录
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.4 Pre-Request Message Normalization & Format Validation (920 × 396)
   ========================================================================== */
export function MessageNormalizationSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const accent = 'var(--color-accent)';

  const arr = `p02-mn-a-${uid}`;

  const stages = [
    {
      x: 30,
      w: 158,
      step: '关卡 1 · 边界与过滤',
      title: '截取边界与去虚拟消息',
      line1: '从最新压缩边界后截取',
      line2: '剔除 isVirtual 界面消息',
      line3: '剥离内部 tool_reference',
    },
    {
      x: 206,
      w: 158,
      step: '关卡 2 · 合并与排序',
      title: '合并流式分片与提醒',
      line1: '合并同 ID 的分裂回复',
      line2: '附件消息前移至关联位置',
      line3: '归并相邻提醒防角色连发',
    },
    {
      x: 382,
      w: 164,
      step: '关卡 3 · 配对修复',
      title: '补齐工具调用配对',
      line1: '查孤立 tool_use 补错误结果',
      line2: '处理无对应调用的孤立结果',
      line3: '避免配对缺失触发 400 报错',
    },
    {
      x: 564,
      w: 154,
      step: '关卡 4 · 模型兼容',
      title: '清理不兼容块与坏媒体',
      line1: '按目标模型剥离 thinking',
      line2: '移除曾报超限的 PDF/大图',
      line3: '防坏媒体每轮重发死循环',
    },
    {
      x: 736,
      w: 152,
      step: '关卡 5 · 只读输出',
      title: '冻结输出合法请求',
      line1: '保证角色严格合法交替',
      line2: '增量 deepFreeze 只读冻结',
      line3: '防止下游插件篡改消息',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 396"
      className="h-auto w-full select-none"
      role="img"
      aria-label="请求前消息规范化与格式校验流水线图：展示为什么内部会话记录直接发给大模型 API 会触发 HTTP 400，以及经过五道规范化关卡修复为合法请求的完整流程"
    >
      <defs>
        <marker id={arr} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
      </defs>

      {/* Top Problem Banner: Why Raw Internal History Causes HTTP 400 */}
      <rect x="16" y="10" width="888" height="72" rx="14" fill={dangerSoft} />
      <rect x="30" y="24" width="128" height="22" rx="11" fill={danger} />
      <text x="94" y="38.5" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        为什么直接发会报 400
      </text>
      <text x="170" y="39" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        运行时内部消息列表 ≠ 大模型 API 协议格式（中断、并发分片、切模型都会留下非法结构）
      </text>
      <text x="30" y="64" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        常见诱因：① 用户取消留下缺 tool_result 的孤立调用 · ② 流式并发拆出多条同 ID 回复导致同角色连发 · ③ 切模型后残留不支持的 thinking 块
      </text>

      {/* Middle 5-Stage Normalization Pipeline */}
      <rect x="16" y="94" width="888" height="168" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="106" width="138" height="22" rx="11" fill={okSoft} />
      <text x="99" y="120.5" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        发送前 5 道规范化关卡
      </text>
      <text x="180" y="121" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        每次发起模型请求前自动执行，将混乱的内部记录整理为 100% 合规的 API 消息序列
      </text>

      {stages.map((s, i) => (
        <g key={s.step}>
          <rect
            x={s.x}
            y="140"
            width={s.w}
            height="108"
            rx="11"
            fill={i === 2 ? ccSoft : i === 4 ? okSoft : 'var(--color-bg-surface)'}
          />
          <text
            x={s.x + 10}
            y="159"
            fill={i === 2 ? cc : i === 4 ? ok : accent}
            fontSize="8.5"
            fontWeight="800"
            fontFamily={FONT}
          >
            {s.step}
          </text>
          <text x={s.x + 10} y="178" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 10} y="199" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • {s.line1}
          </text>
          <text x={s.x + 10} y="216" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • {s.line2}
          </text>
          <text x={s.x + 10} y="233" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            • {s.line3}
          </text>
          {i < stages.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="194"
              x2={stages[i + 1].x - 4}
              y2="194"
              stroke={accent}
              strokeWidth="1.5"
              markerEnd={`url(#${arr})`}
            />
          )}
        </g>
      ))}

      {/* Bottom Implementation Comparison */}
      <rect x="16" y="274" width="436" height="112" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="286" width="98" height="21" rx="10.5" fill={ccSoft} />
      <text x="79" y="300" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="300.5" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={MONO}>
        normalizeMessagesForAPI()（约 380 行）
      </text>
      <text x="30" y="324" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 内存列表同时服务 UI 与 API，发请求前集中过滤虚拟消息与内部块
      </text>
      <text x="30" y="344" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 自动合并流式并发拆出的同 ID 回复，为缺失配对的工具调用补合成块
      </text>
      <text x="30" y="364" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
        • 维护错误媒体映射表（errorToBlockTypes），后续轮次自动剥离超限附件
      </text>

      <rect x="468" y="274" width="436" height="112" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="286" width="128" height="21" rx="10.5" fill={dshSoft} />
      <text x="546" y="300" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="300.5" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={MONO}>
        deriveMessages() + ToolCallRecovery
      </text>
      <text x="482" y="324" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 从只追加事件日志中仅投影 5 类标准对话事件，天然隔离审计与控制记录
      </text>
      <text x="482" y="344" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 流式回复未落盘前取消直接丢弃调用；已落盘中断由恢复器补齐 tool/result
      </text>
      <text x="482" y="364" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
        • 输出结果经 WeakSet 增量 deepFreeze 递归冻结，杜绝运行期插件改坏结构
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.5 Tiered Context Compaction: Claude Code L1–L5 vs DeepSeek Harness 4 Stages (920 × 552)
   ========================================================================== */
export function ProgressiveCompactionSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ink2 = 'var(--color-text-secondary)';
  const bgSubtle = 'var(--color-bg-subtle)';
  const arrCC = `p02-l-cc-${uid}`;
  const arrDSH = `p02-l-dsh-${uid}`;

  const ccLevels = [
    {
      y: 96,
      h: 64,
      code: 'L1',
      title: '超大工具结果存文件（Tool Result Budget）',
      tag: '公开版 · 0 费用',
      tagColor: ink2,
      tagSoft: bgSubtle,
      line1: '超 50,000 字符写入本地文件，上下文仅留路径与 2,000 字节预览',
      line2: '需要时用 Read 读原文；保存替换记录，恢复会话不破坏缓存',
    },
    {
      y: 174,
      h: 64,
      code: 'L2',
      title: '历史消息剪裁（History Snip）',
      tag: '内部版 · 0 费用',
      tagColor: ink2,
      tagSoft: bgSubtle,
      line1: '唯一配独立裁剪工具、由模型决定隐藏旧历史的一级，不删原记录',
      line2: '将省出的估算量传给 L5 扣减，避免旧 usage 偏高过早触发压缩',
    },
    {
      y: 252,
      h: 64,
      code: 'L3',
      title: '清理旧工具输出（Microcompact）',
      tag: '公开版 · 分冷热',
      tagColor: cc,
      tagSoft: ccSoft,
      line1: '缓存过期：直接换成简短提示留近 5 条；缓存仍热：发 cache_edits 删',
      line2: '服务端清理：至少清 140K 才抵消重算费；闲置超 1h 清思考过程',
    },
    {
      y: 330,
      h: 64,
      code: 'L4',
      title: '上下文局部折叠（Context Collapse）',
      tag: '内部版 · 可撤回',
      tagColor: cc,
      tagSoft: ccSoft,
      line1: '不改原始记录；后台算好暂存，约 90% 逐步启用，95% 暂停等待补做',
      line2: '活跃时在约 93% 暂停 L5，避免全量摘要提前覆盖按段保留的细节',
    },
    {
      y: 408,
      h: 64,
      code: 'L5',
      title: '自动全量压缩（Autocompact）',
      tag: '公开版 · 最后级',
      tagColor: cc,
      tagSoft: ccSoft,
      line1: '达有效窗口 − 缓冲（13K/30K/50K）触发：优先复用 summary.md',
      line2: '无笔记时启动无工具子 Agent 写 9 段摘要；连续失败 3 次即停止',
    },
  ];

  const dshStages = [
    {
      y: 96,
      h: 76,
      code: '第 1 级',
      title: '写进历史前先截大结果（spill-policy）',
      tag: '不破坏缓存',
      tagColor: ink2,
      tagSoft: bgSubtle,
      line1: '先留说明文字空间，剩余额度头尾各留一半，完整原文存本地文件',
      line2: '支持 read / grep 按需读；read 不受此限，PTC 仍拿完整数据',
      arrowLabel: '多轮累积达到容量阈值',
    },
    {
      y: 194,
      h: 70,
      code: '第 2 级',
      title: '容量阈值检查',
      tag: '未达线不改历史',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '触发阈值 = min(总窗口 × 80%, 总窗口 − 输出预留 − 65,536)',
      line2: '未达阈值不做修改；达阈值、报超限或切小窗口模型时启动压缩',
      arrowLabel: '先跑无模型费用插件',
    },
    {
      y: 286,
      h: 88,
      code: '第 3 级',
      title: '旧结果裁剪与旧图片替换',
      tag: '达标跳过摘要',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: 'tool-result-pruner：超 8,192 字符剪成前 4,096 + 后 1,024',
      line2: 'image-offload：图片超限时按时间替换最早旧图，不占重试次数',
      arrowLabel: '裁剪重测仍超容量阈值',
    },
    {
      y: 396,
      h: 76,
      code: '第 4 级',
      title: '全量摘要压缩（compaction-basic）',
      tag: '复用热缓存前缀',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '默认留近 16% 原文且不拆工具调用与结果；先写锁记录防重复压缩',
      line2: '原样回放前缀写摘要命中热缓存；切小窗口时请旧大模型代写',
      arrowLabel: '',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 552"
      className="h-auto w-full select-none"
      role="img"
      aria-label="分级上下文压缩架构图：左侧 Claude Code L1 到 L5 五级压缩，右侧 DeepSeek Harness 四级压缩，前几级不调用模型，最后一级才生成全量摘要"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        分级原则：前几级零模型费用、不破坏热缓存；能保留原文就不做不可逆替换；最后一级才调用模型写全量摘要
      </text>

      {/* LEFT: Claude Code L1 -> L5 */}
      <rect x="16" y="54" width="436" height="486" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="79" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        每次发请求前按顺序执行（L1 → L5）
      </text>

      {ccLevels.map((lv, i) => (
        <g key={lv.code}>
          <rect
            x="30"
            y={lv.y}
            width="408"
            height={lv.h}
            rx="11"
            fill="var(--color-bg-surface)"
            stroke={i === 1 || i === 3 ? cc : 'none'}
            strokeWidth="1"
            strokeDasharray={i === 1 || i === 3 ? '4 3' : undefined}
          />
          <rect x="40" y={lv.y + 9} width="28" height="17" rx="8.5" fill={ccSoft} />
          <text x="54" y={lv.y + 20.5} textAnchor="middle" fill={cc} fontSize="9" fontWeight="800" fontFamily={MONO}>
            {lv.code}
          </text>
          <text x="75" y={lv.y + 21} fill="var(--color-text-primary)" fontSize="10.1" fontWeight="800" fontFamily={FONT}>
            {lv.title}
          </text>
          <rect x="328" y={lv.y + 9} width="100" height="17" rx="8.5" fill={lv.tagSoft} />
          <text x="378" y={lv.y + 20.5} textAnchor="middle" fill={lv.tagColor} fontSize="8.3" fontWeight="700" fontFamily={FONT}>
            {lv.tag}
          </text>
          <text x="42" y={lv.y + 40} fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {lv.line1}
          </text>
          <text x="42" y={lv.y + 55} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {lv.line2}
          </text>
          {i < ccLevels.length - 1 && (
            <line
              x1="234"
              y1={lv.y + lv.h}
              x2="234"
              y2={ccLevels[i + 1].y - 3}
              stroke={cc}
              strokeWidth="1.5"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      <rect x="30" y="484" width="408" height="44" rx="10" fill={ccSoft} stroke={cc} strokeWidth="1" strokeDasharray="4 3" />
      <text x="42" y="502" fill={cc} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        五级之外 · 接口报超长（HTTP 413）时的应急恢复（仅内部版）
      </text>
      <text x="42" y="518" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        先一次性启用 L4 剩余暂存折叠，不够再应急全量压缩，详见 7.7 节
      </text>

      {/* RIGHT: DeepSeek Harness 4 stages */}
      <rect x="468" y="54" width="436" height="486" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="64" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="78.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="79" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        存文件 → 查阈值 → 裁剪 → 写摘要
      </text>

      {dshStages.map((st, i) => (
        <g key={st.code}>
          <rect x="482" y={st.y} width="408" height={st.h} rx="11" fill="var(--color-bg-surface)" />
          <rect x="492" y={st.y + 10} width="42" height="17" rx="8.5" fill={dshSoft} />
          <text x="513" y={st.y + 21.5} textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {st.code}
          </text>
          <text x="541" y={st.y + 22} fill="var(--color-text-primary)" fontSize="10.1" fontWeight="800" fontFamily={FONT}>
            {st.title}
          </text>
          <rect x="774" y={st.y + 10} width="106" height="17" rx="8.5" fill={st.tagSoft} />
          <text x="827" y={st.y + 21.5} textAnchor="middle" fill={st.tagColor} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
            {st.tag}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 45 : 43)} fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {st.line1}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 67 : 60)} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {st.line2}
          </text>
          {i < dshStages.length - 1 && (
            <>
              <line
                x1="686"
                y1={st.y + st.h}
                x2="686"
                y2={dshStages[i + 1].y - 3}
                stroke={dsh}
                strokeWidth="1.5"
                markerEnd={`url(#${arrDSH})`}
              />
              <text x="696" y={st.y + st.h + 14} fill="var(--color-text-muted)" fontSize="8.6" fontWeight="600" fontFamily={FONT}>
                {st.arrowLabel}
              </text>
            </>
          )}
        </g>
      ))}

      <rect x="482" y="484" width="408" height="44" rx="10" fill={dshSoft} />
      <text x="494" y="502" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        前三级对前缀缓存零或最小影响；第 4 级压缩完成后的衔接见 7.6 节
      </text>
      <text x="494" y="518" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        压缩只改变发给模型的内容，不删改底层日志，界面仍可翻看原文
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.6 Post-Compaction Context Restoration (920 × 380)
   ========================================================================== */
export function SummaryMechanicsSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';

  const arrCC = `p02-sm-cc-${uid}`;
  const arrDSH = `p02-sm-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 200,
      tag: '步骤 1 · 写入压缩边界',
      title: '记录 compact_boundary',
      sub1: '后续请求只取边界后消息',
      sub2: '边界前原文仍留在 JSONL',
      hi: false,
    },
    {
      x: 250,
      w: 206,
      tag: '步骤 2 · 补回活跃文件',
      title: '重新注入最近读过的文件',
      sub1: '最多 5 个文件，每个 ≤5K',
      sub2: '避免模型重复调 Read',
      hi: true,
    },
    {
      x: 476,
      w: 214,
      tag: '步骤 3 · 补回技能与计划',
      title: '重新注入技能、计划与增量',
      sub1: '已激活技能总预算 25K Token',
      sub2: '延迟工具与 MCP 变更重新通告',
      hi: false,
    },
    {
      x: 710,
      w: 178,
      tag: '步骤 4 · 清理旧状态',
      title: '统一重置内部缓存',
      sub1: 'runPostCompactCleanup()',
      sub2: '清空旧微压缩与折叠状态',
      hi: false,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 200,
      tag: '步骤 1 · 追加替换区间',
      title: '写入摘要，不改旧日志',
      sub1: 'Surface replace 标明范围',
      sub2: '底层日志只追加不删改',
      hi: false,
    },
    {
      x: 250,
      w: 214,
      tag: '步骤 2 · 双视图读取',
      title: '模型读摘要 · 界面读原文',
      sub1: '模型：摘要 + 近 16% 原文',
      sub2: '界面：翻历史仍是完整原文',
      hi: true,
    },
    {
      x: 484,
      w: 206,
      tag: '步骤 3 · 重整第 0 条',
      title: '合并末尾增量 system',
      sub1: '下一轮请求时统一合并',
      sub2: '回干净的第 0 条系统消息',
      hi: false,
    },
    {
      x: 710,
      w: 178,
      tag: '步骤 4 · 释放压缩锁',
      title: '写 compaction/end',
      sub1: '释放自动与手动共用锁',
      sub2: '崩溃后旧锁凭新种子作废',
      hi: false,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 380"
      className="h-auto w-full select-none"
      role="img"
      aria-label="压缩后的上下文恢复对照图：Claude Code 写入压缩边界并补回最近文件与技能，DeepSeek Harness 只追加替换区间并让模型与界面分别读取摘要与原文"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        摘要只是几段文字：压缩完成后还要补回模型继续工作所需的状态，并保证重启后能接上
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="56" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="68" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="82.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="83" fill="var(--color-text-secondary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        压缩后主动把最近读过的文件、已激活技能与计划重新注入，再统一清理内部旧状态
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect x={s.x} y="102" width={s.w} height="96" rx="12" fill={s.hi ? ccSoft : 'var(--color-bg-surface)'} />
          <text x={s.x + 12} y="122" fill={cc} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="142" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="163" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="180" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="150"
              x2={ccSteps[i + 1].x - 5}
              y2="150"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="224" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="236" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="94" y="250.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="170" y="251" fill="var(--color-text-secondary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        日志只追加不改写，模型与界面从同一份日志分别读取，并统一重整开头系统消息
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect x={s.x} y="270" width={s.w} height="96" rx="12" fill={s.hi ? dshSoft : 'var(--color-bg-surface)'} />
          <text x={s.x + 12} y="290" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="310" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="331" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="348" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="318"
              x2={dshSteps[i + 1].x - 5}
              y2="318"
              stroke={dsh}
              strokeWidth="1.6"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   7.7 Overflow Recovery, Circuit Breakers & Cost Guards (920 × 384)
   ========================================================================== */
export function CostGuardsSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const arrMuted = `p02-cg-m-${uid}`;

  const rows = [
    {
      y: 102,
      badge: '防线 01',
      title: '上下文超限恢复（413）',
      sub: '突发大结果一步越过主动压缩线',
      ccLine1: '内部扣住 413 不抛给外层，触发应急压缩重试',
      ccLine2: '摘要请求若也超长，从头部按轮丢旧对话（≤3 次）',
      dshLine1: 'agent/request-error 捕获超限错误触发压缩',
      dshLine2: '必须校验压缩后消息确实变短，才允许自动重发',
    },
    {
      y: 194,
      badge: '防线 02',
      title: '压缩连续失败熔断',
      sub: '防不可压缩内容导致无限调模型',
      ccLine1: '连续 3 次自动压缩失败立即熔断停止重试',
      ccLine2: '避免线上单会话连败上千次、日耗数十万无效请求',
      dshLine1: '压缩摘要若未比原文更短则视为无效，拒绝提交重试',
      dshLine2: '崩溃重启后凭新会话种子自动作废上次未闭合压缩锁',
    },
    {
      y: 286,
      badge: '防线 03',
      title: '循环控制与预算上限',
      sub: '防慢工具卡死与相同参数重复调用',
      ccLine1: '外层设 maxBudgetUsd 总金额与 maxTurns 硬上限',
      ccLine2: '输出超限先升至 64K 重试，否则续写最多 3 次即停',
      dshLine1: '相同参数连调第 3/5/8 次注入提醒（穿透记笔记工具）',
      dshLine2: '按工具声明的 timeoutMs 限时取消并回传超时提示',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="超限恢复、熔断保护与成本控制对照图：展示上下文超长 HTTP 413 应急恢复、压缩连续失败熔断器以及重复调用检测、工具超时与总预算上限"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill="var(--color-bg-nested)" />
      <text x="460" y="33" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        无人值守长任务的最后三道生产防线：拦截 413 超限自动压缩重试、连续失败 3 次立即熔断、阻断超时卡死与重复死循环
      </text>

      {/* Column Headers */}
      <rect x="16" y="60" width="224" height="28" rx="10" fill={dangerSoft} />
      <text x="128" y="78" textAnchor="middle" fill={danger} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        线上极端异常场景
      </text>

      <rect x="260" y="60" width="310" height="28" rx="10" fill={ccSoft} />
      <text x="415" y="78" textAnchor="middle" fill={cc} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        Claude Code 的保护实现
      </text>

      <rect x="594" y="60" width="310" height="28" rx="10" fill={dshSoft} />
      <text x="749" y="78" textAnchor="middle" fill={dsh} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness 的保护实现
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          <rect x="16" y={r.y} width="224" height="78" rx="12" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 12} width="52" height="18" rx="9" fill={dangerSoft} />
          <text x="54" y={r.y + 24.5} textAnchor="middle" fill={danger} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="88" y={r.y + 25} fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <text x="28" y={r.y + 54} fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
            {r.sub}
          </text>

          <line x1="240" y1={r.y + 39} x2="255" y2={r.y + 39} stroke="var(--color-text-muted)" strokeWidth="1.5" markerEnd={`url(#${arrMuted})`} />

          <rect x="260" y={r.y} width="310" height="78" rx="12" fill="var(--color-bg-nested)" />
          <rect x="260" y={r.y} width="4" height="78" rx="2" fill={cc} />
          <text x="276" y={r.y + 31} fill="var(--color-text-primary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="276" y={r.y + 54} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {r.ccLine2}
          </text>

          <text x="582" y={r.y + 43} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontWeight="800" fontFamily={MONO}>
            VS
          </text>

          <rect x="594" y={r.y} width="310" height="78" rx="12" fill="var(--color-bg-nested)" />
          <rect x="594" y={r.y} width="4" height="78" rx="2" fill={dsh} />
          <text x="610" y={r.y + 31} fill="var(--color-text-primary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
            {r.dshLine1}
          </text>
          <text x="610" y={r.y + 54} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {r.dshLine2}
          </text>
        </g>
      ))}
    </svg>
  );
}
