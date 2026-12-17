import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type DualDivergenceId =
  | 'core-assembly'
  | 'capability-boundary'
  | 'state-foundation';

/* ==========================================================================
   5.1 Layer 1: Four Canonical Agent Orchestration Architectures (920 × 372)
   Direct-display spectrum + inline mini-topologies (no scenario picker needed)
   ========================================================================== */
export function OrchestrationPatternsSvg() {
  const uid = useId().replace(/:/g, '');
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const sig = 'var(--color-signal)';
  const sigSoft = 'var(--color-signal-soft)';
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';

  const arrWarn = `p00-o-w-${uid}`;
  const arrSig = `p00-o-s-${uid}`;
  const arrCC = `p00-o-c-${uid}`;
  const arrDSH = `p00-o-d-${uid}`;

  return (
    <svg
      viewBox="0 0 920 372"
      className="h-auto w-full select-none"
      role="img"
      aria-label="四大正统 Agent 编排架构光谱图：确定性工作流、先规划后执行、单 Agent 自主循环 ReAct、多 Agent 协作"
    >
      <defs>
        <linearGradient id={`p00-orch-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={warn} />
          <stop offset="35%" stopColor={sig} />
          <stop offset="68%" stopColor={cc} />
          <stop offset="100%" stopColor={dsh} />
        </linearGradient>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
        <marker id={arrSig} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={sig} />
        </marker>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Axis Rail */}
      <rect x="16" y="10" width="888" height="60" rx="14" fill="var(--color-bg-nested)" />
      <text x="34" y="31" fill={warn} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ← 代码控路径（确定性高 · 成本有界 · 可审计）
      </text>
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        编排层核心分水岭：谁决定下一步？
      </text>
      <text x="886" y="31" textAnchor="end" fill={dsh} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        模型控路径（自主度高 · 应对开放任务）→
      </text>

      <rect x="64" y="46" width="792" height="5" rx="2.5" fill={`url(#p00-orch-grad-${uid})`} opacity="0.35" />
      {[
        { x: 122, color: warn },
        { x: 348, color: sig },
        { x: 572, color: cc },
        { x: 798, color: dsh },
      ].map((dot) => (
        <circle key={dot.x} cx={dot.x} cy={48.5} r="5.5" fill={dot.color} />
      ))}

      {/* ================================================================
          4 Horizontal Canonical Architecture Cards (w=212, gap=13.3 -> 16..904)
         ================================================================ */}

      {/* CARD 1: Deterministic Workflows / State Graph */}
      <g>
        <line x1="122" y1="54" x2="122" y2="84" stroke={warn} strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="16" y="84" width="212" height="226" rx="16" fill="var(--color-bg-nested)" />
        <rect x="28" y="96" width="54" height="20" rx="10" fill={warnSoft} />
        <text x="55" y="109.5" textAnchor="middle" fill={warn} fontSize="10" fontWeight="700" fontFamily={MONO}>
          架构 01
        </text>
        <text x="216" y="109.5" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          代码主导
        </text>
        <text x="28" y="138" fill="var(--color-text-primary)" fontSize="13.8" fontWeight="800" fontFamily={FONT}>
          确定性工作流 / 状态图
        </text>
        <text x="28" y="155" fill={warn} fontSize="10" fontWeight="600" fontFamily={MONO}>
          Workflows · State Graph
        </text>

        {/* Mini Topology Diagram */}
        <rect x="28" y="166" width="188" height="68" rx="11" fill="var(--color-bg-surface)" />
        <rect x="38" y="187" width="38" height="24" rx="6" fill="var(--color-bg-nested)" />
        <text x="57" y="202.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          路由
        </text>
        <line x1="76" y1="199" x2="94" y2="184" stroke={warn} strokeWidth="1.4" markerEnd={`url(#${arrWarn})`} />
        <line x1="76" y1="199" x2="94" y2="214" stroke={warn} strokeWidth="1.4" markerEnd={`url(#${arrWarn})`} />
        <rect x="98" y="173" width="44" height="20" rx="5" fill={warnSoft} />
        <text x="120" y="186" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
          自动过
        </text>
        <rect x="98" y="205" width="44" height="20" rx="5" fill="var(--color-bg-nested)" stroke={warn} strokeWidth="1" strokeDasharray="2 2" />
        <text x="120" y="218" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
          审批暂停
        </text>
        <line x1="142" y1="183" x2="162" y2="195" stroke={warn} strokeWidth="1.3" markerEnd={`url(#${arrWarn})`} />
        <line x1="142" y1="215" x2="162" y2="203" stroke={warn} strokeWidth="1.3" markerEnd={`url(#${arrWarn})`} />
        <rect x="166" y="187" width="40" height="24" rx="6" fill="var(--color-bg-nested)" />
        <text x="186" y="202.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          存盘
        </text>

        {/* Bullets */}
        <text x="28" y="253" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 链式 / 路由 / 并行 / 评估循环
        </text>
        <text x="28" y="271" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 支持 Checkpoint 跨天审批续跑
        </text>
        <text x="28" y="294" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          适用：风控、退款审批、合规 SOP
        </text>
      </g>

      {/* CARD 2: Plan-and-Execute */}
      <g>
        <line x1="348" y1="54" x2="348" y2="84" stroke={sig} strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="241" y="84" width="212" height="226" rx="16" fill="var(--color-bg-nested)" />
        <rect x="253" y="96" width="54" height="20" rx="10" fill={sigSoft} />
        <text x="280" y="109.5" textAnchor="middle" fill={sig} fontSize="10" fontWeight="700" fontFamily={MONO}>
          架构 02
        </text>
        <text x="441" y="109.5" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          规划/执行解耦
        </text>
        <text x="253" y="138" fill="var(--color-text-primary)" fontSize="13.8" fontWeight="800" fontFamily={FONT}>
          先规划后执行
        </text>
        <text x="253" y="155" fill={sig} fontSize="10" fontWeight="600" fontFamily={MONO}>
          Plan-and-Execute
        </text>

        {/* Mini Topology Diagram */}
        <rect x="253" y="166" width="188" height="68" rx="11" fill="var(--color-bg-surface)" />
        <rect x="263" y="177" width="52" height="32" rx="7" fill={sigSoft} />
        <text x="289" y="191" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          Planner
        </text>
        <text x="289" y="203" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={FONT}>
          拆计划表
        </text>
        <line x1="315" y1="193" x2="335" y2="193" stroke={sig} strokeWidth="1.4" markerEnd={`url(#${arrSig})`} />
        <rect x="339" y="177" width="90" height="32" rx="7" fill="var(--color-bg-nested)" />
        <text x="384" y="191" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          Executor 逐项跑
        </text>
        <text x="384" y="203" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={MONO}>
          [1] → [2] → [3]
        </text>
        <path d="M 384 209 L 384 224 L 289 224 L 289 213" fill="none" stroke={sig} strokeWidth="1.2" strokeDasharray="3 2" markerEnd={`url(#${arrSig})`} />
        <text x="337" y="221" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8" fontFamily={FONT}>
          遇错重规划
        </text>

        <text x="253" y="253" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 大模型定路线，小模型/代码执行
        </text>
        <text x="253" y="271" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 减少每步高频调强模型的成本
        </text>
        <text x="253" y="294" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          适用：长程报告、多步数据流水线
        </text>
      </g>

      {/* CARD 3: ReAct Single-Agent Autonomous Loop */}
      <g>
        <line x1="572" y1="54" x2="572" y2="84" stroke={cc} strokeWidth="1.4" strokeDasharray="3 3" />
        <rect x="466" y="84" width="212" height="226" rx="16" fill="var(--color-bg-nested)" stroke={cc} strokeWidth="1.2" strokeOpacity="0.45" />
        <rect x="478" y="96" width="54" height="20" rx="10" fill={ccSoft} />
        <text x="505" y="109.5" textAnchor="middle" fill={cc} fontSize="10" fontWeight="700" fontFamily={MONO}>
          架构 03
        </text>
        <text x="666" y="109.5" textAnchor="end" fill={cc} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
          模型主导
        </text>
        <text x="478" y="138" fill="var(--color-text-primary)" fontSize="13.8" fontWeight="800" fontFamily={FONT}>
          单 Agent 自主循环
        </text>
        <text x="478" y="155" fill={cc} fontSize="10" fontWeight="600" fontFamily={MONO}>
          ReAct Autonomous Loop
        </text>

        {/* Mini Topology Diagram */}
        <rect x="478" y="166" width="188" height="68" rx="11" fill="var(--color-bg-surface)" />
        <rect x="488" y="177" width="48" height="28" rx="7" fill={ccSoft} />
        <text x="512" y="194" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          LLM 思考
        </text>
        <line x1="536" y1="191" x2="554" y2="191" stroke={cc} strokeWidth="1.4" markerEnd={`url(#${arrCC})`} />
        <rect x="558" y="177" width="44" height="28" rx="7" fill="var(--color-bg-nested)" />
        <text x="580" y="194" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
          调工具
        </text>
        <line x1="602" y1="191" x2="616" y2="191" stroke={cc} strokeWidth="1.4" markerEnd={`url(#${arrCC})`} />
        <rect x="620" y="177" width="38" height="28" rx="7" fill="var(--color-bg-nested)" />
        <text x="639" y="194" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>
          观察
        </text>
        <path d="M 639 205 L 639 223 L 512 223 L 512 209" fill="none" stroke={cc} strokeWidth="1.4" markerEnd={`url(#${arrCC})`} />
        <text x="576" y="220" textAnchor="middle" fill={cc} fontSize="8.2" fontWeight="700" fontFamily={MONO}>
          while (hasToolCall)
        </text>

        <text x="478" y="253" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 不预画流程，看现场结果动态决策
        </text>
        <text x="478" y="271" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 主流通用编码 Agent 默认皆为此类
        </text>
        <text x="478" y="294" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          适用：软件工程、排障、开放探索
        </text>
      </g>

      {/* CARD 4: Multi-Agent Topologies */}
      <g>
        <line x1="798" y1="54" x2="798" y2="84" stroke={dsh} strokeWidth="1.4" strokeDasharray="3 3" />
        <rect x="692" y="84" width="212" height="226" rx="16" fill="var(--color-bg-nested)" stroke={dsh} strokeWidth="1.2" strokeOpacity="0.45" />
        <rect x="704" y="96" width="54" height="20" rx="10" fill={dshSoft} />
        <text x="731" y="109.5" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="700" fontFamily={MONO}>
          架构 04
        </text>
        <text x="892" y="109.5" textAnchor="end" fill={dsh} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
          水平分治
        </text>
        <text x="704" y="138" fill="var(--color-text-primary)" fontSize="13.8" fontWeight="800" fontFamily={FONT}>
          多 Agent 协作拓扑
        </text>
        <text x="704" y="155" fill={dsh} fontSize="10" fontWeight="600" fontFamily={MONO}>
          Supervisor · Handoffs
        </text>

        {/* Mini Topology Diagram: Supervisor (left) + Handoff (right) */}
        <rect x="704" y="166" width="188" height="68" rx="11" fill="var(--color-bg-surface)" />
        {/* Left mini: Hub-and-Spoke */}
        <rect x="726" y="173" width="46" height="18" rx="5" fill={dshSoft} />
        <text x="749" y="185" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
          协调者
        </text>
        <line x1="742" y1="191" x2="728" y2="205" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrDSH})`} />
        <line x1="756" y1="191" x2="770" y2="205" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrDSH})`} />
        <rect x="712" y="208" width="32" height="18" rx="5" fill="var(--color-bg-nested)" />
        <text x="728" y="220" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontWeight="600" fontFamily={FONT}>
          子A
        </text>
        <rect x="754" y="208" width="32" height="18" rx="5" fill="var(--color-bg-nested)" />
        <text x="770" y="220" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8" fontWeight="600" fontFamily={FONT}>
          子B
        </text>

        {/* Divider */}
        <line x1="798" y1="175" x2="798" y2="226" stroke="var(--color-border-subtle)" strokeWidth="1" />

        {/* Right mini: Peer Handoffs */}
        <rect x="808" y="178" width="32" height="20" rx="6" fill="var(--color-bg-nested)" />
        <text x="824" y="191" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.2" fontWeight="700" fontFamily={FONT}>
          A
        </text>
        <line x1="840" y1="188" x2="854" y2="188" stroke={dsh} strokeWidth="1.2" markerEnd={`url(#${arrDSH})`} />
        <rect x="858" y="178" width="26" height="20" rx="6" fill={dshSoft} />
        <text x="871" y="191" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
          B
        </text>
        <text x="846" y="218" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
          对等交接 / 团队
        </text>

        <text x="704" y="253" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 中心派单汇总 vs 对等 Handoff
        </text>
        <text x="704" y="271" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
          · 隔离探索噪声与工具过载问题
        </text>
        <text x="704" y="294" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
          适用：大仓并行探索、跨专业协同
        </text>
      </g>

      {/* Bottom Clarifying Strip: Frameworks & SDKs != Architecture */}
      <rect x="16" y="322" width="888" height="40" rx="12" fill="var(--color-bg-nested)" />
      <text x="460" y="346.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11.2" fontWeight="600" fontFamily={FONT}>
        概念厘清：LangGraph、CrewAI、OpenAI Agents SDK、PydanticAI、Google ADK 均为「实现框架或封装 SDK」，而非独立的架构范式
      </text>
    </svg>
  );
}

/* ==========================================================================
   5.2 Layer 2: Agent = Model + Harness (Whole-Book Architecture Map, 920 × 356)
   Directly connects Part I (Ch.01-04) -> Part II (Ch.06-12)
   ========================================================================== */
export function AgentHarnessMapSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';

  const pillars = [
    { ch: '第 06 章', name: '执行循环与持久化', desc: '主循环 · 工具并发 · 断点恢复', x: 34, y: 158 },
    { ch: '第 07 章', name: '上下文与成本', desc: '前缀缓存锁 · 分级压缩 · 溢写', x: 252, y: 158 },
    { ch: '第 08 章', name: '工具与扩展编排', desc: '按需加载 · 流式并发 / PTC · MCP', x: 470, y: 158 },
    { ch: '第 09 章', name: '权限与安全审批', desc: '规则链 · OS 沙箱 · AI 审核', x: 688, y: 158 },
    { ch: '第 10 章', name: '记忆检索与技能', desc: '双层索引 · 跨会话检索 · 技能披露', x: 142, y: 244 },
    { ch: '第 11 章', name: '多 Agent 与长任务', desc: '子代理隔离 · Worktree · 自治调度', x: 360, y: 244 },
    { ch: '第 12 章', name: '可观测与评测', desc: 'Span 归因 · 脱敏 · 无密钥回放', x: 578, y: 244 },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Agent 等于 Model 加 Harness 架构全景图，串联第一卷模型原理与第二卷七大工程子系统"
    >
      {/* Top Tier: Frontier Model (Part I) */}
      <rect x="16" y="12" width="888" height="82" rx="18" fill="var(--color-bg-nested)" />
      <rect x="34" y="26" width="118" height="22" rx="11" fill={ccSoft} />
      <text x="93" y="40.5" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        MODEL · 第一卷
      </text>
      <text x="166" y="42" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="800" fontFamily={FONT}>
        前沿推理大模型（第 01–04 章）：负责语言理解、规划推理与工具决策
      </text>
      <text x="34" y="72" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
        Transformer 注意力与 KV Cache 边界 · RLHF/DPO 对齐 · MoE/MLA 提效 · Test-Time 推理与原生工具调用能力
      </text>

      {/* Bottom Tier: Agent Harness (Part II, 7 Engineering Pillars) */}
      <rect x="16" y="110" width="888" height="232" rx="18" fill="var(--color-bg-nested)" />
      <rect x="34" y="124" width="136" height="22" rx="11" fill={dshSoft} />
      <text x="102" y="138.5" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        HARNESS · 第二卷
      </text>
      <text x="184" y="139.5" fill="var(--color-text-primary)" fontSize="13" fontWeight="800" fontFamily={FONT}>
        运行时工程底座（第 06–12 章）：决定 Agent 能否低延迟、低成本、安全可控地跑在生产环境
      </text>

      {pillars.map((p) => (
        <g key={p.ch}>
          <rect x={p.x} y={p.y} width="200" height="72" rx="13" fill="var(--color-bg-surface)" />
          <text x={p.x + 14} y={p.y + 22} fill={dsh} fontSize="10" fontWeight="700" fontFamily={MONO}>
            {p.ch}
          </text>
          <text x={p.x + 14} y={p.y + 42} fill="var(--color-text-primary)" fontSize="12.5" fontWeight="800" fontFamily={FONT}>
            {p.name}
          </text>
          <text x={p.x + 14} y={p.y + 60} fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            {p.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   5.3 Dual Harness Deep Dive: Claude Code vs DeepSeek Harness (920 × 356)
   Direct side-by-side architectural comparison per dimension
   ========================================================================== */
export function DualHarnessSvg({ aspectId }: { aspectId: DualDivergenceId }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const arrCC = `p00-dh-cc-${uid}`;
  const arrDSH = `p00-dh-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label={`Claude Code 与 DeepSeek Harness 运行时工程架构对照：${aspectId}`}
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      <rect x="16" y="10" width="436" height="336" rx="18" fill="var(--color-bg-nested)" />
      <rect x="468" y="10" width="436" height="336" rx="18" fill="var(--color-bg-nested)" />

      {/* Brand Pills */}
      <rect x="32" y="24" width="100" height="24" rx="12" fill={ccSoft} />
      <text x="82" y="40" textAnchor="middle" fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <rect x="484" y="24" width="132" height="24" rx="12" fill={dshSoft} />
      <text x="550" y="40" textAnchor="middle" fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>

      {/* 01 Core Assembly */}
      {aspectId === 'core-assembly' && (
        <g>
          <text x="144" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            固定核心 + 外围扩展
          </text>
          <text x="628" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            Cordis 插件化架构
          </text>

          {/* CC */}
          <rect x="32" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          {[
            { x: 48, y: 76, w: 180, name: 'query.ts 主循环', sub: '固定 async function*' },
            { x: 240, y: 76, w: 180, name: '内置工具 + 5 级压缩', sub: '直接调用 · 零调度开销' },
            { x: 48, y: 140, w: 180, name: '自研 React/Ink UI', sub: '轻量终端渲染引擎' },
            { x: 240, y: 140, w: 180, name: '内部实验开关', sub: '发行构建时按需裁剪', dashed: true },
          ].map((box) => (
            <g key={box.name}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height="52"
                rx="11"
                fill="var(--color-bg-nested)"
                stroke={box.dashed ? cc : 'none'}
                strokeWidth="1.2"
                strokeDasharray={box.dashed ? '4 3' : undefined}
              />
              <text x={box.x + box.w / 2} y={box.y + 22} textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
                {box.name}
              </text>
              <text x={box.x + box.w / 2} y={box.y + 40} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={MONO}>
                {box.sub}
              </text>
            </g>
          ))}
          <rect x="48" y="206" width="372" height="52" rx="11" fill={ccSoft} />
          <text x="234" y="227" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            外围扩展口：Hooks · MCP · Skills · Subagent
          </text>
          <text x="234" y="246" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            内核固定不动，外部能力走预设扩展点接入
          </text>

          <text x="32" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：启动 ~235ms、调用链一条直线、排障极直观
          </text>
          <text x="32" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：运行期无法用配置把主循环或存储整块替换
          </text>

          {/* DSH */}
          <rect x="484" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          <text x="500" y="82" fill={dsh} fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            Cordis 容器按 static inject 自动排布启停（无特权核心）
          </text>
          {[
            { x: 500, name: 'agentLoop', sub: '可热替换主循环', highlight: true },
            { x: 596, name: 'ctx.llm', sub: '模型插件', highlight: false },
            { x: 692, name: 'ctx.tools', sub: '工具总台', highlight: false },
            { x: 788, name: 'sessions', sub: '事件日志', highlight: false },
          ].map((slot) => (
            <g key={slot.name}>
              <rect
                x={slot.x}
                y="96"
                width="86"
                height="82"
                rx="12"
                fill={slot.highlight ? dshSoft : 'var(--color-bg-nested)'}
                stroke={slot.highlight ? dsh : 'none'}
                strokeWidth="1.4"
                strokeDasharray={slot.highlight ? '4 3' : undefined}
              />
              <text x={slot.x + 43} y="128" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={MONO}>
                {slot.name}
              </text>
              <text x={slot.x + 43} y="150" textAnchor="middle" fill={slot.highlight ? dsh : 'var(--color-text-muted)'} fontSize="9.6" fontFamily={FONT}>
                {slot.sub}
              </text>
            </g>
          ))}
          <rect x="500" y="194" width="374" height="64" rx="11" fill="var(--color-bg-nested)" />
          <text x="516" y="216" fill={dsh} fontSize="11" fontWeight="700" fontFamily={MONO}>
            卸载自动清理（ctx.effect / ctx.on）
          </text>
          <text x="516" y="238" fill="var(--color-text-secondary)" fontSize="10.3" fontFamily={FONT}>
            启动时记账注册项，卸载或初始化失败时逆序清零（0 残留）
          </text>

          <text x="484" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：支撑多团队并行扩展，连主循环也能整块替换
          </text>
          <text x="484" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：前期框架约束重，每个注册点必须配套清理与卸载测试
          </text>
        </g>
      )}

      {/* 02 Capability Boundary */}
      {aspectId === 'capability-boundary' && (
        <g>
          <text x="144" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            统一 Tool 契约直连本机
          </text>
          <text x="628" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            Capability Seam 三层解耦
          </text>

          {/* CC */}
          <rect x="32" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          <rect x="48" y="74" width="176" height="42" rx="10" fill="var(--color-bg-nested)" />
          <text x="136" y="99" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            内置工具（Read / Bash）
          </text>
          <rect x="244" y="74" width="176" height="42" rx="10" fill="var(--color-bg-nested)" />
          <text x="332" y="99" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            外部 MCP 工具
          </text>

          <line x1="136" y1="116" x2="210" y2="136" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
          <line x1="332" y1="116" x2="258" y2="136" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />

          <rect x="48" y="140" width="372" height="48" rx="11" fill={ccSoft} />
          <text x="234" y="160" textAnchor="middle" fill={cc} fontSize="11.2" fontWeight="800" fontFamily={MONO}>
            src/Tool.ts 统一契约（约 20 字段）
          </text>
          <text x="234" y="178" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            Zod 校验 · 只读/并发标记 · 权限审批 · 终端自渲染
          </text>

          <line x1="234" y1="188" x2="234" y2="210" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />

          <rect x="48" y="214" width="372" height="46" rx="11" fill="var(--color-bg-nested)" />
          <text x="234" y="234" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            直连本机 API（隔离靠 OS 沙箱 / Worktree / 云端 CCR）
          </text>
          <text x="234" y="251" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
            开发新工具极直接，无多层接口跳转成本
          </text>

          <text x="32" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：并发、权限与终端 UI 渲染天然统一，开发省力
          </text>
          <text x="32" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：将整套文件/Shell/LSP 工具整体迁入远端 SSH 成本高
          </text>

          {/* DSH */}
          <rect x="484" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          <rect x="500" y="74" width="372" height="44" rx="11" fill="var(--color-bg-nested)" />
          <text x="516" y="93" fill={dsh} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            1. Consumer（工具只认抽象接口，零环境耦合）
          </text>
          <text x="516" y="110" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            Read / Edit / Bash / PTY / LSP 全部面向标准接口编程
          </text>

          <line x1="686" y1="118" x2="686" y2="138" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

          <rect x="500" y="142" width="372" height="46" rx="11" fill={dshSoft} />
          <text x="516" y="161" fill={dsh} fontSize="10.5" fontWeight="800" fontFamily={MONO}>
            2. Definition（ctx.fs / ctx.subprocess + 策略拦截链）
          </text>
          <text x="516" y="179" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            旁路安全策略（如“先读后改”）挂在 fs/* 事件链上零侵入叠加
          </text>

          <line x1="686" y1="188" x2="686" y2="208" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

          <rect x="500" y="212" width="372" height="48" rx="11" fill="var(--color-bg-nested)" />
          <text x="516" y="232" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            3. Provider 可配置替换：Local ↔ OS Sandbox ↔ SSH
          </text>
          <text x="516" y="250" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            换一个底层后端即可把全部工具无感迁到远端或沙箱，零改代码
          </text>

          <text x="484" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：一套工具通跑本机、容器沙箱与远端 SSH 服务器
          </text>
          <text x="484" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：每新增底层能力都要配套三层契约，代码跳转层次更多
          </text>
        </g>
      )}

      {/* 04 State Foundation */}
      {aspectId === 'state-foundation' && (
        <g>
          <text x="144" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            内存状态主驱 + 同步存 JSONL
          </text>
          <text x="628" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            严格事件溯源：模型所见即日志
          </text>

          {/* CC */}
          <rect x="32" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          <rect x="48" y="76" width="372" height="86" rx="12" fill="var(--color-bg-nested)" />
          <text x="64" y="99" fill={cc} fontSize="11" fontWeight="800" fontFamily={MONO}>
            mutableMessages[] + bootstrap/state.ts
          </text>
          <text x="64" y="121" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
            运行期直接读写内存消息数组，控制流直线可读
          </text>
          <text x="64" y="143" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={MONO}>
            部分冷压缩直接改写内存数组或推进边界截断指针
          </text>

          <line x1="234" y1="162" x2="234" y2="188" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />

          <rect x="48" y="192" width="372" height="66" rx="12" fill="var(--color-bg-nested)" />
          <text x="64" y="216" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            同步追加保存本地 JSONL（配边界标记与折叠表）
          </text>
          <text x="64" y="238" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            单机 CLI 恢复直观轻量，但多端同步与离线回放需额外补齐
          </text>

          <text x="32" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：零投影抽象开销，单机流式交互与分级压缩最直观
          </text>
          <text x="32" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：状态分散在内存改写、边界截断与集中状态对象中
          </text>

          {/* DSH */}
          <rect x="484" y="60" width="404" height="214" rx="14" fill="var(--color-bg-surface)" />
          <rect x="500" y="74" width="372" height="82" rx="12" fill="var(--color-bg-nested)" />
          <text x="516" y="95" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={MONO}>
            Append-only .jsonl.zstd（旧行永不改写）
          </text>
          {[
            { x: 516, w: 54, label: '0:user', bg: 'var(--color-bg-surface)', fg: 'var(--color-text-primary)' },
            { x: 576, w: 54, label: '1:asst', bg: 'var(--color-bg-surface)', fg: 'var(--color-text-primary)' },
            { x: 636, w: 54, label: '2:tool', bg: 'var(--color-bg-surface)', fg: 'var(--color-text-primary)' },
            { x: 696, w: 76, label: '3:attempt', bg: 'var(--color-danger-soft)', fg: 'var(--color-danger)' },
            { x: 778, w: 78, label: '4:replace', bg: dshSoft, fg: dsh },
          ].map((ev) => (
            <g key={ev.label}>
              <rect x={ev.x} y="108" width={ev.w} height="32" rx="8" fill={ev.bg} />
              <text x={ev.x + ev.w / 2} y="128" textAnchor="middle" fill={ev.fg} fontSize="9.6" fontWeight="700" fontFamily={MONO}>
                {ev.label}
              </text>
            </g>
          ))}

          <line x1="590" y1="156" x2="590" y2="180" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
          <line x1="782" y1="156" x2="782" y2="180" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

          <rect x="500" y="184" width="182" height="74" rx="11" fill={dshSoft} />
          <text x="514" y="206" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            模型视图 Surface
          </text>
          <text x="514" y="226" fill="var(--color-text-primary)" fontSize="10" fontFamily={MONO}>
            deriveMessages() 重算
          </text>
          <text x="514" y="244" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            跳过失败 attempt · 读取压缩块
          </text>

          <rect x="692" y="184" width="180" height="74" rx="11" fill="var(--color-bg-nested)" />
          <text x="706" y="206" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            前端 / 审计视图
          </text>
          <text x="706" y="226" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
            完整原文 + 失败现场
          </text>
          <text x="706" y="244" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
            支撑多端同步与无密钥回放
          </text>

          <text x="484" y="302" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
            收益：多端天然一致、压缩不丢原文、原生支持离线回放
          </text>
          <text x="484" y="324" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            代价：需建设投影缓存、16 位结构哈希校验与 v0→v4 迁移链
          </text>
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   5.4 Progressive Evolution Roadmap (920 × 336, Direct Display)
   Start simple (Workflow / Single Agent) -> Multi-Agent -> Monolith vs Platform
   ========================================================================== */
export function EvolutionRoadmapSvg() {
  const uid = useId().replace(/:/g, '');
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const arrMuted = `p00-e-m-${uid}`;

  return (
    <svg
      viewBox="0 0 920 336"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Agent 架构渐进式演进路线图：从最简工作流与单 Agent 起步，按真实瓶颈逐级升级"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Stage 1 */}
      <rect x="16" y="14" width="194" height="240" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="28" width="66" height="22" rx="11" fill={warnSoft} />
      <text x="63" y="42.5" textAnchor="middle" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        STAGE 01
      </text>
      <text x="30" y="74" fill="var(--color-text-primary)" fontSize="14" fontWeight="800" fontFamily={FONT}>
        最简工作流起步
      </text>
      <text x="30" y="94" fill={warn} fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        能写死流程就不上自主 Agent
      </text>
      <rect x="30" y="110" width="166" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="132" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 链式 / 路由 / 并行即可解决
      </text>
      <text x="42" y="152" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 延迟与费用完全有界可控
      </text>
      <text x="42" y="172" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 强合规审批直接用状态图
      </text>
      <text x="30" y="218" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        升级信号：
      </text>
      <text x="30" y="236" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        分支穷举不完、需现场纠错
      </text>

      <line x1="210" y1="134" x2="232" y2="134" stroke="var(--color-text-muted)" strokeWidth="1.8" markerEnd={`url(#${arrMuted})`} />

      {/* Stage 2 */}
      <rect x="238" y="14" width="204" height="240" rx="16" fill="var(--color-bg-nested)" />
      <rect x="252" y="28" width="66" height="22" rx="11" fill={ccSoft} />
      <text x="285" y="42.5" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        STAGE 02
      </text>
      <text x="252" y="74" fill="var(--color-text-primary)" fontSize="14" fontWeight="800" fontFamily={FONT}>
        单 Agent 自主闭环
      </text>
      <text x="252" y="94" fill={cc} fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        先压榨单循环 + 强工具上限
      </text>
      <rect x="252" y="110" width="176" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="264" y="132" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 极简 async function* 主循环
      </text>
      <text x="264" y="152" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 统一 Tool 接口 + 前缀缓存锁
      </text>
      <text x="264" y="172" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 第一天即持久化只追加 JSONL
      </text>
      <text x="252" y="218" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        升级信号：
      </text>
      <text x="252" y="236" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        单窗口探索噪声大 / 工具过载
      </text>

      <line x1="442" y1="134" x2="464" y2="134" stroke="var(--color-text-muted)" strokeWidth="1.8" markerEnd={`url(#${arrMuted})`} />

      {/* Stage 3 */}
      <rect x="470" y="14" width="204" height="240" rx="16" fill="var(--color-bg-nested)" />
      <rect x="484" y="28" width="66" height="22" rx="11" fill={okSoft} />
      <text x="517" y="42.5" textAnchor="middle" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        STAGE 03
      </text>
      <text x="484" y="74" fill="var(--color-text-primary)" fontSize="14" fontWeight="800" fontFamily={FONT}>
        按需引入多 Agent
      </text>
      <text x="484" y="94" fill={ok} fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        隔离上下文，而非拟人角色扮演
      </text>
      <rect x="484" y="110" width="176" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="132" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 只读探索外派子代理隔噪声
      </text>
      <text x="496" y="152" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 专职领域按 Handoff 清晰交接
      </text>
      <text x="496" y="172" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 设深度与并发硬上限防空烧
      </text>
      <text x="484" y="218" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        升级信号：
      </text>
      <text x="484" y="236" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        多模型 / 远端 SSH / 开放插件
      </text>

      <line x1="674" y1="134" x2="696" y2="134" stroke="var(--color-text-muted)" strokeWidth="1.8" markerEnd={`url(#${arrMuted})`} />

      {/* Stage 4 */}
      <rect x="702" y="14" width="202" height="240" rx="16" fill="var(--color-bg-nested)" stroke={dsh} strokeWidth="1.3" strokeOpacity="0.5" />
      <rect x="716" y="28" width="66" height="22" rx="11" fill={dshSoft} />
      <text x="749" y="42.5" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        STAGE 04
      </text>
      <text x="716" y="74" fill="var(--color-text-primary)" fontSize="14" fontWeight="800" fontFamily={FONT}>
        开放可扩展底座
      </text>
      <text x="716" y="94" fill={dsh} fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        多模型 · 插件化 · 强审计
      </text>
      <rect x="716" y="110" width="174" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="728" y="132" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 多模型适配与配置覆写
      </text>
      <text x="728" y="152" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · Seam 解耦本机 / 沙箱 / SSH
      </text>
      <text x="728" y="172" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        · 事件溯源 + 无密钥回放
      </text>
      <text x="716" y="218" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        核心代价：
      </text>
      <text x="716" y="236" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        契约与平台基建投入高，按需上马
      </text>

      {/* Bottom Consensus Principle */}
      <rect x="16" y="270" width="888" height="52" rx="14" fill="var(--color-bg-nested)" />
      <text x="460" y="292" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        工程共识（Anthropic / OpenAI 共同原则）：始终从最简架构起步，只有评测证明当前形态撞墙时才升一级复杂度
      </text>
      <text x="460" y="311" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.6" fontFamily={FONT}>
        两条路线都不可妥协的 3 条底线：写操作默认串行与保守拦截 · 锁死静态前缀保护 KV Cache · 验收真实外部结果而非模型口头汇报
      </text>
    </svg>
  );
}
