import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AgentParadigmsSvg, type AgentParadigmId } from './AgentParadigmsSvg';
import { ParadigmDetailSvg } from './ParadigmDetailSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface ParadigmBullet {
  label: string;
  text: string;
}

interface ParadigmExampleStep {
  label: string;
  payload: string;
  tone?: 'neutral' | 'warn' | 'good';
}

interface ParadigmDetail {
  id: AgentParadigmId;
  badge: string;
  toneColor: string;
  toneSoft: string;
  title: string;
  shortDesc: string;
  lead: string;
  bullets: ParadigmBullet[];
  exampleTitle: string;
  exampleSteps: ParadigmExampleStep[];
  references: string[];
}

const PARADIGMS: ParadigmDetail[] = [
  {
    id: 'react-loop',
    badge: '范式 01 · 单主循环 + 强工具型',
    toneColor: 'var(--color-brand-claude)',
    toneSoft: 'var(--color-brand-claude-soft)',
    title: 'ReAct Loop：极简主循环，把规划权完全交给强模型',
    shortDesc: 'Claude Code / Codex CLI 路线——不提前画死流程，靠强工具链和上下文工程在运行时动态决策。',
    lead: '当任务路径根本无法预先穷举（如改代码、查线上 Bug）时，硬画流程图只会束缚模型。最有效的架构反而是极简 while 循环 + 一套顺手的原子工具。',
    bullets: [
      {
        label: '核心机制',
        text: '每轮把上下文送给模型 → 模型决定调工具还是结束 → 执行工具拿回真实观察结果 → 追加进历史进入下一轮，直到任务完成',
      },
      {
        label: '真正壁垒',
        text: '不在循环本身，而在外围的上下文压缩（5 级压缩 + 前缀缓存保护）、流式并行工具调度、权限审批与沙箱安全防线',
      },
      {
        label: '边界代价',
        text: '强依赖前沿强模型的规划与纠错能力；若用于强合规审批流，自由度过高反而需要额外约束',
      },
    ],
    exampleTitle: '排查并修复 auth.ts 单测失败的真实循环',
    exampleSteps: [
      {
        label: '① 自主探索 → 修改 → 自检闭环（无预定义流程）',
        payload:
          'Turn 1: Grep("verifyToken") + Read("src/auth.ts") 定位问题\nTurn 2: Edit("src/auth.ts") 修改过期时间校验逻辑\nTurn 3: Bash("pnpm test") 跑单测 → 失败则看报错自纠，通过则收尾',
        tone: 'good',
      },
    ],
    references: ['Claude Code', 'Codex CLI'],
  },
  {
    id: 'microkernel',
    badge: '范式 02 · 插件微内核 + 事件溯源型',
    toneColor: 'var(--color-brand-deepseek)',
    toneSoft: 'var(--color-brand-deepseek-soft)',
    title: 'Microkernel + Event Sourcing：一切皆插件，一套内核跑多端',
    shortDesc: 'DeepSeek Harness 路线——连主循环本身都可热插拔，状态全部从只追加会话日志派生。',
    lead: '当一个底座要同时支撑 CLI、桌面端、Web 和多团队二次开发时，单体应用迟早互相踩踏。微内核把所有能力拆成平等插件，靠事件日志统一事实源。',
    bullets: [
      {
        label: '核心机制',
        text: '底层基于插件容器（如 Cordis）：模型、工具、记忆、审批乃至主循环本身都注册成可卸载插件，并通过拦截钩子串联执行',
      },
      {
        label: '状态派生',
        text: '原始会话记录只追加不修改（Append-only Log）；给模型看的压缩视图（Surface）从日志动态派生，兼顾可审计与断点恢复',
      },
      {
        label: '边界代价',
        text: '前期抽象门槛和接口约束明显高于单体脚本，只适合长期演进的平台级 Runtime，不适合一次性小工具',
      },
    ],
    exampleTitle: '同一套内核如何零改代码同时支撑多端与热替换',
    exampleSteps: [
      {
        label: '① 按依赖装配插件，前端只消费统一事件流',
        payload:
          '核心日志 (Append-only Log) ─▶ 派生模型视图 (Surface)\n插件挂载: [llm] + [tools] + [agentLoop] + [approval]\n上层接壳: CLI 终端 / Web 界面 / IDE 插件 共享同一内核',
        tone: 'good',
      },
    ],
    references: ['DeepSeek Harness', 'Cordis Microkernel'],
  },
  {
    id: 'state-graph',
    badge: '范式 03 · 显式有向状态图型',
    toneColor: 'var(--color-accent)',
    toneSoft: 'var(--color-accent-soft)',
    title: 'State Graph：把路径显式画成节点与边，用确定性兜住业务红线',
    shortDesc: 'LangGraph / LlamaIndex Workflows 路线——共享状态 + 条件路由 + Checkpoint 随时暂停续跑。',
    lead: '金融风控、退款审批、企业工单等场景不能容忍模型“自由发挥跳过必查步骤”。状态图把关键节点写死在图骨架里，只把局部推理交给模型。',
    bullets: [
      {
        label: '核心机制',
        text: '定义全局强类型 State；每个 Node 读 State 并返回局部更新；条件边（Conditional Edge）决定下一步路由；每步结束自动存 Checkpoint',
      },
      {
        label: '最大强项',
        text: '天然支持人工审批中断（interrupt() 挂起数天，审批后从 Checkpoint 原地续跑）、时间旅行回放与确定性合规审计',
      },
      {
        label: '边界代价',
        text: '图越画越复杂时维护成本飙升；对高度开放的探索任务（如复杂软件工程），提前画死路径反而僵化',
      },
    ],
    exampleTitle: '大额退款审批流的显式状态图',
    exampleSteps: [
      {
        label: '① 固定骨架 + 人工中断审批',
        payload:
          'START ─▶ [查订单 Node] ─▶ [风险评估 LLM]\n  ├─ 金额 ≤ 500 ─▶ [自动退款 Node] ─▶ END\n  └─ 金额 > 500 ─▶ interrupt() 等人工审批\n                    └─ 批准 resume() ─▶ [执行退款] ─▶ END',
        tone: 'good',
      },
    ],
    references: ['LangGraph', 'LlamaIndex Workflows'],
  },
  {
    id: 'role-multi-agent',
    badge: '范式 04 · 角色分工多 Agent 协作型',
    toneColor: 'var(--color-accent)',
    toneSoft: 'var(--color-accent-soft)',
    title: 'CrewAI & AutoGen：把复杂任务拆成“项目小组”或“讨论群”协作',
    shortDesc: 'CrewAI 主打 Role + Task 流水线/经理派单（并补了 Flows 控骨架）；AutoGen 主打多 Agent 群聊互审。',
    lead: '这是行业里非常热门的一派思路：与其塞给一个 Agent 几十条指令，不如拆出几个专职角色（研究员、分析师、审核员）各自持有一组工具分工协作。',
    bullets: [
      {
        label: 'CrewAI 做法',
        text: '早期以 Crews 著称：给每个 Agent 配 Role / Goal / Backstory，按 Sequential（顺序接力）或 Hierarchical（经理 Agent 派单并验收）跑完 Task 清单',
      },
      {
        label: 'CrewAI 演进（Flows + Crews）',
        text: '纯靠角色对话在生产易出现传话失真、死循环互夸和 Token 翻倍，因此 CrewAI 后来补了 Flows（事件驱动确定性骨架），外层 Flows 控状态、局部节点里再挂 Crews 小组',
      },
      {
        label: 'AutoGen（微软）区别',
        text: 'CrewAI 偏「项目经理派工单（Role + Task）」；AutoGen 偏「多 Agent 消息群聊（Actor / GroupChat）」，常用于代码生成与沙箱执行互相评审',
      },
    ],
    exampleTitle: 'CrewAI 生产常见写法：外层 Flow 控骨架 + 内层 Crew 分工',
    exampleSteps: [
      {
        label: '① 早期纯 Crews（易失控） vs 现代 Flows + Crews 混合',
        payload:
          '[外层 Flow 确定性骨架]\n  step1: 抓原始数据（普通 Python 代码，零 Token）\n  step2: 调 ResearchCrew（研究员搜资料 → 分析师写草稿 → 审核员核数据）\n  step3: 结构化校验通过后发布（不靠模型口头说“完成了”）',
        tone: 'good',
      },
      {
        label: '② 生产落地必避 3 个坑（模块 06 会继续深挖）',
        payload:
          '⚠ 传话失真：A 的长输出经 B 转述给 C，关键数字丢失\n⚠ 成本放大：3 个角色各带一份历史上下文，Token 轻松翻 3~5 倍\n⚠ 角色玄学：花精力调 Backstory 往往不如直接收窄工具与输出 Schema',
        tone: 'warn',
      },
    ],
    references: ['CrewAI (Crews + Flows)', 'AutoGen / MS Agent Framework'],
  },
  {
    id: 'lightweight-sdk',
    badge: '范式 05 · 轻量原语 / 交接 SDK 型',
    toneColor: 'var(--color-success)',
    toneSoft: 'var(--color-success-soft)',
    title: '轻量原语 SDK：反重型框架，用原生代码写编排 + Handoff 交接',
    shortDesc: 'OpenAI Agents SDK / PydanticAI / Google ADK——只给最薄原语，不被重框架绑定。',
    lead: '越来越多工程团队发现：重型框架封装太深导致调试困难，其实 90% 的流程用原生 Python/TS 的 if、for、async/await 写最清晰，框架只需补齐几个最小原语。',
    bullets: [
      {
        label: '极简 4 原语',
        text: '以 OpenAI Agents SDK（Swarm 演进）为例：只封装 Agent、Tool、Handoff（把对话无缝转交给下一个专职 Agent）、Guardrail（并行输入输出安全检查）',
      },
      {
        label: '强类型与可观测',
        text: 'PydanticAI 强调依赖注入与强类型 Schema 输出校验（不合法自动重试）；Google ADK 强调原生会话状态与组合式 Sub-Agent 树',
      },
      {
        label: '适用定位',
        text: '想快速上线业务 Agent、看重代码可读性和普通 IDE 单步调试体验，不想要学习一整套重型 DSL 的团队',
      },
    ],
    exampleTitle: '客服分流场景：Handoff 交接 + Guardrail 护栏',
    exampleSteps: [
      {
        label: '① 用极薄原语串起专职交接（无重型图配置）',
        payload:
          '用户输入 ─▶ [Guardrail 合规检查]\n         ─▶ [Triage Agent 分诊]\n              ├─ 账单问题 ─▶ handoff(BillingAgent)\n              └─ 技术故障 ─▶ handoff(TechSupportAgent)',
        tone: 'good',
      },
    ],
    references: ['OpenAI Agents SDK', 'PydanticAI', 'Google ADK'],
  },
];

const QUICK_SELECTION = [
  {
    scene: '开放式编码 / 复杂排障（路径不可预知）',
    pick: '范式 01 · 单主循环 ReAct（Claude Code 路线）',
  },
  {
    scene: '多端平台底座 / 插件化长期演进',
    pick: '范式 02 · 微内核 + 事件溯源（DeepSeek Harness 路线）',
  },
  {
    scene: '强合规审批 / 需人工中断与断点续跑',
    pick: '范式 03 · 显式状态图（LangGraph / Flows）',
  },
  {
    scene: '内容调研→撰写→审核等多角色协作',
    pick: '范式 04 · 角色分工（CrewAI Flows+Crews / AutoGen），注意控传话失真',
  },
  {
    scene: '常规业务快速上线 / 讨厌重型框架黑盒',
    pick: '范式 05 · 轻量 SDK（OpenAI Agents SDK / PydanticAI / Google ADK）',
  },
];

const PARADIGM_PILLS: Array<{ id: AgentParadigmId | null; label: string }> = [
  { id: null, label: '全景坐标' },
  { id: 'react-loop', label: '01 ReAct' },
  { id: 'microkernel', label: '02 微内核' },
  { id: 'state-graph', label: '03 LangGraph' },
  { id: 'role-multi-agent', label: '04 CrewAI' },
  { id: 'lightweight-sdk', label: '05 轻量 SDK' },
];

export function AgentParadigmsView() {
  const [activeId, setActiveId] = useState<AgentParadigmId | null>(null);

  const activeItem = activeId ? PARADIGMS.find((p) => p.id === activeId) ?? null : null;

  const handleToggle = (id: AgentParadigmId) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-6 lg:h-[700px] lg:grid-cols-12">
        {/* LEFT: Spectrum Overview OR Full-Size Paradigm Architecture Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-6 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-center gap-1.5">
            {PARADIGM_PILLS.map((pill) => {
              const selected = activeId === pill.id;
              const activeBg =
                pill.id === 'react-loop'
                  ? 'var(--color-brand-claude)'
                  : pill.id === 'microkernel'
                    ? 'var(--color-brand-deepseek)'
                    : pill.id === 'lightweight-sdk'
                      ? 'var(--color-success)'
                      : 'var(--color-accent)';
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setActiveId(pill.id)}
                  className="inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors"
                  style={{
                    backgroundColor: selected ? activeBg : 'var(--color-bg-nested)',
                    color: selected ? '#FFFFFF' : 'var(--color-text-secondary)',
                  }}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            {activeId ? (
              <ParadigmDetailSvg paradigmId={activeId} />
            ) : (
              <AgentParadigmsSvg activeId={activeId} onSelect={handleToggle} />
            )}
          </div>
        </div>

        {/* RIGHT: Overview OR Selected Paradigm Details */}
        <div className="flex min-w-0 flex-col px-6 py-4 lg:col-span-5 lg:h-full lg:min-h-0">
          {activeItem ? (
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-2.5 overflow-y-auto pb-1 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: activeItem.toneSoft, color: activeItem.toneColor }}
                  >
                    {activeItem.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    返回全景总览
                  </button>
                </div>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={activeItem.title} />
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={activeItem.lead} />
                  </p>
                </div>

                <ul className="space-y-1.5">
                  {activeItem.bullets.map((b) => (
                    <li
                      key={b.label}
                      className="rounded-xl px-3.5 py-2 text-[12.5px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <span
                        className="mr-2 inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: activeItem.toneSoft, color: activeItem.toneColor }}
                      >
                        {b.label}
                      </span>
                      <span style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={b.text} />
                      </span>
                    </li>
                  ))}
                </ul>

                <div
                  className="rounded-xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-nested)' }}
                >
                  <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold">
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10.5px]"
                      style={{ backgroundColor: activeItem.toneSoft, color: activeItem.toneColor }}
                    >
                      典型运作
                    </span>
                    <span style={{ color: 'var(--color-text-primary)' }}>
                      {activeItem.exampleTitle}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeItem.exampleSteps.map((s) => {
                      const labelColor =
                        s.tone === 'warn'
                          ? 'var(--color-danger)'
                          : s.tone === 'good'
                            ? 'var(--color-success)'
                            : activeItem.toneColor;
                      const boxBg =
                        s.tone === 'warn'
                          ? 'var(--color-danger-soft)'
                          : s.tone === 'good'
                            ? 'var(--color-success-soft)'
                            : 'var(--color-bg-surface)';
                      return (
                        <div key={s.label} className="space-y-1">
                          <div className="text-[11px] font-semibold" style={{ color: labelColor }}>
                            {s.label}
                          </div>
                          <pre
                            className="font-mono-num overflow-x-auto whitespace-pre-wrap break-words rounded-lg px-2.5 py-2 text-[11px] leading-[1.55]"
                            style={{
                              backgroundColor: boxBg,
                              color: 'var(--color-text-primary)',
                            }}
                          >
                            {s.payload}
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    代表产品/框架：
                  </span>
                  {activeItem.references.map((ref) => (
                    <span
                      key={ref}
                      className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Switcher */}
              <div className="mt-2.5 flex shrink-0 items-center justify-between pt-2">
                <div className="flex items-center gap-1.5">
                  {PARADIGMS.map((p) => {
                    const active = p.id === activeItem.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveId(p.id)}
                        title={p.badge}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: active ? '20px' : '6px',
                          backgroundColor: active ? p.toneColor : 'var(--color-bg-subtle)',
                        }}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  {(() => {
                    const idx = PARADIGMS.findIndex((p) => p.id === activeItem.id);
                    return (
                      <>
                        <button
                          type="button"
                          disabled={idx <= 0}
                          onClick={() => setActiveId(PARADIGMS[idx - 1].id)}
                          aria-label="上一个范式"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                          style={{
                            backgroundColor: 'var(--color-bg-subtle)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx >= PARADIGMS.length - 1}
                          onClick={() => setActiveId(PARADIGMS[idx + 1].id)}
                          aria-label="下一个范式"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                          style={{
                            backgroundColor: 'var(--color-bg-subtle)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
                <span
                  className="font-mono-num inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-accent)',
                  }}
                >
                  行业版图 · 5 大主流 Agent 架构范式
                </span>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    不止 Claude Code 与 DeepSeek：主流 Agent 架构分这 5 大派别
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    框架名字层出不穷，但底层都在权衡「流程确定性」与「模型自主度」。本仓库以 Claude Code 和 DeepSeek Harness 做源码级深剖，同时在此标清 LangGraph、CrewAI / AutoGen 与轻量 SDK 的准确坐标。
                  </p>
                </div>

                <div className="space-y-2">
                  {PARADIGMS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveId(p.id)}
                      className="w-full rounded-xl px-3.5 py-2.5 text-left transition-colors"
                      style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[12.5px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {p.badge}
                        </span>
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--color-text-muted)' }}
                        />
                      </div>
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {p.shortDesc}
                      </p>
                    </button>
                  ))}
                </div>

                <div
                  className="rounded-xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-nested)' }}
                >
                  <div
                    className="mb-2 text-[11px] font-semibold"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    一句话架构选型速查
                  </div>
                  <div className="space-y-1.5">
                    {QUICK_SELECTION.map((row) => (
                      <div
                        key={row.scene}
                        className="rounded-lg px-2.5 py-1.5 text-xs leading-relaxed"
                        style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                      >
                        <div
                          className="font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {row.scene}
                        </div>
                        <div
                          className="mt-0.5 text-[11.5px]"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {row.pick}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex shrink-0 items-center justify-between pt-2">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意范式查看代表框架与生产取舍
                </span>
                <button
                  type="button"
                  onClick={() => setActiveId('role-multi-agent')}
                  className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>看 CrewAI 详解</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
