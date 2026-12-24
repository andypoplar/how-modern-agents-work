import { useState } from 'react';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AgentHarnessMapSvg,
  DualHarnessSvg,
  EvolutionRoadmapSvg,
  OrchestrationPatternsSvg,
  type DualDivergenceId,
} from './P00FoundationSvgs';

/* ==========================================================================
   5.1 Layer 1: Orchestration Patterns Prose
   ========================================================================== */
const ORCHESTRATION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '01 确定性工作流 / 状态图',
    tone: 'accent',
    heading: '代码固定骨架、模型只做局部判断，换取确定性与可审计',
    points: [
      {
        label: '常见形态',
        text: '涵盖链式（Chaining）、路由（Routing）、并行（Parallelization）、评估-优化（Evaluator-Optimizer）及显式有向状态图（State Graph）。',
      },
      {
        label: '工程优势',
        text: '执行路径在运行前确定，成本与延迟有界，原生支持挂起等待人工审批后再恢复续跑。',
      },
    ],
  },
  {
    tag: '02 先规划后执行',
    tone: 'accent',
    heading: '拆开全局规划器（Planner）与分步执行器（Executor）',
    points: [
      {
        label: '运作方式',
        text: '先由强模型把长目标拆成清晰步骤清单，再由轻量执行器逐项推进，遇失败时局部重规划。',
      },
      {
        label: '适用场景',
        text: '适合长程调研、多步骤文档或数据流水线，避免每一步都反复调用高成本强模型。',
      },
    ],
  },
  {
    tag: '03 单 Agent 自主循环（ReAct）',
    tone: 'accent',
    heading: '用极简 while 循环把规划权交给模型，按现场结果动态决策',
    points: [
      {
        label: '核心闭环',
        text: '每轮将上下文送给模型，模型决定调用工具或结束，工具真实输出（含报错）追加回历史进入下一轮。',
      },
      {
        label: '代表落地',
        text: '面对排障、跨文件改代码等无法提前画死路径的开放任务最简洁有效；Claude Code 与 DeepSeek Harness 的默认主循环均属此类。',
      },
    ],
  },
  {
    tag: '04 多 Agent 协作拓扑',
    tone: 'accent',
    heading: '单窗口装不下探索过程或工具清单时，拆成协调者派单，或 Agent 之间交接',
    points: [
      {
        label: '两种主流拓扑',
        text: '中心协调者（Orchestrator-Workers / Supervisor）由主 Agent 统一派单并汇总；对等交接（Decentralized Handoffs / 共享任务板）让专职 Agent 按状态移交控制权。',
      },
      {
        label: '使用边界',
        text: '拆分是为了隔离上下文和工具集。为了凑角色而做成群聊，转述会失真，Token 也会明显变多。',
      },
    ],
  },
  {
    tag: '概念纠偏',
    tone: 'neutral',
    heading: '为什么 SDK 与开发框架不算独立的 Agent 架构？',
    summary:
      'OpenAI Agents SDK、PydanticAI、Google ADK、LangGraph、CrewAI 本质是封装形态与开发框架，而非与 ReAct 或工作流并列的架构范式。同一套 SDK 既能写出单 Agent 循环，也能写出路由工作流或多 Agent 交接；真正决定系统边界的是上述编排架构与下节的运行时底座。',
  },
];

/* ==========================================================================
   5.2 Layer 2: Agent = Model + Harness Prose
   ========================================================================== */
const HARNESS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '编排层趋同',
    tone: 'accent',
    heading: '开放任务默认是 ReAct 单循环；Plan 模式和子 Agent 都挂在这条循环里',
    points: [
      {
        label: '默认循环',
        text: '固定 SOP 与合规审批仍用确定性工作流。开放编码里，Claude Code 的默认循环是 src/query.ts 的 while (true)；DeepSeek Harness 的默认循环是插件 ReactLoopAgent。',
      },
      {
        label: '规划与分治',
        text: '两边都不把「先规划后执行」写成循环外的两段状态机。Claude Code 在循环内调用 EnterPlanMode / ExitPlanMode：进入 Plan 模式后，工作区写操作被关掉，方案写入 ~/.claude/plans/，用户批准后才恢复写权限。默认 5 阶段工作流再通过 AgentTool 派 Explore 与 Plan 子 Agent。DeepSeek Harness 用 /plan 与 exit_plan_mode 做计划评审；plan-mode 只注入规划提示，写文件和 Bash 仍留在工具列表里。隔离上下文时，Claude Code 调用 AgentTool，DeepSeek Harness 调用 subagent 或 subagent_fork。',
      },
    ],
  },
  {
    tag: '真正的工程分水岭',
    tone: 'neutral',
    heading: '拉开生产级差距的是外围 Harness 七大工程子系统',
    points: [
      {
        label: '核心执行与成本',
        text: '主循环流式并发与断点恢复（第 06 章）、前缀缓存保护与分级压缩（第 07 章）。',
      },
      {
        label: '能力与安全边界',
        text: '工具治理与 PTC 编排（第 08 章）、权限审批与 OS 沙箱兜底（第 09 章）、记忆与技能按需披露（第 10 章）。',
      },
      {
        label: '规模扩展与交付',
        text: '多 Agent 隔离与长程自治（第 11 章）、脱敏可观测与无密钥回放测试（第 12 章）。',
      },
    ],
  },
];

/* ==========================================================================
   5.3 Representative Implementations: Claude Code vs DeepSeek Harness
   ========================================================================== */
interface DivergenceContent {
  id: DualDivergenceId;
  shortBtn: string;
  headline: string;
  lead: string;
  insights: VolumeTwoInsight[];
}

const DIVERGENCE_ORDER: DualDivergenceId[] = [
  'core-assembly',
  'capability-boundary',
  'state-foundation',
];

const DIVERGENCE_CONTENTS: Record<DualDivergenceId, DivergenceContent> = {
  'core-assembly': {
    id: 'core-assembly',
    shortBtn: '01 扩展边界',
    headline: '固定核心 + 外围扩展 vs 全插件化运行时装配',
    lead: '一个将主循环固定在内部、只开放外围扩展口；另一个不设特权核心，连主循环、存储和审批都做成可配置替换的插件。',
    insights: [
      {
        tag: 'Claude Code',
        tone: 'claude',
        heading: '固定主循环内核，外围通过 Hooks、MCP、Skills 与 Subagent 扩展',
        points: [
          {
            label: '直接调用',
            text: '主循环、内置工具与压缩逻辑在同一进程里直接调用，不经过插件调度。对外发行时，Bun 的 feature() 在编译期删掉内部实验分支。',
          },
          {
            label: '扩展边界',
            text: '日常定制走 CLAUDE.md、Hooks、MCP、Skills 与子 Agent，不开放运行期替换主循环本体。',
          },
        ],
      },
      {
        tag: 'DeepSeek Harness',
        tone: 'deepseek',
        heading: '基于 Cordis 的插件化架构，卸载自动回收副作用',
        points: [
          {
            label: '声明式装配',
            text: '所有能力作为平等插件按依赖声明自动启停，通过 Profile / Bundle / cordis.patch.yml 覆写组装，连主循环都可替换。',
          },
          {
            label: '可逆副作用',
            text: '监听、工具和钩子经 ctx.effect() 或 ctx.on() 绑到插件 Fiber，并带回 disposer。卸载或启动失败时，Cordis 按注册逆序执行这些 disposer。',
          },
        ],
      },
      {
        tag: '工程取舍',
        tone: 'neutral',
        heading: '进程内直调 vs 内核级可替换',
        summary:
          '固定核心的启动关键路径约 235ms，调用链一目了然；插件化架构允许免改上游源码重写循环、路由或审批逻辑，但前置契约与卸载测试成本更高。',
      },
    ],
  },
  'capability-boundary': {
    id: 'capability-boundary',
    shortBtn: '02 工具与跨环境',
    headline: '统一 Tool 契约直连本机 vs Capability Seam 三层解耦跨环境',
    lead: '工具如何接入权限与并发，以及未来是否需要迁入沙箱或远端 SSH 服务器，决定了底层解耦深度。',
    insights: [
      {
        tag: 'Claude Code',
        tone: 'claude',
        heading: '内置、MCP 与交互终端工具共用 src/Tool.ts 的 Tool 接口',
        points: [
          {
            label: '统一接管',
            text: '实现标准契约（Zod 校验、isReadOnly、isConcurrencySafe、shouldDefer 等）即自动接入权限与并发管线。',
          },
          {
            label: '隔离方式',
            text: '工具直连本机 API。隔离靠 OS 沙箱、Git Worktree，或把整段会话迁到 Claude Code Remote（CCR）。',
          },
        ],
      },
      {
        tag: 'DeepSeek Harness',
        tone: 'deepseek',
        heading: 'Definition / Provider / Consumer 三层解耦，换后端零改工具代码',
        points: [
          {
            label: '接口与实现分离',
            text: '工具与扩展只依赖抽象接口（ctx.fs / ctx.subprocess），配置把 local Provider 换成 ssh 或沙箱即可无感迁移文件、Bash、PTY 与 LSP。',
          },
          {
            label: '策略零侵入叠加',
            text: '“先读后改”等安全策略直接挂载在 fs/* 事件链上，无需逐个修改工具实现。',
          },
        ],
      },
      {
        tag: '工程取舍',
        tone: 'neutral',
        heading: '单机终端主场直连最快；跨本机/沙箱/SSH 必做 Seam 解耦',
        summary:
          'Seam 增加了三层契约设计成本，但能彻底避免在引入容器或远端主机执行时重写全部工具代码。',
      },
    ],
  },
  'state-foundation': {
    id: 'state-foundation',
    shortBtn: '03 状态根基',
    headline: '内存状态主驱 vs 严格事件溯源',
    lead: '两套系统本质都是 ReAct 主循环，但在“系统状态究竟以谁为唯一事实源”上选择了不同根基。',
    insights: [
      {
        tag: 'Claude Code',
        tone: 'claude',
        heading: '内存消息数组主驱，同步追加保存本地 JSONL',
        points: [
          {
            label: '直观低开销',
            text: '运行期直接读写内存消息数组与集中状态，零投影抽象开销，适合单机命令行流式交互。',
          },
          {
            label: '压缩处理',
            text: '配合边界标记与独立折叠表保留原文，部分冷压缩原地改写内存消息。',
          },
        ],
      },
      {
        tag: 'DeepSeek Harness',
        tone: 'deepseek',
        heading: '严守「模型所见即日志」，失败重试绝不污染模型历史',
        points: [
          {
            label: '只追加不可改',
            text: '对话、工具结果与收件箱均只追加写入日志；失败与取消记为 assistant/attempt 仅作排障，不进模型上下文。',
          },
          {
            label: '双视图与回放',
            text: '压缩不改旧行，只追加带 surfaceOp: { op: "replace", startSeq, endSeq } 的摘要。deriveMessages() 给模型读压缩后的 surface，界面仍保留完整原文。另支持无 API Key 离线回放与 v0→v4 迁移。',
          },
        ],
      },
      {
        tag: '工程取舍',
        tone: 'neutral',
        heading: '轻量单机优先内存主驱；多端同步与强审计必选事件溯源',
        summary:
          '即便起步选择固定核心路线，从第一天起同步保留只追加 JSONL 日志也是低成本、高回报的工程习惯。',
      },
    ],
  },
};

/* ==========================================================================
   5.4 Progressive Evolution Insights
   ========================================================================== */
const EVOLUTION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '0 → 1 起步策略',
    tone: 'accent',
    heading: '先用最简形态跑通评测，再按瓶颈升级架构',
    points: [
      {
        label: '克制选型',
        text: '能用确定性工作流解决就不上自主 Agent；确实需要开放探索，则先把极简主循环、统一 Tool 接口和前缀缓存保护做完。',
      },
      {
        label: '评测驱动',
        text: '只有真实评测证明当前形态无法覆盖需求时，再引入子 Agent 隔离或更复杂的编排拓扑。',
      },
    ],
  },
  {
    tag: '第一天值得埋下的 3 个习惯',
    tone: 'neutral',
    heading: '低成本留好演进接口，避免后期推倒重写',
    points: [
      {
        label: '只追加日志',
        text: '输入、输出与工具结果从第一天起只追加写入 JSONL，直接服务于崩溃恢复与故障复盘。',
      },
      {
        label: '薄接口包装',
        text: '给文件系统和子进程包一层极薄接口，不把本机 API 写死在每个工具内部。',
      },
      {
        label: '离线磁盘验收',
        text: '尽早搭起“只替换模型流、跑真实工具并验收磁盘结果”的回归测试，防止改 Prompt 引发隐蔽回归。',
      },
    ],
  },
  {
    tag: '何时升级到开放扩展底座',
    tone: 'neutral',
    heading: '出现三类业务信号时，再分步演进为插件底座',
    summary:
      '当团队需要自由切换多家模型、把工具整体迁入沙箱或远端 SSH，或需要免改主干挂载私有审批与脱敏逻辑时，再按「只追加日志双视图 → 能力接口解耦 → 配置覆写与插件容器」顺序演进。',
  },
];

export function P00FoundationView() {
  const [activeDivergence, setActiveDivergence] = useState<DualDivergenceId>('core-assembly');
  const divergenceSpec = DIVERGENCE_CONTENTS[activeDivergence];

  return (
    <div className="w-full space-y-14">
      {/* 5.1 Layer 1: Four Canonical Orchestration Architectures */}
      <VolumeTwoSection
        id="sec-orchestration-patterns"
        numberLabel="5.1"
        shortLabel="编排层：四类控制流"
        title="谁决定下一步：四类常见的 Agent 控制流"
        lead="先分两层：编排层决定任务如何流转，运行时层决定代码与状态如何组织。下面 4 类按「谁决定下一步」归纳，用来和后面的运行时对照。"
        isFirst
        figure={<OrchestrationPatternsSvg />}
        insights={ORCHESTRATION_INSIGHTS}
      />

      {/* 5.2 Layer 2: Agent = Model + Harness */}
      <VolumeTwoSection
        id="sec-agent-harness"
        numberLabel="5.2"
        shortLabel="运行时层：Model + Harness"
        title="编排层趋同之后，真正拉开生产差距的是外围 Harness 工程底座"
        lead="开放任务的默认编排是这一条 ReAct 循环。规划用各自的 Plan 模式，分治用子 Agent，不另起外部状态机。后面七章拆的是托住这条循环的 Harness。"
        figure={<AgentHarnessMapSvg />}
        insights={HARNESS_INSIGHTS}
      />

      {/* 5.3 Representative Implementations: Claude Code vs DeepSeek Harness */}
      <VolumeTwoSection
        id="sec-dual-harness"
        numberLabel="5.3"
        shortLabel="代表实现对照：Claude Code × DeepSeek Harness"
        title={divergenceSpec.headline}
        lead={divergenceSpec.lead}
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              查看具体实现差异：
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {DIVERGENCE_ORDER.map((id) => {
                const item = DIVERGENCE_CONTENTS[id];
                const selected = activeDivergence === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveDivergence(id)}
                    className="rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                      color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {item.shortBtn}
                  </button>
                );
              })}
            </div>
          </div>
        }
        figure={<DualHarnessSvg aspectId={activeDivergence} />}
        insights={divergenceSpec.insights}
      />

      {/* 5.4 Progressive Evolution Roadmap */}
      <VolumeTwoSection
        id="sec-evolution-roadmap"
        numberLabel="5.4"
        shortLabel="渐进式演进与选型"
        title="不要第一天就过度设计：按真实瓶颈分四阶演进你的 Agent 架构"
        lead="架构选型不是一次性二选一，而是随业务约束与评测反馈逐级演进的过程。"
        figure={<EvolutionRoadmapSvg />}
        insights={EVOLUTION_INSIGHTS}
      />
    </div>
  );
}
