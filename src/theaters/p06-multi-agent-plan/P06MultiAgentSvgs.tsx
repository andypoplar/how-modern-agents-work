import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   11.1 Subagent Delegation, Context Isolation & Cross-Ecosystem Bridge (920 × 426)
   ========================================================================== */
export function SubagentDelegationSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p06-sub-cc-${uid}`;
  const arrDSH = `p06-sub-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 426"
      className="h-auto w-full select-none"
      role="img"
      aria-label="子代理委派与上下文隔离架构图：对比 Claude Code 的空白子代理、Fork 热缓存共享、协调器与 Worktree 隔离，以及 DeepSeek Harness 的 6 后端插座、防死锁上限与单点冷恢复"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        双轨委派核心：空白上下文隔离探索噪声 vs 字节复用父级前缀共享热 KV Cache，并以硬上限防失控
      </text>

      {/* LEFT: Claude Code */}
      <rect x="16" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        AgentTool、Fork 热缓存与协调器模式
      </text>

      {/* Top Split: Blank vs Fork */}
      <rect x="30" y="98" width="198" height="110" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="118" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        空白子代理（隔离噪声）
      </text>
      <text x="42" y="137" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • Explore：Haiku / 只读 / 省规则
      </text>
      <text x="42" y="155" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • Plan：继承模型 / 只读输出方案
      </text>
      <text x="42" y="173" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 四层工具过滤 + 上下文默认隔离
      </text>
      <text x="42" y="191" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 默认后台 / 超 120 秒自动转后台
      </text>

      <rect x="240" y="98" width="198" height="110" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="252" y="118" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        Fork 子代理（共享缓存）
      </text>
      <text x="252" y="137" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 直接复用父级已渲染系统提示词
      </text>
      <text x="252" y="155" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 占位 tool_result 保前缀逐字节同
      </text>
      <text x="252" y="173" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 仅末尾指令不同 · 缓存读省 90%
      </text>
      <text x="252" y="191" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 权限 bubble 冒泡 + 双重防递归
      </text>

      <line x1="234" y1="208" x2="234" y2="226" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Coordinator Mode */}
      <rect x="30" y="230" width="408" height="80" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="251" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        协调器模式（Coordinator Mode · 只编排不直接改代码）
      </text>
      <text x="44" y="271" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        剥离 Read / Edit / Bash，仅留 Agent / SendMessage / TaskStop 强制分工
      </text>
      <text x="44" y="291" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        要求综合发现后下发精确文件路径与行号指令，按需决定继续原 Worker 或新派
      </text>

      <line x1="234" y1="310" x2="234" y2="324" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Git Worktree Isolation */}
      <rect x="30" y="328" width="408" height="72" rx="11" fill={okSoft} />
      <text x="44" y="349" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        并行写入物理隔离：Git Worktree（isolation: &quot;worktree&quot;）
      </text>
      <text x="44" y="369" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        为并行写代码的子代理创建独立工作树（大目录符号链接），互不覆盖改动
      </text>
      <text x="44" y="387" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        结束时无变更自动清理；有变更返回分支与路径，交由用户确认合并
      </text>

      {/* RIGHT: DeepSeek Harness */}
      <rect x="468" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        6 后端插座、防死锁上限与单点冷恢复
      </text>

      {/* 6 Pluggable Backends */}
      <rect x="482" y="98" width="408" height="110" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="496" y="118" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        ctx.subagents 统一委派插座（同一调用入口挂载 6 种后端）
      </text>

      <rect x="494" y="128" width="186" height="68" rx="9" fill="var(--color-bg-surface)" />
      <text x="504" y="146" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        进程内 2 种（可追问/冷恢复）
      </text>
      <text x="504" y="164" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • spawn：空白上下文 + 独立预设
      </text>
      <text x="504" y="182" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • fork：截断上轮 + 禁换预设
      </text>

      <rect x="692" y="128" width="186" height="68" rx="9" fill="var(--color-bg-surface)" />
      <text x="702" y="146" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        进程外 4 种（一次性交回结果）
      </text>
      <text x="702" y="164" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • dsh-sdk · ACP 远端代理协议
      </text>
      <text x="702" y="182" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 直接桥接 Claude Code / Codex
      </text>

      <line x1="686" y1="208" x2="686" y2="226" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Anti-Deadlock Caps */}
      <rect x="482" y="230" width="408" height="80" rx="11" fill={warnSoft} />
      <text x="496" y="251" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        默认异步派发 + 双硬上限防环形死锁（满额绝不排队）
      </text>
      <text x="496" y="271" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        maxDepth = 1 限制嵌套层数；整棵树共享 maxActiveSubagents = 8 容量槽
      </text>
      <text x="496" y="291" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        名额满时立即返回 ACTIVATION_LIMIT_REACHED 拒绝，防止父等子释放造成死锁
      </text>

      <line x1="686" y1="310" x2="686" y2="324" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Cold Resume & 4 Control Tools */}
      <rect x="482" y="328" width="408" height="72" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="349" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        事件溯源单点冷恢复 + 4 个树控制工具（路径命名 lead / a / a/b）
      </text>
      <text x="496" y="369" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        冷态子代理不占内存和槽位，发 send_message 即可原地复活（支持冷态换模）
      </text>
      <text x="496" y="387" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        list_agents / send_message / wait_agent（可按配置开启 interrupt_agent）
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.2 Agent Teams, Task Board Concurrency & Cross-Session Security (920 × 436)
   ========================================================================== */
export function TeamCollaborationSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p06-team-cc-${uid}`;
  const arrDSH = `p06-team-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 436"
      className="h-auto w-full select-none"
      role="img"
      aria-label="多代理团队协作与防冲突对比图：Claude Code 一文件一任务、四层寻址与跨会话安全红线 vs DeepSeek Harness 共享目录、DAG 依赖、串行事务加 CAS 乐观锁与写入范围预警"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        多成员协同两大难题：并发认领如何不互相覆盖？消息横向跨会话流动时如何守住用户授权边界？
      </text>

      {/* LEFT: Claude Code Agent Teams */}
      <rect x="16" y="54" width="436" height="370" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        Agent Teams：文件级任务锁 + 跨会话零信任
      </text>

      {/* File-per-Task */}
      <rect x="30" y="98" width="408" height="76" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="118" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        Team = 共享任务列表（一任务一 JSON 文件 + 双粒度锁）
      </text>
      <text x="44" y="138" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        每会话默认隐式团队；任务目录存 1.json、2.json 并双向维护 blocks / blockedBy
      </text>
      <text x="44" y="157" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        改单任务仅锁单文件；新建分配 ID 走目录级 .lock + .highwatermark 防复用
      </text>

      <line x1="234" y1="174" x2="234" y2="190" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* SendMessage 4-tier */}
      <rect x="30" y="194" width="408" height="84" rx="11" fill={ccSoft} />
      <text x="44" y="214" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        SendMessage 四层寻址（普通输出队友不可见，须显式发送）
      </text>
      {[
        { x: 42, w: 90, label: '队友名', desc: '同队点对点' },
        { x: 140, w: 90, label: '* 广播', desc: '全队线性开销' },
        { x: 238, w: 90, label: 'uds:', desc: '同机跨会话' },
        { x: 336, w: 90, label: 'bridge:', desc: '跨机远控会话' },
      ].map((t) => (
        <g key={t.label}>
          <rect x={t.x} y="224" width={t.w} height="44" rx="8" fill="var(--color-bg-surface)" />
          <text x={t.x + t.w / 2} y="242" textAnchor="middle" fill={cc} fontSize="9.5" fontWeight="800" fontFamily={MONO}>
            {t.label}
          </text>
          <text x={t.x + t.w / 2} y="259" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            {t.desc}
          </text>
        </g>
      ))}

      <line x1="234" y1="278" x2="234" y2="294" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Cross-Session Security */}
      <rect x="30" y="298" width="408" height="114" rx="11" fill={dangerSoft} stroke={danger} strokeWidth="1.2" />
      <text x="44" y="319" fill={danger} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        跨会话安全红线（距离越远，闸门越紧）+ 共享记忆防漏密
      </text>
      <text x="44" y="340" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        1. &lt;cross-session-message&gt; 绝不代表用户权威，拦截“跨会话权限洗白”
      </text>
      <text x="44" y="360" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        2. bridge: 跨机发送绑定不可绕过 safetyCheck（连 bypassPermissions 也须确认）
      </text>
      <text x="44" y="380" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        3. 团队记忆双向同步自动解冲突并跳过密钥；共享产出冲突时重新拉取对齐
      </text>
      <text x="44" y="399" fill={danger} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        防跨机提示注入横向传染：平级会话发来的请求始终按无用户授权评判
      </text>

      {/* RIGHT: DeepSeek Harness agent-team */}
      <rect x="468" y="54" width="436" height="370" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        agent-team：双锁 CAS 任务板与软协同
      </text>

      {/* DAG Dependency */}
      <rect x="482" y="98" width="408" height="76" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="118" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        持久化共享任务板（上限 256）+ DAG 前置依赖硬锁
      </text>
      <text x="496" y="138" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        根会话开启 Team 模式后激活；前置 blockedBy 未全完成时拒绝认领
      </text>
      <text x="496" y="157" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        创建与修改依赖时实时执行环检测（TEAM_TASK_DEPENDENCY_CYCLE）
      </text>

      <line x1="686" y1="174" x2="686" y2="190" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Dual Lock CAS */}
      <rect x="482" y="194" width="408" height="106" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="496" y="214" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        双锁防多人并发认领覆盖（同进程串行 + 版本号乐观锁）
      </text>

      <rect x="494" y="224" width="186" height="66" rx="9" fill="var(--color-bg-surface)" />
      <text x="504" y="242" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        第一把锁：串行事务链
      </text>
      <text x="504" y="260" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        journal.transact 串行排队
      </text>
      <text x="504" y="277" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        独占完成读、校验、追加写入
      </text>

      <rect x="692" y="224" width="186" height="66" rx="9" fill="var(--color-bg-surface)" />
      <text x="702" y="242" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        第二把锁：CAS 乐观锁
      </text>
      <text x="702" y="260" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        认领必带 expectedRevision
      </text>
      <text x="702" y="277" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        版本落后报 STALE 重读任务板
      </text>

      <line x1="686" y1="300" x2="686" y2="316" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Shared Checkout + WriteScopes */}
      <rect x="482" y="320" width="408" height="92" rx="11" fill={warnSoft} />
      <text x="496" y="341" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        共享同一工作目录 + writeScopes 路径重叠软预警
      </text>
      <text x="496" y="362" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        不开 Worktree：pending 或进行中任务与其他进行中任务路径重叠时软警告
      </text>
      <text x="496" y="382" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        仅 lead 可强制指派与改派；任务板状态变更不主动唤醒空闲队友
      </text>
      <text x="496" y="401" fill={warn} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        取舍：轻量化免去多份副本维护开销，重度并行改代码则更适合 Worktree 物理隔离
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.3 Dynamic Code Workflows: Pipeline vs Barrier & Two Runtimes (920 × 418)
   ========================================================================== */
export function DynamicWorkflowSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';

  return (
    <svg
      viewBox="0 0 920 418"
      className="h-auto w-full select-none"
      role="img"
      aria-label="动态代码工作流对比图：展示 parallel 同步屏障与 pipeline 无屏障流水线的耗时差异，并对比 Claude Code Dynamic Workflows 与 DeepSeek Harness workflow-ptc 运行时特性"
    >
      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        空间轴确定性扇出：模型写出编排脚本铺开数十上百子代理，默认用无屏障 pipeline 避免短板拖慢全局
      </text>

      {/* Top Plate: parallel vs pipeline visual timeline */}
      <rect x="16" y="54" width="888" height="142" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="75" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        核心并发语义：parallel() 屏障等待 vs pipeline() 无屏障流水线（两者共享 5 个核心原语与 StructuredOutput）
      </text>

      {/* Left Mini-Timeline: parallel barrier */}
      <rect x="30" y="84" width="420" height="100" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="102" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        parallel() 设屏障：总耗时 = 各阶段最慢任务之和
      </text>

      <text x="44" y="124" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        项 A
      </text>
      <rect x="74" y="113" width="66" height="15" rx="4" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
      <text x="107" y="123.5" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 1
      </text>
      <rect x="144" y="113" width="122" height="15" rx="4" fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth="0.8" strokeDasharray="3 3" />
      <text x="205" y="123.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={FONT}>
        空闲等待慢任务
      </text>
      <rect x="276" y="113" width="120" height="15" rx="4" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
      <text x="336" y="123.5" textAnchor="middle" fill={cc} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 2
      </text>

      <text x="44" y="148" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        项 B
      </text>
      <rect x="74" y="137" width="192" height="15" rx="4" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
      <text x="170" y="147.5" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 1（最慢任务）
      </text>
      <rect x="276" y="137" width="76" height="15" rx="4" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
      <text x="314" y="147.5" textAnchor="middle" fill={cc} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 2
      </text>

      {/* Barrier dashed line */}
      <line x1="271" y1="108" x2="271" y2="158" stroke={danger} strokeWidth="1.5" strokeDasharray="3 2" />
      <text x="44" y="174" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        适用场景：全量去重合并、零发现整轮跳过、或跨结果交叉比对
      </text>

      {/* Right Mini-Timeline: pipeline no barrier */}
      <rect x="470" y="84" width="420" height="100" rx="11" fill="var(--color-bg-surface)" />
      <text x="484" y="102" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        pipeline() 无屏障（默认）：总耗时 ≈ 最慢单条链
      </text>

      <text x="484" y="124" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        项 A
      </text>
      <rect x="514" y="113" width="66" height="15" rx="4" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
      <text x="547" y="123.5" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 1
      </text>
      <rect x="586" y="113" width="120" height="15" rx="4" fill={okSoft} stroke={ok} strokeWidth="0.9" />
      <text x="646" y="123.5" textAnchor="middle" fill={ok} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        立即进入阶段 2（提前完工）
      </text>

      <text x="484" y="148" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        项 B
      </text>
      <rect x="514" y="137" width="192" height="15" rx="4" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
      <text x="610" y="147.5" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 1（最慢任务）
      </text>
      <rect x="712" y="137" width="76" height="15" rx="4" fill={okSoft} stroke={ok} strokeWidth="0.9" />
      <text x="750" y="147.5" textAnchor="middle" fill={ok} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
        阶段 2
      </text>

      <text x="484" y="174" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        单点失败自动隔离为 null（跳过该项后续阶段），绝不拖垮整批执行
      </text>

      {/* BOTTOM LEFT: Claude Code Dynamic Workflows */}
      <rect x="16" y="208" width="436" height="198" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="219" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="233.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="234" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        Dynamic Workflows（ultracode）
      </text>

      <rect x="30" y="250" width="408" height="68" rx="10" fill="var(--color-bg-surface)" />
      <text x="44" y="270" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        硬护栏与叶子限制（防失控扇出）
      </text>
      <text x="44" y="289" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 并发上限 min(16, CPU 核数 - 2) · 单次 ≤ 4096 项 · 全程 ≤ 1000 代理
      </text>
      <text x="44" y="307" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 子代理摘除 Agent / Workflow / ScheduleWakeup，仅执行任务不可再扇出
      </text>

      <rect x="30" y="326" width="408" height="68" rx="10" fill={warnSoft} />
      <text x="44" y="346" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        3 项重型长跑增强（适配百级代理任务）
      </text>
      <text x="44" y="365" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • journal.jsonl 内容哈希断点续跑（禁用 Date.now / Math.random 保重放）
      </text>
      <text x="44" y="383" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • budget.remaining() 硬 Token 预算天花板 + isolation: &quot;worktree&quot; 写隔离
      </text>

      {/* BOTTOM RIGHT: DeepSeek Harness workflow-ptc */}
      <rect x="468" y="208" width="436" height="198" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="219" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="233.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="234" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        workflow-ptc（复用 PTC 沙箱底座）
      </text>

      <rect x="482" y="250" width="408" height="68" rx="10" fill="var(--color-bg-surface)" />
      <text x="496" y="270" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        统一沙箱与可插拔子代理后端
      </text>
      <text x="496" y="289" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 与 run_code 共享同一套 ptc-runtime-node 隔离进程与 OS 文件沙箱
      </text>
      <text x="496" y="307" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 通过 ctx.subagents 插座派发，可驱动本地 Spawn 或外部代理后端
      </text>

      <rect x="482" y="326" width="408" height="68" rx="10" fill={dshSoft} />
      <text x="496" y="346" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        轻量纯净执行与级联取消回收
      </text>
      <text x="496" y="365" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 同样限单次 4096 / 总计 1000 / 按核数限并发，注入 structured_output 校验
      </text>
      <text x="496" y="383" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 长跑不设总超时（仅限首段同步 5 秒）；中止时即时停进程并清空在途代理
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.4 Long-Horizon Autonomy, Scheduling & Background Fleet (920 × 436)
   ========================================================================== */
export function AutonomyRuntimeSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p06-auto-cc-${uid}`;
  const arrDSH = `p06-auto-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 436"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长任务自治与定时调度全景图：对比 Claude Code 的 /goal 独立裁判、/loop 排程与 /bg 后台守护进程，以及 DeepSeek Harness 的 plan-mode、jobs、goal-round-driver 防误烧护栏与宿主级 schedule"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        时间轴无人值守：让 Agent 跨轮次、跨小时甚至脱终端持续推进，同时堵死死循环与重启误消费风险
      </text>

      {/* LEFT: Claude Code Autonomy */}
      <rect x="16" y="54" width="436" height="370" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        /goal 裁判 · /loop 排程 · /bg 后台舰队
      </text>

      {/* /goal */}
      <rect x="30" y="98" width="408" height="86" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="44" y="118" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        /goal：会话级 Stop Hook + 独立无工具裁判
      </text>
      <text x="44" y="138" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        每轮结束后由高推理档评估器按 Schema 判 ok / false / impossible（带证据理由）
      </text>
      <text x="44" y="157" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        裁判无工具且不轻信主代理自称“做不到”，同时防止死循环与草率放弃
      </text>
      <text x="44" y="175" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        每轮进度写入会话记录 goal_status，全链路可回放
      </text>

      <line x1="234" y1="184" x2="234" y2="200" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* /loop */}
      <rect x="30" y="204" width="408" height="92" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="224" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        /loop：固定 CronCreate vs 自定节奏 ScheduleWakeup
      </text>
      <text x="44" y="244" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        固定间隔：会话内 Cron（不写盘、7 天过期），避开 :00/:30 整点并叠加抖动
      </text>
      <text x="44" y="263" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        自定节奏：按 5 分钟缓存 TTL 避开 300 秒踩坑（选 60–270 秒或 1200–1800 秒）
      </text>
      <text x="44" y="282" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        间隔 ≥ 1 小时或日级措辞先建议转云端 /schedule；禁短间隔轮询后台任务
      </text>

      <line x1="234" y1="296" x2="234" y2="312" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* /bg */}
      <rect x="30" y="316" width="408" height="96" rx="11" fill={warnSoft} />
      <text x="44" y="337" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        /bg 脱终端运行 + 按需本地守护进程（claude agents）
      </text>
      <text x="44" y="357" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        关终端继续运行；claude agents / attach / logs 管理多会话（与 resume 互斥）
      </text>
      <text x="44" y="376" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        守护进程按需启动、无任务自动退出，负责健康检查、崩溃重生与孤儿收养
      </text>
      <text x="44" y="395" fill={warn} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        交付红线：允许提交代码并创建 Draft PR，严禁直推 main / force-push / 合并
      </text>

      {/* RIGHT: DeepSeek Harness Autonomy */}
      <rect x="468" y="54" width="436" height="370" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        5 个正交模块统一接入收件箱
      </text>

      {/* plan-mode, todo, jobs */}
      <rect x="482" y="98" width="408" height="86" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="118" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        前期规划与后台任务：plan-mode · todo · ctx.jobs
      </text>
      <text x="496" y="138" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        plan-mode：软引导出 Markdown 方案并走审批闭环，不私自裁剪写文件工具
      </text>
      <text x="496" y="157" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        todo_write 跨轮投影待办清单；ctx.jobs 跑长耗时任务，按会话严格隔离
      </text>
      <text x="496" y="175" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        所有状态均为事件日志投影，压缩或会话恢复后完整保留
      </text>

      <line x1="686" y1="184" x2="686" y2="200" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* goal-round-driver */}
      <rect x="482" y="204" width="408" height="102" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="496" y="224" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        goal-round-driver：全树空闲续行（无独立评估器）+ 三道刹车
      </text>
      <text x="496" y="244" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        仅当主代理与下属全部子代理均空闲且目标活跃，才往收件箱投递 &lt;goal_round&gt;
      </text>
      <text x="496" y="263" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        1. 人类新消息绝对优先让行 · 2. 达轮次上限 / Token 上限 / 写入失败立刻刹车
      </text>
      <text x="496" y="283" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>
        3. 重启 / 恢复 / fork 后自动续行一律默认关闭，须人工重新授权才继续
      </text>
      <text x="496" y="298" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        彻底杜绝宿主机重启后半夜无人看管持续消耗 API 账单
      </text>

      <line x1="686" y1="306" x2="686" y2="322" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* schedule */}
      <rect x="482" y="326" width="408" height="86" rx="11" fill={okSoft} />
      <text x="496" y="347" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        宿主级 schedule：跨天定时巡检与防补跑雪崩
      </text>
      <text x="496" y="367" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        支持 cron / rrule / every，到期投递普通收件箱消息（复用主循环与冷恢复）
      </text>
      <text x="496" y="386" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        3 种目标：session / new_once / new（≥60 秒防误配）；带 expectedUpdatedAt 防覆盖
      </text>
      <text x="496" y="403" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        宿主机关机错过多次触发时，重启后仅补跑最近 1 次，避免瞬间触发雪崩
      </text>
    </svg>
  );
}
