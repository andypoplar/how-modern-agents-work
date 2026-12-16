import { useState, type ReactNode } from 'react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import {
  AgentHarnessMapSvg,
  DualHarnessSvg,
  EvolutionRoadmapSvg,
  OrchestrationPatternsSvg,
  type DualDivergenceId,
} from './P00FoundationSvgs';

interface SectionInsight {
  tag: string;
  heading: string;
  body: string;
}

function DirectBookSection({
  id,
  numberLabel,
  shortLabel,
  title,
  lead,
  controls,
  figure,
  insights,
  isFirst = false,
}: {
  id: string;
  numberLabel: string;
  shortLabel: string;
  title: string;
  lead: string;
  controls?: ReactNode;
  figure: ReactNode;
  insights: SectionInsight[];
  isFirst?: boolean;
}) {
  return (
    <section
      id={id}
      data-book-section={`${numberLabel} ${shortLabel}`}
      className={`scroll-mt-24 space-y-6 ${isFirst ? '' : 'pt-12'}`}
      style={isFirst ? undefined : { borderTop: '1px solid var(--color-border-subtle)' }}
    >
      <div className="w-full space-y-2.5">
        <h2
          className="text-xl font-bold leading-snug tracking-tight md:text-2xl"
          style={{ color: 'var(--color-text-primary)' }}
        >
          <span
            className="font-mono-num mr-2.5 text-lg font-bold md:text-xl"
            style={{ color: 'var(--color-accent)' }}
          >
            {numberLabel}
          </span>
          {shortLabel}
        </h2>
        <p
          className="text-[15.5px] font-semibold leading-snug"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {title}
        </p>
        <p
          className="text-[15px] leading-[1.85]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <GlossaryText text={lead} />
        </p>
      </div>

      {/* Full-Width Compact Illustrated Plate (Controls only when genuinely switching dimensions) */}
      <div className="surface-outer flex flex-col gap-4 p-3 sm:p-5">
        {controls && (
          <div
            className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {controls}
          </div>
        )}
        <div className="book-figure-canvas w-full">{figure}</div>
      </div>

      {insights.length > 0 && (
        <div className="w-full space-y-6 pt-1">
          {insights.map((item) => (
            <div key={item.tag} className="space-y-1.5">
              <h3
                className="flex flex-wrap items-baseline gap-2 text-base font-bold leading-snug md:text-[17px]"
                style={{ color: 'var(--color-text-primary)' }}
              >
                <span style={{ color: 'var(--color-accent)' }}>{item.tag}</span>
                <span className="font-normal" style={{ color: 'var(--color-text-muted)' }}>
                  ·
                </span>
                <span>{item.heading}</span>
              </h3>
              <p
                className="text-[15px] leading-[1.85]"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <GlossaryText text={item.body} />
              </p>
            </div>
          ))}
        </div>
      )}

    </section>
  );
}

/* ==========================================================================
   5.1 Layer 1: Orchestration Patterns Prose
   ========================================================================== */
const ORCHESTRATION_INSIGHTS: SectionInsight[] = [
  {
    tag: '01 确定性工作流 / 状态图',
    heading: '代码写死骨架，把局部判断交给模型，换取确定性与可审计',
    body: '包含 Anthropic 总结的链式（Chaining）、路由（Routing）、并行（Parallelization）与评估-优化（Evaluator-Optimizer）等模式，以及显式有向状态图（State Graph）。路径在运行前已确定，成本与延迟有界，且原生支持 interrupt() 写盘挂起、跨天审批后再 resume() 续跑。',
  },
  {
    tag: '02 先规划后执行',
    heading: '拆开全局规划器（Planner）与分步执行器（Executor）',
    body: '先让强模型把长目标拆成清晰步骤清单，再由轻量执行器逐项推进、遇失败时局部重规划。适合长程调研、多步骤文档或数据流水线，能降低每步都反复调强模型的延迟与费用。',
  },
  {
    tag: '03 单 Agent 自主循环（ReAct）',
    heading: '极简 while 循环把规划权完全交给模型，看现场结果动态决策',
    body: '每轮把上下文送给模型 → 模型决定调工具还是结束 → 工具真实输出（包括报错）追加回历史进入下一轮。软件工程排障、跨文件改代码等无法提前画死流程的开放任务，ReAct 往往是最有效且最简洁的架构；Claude Code 与 DeepSeek Harness 的默认主循环都属于此类。',
  },
  {
    tag: '04 多 Agent 协作拓扑',
    heading: '当单窗口被噪声塞满或工具过载时，按「协调者」或「对等交接」水平拆分',
    body: '行业主要有两种成熟拓扑：中心协调者（Orchestrator-Workers / Supervisor）由主代理统一派单并综合结果；对等交接（Decentralized Handoffs / 共享任务板）让专职代理按状态直接移交控制权。生产中切忌为拟人化而硬拆角色群聊，否则极易出现传话失真与 Token 3~5 倍放大。',
  },
  {
    tag: '概念纠偏',
    heading: '为什么 SDK 和开发框架不算一种独立的 Agent 架构？',
    body: 'OpenAI Agents SDK、PydanticAI、Google ADK、LangGraph、CrewAI 本质是「封装形态与开发框架」，而非与 ReAct / 工作流并列的架构范式。同一套 SDK 既能写出单 Agent ReAct，也能写出路由工作流或多 Agent 交接；真正决定系统行为边界的，是上面的编排架构与下一节的运行时底座。',
  },
];

/* ==========================================================================
   5.2 Layer 2: Agent = Model + Harness Prose
   ========================================================================== */
const HARNESS_INSIGHTS: SectionInsight[] = [
  {
    tag: '编排层趋同',
    heading: '通用 Agent 收敛为「ReAct 单循环 + 内置 Plan Mode / 按需子代理」',
    body: '确定性工作流与状态图仍是强合规审批和固定 SOP 的主场；而在开放式编码与长程任务中，Claude Code、Codex CLI 与 DeepSeek Harness 都刻意保持克制——不再写死外部两段式 Plan-and-Execute 状态机，而是把「先规划后执行」吸收为 ReAct 循环内的 Plan Mode（只读勘察 → 出方案确认 → 执行）与第 11 章的共享任务板、脚本工作流，只在需要隔离噪声或并发时按需派生子代理。',
  },
  {
    tag: '真正的工程分水岭',
    heading: '拉开生产级差距的是外围 Harness（运行时工程底座）',
    body: '模型能力决定了思考上限，而外围 Harness 决定了系统能否真正上线：主循环如何流式并发与断点恢复（第 06 章）、如何守住前缀缓存并分级压缩（第 07 章）、如何治理大量工具与 PTC 编排（第 08 章）、如何用权限与 OS 沙箱兜底安全（第 09 章）、如何管理记忆与技能（第 10 章）、如何做多代理隔离与长程自治（第 11 章），以及如何脱敏观测与无密钥回放测试（第 12 章）。',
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
  insights: SectionInsight[];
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
    lead: '一个将主循环固定在内部、只开放外围扩展口；另一个不设特权核心，连主循环、存储和审批都做成可按配置替换的插件。',
    insights: [
      {
        tag: 'Claude Code',
        heading: '核心主循环固定不动，外围通过 Hooks、MCP、Skills 与 Subagent 扩展',
        body: '主循环、内置工具与上下文压缩集中组织并直接调用，对外发行时按构建开关裁掉内部实验分支，零运行时插件调度开销；日常定制走 CLAUDE.md、Hooks、MCP 与 Skills，不开放运行期替换主循环。',
      },
      {
        tag: 'DeepSeek Harness',
        heading: '基于 Cordis 的插件化架构：连主循环都可替换，卸载自动清理',
        body: '所有能力作为平等插件按依赖声明自动启停，通过 Profile / Bundle / cordis.patch.yml 声明式覆写装配；插件注册的监听、工具与钩子会自动记账，卸载或启动失败时逆序撤回，不留残留。',
      },
      {
        tag: '工程取舍',
        heading: '轻量直驱、调用链一目了然 vs 内核级开放可替换',
        body: '固定核心能让启动路径压到 ~235ms、排查问题一条直线；插件化架构允许开发者在不改上游源码的前提下重写循环、路由或审批逻辑，但前置契约和卸载测试成本更高。',
      },
    ],
  },
  'capability-boundary': {
    id: 'capability-boundary',
    shortBtn: '02 工具与跨环境',
    headline: '统一 Tool 契约直连本机 vs Capability Seam 三层解耦跨环境',
    lead: '工具如何接入权限与并发、以及未来是否需要把整套文件与终端能力迁入沙箱或远端 SSH 服务器，是决定底层解耦深度的关键分叉。',
    insights: [
      {
        tag: 'Claude Code',
        heading: '所有内置与 MCP 工具共用 src/Tool.ts 约 20 个契约字段',
        body: '只要实现标准 Tool 契约（Zod 校验、isReadOnly、isConcurrencySafe、shouldDefer 与终端 UI.tsx），外部工具即自动享受全套权限与并发管线；工具直连本机 API，隔离靠 OS 沙箱、Git Worktree 或整会话迁云端（CCR）。',
      },
      {
        tag: 'DeepSeek Harness',
        heading: 'Definition / Provider / Consumer 三分，换底层后端零改工具代码',
        body: '硬规则要求扩展与工具只依赖抽象接口（ctx.fs / ctx.subprocess），绝不依赖具体实现；配置把 local Provider 换成 ssh 或沙箱后，文件、Bash、PTY 与 LSP 整体无感迁移，安全策略（如“先读后改”）挂在 fs/* 事件链上零侵入叠加。',
      },
      {
        tag: '工程取舍',
        heading: '本机终端为唯一主场时统一 Tool 接口最直接；跨本机/沙箱/SSH 必做 Seam 解耦',
        body: 'Seam 增加了三层契约设计成本，但能彻底避免在引入容器或远端主机执行时重写全部工具代码。',
      },
    ],
  },
  'state-foundation': {
    id: 'state-foundation',
    shortBtn: '03 状态根基',
    headline: '内存状态主驱（单机直观）vs 严格事件溯源（多端与回放一致）',
    lead: '两家主循环本质都是 ReAct，但“系统状态和对话历史究竟以谁为唯一事实源”走向了完全不同的工程根基。',
    insights: [
      {
        tag: 'Claude Code',
        heading: '运行期以内存消息数组与集中状态为主驱，同步追加保存本地 JSONL',
        body: '读写零投影抽象开销，代码直线可读，非常适合单机命令行里直接做流式交互与分级压缩（辅以边界标记与独立折叠表保留原文，部分冷压缩原地改写内存消息）。',
      },
      {
        tag: 'DeepSeek Harness',
        heading: '严守「模型所见即日志」，失败重试记 attempt 绝不污染模型历史',
        body: '对话、工具结果乃至待处理收件箱全部只追加写不可改日志；失败/取消记为 assistant/attempt 留作排障，压缩只追加 surfaceOp: replace，让模型看压缩视图、人看完整原文，并原生支撑无 API Key 离线回放与 v0→v4 邻接无损迁移。',
      },
      {
        tag: '工程取舍',
        heading: '单机轻量工具内存主驱最直观；多端同步、强审计与离线回放必选事件溯源',
        body: '即便起步选单体路线，从第一天起保留只追加 JSONL 日志也是一个低成本、后期收益极高的好习惯。',
      },
    ],
  },
};

/* ==========================================================================
   5.4 Progressive Evolution Insights
   ========================================================================== */
const EVOLUTION_INSIGHTS: SectionInsight[] = [
  {
    tag: '0 → 1 起步策略',
    heading: '能用确定性工作流解决就不上自主 Agent；需要自主探索则按轻量固定核心起步',
    body: 'Anthropic 与 OpenAI 在官方工程指南中给出了高度一致的建议：优先做最简单的系统，只有在真实评测证明当前形态无法覆盖需求时，才升级到单 Agent 循环或多 Agent 分治。小团队做垂直产品应先以极简 async function* 主循环、统一 Tool 契约和前缀缓存保护把体验打穿。',
  },
  {
    tag: '第一天值得埋下的 3 个习惯',
    heading: '不急着上全套插件平台，但低成本做好日志、薄接口与离线回放',
    body: '① 输入、输出与工具结果从第一天起只追加写 JSONL，方便崩溃恢复与事故复盘；② 给文件系统和子进程包一层极薄接口，不把本机 API 写死在每个工具内部；③ 尽早搭起“只 Mock 模型流、跑真实工具并验收磁盘结果”的回归测试，防止改完 Prompt 悄然回归。',
  },
  {
    tag: '何时升级到开放扩展底座',
    heading: '当出现多模型切换、跨环境执行与开放插件定制这 3 个信号时再演进',
    body: '一旦需要自由切换多家模型与本地权重、把工具整体迁入沙箱或远端 SSH，或者需要不改主干源码即可挂载私有审批、脱敏与定制循环，再按「只追加日志双视图 → 能力接口解耦 → 配置覆写与插件化容器」的顺序稳步演进。',
  },
];

export function P00FoundationView() {
  const [activeDivergence, setActiveDivergence] = useState<DualDivergenceId>('core-assembly');
  const divergenceSpec = DIVERGENCE_CONTENTS[activeDivergence];

  return (
    <div className="w-full space-y-14">
      {/* 5.1 Layer 1: Four Canonical Orchestration Architectures (Direct Display) */}
      <DirectBookSection
        id="sec-orchestration-patterns"
        numberLabel="5.1"
        shortLabel="编排层：四大正统架构"
        title="从代码控路径到模型控路径：业界公认的四类 Agent 控制流架构"
        lead="聊 Agent 架构前必须先分清两层：第一层是「编排/控制流架构」（决定任务怎么流转、谁控制下一步），第二层是「运行时底座架构」（决定工程代码和状态怎么组织）。综合 Anthropic、OpenAI 与 LangChain 的工程实践，编排层正统架构分为以下 4 类。"
        isFirst
        figure={<OrchestrationPatternsSvg />}
        insights={ORCHESTRATION_INSIGHTS}
      />

      {/* 5.2 Layer 2: Agent = Model + Harness (Direct Display) */}
      <DirectBookSection
        id="sec-agent-harness"
        numberLabel="5.2"
        shortLabel="运行时层：Model + Harness"
        title="编排层趋同之后，真正拉开生产差距的是外围 Harness 工程底座"
        lead="在软件工程与通用长程任务里，现代 Agent 在编排层已经高度收敛到「单循环 ReAct + 按需子代理」。接下来整本第二卷（第 06–12 章）要拆解的，正是撑起真实生产系统的 Harness 七大核心子系统。"
        figure={<AgentHarnessMapSvg />}
        insights={HARNESS_INSIGHTS}
      />

      {/* 5.3 Representative Implementations: Claude Code vs DeepSeek Harness */}
      <DirectBookSection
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

      {/* 5.4 Progressive Evolution Roadmap (Direct Display) */}
      <DirectBookSection
        id="sec-evolution-roadmap"
        numberLabel="5.4"
        shortLabel="渐进式演进与选型"
        title="不要第一天就过度设计：按真实瓶颈分四阶演进你的 Agent 架构"
        lead="无论是做垂直产品还是搭企业底座，架构选型都不是一次性二选一，而是随业务约束与评测反馈逐级演进的过程。"
        figure={<EvolutionRoadmapSvg />}
        insights={EVOLUTION_INSIGHTS}
      />
    </div>
  );
}
