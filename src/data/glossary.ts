export type GlossaryCategory = 'claude-code' | 'deepseek-harness' | 'general';

export interface GlossaryTerm {
  id: string;
  term: string;
  /** Exact substrings matched in prose (longest match wins). */
  aliases: string[];
  category: GlossaryCategory;
  oneLiner: string;
  mechanism: string;
  inProject: string;
  sourceRef?: string;
  interviewTip?: string;
  related?: string[];
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'cordis',
    term: 'Cordis',
    aliases: ['Cordis'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 底层使用的 TypeScript 插件框架，支撑「一切皆插件」的运行时装配。',
    mechanism:
      'Cordis 提供三项核心能力：① 显式依赖注入（类通过 static inject 声明依赖服务，启动时由框架自动注入）；② 作用域服务（Service）与 Fiber 生命周期管理；③ 可逆副作用（ctx.effect / ctx.on），插件卸载、重载或初始化失败时自动按逆序回滚它注册过的所有服务、工具和事件监听器。',
    inProject:
      'DeepSeek Harness 中没有硬编码的特权内核：模型适配器、工具注册表、持久化存储乃至 AgentLoop 主循环本身，全都是普通 Cordis 插件，可在配置层通过 Profile / Bundle / cordis.patch.yml 声明式拼装或整块替换。',
    sourceRef: 'vendor/cordis/README.md · packages/core/agent-loop/src/index.ts:284-332',
    interviewTip:
      '面试时可以对比：Claude Code 用 Bun 编译期 feature() 宏做静态裁剪；DeepSeek 用 Cordis 运行时微内核做动态装配和热替换。',
    related: ['event-sourcing', 'agent-handle', 'waterfall'],
  },
  {
    id: 'event-sourcing',
    term: '事件溯源（Event Sourcing）',
    aliases: ['事件溯源', 'Event Sourcing'],
    category: 'deepseek-harness',
    oneLiner: '不直接修改当前状态，而是把所有变更按顺序只追加记成事件流，需要状态时再从头折叠算出来。',
    mechanism:
      '类比银行流水账：传统做法只覆盖存一个最终余额（UPDATE balance = 400）；事件溯源只往日志末尾追加 [+1000, -500, -100]，旧行永不改写。读路径通过纯函数投影（Projection）把事件流折叠成各种视图，并辅以检查点缓存避免每次从第 0 条重算。',
    inProject:
      'DeepSeek Harness 的整个 Session 就是一套事件溯源系统：不只是聊天消息，连待处理队列（Inbox 的 agent/inbox/spliced）和模型选择（modelSelection）都通过日志投影还原，实现崩溃无损、多端一致与确定性回放。',
    sourceRef: 'packages/core/session/src/session.ts · packages/core/agent-loop/src/inbox.ts',
    interviewTip:
      '一句话定性两家差异：Claude Code 是内存状态驱动（State-driven），DeepSeek Harness 是事件溯源驱动（Event-Sourced）。',
    related: ['append-only', 'surface', 'cordis'],
  },
  {
    id: 'append-only',
    term: 'Append-only（只追加日志）',
    aliases: ['Append-only'],
    category: 'deepseek-harness',
    oneLiner: '只能往文件末尾追加新记录，绝不回头修改或删除历史行的写入模式。',
    mechanism:
      '每条记录写入时分配严格单调递增的序号 seq（0, 1, 2...）。因为不涉及原地覆盖，顺序写盘性能极高、崩溃恢复简单（截断尾部残缺帧即可），且天然保留完整审计轨迹。',
    inProject:
      'DeepSeek Harness 将所有会话事件同步追加到内存日志、异步刷入 .jsonl.zstd 文件；哪怕执行 /compact 压缩或工具报错，已经落盘的 assistant/message 也绝不修改，只能通过追加新事件来推进或补齐状态。',
    sourceRef: 'packages/core/session/src/session.ts:134-173',
    interviewTip:
      '正因为 Append-only 日志写进去就不能改，所以工具中途失败时才需要 ToolCallRecovery 追加兜底 tool/result，而不是回头删掉 assistant/message 里的 tool-call。',
    related: ['event-sourcing', 'surface', 'tool-call-recovery'],
  },
  {
    id: 'surface',
    term: 'Surface（表层投影视图）',
    aliases: ['Surface'],
    category: 'deepseek-harness',
    oneLiner: '在永不修改的底层日志之上维护的一组活跃序号数组，用来同时实现「模型看压缩版、人看完整原文」。',
    mechanism:
      'SurfaceManager 维护轻量数组 surface.nodes: SessionSeq[]。正常聊天时追加 seq；触发 /compact 压缩 seq 2..5 时，旧行不动，只在日志末尾追加 seq 7 并带 surfaceOp: { op: "replace", startSeq: 2, endSeq: 5 }，nodes 随即变为 [0, 7, 6]。',
    inProject:
      '发给模型前调用 session.deriveMessages()，按 surface.nodes 只读到压缩后的 [0, 7, 6] 节省 Token；前端界面则按 isAppendSurfaceEvent() 读取原始追加事件，历史原文一字不丢。',
    sourceRef: 'packages/core/session-store/src/surface.ts · packages/core/session/src/surface.ts',
    interviewTip:
      '这是面试高频加分点：既解决了上下文超限，又避免了传统截断覆盖导致的“压缩后用户翻不到历史记录”痛点。',
    related: ['append-only', 'event-sourcing', 'deep-freeze'],
  },
  {
    id: 'async-generator',
    term: 'async function*（异步生成器）',
    aliases: ['async function*'],
    category: 'claude-code',
    oneLiner: 'JavaScript / TypeScript 原生语法，让一个异步函数可以边执行边多次产出数据，而不是等全部跑完才 return 一次。',
    mechanism:
      '普通 async function 只能 return 一个 Promise；async function* 返回一个 AsyncGenerator 对象。内部每次执行到 yield expr 就把值交给外部并原地挂起，直到外部 for await 循环请求下一条时才继续往下执行。',
    inProject:
      'Claude Code 用两层 async function* 嵌套实现整个主循环：外层 QueryEngine.submitMessage() 通过 for await 消费内层 query() 产出的流式事件、工具结果与状态信号，天然具备按需流转能力。',
    sourceRef: 'src/QueryEngine.ts:217 · src/query.ts:276',
    interviewTip:
      '可以顺势说明为什么 Claude Code 选它而 DeepSeek 没选：Claude Code 只有一个消费方（外层 QueryEngine），用异步生成器最简洁；DeepSeek 要同时广播给 Web/桌面/SDK 和多路插件，更适合事件派发器。',
    related: ['yield', 'continue-sites', 'withholding'],
  },
  {
    id: 'yield',
    term: 'yield（按需产出与暂停）',
    aliases: ['yield'],
    category: 'claude-code',
    oneLiner: '生成器函数里的“交出一条结果并原地暂停”关键字，等调用方来取下一条时再恢复执行。',
    mechanism:
      '与事件总线“生产者拼命往外推”不同，yield 是按需拉取：调用方没进入下一次 for await 迭代前，生成器内部代码自动停在 yield 这一行，不会继续往下跑或堆积事件；若调用方提前 return / break，生成器也会收到终止信号并执行 finally 清理资源。',
    inProject:
      '在 Claude Code 中，内层 query() 通过 yield 实时向上吐出 stream_event、assistant 消息与 tool_result；外层 QueryEngine 一旦在 for await 中发现超出 maxBudgetUsd，直接 return 即可立刻终止内层推理循环。',
    sourceRef: 'src/query.ts:1077 · src/QueryEngine.ts:688-1055',
    related: ['async-generator', 'continue-sites'],
  },
  {
    id: 'streaming-tool-executor',
    term: 'StreamingToolExecutor',
    aliases: ['StreamingToolExecutor'],
    category: 'claude-code',
    oneLiner: 'Claude Code 的流式并发工具调度器：不等模型整段回复说完，解析完单个工具块就提前开跑。',
    mechanism:
      '维护一个带并发控制的工具队列（queued → executing → completed → yielded）。模型流式生成期间，每闭合一个完整 tool_use JSON 块就调用 addTool() 入队：标记 isConcurrencySafe 的只读工具（如 read_file、grep）立即并发执行；写文件与 Bash 工具串行独占排队。',
    inProject:
      '利用大模型 5~30 秒的流式输出窗口，把 ~1 秒的只读工具耗时完全隐藏在生成期间；若某条 Bash 命令失败，通过 siblingAbortController 级联取消同批兄弟命令。',
    sourceRef: 'src/services/tools/StreamingToolExecutor.ts · src/query.ts:1095-1120',
    interviewTip:
      '对比 DeepSeek 的取舍：Claude Code 用流式提前执行换极致低延迟；DeepSeek 坚持先落盘拿 seq 再跑工具，换 100% 确定日志边界与无密钥回放。',
    related: ['withholding', 'tool-call-recovery'],
  },
  {
    id: 'withholding',
    term: '错误扣留（Withholding）',
    aliases: ['Withholding', '错误扣留'],
    category: 'claude-code',
    oneLiner: '遇到可恢复的 API 错误时不立刻抛给客户端，而是先在循环内部拦下来尝试自愈。',
    mechanism:
      '在流式接收响应阶段，遇到 prompt_too_long（413）或 max_output_tokens 等可恢复错误时，query() 先将错误押入 assistantMessages 而不向外部 yield。等流式结束后，在无工具分支依次尝试压缩排水、升级 64K 或续写重试；全部恢复失败才真正把错误暴露给调用方。',
    inProject:
      '防止 SDK 消费者或桌面客户端一收到 error 事件就提前中断当前会话监听，让用户在无感知的情况下静默完成超长上下文恢复或输出截断续写。',
    sourceRef: 'src/query.ts:1041-1078, 1349-1555',
    related: ['continue-sites', 'tombstone', 'async-generator'],
  },
  {
    id: 'continue-sites',
    term: 'Continue Sites（继续点）',
    aliases: ['Continue Sites', '继续点'],
    category: 'claude-code',
    oneLiner: 'Claude Code 的 while (true) 主循环里触发 state 整体替换并回到顶部进入下一轮的 7 个位置。',
    mechanism:
      'query() 把循环常量（params）与跨轮可变状态（state）严格分离。7 处继续点按 6 + 1 分布：无工具分支占 6 处（413 collapse 排水、413 反应式压缩、升级 64K、续写提示最多 3 次、Stop Hook 阻断、Token 预算续写）；有工具分支占 1 处（next_turn）。',
    inProject:
      '每处继续点都通过 state = { ..., transition: { reason } } 整体赋值替换状态再回到循环顶部，让复杂的恢复与多轮推理保持线性可读、易于追踪。',
    sourceRef: 'src/query.ts:1396-2055',
    related: ['withholding', 'async-generator'],
  },
  {
    id: 'tombstone',
    term: 'tombstone（墓碑消息）',
    aliases: ['tombstone'],
    category: 'claude-code',
    oneLiner: '用于作废此前已经流式吐出、但因中途报错降级需要丢弃的残缺消息的控制信号。',
    mechanism:
      '当流式调用主模型吐出一半内容后触发 fallbackModel 降级重试时，之前的半截消息（尤其是带签名的 thinking block）已经发给了外层，如果直接保留会导致接口报“thinking blocks cannot be modified”错误。发送 tombstone 信号通知消费方移除这些孤儿残缺消息，同时调用 streamingToolExecutor.discard() 丢弃旧执行器重建。',
    inProject:
      '确保模型降级重试前后消息历史与工具执行器彻底干净，不留半截脏状态。',
    sourceRef: 'src/query.ts:955-982 · src/QueryEngine.ts',
    related: ['withholding', 'streaming-tool-executor'],
  },
  {
    id: 'maintenance',
    term: 'maintenance（维护排他态）',
    aliases: ['maintenance'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek 三态机内部的排他锁状态：两轮对话空档做 /compact 或初始化时锁住会话，但对外故意显示为 idle。',
    mechanism:
      'ReactLoopAgent 内部 Phase 有 idle / maintenance / running 三态。执行 /compact（耗时约 5 秒）等维护任务时通过 runMaintenance() 独占 maintenance 态并绑定独立 AbortController，拦截新 Turn 提前启动；而对外 getter agent.status 故意把 maintenance 折叠为 idle。',
    inProject:
      '两全其美：内部防止维护任务与新对话并发踩踏，外部防止监听 running → idle 判断“一轮对话结束”的插件（如目标驱动、子代理结算）误触发；维护进度改由专属 compaction/* 事件通知前端。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:52-60, 154-156, 201-222',
    interviewTip:
      '这是 DeepSeek 架构里非常经典的面试题：为什么内部三态、对外两态？答案就是“防并发踩踏”和“防结束事件误触发”的职责分离。',
    related: ['wake-requested', 'event-sourcing'],
  },
  {
    id: 'wake-requested',
    term: 'wakeRequested（唤醒锁存）',
    aliases: ['wakeRequested'],
    category: 'deepseek-harness',
    oneLiner: '挂在 maintenance 或 running 状态上的布尔标记，用来记住“我在忙或正在取消收尾时来了新消息，一结束立刻拉起”。',
    mechanism:
      '当会话处于 maintenance 态，或者旧 Turn 刚被 cancel() 还在花几十毫秒做 abort 收尾时，用户立刻发来一条新消息：此时不能立刻启动第二个循环，也不能丢弃消息。系统先把消息写入 Inbox（若旧活动已 abort 则强制改路由到 next-turn）并置位 wakeRequested = true；旧活动在 finally 退回 idle 瞬间检查该标记，为真立刻调用 wakeDriver() 启动新 Turn。',
    inProject:
      '彻底堵死了“压缩期间发消息撞车”和“点停止后 0.2 秒内发新指令 AI 装死不响应”两个经典异步并发竞态窗口。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:168-175, 216-219, 232-243, 278-282',
    related: ['maintenance', 'event-sourcing'],
  },
  {
    id: 'waterfall',
    term: 'Waterfall（洋葱责任链中间件）',
    aliases: ['Waterfall', 'waterfall'],
    category: 'deepseek-harness',
    oneLiner: '类似 Koa / Express 的嵌套中间件调度模式：插件调 next() 放行向下，不调 next() 直接 return 即可拦截或接管。',
    mechanism:
      '与只管发通知的 emit、顺序跑完所有人的 serial 不同，waterfall 允许链上任意中间件改写输入参数、拦截短路或消化错误后返回决策对象。',
    inProject:
      'DeepSeek 在 agent/pre-step（事前压缩、改写或 reject 拦截）和 agent/request-error（429 退避重试或应急压缩后返回 retry）上均采用 waterfall，从而把压缩和重试彻底移出 727 行主循环。',
    sourceRef: 'packages/core/agent/src/dispatch.ts · packages/core/agent-loop/src/agent.ts:298, 530',
    related: ['cordis', 'data-decides'],
  },
  {
    id: 'data-decides',
    term: 'Data decides（数据驱动控制流）',
    aliases: ['Data decides'],
    category: 'deepseek-harness',
    oneLiner: '多插件协商是否续跑时，不靠返回 true/false 互相覆盖，而是直接往队列里写数据，由队列是否为空做最终裁决。',
    mechanism:
      '如果多个插件同时挂在 agent/turn-stopping 钩子上，靠布尔返回值很容易出现“插件 A 返回不能停、插件 B 返回可以停”的顺序覆盖冲突。采用 Data decides 后，反对结束的插件直接调用 agent.steer(...) 往 next-step 队列写入一条新指令；主循环只需重查 inbox.nextStep.length === 0。',
    inProject:
      '让长任务目标验收、单测门禁、用户中途纠偏和工具附加提示统一收口到同一条判定条件（if (turnEnds && inbox.nextStep.length === 0) break），主循环无需关心是谁要求续跑。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:378-384',
    related: ['waterfall', 'event-sourcing'],
  },
  {
    id: 'tool-call-recovery',
    term: 'ToolCallRecovery（孤儿工具结果补齐）',
    aliases: ['ToolCallRecovery'],
    category: 'deepseek-harness',
    oneLiner: '工具执行中途报错或被取消时，自动为缺失配对的 tool-call 补写失败 tool/result，防止下一轮 API 报 400。',
    mechanism:
      '主流大模型 API 严格要求：消息历史里每出现一条 tool-call，后面必须紧跟对应 id 的 tool/result。由于 DeepSeek 在执行工具前已经把包含 tool-call 的 assistant/message 写入了不可改写的 Append-only 日志，因此 step/start 时会挂载 ToolCallRecovery 实时追踪未配对的调用，一旦工具批次抛错或取消，catch 块立即自动补写失败结果。',
    inProject:
      '与流式阶段的 interruptedBlocks() 形成互补：流式未落盘前取消直接删掉未派发 tool-call；落盘后执行期取消则靠 ToolCallRecovery 补齐 tool/result。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:350-376',
    related: ['append-only', 'streaming-tool-executor'],
  },
  {
    id: 'agent-handle',
    term: 'AgentHandle（对象能力隔离）',
    aliases: ['AgentHandle'],
    category: 'deepseek-harness',
    oneLiner: '将「使用会话的权限」和「销毁会话的权限」在 API 返回值层面物理拆开的权限隔离设计。',
    mechanism:
      'ctx.agents.create() / resume() 返回句柄对象 { agent, dispose }，只有创建方拿到 dispose()；而系统里其他 400+ 插件通过 ctx.agents.get(id) 只能拿到裸的 Agent 接口（可查状态、发消息、取消当前轮次，但接口上根本没有 dispose 方法）。',
    inProject:
      '遵循 Object-Capability（对象能力）模型：在几百个插件共存的微内核里，从类型和 API 层面杜绝第三方插件越权销毁他人创建的会话。',
    sourceRef: 'packages/core/agent/src/index.ts:194-197',
    related: ['cordis', 'async-local-storage'],
  },
  {
    id: 'async-local-storage',
    term: 'AsyncLocalStorage',
    aliases: ['AsyncLocalStorage'],
    category: 'general',
    oneLiner: 'Node.js 内置的异步上下文存储机制（类似线程局部存储 ThreadLocal），可在整个异步 Promise 调用链中隐式透传上下文。',
    mechanism:
      '调用 storage.run(value, fn) 后，fn 内部触发的所有嵌套 await、Promise、定时器回调里，随时调用 storage.getStore() 都能取回同一个 value，且并发执行的多条异步链路彼此严格隔离、不会串台。',
    inProject:
      'DeepSeek 的 AgentRegistry 通过 AsyncLocalStorage 实现 withInitiator(agent, () => kick())：深层工具执行、权限审批与子代理无需层层传参、也无需 import agent-loop，就能随时查出当前调用是哪个 Agent 发起的。',
    sourceRef: 'packages/core/agent/src/index.ts:297, 391',
    related: ['agent-handle', 'cordis'],
  },
  {
    id: 'deep-freeze',
    term: 'WeakSet 增量 deepFreeze',
    aliases: ['deepFreeze'],
    category: 'deepseek-harness',
    oneLiner: '把发给模型和中间件的消息对象递归冻结为只读，同时用 WeakSet 跳过已冻结的老消息以兼顾性能与 GC。',
    mechanism:
      'Object.freeze 只能浅冻结第一层，deepFreeze 会递归锁死嵌套对象防止下游插件意外修改共享引用。长会话消息越来越多时，每轮全量递归很耗时；用 WeakSet<Message> 记录已冻结过的对象引用即可 O(1) 跳过老消息，且弱引用在消息被压缩替换后不会阻碍垃圾回收。',
    inProject:
      'DeepSeek 在 buildRequest() 调完 session.deriveMessages() 后执行增量 deepFreeze，确保发往模型适配器和插件的请求包绝对不可篡改。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:133, 710-716',
    related: ['surface', 'event-sourcing'],
  },
];

export const GLOSSARY_BY_ID: Record<string, GlossaryTerm> = Object.fromEntries(
  GLOSSARY_TERMS.map((t) => [t.id, t]),
);

/** Build a lookup table from alias -> term id, and a compiled RegExp matching longest aliases first. */
const aliasToId = new Map<string, string>();
const allAliases: string[] = [];

for (const item of GLOSSARY_TERMS) {
  for (const alias of item.aliases) {
    if (!aliasToId.has(alias)) {
      aliasToId.set(alias, item.id);
      allAliases.push(alias);
    }
  }
}

allAliases.sort((a, b) => b.length - a.length);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const GLOSSARY_MATCH_REGEX = new RegExp(`(${allAliases.map(escapeRegExp).join('|')})`, 'g');

export function resolveGlossaryId(matchedText: string): string | undefined {
  return aliasToId.get(matchedText);
}
