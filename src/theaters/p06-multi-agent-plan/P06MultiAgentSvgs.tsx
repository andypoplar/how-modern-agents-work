import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type SpectrumScene = 'tiers' | 'routing';
export type SubagentScene = 'spawn-fork' | 'isolation' | 'limits';
export type PlanCoordScene = 'plan' | 'coordinator';
export type TaskboardScene = 'locking' | 'isolation';
export type CommsSecurityScene = 'addressing' | 'security';
export type WorkflowScene = 'compare' | 'pipeline' | 'reliability';
export type AutonomyScene = 'goal' | 'schedule' | 'fleet';

/* ==========================================================================
   12.1 Multi-Agent Architecture Spectrum & Selection Map (920 × 392)
   ========================================================================== */
export function MultiAgentSpectrumSvg({ scene }: { scene: SpectrumScene }) {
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
  const arrAccent = `p06-m1-acc-${uid}`;

  return (
    <svg
      viewBox="0 0 920 406"
      className="h-auto w-full select-none"
      role="img"
      aria-label="4 种常见多 Agent 协作模式图解：对比单 Agent 瓶颈与子 Agent 委派、协调器模式、平级团队协作、脚本批量工作流"
    >
      <defs>
        <marker id={arrId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
        <marker id={arrAccent} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
      </defs>

      {scene === 'tiers' && (
        <>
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
              topo: '主 → 子 Agent → 回传结论',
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
              topo: '协调器 ⇄ 多 Worker + 草稿目录',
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
              topo: '共享任务板 + 显式发消息',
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
              topo: '沙箱流水线批量驱动子 Agent',
              use: '全仓批量审计、迁移与多角度复核',
              risk: '阶段干等慢任务与预算超支',
            },
          ].map((col, idx) => (
            <g key={col.code}>
              <rect x={col.x} y="56" width="213" height="270" rx="16" fill="var(--color-bg-nested)" />
              <rect x={col.x + 14} y="70" width="54" height="20" rx="10" fill={col.soft} />
              <text x={col.x + 41} y="83.5" textAnchor="middle" fill={col.tone} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
                {col.code}
              </text>
              <text x={col.x + 76} y="84" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
                {col.title}
              </text>
              <text x={col.x + 14} y="104" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
                {col.sub}
              </text>

              {/* Topology Mini-Diagram */}
              <rect x={col.x + 14} y="116" width="185" height="74" rx="11" fill="var(--color-bg-surface)" />
              {idx === 0 && (
                <>
                  <rect x={col.x + 78} y="124" width="56" height="20" rx="6" fill={dshSoft} stroke={dsh} strokeWidth="1" />
                  <text x={col.x + 106} y="137.5" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="800" fontFamily={FONT}>主 Agent</text>
                  <line x1={col.x + 94} y1="144" x2={col.x + 62} y2="162" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrId})`} />
                  <line x1={col.x + 118} y1="144" x2={col.x + 150} y2="162" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrId})`} />
                  <rect x={col.x + 28} y="164" width="66" height="19" rx="5" fill="var(--color-bg-nested)" />
                  <text x={col.x + 61} y="176.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Spawn 空白</text>
                  <rect x={col.x + 118} y="164" width="66" height="19" rx="5" fill="var(--color-bg-nested)" />
                  <text x={col.x + 151} y="176.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Fork 复用</text>
                </>
              )}
              {idx === 1 && (
                <>
                  <rect x={col.x + 56} y="123" width="100" height="20" rx="6" fill={ccSoft} stroke={cc} strokeWidth="1" />
                  <text x={col.x + 106} y="136.5" textAnchor="middle" fill={cc} fontSize="8.4" fontWeight="800" fontFamily={FONT}>协调器（无读写）</text>
                  <line x1={col.x + 82} y1="143" x2={col.x + 52} y2="162" stroke={cc} strokeWidth="1.2" />
                  <line x1={col.x + 106} y1="143" x2={col.x + 106} y2="162" stroke={cc} strokeWidth="1.2" />
                  <line x1={col.x + 130} y1="143" x2={col.x + 160} y2="162" stroke={cc} strokeWidth="1.2" />
                  <rect x={col.x + 26} y="163" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
                  <text x={col.x + 50} y="175.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>研究</text>
                  <rect x={col.x + 82} y="163" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
                  <text x={col.x + 106} y="175.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>实施</text>
                  <rect x={col.x + 138} y="163" width="48" height="19" rx="5" fill="var(--color-bg-nested)" />
                  <text x={col.x + 162} y="175.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>验证</text>
                </>
              )}
              {idx === 2 && (
                <>
                  <rect x={col.x + 48} y="122" width="116" height="19" rx="5" fill={warnSoft} stroke={warn} strokeWidth="1" />
                  <text x={col.x + 106} y="134.5" textAnchor="middle" fill={warn} fontSize="8.2" fontWeight="800" fontFamily={FONT}>共享任务板 (DAG + 锁)</text>
                  <rect x={col.x + 24} y="156" width="48" height="24" rx="6" fill="var(--color-bg-nested)" />
                  <text x={col.x + 48} y="171.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.2" fontWeight="700" fontFamily={FONT}>Lead</text>
                  <rect x={col.x + 84} y="156" width="46" height="24" rx="6" fill="var(--color-bg-nested)" />
                  <text x={col.x + 107} y="171.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>成员 A</text>
                  <rect x={col.x + 142} y="156" width="46" height="24" rx="6" fill="var(--color-bg-nested)" />
                  <text x={col.x + 165} y="171.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>成员 B</text>
                  <line x1={col.x + 72} y1="168" x2={col.x + 84} y2="168" stroke={warn} strokeWidth="1.2" />
                  <line x1={col.x + 130} y1="168" x2={col.x + 142} y2="168" stroke={warn} strokeWidth="1.2" />
                </>
              )}
              {idx === 3 && (
                <>
                  <rect x={col.x + 24} y="123" width="60" height="58" rx="6" fill={okSoft} stroke={ok} strokeWidth="1" />
                  <text x={col.x + 54} y="148" textAnchor="middle" fill={ok} fontSize="8.3" fontWeight="800" fontFamily={FONT}>JS 脚本</text>
                  <text x={col.x + 54} y="164" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.6" fontFamily={MONO}>pipeline()</text>
                  <line x1={col.x + 84} y1="138" x2={col.x + 108} y2="138" stroke={ok} strokeWidth="1.2" />
                  <line x1={col.x + 84} y1="152" x2={col.x + 108} y2="152" stroke={ok} strokeWidth="1.2" />
                  <line x1={col.x + 84} y1="166" x2={col.x + 108} y2="166" stroke={ok} strokeWidth="1.2" />
                  <rect x={col.x + 110} y="128" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
                  <text x={col.x + 148} y="138.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>Worker #1..N</text>
                  <rect x={col.x + 110} y="146" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
                  <text x={col.x + 148} y="156.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>JSON Schema</text>
                  <rect x={col.x + 110} y="164" width="76" height="15" rx="4" fill="var(--color-bg-nested)" />
                  <text x={col.x + 148} y="174.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.8" fontFamily={FONT}>单点容错 null</text>
                </>
              )}

              {/* Structured Metadata Rows */}
              <text x={col.x + 14} y="210" fill="var(--color-text-muted)" fontSize="8.2" fontWeight="700" fontFamily={FONT}>控制流归属</text>
              <text x={col.x + 14} y="226" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="700" fontFamily={FONT}>{col.owner}</text>

              <text x={col.x + 14} y="248" fill="var(--color-text-muted)" fontSize="8.2" fontWeight="700" fontFamily={FONT}>核心适用场景</text>
              <text x={col.x + 14} y="264" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>{col.use}</text>

              <rect x={col.x + 14} y="278" width="185" height="36" rx="8" fill={dangerSoft} />
              <text x={col.x + 22} y="293" fill={danger} fontSize="8" fontWeight="800" fontFamily={FONT}>核心工程风险</text>
              <text x={col.x + 22} y="307" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>{col.risk}</text>
            </g>
          ))}

          {/* Bottom Axis Bar: 3 Independent Dimensions */}
          <rect x="16" y="336" width="888" height="60" rx="12" fill="var(--color-bg-nested)" />
          <text x="34" y="355" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
            三个互相独立的维度（第 12 章完整覆盖，可按需叠加）：
          </text>
          <text x="34" y="372" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            ① 横向并行分工：Subagent → Coordinator → Teams → 脚本工作流（12.2–12.6）
          </text>
          <text x="34" y="388" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            ② 跨轮自动推进：Plan → Goal → Cron / 自定节奏 Loop（12.3, 12.7）   ·   ③ 脱离终端后台跑：/bg 后台会话与本地 Daemon（12.7）
          </text>
        </>
      )}

      {scene === 'routing' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={dangerSoft} />
          <text x="460" y="31" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            为什么不能永远只靠 1 个 Agent，也不能上来就铺开多 Agent？看清真实瓶颈再升级
          </text>

          {/* Left: Single Agent Wall */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="110" height="22" rx="11" fill={dangerSoft} />
          <text x="87" y="84.5" textAnchor="middle" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            单 Agent 的 4 个瓶颈
          </text>
          <text x="152" y="85" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            什么时候才真的需要多 Agent？
          </text>

          {/* Context bar */}
          <rect x="32" y="104" width="404" height="36" rx="9" fill="var(--color-bg-surface)" />
          <rect x="32" y="104" width="48" height="36" rx="9" fill={dshSoft} />
          <text x="56" y="126" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="800" fontFamily={FONT}>需求</text>
          <rect x="83" y="104" width="286" height="36" rx="5" fill={dangerSoft} stroke={danger} strokeWidth="1" />
          <text x="226" y="126" textAnchor="middle" fill={danger} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
            翻查 30 个文件产生的原始日志占去 75% 窗口
          </text>
          <rect x="372" y="104" width="64" height="36" rx="8" fill={warnSoft} />
          <text x="404" y="126" textAnchor="middle" fill={warn} fontSize="8.4" fontWeight="800" fontFamily={FONT}>余量告急</text>

          {[
            { y: 156, label: '瓶颈 1 · 上下文塞满', desc: '几万字排查日志留在主对话，结论只有 3 行，每轮重算且挤占注意力。' },
            { y: 208, label: '瓶颈 2 · 串行且用贵模型搜代码', desc: '单循环一次只查一处；简单文件搜索也被迫用昂贵主模型带写权限跑。' },
            { y: 260, label: '瓶颈 3 · 被旧思路带偏、自审易漏', desc: '同一上下文写完再自查，模型容易顺着先前错误假设小修小补。' },
            { y: 312, label: '瓶颈 4 · 批量易漏、关终端就断', desc: '对话里逐轮派 50 个文件易漏项空等；关掉终端窗口长任务就中断。' },
          ].map((w) => (
            <g key={w.label}>
              <rect x="32" y={w.y} width="404" height="42" rx="9" fill="var(--color-bg-surface)" />
              <text x="44" y={w.y + 16} fill={danger} fontSize="9.2" fontWeight="800" fontFamily={FONT}>{w.label}</text>
              <text x="44" y={w.y + 33} fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>{w.desc}</text>
            </g>
          ))}

          {/* Right: Selection Decision Tree */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="110" height="22" rx="11" fill={okSoft} />
          <text x="539" y="84.5" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            工程选型路线图
          </text>
          <text x="604" y="85" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            按任务结构匹配最低复杂度方案
          </text>

          {[
            { y: 106, cond: '单文件/小改动，上下文明晰', pick: '单 Agent 主循环', tone: muted, soft: 'var(--color-bg-subtle)' },
            { y: 158, cond: '探索过程脏、结论短，或需换只读快模型', pick: 'Subagent (Spawn)', tone: dsh, soft: dshSoft },
            { y: 210, cond: '高度依赖父级已讨论的长背景，想保 KV Cache', pick: 'Subagent (Fork)', tone: dsh, soft: dshSoft },
            { y: 262, cond: '跨多模块需先研究综合、再分文件实施并独立验证', pick: 'Coordinator / Teams', tone: cc, soft: ccSoft },
            { y: 314, cond: '几十上百个同类任务（批量审计/迁移/复核）', pick: 'Script Workflow', tone: ok, soft: okSoft },
          ].map((row) => (
            <g key={row.cond}>
              <rect x="484" y={row.y} width="246" height="40" rx="9" fill="var(--color-bg-surface)" />
              <text x="496" y={row.y + 24} fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>{row.cond}</text>
              <line x1="730" y1={row.y + 20} x2="752" y2={row.y + 20} stroke={accent} strokeWidth="1.4" markerEnd={`url(#${arrAccent})`} />
              <rect x="756" y={row.y} width="132" height="40" rx="9" fill={row.soft} />
              <text x="822" y={row.y + 24} textAnchor="middle" fill={row.tone} fontSize="9.1" fontWeight="800" fontFamily={FONT}>{row.pick}</text>
            </g>
          ))}
        </>
      )}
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

          {/* Byte-identical shared prefix box */}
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

          {/* Divergent tail arrows */}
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

          {/* Right: Context Isolation Matrix */}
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

          {/* Right: Cold Resume */}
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
   12.3 Plan Mode & Coordinator Pattern (920 × 392)
   ========================================================================== */
export function PlanCoordinatorSvg({ scene }: { scene: PlanCoordScene }) {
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

  const arrCC = `p06-s3-cc-${uid}`;
  const arrOk = `p06-s3-ok-${uid}`;
  const arrWarn = `p06-s3-warn-${uid}`;

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Plan 模式与 Coordinator 协调器图解：展示先审方案再执行状态机、切权限模式与软约束对照、以及协调器四阶段分工与共享草稿目录"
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

      {scene === 'plan' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={ccSoft} />
          <text x="460" y="31" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            Plan 模式：把“逐工具零碎确认”升级为“先审整体方案、批准后再放开实施”的两阶段关卡
          </text>

          {/* Top Unified State Flow */}
          <rect x="16" y="56" width="888" height="128" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            两阶段审批状态机（适用于单 Agent 及协调器 Worker 提交方案）
          </text>

          <rect x="34" y="96" width="174" height="68" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1" />
          <text x="121" y="117" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>1. 进入规划态</text>
          <text x="121" y="135" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>/plan 或 EnterPlanMode</text>
          <text x="121" y="151" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={MONO}>记录 prePlanMode</text>

          <line x1="208" y1="130" x2="232" y2="130" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

          <rect x="236" y="96" width="194" height="68" rx="11" fill="var(--color-bg-surface)" />
          <text x="333" y="117" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>2. 只读探索 + 写计划</text>
          <text x="333" y="135" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>派 Explore/Plan 调研代码</text>
          <text x="333" y="151" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={MONO}>仅写 plans/{'{slug}'}.md</text>

          <line x1="430" y1="130" x2="454" y2="130" stroke={warn} strokeWidth="1.5" markerEnd={`url(#${arrWarn})`} />

          <rect x="458" y="96" width="190" height="68" rx="11" fill={warnSoft} stroke={warn} strokeWidth="1.1" />
          <text x="553" y="117" textAnchor="middle" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>3. ExitPlanMode 审批</text>
          <text x="553" y="135" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>用户弹窗 / 队长信箱审批</text>
          <text x="553" y="151" textAnchor="middle" fill={warn} fontSize="8" fontWeight="700" fontFamily={FONT}>驳回 → 携反馈退回步骤 2</text>

          <line x1="648" y1="130" x2="672" y2="130" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="676" y="96" width="210" height="68" rx="11" fill={okSoft} stroke={ok} strokeWidth="1.1" />
          <text x="781" y="117" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>4. 恢复权限并实施</text>
          <text x="781" y="135" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>还原 prePlanMode 与规则</text>
          <text x="781" y="151" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>计划原文注入 tool_result</text>

          {/* Bottom Split: CC Hard Permission Switch vs DSH Soft Guidance */}
          <rect x="16" y="198" width="436" height="182" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="212" width="118" height="22" rx="11" fill={ccSoft} />
          <text x="91" y="226.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>Claude Code · 切权限</text>
          <text x="160" y="227" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>系统级切换只读 + 只留计划文件可写</text>

          <text x="32" y="256" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • prepareContextForPlanMode 记录 prePlanMode，调用方切入 mode: &apos;plan&apos;
          </text>
          <text x="32" y="279" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 非 auto 进且开 plan-auto 时，临时禁用 Bash / python / node / agent(*) 放行
          </text>
          <text x="32" y="302" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 探索期间只允许写 ~/.claude/plans/{'{slug}'}.md 这一个计划文件
          </text>
          <text x="32" y="325" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 审批通过自动恢复原模式与禁用规则；Worker 计划发给队长信箱审批
          </text>
          <rect x="32" y="340" width="404" height="26" rx="7" fill={ccSoft} />
          <text x="234" y="357" textAnchor="middle" fill={cc} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
            避免边想边改造成大面积返工，把确认收拢成一次完整方案评审
          </text>

          <rect x="468" y="198" width="436" height="182" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="212" width="136" height="22" rx="11" fill={dshSoft} />
          <text x="552" y="226.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>DeepSeek Harness · 软约束</text>
          <text x="630" y="227" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>职责分开：不私自禁底层工具</text>

          <text x="484" y="256" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • plan-mode 只注入 plan:policy 提示段落与 exit_plan_mode 评审工具
          </text>
          <text x="484" y="279" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 刻意不修改底层工具表，需要硬性只读时由 OS 沙箱与审批独立把关
          </text>
          <text x="484" y="302" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 状态靠 plan/mode 事件落盘还原，重启、恢复、fork、压缩都不丢失
          </text>
          <text x="484" y="325" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 若当前轮次正在跑，切换挂起到下一轮 pre-step 生效，不打断当前轮
          </text>
          <rect x="484" y="340" width="404" height="26" rx="7" fill={dshSoft} />
          <text x="686" y="357" textAnchor="middle" fill={dsh} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
            规划流程和安全隔离各自独立，按需要自由叠加
          </text>
        </>
      )}

      {scene === 'coordinator' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
          <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            Coordinator 模式：移掉主 Agent 读写工具，强制按「研究 → 汇总 → 实施 → 验证」四步分工
          </text>

          {/* Top Coordinator Box */}
          <rect x="16" y="54" width="888" height="62" rx="14" fill="var(--color-bg-nested)" stroke={cc} strokeWidth="1.2" />
          <text x="34" y="77" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            协调器（主 Agent）：仅保留 Agent / SendMessage / TaskStop，禁止直接 Read / Edit / Bash
          </text>
          <text x="34" y="99" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            同时注入 workerToolsContext（Worker 可用工具、MCP 列表与 Scratchpad 路径），确保派发指令在能力边界内可执行
          </text>

          {/* 4 Phases */}
          {[
            {
              x: 16,
              step: '阶段 1 · 研究',
              mode: '自由并行',
              tone: dsh,
              soft: dshSoft,
              l1: '并行派多个只读 Worker',
              l2: '排查模块边界与调用链',
              l3: '发现写入 Scratchpad',
            },
            {
              x: 241,
              step: '阶段 2 · 综合',
              mode: '协调器串行',
              tone: cc,
              soft: ccSoft,
              l1: '汇总全部发现与根因',
              l2: '写清行号与完整修改指令',
              l3: '禁用“基于你的发现”',
            },
            {
              x: 466,
              step: '阶段 3 · 实施',
              mode: '按文件集串行',
              tone: warn,
              soft: warnSoft,
              l1: '互斥文件区并行修改',
              l2: '同文件修改严格串行化',
              l3: '或启用 Worktree 隔离',
            },
            {
              x: 691,
              step: '阶段 4 · 验证',
              mode: '新开独立视角',
              tone: ok,
              soft: okSoft,
              l1: 'Spawn 全新验证 Worker',
              l2: '跑真实测试与类型检查',
              l3: '证明有效而非仅看存在',
            },
          ].map((p, i) => (
            <g key={p.step}>
              <rect x={p.x} y="132" width="213" height="130" rx="14" fill="var(--color-bg-nested)" />
              <text x={p.x + 14} y="154" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>{p.step}</text>
              <rect x={p.x + 14} y="164" width="96" height="20" rx="10" fill={p.soft} />
              <text x={p.x + 62} y="177.5" textAnchor="middle" fill={p.tone} fontSize="8.5" fontWeight="800" fontFamily={FONT}>{p.mode}</text>
              <text x={p.x + 14} y="205" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>• {p.l1}</text>
              <text x={p.x + 14} y="226" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>• {p.l2}</text>
              <text x={p.x + 14} y="247" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>• {p.l3}</text>
              {i < 3 && (
                <line x1={p.x + 213} y1="196" x2={p.x + 225} y2="196" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />
              )}
            </g>
          ))}

          {/* Bottom Bar: Continue vs Spawn + Scratchpad + Backends */}
          <rect x="16" y="276" width="440" height="104" rx="14" fill="var(--color-bg-nested)" />
          <text x="32" y="298" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            Continue（发消息续用）vs Spawn（重开新 Worker）
          </text>
          <text x="32" y="320" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            Continue：目标文件已在上下文中 / 修复刚报出的单测失败
          </text>
          <text x="32" y="341" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            Spawn：宽探索转窄实施 / 独立验证他人代码 / 上次方案全错（防旧思路带偏）
          </text>
          <text x="32" y="362" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
            共享草稿目录（Scratchpad）：Worker 免弹窗直接读写原始发现，少一层转述丢细节
          </text>

          <rect x="468" y="276" width="436" height="104" rx="14" fill="var(--color-bg-nested)" />
          <text x="484" y="298" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            Swarm 执行后端自动检测与 InProcess 隔离
          </text>
          <text x="484" y="320" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            • 优先级：Tmux（已在 tmux）&gt; iTerm2（it2 CLI）&gt; InProcess（非交互 CI/SDK）
          </text>
          <text x="484" y="341" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • InProcess：AsyncLocalStorage 隔离身份与中止，复用无状态 API/MCP 连接
          </text>
          <text x="484" y="362" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 统一接口分 terminate（优雅退）与 kill（立即停），权限经 Leader 桥接
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.4 Agent Teams: Task Board Locking & File Isolation (920 × 392)
   ========================================================================== */
export function TeamTaskboardSvg({ scene }: { scene: TaskboardScene }) {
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
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="平级团队协作任务板与隔离图解：对比一任务一文件两档锁与串行事务加乐观锁，以及 Git Worktree 与路径重叠提醒"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
      </defs>

      {scene === 'locking' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={dshSoft} />
          <text x="460" y="31" textAnchor="middle" fill={dsh} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            共享任务板并发写保护：Claude Code 双粒度文件锁 vs DeepSeek Harness 串行事务 + CAS 乐观锁
          </text>

          {/* Left: Claude Code File-per-task */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="124" height="22" rx="11" fill={ccSoft} />
          <text x="94" y="84.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>Claude Code · TodoV2</text>
          <text x="166" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>一任务一 JSON 文件 + 双粒度锁</text>

          {/* Directory Layout */}
          <rect x="32" y="106" width="404" height="114" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="126" fill={cc} fontSize="9" fontWeight="800" fontFamily={MONO}>~/.claude/tasks/{'{taskListId}'}/</text>
          <rect x="46" y="136" width="116" height="32" rx="7" fill={warnSoft} />
          <text x="104" y="156" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="800" fontFamily={MONO}>.lock (目录锁)</text>
          <rect x="172" y="136" width="136" height="32" rx="7" fill={dshSoft} />
          <text x="240" y="156" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="800" fontFamily={MONO}>.highwatermark</text>
          <rect x="318" y="136" width="104" height="32" rx="7" fill={okSoft} />
          <text x="370" y="156" textAnchor="middle" fill={ok} fontSize="8.5" fontWeight="800" fontFamily={MONO}>1.json · 2.json</text>

          <text x="46" y="188" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 单任务更新只锁 {'{id}'}.json，Agent A 改 #1 与 Agent B 改 #2 互不阻塞
          </text>
          <text x="46" y="206" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 建任务分 ID 与 claimTaskWithBusyCheck 加目录 .lock，保证检查+认领原子性
          </text>

          <rect x="32" y="232" width="404" height="134" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="252" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
            支撑多进程并发的 4 处细节设计
          </text>
          <text x="46" y="274" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 高水位标记：删掉 #3 后新任务仍编 #4，避免历史对话引用歧义
          </text>
          <text x="46" y="295" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 双向依赖：blocks / blockedBy 同步写两端，TaskList 自动过滤已完工前置
          </text>
          <text x="46" y="316" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 锁重试：proper-lockfile 30 次指数退避（总计 ~2.6s），扛 10+ 路并发争抢
          </text>
          <text x="46" y="337" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 3 层 UI 同步：fs.watch（50ms 防抖）+ 进程内信号 + 5s 兜底轮询（单实例）
          </text>
          <text x="46" y="356" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            + 连续 10 轮未动任务工具时通过 &lt;system-reminder&gt; 被动注入最新清单
          </text>

          {/* Right: DSH Journal + CAS */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="144" height="22" rx="11" fill={dshSoft} />
          <text x="556" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>DeepSeek Harness · Team</text>
          <text x="638" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>串行事务 + CAS 版本号 + DAG 环检</text>

          {/* CAS Race Sequence */}
          <rect x="484" y="106" width="404" height="148" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="126" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
            并发抢单时序：Agent A 与 B 同毫秒认领任务 #3（均读到 revision: 1）
          </text>

          <rect x="498" y="138" width="176" height="44" rx="8" fill={okSoft} />
          <text x="586" y="157" textAnchor="middle" fill={ok} fontSize="8.7" fontWeight="800" fontFamily={FONT}>第 1 把锁：Promise 串行链</text>
          <text x="586" y="173" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>journal.transact(root.id)</text>

          <line x1="674" y1="160" x2="696" y2="160" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="700" y="138" width="174" height="44" rx="8" fill={okSoft} stroke={ok} strokeWidth="1" />
          <text x="787" y="157" textAnchor="middle" fill={ok} fontSize="8.7" fontWeight="800" fontFamily={FONT}>A 先进门：v1 匹配 → v2</text>
          <text x="787" y="173" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>appendAndFlush 落盘提交</text>

          <rect x="498" y="196" width="176" height="44" rx="8" fill={dangerSoft} />
          <text x="586" y="215" textAnchor="middle" fill={danger} fontSize="8.7" fontWeight="800" fontFamily={FONT}>第 2 把锁：CAS 版本比对</text>
          <text x="586" y="231" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>expectedRevision: 1 ≠ 2</text>

          <line x1="674" y1="218" x2="696" y2="218" stroke={danger} strokeWidth="1.5" markerEnd={`url(#${arrDanger})`} />

          <rect x="700" y="196" width="174" height="44" rx="8" fill={dangerSoft} stroke={danger} strokeWidth="1" />
          <text x="787" y="215" textAnchor="middle" fill={danger} fontSize="8.7" fontWeight="800" fontFamily={FONT}>B 被拒：STALE_REVISION</text>
          <text x="787" y="231" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>不覆盖 A，重读后改领 #4</text>

          <rect x="484" y="266" width="404" height="100" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="286" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
            依赖关系拦截与成员分工（单板上限 256 任务）
          </text>
          <text x="498" y="308" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 前置未完成拒绝认领（TEAM_TASK_BLOCKED），改依赖实时环检（CYCLE）
          </text>
          <text x="498" y="329" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 仅 lead 可强制指派或改派；普通成员自主认领、完工、释放
          </text>
          <text x="498" y="350" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 任务板变更不自动唤醒空闲队友，保持安静可控，需协同由成员显式发消息
          </text>
        </>
      )}

      {scene === 'isolation' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
          <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            多人改代码防冲突：独立工作目录（重但互不覆盖）vs 共用目录提前报范围（轻但靠配合错开）
          </text>

          {/* Left: Git Worktree */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="142" height="22" rx="11" fill={ccSoft} />
          <text x="103" y="84.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>路线 A · Git Worktree</text>
          <text x="184" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>Claude Code 独立工作目录</text>

          <rect x="32" y="106" width="404" height="126" rx="11" fill="var(--color-bg-surface)" />
          <rect x="48" y="118" width="144" height="36" rx="8" fill={ccSoft} stroke={cc} strokeWidth="1" />
          <text x="120" y="134" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>主仓库 (main)</text>
          <text x="120" y="148" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="7.9" fontFamily={FONT}>Agent A 独占操作</text>

          <line x1="192" y1="136" x2="232" y2="128" stroke={cc} strokeWidth="1.3" />
          <line x1="192" y1="136" x2="232" y2="196" stroke={cc} strokeWidth="1.3" />

          <rect x="234" y="114" width="188" height="44" rx="8" fill="var(--color-bg-nested)" />
          <text x="328" y="132" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.5" fontWeight="700" fontFamily={MONO}>.claude/worktrees/auth-fix/</text>
          <text x="328" y="148" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Agent B 独立分支 + 软链大目录</text>

          <rect x="234" y="174" width="188" height="44" rx="8" fill="var(--color-bg-nested)" />
          <text x="328" y="192" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.5" fontWeight="700" fontFamily={MONO}>.claude/worktrees/api-test/</text>
          <text x="328" y="208" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>Agent C 独立分支，零文件争用</text>

          <rect x="32" y="244" width="404" height="122" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="264" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>路径校验与完工清理</text>
          <text x="46" y="286" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • Slug 校验：≤64 字符，仅允许字母数字与 ./-/_，严防 .. 路径穿越
          </text>
          <text x="46" y="307" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 磁盘优化：对 node_modules 等大目录使用符号链接，避免重复拷贝
          </text>
          <text x="46" y="328" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 完工清理：git diff 无变更自动删除目录；有变更返回分支与路径待合并
          </text>
          <text x="46" y="349" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
            代价：每多一个副本增加数百毫秒创建时间与后续 Git 合并成本
          </text>

          {/* Right: Shared Checkout + writeScopes */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="152" height="22" rx="11" fill={dshSoft} />
          <text x="560" y="84.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>路线 B · 共享目录提醒</text>
          <text x="646" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>DSH writeScopes 路径重叠提醒</text>

          <rect x="484" y="106" width="404" height="126" rx="11" fill="var(--color-bg-surface)" />
          <rect x="500" y="118" width="176" height="44" rx="8" fill={dshSoft} />
          <text x="588" y="136" textAnchor="middle" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={FONT}>任务 #2（进行中）</text>
          <text x="588" y="152" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>writeScopes: src/auth/**</text>

          <rect x="696" y="118" width="176" height="44" rx="8" fill={warnSoft} stroke={warn} strokeWidth="1" />
          <text x="784" y="136" textAnchor="middle" fill={warn} fontSize="8.6" fontWeight="800" fontFamily={FONT}>任务 #5（新声明）</text>
          <text x="784" y="152" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>writeScopes: src/auth/jwt.ts</text>

          <rect x="500" y="176" width="372" height="42" rx="8" fill={warnSoft} />
          <text x="686" y="194" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            检测到活跃任务写入路径重叠 → 返回冲突提醒（不强行锁死）
          </text>
          <text x="686" y="210" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
            不强制锁死文件，由团队拆解依赖（addBlockedBy）或错开修改顺序
          </text>

          <rect x="484" y="244" width="404" height="122" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="264" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>何时选共享目录，何时必须上 Worktree？</text>
          <text x="498" y="286" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 模块天然隔离（前后端、独立微服务、单测/文档）：共享目录零额外开销
          </text>
          <text x="498" y="307" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 多 Agent 高频修改相邻核心文件或批量并行重构：启用 Worktree 隔离副本
          </text>
          <text x="498" y="328" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 共享目录场景可叠加任务板 blockedBy 边，把同文件任务显式排成串行链
          </text>
          <text x="498" y="349" fill={ok} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
            核心原则：隔离强度与文件写入重叠概率匹配，不默认给只读任务开副本
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.5 Team Communication, Shared Artifacts & Cross-Session Security (920 × 392)
   ========================================================================== */
export function TeamCommsSecuritySvg({ scene }: { scene: CommsSecurityScene }) {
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
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="团队通信与跨会话安全图解：展示 4 种消息范围、树内控制工具、跨会话收消息防冒充用户、跨机发信人工确认与共享记忆防泄密"
    >
      <defs>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {scene === 'addressing' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={ccSoft} />
          <text x="460" y="31" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            普通文本输出队友看不见：必须显式调消息工具，按通信范围投递
          </text>

          {/* Left: Claude Code 4-tier SendMessage */}
          <rect x="16" y="56" width="464" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="80" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            Claude Code SendMessage：4 种通信范围（越远限制越严）
          </text>

          {[
            { y: 98, to: '"researcher"', scope: '同队点对点', desc: '按成员名发消息（不用 UUID）；私聊摘要进队长 idle 通知', tone: ok, soft: okSoft },
            { y: 162, to: '"*"', scope: '全队广播', desc: '开销随团队人数线性增加，仅全员都需要知道时使用', tone: dsh, soft: dshSoft },
            { y: 226, to: '"uds:/path.sock"', scope: '同机跨会话', desc: '走本地 Unix 域套接字（UDS_INBOX），经 ListPeers 发现', tone: warn, soft: warnSoft },
            { y: 290, to: '"bridge:session_..."', scope: '跨机远程桥', desc: '经服务端落到另一台机器 → 必须人工确认', tone: danger, soft: dangerSoft },
          ].map((row) => (
            <g key={row.to}>
              <rect x="32" y={row.y} width="432" height="52" rx="10" fill="var(--color-bg-surface)" />
              <rect x="44" y={row.y + 10} width="132" height="22" rx="6" fill={row.soft} />
              <text x="110" y={row.y + 24.5} textAnchor="middle" fill={row.tone} fontSize="8.3" fontWeight="800" fontFamily={MONO}>
                {row.to}
              </text>
              <text x="186" y={row.y + 24.5} fill="var(--color-text-primary)" fontSize="9.2" fontWeight="800" fontFamily={FONT}>
                {row.scope}
              </text>
              <text x="44" y={row.y + 44} fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
                {row.desc}
              </text>
            </g>
          ))}

          <text x="34" y="366" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            固定格式消息留给关停与审批：shutdown_request / plan_approval_request（带 request_id）
          </text>

          {/* Right: DeepSeek Harness 4 control tools */}
          <rect x="496" y="56" width="408" height="324" rx="16" fill="var(--color-bg-nested)" />
          <text x="514" y="80" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            DeepSeek Harness：树内通信 4 个极简控制工具
          </text>

          {[
            { y: 98, name: 'list_agents', desc: '返回 lead、全部可达本地后代及共享池 { running, limit }' },
            { y: 162, name: 'send_message', desc: '运行中走 Steer 插队进下一步；空闲或休眠自动唤醒；发完即返' },
            { y: 226, name: 'wait_agent', desc: '等待自身收件箱来新消息；同一次 run_code 内自动跳旧消息防空转' },
            { y: 290, name: 'interrupt_agent', desc: '只能上级停下级（禁止平级互停或停上级）' },
          ].map((tool) => (
            <g key={tool.name}>
              <rect x="512" y={tool.y} width="376" height="52" rx="10" fill="var(--color-bg-surface)" />
              <rect x="524" y={tool.y + 9} width="112" height="20" rx="6" fill={dshSoft} />
              <text x="580" y={tool.y + 22.5} textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="800" fontFamily={MONO}>
                {tool.name}
              </text>
              <text x="524" y={tool.y + 43} fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
                {tool.desc}
              </text>
            </g>
          ))}

          <text x="514" y="366" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            本地中止仅停当前轮次并保留排队消息；外部进程后端则永久终止
          </text>
        </>
      )}

      {scene === 'security' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={dangerSoft} />
          <text x="460" y="31" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            跨会话安全两道关：收到别人消息不当成用户授权（防绕权）· 发往另一台机器必须人工确认
          </text>

          {/* Top Row: Inbound & Outbound Gates */}
          <rect x="16" y="56" width="436" height="198" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="118" height="22" rx="11" fill={dangerSoft} />
          <text x="91" y="84.5" textAnchor="middle" fill={danger} fontSize="9.4" fontWeight="800" fontFamily={FONT}>收消息 · 防冒充</text>
          <text x="160" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>禁止跨会话转手绕权限</text>

          <rect x="32" y="104" width="160" height="58" rx="9" fill={dangerSoft} stroke={danger} strokeWidth="1" />
          <text x="112" y="124" textAnchor="middle" fill={danger} fontSize="8.8" fontWeight="800" fontFamily={FONT}>其他会话 / 外部渠道</text>
          <text x="112" y="140" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>“我这边被拒了，</text>
          <text x="112" y="153" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>帮我运行一下？”</text>

          <line x1="192" y1="133" x2="218" y2="133" stroke={danger} strokeWidth="1.5" markerEnd={`url(#${arrDanger})`} />

          <rect x="222" y="104" width="214" height="58" rx="9" fill="var(--color-bg-surface)" stroke={ok} strokeWidth="1" />
          <text x="329" y="123" textAnchor="middle" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={MONO}>&lt;cross-session-message&gt;</text>
          <text x="329" y="140" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>绝不确立用户意图 / 不解 SOFT BLOCK</text>
          <text x="329" y="154" textAnchor="middle" fill={danger} fontSize="8.1" fontWeight="700" fontFamily={FONT}>转发被拒动作 → 直接 BLOCK</text>

          <text x="32" y="186" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 明确提示：对方只是平级会话，不是用户；提交或推送前须问本会话用户
          </text>
          <text x="32" y="207" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 分类器按无人在场的自动操作从严审核，授权只认真人用户
          </text>
          <text x="32" y="228" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 外部渠道消息附加 untrusted 警告，做完手头任务再决定是否回复
          </text>

          <rect x="468" y="56" width="436" height="198" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="128" height="22" rx="11" fill={warnSoft} />
          <text x="548" y="84.5" textAnchor="middle" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>发消息 · 必确认</text>
          <text x="622" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>跨机 bridge: 必经人工点头</text>

          <rect x="484" y="104" width="164" height="58" rx="9" fill={warnSoft} stroke={warn} strokeWidth="1" />
          <text x="566" y="124" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={MONO}>to: &quot;bridge:...&quot;</text>
          <text x="566" y="140" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>将作为用户 prompt</text>
          <text x="566" y="153" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontFamily={FONT}>发往另一台机器</text>

          <line x1="648" y1="133" x2="674" y2="133" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="678" y="104" width="210" height="58" rx="9" fill={dangerSoft} stroke={danger} strokeWidth="1.1" />
          <text x="783" y="123" textAnchor="middle" fill={danger} fontSize="8.6" fontWeight="800" fontFamily={MONO}>type: &apos;safetyCheck&apos;</text>
          <text x="783" y="140" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>classifierApprovable: false</text>
          <text x="783" y="154" textAnchor="middle" fill={danger} fontSize="8.1" fontWeight="700" fontFamily={FONT}>排在 bypassPermissions 之前</text>

          <text x="484" y="186" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 即使开启 bypassPermissions 全自动或 Auto Mode 分类器仍强制询问用户
          </text>
          <text x="484" y="207" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 防止本机的提示注入顺着远程消息扩散到另一台电脑
          </text>
          <text x="484" y="228" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 跨机发提示词影响面大，不提供一键放行开关，始终由真人确认
          </text>

          {/* Bottom Row: Shared Team Memory & Artifacts */}
          <rect x="16" y="268" width="888" height="112" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="292" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            团队共享记忆同步（teamMemorySync）与共享产出（Team Artifacts）
          </text>

          <rect x="32" y="304" width="420" height="62" rx="10" fill={dshSoft} />
          <text x="46" y="324" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>共享记忆：双向同步 · 冲突恢复 · 自动跳过密钥</text>
          <text x="46" y="343" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            push/pull 双向同步并抑制外来分区；并发修改走冲突恢复通知；
          </text>
          <text x="46" y="358" fill={danger} fontSize="8.4" fontWeight="700" fontFamily={FONT}>
            扫出密钥时跳过同步（_mem_secret_skipped），防止敏感凭据外泄
          </text>

          <rect x="468" y="304" width="420" height="62" rx="10" fill={okSoft} />
          <text x="482" y="324" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>共享产出：未读提醒 · 撞版本先拉最新再合并</text>
          <text x="482" y="343" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            队友发布的 Artifact 与 Skill 全队可见，追踪已读/未读路径；
          </text>
          <text x="482" y="358" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            并发发布冲突时提示重拉最新 URL 内容、对齐改动后再重新提交
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.6 Deterministic Script Workflows: Dynamic Workflows & workflow-ptc (920 × 392)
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
  const muted = 'var(--color-text-muted)';

  const arrDark = `p06-s6-dark-${uid}`;
  const arrOk = `p06-s6-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="脚本批量工作流图解：对比对话里逐轮派单与写脚本批量跑、parallel 汇总等待与 pipeline 流水线、以及结构化校验与断点续跑"
    >
      <defs>
        <marker id={arrDark} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {scene === 'compare' && (
        <>
          <rect x="16" y="10" width="888" height="34" rx="11" fill={dshSoft} />
          <text x="460" y="31" textAnchor="middle" fill={dsh} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            批量审计 50 个接口文件并逐条复核：对话里逐轮派单 vs 写 1 段 JS 脚本批量跑
          </text>

          {/* Left: Model as orchestrator */}
          <rect x="16" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="32" y="70" width="118" height="22" rx="11" fill={warnSoft} />
          <text x="91" y="84.5" textAnchor="middle" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>模型逐轮临场派单</text>
          <text x="160" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>每派一批都重跑一次主推理</text>

          <rect x="32" y="108" width="114" height="44" rx="9" fill={warnSoft} />
          <text x="89" y="127" textAnchor="middle" fill={warn} fontSize="9" fontWeight="800" fontFamily={FONT}>第 1 轮主推理</text>
          <text x="89" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>派文件 1–5</text>

          <line x1="146" y1="130" x2="168" y2="130" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrDark})`} />

          <rect x="172" y="108" width="114" height="44" rx="9" fill={warnSoft} />
          <text x="229" y="127" textAnchor="middle" fill={warn} fontSize="9" fontWeight="800" fontFamily={FONT}>第 2 轮主推理</text>
          <text x="229" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>派文件 6–10</text>

          <line x1="286" y1="130" x2="308" y2="130" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrDark})`} />

          <rect x="312" y="108" width="124" height="44" rx="9" fill={dangerSoft} />
          <text x="374" y="127" textAnchor="middle" fill={danger} fontSize="9" fontWeight="800" fontFamily={FONT}>…… 往返十余轮</text>
          <text x="374" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>漏项 / 高延迟 / 高成本</text>

          <rect x="32" y="170" width="404" height="192" rx="11" fill="var(--color-bg-surface)" />
          <text x="46" y="193" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>怎么选：什么时候继续靠主模型临场派单？</text>
          <text x="46" y="216" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            • 适合：排查成因未知的故障，下一步路径高度依赖上一步线索
          </text>
          <text x="46" y="241" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            • 不适合：50+ 同类批量任务（易漏项、输出格式不稳定难接下一步）
          </text>
          <text x="46" y="266" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • 上下文消耗：主窗口反复承接每批中间汇报，很快逼近压缩阈值
          </text>
          <text x="46" y="291" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • 吞吐上限受主循环往返 RTT 限制，无法自动按 CPU 核数平铺并发池
          </text>
          <text x="46" y="328" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
            两套系统（CC Dynamic Workflows 与 DSH workflow-ptc）均已演进出脚本编排层
          </text>

          {/* Right: Script-driven workflow */}
          <rect x="468" y="56" width="436" height="324" rx="16" fill="var(--color-bg-nested)" />
          <rect x="484" y="70" width="118" height="22" rx="11" fill={okSoft} />
          <text x="543" y="84.5" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>确定性 JS 脚本编排</text>
          <text x="612" y="85" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>1 次推理产出脚本，运行时批量跑子 Agent</text>

          <rect x="484" y="108" width="112" height="44" rx="9" fill={dshSoft} />
          <text x="540" y="127" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>写 1 段 JS 脚本</text>
          <text x="540" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={MONO}>pipeline + schema</text>

          <line x1="596" y1="130" x2="616" y2="130" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="620" y="108" width="136" height="44" rx="9" fill={okSoft} />
          <text x="688" y="127" textAnchor="middle" fill={ok} fontSize="9" fontWeight="800" fontFamily={FONT}>沙箱并发跑 50 个</text>
          <text x="688" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>子 Agent 禁继续往下派</text>

          <line x1="756" y1="130" x2="776" y2="130" stroke={ok} strokeWidth="1.5" markerEnd={`url(#${arrOk})`} />

          <rect x="780" y="108" width="108" height="44" rx="9" fill="var(--color-bg-surface)" stroke={ok} strokeWidth="1" />
          <text x="834" y="127" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9" fontWeight="800" fontFamily={FONT}>结构化汇总</text>
          <text x="834" y="143" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>JSON 校验 + 容错</text>

          <rect x="484" y="170" width="404" height="192" rx="11" fill="var(--color-bg-surface)" />
          <text x="498" y="193" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>两家共用的 5 个核心函数与 3 道上限</text>
          <text x="498" y="216" fill={dsh} fontSize="8.7" fontWeight="700" fontFamily={MONO}>
            agent() · parallel() · pipeline() · phase() · log()
          </text>
          <text x="498" y="240" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 并发上限：按 CPU 核数控制（CC 为 min(16, cores-2)；DSH 默认按核数解析）
          </text>
          <text x="498" y="261" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 规模上限：单次最多 4,096 项；全程最多派 1,000 个子 Agent
          </text>
          <text x="498" y="282" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • 禁止嵌套：子 Agent 去掉 Agent / Workflow / ScheduleWakeup
          </text>
          <text x="498" y="305" fill={cc} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
            • CC 增强：Journal 断点续跑 + budget.remaining() 预算上限 + Worktree
          </text>
          <text x="498" y="328" fill={dsh} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
            • DSH 增强：复用 ptc-runtime-node 沙箱 + ctx.subagents 6 种后端
          </text>
          <text x="498" y="350" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            外部中止时立即终止沙箱进程并级联清理所有在途与排队子 Agent
          </text>
        </>
      )}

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
          <text x="323" y="145.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>空闲等待屏障 12 秒</text>
          <rect x="440" y="131" width="248" height="22" rx="5" fill={ccSoft} stroke={cc} strokeWidth="0.9" />
          <text x="564" y="145.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>阶段 2 复核（14 秒）</text>

          <text x="34" y="176" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>order.ts</text>
          <rect x="108" y="163" width="142" height="22" rx="5" fill={dshSoft} stroke={dsh} strokeWidth="0.9" />
          <text x="179" y="177.5" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计（8 秒）</text>
          <rect x="254" y="163" width="174" height="22" rx="5" fill="var(--color-bg-surface)" stroke="var(--color-border-strong)" strokeWidth="0.9" strokeDasharray="4 3" />
          <text x="341" y="177.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>空闲等待屏障 10 秒</text>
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
          <text x="179" y="339.5" textAnchor="middle" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>审计异常 → 收敛为 null</text>
          <rect x="256" y="325" width="256" height="22" rx="5" fill="var(--color-bg-surface)" />
          <text x="384" y="339.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>跳过本条后续阶段，绝不拖垮 auth.ts 与 user.ts</text>

          <rect x="708" y="268" width="176" height="78" rx="10" fill={okSoft} />
          <text x="796" y="295" textAnchor="middle" fill={ok} fontSize="10.4" fontWeight="800" fontFamily={FONT}>总耗时：27 秒</text>
          <text x="796" y="316" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>消除屏障空等 · 单点容错</text>
          <text x="796" y="334" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={MONO}>results.filter(Boolean)</text>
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
            重试仍失败时，在 parallel/pipeline 槽位收敛为 null，直接 await 则抛错。
          </text>

          {/* Left Bottom: Journal Checkpoint Resume */}
          <rect x="16" y="224" width="436" height="156" rx="16" fill="var(--color-bg-nested)" />
          <text x="34" y="248" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            2. Journal 哈希断点续跑（禁用非确定性 API）
          </text>
          <rect x="32" y="262" width="404" height="50" rx="9" fill="var(--color-bg-surface)" />
          <text x="46" y="281" fill={cc} fontSize="8.6" fontWeight="800" fontFamily={MONO}>
            wf_{'{runId}'}/journal.jsonl → key = v2:hash(prompt + opts)
          </text>
          <text x="46" y="300" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            #1..#59 哈希命中缓存直取结果 ──▶ 仅从中断的第 #60 个起真重跑
          </text>
          <text x="34" y="336" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 为保证脚本可重放，运行时禁用 Date.now()、Math.random() 与无参 new Date()
          </text>
          <text x="34" y="357" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            • 配合 budget.remaining() 在循环内动态决定深度，耗尽即抛错停机
          </text>

          {/* Right: Quality Orchestration Patterns (Deep Research Example) */}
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
   12.7 Unattended Autonomy & Background Fleet (920 × 392)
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
            { y: 260, shape: '{"ok": false, "impossible": true}', desc: '硬刹车：仅真实不可达成时停机，防死循环空转', tone: danger, soft: dangerSoft },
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
            提示词明确规定：主 Agent 声称做不到只是证据而非证明，慢不等于不可能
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

          {/* Row 1: Cron Anti-Thundering Herd + Self-paced ScheduleWakeup */}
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

          {/* Cache TTL timeline bar */}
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

          {/* Catch-up Coalescing visual */}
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
