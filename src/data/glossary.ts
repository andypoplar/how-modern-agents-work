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
    id: 'streaming-call',
    term: '流式调用（Streaming）',
    aliases: ['流式调用'],
    category: 'general',
    oneLiner: '不等大模型把整段回答全部生成完才一次性返回，而是边生成边一小块一小块实时推送回来。',
    mechanism:
      '大模型生成长回复或代码通常需要 5~30 秒。如果用普通请求等全部生成完再返回，用户只能盯着空白干等；开启流式调用（SSE / Chunk 流）后，模型每吐出几个字或一个完整工具调用参数块就会立刻推给客户端。',
    inProject:
      'Claude Code 趁模型流式输出的窗口，每解析完一个只读工具调用就提前并发执行，压低总耗时；DeepSeek Harness 则一边通过内存把流式文本实时推给前端显示，一边在本地组装完整消息，等流结束后再一次性写入会话日志。',
    related: ['streaming-tool-executor', 'async-generator', 'append-only'],
  },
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
      '可以顺势说明为什么 Claude Code 选它而 DeepSeek 没选：Claude Code 只有一个调用方（外层 QueryEngine），用异步生成器最简洁；DeepSeek 要同时广播给 Web/桌面/SDK 和多路插件，更适合事件派发器。',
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
      '当流式调用主模型吐出一半内容后触发 fallbackModel 降级重试时，之前的半截消息（尤其是带签名的 thinking block）已经发给了外层，如果直接保留会导致接口报“thinking blocks cannot be modified”错误。发送 tombstone 信号通知接收端移除这些残缺消息，同时调用 streamingToolExecutor.discard() 丢弃旧执行器重建。',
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
      '两全其美：内部防止维护任务与新对话并发踩踏，外部防止监听 running → idle 判断“一轮对话结束”的插件（如目标驱动、子 Agent 结算）误触发；维护进度改由专属 compaction/* 事件通知前端。',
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
      '让长任务目标验收、单测检查、用户中途纠偏和工具附加提示统一收口到同一条判断条件（if (turnEnds && inbox.nextStep.length === 0) break），主循环无需关心是谁要求续跑。',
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
    oneLiner: 'Node.js 内置的异步上下文存储机制（类似线程局部存储 ThreadLocal），可在整个异步 Promise 调用链中自动传递上下文。',
    mechanism:
      '调用 storage.run(value, fn) 后，fn 内部触发的所有嵌套 await、Promise、定时器回调里，随时调用 storage.getStore() 都能取回同一个 value，且并发执行的多条异步链路彼此严格隔离、不会串台。',
    inProject:
      'DeepSeek 的 AgentRegistry 通过 AsyncLocalStorage 实现 withInitiator(agent, () => kick())：深层工具执行、权限审批与子 Agent 无需层层传参、也无需 import agent-loop，就能随时查出当前调用是哪个 Agent 发起的。',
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
      'Object.freeze 只能浅冻结第一层，deepFreeze 会递归锁死嵌套对象防止后续插件意外修改共享引用。长会话消息越来越多时，每轮全量递归很耗时；用 WeakSet<Message> 记录已冻结过的对象引用即可 O(1) 跳过老消息，且弱引用在消息被压缩替换后不会阻碍垃圾回收。',
    inProject:
      'DeepSeek 在 buildRequest() 调完 session.deriveMessages() 后执行增量 deepFreeze，确保发往模型适配器和插件的请求包绝对不可篡改。',
    sourceRef: 'packages/core/agent-loop/src/agent.ts:133, 710-716',
    related: ['surface', 'event-sourcing'],
  },
  {
    id: 'kv-cache',
    term: 'KV Cache / Prompt Cache（键值缓存与前缀缓存）',
    aliases: ['Prompt Cache', 'KV Cache', '前缀缓存'],
    category: 'general',
    oneLiner: '将历史 Token 已算出的 Key 和 Value 向量缓存在显存中，单轮生成每步只需计算新 Token，多轮对话还能跨轮复用未变更前缀的 Prefill 结果。',
    mechanism:
      '单轮生成中，Prefill 阶段一次性并行编码全部输入 Token 并将各层 K、V 写入显存；随后 Decode 每生成 1 个新 Token，只需计算该新 Token 的 Q/K/V 并与历史缓存交互，避免重算全部前文。跨轮场景（Prompt Cache）下，服务端按严格顺序（tools → system → messages）逐字节比对请求前缀，只要前缀任意位置发生变动，其后的缓存即失效并被迫重新执行 Prefill。',
    inProject:
      '第 01 章讲清了 KV Cache 在 Prefill/Decode 阶段的作用；第 07 章（上下文工程）拆解了 Claude Code 静态/动态边界与 DeepSeek Harness 尾部增量补丁如何维护跨轮缓存命中率。',
    sourceRef: 'Claude Code: src/services/api/claude.ts · DeepSeek: packages/core/system-prompt/src/index.ts',
    interviewTip:
      '上下文工程的核心矛盾就是“既要控制窗口长度，又不能随意改动前缀破坏 KV Cache”。',
    related: ['prefill-decode', 'dynamic-boundary', 'microcompact', 'compaction-basic'],
  },
  {
    id: 'prefill-decode',
    term: 'Prefill 与 Decode（预填充与解码）',
    aliases: ['Prefill', 'Decode', '预填充'],
    category: 'general',
    oneLiner: '大模型推理的两个阶段：Prefill 并行编码全部输入 Token（计算受限），Decode 受自回归依赖限制逐 Token 串行生成（显存带宽受限）。',
    mechanism:
      'Prefill 阶段一次性并行处理整段输入 Token，矩阵乘法计算密度高（Compute-bound）并生成初始 KV Cache；Decode 阶段每步只计算 1 个新 Token，但仍须从显存读取完整模型权重与历史缓存，算术强度低（Memory-Bandwidth-bound），因此单个输出 Token 的硬件成本通常显著高于输入（API 定价常见为输入的 3～5 倍）。',
    inProject:
      '第 01 章 1.3 节拆解了 Prefill / Decode 与输入输出定价差异的底层原因；第 07 章围绕 Prefill 前缀缓存复用展开上下文成本控制。',
    related: ['kv-cache', 'decoder-only'],
  },
  {
    id: 'dynamic-boundary',
    term: 'SYSTEM_PROMPT_DYNAMIC_BOUNDARY',
    aliases: ['SYSTEM_PROMPT_DYNAMIC_BOUNDARY', 'splitSysPromptPrefix'],
    category: 'claude-code',
    oneLiner: 'Claude Code 在系统提示词中划定“全局静态前缀”与“会话动态尾部”的物理分隔标记。',
    mechanism:
      '系统提示词组装完毕后，splitSysPromptPrefix() 会在 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 处切分：边界之前的固定规则块打上全局可共享缓存断点，边界之后的目录/环境等动态块单独排在后面。配合 systemPromptSection（有缓存）与 DANGEROUS_uncachedSystemPromptSection（显式豁免缓存）防止动态内容污染静态前缀。',
    inProject:
      '静态前缀可在跨会话甚至同组织范围内共享 Prompt Cache；当前日期与 CLAUDE.md 则通过 prependUserContext 放到 messages[0] 而不是 system 中，进一步避免破坏系统前缀。',
    sourceRef: 'src/constants/prompts.ts:114 · src/utils/api.ts:317-370',
    related: ['kv-cache', 'microcompact'],
  },
  {
    id: 'microcompact',
    term: 'Microcompact（旧工具结果微压缩）',
    aliases: ['Microcompact', 'cache_edits'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 3 级压缩机制：不调用模型写摘要，而是根据前缀缓存是否过期，选择不同路径清理旧工具输出。',
    mechanism:
      '旧工具结果位于历史靠前位置，直接修改本地消息会导致其后 100K+ 前缀缓存失效。因此区分三条路径：冷缓存场景（空闲超过阈值、服务端缓存已过期）直接把早期工具结果替换为固定占位文本并仅保留最近 5 条；热缓存场景保持本地消息不变，改发 cache_edits 指令并在后续请求中于原位置持续重发，由服务端按引用就地剔除；API 原生 context_management 策略则在服务端执行清理，因工具清理会打断前缀，强制设 140K 最小清理门槛确保收益抵消缓存重写成本。',
    inProject:
      '冷路径与热路径互斥且冷路径优先；思考块默认全部保留以维持缓存，仅在闲置超 1 小时、缓存已过期时才切换为只保留最近一轮。',
    sourceRef: 'src/services/compact/microCompact.ts · src/services/compact/apiMicrocompact.ts',
    related: ['kv-cache', 'context-collapse', 'autocompact'],
  },
  {
    id: 'context-collapse',
    term: 'Context Collapse（上下文局部折叠）',
    aliases: ['Context Collapse'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 4 级压缩机制（仅内部版本）：不修改底层消息数组，将早期分段摘要存入独立存储并通过读时投影叠加生效。',
    mechanism:
      '把「生成摘要（消耗费用）」和「替换原文（损失细节）」解耦：后台算好的分段摘要先暂存在独立折叠存储中，模型继续看原文；上下文占用升至约 90% 时按需渐进提交，约 95% 进入阻塞补做，并在约 93% 处主动抑制常规 Autocompact，避免全量摘要提前触发并覆盖细粒度上下文。',
    inProject:
      '遇到 API 返回 PTL（Prompt Too Long，提示词超长）错误时，主循环会先拦截错误并优先将暂存区剩余折叠一次性全部提交后静默重试；公开发布版在编译期移除了该特性。',
    sourceRef: 'src/services/contextCollapse/index.ts · src/query.ts',
    related: ['microcompact', 'autocompact', 'reactive-compact'],
  },
  {
    id: 'autocompact',
    term: 'Autocompact（自动全量压缩）',
    aliases: ['Autocompact', 'AUTOCOMPACT_BUFFER_TOKENS'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 5 级主动压缩：在有效窗口预留 13,000 Token 缓冲触发全量摘要，并带连续失败 3 次熔断保护。',
    mechanism:
      '满足递归保护、未关闭自动压缩、非纯应急、非折叠活跃且估算用量（扣减 L2 释放量）达阈值时触发。先尝试 Session Memory Compact 复用本会话 summary.md 省去模型调用；不可用时派生禁止调用工具的子 Agent 按两阶段模板总结——先写 <analysis> 草稿再输出 9 段 <summary>，写入前剥离草稿只留结论。若摘要请求本身超限，按轮次从头部截断重试最多 3 次；连续失败 3 次即熔断跳过。',
    inProject:
      '压缩完成后由主压缩流程（compactConversation）重新注入最近读过的最多 5 个文件（每文件上限 5,000 Token）与已激活技能（总预算 25,000 Token），再由 runPostCompactCleanup() 统一重置微压缩、折叠与系统提示词分段缓存。',
    sourceRef: 'src/services/compact/autoCompact.ts · src/services/compact/compact.ts · postCompactCleanup.ts',
    related: ['session-memory-compact', 'reactive-compact', 'task-budget'],
  },
  {
    id: 'session-memory-compact',
    term: 'Session Memory Compact（会话笔记压缩）',
    aliases: ['Session Memory Compact'],
    category: 'claude-code',
    oneLiner: 'Autocompact 的免调用快速通道：直接复用当前会话后台持续维护的 summary.md 替代早期历史。',
    mechanism:
      '后台在上下文满 10,000 Token 后初始化本会话专属的 summary.md（路径含会话 ID，与跨会话长期记忆 MEMORY.md 独立），之后每增长 5,000 Token 且满 3 次工具调用更新一次。压缩时保留末尾 10,000～40,000 Token 且至少 5 条文本消息原文，并自动前移切分点以防拆散工具调用配对或同消息思考块。',
    inProject:
      '会话笔记开关启用且 summary.md 已填充时优先接管 Autocompact；若仍为空模板或未就绪，自动回退至 9 段模板全量摘要路径。',
    sourceRef: 'src/services/compact/sessionMemoryCompact.ts · src/services/SessionMemory/',
    related: ['autocompact', 'context-collapse'],
  },
  {
    id: 'reactive-compact',
    term: 'Reactive Compact（超限应急压缩）',
    aliases: ['Reactive Compact', 'reactiveCompactOnPromptTooLong'],
    category: 'claude-code',
    oneLiner: '五级主动压缩之外的应急恢复（仅内部版本）：当接口返回 PTL（Prompt Too Long，提示词超长）错误时触发压缩重试。',
    mechanism:
      '当单轮超大工具结果跨过主动阈值触发 PTL（Prompt Too Long）错误时，query() 先在流式阶段拦截该错误不暴露给用户；进入无工具恢复分支后，先走阶段 1 一次性提交 Context Collapse 暂存区剩余折叠，释放仍不够或未启用折叠时再走阶段 2 调用 Reactive Compact 强制全量压缩并回到循环顶部重试。',
    inProject:
      '用于处理估算偏差或单轮突发巨量结果绕过主动触发线的硬超限场景，公开发布版在编译期移除了该特性。',
    sourceRef: 'src/services/compact/reactiveCompact.ts · src/query.ts',
    related: ['autocompact', 'withholding', 'continue-sites'],
  },
  {
    id: 'task-budget',
    term: 'Task Budget（跨压缩任务预算结转）',
    aliases: ['Task Budget'],
    category: 'claude-code',
    oneLiner: '在多次压缩周期之间持续累计与传递剩余 Token 额度的任务预算机制。',
    mechanism:
      '单次压缩会重置当前消息窗口长度，但任务总预算不能随之清零。Claude Code 将跨压缩已消耗额度记录在查询状态中，并在每次重建上下文后把剩余预算继续向模型与外层循环同步。',
    inProject:
      '配合 QueryEngine 外层的 maxBudgetUsd 金额上限与 query() 的 Token 预算续写点，形成覆盖长程多轮任务的双层成本控制。',
    sourceRef: 'src/query.ts · src/QueryEngine.ts',
    related: ['autocompact', 'continue-sites'],
  },
  {
    id: 'spill-policy',
    term: 'spill-policy（工具输出入库前落盘溢写）',
    aliases: ['spill-policy'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 挂在 tools/post-execute 上的入口防线：超长工具输出在写入会话日志前就先落盘，只保留头尾预览。',
    mechanism:
      '先从 maxInlineTokens 中扣除提示说明本身占用的 Token，再通过二分查找 fitText 按头 50% + 尾 50% 截取内容（并保护 UTF-16 代理对不截断乱码），完整原文存入 spillStore 磁盘文件并附上路径提示供模型用 read(offset, limit) 或 grep 按需回查。read 工具本身豁免溢写，PTC 路径直接接收完整原始值。',
    inProject:
      '在超长日志进入 Session Log 之前就完成止血，既避免了单条工具结果瞬间撑爆上下文窗口，也完全不破坏既有历史前缀的 KV Cache。',
    sourceRef: 'packages/spill/spill-policy/src/index.ts:49-139 · retention.ts:27-94',
    related: ['tool-result-pruner', 'kv-cache', 'append-only'],
  },
  {
    id: 'tool-result-pruner',
    term: 'tool-result-pruner（零模型费工具结果裁剪）',
    aliases: ['tool-result-pruner', 'compaction-tool-result-pruner'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 在触发大模型摘要之前的零费用减压插件，按固定字符阈值对历史工具输出留头留尾。',
    mechanism:
      '仅在达到上下文压力水位或遇到 CONTEXT_WINDOW_EXCEEDED 时介入：遍历当前活跃的 session.surface.nodes，将超过 8,192 个 Unicode 码点的 tool/result 裁剪为 4,096 码点头部 + 省略标记 + 1,024 码点尾部，通过追加 compaction/prune 事件与 Surface replace(seq, seq) 生效，同时用 assertToolResultRewrite 校验非内容字段未被篡改。',
    inProject:
      '先用纯确定性本地算法释放大量冗余工具输出；若裁剪后已把水位拉回安全区间，则直接免除昂贵的摘要模型调用。',
    sourceRef: 'packages/compaction/compaction-tool-result-pruner/src/config.ts:10-13 · index.ts:136-181',
    related: ['spill-policy', 'compaction-basic', 'surface'],
  },
  {
    id: 'compaction-basic',
    term: 'compaction-basic（前缀缓存复用摘要引擎）',
    aliases: ['compaction-basic', 'BasicCompactionEngine'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 的默认摘要压缩插件：原样回放会话前缀复用热 KV Cache，并在持久化层做并发加锁与工具配对保护。',
    mechanism:
      '触发水位为 floor(min(W × 0.8, W - O - 65536))；默认保留最近 (W - O) × 16% 原文且强制保护 Node 0，并用 toolPairingBalancedBefore/After 确保切分边界不拆散 tool-call 与 tool/result。发起摘要前先写入 compaction/start 持久锁，随后把当前会话的系统提示、工具定义与历史前缀原样回放并在末尾追加摘要指令，让摘要请求本身直接命中服务端热 KV Cache。',
    inProject:
      '压缩结果通过 Surface replace 写回 Session Log，下一次请求时系统还会把历史末尾零散的 system/message 增量补丁重新折叠回新的基础系统提示中。',
    sourceRef: 'packages/compaction/compaction-basic/src/config.ts:20-75 · region.ts:118-360 · summarizer.ts:30-103',
    related: ['kv-cache', 'compaction-answered-route', 'surface'],
  },
  {
    id: 'compaction-answered-route',
    term: 'compactionAnsweredRoute（跨模型切换代写路由）',
    aliases: ['compactionAnsweredRoute'],
    category: 'deepseek-harness',
    oneLiner: '记录会话上一次成功应答所用的模型路由投影，用于“从大窗口模型切换到小窗口模型”时委托旧模型先做摘要。',
    mechanism:
      '当会话原本在 1M 窗口模型上积累了大量历史，随后用户切换到 64K 窗口小模型时，新模型本身已经装不下待压缩的历史上下文。compaction-basic 读取 compactionAnsweredRoute 投影，先用原本容纳得下这段历史的旧模型完成摘要，再无缝交由新模型继续对话。',
    inProject:
      '解决了多模型热切换场景下“新模型装不下旧历史导致连压缩本身都报错超限”的死锁问题。',
    sourceRef: 'packages/compaction/compaction-basic/src/answered-route.ts:18-27 · index.ts',
    related: ['compaction-basic', 'event-sourcing'],
  },
  {
    id: 'repeat-tool-reminder',
    term: 'repeat-tool-reminder（重复工具调用提醒）',
    aliases: ['repeat-tool-reminder'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 挂在 tools/post-execute 上的防死循环保护插件，检测连续重复调用并注入温和纠偏提示。',
    mechanism:
      '对工具名与按 key 深度排序后的参数做精确匹配，在连续重复达到第 3、5、8 次时通过 additionalContexts 注入软提醒而非硬中断。遇到 wait_agent、job_output、ask_user_question 时重置计数；忽略 todo_write、team_task_update、update_goal 等进度记录工具，防止它们夹在中间掩盖真实的死循环。',
    inProject:
      '与 tools/execute 上的 timeout-policy（协作式 AbortSignal 超时返回 TOOL_TIMEOUT）协同，阻止模型在无效工具调用上空耗 Token 预算。',
    sourceRef: 'packages/guard/repeat-tool-reminder/src/index.ts:35-65, 177-235',
    related: ['spill-policy', 'waterfall'],
  },
  {
    id: 'dangerous-uncached-section',
    term: 'DANGEROUS_uncachedSystemPromptSection',
    aliases: ['DANGEROUS_uncachedSystemPromptSection', 'systemPromptSection'],
    category: 'claude-code',
    oneLiner: 'Claude Code 在系统提示词组装层设置的显式缓存破坏警示 API，要求开发者必须写明破坏缓存的理由。',
    mechanism:
      '常规系统提示词分段通过 systemPromptSection() 注册，整个会话仅计算一次并缓存至 /clear 或 /compact；少数必须在轮次间动态重算的分段（如 MCP Server 连接变动），强制改用带 DANGEROUS_ 前缀的变体并传入 _reason 参数，从代码评审层面拦截意外击穿 Prompt Cache 的改动。',
    inProject:
      '与 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 前后配合，共同守住静态系统前缀的高缓存命中率。',
    sourceRef: 'src/constants/systemPromptSections.ts',
    related: ['dynamic-boundary', 'kv-cache'],
  },
  {
    id: 'token-meter',
    term: 'ctx.tokenMeter（回放感知 Token 计量服务）',
    aliases: ['ctx.tokenMeter', 'tokenMeter'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 统一的零模型费上下文计量服务，通过回放持久会话日志投影输出确定性水位。',
    mechanism:
      '暴露 measure(session, requestHeader?) 与 estimateMessage(message)：基于持久日志投影统一算出 totalTokens、surfaceTokens 与逐节点 nodes[].tokens，自动叠加模型适配器的视觉图片定价；且仅在请求参数结构完全一致（headerEquals）时才复用服务端返回的 usage，避免跨路由复用失效数字。',
    inProject:
      '让压缩规划（compaction-basic）、占用显示 UI 与遥测监控共享完全一致的确定性计量结果，无需各自重复估算。',
    sourceRef: 'packages/llm/token-meter/src/index.ts · README.zh.md',
    related: ['compaction-basic', 'event-sourcing', 'surface'],
  },
  {
    id: 'system-prompt-in-history',
    term: "systemPromptUpdate: 'in-history'",
    aliases: ["systemPromptUpdate: 'in-history'", 'systemPromptUpdate: "in-history"'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 模型适配器上的能力声明，决定中途系统提示词补丁是留在历史末尾保缓存，还是合并回顶部。',
    mechanism:
      '当适配器声明支持历史中穿插 role: "system"（in-history，如 DeepSeek / OpenAI 协议）时，core/system-prompt 追加的尾部 replacement / retirement 补丁原样留在对话末尾，100% 保留前缀 KV Cache 与原生系统权限；若目标模型只支持单一顶部 system 字段（未声明该能力），适配器在序列化时自动转换或合并到顶部，宁可牺牲部分缓存也确保最新规则必生效。',
    inProject:
      '让“Node 0 锁死 + 末尾增量补丁”这套跨模型前缀缓存策略，在不同大模型协议间都能安全降级不失效。',
    sourceRef: 'packages/core/system-prompt/src/admission.ts · packages/llm/llm/README.zh.md',
    related: ['kv-cache', 'compaction-basic'],
  },
  {
    id: 'mcp',
    term: 'MCP（Model Context Protocol）',
    aliases: ['MCP'],
    category: 'general',
    oneLiner: '连接大模型与外部工具、数据源的开放标准协议，基于 JSON-RPC，不绑定具体语言或进程形态。',
    mechanism:
      '外部服务只需按统一协议暴露工具列表、参数结构和调用接口，Agent 宿主就能像调用内置工具一样接管它们。本地工具通常走标准输入输出（stdio），远程服务走 HTTP、SSE 或 WebSocket，并配合 OAuth 完成授权。',
    inProject:
      'Claude Code 支持 6 种传输协议（8 种服务端配置）与 7 层配置作用域，并内置 OAuth + PKCE 与输出截断；DeepSeek Harness 按本地配置名统一命名空间，补齐了按需加载、指数退避重连与凭据自动脱敏。',
    sourceRef: 'Claude Code: src/services/mcp/ · DeepSeek: packages/mcp/mcp-client/',
    related: ['defer-loading', 'ptc', 'seam-decoupling'],
  },
  {
    id: 'defer-loading',
    term: 'ToolSearch / defer_loading（服务端延迟加载）',
    aliases: ['ToolSearch', 'defer_loading', 'tool_reference'],
    category: 'claude-code',
    oneLiner: '请求仍携带完整工具定义以稳定前缀缓存，但低频工具暂不进入模型上下文，等模型搜索命中后再由服务端就地展开。',
    mechanism:
      '当工具数量达到几十上百个时，直接全部暴露给模型会消耗大量上下文。标记 defer_loading: true 的低频工具一开始只对服务端可见，模型仅看到核心高频工具与 ToolSearch；需要其他能力时，本地 ToolSearch 先按名称或关键词检索并将 tool_reference 引用块写入工具结果，下一次请求时由大模型服务端按引用把完整定义展开进上下文。',
    inProject:
      'Claude Code 用该机制在不改动请求 tools 数组前缀的前提下降低上下文占用，也支持按延迟工具占窗口达 10% 自动启用；依赖大模型服务端协议支持。',
    sourceRef: 'src/tools/ToolSearchTool/ · src/utils/toolSearch.ts',
    related: ['mcp', 'kv-cache'],
  },
  {
    id: 'fail-closed',
    term: '默认保守收紧（Fail-Closed）',
    aliases: ['fail-closed', 'Fail-Closed'],
    category: 'general',
    oneLiner: '在没有明确证明安全之前，一律按最保守的方式处理——宁可多拦一次，也不误放一次风险。',
    mechanism:
      '面对工具并发和权限判断时，漏标的风险是不对称的：把只读工具当成写工具只是慢一点或多问一次，把写工具误当成只读工具却可能并发写坏文件。因此默认策略应当是“不可并发、需要鉴权、不自动放行”。',
    inProject:
      'Claude Code 默认将工具标记为不可并发、非只读，须由工具按入参显式放行；DeepSeek Harness 同样只对明确声明并发安全的工具并行调度，未声明或判断出错一律按独占屏障串行执行。',
    sourceRef: 'Claude Code: src/Tool.ts · DeepSeek: packages/core/tools/src/pipeline.ts',
    related: ['exclusive-barrier', 'tools-guard'],
  },
  {
    id: 'ptc',
    term: 'PTC（编程式工具调用）',
    aliases: ['PTC', 'run_code', '编程式工具调用'],
    category: 'deepseek-harness',
    oneLiner: '不让模型一轮一轮反复调工具，而是直接写一段沙箱脚本，把批量查询、过滤和汇总一次跑完。',
    mechanism:
      '切换为 PTC 模式后，模型只能直接调用一个代码执行入口（run_code），其余几十个工具自动生成为沙箱里的 TypeScript SDK 函数。大量一次性原始数据留在独立沙箱子进程里处理，默认丢弃脚本返回值，由模型用 inspect() 输出提炼后的结论，大幅减少往返大模型次数和上下文占用。',
    inProject:
      'DeepSeek Harness 在不改一行工具代码的前提下即可切换原生模式与 PTC 模式，且脚本里每次子调用照样经进程间通信回宿主走完权限审批、独占屏障与调用次数硬限额。',
    sourceRef: 'packages/core/tool-registry-ptc/ · packages/ptc-runtime/ptc-runtime-node/',
    related: ['scoped-repl', 'workflow-ptc', 'tools-guard'],
  },
  {
    id: 'tool-step',
    term: 'ToolStep（单步工具快照）',
    aliases: ['ToolStep', '单步工具快照'],
    category: 'deepseek-harness',
    oneLiner: '每轮发请求前记录当下可见工具的对象快照，防止模型思考期间插件热更新导致“旧参数调到新工具”。',
    mechanism:
      '发起模型请求前，系统锁定本步对模型声明的全部工具实例引用；派发执行时校验当前注册表里的工具是不是拍照时的同一个对象。如果思考期间工具被热替换或卸载，本步尚未开始的调用直接安全返回“工具未找到”，新定义留到下一步正式生效。',
    inProject:
      '这是支持运行期插件热插拔的底座里，保证单步调用参数与工具定义严格一致的关键机制。',
    sourceRef: 'packages/core/tools/src/step.ts',
    related: ['cordis', 'ptc'],
  },
  {
    id: 'seam-decoupling',
    term: '接口、后端与工具三层解耦',
    aliases: ['三层解耦', 'Seam', '三角 Seam'],
    category: 'deepseek-harness',
    oneLiner: '把“抽象接口、底层后端、给模型用的工具”拆成三层独立插件，换掉后端就能让全部工具无缝迁到沙箱或远端 SSH。',
    mechanism:
      '接口层只定义文件读写、命令行等统一契约和错误码；后端层负责具体实现（本机、沙箱或远端 SSH），可整套替换；工具层只调用抽象接口，不直接绑定本机文件系统或进程 API。',
    inProject:
      '部署配置中把本地后端换成远端 SSH 后端后，上层文件和终端工具无需改动即可操作远端主机，安全策略也能作为独立事件插件叠加在接口层上。',
    sourceRef: 'packages/fs/README.zh.md · packages/shell/README.zh.md',
    related: ['cordis', 'mcp'],
  },
  {
    id: 'tools-guard',
    term: 'guard（不可绕过的同步守卫）',
    aliases: ['ctx.tools.guard()', 'ctx.tools.guard', '同步守卫'],
    category: 'deepseek-harness',
    oneLiner: '排在常规审批之后的同步否决检查：只能拦截调用或弃权，不允许任何免审模式把它翻盘放行。',
    mechanism:
      '守卫函数只能选择“不反对”或返回拒绝理由直接拦下，根本没有“允许”这个返回值。哪怕会话开启了全自动免审模式，常规前置审批全部放行，守卫依然拥有一票否决权。',
    inProject:
      '常用于执行硬性安全底线，或在子 Agent 提交结构化最终结果后立即拦住同轮排队的后续副作用工具。',
    sourceRef: 'packages/core/tools/src/index.ts · packages/subagent/subagent/src/structured.ts',
    related: ['fail-closed', 'ptc'],
  },
  {
    id: 'exclusive-barrier',
    term: '独占屏障（Barrier）',
    aliases: ['独占屏障', 'Barrier'],
    category: 'general',
    oneLiner: '批量工具调度中的状态分界线：写文件或改状态等独占操作必须等前面并发读取全结束、自己单独跑完后，才放行后续读取。',
    mechanism:
      '调度器无法凭空判断后面的读取是否依赖前面的写入或切分支操作。因此连续的并发安全工具可以同时执行，一旦遇到独占工具就立起屏障：先等前序并发任务全部完成，再单独执行独占操作，最后才继续下一批并发。',
    inProject:
      'Claude Code 与 DeepSeek Harness 均在批量调度中严格落实独占屏障与原始顺序提交，防止并发读写造成状态错乱。',
    sourceRef: 'Claude Code: src/services/tools/toolOrchestration.ts · DeepSeek: packages/core/tools/src/batch.ts',
    related: ['fail-closed', 'streaming-tool-executor'],
  },
  {
    id: 'scoped-repl',
    term: 'Scoped REPL（常驻作用域沙箱）',
    aliases: ['Scoped REPL'],
    category: 'deepseek-harness',
    oneLiner: '让 PTC 沙箱像笔记本一样跨轮次记住变量，同时允许模型在下一轮放心重用 const / let 同名变量不报错。',
    mechanism:
      'ptc-runtime-node 默认为每个存活 Agent 维护专属常驻 Node 子进程，保留上一轮算出的顶层大数组与函数；每次新代码被编译为独立严格模式脚本并拷贝上一轮顶层绑定，既免去了重读几十个文件的开销，又规避了普通 Node REPL 重复 const 声明直接报 SyntaxError 的痛点。',
    inProject:
      '同时套上 OS 文件沙箱、512 MiB 堆上限、2 分钟默认超时与禁用 eval/WASM；若进程重启丢失内存状态，会通过 ptc-runtime/state-lost 自动提醒模型。',
    sourceRef: 'packages/ptc-runtime/ptc-runtime-node/README.zh.md',
    related: ['ptc', 'workflow-ptc'],
  },
  {
    id: 'workflow-ptc',
    term: 'workflow-ptc（确定性脚本工作流）',
    aliases: ['workflow-ptc'],
    category: 'deepseek-harness',
    oneLiner: '复用 Node PTC 沙箱运行 JavaScript 编排脚本，将几十上百个子 Agent 组织为确定性的并发或分阶段流水线。',
    mechanism:
      '暴露 agent、parallel、pipeline、phase、log 五个核心原语：传入 JSON Schema 可强制校验子 Agent 的结构化返回，单点失败自动收敛为 null 不拖垮整批；默认优先使用无屏障 pipeline 压缩总耗时，仅在全量去重或交叉比对时使用 parallel 同步屏障。',
    inProject:
      '单次批量调用上限 4,096 项，单次运行总计上限 1,000 个子 Agent，并发度默认按可用 CPU 核数解析，外部中止时立即停止沙箱并级联清理在途子 Agent。',
    sourceRef: 'packages/workflow/workflow-ptc/README.zh.md',
    related: ['ptc', 'scoped-repl'],
  },
  {
    id: 'memory-md',
    term: 'MEMORY.md（记忆入口索引）',
    aliases: ['MEMORY.md'],
    category: 'claude-code',
    oneLiner: 'Claude Code 自动记忆目录的入口索引文件，每条仅保留一行摘要指向对应主题文件，载入时按 200 行与 25 KB 双重截断。',
    mechanism:
      '正文存放在同目录下的独立 Markdown 文件中，MEMORY.md 只充当目录。载入时先按 200 行截断、再在 25 KB 内的换行边界截断，并附带超限提醒，防止单行过长撑爆上下文。',
    inProject:
      '当异步预取开关关闭时，系统会在启动时直接注入 MEMORY.md 索引；当异步预取开关开启（本地默认配置为开启）时，则跳过整份索引注入，改为每轮按需预取最多 5 篇相关记忆。',
    sourceRef: 'src/memdir/memdir.ts · src/utils/claudemd.ts',
    related: ['closed-taxonomy', 'forked-memory-extract'],
  },
  {
    id: 'closed-taxonomy',
    term: '四类封闭记忆分类（Memory Taxonomy）',
    aliases: ['MEMORY_TYPES', '四类封闭收纳边界'],
    category: 'claude-code',
    oneLiner: '将跨会话长期记忆严格限定在 user、feedback、project、reference 四类，排除所有能从代码、Git 或 CLAUDE.md 直接确认的事实。',
    mechanism:
      'user 记用户身份与偏好；feedback 记行为纠正与肯定并写清原因和适用场景；project 记非代码可推的项目背景并将相对日期转为绝对日期；reference 只记外部系统入口。未知分类解析时安全回退。',
    inProject:
      '这套边界直接写进系统提示词与后台提取指令，避免把随仓库演进很快过期的代码现状混入长期记忆。',
    sourceRef: 'src/memdir/memoryTypes.ts · src/memdir/memdir.ts',
    related: ['memory-md', 'forked-memory-extract'],
  },
  {
    id: 'forked-memory-extract',
    term: '后台共享缓存记忆提炼（runForkedAgent）',
    aliases: ['runForkedAgent'],
    category: 'claude-code',
    oneLiner: '回合结束后在后台派生共享父级前缀缓存的子 Agent，从新对话中补提长期记忆，且写入权限严格锁定在记忆目录内。',
    mechanism:
      '在停止钩子中按节流间隔触发：若主对话本轮已直接写过记忆则跳过；提炼期间新到的回合会暂存排队避免冲突。该子 Agent 复用父级前缀缓存大幅降低成本，工具权限锁定为只读检索、只读 Shell 命令以及仅限写入自动记忆目录（交互终端模式内部调用复用同一校验）。',
    inProject:
      '与技能系统的 fork 隔离模式共用底层子 Agent 机制，在后台安静沉淀跨会话事实且不打断主对话。',
    sourceRef: 'src/services/extractMemories/extractMemories.ts',
    related: ['closed-taxonomy', 'kv-cache'],
  },
  {
    id: 'skill-progressive',
    term: '技能渐进式披露（Progressive Disclosure）',
    aliases: ['SkillTool', 'available_skills', 'skill_listing', '渐进式披露'],
    category: 'general',
    oneLiner: '开局只向模型发送包含技能名称和简短说明的目录，等任务命中或用户触发 /技能名 时再读取完整正文。',
    mechanism:
      '避免几十份专业操作指南在首轮就把上下文塞满并稀释注意力。Claude Code 按上下文窗口 1% 控制目录字符预算（兜底 8,000 字符、单条上限 1,536 字符）；DeepSeek Harness 在 <available_skills> 目录中将单条说明默认截断至 500 字符，每步前通过摘要哈希比对避免重复发送以保护前缀缓存。',
    inProject:
      '两套系统分别通过预算裁剪与摘要哈希，在支持大规模技能扩展的同时守住了首轮开销与前缀缓存命中率。',
    sourceRef: 'Claude Code: packages/builtin-tools/src/tools/SkillTool/prompt.ts · DeepSeek: packages/skill/tool-skill/src/index.ts',
    related: ['disable-model-invocation', 'context-modifier', 'kv-cache'],
  },
  {
    id: 'context-modifier',
    term: 'contextModifier（执行上下文修改器）',
    aliases: ['contextModifier', '上下文修改器'],
    category: 'claude-code',
    oneLiner: '让内联技能和工具在返回结果的同时，顺带调整后续回合的授权工具、模型或思考深度。',
    mechanism:
      '普通提示词模板只能往对话里插一段文字；Claude Code 的 ToolResult 允许携带一个 contextModifier 回调函数，在技能以 inline 模式触发后，把技能声明的 allowedTools、model 覆盖或 effort 级别应用到主对话后续回合中。',
    inProject:
      '这让一个 Markdown 技能不仅能教模型“怎么做”，还能临时切换模型档位或免去指定工具的重复确认。',
    sourceRef: 'src/Tool.ts:56-60 · packages/builtin-tools/src/tools/SkillTool/SkillTool.ts',
    related: ['skill-progressive'],
  },
  {
    id: 'sqlite-fts5',
    term: 'SQLite FTS5（全文检索引擎）',
    aliases: ['SQLite FTS5', 'FTS5'],
    category: 'general',
    oneLiner: 'SQLite 内置的轻量级倒排索引全文检索扩展，无需外部数据库或向量服务就能毫秒级搜索海量文本。',
    mechanism:
      '把文本分词后建立倒排索引，支持关键词匹配、短语查询、前缀匹配和相关性片段摘录（snippet），直接随本地单个 SQLite 文件运行，部署零依赖、结果完全确定。',
    inProject:
      'DeepSeek Harness 的 session-query-sqlite 基于它在独立派生数据库中为只追加原始日志建立全文索引，哪怕老会话被 /compact 压缩过，原始对话和报错仍可一字不落检索。',
    sourceRef: 'packages/session-query/session-query-sqlite/',
    related: ['session-query', 'append-only'],
  },
  {
    id: 'session-query',
    term: 'session-query（跨会话原始日志检索）',
    aliases: ['session-query', 'ctx.sessionQuery'],
    category: 'deepseek-harness',
    oneLiner: '基于独立派生 SQLite FTS5 索引检索过往原始会话日志的服务；面向模型的五个只读工具位于可选实验包中，默认不挂载。',
    mechanism:
      '代码侧直接调用 ctx.sessionQuery；实验包 dsh-tool-session-query 向模型暴露搜索会话、搜索事件、会话血缘追踪、事件替换追踪与完整事件读取五个工具。跨会话严格要求工作目录（cwd）相等，向模型隐藏游标与上限参数（默认上限 100 条、超时 30 秒），正文截断交由通用的 spill-policy 插件处理。',
    inProject:
      '在内核不内置长期记忆库的前提下提供精确的历史事实回查能力，而用户偏好与业务图谱留给外部 MCP 记忆服务按需挂载。',
    sourceRef: 'packages/session-query/ · packages/experimental/tool-session-query/',
    related: ['sqlite-fts5', 'seam-decoupling', 'spill-policy'],
  },
  {
    id: 'disable-model-invocation',
    term: 'disable-model-invocation（仅人触发保护）',
    aliases: ['disable-model-invocation'],
    category: 'general',
    oneLiner: '技能元数据里的安全开关：设为 true 后，高危技能不会出现在模型目录中，只能由用户手动输入 /技能名 触发。',
    mechanism:
      '像“发布上线”“清库重置”这类不可逆操作绝不能让模型自行决定触发。打开该开关后，系统直接把技能从模型可见目录与工具列表里剔除，只有用户在消息中显式输入 /技能名 时才由宿主注入正文。',
    inProject:
      'Claude Code 与 DeepSeek Harness 的技能系统均原生支持这一安全开关。',
    sourceRef: 'Claude Code: src/skills/loadSkillsDir.ts · DeepSeek: packages/skill/tool-skill/src/index.ts',
    related: ['skill-progressive'],
  },
  {
    id: 'preset-generation',
    term: '预设版本引用计数（Agent Preset Generation）',
    aliases: ['Generation', 'agentPreset', 'agent-preset'],
    category: 'deepseek-harness',
    oneLiner: 'DeepSeek Harness 角色预设热更新时的稳定机制：旧版本在所有活跃会话退出前不会销毁，新会话则自动绑定最新版本。',
    mechanism:
      '进程内每次挂载预设定义都会建立独立的版本实例并统计活跃使用者数。后台卸载或更新定义时，旧版本仅被标记为已退役，直到使用者计数归零才销毁对应插件作用域，避免打断运行中的会话或击穿前缀缓存。会话日志只持久化预设 ID（agent-preset/selected），进程重启后按最新声明重新挂载。',
    inProject:
      '由 packages/preset/agent-preset-registry 统一管理，会话与派生子 Agent 均可按预设 ID 直接选用。',
    sourceRef: 'packages/preset/agent-preset-registry/src/index.ts',
    related: ['skill-progressive', 'event-sourcing'],
  },
  {
    id: 'git-worktree',
    term: 'Git Worktree（工作树物理隔离）',
    aliases: ['Git Worktree', 'Worktree'],
    category: 'general',
    oneLiner: '基于同一个 Git 仓库检出多个独立工作目录，让并行改代码的多个子 Agent 各改各的副本，彻底避免写文件冲突。',
    mechanism:
      '相比整仓重新克隆，Git Worktree 共享底层 .git 对象库，仅创建独立工作目录与临时分支。任务结束后按变更情况决定去留：无改动自动删除目录，有改动则保留分支与路径供确认合并。',
    inProject:
      'Claude Code 在派发子 Agent 时支持开启 Git Worktree 隔离，适合多 Agent 高频并行修改同一代码库的重度写入场景。',
    sourceRef: 'Claude Code: packages/builtin-tools/src/tools/AgentTool/ · src/utils/worktree.ts',
    related: ['coordinator-mode', 'cas-task-board'],
  },
  {
    id: 'fork-subagent',
    term: '上下文分叉（Fork 子 Agent）',
    aliases: ['上下文分叉', 'Fork 子 Agent'],
    category: 'general',
    oneLiner: '让子 Agent 直接复用父级的系统提示词、工具定义与已完成历史前缀，只在末尾追加新指令，从而命中服务端 KV Cache。',
    mechanism:
      '相比空白启动可自由切换模型或预设，上下文分叉刻意保持系统提示词、工具列表与历史前缀与父级逐字节一致，以此复用已有的前缀缓存并省去重复预填充开销。',
    inProject:
      'Claude Code 在省略子 Agent 角色时复用父级已渲染前缀并设防递归守卫；DeepSeek Harness 的进程内分叉会截断至父级上一已完成轮次，并禁止更换预设以确保前缀一致。',
    sourceRef: 'Claude Code: forkSubagent.ts · DeepSeek: packages/subagent/subagent-fork-in-process/',
    related: ['kv-cache', 'anti-deadlock-pool'],
  },
  {
    id: 'coordinator-mode',
    term: '协调器模式（Coordinator Mode）',
    aliases: ['协调器模式', 'Coordinator'],
    category: 'claude-code',
    oneLiner: '将主 Agent 的工具集收窄为子 Agent 派发、任务中止与消息收发，使其专注拆解、汇总与协调而不直接改写代码。',
    mechanism:
      '若主 Agent 同时拥有直接编辑文件与派发子 Agent 的能力，复杂任务往往容易退化为串行单 Agent 操作。通过工具白名单剥离读写文件与终端工具后，主 Agent 只能把调研与修改分发给专业子 Agent 并行推进，再综合结果下发下一步指令。',
    inProject:
      'Claude Code 在协调器模式下收敛主 Agent 工具集，配合并行子 Agent 与 Git Worktree 支撑复杂仓库协作。',
    sourceRef: 'src/coordinator/coordinatorMode.ts',
    related: ['git-worktree', 'cross-session-authority'],
  },
  {
    id: 'cross-session-authority',
    term: '跨会话安全边界',
    aliases: ['跨会话安全边界', '跨会话消息'],
    category: 'claude-code',
    oneLiner: '明确“其他 Agent 会话发来的消息不等于真人用户授权”，防止被提示注入攻陷的会话横向绕过权限防线。',
    mechanism:
      '来自同机或跨机其他会话的入站消息在形态上类似用户输入，但来源是另一个可能已被不可信内容影响的模型，因此不能授予用户级审批效力；而向外发往跨机远程会话的消息则纳入不可豁免的安全检查，即便开启自动放行模式仍须人工显式确认。',
    inProject:
      'Claude Code 在消息工具的出站权限检查与入站跨会话标记中共同落实这一隔离边界。',
    sourceRef: 'packages/builtin-tools/src/tools/SendMessageTool/SendMessageTool.ts',
    related: ['coordinator-mode', 'fail-closed'],
  },
  {
    id: 'anti-deadlock-pool',
    term: '活跃子 Agent 上限（满额即拒防死锁）',
    aliases: ['活跃子 Agent 名额', '满额即拒'],
    category: 'deepseek-harness',
    oneLiner: '整棵 Agent 树共享固定数量的活跃名额，名额用尽时直接拒绝而不排队等待，从根源避免父子嵌套死锁。',
    mechanism:
      '如果 8 个名额已满且允许新请求排队等待，已占名额的父 Agent 在等子 Agent 完成后才能释放名额，而子 Agent 又在队列里等空名额才能启动，就会形成环形死锁。满额立即报错拒绝可迫使模型等待已有任务结束或复用现存子 Agent。',
    inProject:
      'DeepSeek Harness 默认限制嵌套深度为 1、整棵树共享 8 个活跃名额（根 Agent 不占名额），新建与恢复前均先预留名额。',
    sourceRef: 'packages/subagent/subagent/README.zh.md',
    related: ['cold-resume', 'fork-subagent'],
  },
  {
    id: 'cold-resume',
    term: '子 Agent 按需恢复（Cold Resume）',
    aliases: ['按需恢复', '休眠态'],
    category: 'deepseek-harness',
    oneLiner: '本地子 Agent 完工后退出内存并归还并发名额，后续收到消息时可从持久化会话日志单独恢复该节点继续对话。',
    mechanism:
      '依托事件溯源的持久化会话日志，休眠中的子 Agent 不占用进程内存与活跃槽位；当其他成员再向其发送消息时，运行时只需在树根下恢复这一个目标子 Agent，不必连带唤醒整条中间祖先链，还支持在休眠态先切换模型再恢复执行。',
    inProject:
      'DeepSeek Harness 通过按需恢复配合 8 槽活跃上限，让多角色长期协作兼顾低资源占用与上下文延续性。',
    sourceRef: 'packages/subagent/subagent/README.zh.md',
    related: ['anti-deadlock-pool', 'event-sourcing'],
  },
  {
    id: 'cas-task-board',
    term: 'CAS 乐观锁共享任务板',
    aliases: ['乐观锁（CAS）', 'CAS 任务板'],
    category: 'deepseek-harness',
    oneLiner: '用“进程内串行事务 + 版本号乐观锁（CAS）”双重保护共享任务板，防止多成员并发认领同一任务互相覆盖。',
    mechanism:
      '写操作先经进程内串行事务排队落盘，再比对请求携带的期望版本号：先抢到任务的成员推进版本号，后到的并发请求因版本落后被立即拒绝，提示重新读取任务板后再认领其他待办任务。',
    inProject:
      'DeepSeek Harness 的团队任务板默认上限 256 个活跃任务，同时配套前置依赖校验、实时环检测与写入路径重叠提醒。',
    sourceRef: 'packages/team/agent-team/README.zh.md',
    related: ['git-worktree', 'event-sourcing'],
  },
  {
    id: 'goal-autonomy',
    term: '长任务自动续行与定时护栏',
    aliases: ['目标续行驱动器', '防补跑风暴'],
    category: 'general',
    oneLiner: '让 Agent 跨轮自动推进长目标或按计划巡检的同时，以硬性停机条件、人工优先与重启默认暂停防止失控消耗。',
    mechanism:
      '无人值守的工程难点不在“让循环转起来”，而在“什么时候必须停下”。运行时需要明确人类输入优先插队、轮次上限与截断停机、进程重启后不擅自恢复自动续行，以及定时任务避开整点拥堵和停机补跑合并。',
    inProject:
      'Claude Code 的本地 Cron 定时支持避开 :00/:30 整点、叠加时间抖动与严格空闲触发；DeepSeek Harness 的目标续行驱动器在主/子 Agent 全空闲时推进，遇人类消息让路，并在重启/恢复/分叉后默认关闭续行；宿主定时服务在停机错过多次时重启后只补发最近一次。',
    sourceRef: 'Claude Code: ScheduleCronTool/prompt.ts · DeepSeek: packages/goal/goal-round-driver/README.zh.md · packages/schedule/schedule/README.zh.md',
    related: ['cold-resume', 'event-sourcing'],
  },
  {
    id: 'os-sandbox',
    term: '操作系统级沙箱（OS Sandbox）',
    aliases: ['OS 沙箱', '操作系统级沙箱', 'Seatbelt', 'bubblewrap', 'Landlock', 'seccomp'],
    category: 'general',
    oneLiner: '利用操作系统内核原生隔离机制限制 Agent 进程及其子进程的文件读写范围和外网访问能力。',
    mechanism:
      '不同于启动前的字符串或语法白名单检查，OS 沙箱由操作系统内核强制执行：在 macOS 上常见 Seatbelt，在 Linux / WSL2 上常见 bubblewrap（bwrap）或 Landlock 限制文件系统，并常搭配 seccomp 过滤系统调用及本地网络代理管控出站域名。即使命令通过管道、脚本或子进程绕过了文本规则，内核仍会直接拒绝越界写入。',
    inProject:
      '详见第 09 章 9.2 节：对比了无沙箱与开启 OS 沙箱的边界差异，并结合 Claude Code（/sandbox）与 OpenAI Codex CLI（workspace-write）的公开实现说明其范围与降级配置。',
    related: ['fail-closed', 'defense-in-depth', 'least-privilege'],
  },
  {
    id: 'human-in-the-loop',
    term: '人工介入审批（Human-in-the-Loop / HITL）',
    aliases: ['人工审批', 'Human-in-the-Loop', 'HITL', 'interrupt()'],
    category: 'general',
    oneLiner: '在 Agent 执行高风险或不可逆操作前暂停流程，交由人类确认、修改或拒绝后再决定是否继续。',
    mechanism:
      '在本地终端里通常表现为交互式确认提示；在服务端或自动化长任务里，则通过检查点持久化（Checkpointer）将当前执行状态与待审批载荷写入数据库并释放进程内存，待审批人几小时甚至几天后通过同一会话标识（thread_id）恢复执行。恢复时通常仅重跑包含中断点的那个节点，因此非幂等副作用必须放在 interrupt() 之后，且切忌用宽泛的 try/catch 包住 interrupt() 吞掉其内部中断信号。',
    inProject:
      '详见第 09 章 9.3 节：以 LangGraph 的 interrupt() + Checkpointer + Command(resume) 为例，拆解跨天挂起恢复流程及前置副作用踩坑。',
    related: ['defense-in-depth', 'fail-closed'],
  },
  {
    id: 'prompt-injection',
    term: '提示注入（Prompt Injection）',
    aliases: ['间接提示注入', '提示注入', 'Prompt Injection'],
    category: 'general',
    oneLiner: '攻击者在模型读取的外部内容（网页、文档、代码注释、工具日志）中隐藏恶意指令，诱导模型偏离原始任务执行越权操作。',
    mechanism:
      '大语言模型将系统提示、用户输入和外部检索数据放在同一个上下文序列里处理，缺乏硬件级的“代码区与数据区隔离”。因此当 Agent 读取陌生仓库或网页时，其中夹带的恶意文本可能诱导模型读取本地密钥或调用高危工具，这被称为间接提示注入（Indirect Prompt Injection）。',
    inProject:
      '详见第 09 章 9.4 节：单靠提示词叮嘱无法根治提示注入，必须配合信任准入、最小权限、OS 沙箱禁网与凭据隔离组成纵深防御。',
    related: ['defense-in-depth', 'os-sandbox', 'least-privilege'],
  },
  {
    id: 'defense-in-depth',
    term: '纵深防御（Defense in Depth）',
    aliases: ['纵深防御', 'Defense in Depth'],
    category: 'general',
    oneLiner: '不依赖任何单一安全手段，而是叠加多层互不依赖的防御边界，确保单层失守时仍有后续防线兜底。',
    mechanism:
      '在 Agent 系统中，由于大语言模型本身存在概率性误判与被提示注入诱导的可能，安全体系必须假设“模型和任意单层规则都可能失效”。工程上通常将不可信目录准入、拒绝优先的权限裁决、操作系统级沙箱与出站域名限制、以及凭据隔离脱敏层层叠加。',
    inProject:
      '详见第 09 章 9.4 节的四层纵深防御架构与三类典型攻击拦截演示。',
    related: ['prompt-injection', 'os-sandbox', 'least-privilege', 'fail-closed'],
  },
  {
    id: 'least-privilege',
    term: '最小权限原则（Least Privilege）',
    aliases: ['最小权限原则', '最小权限'],
    category: 'general',
    oneLiner: '只授予 Agent 完成当前任务所必需的最小操作范围与生命周期，绝不默认开放全盘读写或全网访问。',
    mechanism:
      '例如代码调研与审查任务默认只给只读权限；日常开发任务仅开放当前工作区写入并保护 .git/ 等敏感目录；高危操作需单次审批或临时提权，且任务结束后不保留永久高权限。',
    inProject:
      '详见第 09 章 9.1 节与 9.4 节，是权限模式设计、沙箱边界配置与生产上线检查清单的首要准则。',
    related: ['fail-closed', 'os-sandbox', 'defense-in-depth'],
  },
  {
    id: 'blocked-on-user-span',
    term: 'tool.blocked_on_user 独立计时 Span',
    aliases: ['tool.blocked_on_user', 'logicalParentUuid', 'logPermissionDecision'],
    category: 'claude-code',
    oneLiner: '在工具调用的链路追踪里把“等用户点确认”单独拆成子 Span，避免人工等待时间把真实工具耗时淹没。',
    mechanism:
      'Claude Code 在 claude_code.tool 下分出 tool.blocked_on_user 与 tool.execution 两个子 Span；配合本地 JSONL 的 parentUuid 与 logicalParentUuid，即便历史被压缩截断仍能顺藤摸瓜回溯多轮因果。',
    inProject:
      '同时在多路并发模型请求结束时显式传入对应的 Span 句柄防归属错乱，活跃 Span 配合弱引用和 30 分钟后台清理防止内存泄漏。',
    sourceRef: 'src/utils/telemetry/sessionTracing.ts · src/utils/sessionStorage.ts',
    related: ['feedback-only-otel', 'keyless-snapshot-replay'],
  },
  {
    id: 'feedback-only-otel',
    term: 'FEEDBACK_ONLY 反馈后导出与脱敏链',
    aliases: ['FEEDBACK_ONLY', 'dsh-otel', 'session-telemetry/record', 'dsh-session-telemetry-otel'],
    category: 'deepseek-harness',
    oneLiner: '默认拒绝静默全量上传会话日志，仅在用户主动提交反馈后导出截至该步的副本，并经异常即拦截的脱敏链清洗。',
    mechanism:
      'ctx.otel 把产品埋点与会话日志分成两条完全隔离的通道，会话通道单次请求严格不超过 4,000,000 字节；外发前先深拷贝不含 data 的事件信封与独立数据体送入 session-telemetry/record 瀑布流脱敏链，任一脱敏插件抛错即丢弃该条记录不外发，本地权威日志永不改写，接收端按 (session.id, session.format_version, event.seq) 去重。',
    inProject:
      '支持逐条（per-event）与按批（per-batch，128 条 / 1 MB / 1 秒）上报；发模型请求、恢复历史会话、热重载与父会话反馈均不触发上传。',
    sourceRef: 'packages/telemetry/otel/ · packages/session/session-telemetry/ · session-telemetry-otel/',
    related: ['blocked-on-user-span', 'keyless-snapshot-replay'],
  },
  {
    id: 'keyless-snapshot-replay',
    term: '无密钥录制回放快照（test:snapshot）',
    aliases: ['test:snapshot', 'dsh-llm-replay', 'normalizeSessionSnapshot', 'workspace.expected/'],
    category: 'deepseek-harness',
    oneLiner: '只替换不确定的大模型响应流，其余全部运行真实打包产物并直接核对磁盘结果，在无 API Key 的 CI 里确定性验证回归。',
    mechanism:
      '无密钥回放体系按入口分车道覆盖 CLI、TS/Python SDK、ACP 与 Web（test:snapshot、test:web 与 Python SDK CI），在 CI 中直接针对打包后的 lib/bin.js 运行；经 dsh-llm-replay 回放录制响应并支持 replay.override.json 注入异常；由 normalizeSessionSnapshot 归一化动态 ID 与路径并独立核对提示词和工具定义快照，改文件场景逐字节比对 workspace.expected/，不轻信模型自述。',
    inProject:
      'CI 强制只读回放（DSH_SNAPSHOT=replay）；record 与 refresh 绝不自动改写 workspace.expected/，配合 built-bin.e2e.ts 防止打包导出回归。',
    sourceRef: 'docs/testing.zh.md · packages/test-support/session-snapshot/src/normalize.ts',
    related: ['persistence-schema-evolution', 'feedback-only-otel'],
  },
  {
    id: 'persistence-schema-evolution',
    term: '持久化日志格式兼容校验（persistence-changes）',
    aliases: ['same-version', 'version-bump', 'finalized/vN', '@persistenceReserved'],
    category: 'deepseek-harness',
    oneLiner: '把全部持久化会话头与事件类型提取为内容寻址的 .schema.json 类型图，在 CI 自动判断改动是否会破坏历史旧日志。',
    mechanism:
      '节点以子图摘要前 16 位十六进制作键，只有字段结构语义变化才影响摘要，注释与字段顺序不误报；新增可选字段、新事件或保留旧分支的新版载荷允许 same-version，而改类型、删改字段、改头版本或触碰 @persistenceReserved 保留字段，则强制人工兼容性评审或显式 version-bump，并对照不可变基线 docs/persistence-changes/finalized/vN.json 校验。',
    inProject:
      '每次格式变更配齐 4 份记录（英文说明、中文说明、双语一致性校验与 .schema.json），确保新版本永远兼容读取历史会话。',
    sourceRef: 'docs/persistence-changes/README.zh.md · scripts/persistence-finalization.ts',
    related: ['keyless-snapshot-replay', 'event-sourcing'],
  },
  {
    id: 'bun-feature-gate',
    term: 'Bun feature() 编译期裁剪',
    aliases: ['feature()', 'Bun feature()', 'Agent-first'],
    category: 'claude-code',
    oneLiner: '在打包构建阶段把未启用的实验或内部模块整段物理删除，既减小产物体积又不外泄内部代码。',
    mechanism:
      '源码里通过 feature("FLAG") ? (require(...) as typeof import(...)) : null 条件引入模块：开发期保留完整 TypeScript 类型检查，对外打包时 Bun 直接将 false 分支与对应模块做死代码消除，零运行开销。',
    inProject:
      'Claude Code 用它把协调器实验、部分压缩策略以及内部追踪工具隔离在公开发布版之外。',
    sourceRef: 'src/query.ts · docs/01-overview.md',
    related: ['async-generator', 'profile-bundle-patch'],
  },
  {
    id: 'ctx-effect-fiber',
    term: 'ctx.effect() 与 Fiber 可逆副作用',
    aliases: ['ctx.effect()', 'Fiber', 'agent.ctx'],
    category: 'deepseek-harness',
    oneLiner: '把插件的每次服务、工具和事件注册都绑定到所属生命周期节点上，卸载或热重载时按逆序彻底撤销零残留。',
    mechanism:
      '在 Cordis 微内核中，插件挂载时注册的所有回调、工具和提示词片段都会返回一个清理函数。一旦插件卸载、热更新或初始化报错，Fiber 会逆序调用全部清理函数，连活跃 Agent 任务也会先优雅取消并等收尾完成。',
    inProject:
      'DeepSeek Harness 要求每个注册表都配有热卸载（HMR dispose）清理测试，同时支持用 agent.ctx 将注册项限定在单个 Agent 作用域内。',
    sourceRef: 'vendor/cordis/ · packages/core/agent-loop/src/index.ts',
    related: ['cordis', 'profile-bundle-patch'],
  },
  {
    id: 'profile-bundle-patch',
    term: 'Profile + Bundle + Patch 声明式装配',
    aliases: ['Profile', 'cordis.patch.yml', '--dump-config', 'dsh-base'],
    category: 'deepseek-harness',
    oneLiner: '用四层有序配置文件叠加拼出运行态插件树，不改一行源码即可替换任意内置模块或交付五种客户端形态。',
    mechanism:
      '启动时从空列表依次叠加 Profile 声明的 Bundles（如 dsh-base + dsh-web-app）、Profile 下的 cordis.patch.yml、用户 Home 全局 patch 和命令行 --patch，按条目 id 整块覆盖配置或插入新插件。',
    inProject:
      'DeepSeek Harness 靠它统一启动 web、headless、sdk、sdk-minimal、acp 五种模板，Electron 桌面端与 Python SDK 也共用同一套内核，且 CI 禁止绕过启动器的旁路脚本。',
    sourceRef: 'docs/architecture.zh.md · packages/boot/app-boot/',
    related: ['cordis', 'ctx-effect-fiber'],
  },
  {
    id: 'model-visible-logged',
    term: 'Model-visible ⟺ logged（模型可见即已记录）',
    aliases: ['Model-visible ⟺ logged', 'deriveMessages()', 'assistant/attempt'],
    category: 'deepseek-harness',
    oneLiner: '任何发送给大模型的内容都必须能从不可变会话日志里 100% 重建，绝不允许绕过日志悄悄塞上下文。',
    mechanism:
      '界面实时打字机看进程内瞬态事件，落盘时 assistant/message 嵌入完整紧凑流，失败重试记为 assistant/attempt 供排障但不进模型历史；模型历史、恢复、Fork 和无密钥快照回放全部由 deriveMessages() 从日志投影得出。',
    inProject:
      '配合 v0→v4 相邻单步无损迁移与 16 位结构哈希校验，保障跨版本升级历史会话永不损坏。',
    sourceRef: 'docs/architecture.zh.md · packages/core/session/',
    related: ['event-sourcing', 'persistence-schema-evolution'],
  },
  {
    id: 'react-pattern',
    term: 'ReAct（Reason + Act）',
    aliases: ['ReAct'],
    category: 'general',
    oneLiner: '让模型在单一循环里交替执行「思考（Reason）→ 调工具行动（Act）→ 观察结果」，直到不再调用工具为止。',
    mechanism:
      '不提前用代码写死步骤顺序，而是每轮把上一步工具返回的真实结果（报错、文件内容、测试输出）塞回上下文，让模型根据最新现场自主决定下一步动作。',
    inProject:
      'Claude Code 的 query() 主循环和 DeepSeek Harness 的默认主循环 ReactLoopAgent 都采用 ReAct 范式；区别在于前者固化在单体内核中，后者是一个可拔出替换的普通插件。',
    related: ['plan-and-execute'],
  },
  {
    id: 'plan-and-execute',
    term: 'Plan-and-Execute（先规划再执行）',
    aliases: ['Plan-and-Execute'],
    category: 'general',
    oneLiner: '先把任务拆成完整的步骤清单（Plan），再按顺序逐项交给执行器落实、必要时重规划的编排模式。',
    mechanism:
      '通常由“规划节点 → 执行节点 → 反思/重规划节点”组成显式流程图（Workflow）。适合流程固定、强合规审批的任务；但在开放式编程排障中，前置计划常被中途新发现的报错打乱。',
    inProject:
      'Claude Code 拒绝把整套系统写死成 Plan-and-Execute 流程图（改由模型在 ReAct 循环内按需进出 Plan 模式）；DeepSeek Harness 默认同样跑 ReAct，但因为主循环本身是插件，需要时可整块替换。',
    related: ['react-pattern'],
  },
  {
    id: 'lstm',
    term: 'LSTM（长短期记忆网络）',
    aliases: ['LSTM'],
    category: 'general',
    oneLiner: '对经典 RNN 的门控改进架构，通过遗忘门、输入门、输出门动态控制历史保留与新词写入比例。',
    mechanism:
      '相比普通 RNN 每步无差别覆盖隐藏状态，LSTM 新增一条细胞状态线性累加通路，并用三个门控（遗忘门决定丢弃多少旧信息、输入门决定写入多少新词、输出门决定暴露多少给当前步）显著缓解了中短距离梯度消失。但它依然是固定维度向量且必须按时间步串行计算，超长距离仍会衰减且无法充分利用 GPU 并行。',
    inProject:
      '详见第 01 章 1.1 节；因为 LSTM 仍受限于串行计算依赖与固定维度容量，最终在 2017 年被 Transformer 自注意力取代。',
    related: ['hidden-state', 'vanishing-gradient', 'bptt', 'self-attention'],
  },
  {
    id: 'hidden-state',
    term: '隐藏状态（Hidden State）',
    aliases: ['隐藏状态向量', '隐藏状态', '隐状态向量', '隐状态'],
    category: 'general',
    oneLiner: 'RNN 在逐词读取序列时维护的一条固定维度向量，用来汇总到当前位置为止的全部历史信息。',
    mechanism:
      '之所以叫「隐藏（Hidden）」，是因为外部直接可见的是输入词 xₜ 与输出预测 yₜ，而夹在网络内部传递记忆的中间向量 hₜ 对外部不可见。每读入新词 xₜ，RNN 按 hₜ = tanh(W·hₜ₋₁ + U·xₜ) 将上一时刻的 hₜ₋₁ 与当前词合并计算并覆盖更新为新的 hₜ。因为向量维度（如 512 维）在建模时已固定，句子变长后早期词的信息会持续被衰减覆盖。',
    inProject:
      '详见第 01 章 1.1 节交互演进图；Transformer 正是抛弃了这种固定维度递推向量，改用自注意力同时保留全句词向量。',
    related: ['vanishing-gradient', 'bptt', 'lstm', 'self-attention'],
  },
  {
    id: 'vanishing-gradient',
    term: '梯度消失（Vanishing Gradient）',
    aliases: ['梯度消失', 'Vanishing Gradient'],
    category: 'general',
    oneLiner: '神经网络训练反向传播误差时，用来指导权重调整的梯度信号在连乘多步后趋近于 0，导致早期层或远距离词的纠错信号被淹没。',
    mechanism:
      '训练神经网络时，「梯度」代表误差对权重的影响方向与幅度，相当于“该往哪调、调多少”的修正信号。在 RNN 中各时间步共享同一组权重 W，且第 1 步 h₁ 必须穿过中间所有步才能影响句尾误差 L。按链式法则从句尾倒推回第 1 步时，必须把经过每一关的传递系数（权重 W × 激活函数导数）全部连乘起来。由于 tanh 将数值压在 (-1, 1) 内，其导数（斜率）天生最大不超过 1，偏离 0 时很快跌到 0.5 以下：若每步综合系数为 0.5，隔 1 步剩 0.5，隔 7 步仅剩 0.5⁷ ≈ 0.0078，隔 13～20 步跌至 0.0001～0.000001——句尾近处词传回的梯度正常，来自句首远距离词的纠错信号几乎归零，导致权重更新几乎全被近期词主导，模型学不会跨长距离保留信息。（反之，若每步系数 > 1，连乘多步则会指数放大触发梯度爆炸。）',
    inProject:
      '详见第 01 章 1.1 节（RNN 瓶颈）与第 02 章 2.1 节（反向传播闭环）。RNN 的梯度消失催生了 LSTM 门控与 Transformer 自注意力（把路径长度从 O(N) 压缩为 O(1)）以及残差连接（Residual Connection）。',
    related: ['bptt', 'hidden-state', 'lstm', 'self-attention'],
  },
  {
    id: 'bptt',
    term: 'BPTT（沿时间反向传播）',
    aliases: ['沿时间反向传播', 'BPTT'],
    category: 'general',
    oneLiner: 'Backpropagation Through Time，训练 RNN 时把循环网络按时间步展开成一条深层链，从句尾一步步倒推计算误差梯度的算法。',
    mechanism:
      '因为 RNN 在每个时间步复用同一组权重矩阵 W，计算句尾误差对句首状态 h₁ 的影响时，必须沿着 hₜ → hₜ₋₁ → … → h₁ 逐级应用链式求导。句子越长，展开后的等效网络层数就越深：不仅计算必须沿时间步串行推进，权重矩阵的反复连乘还会引发梯度消失（系数 < 1）或梯度爆炸（系数 > 1）。',
    inProject:
      '详见第 01 章 1.1 节；Transformer 通过自注意力让所有位置并行计算且任意两词路径长度恒为 O(1)，从结构上摆脱了按时间步串行展开的 BPTT 瓶颈。',
    related: ['vanishing-gradient', 'hidden-state', 'lstm'],
  },
  {
    id: 'self-attention',
    term: 'Self-Attention（自注意力机制）',
    aliases: ['Self-Attention', '自注意力'],
    category: 'general',
    oneLiner: '让序列中每个 Token 直接计算与所有可见位置的相关性权重，并按权重加权聚合上下文信息的矩阵运算。',
    mechanism:
      '同一隐藏向量分别乘以独立矩阵 Wq / Wk / Wv 投影出 Query（查询）、Key（键）与 Value（值）；计算 softmax(QKᵀ / √d_k)（Decoder-only 需在 Softmax 前叠加因果掩码）得到注意力权重，再对 V 加权求和。多头输出拼接后经 W_O 融合，并配合残差连接与层归一化逐层堆叠。',
    inProject:
      '详见第 01 章 1.2 节 Transformer 前向计算全流程；也是第 07 章上下文工程中 KV Cache 前缀匹配与成本优化的底层来源。',
    related: ['rope', 'kv-cache', 'flash-attention'],
  },
  {
    id: 'bpe-tokenization',
    term: 'Byte-level BPE（字节级子词分词）',
    aliases: ['Byte-level BPE', '子词 BPE', 'BPE'],
    category: 'general',
    oneLiner: 'BPE 全称 Byte Pair Encoding（字节对编码），按语料统计频率反复合并高频相邻字节对，生成介于字符与整词之间的子词词表。',
    mechanism:
      '最初是一种数据压缩算法：扫描语料不断将最常相邻出现的字节对合并为新符号。相比按字符切分（序列过长）与按整词切分（词表过大且无法处理新词），Byte-level BPE 将高频词保留为单个 Token、低频词按常见子词切分（如 tokenization → token + ization），空格随子词保留保证可逆解码；底层预置全部 256 个基础字节，极生僻字符（如「龘」→ [0xE9, 0xBE, 0x98]）自动回退为 UTF-8 字节序列而不会出现未知词错误。',
    inProject: '详见第 01 章 1.2 节步骤 1 分词与词嵌入流程。',
    related: ['embedding', 'self-attention'],
  },
  {
    id: 'embedding',
    term: 'Embedding（词嵌入 / 词向量表）',
    aliases: ['Embedding'],
    category: 'general',
    oneLiner: '一张通过预训练学出的参数矩阵，按 Token ID 行号将离散整数映射为高维连续向量，使语义相近的 Token 在向量空间中彼此靠近。',
    mechanism:
      '词表 ID 只是不包含大小关系的索引编号。Embedding 矩阵形状为「词表大小 × 隐藏维度」（如 128K × 4096），每个 Token ID 对应其中固定一行。刚查出的 Embedding 仍是静态向量，需经过后续自注意力与 FFN 层才会融入具体上下文语境。',
    inProject: '详见第 01 章 1.2 节步骤 1；在 RAG 检索场景中，也会用专门训练的句向量 Embedding 模型将文本编码为向量存入向量库。',
    related: ['bpe-tokenization', 'self-attention'],
  },
  {
    id: 'softmax',
    term: 'Softmax（归一化指数函数）',
    aliases: ['Softmax'],
    category: 'general',
    oneLiner: '将一组任意实数得分经指数映射 e^x 并除以总和 Σe^x，平滑转换为总和为 100% 的概率或权重分布。',
    mechanism:
      '公式为 P(i) = e^(x_i) / Σ e^(x_j)。由于原始得分（注意力点积或输出 Logits）可能包含负数，先取 e^x 可保证各项为正、平滑放大分差且处处可导。在 Transformer 中它出现两次：一次在注意力层将缩放点积转为注意力权重，另一次在输出层将全词表 Logits 转为下一个 Token 的概率分布。',
    inProject: '详见第 01 章 1.2 节步骤 4（因果自注意力）与步骤 8（全词表采样）。',
    related: ['temperature', 'self-attention'],
  },
  {
    id: 'ffn',
    term: 'FFN（前馈神经网络）',
    aliases: ['FFN', '前馈神经网络'],
    category: 'general',
    oneLiner: '紧跟在多头自注意力之后的逐 Token 非线性变换模块，通常占据 Transformer 层的主体参数量。',
    mechanism:
      '自注意力负责在 Token 之间交换上下文信息，FFN（Feed-Forward Network）则对每个 Token 的隐藏状态独立做非线性加工。经典 Transformer 先升维约 4 倍再经激活函数降回原维度；现代大模型普遍采用 SwiGLU（门控、升维、降维三组矩阵）。',
    inProject: '详见第 01 章 1.2 节步骤 7；第 04 章的 Sparse MoE 正是将单个稠密 FFN 拆分为多个专家子网络按需激活，以降低单步推理计算量。',
    related: ['self-attention'],
  },
  {
    id: 'temperature',
    term: 'Temperature（采样温度 T）',
    aliases: ['Temperature'],
    category: 'general',
    oneLiner: '在全词表 Softmax 前缩放 Logits（Logit ÷ T）的超参数，用于调节输出分布的确定性与多样性。',
    mechanism:
      'T < 1 时分差被拉大，概率更集中在高分 Token；T > 1 时分差被压平，长尾候选概率迅速上升（通常需配合 Top-p 核采样或 Top-k 截断长尾以防输出乱码）；T = 0 时退化为贪心解码（argmax），输出确定可复现，但并不会消除模型本身的事实性错误（幻觉）。',
    inProject: '详见第 01 章 1.2 节步骤 8 采样实验与章末问答。',
    related: ['softmax'],
  },
  {
    id: 'rope',
    term: 'RoPE（旋转位置编码）',
    aliases: ['RoPE', '旋转位置编码'],
    category: 'general',
    oneLiner: '不在输入端叠加位置向量，而是在每层点积前按位置编号对 Q 和 K 做二维旋转，使注意力点积自然编码相对位置差。',
    mechanism:
      '将 Q、K 每 2 个维度分为一组二维坐标，并分配从高频到低频递减的旋转角频率 θᵢ；在位置 m 处旋转 mθᵢ，V 保持不旋转。计算 Q_m · K_n 时，绝对位置偏移相减抵消，点积同时由语义方向与相对距离 (m − n) 共同决定。注意当序列超长、远距离回看的相对距离 (m − n) 超出训练窗口时，原生 RoPE 的低频相对转角同样未在训练期见过，实际扩展至 128K～1M 需配合位置插值（PI）、NTK-aware 或 YaRN 频率缩放与继续训练。',
    inProject: '详见第 01 章 1.4 节绝对位置编码与 RoPE 对比。',
    related: ['self-attention', 'flash-attention'],
  },
  {
    id: 'decoder-only',
    term: 'Decoder-only（仅解码器架构）',
    aliases: ['Decoder-only'],
    category: 'general',
    oneLiner: '舍弃原始 Transformer 的编码器与交叉注意力，仅保留带因果掩码的解码器统一堆叠的架构路线。',
    mechanism:
      '在 Softmax 前将注意力分数矩阵上三角置为 −∞，使每个 Token 只访问左侧历史，兼顾训练期整句并行与推理期自回归生成及 KV Cache 复用。全部参数集中在单一结构中，在规模化预训练下展现出最强的通用能力。',
    inProject: 'GPT、Claude、Gemini、DeepSeek、LLaMA、Qwen 均采用此架构，详见第 01 章 1.5 节。',
    related: ['self-attention', 'kv-cache'],
  },
  {
    id: 'cross-entropy-loss',
    term: '交叉熵损失（Cross-Entropy Loss）',
    aliases: ['交叉熵 Loss', '交叉熵损失', '损失函数'],
    category: 'general',
    oneLiner: '语言模型预训练的核心目标函数，公式为 −ln(P)（自然对数），用于度量模型分配给真实目标词的概率偏差。',
    mechanism:
      '对目标词预测概率为 P 时，损失为 −ln(P)：P = 0.56 时损失约 0.580，P = 0.22 时约 1.514，P 降至 0.01 时飙升至 4.605（真实 5 万词表随机初始化损失约 ln(50000) ≈ 10.8）。低概率误判时的非线性重罚会结合 Softmax 产生清晰梯度，推动早期参数快速收敛。',
    inProject: '详见第 02 章 2.1 节预训练四步闭环。',
    related: ['gradient-descent', 'softmax'],
  },
  {
    id: 'gradient-descent',
    term: '梯度下降与学习率（Gradient Descent）',
    aliases: ['梯度下降', '学习率', 'Learning Rate'],
    category: 'general',
    oneLiner: '在反向传播算出各参数梯度后，沿负梯度方向按学习率步长更新模型参数的优化步骤。',
    mechanism:
      '梯度 ∇ 指向损失上升最快的方向，因此沿 −∇ 更新可使损失下降。学习率（lr）控制单步更新幅度：过大易震荡发散，过小则收敛缓慢。现代大模型预训练普遍采用 AdamW 优化器，并配合「前期学习率预热（Warmup）+ 中后期余弦衰减（Cosine Decay）」调度策略。',
    inProject: '详见第 02 章 2.1 节预训练四步闭环与章末问答。',
    related: ['cross-entropy-loss', 'vanishing-gradient'],
  },
  {
    id: 'scaling-laws',
    term: 'Scaling Laws（规模法则）',
    aliases: ['Scaling Laws', '规模法则'],
    category: 'general',
    oneLiner: '模型预训练交叉熵损失随参数量 N、训练 Token 数 D 与总计算量 C 呈平滑幂律下降的经验规律。',
    mechanism:
      '稠密 Transformer 预训练计算量近似满足 C ≈ 6ND。2022 年 Chinchilla 研究指出固定训练算力下的最优配比约 20 Tokens / 参数；2024 年后，为压低线上高频推理显存与算力成本，中小尺寸模型（如 Llama 3 8B）普遍采用面向推理成本优化的过训练（训练 15T+ Token）。',
    inProject: '详见第 02 章 2.2 节与第 04 章 Test-Time Scaling 第二条曲线。',
    related: ['chinchilla', 'test-time-compute'],
  },
  {
    id: 'chinchilla',
    term: 'Chinchilla 法则',
    aliases: ['Chinchilla'],
    category: 'general',
    oneLiner: 'DeepMind 于 2022 年提出的训练计算最优配比结论：训练 Token 数应约为模型参数量的 20 倍。',
    mechanism:
      '该研究指出早期超大模型（如 Gopher 280B 与 GPT-3 175B 均仅训练 300B Token）严重欠训练；在同等训练算力下，70B 参数配合 1.4T Token 的 Chinchilla 显著击败参数量为其 4 倍的 Gopher 与 2.5 倍的 GPT-3。',
    inProject: '详见第 02 章 2.2 节 Chinchilla 配比对照。',
    related: ['scaling-laws'],
  },
  {
    id: 'in-context-learning',
    term: 'In-Context Learning（上下文学习 / ICL）',
    aliases: ['In-Context Learning', 'ICL', '上下文学习'],
    category: 'general',
    oneLiner: '冻结模型权重不做梯度更新，仅通过在输入提示词中提供少量示例，让模型在单次前向计算中归纳模式并完成新任务。',
    mechanism:
      '在 GPT-3（175B）规模下成为主流任务适配范式。相比任务微调具备零训练启动、秒级迭代的优势，但示例每轮都会占用上下文窗口与输入 Token 成本。',
    inProject: '详见第 02 章 2.3 节 GPT-1 到 GPT-3 范式演进。',
    related: ['scaling-laws'],
  },
  {
    id: 'sft',
    term: 'SFT（监督微调）',
    aliases: ['SFT', '监督微调'],
    category: 'general',
    oneLiner: '使用高质量“提示词 → 理想回答”示范对话微调基座模型，建立指令遵循与多轮对话格式。',
    mechanism:
      '沿用预训练的交叉熵损失预测下一个 Token，但训练语料替换为精选问答示范（通常仅对回答部分计算损失），快速将文本续写基座转化为对话助手。',
    inProject: '详见第 03 章 3.1 节 RLHF 三步对齐。',
    related: ['rlhf', 'dpo'],
  },
  {
    id: 'rlhf',
    term: 'RLHF（基于人类反馈的强化学习）',
    aliases: ['RLHF'],
    category: 'general',
    oneLiner: '通过“SFT 监督微调 → 奖励模型偏好打分 → PPO 强化学习”三阶段，将基座模型对齐为有用、诚实、安全的对话助手。',
    mechanism:
      'SFT 建立指令与对话格式；基于人类对候选回答的优劣排序训练奖励模型（RM）；再用 PPO 在冻结参考模型的 KL 散度惩罚约束下优化策略，防止奖励劫持（Reward Hacking）。',
    inProject: '详见第 03 章 3.1 节 RLHF 三步对齐。',
    related: ['sft', 'dpo', 'grpo', 'rlvr'],
  },
  {
    id: 'dpo',
    term: 'DPO（直接偏好优化）',
    aliases: ['DPO'],
    category: 'general',
    oneLiner: '通过数学化简省去独立的奖励模型与价值模型（Critic），直接用提前准备好的好/差回答对微调策略的对齐算法。',
    mechanism:
      '显存里只需维护 1 个可训练的策略模型和 1 个冻结参考模型，在静态偏好对上提高好回答概率、压低差回答概率，训练稳定性接近普通微调，推动了开源对话对齐模型普及。',
    inProject: '详见第 03 章 3.2 节后训练算法演进。',
    related: ['rlhf', 'grpo'],
  },
  {
    id: 'grpo',
    term: 'GRPO（组相对策略优化）',
    aliases: ['GRPO'],
    category: 'general',
    oneLiner: '对同一提示词生成一组回答，拿组内平均分当基准线，从而省去可训练价值模型（Critic）的在线强化学习算法。',
    mechanism:
      '2024 年由 DeepSeek 在 DeepSeekMath 提出并在 DeepSeek-R1 中规模化验证。算法本身与打分方式解耦，既可配合奖励模型（ORM/PRM），也可在数学与代码任务上对接零显存的规则验证器（RLVR）。',
    inProject: '详见第 03 章 3.2 节与第 04 章 4.2 节推理缩放图解。',
    related: ['rlhf', 'dpo', 'rlvr'],
  },
  {
    id: 'flash-attention',
    term: 'FlashAttention',
    aliases: ['FlashAttention'],
    category: 'general',
    oneLiner: '通过片上高速缓存（SRAM）分块计算与在线 Softmax，不在主显存（HBM）里存下完整的 N×N 中间矩阵，将额外注意力显存从 O(N²) 压到 O(N) 的精确注意力算法。',
    mechanism:
      '标准注意力受限于慢速主显存 HBM 的来回搬运与 N×N 矩阵显存占用。FlashAttention 在高速片上 SRAM 内分块算完并直接写回最终输出，仅在 HBM 额外保存长度 N 的归一化统计量（FlashAttention-2 合并为单条 logsumexp 向量），数学结果严格等价，在训练与长序列预填充阶段通常提速 2～4 倍（计算量仍为 O(N²)）。',
    inProject: '详见第 03 章 3.3 节 FlashAttention 实验图解。',
    related: ['self-attention', 'rope'],
  },
  {
    id: 'sparse-moe',
    term: 'Sparse MoE（稀疏混合专家）',
    aliases: ['Sparse MoE', 'MoE'],
    category: 'general',
    oneLiner: '将前馈网络拆分为多个并行专家子网络，每个 Token 仅由门控网络激活少数专家参与计算，其余专家跳过。',
    mechanism:
      '解耦「总参数容量」与「单 Token 计算量」。例如 DeepSeek-V3 总参 671B，每个 MoE 层含 1 个共享专家和 256 个路由专家，每 Token 仅激活共享专家加 Top-8 路由专家（共约 37B），并通过无辅助损失的动态偏置调整维持负载均衡。',
    inProject: '详见第 04 章 4.1 节 Sparse MoE 路由示意。',
    related: ['mla', 'kv-cache'],
  },
  {
    id: 'mla',
    term: 'MLA（多头潜在注意力）',
    aliases: ['MLA', 'Multi-head Latent Attention'],
    category: 'general',
    oneLiner: '将 K、V 联合下投影为低秩潜在向量并搭配解耦 RoPE 写入 KV Cache，推理期借助矩阵吸收大幅降低显存占用的注意力结构。',
    mechanism:
      'DeepSeek-V2/V3 在每层为每个 Token 仅缓存 512 维 KV 潜在向量与 64 维解耦 RoPE Key（共 576 维，等价约 2.25 组 KV 头的 GQA，不到同等 128 头 MHA 的 2%）；DeepSeek-V2 论文报告整网相对上代 DeepSeek 67B 减少 93.3% 的 KV Cache 占用，推理时将上投影矩阵吸收到 Query 与输出权重中直接计算。',
    inProject: '详见第 04 章 4.1 节 MHA → GQA → MLA 显存压缩对照。',
    related: ['kv-cache', 'sparse-moe'],
  },
  {
    id: 'rlvr',
    term: 'RLVR（基于可验证奖励的强化学习）',
    aliases: ['RLVR'],
    category: 'general',
    oneLiner: '使用数学答案校验、编译或单元测试等确定性验证器提供客观奖励，用于强化多步推理能力的训练范式。',
    mechanism:
      '相比易受奖励黑客干扰的主观奖励模型，确定性验证器能提供高信噪比反馈，推动模型在在线强化学习中习得长思维链分解、自我验证与回溯。生产模型（如 DeepSeek-R1）在后续阶段仍会结合偏好奖励模型补齐通用对话与安全对齐。',
    inProject: 'DeepSeek-R1 等推理模型的核心推理强化手段，详见第 04 章 4.2 节。',
    related: ['grpo', 'test-time-compute'],
  },
  {
    id: 'test-time-compute',
    term: 'Test-Time Compute（测试时计算扩展）',
    aliases: ['Test-Time Compute', 'Test-Time Scaling'],
    category: 'general',
    oneLiner: '在推理阶段按任务难度分配更多思考 Token 与计算预算，通过展开长思维链推演与自我验证换取高难题准确率提升。',
    mechanism:
      '在预训练公开语料增速放缓后开辟了推理期扩展维度：简单问题保持低延迟直接作答，复杂推理题展开数千至上万 Token 推演验证，并延伸到多轮调用工具的现代 Agent。',
    inProject: '详见第 04 章 4.2 节测试时扩展与实测演进对照。',
    related: ['rlvr', 'scaling-laws'],
  },
  {
    id: 'normalize-messages-for-api',
    term: 'normalizeMessagesForAPI（请求前消息规范化）',
    aliases: ['normalizeMessagesForAPI'],
    category: 'claude-code',
    oneLiner: 'Claude Code 在每次调用模型 API 前执行的防御层函数，将内部会话记录校验、合并并修复为合法的 API 消息序列。',
    mechanism:
      '依次过滤纯界面虚拟消息（isVirtual）与内部 tool_reference 标记，重排附件并归并相邻 <system-reminder>，合并同一次流式并行工具响应拆出的同 message.id 分裂消息，按目标模型剥离不兼容的 thinking 块与曾触发超限错误的媒体块，并为中断遗留的孤立 tool_use 自动补上合成错误 tool_result。',
    inProject: '详见第 07 章 7.4 节消息规范化与格式校验，用于彻底避免中断、恢复与跨模型切换触发 HTTP 400 错误。',
    sourceRef: 'src/utils/messages.ts',
    related: ['autocompact', 'deep-freeze'],
  },
  {
    id: 'token-count-with-estimation',
    term: 'tokenCountWithEstimation（基于服务端锚点的增量 Token 估算）',
    aliases: ['tokenCountWithEstimation'],
    category: 'claude-code',
    oneLiner: '不发起额外网络请求，以上一次服务端返回的精确 usage 为基准锚点、仅对后续新增消息按字符折算的上下文用量估算函数。',
    mechanism:
      '从消息末尾向前找到最近一条带服务端 usage 的回复（自动向前跳过同一次响应拆出的同 message.id 分裂项），以其精确 Token 数为锚点，仅对锚点之后新增的少量工具结果按自然语言约 4 字符/Token、密集 JSON 与代码约 2 字符/Token 做保守折算。',
    inProject: '详见第 07 章 7.3 节 Token 估算与上下文预算，零网络延迟下可将估算误差控制在 5% 以内。',
    sourceRef: 'src/utils/tokens.ts',
    related: ['autocompact', 'task-budget'],
  },
  {
    id: 'prompt-cache-break-detection',
    term: 'promptCacheBreakDetection（前缀缓存失效诊断）',
    aliases: ['promptCacheBreakDetection'],
    category: 'claude-code',
    oneLiner: '通过请求前后两阶段哈希快照对比，在线监测并自动归因前缀缓存命中率骤降原因的诊断机制。',
    mechanism:
      '请求前记录系统提示词哈希、逐个工具 Schema 哈希、请求头列表与 TTL 配置；响应返回后若 cache_read_input_tokens 较上轮下降超过 5% 且减少至少 2,000 Token，自动对比快照归因为缓存 TTL 过期、客户端字段/工具变更或服务端主动驱逐。',
    inProject: '详见第 07 章 7.2 节前缀缓存与命中率优化。',
    sourceRef: 'src/services/api/promptCacheBreakDetection.ts',
    related: ['kv-cache', 'dynamic-boundary'],
  },
  {
    id: 'constrained-decoding',
    term: '约束解码（Constrained Decoding）',
    aliases: ['约束解码', 'Constrained Decoding', 'Structured Outputs'],
    category: 'general',
    oneLiner: '推理引擎在每步 Softmax 采样前，通过 Logits Masking 将违反目标语法的候选 Token 的 Logit 置为 −∞，从算法层面确保输出符合 Schema 格式。',
    mechanism:
      '服务端将目标 JSON Schema 编译为语法状态机或上下文无关文法（CFG）解析器，每生成一个 Token 前校验词表：合法 Token 保留原 Logit，违规 Token 置为 −∞（经 Softmax 后概率归零）。它只保证输出格式合法，不保证填入的语义内容正确。',
    inProject: '详见第 04 章 4.3 节工具调用稳定输出机制。',
    related: ['softmax', 'decoder-only'],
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

export const GLOSSARY_MATCH_REGEX = new RegExp(
  `(?<![A-Za-z0-9_-])(${allAliases.map(escapeRegExp).join('|')})(?![A-Za-z0-9_-])`,
  'g',
);

export function resolveGlossaryId(matchedText: string): string | undefined {
  return aliasToId.get(matchedText);
}
