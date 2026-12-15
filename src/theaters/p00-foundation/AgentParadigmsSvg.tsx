export type AgentParadigmId =
  | 'react-loop'
  | 'microkernel'
  | 'state-graph'
  | 'role-multi-agent'
  | 'lightweight-sdk';

export interface AgentParadigmsSvgProps {
  activeId: AgentParadigmId | null;
  onSelect?: (id: AgentParadigmId) => void;
}

export function AgentParadigmsSvg({ activeId, onSelect }: AgentParadigmsSvgProps) {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const claude = 'var(--color-brand-claude)';
  const claudeSoft = 'var(--color-brand-claude-soft)';
  const deepseek = 'var(--color-brand-deepseek)';
  const deepseekSoft = 'var(--color-brand-deepseek-soft)';
  const success = 'var(--color-success)';
  const successSoft = 'var(--color-success-soft)';

  const clickable = Boolean(onSelect);
  const cardStyle = { cursor: clickable ? 'pointer' : 'default' } as const;

  const isSelected = (id: AgentParadigmId) => activeId === id;

  const cards: Array<{
    id: AgentParadigmId;
    y: number;
    code: string;
    title: string;
    tag: string;
    toneColor: string;
    toneSoft: string;
    reps: string;
    core: string;
    summary: string;
  }> = [
    {
      id: 'react-loop',
      y: 78,
      code: '范式 01',
      title: '单主循环 + 强工具型（ReAct Loop）',
      tag: '高自主度 · 运行时规划',
      toneColor: claude,
      toneSoft: claudeSoft,
      reps: 'Claude Code · Codex CLI',
      core: '极简主循环 + 强工具链 + 上下文工程',
      summary: '不提前画死流程，把规划权完全交给强模型；最擅长开放式编码与复杂排障',
    },
    {
      id: 'microkernel',
      y: 194,
      code: '范式 02',
      title: '插件微内核 + 事件溯源型（Microkernel）',
      tag: '平台级 · 一核多端',
      toneColor: deepseek,
      toneSoft: deepseekSoft,
      reps: 'DeepSeek Harness',
      core: '连主循环也可插拔 + 只追加日志派生状态',
      summary: '一套内核驱动 CLI / Web / IDE 多端，兼顾热插拔扩展与长周期可维护性',
    },
    {
      id: 'state-graph',
      y: 310,
      code: '范式 03',
      title: '显式有向状态图型（State Graph）',
      tag: '强确定性 · 可审计审批',
      toneColor: accent,
      toneSoft: accentSoft,
      reps: 'LangGraph · LlamaIndex Workflows',
      core: '节点 + 条件边 + 共享 State + Checkpoint',
      summary: '主动收紧自由度，换取确定性、人工审批暂停（HITL）与随时断点续跑',
    },
    {
      id: 'role-multi-agent',
      y: 426,
      code: '范式 04',
      title: '角色分工多 Agent 协作型（Role & Chat）',
      tag: '多角色分工协作',
      toneColor: accent,
      toneSoft: accentSoft,
      reps: 'CrewAI（Crews + Flows）· AutoGen',
      core: 'Role/Task 接力 · 经理派单 · 群聊互审',
      summary: '把任务映射成项目小组；生产常配外层 Flows 控骨架，防传话失真与 Token 放大',
    },
    {
      id: 'lightweight-sdk',
      y: 542,
      code: '范式 05',
      title: '轻量原语 / 交接 SDK 型（Lightweight SDK）',
      tag: '反重型框架 · 原生编排',
      toneColor: success,
      toneSoft: successSoft,
      reps: 'OpenAI Agents SDK · PydanticAI · Google ADK',
      core: 'Agent + Tool + Handoff 交接 + Guardrail 护栏',
      summary: '只提供极薄核心原语，流程编排直接写原生 if / for / async，追求强类型可控',
    },
  ];

  return (
    <svg
      viewBox="0 0 640 660"
      className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
      role="img"
      aria-label="主流 Agent 五大架构范式全景图"
    >
      {/* Top Spectrum Axis: Determinism vs Autonomy */}
      <g>
        <rect x={16} y={14} width={608} height={52} rx={14} fill="var(--color-bg-nested)" />
        <text x={30} y={33} fontSize="10.5" fontWeight={700} fill="var(--color-text-primary)">
          架构选型主轴：所有框架本质都在权衡「流程确定性」与「模型自主度」
        </text>

        <rect x={30} y={41} width={174} height={18} rx={9} fill={accentSoft} />
        <text x={117} y={53} textAnchor="middle" fontSize="9.2" fontWeight={700} fill={accent}>
          ← 强确定性：LangGraph / Flows
        </text>

        <rect x={214} y={41} width={212} height={18} rx={9} fill="var(--color-bg-surface)" />
        <text x={320} y={53} textAnchor="middle" fontSize="9.2" fontWeight={600} fill="var(--color-text-secondary)">
          折中可控：CrewAI · SDK · DeepSeek
        </text>

        <rect x={436} y={41} width={174} height={18} rx={9} fill={claudeSoft} />
        <text x={523} y={53} textAnchor="middle" fontSize="9.2" fontWeight={700} fill={claude}>
          高自主度：Claude Code ReAct →
        </text>
      </g>

      {/* 5 Clickable Paradigm Cards */}
      {cards.map((c) => {
        const selected = isSelected(c.id);
        return (
          <g key={c.id} style={cardStyle} onClick={() => onSelect?.(c.id)}>
            <rect
              x={16}
              y={c.y}
              width={608}
              height={106}
              rx={18}
              fill={selected ? c.toneSoft : 'var(--color-bg-nested)'}
              stroke={selected ? c.toneColor : 'transparent'}
              strokeWidth={2}
            />

            {/* Header Row */}
            <rect x={30} y={c.y + 12} width={50} height={20} rx={8} fill={c.toneSoft} />
            <text
              x={55}
              y={c.y + 25.5}
              textAnchor="middle"
              fontSize="9.8"
              fontWeight={700}
              fill={c.toneColor}
            >
              {c.code}
            </text>
            <text
              x={88}
              y={c.y + 26}
              fontSize="12.5"
              fontWeight={700}
              fill="var(--color-text-primary)"
            >
              {c.title}
            </text>
            <rect x={480} y={c.y + 12} width={130} height={20} rx={10} fill={c.toneSoft} />
            <text
              x={545}
              y={c.y + 25.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={700}
              fill={c.toneColor}
            >
              {c.tag}
            </text>

            {/* Middle Dual Chips: Representative Frameworks & Core Mechanism */}
            <g style={{ pointerEvents: 'none' }}>
              <rect x={30} y={c.y + 40} width={292} height={26} rx={8} fill="var(--color-bg-surface)" />
              <text x={42} y={c.y + 56.5} fontSize="9.5" fontWeight={700} fill={c.toneColor}>
                代表：
              </text>
              <text x={72} y={c.y + 56.5} fontSize="9.5" fontWeight={600} fill="var(--color-text-primary)">
                {c.reps}
              </text>

              <rect x={332} y={c.y + 40} width={278} height={26} rx={8} fill="var(--color-bg-surface)" />
              <text x={344} y={c.y + 56.5} fontSize="9.5" fontWeight={700} fill="var(--color-text-secondary)">
                核心：
              </text>
              <text x={374} y={c.y + 56.5} fontSize="9.5" fill="var(--color-text-primary)">
                {c.core}
              </text>

              {/* Bottom Summary Line */}
              <text x={30} y={c.y + 88} fontSize="10" fill="var(--color-text-secondary)">
                {c.summary}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
