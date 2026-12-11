import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DeepSeekDiagramSvg } from './DeepSeekDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

interface StagePoint {
  heading: string;
  summary: string;
  example?: string;
}

interface StageTier {
  level: string;
  name: string;
  cost: string;
  desc: string;
}

interface SurfaceLogEntry {
  seq: string;
  kind: string;
  text: string;
  dimmed?: boolean;
  highlight?: boolean;
}

interface SurfaceViewExample {
  logTitle: string;
  logEntries: SurfaceLogEntry[];
  views: Array<{
    badge: string;
    subtitle: string;
    items: Array<{ seq: string; text: string; highlight?: boolean }>;
    footer: string;
    highlight?: boolean;
  }>;
}

interface DualQueueAndPhaseVisual {
  queuesTitle: string;
  queues: Array<{
    name: string;
    role: string;
    entries: string;
    consumeRule: string;
    highlight?: boolean;
  }>;
  queuesNote: string;
  phasesTitle: string;
  phases: Array<{
    state: string;
    external: string;
    desc: string;
    highlight?: boolean;
  }>;
  phasesExample: string;
}

interface TurnEndVisual {
  reasonsTitle: string;
  reasons: Array<{
    code: string;
    label: string;
    desc: string;
  }>;
  exitsTitle: string;
  exits: Array<{
    badge: string;
    condition: string;
    action: string;
    highlight?: boolean;
  }>;
}

interface GrowthStage {
  id: string;
  order: number;
  label: string;
  title: string;
  lead: string;
  tiers?: StageTier[];
  inboxPhaseVisual?: DualQueueAndPhaseVisual;
  surfaceExample?: SurfaceViewExample;
  turnEndVisual?: TurnEndVisual;
  points: StagePoint[];
  deepLink?: {
    label: string;
    to: string;
  };
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

const STAGES: GrowthStage[] = [
  {
    id: 'registry',
    order: 1,
    label: '01 · 统一对外接口',
    title: '对外暴露 Agent 实例的创建、恢复与查找入口，隔离外部模块与具体循环',
    lead: '每开启一段对话，都要创建一个对应的 Agent 实例（及其绑定会话）。AgentRegistry（ctx.agents）作为全局注册表，只负责暴露创建/查找入口与追踪归属，不含循环代码。',
    points: [
      {
        heading: '统一接创建和恢复请求，内部转交给 AgentLoop 执行',
        summary: '上层入口只需调用 create() / resume()，具体怎么建存储和实例化循环全部转交给背后注册的 AgentLoop 插件；以后替换底层循环，外部 400+ 模块一行代码不用改。',
        example:
          '谁来调它：Web/桌面后端（点新建或打开历史对话）、CLI、SDK、IDE（ACP）、子代理管理器与 Webhook 等入口都会调 ctx.agents.create() / resume()，拿到 agent 后再调 agent.followup() 发消息。',
      },
      {
        heading: '对象能力隔离：谁创建这个 Agent，谁才有权销毁',
        summary: 'create() / resume() 返回 { agent, dispose } 句柄；其他模块用 get(id) / list() 查到的只是裸 agent，可以查状态或发消息，但无权销毁别人创建的 Agent 实例。',
      },
      {
        heading: '自动追踪当前操作的发起方（withInitiator）',
        summary: '在异步调用链中绑定当前发起操作的 Agent 实例，让深层的工具、审批与子代理无需层层传参，随时能查到操作归属哪个 Agent。',
      },
    ],
    sourceDetails: [
      {
        heading: 'AgentRegistry（ctx.agents）完整对外能力',
        detail:
          'packages/core/agent/src/index.ts 提供：create / resume / createFromData（委托 AgentFactory 构建 Agent 实例及绑定 Session，返回 AgentHandle = { agent, dispose }）、get / list（仅返裸 Agent）、setFactory（接收 AgentLoop 注册）、withInitiator / currentInitiator（基于 AsyncLocalStorage 追踪调用链发起方）及 turnBoundaryOf(session)。',
      },
    ],
    file: 'packages/core/agent/src/index.ts:194-660',
    codeSnippet: 'const { agent, dispose } = await ctx.agents.create(options); const found = ctx.agents.get(id)',
  },
  {
    id: 'agent-loop',
    order: 2,
    label: '02 · 生命周期工厂',
    title: '专门负责 Agent 实例与绑定会话的创建、启动保护与彻底关闭',
    lead: '把建存储、实例化循环、启动防冲突和关闭收尾这些生命周期工作拆到这层，让主循环只关心推理本身。',
    points: [
      {
        heading: '主循环是可替换插件',
        summary: 'AgentLoop 启动时把自己挂到 AgentRegistry 背后；以后想把 ReAct 换成 Plan-and-Execute 或其他执行循环，只需替换这一个插件，不用改外部代码。',
      },
      {
        heading: '启动未完成前拦住新消息，初始化失败自动清理',
        summary: '创建或恢复 Agent 时，按序建好存储、恢复上次崩溃遗留的输入并等插件准备完毕，才放行新消息调模型；若中途报错，自动关闭已打开的资源，但保留原有日志和排队消息不丢失。',
      },
      {
        heading: '关闭时按顺序彻底收尾，重复触发或中途报错也不留残留',
        summary: '多处同时触发关闭会自动合并为一次，依次「停下循环 → 卸掉专属插件 → 关存储文件 → 从注册表移除」；哪怕其中一步报错，后面的关文件和移除仍会继续跑完，不留残留资源。',
      },
    ],
    sourceDetails: [
      {
        heading: 'AgentLoop（ctx.agentLoop）事务模型与热重载保护',
        detail:
          '通过 static inject 声明依赖，经 ctx.effect(() => ctx.agents.setFactory(this)) 注册工厂并注册 modelSelection / inbox 投影；initializeAgent() 包在 runMaintenance() 中执行 restoreInterrupted()、setup() 与 agent/created，失败回滚保留收件箱；teardown() 经 FactoryOwnership 幂等记忆化，每步独立 try/catch 汇总为 AggregateError；热重载同 sessionId 时等待旧实例排空后再恢复。',
      },
    ],
    file: 'packages/core/agent-loop/src/index.ts:284-654',
    codeSnippet: 'ctx.effect(() => ctx.agents.setFactory(this)); // initializeAgent() & teardown()',
  },
  {
    id: 'inbox-phase',
    order: 3,
    label: '03 · 三态机与收件箱',
    title: '双队列分流不同消息，三态机协调并发与取消冲突',
    lead: '调用方拿到 agent 后把消息送进 Inbox 双队列，再由内部的「空闲 / 维护中 / 运行中」三态机决定何时启动执行。',
    inboxPhaseVisual: {
      queuesTitle: 'Inbox 双队列：暂存 Agent 忙时收到的待处理消息（写入会话日志，重启可恢复）',
      queues: [
        {
          name: 'next-turn',
          role: '下一轮任务队列',
          entries: '放什么：用户正常发来的后续需求（followup()）',
          consumeRule: '等当前轮结束再取 1 条独占下一轮，防止连续多个需求混在一起',
        },
        {
          name: 'next-step',
          role: '本轮插队队列',
          entries: '放什么：中途纠偏（steer()）与插件静默补充（inject()，不唤醒空闲）',
          consumeRule: '到最近一个步骤边界一次全带走，让模型下一步立刻看到',
          highlight: true,
        },
      ],
      queuesNote: '',
      phasesTitle: '三态机（Phase）：内部三态防冲突，对外只报 idle / running',
      phases: [
        {
          state: 'idle',
          external: '对外：idle',
          desc: '无对话也无维护；来唤醒消息立即启动。',
        },
        {
          state: 'maintenance',
          external: '对外：仍报 idle',
          desc: '初始化或 /compact 压缩中；内部加锁拦新轮，避免误触结束监听。',
          highlight: true,
        },
        {
          state: 'running',
          external: '对外：running',
          desc: '正在跑模型或工具；新消息先进入双队列排队。',
        },
      ],
      phasesExample:
        '例：正在执行 5 秒 /compact（maintenance）或刚点取消收尾时用户又发新消息 → 自动转入 next-turn 并打上唤醒标记，等当前操作退出瞬间立刻启动新一轮，不冲突也不丢消息。',
    },
    points: [],
    sourceDetails: [
      {
        heading: 'Agent.followup / steer / inject、Phase 三态机与 Inbox 投影',
        detail:
          'followup / steer / inject 均定义在 Agent 接口上并由 ReactLoopAgent 收敛到 send(message, target, wakeup)；内部以 Phase（idle | maintenance | running）配合 kick → turn → step 推进，取消收尾期经 wakingAfterAbort 改路由到 next-turn + 置位 wakeRequested；队列变更写 agent/inbox/spliced 经 inboxProjection 还原。',
      },
    ],
    file: 'packages/core/agent/src/runtime-types.ts:245-268 · packages/core/agent-loop/src/agent.ts:52-60, 168-284',
    codeSnippet: "agent.followup(msg) | agent.steer(msg) | agent.inject(msg) // Phase: idle | maintenance | running",
  },
  {
    id: 'prestep',
    order: 4,
    label: '04 · 步前准备与前置检查',
    title: '发请求前先固定本步配置，再让外部插件先检查一遍',
    lead: '真正调用模型前，先固定这一步的模型、工具和系统提示词，再交给挂载在 agent/pre-step 上的外部插件决定放行、补充提醒还是直接拦截。',
    points: [
      {
        heading: '单步内固定模型、工具与提示词，热更新推迟到下一步生效',
        summary: '本步只认拍照时发给模型的那份工具定义，避免模型按旧参数调到中途热更新的新版工具（若本步遇到 429 重试也复用它，保住前缀缓存）；新增或替换的新工具会在下一步重新拍照时正式生效。',
      },
      {
        heading: '发请求前，外部插件可在此提前压缩、补提醒或拦截（agent/pre-step）',
        summary: '主循环把扩展口留在这里，外部插件按顺序检查本步请求，可以放行、补充动态上下文、改写消息或直接拦下。',
        example:
          '例：上下文快满时由压缩插件提前压缩；时间或工作目录有变化时补发提醒（没变就不重复发省 Token）；连续重复调同一工具时注入纠偏提醒；已归档会话直接拦截。',
      },
      {
        heading: '被拦截或首步为空时直接写 turn/end 结束，不调模型也不死循环',
        summary: '对应左图右侧的「写 turn/end」分支：插件返回 reject 直接结束本轮，且不把被拒消息退回队头（防止下一秒再次取出死循环）；首步消息为空也直接结束，省下无效调用。',
      },
    ],
    sourceDetails: [
      {
        heading: 'inbox.claim()、ToolStep.capture()、systemPrompt.assemble() 与 agent/pre-step',
        detail:
          'packages/core/agent-loop/src/agent.ts:286-346 & packages/core/tools/src/step.ts：inbox.claim() 暂存 claim.pending 防未开步异常丢失；ToolStep.capture() 固定本步工具定义（运行中新增/替换在下一步生效，被移除的旧工具报 UNKNOWN_TOOL）；systemPrompt.assemble() 拼装提示词后派发 Waterfall 事件 agent/pre-step（默认调 runtimeContext.project() 仅附带变化的环境片段）；reject 或首步为空直接 return false 由 finally 写 turn/end。',
      },
    ],
    file: 'packages/core/agent-loop/src/agent.ts:286-346 · packages/core/tools/src/step.ts',
    codeSnippet: 'inbox.claim() → ToolStep.capture() → systemPrompt.assemble() → waterfall("agent/pre-step")',
  },
  {
    id: 'surface-request',
    order: 5,
    label: '05 · 写日志并组装请求消息',
    title: '先写只追加会话日志，再按视图组装消息发给模型',
    lead: '不维护可改写的内存消息数组：先把本步输入追加进只增不改的会话日志，再按 Surface 规则现场筛出要发给模型的 messages（即「派生」）。',
    surfaceExample: {
      logTitle: '底层：同一份只追加会话日志（压缩时不删旧记录，只在末尾追加一条替换记录）',
      logEntries: [
        { seq: '#0', kind: 'system', text: '系统提示词' },
        { seq: '#1', kind: 'control', text: 'turn/start（控制事件，不发给模型）', dimmed: true },
        { seq: '#2', kind: 'user', text: '帮我修登录 Bug（已被 #7 替换）', dimmed: true },
        { seq: '#3', kind: 'tool', text: '[50KB 旧文件输出]（已被 #7 替换）', dimmed: true },
        { seq: '#4', kind: 'user', text: '顺便再加个单测' },
        { seq: '#7', kind: 'replace', text: '[摘要：已排查并修好登录 Bug]（替换 #2~#3）', highlight: true },
      ],
      views: [
        {
          badge: '视图 A · 发给大模型（Surface 派生）',
          subtitle: '过滤控制事件，用 #7 顶替 #2~#3',
          items: [
            { seq: '#0', text: '系统提示词' },
            { seq: '#7', text: '[摘要：已排查并修好登录 Bug]', highlight: true },
            { seq: '#4', text: '顺便再加个单测' },
          ],
          footer: '省去 50KB 旧记录，减少 Token 消耗',
          highlight: true,
        },
        {
          badge: '视图 B · 用户聊天界面',
          subtitle: '只读原始追加记录，忽略 #7 替换副本',
          items: [
            { seq: '#2', text: '帮我修登录 Bug' },
            { seq: '#3', text: '[50KB 旧文件输出]' },
            { seq: '#4', text: '顺便再加个单测' },
          ],
          footer: '往上翻聊天记录，历史原文一字不丢',
        },
      ],
    },
    points: [],
    sourceDetails: [
      {
        heading: 'prepareRequest()、deriveMessages() 双视图与只读冻结',
        detail:
          'packages/core/agent-loop/src/agent.ts:431-461, 595-726 & packages/core/session/src/surface.ts：先调 llm.prepareCall() 确认就绪再写入 system/user（仅 firstAttempt 写一次 user/message，重试绝不重复写入），工具增删时自动追加 developer/message 通告；日志事件按 5 类消息事件（SURFACE_EVENT_TYPES）与控制事件分离，模型经 session.deriveMessages() 读取 surface.nodes，前端经 isAppendSurfaceEvent() 读取原始追加记录；发往模型前用 WeakSet 增量 deepFreeze 防止下游插件意外修改。',
      },
    ],
    file: 'packages/core/agent-loop/src/agent.ts:431-461, 595-726 · session/src/surface.ts',
    codeSnippet: 'prepareRequest() → append(system/user) → session.deriveMessages() → deepFreeze',
  },
  {
    id: 'stream-commit',
    order: 6,
    label: '06 · 调用模型并写日志',
    title: '边生成边推给前端显示，结束后按 3 种情况写入日志',
    lead: '模型生成期间文字先在前端实时显示、暂不写磁盘；输出一结束，按结果写入正式会话日志或后台排障记录。',
    tiers: [
      {
        level: '情况 1',
        name: '正常结束 → 先写会话日志，再通知前端已保存',
        cost: '写入 assistant/message',
        desc: '流式输出时内容只在前端实时显示；输出结束后，先同步把完整回复写入会话日志拿到递增序号 seq，再通知前端确认已保存，保证刷新页面不会丢失回复。',
      },
      {
        level: '情况 2',
        name: '半途点停止 → 删掉未执行的工具调用，避免下一轮报 400',
        cost: '有字存中断 / 无字记排障',
        desc: '大模型 API 强制要求历史里每个工具调用后面必须紧跟工具结果，否则直接报 400；半途停止时工具还没跑，必须删掉未执行的调用——已有文字则存为「已中断」回复保留，还没出字只记后台排障，不留空消息。',
      },
      {
        level: '情况 3',
        name: '请求报错（429 / 超窗）→ 交外部插件裁决',
        cost: '写 assistant/attempt · ↺ 重试',
        desc: '失败尝试单独记为排障记录（不进模型历史），再由错误插件决定退避等待或先压缩；插件返回 retry 即沿左图「↺ 插件重试」跳回第 05 步原地重试。',
      },
    ],
    points: [],
    sourceDetails: [
      {
        heading: 'AssistantStreamAttempt、live.settle() 与 agent/request-error',
        detail:
          'packages/core/agent-loop/src/agent.ts:462-569 & assistant-stream.ts：push() 同步推内存事件 agent/assistant-stream、拼装 ContentBlock 并记带时间戳原始流；live.settle() 严格先写 assistant/message 获取 seq 再发 committed 帧；取消时 interruptedBlocks() 剔除未派发 tool-call（全空则写 assistant/attempt）；请求出错写 assistant/attempt 后派发 Waterfall 事件 agent/request-error，返回 retry 即 continue 回 05 重建请求。',
      },
    ],
    file: 'packages/core/agent-loop/src/agent.ts:462-569 · assistant-stream.ts',
    codeSnippet: 'live.settle("assistant/message", () => session.append(...).seq) // error → agent/request-error',
  },
  {
    id: 'turn-stopping',
    order: 7,
    label: '07 · 结束前检查',
    title: '模型准备结束本轮前，先让外部插件做最后一次检查',
    lead: '当模型不再调工具（或有工具通过 concluded 宣告任务结束）时，先不急着退出，而是发出 agent/turn-stopping 通知外部插件检查是否真的可以结束。',
    points: [
      {
        heading: '退出前给外部插件最后一次机会：可做收尾，也可拦住退出',
        summary: '外部插件可以在本轮真正结束前介入——既可以做收尾汇总（如统计本轮改动的文件列表），也可以检查任务是否达标（如验证单测是否通过）。',
      },
      {
        heading: '想拦住退出，直接往 next-step 队列发一条新指令',
        summary: '如果插件认为还不能结束，直接调用 agent.steer() 往收件箱写入一条新指令，这样多个插件同时检查时互不覆盖。所有插件跑完后，主循环只看队列：有新指令就沿左图「↺ 钩子续跑」回第 04 步继续执行，为空才真正退出。',
        example:
          '例：模型说「代码改完了」准备退出，Stop Hook 检查发现单测没过 → 往 next-step 写入「单测未通过，请继续修复」，主循环看到队列非空，自动回到第 04 步让模型接着改。',
      },
    ],
    sourceDetails: [
      {
        heading: 'agent/turn-stopping（Serial）与队列驱动续跑',
        detail:
          'packages/core/agent-loop/src/agent.ts:378-384：turnEnds 确立（无工具 / max-tokens / 工具返回 concluded）且 inbox.nextStep 为空时串行派发 agent/turn-stopping（生产监听如 hooks-claude-code 的 Stop Hook、workspace-changes 文件变更汇总）；插件调 agent.steer() 写入 next-step 即可触发续跑，队列为空才 break 退出。',
      },
    ],
    file: 'packages/core/agent-loop/src/agent.ts:378-384',
    codeSnippet: 'await dispatch.serial("agent/turn-stopping"); if (turnEnds && inbox.nextStep.length === 0) break',
  },
  {
    id: 'tools-recovery',
    order: 8,
    label: '08 · 执行工具并写结果日志',
    title: '回复写入日志后批量跑工具，跑完带结果回第 04 步',
    lead: '模型回复写入会话日志后，由统一工具流水线执行调用并记录结果，再回到第 04 步准备下一次模型调用。',
    points: [
      {
        heading: '先写回复日志再批量执行，统一过权限、沙箱与记录结果',
        summary: '等回复写入日志后再按第 04 步工具快照执行（只读并发上限 10、写操作独占），统一经过「写 tool/call → 权限审批 → 沙箱执行 → 结果裁剪 → 写 tool/result」。',
      },
      {
        heading: '为什么跑完工具连回第 04 步，而不是直接连第 06 步调模型？',
        summary: '工具结果可能很大且执行期间可能有插队消息：回第 04 步先取插队消息并检查是否需要压缩，再经第 05 步拼入工具结果，最后到第 06 步调模型。',
      },
      {
        heading: '中途失败或取消自动补写失败结果，避免下一轮报 400',
        summary: '此时回复已写进不可改日志、删不掉；若中途报错或取消，自动为未跑完的调用补写失败/中止结果保持配对（工具宣告 concluded 则转第 07 步）。',
        example:
          '例：一次调 3 个工具，第 2 个执行时被取消 → 自动为第 2、3 个补写「已中止」的 tool/result，下一轮调模型不会报 400。',
      },
    ],
    deepLink: {
      label: '去「03 · 工具系统与扩展编排」查看完整工具流水线与并发机制',
      to: '/pillar/tools-orchestration',
    },
    sourceDetails: [
      {
        heading: 'ctx.tools.execute()、additionalContexts 与 ToolCallRecovery',
        detail:
          'packages/core/agent-loop/src/agent.ts:361-376, 568-586 & docs/tool-execution-pipeline.zh.md：使用 04 步固定的 toolStep 调 ctx.tools.execute()，依次经过 tools/pre-execute → 单调守卫 → 人工审批 → tools/execute → tools/post-execute 并记录 tool/call 与 tool/result；工具附带的 additionalContexts 写入 next-step；catch 中由 ToolCallRecovery 为未闭合调用补写失败 tool/result，finally 必写 step/end。',
      },
    ],
    file: 'packages/core/agent-loop/src/agent.ts:361-376, 568-586 · docs/tool-execution-pipeline.zh.md',
    codeSnippet: 'ctx.tools.execute({ calls, toolStep }) → catch: ToolCallRecovery.results() → append("step/end")',
  },
  {
    id: 'turn-end',
    order: 9,
    label: '09 · 写结束日志与退出判定',
    title: '记录 5 类结束原因，再按队列判定续跑还是空闲',
    lead: '无论本轮因何结束，最后都会写入一条带原因的 turn/end 结束记录，再根据收件箱状态决定是否立刻开启下一轮。',
    turnEndVisual: {
      reasonsTitle: '第一步：必写 turn/end 记录（运行期共 5 类结束原因）',
      reasons: [
        { code: 'completed', label: '正常完成', desc: '模型不再调工具、工具宣告结束，或首步为空' },
        { code: 'max-tokens', label: '触达输出上限', desc: '任一步达到输出长度上限即保留此标记' },
        { code: 'blocked', label: '前置插件拦截', desc: '第 04 步返回 reject，消息不退回队头防死循环' },
        { code: 'aborted', label: '主动取消', desc: '用户点停止或销毁，未进入推理的消息按需退回队头' },
        { code: 'error', label: '执行出错', desc: '重试全失败或运行抛错，未进入推理的消息退回队头' },
      ],
      exitsTitle: '第二步：退出判定（对应左图两条出口）',
      exits: [
        {
          badge: '↺ 下一轮 Turn（继续执行）',
          condition: '收件箱还有排队消息，或取消收尾时记下了唤醒标记',
          action: '重置步骤计数与取消控制器，立刻开启下一轮对话',
          highlight: true,
        },
        {
          badge: '回到 idle（彻底空闲）',
          condition: '收件箱已空，或 Agent 正在被销毁（disposed）',
          action: '切回 idle 状态并对外通知，等待下次用户输入',
        },
      ],
    },
    points: [],
    sourceDetails: [
      {
        heading: 'TurnEndReasonMap（5+2 类原因）、returnClaims() 与 kick() 调度',
        detail:
          'packages/core/session/src/types.ts:193-225 & agent.ts:271-284, 385-421：运行期产出 completed / max-tokens / blocked / aborted / error 五类原因，另有 interrupted（崩溃重启补写）与 forked（Fork 子会话闭合）两类事后原因；异常或 keepInbox 取消时先调用 inbox.returnClaims() 退回未开步消息，finally 必写 turn/end；外层 kick() 查 inbox.hasPending 或 wakeRequested 决定续跑还是切回 idle。',
      },
    ],
    file: 'packages/core/session/src/types.ts:193-225 · agent-loop/src/agent.ts:271-284, 385-421',
    codeSnippet: 'finally { session.append("turn/end", { turn, reason }) } // kick(): while (await turn()) {}',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW: {
  title: string;
  lead: string;
  pillars: Array<{
    name: string;
    desc: string;
    layers?: Array<{ scope: string; name: string; role: string; external?: boolean }>;
  }>;
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
} = {
  title: '三层解耦 + 三态机并发控制 + 事件溯源日志',
  lead: '把对外接口、生命周期管理与执行循环彻底拆开，所有状态从只追加日志投影算出，压缩、重试与结束前检查全靠事件插件扩展。',
  pillars: [
    {
      name: '对外接口、生命周期与主循环三层解耦',
      desc: '外部模块只依赖对外接口层，需要时可整块替换内部主循环。',
      layers: [
        { scope: '对外 · 接口', name: 'AgentRegistry', role: 'Agent 实例创建、恢复与查找入口', external: true },
        { scope: '对内 · 生命周期', name: 'AgentLoop', role: '负责 Agent 与绑定会话的创建和销毁' },
        { scope: '对内 · 主循环', name: 'ReactLoopAgent', role: '单个 Agent 的 ReAct 循环（可替换）' },
      ],
    },
    {
      name: '三态机 + 双队列收件箱，解决并发输入与取消冲突',
      desc: '用「空闲 / 维护中 / 运行中」三态机配合双队列（区分「排下一轮」和「本轮中途纠偏」），保证压缩历史或刚点取消时收到新消息既不冲突也不丢失。',
    },
    {
      name: '只追加事件日志 + 投影双视图，兼顾持久化与可重放',
      desc: '对话、工具结果与收件箱全部只追加写入会话日志，并严格先把模型回复写入日志再执行工具；压缩只追加替换标记，让模型读精简视图、界面保留完整原文。',
    },
    {
      name: '压缩、重试与结束前检查全部移出主循环',
      desc: '主循环本身不硬编码压缩和重试逻辑，只在步前、请求出错和结束前提供事件扩展点，由外部插件按需拦截或接管。',
    },
  ],
  sourceDetails: [
    {
      heading: '三层模块与三域事件架构',
      detail:
        '拆分为 AgentRegistry（packages/core/agent）、AgentLoop 生命周期工厂（可替换的 Cordis Service）与 ReactLoopAgent（packages/core/agent-loop/src/agent.ts，727 行核心循环）；内部以 idle / maintenance / running 三态机与 kick → turn → step 三级循环推进，依托 Session / Agent / Capability 三域事件扩展。',
    },
  ],
  file: 'packages/core/agent/ · packages/core/agent-loop/ · packages/core/session/',
  codeSnippet: 'AgentRegistry(facade) → AgentLoop(lifecycle) → ReactLoopAgent ⇄ Append-only Session Log',
};

export function DeepSeekVerticalLoop() {
  const [playStep, setPlayStep] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isFullOverview = playStep === null && !isPlaying;

  useEffect(() => {
    if (!isPlaying) return;
    const current = playStep ?? MAX_STEP;
    if (current >= MAX_STEP) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = Math.min(MAX_STEP, current + 1);
      setPlayStep(next);
      setSelectedId(STAGES[next - 1].id);
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playStep]);

  const handlePlayToggle = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (playStep === null || playStep >= MAX_STEP) {
      setPlayStep(1);
      setSelectedId(STAGES[0].id);
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  }, [isPlaying, playStep]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setPlayStep(null);
    setSelectedId(null);
  }, []);

  const handleSelectNode = useCallback(
    (order: number, id: string) => {
      if (playStep !== null && playStep < order) return;
      setIsPlaying(false);
      setSelectedId(id);
    },
    [playStep],
  );

  const handleStepDelta = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      if (playStep === null) {
        if (selectedId === null) {
          setSelectedId(delta > 0 ? STAGES[0].id : STAGES[STAGES.length - 1].id);
          return;
        }
        const curIdx = STAGES.findIndex((s) => s.id === selectedId);
        const nextIdx = Math.max(0, Math.min(STAGES.length - 1, (curIdx === -1 ? 0 : curIdx) + delta));
        setSelectedId(STAGES[nextIdx].id);
        return;
      }
      const next = Math.max(1, Math.min(MAX_STEP, playStep + delta));
      setPlayStep(next);
      setSelectedId(STAGES[next - 1].id);
    },
    [selectedId, playStep],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepDelta(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepDelta(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleStepDelta]);

  const isVisible = (order: number) => playStep === null || playStep >= order;
  const isCurrent = (order: number, id: string) =>
    isPlaying ? playStep === order : selectedId !== null && selectedId === id;

  const activeStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';

  return (
    <div className="grid w-full grid-cols-1 gap-5 lg:h-[700px] lg:grid-cols-12">
      {/* LEFT: Source-Aligned DeepSeek Execution + Append-only Session Log SVG */}
      <div className="surface-outer relative flex min-h-0 flex-col p-5 md:p-6 lg:col-span-7 lg:h-full">
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <span className="font-mono-num text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            {isPlaying
              ? `播放中 ${playStep ?? MAX_STEP} / ${MAX_STEP}`
              : isFullOverview
                ? ''
                : `步骤 ${playStep ?? MAX_STEP} / ${MAX_STEP}`}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: brand }}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlaying ? '暂停' : playStep === null || playStep >= MAX_STEP ? '播放' : '继续'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="重置到总览"
              title="重置到总览"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          <DeepSeekDiagramSvg
            isVisible={isVisible}
            isCurrent={isCurrent}
            onSelectNode={handleSelectNode}
          />
        </div>

        <DiagramLegend
          accentColor={brand}
          dashedLabel="正常循环"
          className="mt-3 self-end md:absolute md:bottom-5 md:right-6 md:mt-0"
        />
      </div>

      {/* RIGHT: Layered Overview OR Selected Node Details */}
      <div className="flex min-w-0 min-h-0 flex-col lg:col-span-5 lg:h-full">
        {activeStage === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col px-2 py-1 lg:px-3"
          >
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold leading-snug tracking-tight">{OVERVIEW.title}</h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={OVERVIEW.lead} />
              </p>

              <div className="mt-3.5 space-y-2">
                {OVERVIEW.pillars.map((item, i) => (
                  <div
                    key={item.name}
                    className="rounded-2xl px-3.5 py-2.5"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="flex items-baseline gap-2 text-[12.5px] font-bold">
                      <span className="font-mono-num shrink-0 text-[11px]" style={{ color: brand }}>
                        0{i + 1}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    <p className="mt-1 pl-6 text-[11.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={item.desc} />
                    </p>
                    {item.layers && (
                      <div className="mt-2 space-y-1 pl-6">
                        {item.layers.map((layer) => (
                          <div
                            key={layer.name}
                            className="flex flex-wrap items-center gap-1.5 rounded-lg px-2 py-1 text-[11px]"
                            style={{ backgroundColor: 'var(--color-bg-nested)' }}
                          >
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: layer.external ? brandSoft : 'var(--color-bg-surface)',
                                color: layer.external ? brand : 'var(--color-text-secondary)',
                              }}
                            >
                              {layer.scope}
                            </span>
                            <span className="font-mono-num font-bold" style={{ color: 'var(--color-text-primary)' }}>
                              {layer.name}
                            </span>
                            <span style={{ color: 'var(--color-text-secondary)' }}>{layer.role}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-2.5 pt-1">
                <SourceDetailsFold
                  title="展开源码实现与出处"
                  accentColor={brand}
                  items={OVERVIEW.sourceDetails}
                  file={OVERVIEW.file}
                  codeSnippet={OVERVIEW.codeSnippet}
                />
              </div>
            </div>

            <div className="mt-3 flex shrink-0 items-center justify-between pt-2">
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                点击左侧任意步骤节点查看细节
              </span>
              <button
                type="button"
                onClick={() => handleSelectNode(1, STAGES[0].id)}
                className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <span>从第 1 步开始</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col px-2 py-1 lg:px-3"
          >
            <div className="flex shrink-0 items-center justify-between gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {activeStage.label}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                返回总览
              </button>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold leading-snug tracking-tight">{activeStage.title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={activeStage.lead} />
              </p>

              {activeStage.tiers && activeStage.tiers.length > 0 && (
                <div
                  className="mt-3.5 space-y-1.5 rounded-2xl p-2.5"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  {activeStage.tiers.map((tier) => (
                    <div
                      key={tier.level}
                      className="rounded-xl px-3 py-2"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[12px] font-bold">
                          <span
                            className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ backgroundColor: brandSoft, color: brand }}
                          >
                            {tier.level}
                          </span>
                          <span>{tier.name}</span>
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--color-bg-surface)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {tier.cost}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={tier.desc} />
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeStage.inboxPhaseVisual && (
                <div className="mt-3.5 space-y-2.5">
                  {/* Card 1: Dual Queues */}
                  <div
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {activeStage.inboxPhaseVisual.queuesTitle}
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeStage.inboxPhaseVisual.queues.map((q) => (
                        <div
                          key={q.name}
                          className="rounded-xl p-2.5"
                          style={{
                            backgroundColor: q.highlight ? brandSoft : 'var(--color-bg-nested)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className="font-mono-num text-[12px] font-bold"
                              style={{ color: q.highlight ? brand : 'var(--color-text-primary)' }}
                            >
                              {q.name}
                            </span>
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: 'var(--color-bg-surface)',
                                color: q.highlight ? brand : 'var(--color-text-secondary)',
                              }}
                            >
                              {q.role}
                            </span>
                          </div>
                          <div
                            className="mt-1.5 text-[11px] font-medium leading-snug"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            {q.entries}
                          </div>
                          <div
                            className="mt-1 text-[11px] leading-snug"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {q.consumeRule}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: Three-State Machine */}
                  <div
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {activeStage.inboxPhaseVisual.phasesTitle}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {activeStage.inboxPhaseVisual.phases.map((p) => (
                        <div
                          key={p.state}
                          className="rounded-xl p-2.5"
                          style={{
                            backgroundColor: p.highlight ? brandSoft : 'var(--color-bg-nested)',
                          }}
                        >
                          <div
                            className="font-mono-num text-[11.5px] font-bold"
                            style={{ color: p.highlight ? brand : 'var(--color-text-primary)' }}
                          >
                            {p.state}
                          </div>
                          <div
                            className="mt-0.5 text-[10px] font-semibold"
                            style={{ color: p.highlight ? brand : 'var(--color-text-muted)' }}
                          >
                            {p.external}
                          </div>
                          <p
                            className="mt-1.5 text-[11px] leading-snug"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {p.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div
                      className="mt-2 rounded-xl px-3 py-2 text-[11px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-bg-nested)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      {activeStage.inboxPhaseVisual.phasesExample}
                    </div>
                  </div>
                </div>
              )}

              {activeStage.surfaceExample && (
                <div className="mt-3.5 space-y-2.5">
                  {/* Top: Append-only Session Log */}
                  <div
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {activeStage.surfaceExample.logTitle}
                    </div>
                    <div className="mt-2 space-y-1">
                      {activeStage.surfaceExample.logEntries.map((entry) => (
                        <div
                          key={entry.seq}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1 text-[11px]"
                          style={{
                            backgroundColor: entry.highlight ? brandSoft : 'var(--color-bg-nested)',
                            opacity: entry.dimmed ? 0.65 : 1,
                          }}
                        >
                          <span
                            className="font-mono-num shrink-0 font-bold"
                            style={{ color: entry.highlight ? brand : 'var(--color-text-muted)' }}
                          >
                            {entry.seq}
                          </span>
                          <span
                            className="font-mono-num shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold"
                            style={{
                              backgroundColor: 'var(--color-bg-surface)',
                              color: entry.highlight ? brand : 'var(--color-text-secondary)',
                            }}
                          >
                            {entry.kind}
                          </span>
                          <span
                            className="min-w-0 truncate"
                            style={{ color: entry.highlight ? brand : 'var(--color-text-primary)' }}
                          >
                            {entry.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom: Dual Derived Views */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activeStage.surfaceExample.views.map((v) => (
                      <div
                        key={v.badge}
                        className="flex flex-col rounded-2xl p-3"
                        style={{
                          backgroundColor: v.highlight ? brandSoft : 'var(--color-bg-surface)',
                        }}
                      >
                        <div
                          className="text-[11.5px] font-bold"
                          style={{ color: v.highlight ? brand : 'var(--color-text-primary)' }}
                        >
                          {v.badge}
                        </div>
                        <div
                          className="mt-0.5 text-[10.5px]"
                          style={{ color: v.highlight ? brand : 'var(--color-text-muted)' }}
                        >
                          {v.subtitle}
                        </div>
                        <div className="mt-2 flex-1 space-y-1">
                          {v.items.map((item) => (
                            <div
                              key={item.seq}
                              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px]"
                              style={{ backgroundColor: 'var(--color-bg-nested)' }}
                            >
                              <span
                                className="font-mono-num shrink-0 font-bold"
                                style={{ color: item.highlight ? brand : 'var(--color-text-muted)' }}
                              >
                                {item.seq}
                              </span>
                              <span
                                className="min-w-0 truncate"
                                style={{ color: item.highlight ? brand : 'var(--color-text-primary)' }}
                              >
                                {item.text}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div
                          className="mt-2 text-[10.5px] font-semibold"
                          style={{ color: v.highlight ? brand : 'var(--color-text-secondary)' }}
                        >
                          {v.footer}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStage.turnEndVisual && (
                <div className="mt-3.5 space-y-2.5">
                  {/* Card 1: 5 Runtime End Reasons */}
                  <div
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {activeStage.turnEndVisual.reasonsTitle}
                    </div>
                    <div className="mt-2 space-y-1">
                      {activeStage.turnEndVisual.reasons.map((r) => (
                        <div
                          key={r.code}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px]"
                          style={{ backgroundColor: 'var(--color-bg-nested)' }}
                        >
                          <span
                            className="font-mono-num shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ backgroundColor: brandSoft, color: brand }}
                          >
                            {r.code}
                          </span>
                          <span className="shrink-0 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                            {r.label}
                          </span>
                          <span className="min-w-0 truncate" style={{ color: 'var(--color-text-secondary)' }}>
                            {r.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: 2 Exit Branches */}
                  <div
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {activeStage.turnEndVisual.exitsTitle}
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeStage.turnEndVisual.exits.map((ex) => (
                        <div
                          key={ex.badge}
                          className="rounded-xl p-2.5"
                          style={{
                            backgroundColor: ex.highlight ? brandSoft : 'var(--color-bg-nested)',
                          }}
                        >
                          <div
                            className="text-[11.5px] font-bold"
                            style={{ color: ex.highlight ? brand : 'var(--color-text-primary)' }}
                          >
                            {ex.badge}
                          </div>
                          <div
                            className="mt-1 text-[11px] font-medium leading-snug"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            {ex.condition}
                          </div>
                          <div
                            className="mt-1 text-[11px] leading-snug"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {ex.action}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeStage.points.length > 0 && (
                <div
                  className={
                    activeStage.tiers || activeStage.surfaceExample
                      ? 'mt-2.5 space-y-2'
                      : 'mt-4 space-y-2.5'
                  }
                >
                  {activeStage.points.map((pt, i) => {
                    const showIndex = activeStage.points.length > 1;
                    return (
                      <div
                        key={pt.heading}
                        className={
                          activeStage.tiers || activeStage.surfaceExample
                            ? 'rounded-2xl px-3.5 py-2.5'
                            : 'rounded-2xl px-4 py-3'
                        }
                        style={{ backgroundColor: 'var(--color-bg-surface)' }}
                      >
                        <div className="flex items-baseline gap-2 text-[12.5px] font-bold">
                          {showIndex && (
                            <span className="font-mono-num shrink-0 text-[11px]" style={{ color: brand }}>
                              0{i + 1}
                            </span>
                          )}
                          <span>{pt.heading}</span>
                        </div>
                        <p
                          className={`mt-1 text-[11.5px] leading-relaxed ${showIndex ? 'pl-6' : ''}`}
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={pt.summary} />
                        </p>
                        {pt.example && (
                          <div
                            className={`mt-2 rounded-xl px-3 py-2 text-[11.5px] leading-relaxed ${showIndex ? 'ml-6' : ''}`}
                            style={{
                              backgroundColor: 'var(--color-bg-nested)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <GlossaryText text={pt.example} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeStage.deepLink && (
                <Link
                  to={activeStage.deepLink.to}
                  className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: brandSoft,
                    color: brand,
                  }}
                >
                  <span>{activeStage.deepLink.label}</span>
                  <ArrowUpRight size={14} className="shrink-0" />
                </Link>
              )}

              <div className="mt-3 pt-1">
                <SourceDetailsFold
                  title="展开源码实现与出处"
                  accentColor={brand}
                  items={activeStage.sourceDetails}
                  file={activeStage.file}
                  codeSnippet={activeStage.codeSnippet}
                />
              </div>
            </div>

            <div className="mt-4 flex shrink-0 items-center justify-between pt-2">
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                按 ← → 或点左侧节点切换
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num px-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {activeStage.order} / {MAX_STEP}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepDelta(-1)}
                  disabled={playStep === null ? activeStage.order <= 1 : playStep <= 1}
                  aria-label="上一步"
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepDelta(1)}
                  disabled={playStep === null ? activeStage.order >= MAX_STEP : playStep >= MAX_STEP}
                  aria-label="下一步"
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
