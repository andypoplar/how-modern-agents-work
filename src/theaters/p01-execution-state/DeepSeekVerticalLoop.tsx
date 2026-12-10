import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DeepSeekDiagramSvg } from './DeepSeekDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface GrowthStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: string[];
  codeSnippet: string;
}

const STAGES: GrowthStage[] = [
  {
    id: 'registry',
    order: 1,
    label: '01 · AgentRegistry（注册与调度层）',
    title: '对外唯一注册与访问入口，外部 400+ 模块零依赖具体循环实现',
    file: 'packages/core/agent/src/index.ts:194-410',
    summary:
      'packages/core/agent 不包含任何推理循环代码，只负责维护活跃 Agent 注册表、暴露 create / resume / get 入口、定义 agent/* 事件契约与因果链上下文，实现接口包与循环实现包的解耦。',
    keyPoints: [
      '对象能力隔离（AgentHandle）：ctx.agents.create / resume 返回 { agent, dispose }，而 ctx.agents.get(id) 仅返回 Agent 实例，防止非创建方插件越权销毁会话',
      '因果链追踪：基于 AsyncLocalStorage 提供 withInitiator()，深层调用链中的工具、审批与子代理无需层层传参即可定位发起方 Agent',
      '三类消息输入语义：followup（入 next-turn 并唤醒）、steer（入 next-step 并唤醒）、inject（写入 next-step 但不唤醒空闲状态）',
    ],
    codeSnippet: 'const { agent, dispose } = await ctx.agents.create(sessionId, options)',
  },
  {
    id: 'agent-loop',
    order: 2,
    label: '02 · AgentLoop（生命周期服务）',
    title: '实现 AgentFactory 接口的 Cordis 插件服务，专职管理实例创建、初始化与逆序销毁',
    file: 'packages/core/agent-loop/src/index.ts:284-654',
    summary:
      'AgentLoop 是基于 Cordis 插件微内核的全局单例 Service：启动时经 static inject 获取依赖，通过 ctx.effect 注册投影与 AgentFactory 实现，将持久化句柄、初始化互斥、幂等逆序销毁与热重载边界从单会话执行引擎中彻底剥离。',
    keyPoints: [
      '显式依赖注入与反向注册：通过 static inject 声明依赖，在 Service.init 中注册 modelSelection 与 inbox 投影并经 ctx.effect(() => ctx.agents.setFactory(this)) 注入 AgentRegistry，替换 dsh-agent-loop 插件即可更换主循环实现',
      '初始化阶段 maintenance 互斥（initializeAgent）：整个启动事务包在 runMaintenance() 内，按序刷盘、通过 restoreInterrupted() 恢复崩溃遗留输入、执行 setup() 并等待 agent/created 监听器完成后再释放排队消息',
      '幂等逆序销毁与 HMR 防冲突：多路并发 dispose() 合并到同一个 Promise（FactoryOwnership），按「中止并等待 whenIdle() → 卸载会话作用域插件 → 关闭持久化写句柄 → 移出注册表」逆序执行且各步独立 try/catch 汇总为 AggregateError；固定 sessionId 热重载时等待旧实例彻底释放后再恢复',
    ],
    codeSnippet: 'ctx.effect(() => ctx.agents.setFactory(this)); // initializeAgent() & idempotent dispose()',
  },
  {
    id: 'inbox-phase',
    order: 3,
    label: '03 · Inbox 双队列与三态机',
    title: 'Phase 判别联合体配合 wakeRequested 锁存，事件溯源管理双队列',
    file: 'packages/core/agent-loop/src/agent.ts:52-60, 168-284',
    summary:
      '每个会话拥有独立的 ReactLoopAgent 实例（727 行核心）：以 Phase 判别联合体（idle | maintenance | running）绑定 AbortController，内部由三级嵌套 while 循环（kick → turn → step）推进对话，唤醒后经 kick() → turn() 写入 turn/start。',
    keyPoints: [
      'maintenance 排他锁与状态折叠：初始化与 /compact 经 runMaintenance() 切换至内部 maintenance 态，对外 agent.status 折叠为 idle，防止误触发监听 running → idle 的订阅者；whenIdle() 通过 do/while 追尾 activityDone Promise 直到彻底空闲',
      '取消竞态保护（wakingAfterAbort）：在 inbox.splice() 之前捕获 abort 状态，当前活动已 abort 时到达的新唤醒输入强制改路由至 next-turn 并置位 wakeRequested = true，旧活动在 finally 退回 idle 瞬间重新拉起',
      '事件溯源 Inbox 投影：入队、替换、删除与认领均向 Session Log 追加 agent/inbox/spliced 事件，由 inboxProjection 纯函数折叠出 next-turn 与 next-step 队列，崩溃重启可完整还原',
    ],
    codeSnippet: "type Phase = { kind: 'idle' } | { kind: 'maintenance'; abort; wakeRequested } | { kind: 'running'; abort; turn; step; wakeRequested }",
  },
  {
    id: 'prestep',
    order: 4,
    label: '04 · preStep 快照与拦截',
    title: '每步调用模型前锁定模型与工具快照，经 agent/pre-step 中间件放行或拒绝',
    file: 'packages/core/agent-loop/src/agent.ts:286-346',
    summary:
      '在写入正式对话事件与发起模型请求前，先认领本步输入、锁定模型选择与工具集合快照、装配系统提示词，并执行 agent/pre-step Waterfall 中间件链。',
    keyPoints: [
      '分队列认领（inbox.claim）：每个 Turn 首步清空 next-step 并仅取 1 条 next-turn（暂存 claim.pending 防止未开步异常导致丢失）；同 Turn 后续步仅消费 next-step，不提前消耗下一轮任务',
      '配置与工具防漂移：锁定当前 ModelSelection 并通过 ToolStep.capture() 固定本步可用工具集合，避免运行期插件变更导致发给模型与实际执行的工具列表不一致',
      'agent/pre-step（Waterfall）与短路闭合：中间件可执行事前压缩、改写或返回 reject 直接跳过模型调用（因 turn/start 已落盘，返回后经 finally 写入 turn/end 闭合本轮，且被 reject 的输入不退回队头防死循环）；默认处理仅在环境变更时追加 RuntimeContext',
    ],
    codeSnippet: 'inbox.claim() → ToolStep.capture() → systemPrompt.assemble() → waterfall("agent/pre-step")',
  },
  {
    id: 'surface-request',
    order: 5,
    label: '05 · 日志写入与 Surface 派生',
    title: '严格遵循「模型可见 ⟺ 已落盘」，从 Append-only 日志派生并冻结请求',
    file: 'packages/core/agent-loop/src/agent.ts:431-461, 595-726',
    summary:
      '写入 step/start 并注册 ToolCallRecovery 监听后，先准备模型适配器再落盘输入事件，最后通过 session.deriveMessages() 从 Session Log 的 Surface 投影视图生成只读请求。',
    keyPoints: [
      '先准备适配器再落盘（prepareRequest）：在写入 system/message 与 user/message 前先调用 llm.prepareCall()，若在此阶段取消则不会写入脏事件；普通 user/message 仅在 firstAttempt 写入一次，重试不重复落盘（仅重试期动态环境变化时补写 runtime-context）',
      'Append-only 日志与 Surface 投影视图：底层 .jsonl.zstd 历史记录永不删改，压缩仅追加带 replace(start..end) 标记的事件；模型通过 surface.nodes 读取压缩后视图，前端展示层仍完整保留原始历史',
      '增量冻结与工具变更通告：工具列表增删时自动写入 developer/message 通知模型；通过 WeakSet 记录已冻结消息，仅对新增消息执行 deepFreeze，防止中间件篡改且不阻碍垃圾回收',
    ],
    codeSnippet: 'prepareRequest() → append(system/user) → session.deriveMessages() → deepFreeze',
  },
  {
    id: 'stream-commit',
    order: 6,
    label: '06 · 流式调用与 seq 提交',
    title: '实时流推送与原始流累积并行处理，先提交持久化 seq 再结束；异常交中间件重试',
    file: 'packages/core/agent-loop/src/agent.ts:462-569, assistant-stream.ts:19-141',
    summary:
      'AssistantStreamAttempt 负责单次 llm.stream() 尝试：同步推送瞬态流帧、组装消息块并累积带时间戳原始流，结束时按强顺序先写入 Session Log 获取 seq 再发送 committed；错误则交由 agent/request-error 中间件决定是否原地重试。',
    keyPoints: [
      '强顺序提交（live.settle）：先同步写入 assistant/message 获取永久 seq，再发送 end(committed, seq) 通知客户端，消除前端展示与持久化状态不一致',
      '流式中断协议保护：流式生成中途取消时，interruptedBlocks() 丢弃所有未派发的 tool-call，仅保留非空 text/reasoning 并标记 interrupted: true；若筛选后为空则仅记录 assistant/attempt',
      '插件化原地重试（↺ 插件重试）：遇到 429 限流或上下文超限时写入 assistant/attempt，派发 agent/request-error（Waterfall）；任意中间件返回 retry 即回到 05 重建请求，不重复写入 user/message',
    ],
    codeSnippet: 'live.settle("assistant/message", () => session.append(...).seq) // error → waterfall("agent/request-error")',
  },
  {
    id: 'turn-stopping',
    order: 7,
    label: '07 · turn-stopping 检查（无工具分支）',
    title: '无工具调用或触及 max-tokens 时触发结束前钩子，由队列数据决定是否续跑',
    file: 'packages/core/agent-loop/src/agent.ts:355-384',
    summary:
      '当本步无 tool-call（completed）、触及输出上限（max-tokens，粘性保持）或工具返回 concluded 时进入结束前检查，由 agent/turn-stopping 钩子确认是否结束当前 Turn。',
    keyPoints: [
      '两段式检查条件：当 turnEnds 已确立且 inbox.nextStep 为空时，串行派发 agent/turn-stopping（Serial）通知钩子插件；若流式期间已有 steer / inject 写入 next-step，则跳过该钩子直接进入下一 Step',
      'Data decides 设计：需要续跑的插件不通过返回值互相覆盖，而是直接调用 agent.steer() 向 next-step 写入新指令；主循环只需重新检查 inbox.nextStep 是否仍为空',
      '续跑或退出：若 next-step 非空，设 target = "next-step" 沿「↺ 钩子续跑」回到 04 执行下一 Step；仍为空则 break 退出 Turn / Step 循环',
    ],
    codeSnippet: 'await dispatch.serial("agent/turn-stopping"); if (turnEnds && inbox.nextStep.length === 0) break',
  },
  {
    id: 'tools-recovery',
    order: 8,
    label: '08 · 工具执行与异常补齐（有工具分支）',
    title: '确认消息落盘后再并发执行工具，异常时自动补写缺失 tool/result',
    file: 'packages/core/agent-loop/src/agent.ts:361-376, 568-586',
    summary:
      '在 assistant/message 已落盘拿到确定 seq 后，将 tool-call 列表与 04 步锁定的 toolStep 交给 ctx.tools.execute() 按并发屏障执行，并在异常或取消时通过 ToolCallRecovery 补齐缺失结果。',
    keyPoints: [
      '确定性日志边界：先落盘再执行工具虽不做流式提前调度，但换来了严格确定的日志顺序与无 API Key 快照确定性回放能力',
      '附加结果保留：工具返回的 additionalContexts 写入 next-step 队列；即使批次部分失败抛出 ToolBatchExecutionError，也会提取已完成的 error.partial.additionalContexts 写入 next-step',
      'ToolCallRecovery 异常补齐与流向：因包含 tool-call 的 assistant/message 已写入不可变日志，执行中断或报错时 catch 块自动为未闭合的 tool-call 补写失败 tool/result 保持协议完整；finally 必写 step/end，普通工具沿「↺ 下一 Step」回 04，若工具返回 concluded 则进入 07 检查',
    ],
    codeSnippet: 'ctx.tools.execute({ calls, toolStep }) → catch: ToolCallRecovery.results() → finally: append("step/end")',
  },
  {
    id: 'turn-end',
    order: 9,
    label: '09 · 写入 turn/end 与退出判定',
    title: '闭合当前 Turn，检查积压队列决定进入下一轮或退回 idle',
    file: 'packages/core/agent-loop/src/agent.ts:271-284, 385-421',
    summary:
      '无论正常结束、被拒绝、异常还是取消，turn() 均处理悬空输入并写入 turn/end；随后外层 kick() 根据 inbox.hasPending 决定沿「↺ 下一轮 Turn」继续运行或退回 idle。',
    keyPoints: [
      '悬空输入回退与必写 turn/end：若在 step/start 前抛出异常或带 keepInbox 取消，先调 inbox.returnClaims() 将未开步的输入按原序退回 next-turn 队头；finally 必然向 Session Log 写入 turn/end',
      '外层 kick() 调度与状态收敛：若 inbox.hasPending 为真，创建新的 AbortController、清零 step 并沿「↺ 下一轮 Turn」开启下一轮；否则退回 idle（若锁存了 wakeRequested 则立即重新调用 wakeDriver）',
      '解耦的持久化与缓存层：ReactLoopAgent 本身不直接耦合缓存实现；独立持久化与投影层（session-projection-cache、Zstd 存储、v0→v4 格式迁移）异步监听会话事件维护只读投影',
    ],
    codeSnippet: 'finally { session.append("turn/end", { turn, reason }) } // kick(): while (await turn()) {}',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW = {
  badge: '架构总览',
  file: 'agent/ + agent-loop/src/',
  paradigmTags: ['Cordis 插件框架', '三态机 + 三级循环', 'Append-only 事件日志'],
  title: 'Cordis 插件三层架构 + 事件溯源状态机',
  summary:
    'DeepSeek Harness 基于 Cordis 插件框架将执行体系拆分为 AgentRegistry、AgentLoop 与 727 行 ReactLoopAgent 三层模块：ReactLoopAgent 内部以三态机（idle / maintenance / running）和三级嵌套循环（kick → turn → step）推进对话，所有状态从单调 seq 的 Append-only 事件日志投影派生，扩展能力全部通过三域事件中间件挂载。',
  pillars: [
    {
      name: '三层模块拆分与三态机并发控制',
      desc: '拆分为 AgentRegistry（注册与访问入口）、AgentLoop（生命周期服务，通过 setFactory() 注册且可整块替换）与 727 行 ReactLoopAgent（单会话执行引擎）。引擎内部以 idle / maintenance / running 三态机配合双队列 Inbox（followup / steer / inject）与 wakeRequested 锁存，解决维护压缩或取消收尾期间的并发冲突与丢消息问题。',
    },
    {
      name: 'Append-only 事件日志与 Surface 双视图',
      desc: '对应左图右侧的 Session Log 持久化层：所有会话变更统一经 session.append() 追加到 .jsonl.zstd 并分配单调 seq，历史记录永不删改，连 Inbox 队列也通过日志投影还原；压缩时仅追加带 surfaceOp: replace 的摘要事件，模型通过 session.deriveMessages() 读取压缩视图，前端展示层仍完整保留历史原文。',
    },
    {
      name: '三域事件机制：把压缩、重试与审批移出主循环',
      desc: 'ReactLoopAgent 自身不硬编码压缩、重试和权限逻辑，而是将事件划分为 Session（落盘事实）、Agent（循环钩子与实时流）、Capability（工具/模型能力）三域。主循环只在关键节点抛出事件：调模型前抛 agent/pre-step（压缩与拦截插件介入）、报错时抛 agent/request-error（重试插件介入）、结束前抛 agent/turn-stopping（插件可往队列写入新指令触发续跑），从而将主循环精简到 727 行。',
    },
  ],
};

export function DeepSeekVerticalLoop() {
  // null = full architecture overview (never stale even if stage count changes)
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
    <div className="grid w-full grid-cols-1 gap-5 lg:h-[720px] lg:grid-cols-12">
      {/* LEFT: Distinctive DeepSeek Architecture — Three-Layer Top + Left Execution Engine + Right Append-only Log */}
      <div className="surface-outer relative flex min-h-0 flex-col p-5 md:p-6 lg:col-span-7 lg:h-full">
        {/* Top Bar */}
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: brandSoft, color: brand }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {isPlaying
                ? `演进中 ${playStep ?? MAX_STEP}/${MAX_STEP}`
                : isFullOverview
                  ? '完整架构'
                  : `定格 ${playStep ?? MAX_STEP}/${MAX_STEP}`}
            </span>
          </div>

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
              aria-label="重置到初始状态"
              title="重置到初始状态"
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

        {/* Source-Aligned DeepSeek SVG: AgentRegistry + AgentLoop + ReactLoopAgent + Append-only Session Log */}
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

      {/* RIGHT: Default Architecture Overview OR Selected Node Details */}
      <div className="flex min-w-0 min-h-0 flex-col lg:col-span-5 lg:h-full">
        {activeStage === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col p-6"
          >
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {OVERVIEW.badge}
              </span>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold tracking-tight">{OVERVIEW.title}</h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {OVERVIEW.paradigmTags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={OVERVIEW.summary} />
              </p>

              <div className="mt-5 space-y-2.5">
                {OVERVIEW.pillars.map((item, i) => (
                  <div
                    key={item.name}
                    className="rounded-xl p-3.5"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="font-mono-num" style={{ color: brand }}>
                        0{i + 1}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={item.desc} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="mt-4 flex shrink-0 items-center justify-between pt-2 text-xs"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <span>点击左侧任意节点查看细节，或点击「播放」</span>
              <span className="font-mono-num text-[11px]">{OVERVIEW.file}</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col p-6"
          >
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {activeStage.label}
              </span>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold tracking-tight">{activeStage.title}</h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={activeStage.summary} />
              </p>

              <div className="mt-5 space-y-2.5">
                {activeStage.keyPoints.map((pt, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl p-3.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span className="font-mono-num shrink-0 font-bold" style={{ color: brand }}>
                      0{i + 1}
                    </span>
                    <span>
                      <GlossaryText text={pt} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 min-w-0">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span
                    className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    核心源码
                  </span>
                  <span
                    className="font-mono-num min-w-0 break-all text-[11px]"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {activeStage.file}
                  </span>
                </div>
                <code
                  className="font-mono-num block max-w-full overflow-x-auto whitespace-pre-wrap break-words px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    borderRadius: 'var(--radius-strip)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {activeStage.codeSnippet}
                </code>
              </div>
            </div>

            <div className="mt-4 shrink-0 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意节点或按 ← → 浏览
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-num px-1.5 text-xs"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {activeStage.order} / {MAX_STEP}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepDelta(-1)}
                    disabled={playStep === null ? activeStage.order <= 1 : playStep <= 1}
                    aria-label="上一步"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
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
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
