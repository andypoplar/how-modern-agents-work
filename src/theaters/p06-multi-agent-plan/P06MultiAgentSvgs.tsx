import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type SubagentScene = 'spawn-fork' | 'isolation' | 'limits';
export type WorkflowScene = 'pipeline' | 'reliability';
export type AutonomyScene = 'goal' | 'schedule' | 'fleet';

/* ==========================================================================
   12.1 Multi-Agent Patterns & Selection Map — Direct Full Plate (920 × 456)
   ========================================================================== */
export function MultiAgentSpectrumSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const muted = 'var(--color-text-muted)';

  const arrId = `p06-m1-arr-${uid}`;

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="4 种常见多 Agent 协作模式总览图：展示子 Agent 委派、协调器模式、平级团队协作与脚本批量工作流的适用场景、风险与逐级升级路线"
    >
      <defs>
        <marker id={arrId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
      </defs>

      <rect x="16" y="10" width="888" height="34" rx="11" fill={accentSoft} />
      <text x="460" y="31" textAnchor="middle" fill={accent} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        4 种常见多 Agent 协作模式：先保上下文干净，再按任务规模逐级加分工与批量并发
      </text>

      {[
        {
          x: 16,
          code: '模式 1',
          title: '子 Agent 委派',
          sub: 'Subagent (主从结构)',
          tone: dsh,
          soft: dshSoft,
          owner: '主模型临场派活',
          use: '隔绝排查日志、并行搜索、复用缓存',
          risk: '无限嵌套与槽位死锁',
        },
        {
          x: 241,
          code: '模式 2',
          title: '协调器模式',
          sub: 'Coordinator (只分工不写码)',
          tone: cc,
          soft: ccSoft,
          owner: '主模型只拆分与汇总',
          use: '跨模块研究→汇总→分文件实施→验证',
          risk: '转述丢细节与被旧思路带偏',
        },
        {
          x: 466,
          code: '模式 3',
          title: '平级团队协作',
          sub: 'Agent Teams (共享任务板)',
          tone: warn,
          soft: warnSoft,
          owner: 'Lead 牵头 + 成员自领',
          use: '多人分工协作、跨会话/跨机配合',
          risk: '抢单覆盖、写冲突与跨会话绕权',
        },
        {
          x: 691,
          code: '模式 4',
          title: '脚本批量工作流',
          sub: 'Workflow / workflow-ptc',
          tone: ok,
          soft: okSoft,
          owner: '模型写一次 JS 脚本',
          use: '全仓批量审计、迁移与多角度复核',
          risk: '阶段干等慢任务与预算超支',
        },
      ].map((col, idx) => (
        <g key={col.code}>
          <rect x={col.x} y="56" width="213" height="264" rx="16" fill="var(--color-bg-nested)" />
          <rect x={col.x + 14} y="70" width="54" height="20" rx="10" fill={col.soft} />
          <text x={col.x + 41} y="83.5" textAnchor="middle" fill={col.tone} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {col.code}
          </text>
          <text x={col.x + 76} y="84" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
            {col.title}
          </text>
          <text x={col.x + 14} y="104" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={MONO}>
            {col.sub}
          </text>

          {/* Mini Topology Diagram */}
          <rect x={col.x + 14} y="114" width="185" height="72" rx="11" fill="var(--color-bg-surface)" />
          {idx === 0 && (
            <>
              <rect x={col.x + 78} y="122" width="56" height="20" rx="6" fill={dshSoft} stroke={dsh} strokeWidth="1" />
              <text x={col.x + 106} y="135.5" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="800" fontFamily={FONT}>主 Agent</text>
              <line x1={col.x + 94} y1="142" x2={col.x + 62} y2="160" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrId})`} />
              <line x1={col.x + 118} y1="142" x2={col.x + 150} y2="160" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrId})`} />
              <rect x={col.x + 28} y="162" width="66" height="19" rx="5" fill="var(--color-bg-nested)" />
              <text x={col.x + 61} y="174.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Spawn 空白</text>
              <rect x={col.x + 118} y="162" width="66" height="19" rx="5" fill="var(--color-bg-nested)" />
              <text x={col.x + 151} y="174.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Fork 复用</text>
            </>
          )}
          {idx === 1 && (
            <>
              <rect x={col.x + 56} y="121" width="100" height="20" rx="6" fill={ccSoft} stroke={cc} strokeWidth="1" />
              <text x={col.x + 106} y="134.5" textAnchor="middle" fill={cc} fontSize="8.4" fontWeight="800" fontFamily={FONT}>协调器（无读写）</text>
              <line x1={col.x + 82} y1="141" x2={col.x + 52} y2="160" stroke={cc} strokeWidth="1.2" />
              <line x1={col.x + 106} y1="141" x2={col.x + 106} y2="160" stroke={cc} strokeWidth="1.2" />
              <line x1={col.x + 130} y1="141" x2={col.x + 160} y2="160" stroke={cc} strokeWidth="1.2" />
              <rect x={col.x + 26} y="161" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
              <text x={col.x + 50} y="173.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>研究</text>
              <rect x={col.x + 82} y="161" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
              <text x={col.x + 106} y="173.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>实施</text>
              <rect x={col.x + 138} y="161" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
              <text x={col.x + 162} y="173.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>验证</text>
            </>
          )}
          {idx === 2 && (
            <>
              <rect x={col.x + 48} y="120" width="116" height="19" rx="5" fill={warnSoft} stroke={warn} strokeWidth="1" />
              <text x={col.x + 106} y="132.5" textAnchor="middle" fill={warn} fontSize="8.2" fontWeight="800" fontFamily={FONT}>共享任务板 (DAG + 锁)</text>
              <rect x={col.x + 24} y="154" width="48" height="24" rx="6" fill="var(--color-bg-nested)" />
              <text x={col.x + 48} y="169.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.2" fontWeight="700" fontFamily={FONT}>Lead</text>
              <rect x={col.x + 84} y="154" width="46" height="24" rx="6" fill="var(--color-bg-nested)" />
              <text x={col.x + 107} y="169.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>成员 A</text>
              <rect x={col.x + 142} y="154" width="46" height="24" rx="6" fill="var(--color-bg-nested)" />
              <text x={col.x + 165} y="169.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>成员 B</text>
              <line x1={col.x + 72} y1="166" x2={col.x + 84} y2="166" stroke={warn} strokeWidth="1.2" />
              <line x1={col.x + 130} y1="166" x2={col.x + 142} y2="166" stroke={warn} strokeWidth="1.2" />
            </>
          )}
          {idx === 3 && (
            <>
              <rect x={col.x + 24} y="121" width="60" height="58" rx="6" fill={okSoft} stroke={ok} strokeWidth="1" />
              <text x={col.x + 54} y="146" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={FONT}>JS 脚本</text>
              <text x={col.x + 54} y="162" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.6" fontFamily={MONO}>pipeline()</text>
              <line x1={col.x + 84} y1="136" x2={col.x + 108} y2="136" stroke={ok} strokeWidth="1.2" />
              <line x1={col.x + 84} y1="150" x2={col.x + 108} y2="150" stroke={ok} strokeWidth="1.2" />
              <line x1={col.x + 84} y1="164" x2={col.x + 108} y2="164" stroke={ok} strokeWidth="1.2" />
              <rect x={col.x + 110} y="126" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
              <text x={col.x + 148} y="136.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>Worker #1..N</text>
              <rect x={col.x + 110} y="144" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
              <text x={col.x + 148} y="154.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>JSON Schema</text>
              <rect x={col.x + 110} y="162" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
              <text x={col.x + 148} y="172.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>单点容错 null</text>
            </>
          )}

          <text x={col.x + 14} y="206" fill="var(--color-text-muted)" fontSize="8.1" fontWeight="700" fontFamily={FONT}>谁管流程</text>
          <text x={col.x + 14} y="221" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>{col.owner}</text>

          <text x={col.x + 14} y="242" fill="var(--color-text-muted)" fontSize="8.1" fontWeight="700" fontFamily={FONT}>典型场景</text>
          <text x={col.x + 14} y="257" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>{col.use}</text>

          <rect x={col.x + 14} y="272" width="185" height="36" rx="8" fill={dangerSoft} />
          <text x={col.x + 22} y="287" fill={danger} fontSize="7.9" fontWeight="800" fontFamily={FONT}>核心工程风险</text>
          <text x={col.x + 22} y="301" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>{col.risk}</text>
        </g>
      ))}

      {/* Bottom: Escalation Trigger & 3 Independent Dimensions */}
      <rect x="16" y="332" width="888" height="114" rx="14" fill="var(--color-bg-nested)" />
      <text x="34" y="354" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        从单 Agent 逐级升级的触发信号（撞到哪个瓶颈，再加哪一层）
      </text>

      {[
        { x: 34, w: 196, tag: '单 Agent 够用', desc: '小改动、上下文明晰', tone: muted, soft: 'var(--color-bg-surface)' },
        { x: 250, w: 204, tag: '升级模式 1', desc: '日志塞满窗 → Spawn；续长聊 → Fork', tone: dsh, soft: dshSoft },
        { x: 474, w: 204, tag: '升级模式 2/3', desc: '跨模块协同、需先汇总或抢单分工', tone: cc, soft: ccSoft },
        { x: 698, w: 190, tag: '升级模式 4', desc: '50+ 同类批量任务改写脚本跑', tone: ok, soft: okSoft },
      ].map((step, i) => (
        <g key={step.tag}>
          <rect x={step.x} y="364" width={step.w} height="42" rx="9" fill={step.soft} />
          <text x={step.x + 12} y="381" fill={step.tone} fontSize="8.6" fontWeight="800" fontFamily={FONT}>{step.tag}</text>
          <text x={step.x + 12} y="397" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>{step.desc}</text>
          {i < 3 && (
            <line x1={step.x + step.w + 2} y1="385" x2={step.x + step.w + 16} y2="385" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrId})`} />
          )}
        </g>
      ))}

      <text x="34" y="429" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        三个独立维度可按需叠加：① 横向并行分工（12.2–12.6）  ·  ② 先规划与跨轮自动续跑（12.3, 12.7）  ·  ③ /bg 脱离终端后台运行（12.7）
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.2 Subagent Delegation: Spawn/Fork, Isolation & Deadlock Guard (920 × 396)
   ========================================================================== */
export function SubagentDelegationSvg({ scene }: { scene: SubagentScene }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrOk = `p06-s2-ok-${uid}`;
  const arrDanger = `p06-s2-danger-${uid}`;
  const arrCC = `p06-s2-cc-${uid}`;
  const arrDSH = `p06-s2-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 396"
      className="h-auto w-full select-none"
      role="img"
      aria-label="子 Agent 委派图解：展示空白启动与分叉复用前缀缓存、状态隔离与 4 层工具过滤、以及防死锁上限与按需恢复"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {scene === 'spawn-fork' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
          <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            Spawn（空白隔噪声）vs Fork（逐字节复用父级前缀命中 KV Cache）的底层构造差异
          </text>

          {/* Left: Blank Spawn */}
          <rect x="16" y="56" width="436" height="326" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="88" height="22" rx="11" fill={ccSoft} />
          <text x="76" y="84.5" textAnchor="middle" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            Spawn · 空白
          </text>
          <text x="130" y="85" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            全新上下文：隔离检索噪声，可切模型与预设
          </text>

          <rect x="32" y="106" width="404" height="50" rx="10" fill="var(--color-bg-surface)" />
          <text x="46" y="126" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>请求结构（冷启动，不带父级对话）</text>
          <text x="46" y="144" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={MONO}>
            [角色 System Prompt] + [过滤后工具池] + [完整任务指令]
          </text>

          <rect x="32" y="168" width="194" height="94" rx="11" fill={ccSoft} />
          <text x="44" y="188" fill={cc} fontSize="9.3" fontWeight="800" fontFamily={FONT}>Claude Code 内建角色</text>
          <text x="44" y="207" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• Explore：只读 + 外部 Haiku</text>
          <text x="44" y="224" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>  omitClaudeMd 省 5–15 Gtok/周</text>
          <text x="44" y="241" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• Plan：只读 + 继承父级模型</text>
          <text x="44" y="255" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• general-purpose：全工具</text>

          <rect x="240" y="168" width="196" height="94" rx="11" fill={dshSoft} />
          <text x="252" y="188" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>DeepSeek Harness 6 后端</text>
          <text x="252" y="207" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• 进程内：spawn / fork</text>
          <text x="252" y="224" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• 进程外一次性：dsh-sdk / acp</text>
          <text x="252" y="241" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>• 跨生态桥接：claude-code</text>
          <text x="252" y="255" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>  与 codex（统一后端接口）</text>

          <rect x="32" y="276" width="404" height="92" rx="10" fill="var(--color-bg-surface)" />
          <text x="46" y="296" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
            同步与异步两条回传路径（默认后台非阻塞）
          </text>
          <text x="46" y="316" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 同步：阻塞等待，仅回传最终文本为 tool_result（超 120s 自动转后台）
          </text>
          <text x="46" y="335" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 异步：立刻返回 taskId；完工发 &lt;task-notification&gt; 并防重复通知
          </text>
          <text x="46" y="354" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 安全检查：CC 回传前可过安全分类器，防子级带入恶意提示
          </text>

          {/* Right: Context Fork */}
          <rect x="468" y="56" width="436" height="326" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="88" height="22" rx="11" fill={dshSoft} />
          <text x="528" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            Fork · 分叉
          </text>
          <text x="582" y="85" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            逐字节锁定父级前缀：本质是 Prompt Cache 优化
          </text>

          <rect x="484" y="106" width="404" height="100" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
          <text x="498" y="125" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
            所有 Fork 子级共享的逐字节一致前缀（命中热 KV Cache）
          </text>
          <rect x="498" y="135" width="120" height="28" rx="6" fill="var(--color-bg-nested)" />
          <text x="558" y="153" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.3" fontWeight="700" fontFamily={FONT}>父级系统提示词</text>
          <rect x="626" y="135" width="108" height="28" rx="6" fill="var(--color-bg-nested)" />
          <text x="680" y="153" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.3" fontWeight="700" fontFamily={FONT}>锁定同工具定义</text>
          <rect x="742" y="135" width="132" height="28" rx="6" fill="var(--color-bg-nested)" />
          <text x="808" y="153" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.3" fontWeight="700" fontFamily={FONT}>克隆父历史前缀</text>

          <text x="498" y="182" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
            • CC：克隆父 assistant + 统一占位 tool_result + 克隆替换状态保缓存
          </text>
          <text x="498" y="197" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
            • DSH：截断至父上一已完成轮次（防 tool_use 断裂）+ 禁换预设
          </text>

          <line x1="600" y1="206" x2="582" y2="230" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />
          <line x1="772" y1="206" x2="790" y2="230" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="484" y="234" width="194" height="44" rx="9" fill={okSoft} />
          <text x="581" y="253" textAnchor="middle" fill={ok} fontSize="9" fontWeight="800" fontFamily={FONT}>Fork A 末尾指令</text>
          <text x="581" y="269" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>仅此文本不同：检查鉴权漏洞</text>

          <rect x="694" y="234" width="194" height="44" rx="9" fill={okSoft} />
          <text x="791" y="253" textAnchor="middle" fill={ok} fontSize="9" fontWeight="800" fontFamily={FONT}>Fork B 末尾指令</text>
          <text x="791" y="269" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>仅此文本不同：检查测试覆盖</text>

          <rect x="484" y="290" width="404" height="78" rx="10" fill="var(--color-bg-surface)" />
          <text x="498" y="310" fill={warn} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
            防递归 Fork 与权限冒泡（保留工具定义但运行时拦截）
          </text>
          <text x="498" y="330" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • CC 保留 AgentTool 保缓存一致，运行时靠 querySource + 消息标记防递归
          </text>
          <text x="498" y="349" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • permissionMode: &apos;bubble&apos; 审批冒泡回父终端；工具说明按继承态切换
          </text>
        </>
      )}

      {scene === 'isolation' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={ccSoft} />
          <text x="460" y="31" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            隔离底座：4 层工具过滤流水线 + createSubagentContext() 默认全隔离状态表
          </text>

          {/* Left: 4-Layer Tool Filter Pipeline */}
          <rect x="16" y="56" width="424" height="326" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            4 层工具过滤流水线（filterToolsForAgent）
          </text>
          <text x="34" y="97" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            独立于父级重新组装工具池，即使自定义角色写空黑名单仍受前三层约束
          </text>

          {[
            { y: 112, tag: 'L1 禁流程控制', title: '去掉只能由主 Agent 用的工具', desc: 'TaskOutput / EnterPlanMode / ExitPlanMode / AskUserQuestion / TaskStop', tone: danger, soft: dangerSoft },
            { y: 170, tag: 'L2 自定义角色限制', title: '给项目自定义角色加额外限制', desc: '来自 .claude/agents/*.md 的自定义角色自动叠加额外安全过滤', tone: warn, soft: warnSoft },
            { y: 228, tag: 'L3 异步白名单', title: '后台无终端仅放行安全工具', desc: '白名单放行 Read / Grep / Glob / Edit / Write / Bash / Skill 与 mcp__*', tone: cc, soft: ccSoft },
            { y: 286, tag: 'L4 角色专属过滤', title: '按角色职责去掉多余工具', desc: '如 Explore / Plan 排除 FileEdit / FileWrite / Agent，防止越权与递归', tone: dsh, soft: dshSoft },
          ].map((layer, idx) => (
            <g key={layer.tag}>
              <rect x="32" y={layer.y} width="392" height="46" rx="9" fill="var(--color-bg-surface)" />
              <rect x="42" y={layer.y + 6} width="106" height="18" rx="9" fill={layer.soft} />
              <text x="95" y={layer.y + 18} textAnchor="middle" fill={layer.tone} fontSize="8.2" fontWeight="800" fontFamily={FONT}>
                {layer.tag}
              </text>
              <text x="156" y={layer.y + 18} fill="var(--color-text-primary)" fontSize="8.6" fontWeight="700" fontFamily={FONT}>
                {layer.title}
              </text>
              <text x="44" y={layer.y + 37} fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
                {layer.desc}
              </text>
              {idx < 3 && (
                <line x1="228" y1={layer.y + 46} x2="228" y2={layer.y + 56} stroke={cc} strokeWidth="1.3" markerEnd={`url(#${arrCC})`} />
              )}
            </g>
          ))}

          <rect x="32" y="340" width="392" height="28" rx="8" fill={okSoft} />
          <text x="228" y="358" textAnchor="middle" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            例外：进程内队友额外获发 Agent + Task* + SendMessage 协调工具
          </text>

          {/* Right: Context Isolation Table */}
          <rect x="456" y="56" width="448" height="326" rx="16" fill="var(--color-bg-nested)" />
          <text x="474" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            createSubagentContext() 状态隔离表（默认全隔离）
          </text>
          <text x="474" y="97" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            所有可变状态默认隔离或克隆，只有必须回收资源的句柄显式共享
          </text>

          {[
            { y: 112, field: 'readFileState', mode: '克隆副本', tone: dsh, soft: dshSoft, reason: '防子级读文件污染父级新鲜度缓存' },
            { y: 152, field: 'abortController', mode: 'WeakRef 子控', tone: ok, soft: okSoft, reason: '父停→子停单向传播；子崩不连累父' },
            { y: 192, field: 'getAppState', mode: '包装禁弹窗', tone: warn, soft: warnSoft, reason: '后台强制禁用权限确认弹窗' },
            { y: 232, field: 'setAppState', mode: '默认 no-op', tone: danger, soft: dangerSoft, reason: '防并行子级写乱父级 UI' },
            { y: 272, field: 'setAppStateForTasks', mode: '始终共享', tone: cc, soft: ccSoft, reason: '登记到根 store 防孤儿进程' },
            { y: 312, field: 'contentReplacement', mode: '克隆非新建', tone: dsh, soft: dshSoft, reason: 'Fork 同步父替换决策保缓存' },
          ].map((row) => (
            <g key={row.field}>
              <rect x="472" y={row.y} width="416" height="32" rx="8" fill="var(--color-bg-surface)" />
              <text x="482" y={row.y + 20} fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={MONO}>
                {row.field}
              </text>
              <rect x="614" y={row.y + 6} width="78" height="20" rx="10" fill={row.soft} />
              <text x="653" y={row.y + 19.5} textAnchor="middle" fill={row.tone} fontSize="8.2" fontWeight="800" fontFamily={FONT}>
                {row.mode}
              </text>
              <text x="700" y={row.y + 20} fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
                {row.reason}
              </text>
            </g>
          ))}

          <text x="474" y="366" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={MONO}>
            + queryTracking: {'{ chainId: UUID, depth: parent + 1 }'} 链路追踪与深度防护
          </text>
        </>
      )}

      {scene === 'limits' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
          <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            容量上限与按需恢复：为什么名额满了必须直接拒绝（绝不排队），以及完工退出后如何单独唤醒
          </text>

          {/* Left: Deadlock when queueing */}
          <rect x="16" y="56" width="436" height="326" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="112" height="22" rx="11" fill={dangerSoft} />
          <text x="88" y="84.5" textAnchor="middle" fill={danger} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
            排队引发环形死锁
          </text>
          <text x="154" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            共享容量池 8 / 8 已满（根不占名额）
          </text>

          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect
                x={32 + i * 51}
                y="108"
                width="45"
                height="24"
                rx="6"
                fill={i === 0 ? dangerSoft : 'var(--color-bg-surface)'}
                stroke={i === 0 ? danger : 'var(--color-border-strong)'}
                strokeWidth={i === 0 ? '1.3' : '0.8'}
              />
              <text
                x={32 + i * 51 + 22.5}
                y="123.5"
                textAnchor="middle"
                fill={i === 0 ? danger : 'var(--color-text-secondary)'}
                fontSize="8.4"
                fontWeight="700"
                fontFamily={MONO}
              >
                {i === 0 ? '子 A' : `槽${i + 1}`}
              </text>
            </g>
          ))}

          <rect x="36" y="158" width="166" height="70" rx="11" fill={dangerSoft} stroke={danger} strokeWidth="1.2" />
          <text x="119" y="180" textAnchor="middle" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>子 Agent A（占槽 1）</text>
          <text x="119" y="198" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>派生孙子 B 后挂起等待</text>
          <text x="119" y="215" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>需等 B 完成才释放槽 1</text>

          <rect x="266" y="158" width="166" height="70" rx="11" fill={warnSoft} stroke={warn} strokeWidth="1.2" />
          <text x="349" y="180" textAnchor="middle" fill={warn} fontSize="9.6" fontWeight="800" fontFamily={FONT}>孙子 B（等待队列）</text>
          <text x="349" y="198" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>8 个槽位全满无法启动</text>
          <text x="349" y="215" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>需等槽 1 释放才能进场</text>

          <path d="M 202 178 Q 234 162 262 178" fill="none" stroke={danger} strokeWidth="1.6" markerEnd={`url(#${arrDanger})`} />
          <text x="234" y="162" textAnchor="middle" fill={danger} fontSize="8.2" fontWeight="700" fontFamily={FONT}>等 B 完工</text>
          <path d="M 266 208 Q 234 224 206 208" fill="none" stroke={danger} strokeWidth="1.6" markerEnd={`url(#${arrDanger})`} />
          <text x="234" y="236" textAnchor="middle" fill={danger} fontSize="8.2" fontWeight="700" fontFamily={FONT}>等 A 腾槽</text>

          <rect x="32" y="256" width="404" height="110" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="278" fill={ok} fontSize="9.5" fontWeight="800" fontFamily={FONT}>DeepSeek Harness 两道上限防死锁</text>
          <text x="46" y="299" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • maxDepth（默认 1）：仅允许根 lead 派直接子级，防止无节制多层嵌套
          </text>
          <text x="46" y="318" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • maxActiveSubagents（默认 8）：满额立即返回 ACTIVATION_LIMIT_REACHED
          </text>
          <text x="46" y="337" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • 绝不排队等待，倒逼模型先结算已完成任务或复用已有子级
          </text>
          <text x="46" y="355" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={MONO}>
            层级命名：lead → reviewer → reviewer/checker（同级不重名就全局唯一）
          </text>

          {/* Right: On-Demand Resume */}
          <rect x="468" y="56" width="436" height="326" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="118" height="22" rx="11" fill={dshSoft} />
          <text x="543" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
            单节点按需恢复
          </text>
          <text x="612" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            完工退内存还名额，追问时单独唤醒
          </text>

          <rect x="484" y="108" width="122" height="58" rx="10" fill={okSoft} />
          <text x="545" y="131" textAnchor="middle" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>1. 完工退出内存</text>
          <text x="545" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>归还槽位，日志已落盘</text>

          <line x1="606" y1="137" x2="624" y2="137" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

          <rect x="628" y="108" width="122" height="58" rx="10" fill={dshSoft} />
          <text x="689" y="131" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>2. 收到 send_message</text>
          <text x="689" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>休眠时可先换模型</text>

          <line x1="750" y1="137" x2="768" y2="137" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="772" y="108" width="116" height="58" rx="10" fill="var(--color-bg-surface)" stroke={ok} strokeWidth="1.1" />
          <text x="830" y="131" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={FONT}>3. 单独恢复该节点</text>
          <text x="830" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>中间父级无需唤醒</text>

          <rect x="484" y="184" width="404" height="182" rx="12" fill="var(--color-bg-surface)" />
          <text x="498" y="206" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            基于持久会话日志的低成本生命周期
          </text>
          <text x="498" y="229" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            • 每个本地 spawn / fork 子级都写独立会话日志，完工且无待处理消息即休眠
          </text>
          <text x="498" y="251" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            • 休眠态不占内存也不占 8 个活跃名额，整棵树可积累数十个历史子级
          </text>
          <text x="498" y="273" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            • 需要补充审查时发一条 send_message，重放该节点日志恢复上下文接着做
          </text>
          <text x="498" y="295" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            • 相比常驻内存的 Worker，大幅降低长会话内存占用并避免槽位闲置占满
          </text>
          <rect x="498" y="314" width="376" height="36" rx="8" fill={dshSoft} />
          <text x="686" y="336" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            进程外后端（SDK / ACP / CC / Codex）为一次性执行，不支持完工后再追问恢复
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.3 Plan Mode & Coordinator — Direct Two-Tier Plate (920 × 474)
   ========================================================================== */
export function PlanCoordinatorSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p06-s3-cc-${uid}`;
  const arrOk = `p06-s3-ok-${uid}`;
  const arrWarn = `p06-s3-warn-${uid}`;

  return (
    <svg
      viewBox="0 0 920 474"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Plan 模式与 Coordinator 协调器双层总览图：上半展示先审方案再执行的两阶段关卡与两家路线，下半展示协调器四阶段分工、Continue/Spawn 决策与共享草稿目录"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
      </defs>

      {/* Tier 1: Plan Mode */}
      <rect x="16" y="10" width="888" height="202" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="22" width="122" height="20" rx="10" fill={ccSoft} />
      <text x="93" y="35.5" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>上半 · Plan 模式</text>
      <text x="164" y="36" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        先审完整方案再放开改代码（CC 切权限模式 vs DSH 提示词软约束）
      </text>

      <rect x="32" y="54" width="174" height="58" rx="10" fill={dshSoft} stroke={dsh} strokeWidth="1" />
      <text x="119" y="74" textAnchor="middle" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={FONT}>1. 进入规划模式</text>
      <text x="119" y="90" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>/plan · 记下 prePlanMode</text>
      <text x="119" y="103" textAnchor="middle" fill="var(--color-text-muted)" fontSize="7.8" fontFamily={FONT}>或写 plan/mode 事件</text>

      <line x1="206" y1="83" x2="228" y2="83" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="232" y="54" width="194" height="58" rx="10" fill="var(--color-bg-surface)" />
      <text x="329" y="74" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="800" fontFamily={FONT}>2. 只读调研 + 写方案</text>
      <text x="329" y="90" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>派 Explore / Plan 摸清代码</text>
      <text x="329" y="103" textAnchor="middle" fill="var(--color-text-muted)" fontSize="7.8" fontFamily={MONO}>CC 仅可写 plans/{'{slug}'}.md</text>

      <line x1="426" y1="83" x2="448" y2="83" stroke={warn} strokeWidth="1.5" markerEnd={`url(#${arrWarn})`} />

      <rect x="452" y="54" width="194" height="58" rx="10" fill={warnSoft} stroke={warn} strokeWidth="1.1" />
      <text x="549" y="74" textAnchor="middle" fill={warn} fontSize="9.1" fontWeight="800" fontFamily={FONT}>3. ExitPlanMode 审批</text>
      <text x="549" y="90" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>用户弹窗 / 队长信箱审阅</text>
      <text x="549" y="103" textAnchor="middle" fill={warn} fontSize="7.8" fontWeight="700" fontFamily={FONT}>打回 → 带意见回到步骤 2</text>

      <line x1="646" y1="83" x2="668" y2="83" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

      <rect x="672" y="54" width="214" height="58" rx="10" fill={okSoft} stroke={ok} strokeWidth="1.1" />
      <text x="779" y="74" textAnchor="middle" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>4. 恢复权限并按方案实施</text>
      <text x="779" y="90" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>还原原模式与临时禁用的规则</text>
      <text x="779" y="103" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>批准方案注入 tool_result</text>

      {/* Plan Two-Vendor Strip */}
      <rect x="32" y="124" width="418" height="74" rx="10" fill={ccSoft} />
      <text x="46" y="144" fill={cc} fontSize="9.1" fontWeight="800" fontFamily={FONT}>Claude Code：切入只读权限模式</text>
      <text x="46" y="164" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• 非 auto 进且开 plan-auto 时，临时禁用 Bash / python / node / agent(*) 放行</text>
      <text x="46" y="183" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• 探索期只留计划文件可写，审批通过后精确还原原权限</text>

      <rect x="466" y="124" width="420" height="74" rx="10" fill={dshSoft} />
      <text x="480" y="144" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={FONT}>DeepSeek Harness：提示词软约束（职责分开）</text>
      <text x="480" y="164" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• 只注入 plan:policy 与 exit_plan_mode，不私自禁底层读写工具</text>
      <text x="480" y="183" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• 硬只读由 OS 沙箱独立把关；状态靠事件落盘，重启/Fork/压缩不丢失</text>

      {/* Tier 2: Coordinator Mode */}
      <rect x="16" y="226" width="888" height="238" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="238" width="136" height="20" rx="10" fill={okSoft} />
      <text x="100" y="251.5" textAnchor="middle" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>下半 · 协调器模式</text>
      <text x="178" y="252" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        移掉主 Agent 读写工具（只留 Agent / SendMessage / TaskStop），强制四阶段分工
      </text>

      {[
        { x: 32, step: '① 研究', mode: '自由并行', tone: dsh, soft: dshSoft, desc1: '并行派只读 Worker 查代码', desc2: '原始发现写入共享草稿目录' },
        { x: 248, step: '② 汇总', mode: '协调器串行', tone: cc, soft: ccSoft, desc1: '自己读懂发现、定位行号根因', desc2: '禁用“根据你的发现去改”' },
        { x: 464, step: '③ 实施', mode: '按文件串行', tone: warn, soft: warnSoft, desc1: '不同文件并行，同文件串行', desc2: '写清完整指令或开 Worktree' },
        { x: 680, step: '④ 验证', mode: '独立新视角', tone: ok, soft: okSoft, desc1: 'Spawn 全新 Worker 跑真测试', desc2: '证明有效而非只看改没改' },
      ].map((p, i) => (
        <g key={p.step}>
          <rect x={p.x} y="270" width="204" height="86" rx="10" fill="var(--color-bg-surface)" />
          <text x={p.x + 12} y="290" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>{p.step}</text>
          <rect x={p.x + 68} y="277" width="76" height="18" rx="9" fill={p.soft} />
          <text x={p.x + 106} y="289.5" textAnchor="middle" fill={p.tone} fontSize="8" fontWeight="800" fontFamily={FONT}>{p.mode}</text>
          <text x={p.x + 12} y="316" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• {p.desc1}</text>
          <text x={p.x + 12} y="338" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>• {p.desc2}</text>
          {i < 3 && (
            <line x1={p.x + 204} y1="313" x2={p.x + 214} y2="313" stroke={cc} strokeWidth="1.4" markerEnd={`url(#${arrCC})`} />
          )}
        </g>
      ))}

      {/* Bottom Two Boxes inside Coordinator Tier */}
      <rect x="32" y="370" width="420" height="80" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="390" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        Continue（续用）vs Spawn（重开）+ Scratchpad 草稿目录
      </text>
      <text x="46" y="410" fill={ok} fontSize="8.3" fontWeight="700" fontFamily={FONT}>
        Continue：文件已在原上下文 / 修单测报错；Spawn：独立验证 / 上次改错防带偏
      </text>
      <text x="46" y="431" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        共享草稿目录（Scratchpad）：Worker 免弹窗直接读写发现，减少转述丢细节
      </text>

      <rect x="466" y="370" width="420" height="80" rx="10" fill="var(--color-bg-surface)" />
      <text x="480" y="390" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        Swarm 3 种后端自动选择（Tmux &gt; iTerm2 &gt; InProcess）
      </text>
      <text x="480" y="410" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        • InProcess 用 AsyncLocalStorage 隔开身份与中止，复用无状态 API/MCP 连接
      </text>
      <text x="480" y="431" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        • 统一接口分 terminate（优雅退）与 kill（立即停），权限经 Leader 终端或信箱
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.4 Agent Teams: Task Board Locking & File Isolation — Direct Plate (920 × 474)
   ========================================================================== */
export function TeamTaskboardSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrOk = `p06-s4-ok-${uid}`;
  const arrDanger = `p06-s4-danger-${uid}`;

  return (
    <svg
      viewBox="0 0 920 474"
      className="h-auto w-full select-none"
      role="img"
      aria-label="平级团队协作任务板与文件隔离双层总览图：上半对比一任务一文件两档锁与串行事务加乐观锁，下半对比 Git Worktree 独立目录与共享目录路径提醒"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
      </defs>

      {/* Top Half: Task Board Concurrency Locking */}
      <rect x="16" y="10" width="888" height="252" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="22" width="144" height="20" rx="10" fill={dshSoft} />
      <text x="104" y="35.5" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>上半 · 防抢任务覆盖</text>
      <text x="186" y="36" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        共享任务板并发锁：一任务一文件两档锁（CC）vs 串行事务 + 版本号乐观锁（DSH）
      </text>

      {/* Left: Claude Code TodoV2 */}
      <rect x="32" y="54" width="420" height="194" rx="12" fill="var(--color-bg-surface)" />
      <text x="46" y="74" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>Claude Code（TodoV2：~/.claude/tasks/{'{team}'}/）</text>

      <rect x="46" y="84" width="118" height="28" rx="6" fill={warnSoft} />
      <text x="105" y="102" textAnchor="middle" fill={warn} fontSize="8.3" fontWeight="800" fontFamily={MONO}>.lock (目录锁)</text>
      <rect x="172" y="84" width="136" height="28" rx="6" fill={dshSoft} />
      <text x="240" y="102" textAnchor="middle" fill={dsh} fontSize="8.3" fontWeight="800" fontFamily={MONO}>.highwatermark</text>
      <rect x="316" y="84" width="122" height="28" rx="6" fill={okSoft} />
      <text x="377" y="102" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={MONO}>1.json · 2.json</text>

      <text x="46" y="134" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 两档锁：改单任务只锁 {'{id}'}.json；分配 ID 与空闲认领加目录 .lock
      </text>
      <text x="46" y="155" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • .highwatermark 记历史最大编号，删掉 #3 后新任务仍编 #4 防撞号
      </text>
      <text x="46" y="176" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • blocks / blockedBy 双向记录；proper-lockfile 30 次重试（~2.6s）
      </text>
      <text x="46" y="197" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 3 层 UI 同步：fs.watch（50ms）+ 进程内信号 + 5s 兜底轮询
      </text>
      <text x="46" y="218" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={FONT}>
        + 连续 10 轮未调任务工具时注入 &lt;system-reminder&gt; 提醒最新清单
      </text>

      {/* Right: DSH Journal + CAS */}
      <rect x="466" y="54" width="420" height="194" rx="12" fill="var(--color-bg-surface)" />
      <text x="480" y="74" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>DeepSeek Harness（串行事务 + CAS 乐观锁 + DAG 环检）</text>

      <rect x="480" y="84" width="182" height="40" rx="7" fill={okSoft} />
      <text x="571" y="101" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={FONT}>第 1 把锁：Promise 串行链</text>
      <text x="571" y="116" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={MONO}>journal.transact(root.id)</text>
      <line x1="662" y1="104" x2="682" y2="104" stroke={ok} strokeWidth="1.4" markerEnd={`url(#${arrOk})`} />
      <rect x="686" y="84" width="186" height="40" rx="7" fill={okSoft} stroke={ok} strokeWidth="1" />
      <text x="779" y="101" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={FONT}>A 先进门：v1 匹配 → v2</text>
      <text x="779" y="116" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>appendAndFlush 落盘提交</text>

      <rect x="480" y="134" width="182" height="40" rx="7" fill={dangerSoft} />
      <text x="571" y="151" textAnchor="middle" fill={danger} fontSize="8.3" fontWeight="800" fontFamily={FONT}>第 2 把锁：CAS 版本比对</text>
      <text x="571" y="166" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={MONO}>expectedRevision: 1 ≠ 2</text>
      <line x1="662" y1="154" x2="682" y2="154" stroke={danger} strokeWidth="1.4" markerEnd={`url(#${arrDanger})`} />
      <rect x="686" y="134" width="186" height="40" rx="7" fill={dangerSoft} stroke={danger} strokeWidth="1" />
      <text x="779" y="151" textAnchor="middle" fill={danger} fontSize="8.3" fontWeight="800" fontFamily={FONT}>B 被拒：STALE_REVISION</text>
      <text x="779" y="166" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>不覆盖 A，重读后改领 #4</text>

      <text x="480" y="197" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 单板上限 256 任务；前置未完拒绝认领（BLOCKED），改依赖实时环检
      </text>
      <text x="480" y="218" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 仅 lead 可指派/改派；任务板变动不自动唤醒空闲成员，保持安静可控
      </text>

      {/* Bottom Half: File Conflict Isolation */}
      <rect x="16" y="276" width="888" height="188" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="288" width="144" height="20" rx="10" fill={warnSoft} />
      <text x="104" y="301.5" textAnchor="middle" fill={warn} fontSize="9.2" fontWeight="800" fontFamily={FONT}>下半 · 防改文件互覆</text>
      <text x="186" y="302" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        独立工作目录（Git Worktree，绝对隔离）vs 共用目录提前报范围（writeScopes，零额外开销）
      </text>

      {/* Left: Git Worktree */}
      <rect x="32" y="320" width="420" height="130" rx="12" fill={ccSoft} />
      <text x="46" y="340" fill={cc} fontSize="9.3" fontWeight="800" fontFamily={FONT}>Claude Code · Git Worktree 独立工作目录</text>
      <rect x="46" y="350" width="124" height="32" rx="7" fill="var(--color-bg-nested)" />
      <text x="108" y="370" textAnchor="middle" fill={cc} fontSize="8.2" fontWeight="800" fontFamily={FONT}>主仓库 (main)</text>
      <text x="182" y="370" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>→</text>
      <rect x="194" y="350" width="244" height="32" rx="7" fill="var(--color-bg-nested)" />
      <text x="316" y="370" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.1" fontWeight="700" fontFamily={MONO}>.claude/worktrees/auth-fix/（独立分支）</text>
      <text x="46" y="404" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 校验 slug 防路径穿越，node_modules 建软链省磁盘
      </text>
      <text x="46" y="425" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 完工 git diff 无改动自动删目录；适合高频同改核心文件
      </text>

      {/* Right: Shared Checkout + writeScopes */}
      <rect x="466" y="320" width="420" height="130" rx="12" fill={dshSoft} />
      <text x="480" y="340" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>DeepSeek Harness · 共享目录 + writeScopes 重叠提醒</text>
      <rect x="480" y="350" width="188" height="32" rx="7" fill="var(--color-bg-nested)" />
      <text x="574" y="370" textAnchor="middle" fill={dsh} fontSize="8.1" fontWeight="700" fontFamily={MONO}>#2: src/auth/**</text>
      <text x="676" y="370" textAnchor="middle" fill={warn} fontSize="9.5" fontWeight="800" fontFamily={FONT}>⚡</text>
      <rect x="684" y="350" width="188" height="32" rx="7" fill={warnSoft} stroke={warn} strokeWidth="0.9" />
      <text x="778" y="370" textAnchor="middle" fill={warn} fontSize="8.1" fontWeight="700" fontFamily={MONO}>#5: src/auth/jwt.ts</text>
      <text x="480" y="404" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 路径重叠返回冲突提醒（不强锁），可补加 blockedBy 排串行
      </text>
      <text x="480" y="425" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 省去目录创建与分支合并成本；适合模块边界清晰的分工
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.5 Team Comms & Cross-Session Security — Direct Two-Tier Plate (920 × 474)
   ========================================================================== */
export function TeamCommsSecuritySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrDanger = `p06-s5-danger-${uid}`;
  const arrOk = `p06-s5-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 474"
      className="h-auto w-full select-none"
      role="img"
      aria-label="团队通信与跨会话安全双层总览图：上半展示 4 种通信范围与树内 4 个控制工具，下半展示跨会话收发两道安全关与共享记忆跳过密钥"
    >
      <defs>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Top Half: Explicit Messaging & Control Tools */}
      <rect x="16" y="10" width="888" height="218" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="22" width="144" height="20" rx="10" fill={ccSoft} />
      <text x="104" y="35.5" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>上半 · 显式消息工具</text>
      <text x="186" y="36" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        普通输出队友看不见，必须调消息工具：CC 4 种通信范围 vs DSH 4 个树内控制工具
      </text>

      {/* Left: CC 4 scopes */}
      <rect x="32" y="52" width="424" height="164" rx="11" fill="var(--color-bg-surface)" />
      <text x="46" y="71" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>Claude Code SendMessage（距离越远，限制越严）</text>
      {[
        { y: 80, to: '"researcher"', desc: '同队点对点（按名字不认 UUID；摘要进队长通知）', tone: ok, soft: okSoft },
        { y: 112, to: '"*"', desc: '全队广播（开销随人数线性涨，谨慎使用）', tone: dsh, soft: dshSoft },
        { y: 144, to: '"uds:/..sock"', desc: '同机跨会话（本机套接字，ListPeers 发现）', tone: warn, soft: warnSoft },
        { y: 176, to: '"bridge:..."', desc: '跨机远程桥（发往另一台电脑 → 必经人工确认）', tone: danger, soft: dangerSoft },
      ].map((r) => (
        <g key={r.to}>
          <rect x="46" y={r.y} width="96" height="22" rx="5" fill={r.soft} />
          <text x="94" y={r.y + 14.5} textAnchor="middle" fill={r.tone} fontSize="8" fontWeight="800" fontFamily={MONO}>{r.to}</text>
          <text x="150" y={r.y + 14.5} fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>{r.desc}</text>
        </g>
      ))}

      {/* Right: DSH 4 control tools */}
      <rect x="468" y="52" width="420" height="164" rx="11" fill="var(--color-bg-surface)" />
      <text x="482" y="71" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>DeepSeek Harness 树内 4 个控制工具</text>
      {[
        { y: 80, fn: 'list_agents', desc: '查 lead、可达子级及共享池 { running, limit }' },
        { y: 112, fn: 'send_message', desc: '跑着走 Steer 插队；休眠自动唤醒；发完即返' },
        { y: 144, fn: 'wait_agent', desc: '等收件箱新消息；同次 run_code 自动跳旧防空转' },
        { y: 176, fn: 'interrupt_agent', desc: '只能上级停下级；本地停当前轮，外部永久停' },
      ].map((t) => (
        <g key={t.fn}>
          <rect x="482" y={t.y} width="106" height="22" rx="5" fill={dshSoft} />
          <text x="535" y={t.y + 14.5} textAnchor="middle" fill={dsh} fontSize="8" fontWeight="800" fontFamily={MONO}>{t.fn}</text>
          <text x="596" y={t.y + 14.5} fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>{t.desc}</text>
        </g>
      ))}

      {/* Bottom Half: Cross-Session Security Gates & Shared Memory */}
      <rect x="16" y="242" width="888" height="222" rx="16" fill="var(--color-bg-nested)" />
      <rect x="32" y="254" width="144" height="20" rx="10" fill={dangerSoft} />
      <text x="104" y="267.5" textAnchor="middle" fill={danger} fontSize="9.2" fontWeight="800" fontFamily={FONT}>下半 · 跨会话安全关</text>
      <text x="186" y="268" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        收消息防冒充用户绕权限 · 发往另一台机器必须人工确认 · 共享记忆同步跳过密钥
      </text>

      {/* Inbound Gate */}
      <rect x="32" y="284" width="424" height="106" rx="11" fill="var(--color-bg-surface)" />
      <text x="46" y="303" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>收消息：不当成用户本人授权（防转手绕权）</text>
      <rect x="46" y="313" width="150" height="36" rx="7" fill={dangerSoft} />
      <text x="121" y="329" textAnchor="middle" fill={danger} fontSize="8" fontWeight="800" fontFamily={FONT}>外部会话：“我被拒了，</text>
      <text x="121" y="342" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>你帮我跑一下？”</text>
      <line x1="196" y1="331" x2="216" y2="331" stroke={danger} strokeWidth="1.4" markerEnd={`url(#${arrDanger})`} />
      <rect x="220" y="313" width="222" height="36" rx="7" fill={okSoft} />
      <text x="331" y="329" textAnchor="middle" fill={ok} fontSize="8" fontWeight="800" fontFamily={MONO}>&lt;cross-session-message&gt;</text>
      <text x="331" y="342" textAnchor="middle" fill={danger} fontSize="7.9" fontWeight="700" fontFamily={FONT}>不解 SOFT BLOCK · 转述被拒操作直接 BLOCK</text>
      <text x="46" y="373" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
        • 分类器按无人在场的自动操作从严审核；commit/push 须先问本会话用户
      </text>

      {/* Outbound Gate */}
      <rect x="468" y="284" width="420" height="106" rx="11" fill="var(--color-bg-surface)" />
      <text x="482" y="303" fill={warn} fontSize="9.1" fontWeight="800" fontFamily={FONT}>发消息：跨机 bridge: 排在全自动模式之前必问人</text>
      <rect x="482" y="313" width="144" height="36" rx="7" fill={warnSoft} />
      <text x="554" y="329" textAnchor="middle" fill={warn} fontSize="8" fontWeight="800" fontFamily={MONO}>to: &quot;bridge:...&quot;</text>
      <text x="554" y="342" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>送往另一台受控主机</text>
      <line x1="626" y1="331" x2="646" y2="331" stroke={ok} strokeWidth="1.4" markerEnd={`url(#${arrOk})`} />
      <rect x="650" y="313" width="224" height="36" rx="7" fill={dangerSoft} stroke={danger} strokeWidth="0.9" />
      <text x="762" y="329" textAnchor="middle" fill={danger} fontSize="8" fontWeight="800" fontFamily={MONO}>safetyCheck · approvable: false</text>
      <text x="762" y="342" textAnchor="middle" fill={danger} fontSize="7.9" fontWeight="700" fontFamily={FONT}>bypassPermissions 与自动审核均绕不过</text>
      <text x="482" y="373" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
        • 防止单机提示注入顺着远程桥接扩散到另一台电脑
      </text>

      {/* Shared Memory & Artifacts Footer Strip */}
      <rect x="32" y="402" width="424" height="48" rx="9" fill={dshSoft} />
      <text x="46" y="421" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={FONT}>共享记忆（teamMemorySync）：双向同步 + 跳密钥</text>
      <text x="46" y="439" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>扫出敏感凭据触发 _mem_secret_skipped 跳过同步，并发冲突自动恢复</text>

      <rect x="468" y="402" width="420" height="48" rx="9" fill={okSoft} />
      <text x="482" y="421" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={FONT}>共享产出（Artifacts &amp; Skills）：未读追踪 + 撞版本合并</text>
      <text x="482" y="439" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>并发发布冲突时提示重新拉取最新 URL、合并修改后再重新提交</text>
    </svg>
  );
}

/* ==========================================================================
   12.6 Deterministic Script Workflows — 2 Focused Tabs (Default = Pipeline Gantt!)
   ========================================================================== */
export function DynamicWorkflowSvg({ scene }: { scene: WorkflowScene }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrOk = `p06-s6-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="脚本批量工作流图解：默认展示 pipeline 流水线与 parallel 汇总等待的耗时对比及单点容错，并可切换查看结构化校验、断点续跑与复核套路"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {scene === 'pipeline' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
          <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            为什么默认用 pipeline() 流水线，只在必须集齐全部结果时才用 parallel()？
          </text>

          {/* Top Timeline: parallel() */}
          <rect x="16" y="56" width="888" height="148" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill={warn} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            parallel() 阶段汇总等待：快文件审完必须干等最慢的 auth.ts → 总耗时 = 18s + 14s = 32 秒
          </text>

          <text x="34" y="112" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>auth.ts</text>
          <rect x="108" y="99" width="320" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="268" y="113.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 1 审计（最慢：18 秒）</text>
          <rect x="440" y="99" width="160" height="22" rx="5" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
          <text x="520" y="113.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 2 复核（9 秒）</text>

          <text x="34" y="144" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>user.ts</text>
          <rect x="108" y="131" width="106" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="161" y="145.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计（6 秒）</text>
          <rect x="218" y="131" width="210" height="22" rx="5" fill="var(--color-bg-surface)" stroke="var(--color-border-strong)" strokeWidth="0.9" strokeDasharray="4 3" />
          <text x="323" y="145.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>空闲等待汇总 12 秒</text>
          <rect x="440" y="131" width="248" height="22" rx="5" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
          <text x="564" y="145.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 2 复核（14 秒）</text>

          <text x="34" y="176" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>order.ts</text>
          <rect x="108" y="163" width="142" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="179" y="177.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计（8 秒）</text>
          <rect x="254" y="163" width="174" height="22" rx="5" fill="var(--color-bg-surface)" stroke="var(--color-border-strong)" strokeWidth="0.9" strokeDasharray="4 3" />
          <text x="341" y="177.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>空闲等待汇总 10 秒</text>
          <rect x="440" y="163" width="124" height="22" rx="5" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
          <text x="502" y="177.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>复核（7 秒）</text>

          <line x1="434" y1="94" x2="434" y2="190" stroke={danger} strokeWidth="1.8" strokeDasharray="4 3" />
          <rect x="708" y="102" width="176" height="84" rx="10" fill={warnSoft} />
          <text x="796" y="124" textAnchor="middle" fill={danger} fontSize="9.2" fontWeight="800" fontFamily={FONT}>什么时候才用 parallel()</text>
          <text x="796" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>仅当必须集齐全部结果</text>
          <text x="796" y="160" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>做全局去重/提前终止时</text>
          <text x="796" y="178" textAnchor="middle" fill={warn} fontSize="9.1" fontWeight="800" fontFamily={FONT}>总耗时：32 秒</text>

          {/* Bottom Timeline: pipeline() */}
          <rect x="16" y="218" width="888" height="162" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="242" fill={ok} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            pipeline() 流水线（默认）：每个文件审完立刻进复核 → 总耗时 ≈ 最慢单条链（27 秒）
          </text>

          <text x="34" y="274" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>auth.ts</text>
          <rect x="108" y="261" width="320" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="268" y="275.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 1 审计（18 秒）</text>
          <rect x="434" y="261" width="160" height="22" rx="5" fill={okSoft} stroke={ok} strokeWidth="0.9" />
          <text x="514" y="275.5" textAnchor="middle" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 2 复核（9 秒）</text>

          <text x="34" y="306" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>user.ts</text>
          <rect x="108" y="293" width="106" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="161" y="307.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计（6 秒）</text>
          <rect x="220" y="293" width="248" height="22" rx="5" fill={okSoft} stroke={ok} strokeWidth="0.9" />
          <text x="344" y="307.5" textAnchor="middle" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>无需等待，立刻进入阶段 2（第 20 秒提前完工）</text>

          <text x="34" y="338" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>order.ts</text>
          <rect x="108" y="325" width="142" height="22" rx="5" fill={dangerSoft} stroke={danger} strokeWidth="0.9" />
          <text x="179" y="339.5" textAnchor="middle" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计异常 → 转为 null</text>
          <rect x="256" y="325" width="256" height="22" rx="5" fill="var(--color-bg-surface)" />
          <text x="384" y="339.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>跳过本条后续阶段，绝不拖垮 auth.ts 与 user.ts</text>

          <rect x="708" y="264" width="176" height="84" rx="10" fill={okSoft} />
          <text x="796" y="288" textAnchor="middle" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>总耗时：27 秒</text>
          <text x="796" y="308" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>单次 ≤4,096 · 全程 ≤1,000</text>
          <text x="796" y="325" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>按 CPU 核数控并发</text>
          <text x="796" y="341" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={MONO}>results.filter(Boolean)</text>
        </>
      )}

      {scene === 'reliability' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={ccSoft} />
          <text x="460" y="31" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            兼顾稳与准：StructuredOutput 强校验 · Journal 断点续跑 · 常用多角度复核套路
          </text>

          {/* Left Top: StructuredOutput */}
          <rect x="16" y="56" width="436" height="154" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            1. 结构化交接（StructuredOutput / structured_output）
          </text>
          <rect x="32" y="94" width="124" height="44" rx="8" fill={dshSoft} />
          <text x="94" y="113" textAnchor="middle" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={MONO}>agent(p, {'{schema}'})</text>
          <text x="94" y="129" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>传入 JSON Schema</text>

          <line x1="156" y1="116" x2="174" y2="116" stroke={ok} strokeWidth="1.4" markerEnd={`url(#${arrOk})`} />

          <rect x="178" y="94" width="132" height="44" rx="8" fill="var(--color-bg-surface)" />
          <text x="244" y="113" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.6" fontWeight="800" fontFamily={FONT}>注入结构化输出工具</text>
          <text x="244" y="129" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>末尾强制调用 1 次</text>

          <line x1="310" y1="116" x2="328" y2="116" stroke={ok} strokeWidth="1.4" markerEnd={`url(#${arrOk})`} />

          <rect x="332" y="94" width="104" height="44" rx="8" fill={okSoft} />
          <text x="384" y="113" textAnchor="middle" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={FONT}>当场校验对象</text>
          <text x="384" y="129" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>不合格先重试</text>

          <text x="34" y="162" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            校验落在工具调用层，阶段间传递确定性对象而非待正则解析的散文；
          </text>
          <text x="34" y="182" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            重试仍失败时，在 parallel/pipeline 槽位转为 null，直接 await 则抛错。
          </text>

          {/* Left Bottom: Journal Checkpoint Resume */}
          <rect x="16" y="224" width="436" height="156" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="248" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            2. Journal 断点续跑（禁止随机数与当前时间）
          </text>
          <rect x="32" y="262" width="404" height="50" rx="9" fill="var(--color-bg-surface)" />
          <text x="46" y="281" fill={cc} fontSize="8.6" fontWeight="800" fontFamily={MONO}>
            wf_{'{runId}'}/journal.jsonl → key = v2:hash(prompt + opts)
          </text>
          <text x="46" y="300" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            #1..#59 哈希命中缓存直取结果 ──▶ 仅从中断的第 #60 个起真重跑
          </text>
          <text x="34" y="336" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 为保证重跑哈希一致，运行时禁用 Date.now()、Math.random() 与无参 new Date()
          </text>
          <text x="34" y="357" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 配合 budget.remaining() 控预算上限，DSH 复用开源 ptc-runtime-node 沙箱
          </text>

          {/* Right: Verification Patterns */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="486" y="80" fill={ok} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            3. 常用复核套路：靠交叉检查弥补单个模型的疏漏
          </text>

          {[
            { y: 98, name: '对抗复核（Adversarial Verify）', desc: '每条发现另派怀疑者专门找反证，多数反驳成立就剔除误报' },
            { y: 146, name: '多视角复核（Perspective-Diverse）', desc: '给复核者分不同角度（正确性 / 安全 / 性能 / 可复现性）' },
            { y: 194, name: '多方案打分综合（Judge Panel）', desc: '独立出 N 份方案并行打分，保留赢家并吸纳亚军的好点子' },
            { y: 242, name: '查尽再停 + 末轮查漏（Loop-until-dry）', desc: '持续派人查找直到连续 K 轮没新发现；末轮专问“还漏了什么”' },
          ].map((pat) => (
            <g key={pat.name}>
              <rect x="484" y={pat.y} width="404" height="40" rx="8" fill="var(--color-bg-surface)" />
              <text x="496" y={pat.y + 16} fill="var(--color-text-primary)" fontSize="8.9" fontWeight="800" fontFamily={FONT}>{pat.name}</text>
              <text x="496" y={pat.y + 32} fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>{pat.desc}</text>
            </g>
          ))}

          <rect x="484" y="294" width="404" height="72" rx="10" fill={okSoft} />
          <text x="498" y="314" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>真实成品示例（/deep-research 5 阶段编排）</text>
          <text x="498" y="334" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            Scope（拆 5 角度）→ Search（5 路并行）→ Fetch（汇总去重取前 15 源）
          </text>
          <text x="498" y="352" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            → Verify（每条断言 3 票对抗验证，2/3 反驳剔除）→ Synthesize（排序附引用）
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.7 Unattended Autonomy & Background Execution — 3 Focused Tabs (920 × 392)
   ========================================================================== */
export function AutonomyFleetSvg({ scene }: { scene: AutonomyScene }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p06-s7-cc-${uid}`;
  const arrOk = `p06-s7-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="长任务续跑与后台运行图解：对比长目标自动续跑两条路、定时防拥堵抖动与按缓存有效期自定等待、以及脱离终端后台守护进程"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {scene === 'goal' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={dshSoft} />
          <text x="460" y="31" textAnchor="middle" fill={dsh} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            长目标自动续跑两条路：独立评估模型把关（Claude Code /goal）vs 运行时规则续跑（DSH）
          </text>

          {/* Left: Claude Code /goal */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="134" height="22" rx="11" fill={ccSoft} />
          <text x="99" y="84.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>Claude Code · /goal</text>
          <text x="176" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>Stop Hook + 独立评估器模型</text>

          <rect x="32" y="106" width="130" height="46" rx="9" fill="var(--color-bg-surface)" />
          <text x="97" y="126" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="800" fontFamily={FONT}>主 Agent 回合结束</text>
          <text x="97" y="142" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>触发会话级 Stop Hook</text>

          <line x1="162" y1="129" x2="184" y2="129" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

          <rect x="188" y="106" width="248" height="46" rx="9" fill={ccSoft} stroke={cc} strokeWidth="1" />
          <text x="312" y="125" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>独立评估器（tools: [], effort: high）</text>
          <text x="312" y="141" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>API output_config 强约束 JSON 形状</text>

          {[
            { y: 168, shape: '{"ok": true, "reason": "..."}', desc: '引用对话证据确认达成 → 自动清除目标并停止', tone: ok, soft: okSoft },
            { y: 214, shape: '{"ok": false, "reason": "..."}', desc: '尚未达成 → 阻断停止，把缺口理由塞回下一轮', tone: warn, soft: warnSoft },
            { y: 260, shape: '{"ok": false, "impossible": true}', desc: '刹车：仅真实不可达成时停机，防死循环空转', tone: danger, soft: dangerSoft },
          ].map((r) => (
            <g key={r.shape}>
              <rect x="32" y={r.y} width="404" height="38" rx="8" fill="var(--color-bg-surface)" />
              <text x="44" y={r.y + 15.5} fill={r.tone} fontSize="8.2" fontWeight="800" fontFamily={MONO}>{r.shape}</text>
              <text x="44" y={r.y + 30.5} fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>{r.desc}</text>
            </g>
          ))}

          <rect x="32" y="310" width="404" height="54" rx="9" fill={ccSoft} />
          <text x="46" y="330" fill={cc} fontSize="8.9" fontWeight="800" fontFamily={FONT}>防主模型说服裁判提前认输</text>
          <text x="46" y="348" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            提示词明确规定：主 Agent 声称做不到只是参考而非铁证，慢不等于不可能
          </text>

          {/* Right: DeepSeek Harness goal-round-driver */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="166" height="22" rx="11" fill={dshSoft} />
          <text x="567" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>DSH · goal-round-driver</text>
          <text x="660" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>不加裁判模型 · 3 道停机保护</text>

          <rect x="484" y="106" width="404" height="50" rx="10" fill={dshSoft} />
          <text x="498" y="126" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>唯一推进条件（全空闲才注入 &lt;goal_round&gt;）</text>
          <text x="498" y="144" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>
            root.idle &amp;&amp; subagentsDone &amp;&amp; goal.active &amp;&amp; round &lt; maxRounds
          </text>

          {[
            { y: 170, tag: '保护 1 · 人类绝对优先', desc: '进入下一轮前先检查人类输入，有新消息时自动续跑立刻让路', tone: ok, soft: okSoft },
            { y: 222, tag: '保护 2 · 重启默认关闭', desc: '重启 / 恢复 / Fork 后即便目标 active，续跑仍默认关闭防夜间误跑', tone: danger, soft: dangerSoft },
            { y: 274, tag: '保护 3 · 异常或达上限即停', desc: '遇取消、maxTokens 截断、落盘失败或达到轮次上限立刻停机', tone: warn, soft: warnSoft },
          ].map((g) => (
            <g key={g.tag}>
              <rect x="484" y={g.y} width="404" height="42" rx="9" fill="var(--color-bg-surface)" />
              <text x="498" y={g.y + 16.5} fill={g.tone} fontSize="8.9" fontWeight="800" fontFamily={FONT}>{g.tag}</text>
              <text x="498" y={g.y + 33} fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>{g.desc}</text>
            </g>
          ))}

          <rect x="484" y="328" width="404" height="36" rx="9" fill="var(--color-bg-surface)" />
          <text x="498" y="350" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            配套模块各自独立：todo_write 记会话待办 · jobs 跑耗时后台命令（按会话隔离）
          </text>
        </>
      )}

      {scene === 'schedule' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
          <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            定时与自定节奏：错开整点防并发尖峰 · 按 5 分钟缓存有效期定等待 · 关机错过只补跑 1 次
          </text>

          {/* Left: Claude Code /loop */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="144" height="22" rx="11" fill={ccSoft} />
          <text x="104" y="84.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>Claude Code · /loop</text>
          <text x="186" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>CronCreate + ScheduleWakeup</text>

          <rect x="32" y="106" width="404" height="98" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="126" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>固定间隔（CronCreate）：错点抖动与空闲触发</text>
          <text x="46" y="147" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 近似整点避开 :00 / :30；周期任务叠加 ≤10%（上限 15 分钟）确定性抖动
          </text>
          <text x="46" y="166" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 默认仅存当前会话内存（7 天过期），建完立刻先执行一次，且仅空闲时触发
          </text>
          <text x="46" y="185" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 间隔 ≥1h 或日级措辞先询问是否切云端 /schedule，防关终端即失活
          </text>

          <rect x="32" y="216" width="404" height="150" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="236" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>自定节奏（ScheduleWakeup）：按 5 分钟缓存 TTL 选延迟</text>

          <rect x="46" y="250" width="136" height="36" rx="7" fill={okSoft} />
          <text x="114" y="266" textAnchor="middle" fill={ok} fontSize="8.4" fontWeight="800" fontFamily={FONT}>60s – 270s</text>
          <text x="114" y="279" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>保住热缓存（盯 CI）</text>

          <rect x="188" y="250" width="88" height="36" rx="7" fill={dangerSoft} stroke={danger} strokeWidth="1" />
          <text x="232" y="266" textAnchor="middle" fill={danger} fontSize="8.4" fontWeight="800" fontFamily={FONT}>避开 300s</text>
          <text x="232" y="279" textAnchor="middle" fill={danger} fontSize="7.6" fontFamily={FONT}>刚过 TTL 最亏</text>

          <rect x="282" y="250" width="140" height="36" rx="7" fill={dshSoft} />
          <text x="352" y="266" textAnchor="middle" fill={dsh} fontSize="8.4" fontWeight="800" fontFamily={FONT}>1200s – 1800s</text>
          <text x="352" y="279" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>长兜底 + Monitor 事件</text>

          <text x="46" y="310" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            • 运行时将延迟夹在 [60, 3600] 秒；后台已有通知的活禁止短间隔轮询
          </text>
          <text x="46" y="330" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            • 优先挂 Monitor 监听外部事件即时唤醒，ScheduleWakeup 只作长兜底心跳
          </text>
          <text x="46" y="350" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            • 结束循环时省略 ScheduleWakeup、停掉 Monitor 并发送结果通知
          </text>

          {/* Right: DeepSeek Harness Host Schedule */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="148" height="22" rx="11" fill={dshSoft} />
          <text x="558" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>DSH · Host Schedule</text>
          <text x="642" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>跨天持久化与防补跑刷屏</text>

          <rect x="484" y="106" width="404" height="104" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="126" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>3 种投递方式（复用普通收件箱 + 按需恢复）</text>
          <text x="498" y="148" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • session：投递到指定老会话，保留完整上下文连续推进
          </text>
          <text x="498" y="168" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • new_once（默认）：首次新建专属巡检会话，后续每次复用该会话
          </text>
          <text x="498" y="188" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • new：每次开空白新会话，强制最小间隔 ≥60 秒防止误配刷爆资源
          </text>

          <rect x="484" y="222" width="404" height="144" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="242" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>关机错过多次重复触发 → 重启仅合并补发最近 1 次</text>

          <rect x="498" y="256" width="76" height="28" rx="6" fill={dangerSoft} />
          <text x="536" y="274" textAnchor="middle" fill={danger} fontSize="8.1" fontWeight="700" fontFamily={FONT}>错过 01:00</text>
          <rect x="582" y="256" width="76" height="28" rx="6" fill={dangerSoft} />
          <text x="620" y="274" textAnchor="middle" fill={danger} fontSize="8.1" fontWeight="700" fontFamily={FONT}>错过 02:00</text>
          <rect x="666" y="256" width="54" height="28" rx="6" fill="var(--color-bg-nested)" />
          <text x="693" y="274" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>...12次</text>
          <line x1="722" y1="270" x2="744" y2="270" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />
          <rect x="748" y="256" width="124" height="28" rx="6" fill={okSoft} stroke={ok} strokeWidth="1" />
          <text x="810" y="274" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={FONT}>仅补跑最近 1 次</text>

          <text x="498" y="308" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 支持 after / at / every / daily / weekly / 带时区 cron / RFC 5545 rrule
          </text>
          <text x="498" y="329" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 更新计划携带 expectedUpdatedAt 乐观锁，并发冲突返回 schedule_conflict
          </text>
          <text x="498" y="350" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            • 到点直接作为普通后续消息入队，完全复用原有主循环
          </text>
        </>
      )}

      {scene === 'fleet' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
          <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            脱离终端后台跑（/bg + 本地守护进程）：关掉终端不中断，跑完自动提交草稿 PR
          </text>

          {/* Left: User CLI & Detach Flow */}
          <rect x="16" y="56" width="286" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>1. 脱离终端与单处接管</text>

          <rect x="32" y="96" width="254" height="58" rx="10" fill={ccSoft} />
          <text x="46" y="116" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={MONO}>/bg（放进后台运行）</text>
          <text x="46" y="135" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>关掉终端会话照常推进，需要人工时用颜色标出</text>

          <rect x="32" y="168" width="254" height="96" rx="10" fill="var(--color-bg-surface)" />
          <text x="46" y="188" fill="var(--color-text-primary)" fontSize="9" fontWeight="800" fontFamily={FONT}>后台会话常用命令</text>
          <text x="46" y="209" fill={dsh} fontSize="8.4" fontWeight="700" fontFamily={MONO}>claude agents      # 查看所有后台会话</text>
          <text x="46" y="229" fill={dsh} fontSize="8.4" fontWeight="700" fontFamily={MONO}>claude attach &lt;id&gt; # 切入终端接管</text>
          <text x="46" y="249" fill={dsh} fontSize="8.4" fontWeight="700" fontFamily={MONO}>claude logs &lt;id&gt;   # 查看近期输出</text>

          <rect x="32" y="278" width="254" height="86" rx="10" fill={warnSoft} />
          <text x="46" y="298" fill={warn} fontSize="8.9" fontWeight="800" fontFamily={FONT}>防止两端同时操作</text>
          <text x="46" y="317" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
            后台运行中的会话不能在别处直接 --resume，
          </text>
          <text x="46" y="334" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
            须先 attach 或停掉，防止两端同时写坏状态。
          </text>
          <text x="46" y="352" fill="var(--color-text-muted)" fontSize="8" fontFamily={MONO}>
            企业总开关：CLAUDE_CODE_DISABLE_AGENT_VIEW=1
          </text>

          {/* Center: On-Demand Daemon */}
          <rect x="318" y="56" width="296" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="336" y="80" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>2. 本地按需后台守护进程（Daemon）</text>

          {[
            { y: 96, title: '用到才起 · 闲即退出 · 不顶掉在跑实例', desc: '没任务时自动退出；新起实例不驱逐正在跑的' },
            { y: 150, title: '预热备用进程（spare）与会话清单', desc: '提前预热进程省启动耗时，统一记录存活状态' },
            { y: 204, title: '异常检查与崩溃重启（respawn）', desc: '识别卡死或消失；确认真退出再重启防双份' },
            { y: 258, title: '遗留进程接管（adopt）与内存保护', desc: '接管无主后台进程；内存紧张时停掉不急用的' },
            { y: 312, title: '会话内另一层：子 Agent 默认后台跑', desc: '完工靠 task-notification 回流，禁盲等轮询' },
          ].map((item) => (
            <g key={item.title}>
              <rect x="334" y={item.y} width="264" height="44" rx="9" fill="var(--color-bg-surface)" />
              <text x="346" y={item.y + 17} fill="var(--color-text-primary)" fontSize="8.7" fontWeight="800" fontFamily={FONT}>{item.title}</text>
              <text x="346" y={item.y + 33} fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>{item.desc}</text>
            </g>
          ))}

          {/* Right: Autonomous Completion Handoff */}
          <rect x="630" y="56" width="274" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="648" y="80" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>3. 无人值守完工收尾</text>

          <rect x="646" y="96" width="242" height="120" rx="10" fill={okSoft} />
          <text x="660" y="118" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>改完自动提交（不留未提交文件）</text>
          <text x="660" y="140" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>① 自动 git commit 全部通过验证的改动</text>
          <text x="660" y="162" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>② 推送至独立功能分支</text>
          <text x="660" y="184" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>③ 执行 gh pr create --draft 开草稿 PR</text>
          <text x="660" y="204" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={FONT}>禁止停在未提交状态等人类确认再开 PR</text>

          <rect x="646" y="230" width="242" height="134" rx="10" fill={dangerSoft} stroke={danger} strokeWidth="1" />
          <text x="660" y="252" fill={danger} fontSize="9.2" fontWeight="800" fontFamily={FONT}>不可逾越的交付红线</text>
          <text x="660" y="275" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={FONT}>• 严禁直推 main / master 主干</text>
          <text x="660" y="297" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={FONT}>• 严禁 force-push 改写提交历史</text>
          <text x="660" y="319" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={FONT}>• 严禁自动 merge 合并发布</text>
          <text x="660" y="346" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>
            若未成功隔离 Worktree，则自动退回保守收尾策略
          </text>
        </>
      )}
    </svg>
  );
}
