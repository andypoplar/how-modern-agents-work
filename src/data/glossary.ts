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
    oneLiner: '把历史词已算好的 K、V 向量缓存在显存里，单轮生成时每步只算 1 个新词，多轮对话时还能直接跳过未变输入前缀的 Prefill 计算。',
    mechanism:
      '单轮生成中，Prefill 阶段 1 遍算完所有输入词后将它们的 K、V 存入显存，后续 Decode 每吐 1 个新词只需算该词的 Q/K/V 并查表复用历史缓存，避免从头重算整篇文章。跨轮场景（Prompt Cache）下，推理引擎按严格顺序（tools → system → messages）逐字节比对请求前缀，只要前缀任意位置改动 1 字节，其后的缓存就会失效并重新执行 Prefill。',
    inProject:
      '第 01 章讲清了 KV Cache 在 Prefill/Decode 阶段的作用；第 07 章（上下文工程）拆解了 Claude Code 静态/动态边界与 DeepSeek Harness 尾部增量补丁如何守护跨轮缓存命中率。',
    sourceRef: 'Claude Code: src/services/api/claude.ts · DeepSeek: packages/core/system-prompt/src/index.ts',
    interviewTip:
      '上下文工程的核心矛盾就是“既要控制窗口长度，又不能随意改动前缀打碎 KV Cache”。',
    related: ['prefill-decode', 'dynamic-boundary', 'microcompact', 'compaction-basic'],
  },
  {
    id: 'prefill-decode',
    term: 'Prefill 与 Decode（预填充与解码）',
    aliases: ['Prefill', 'Decode', '预填充'],
    category: 'general',
    oneLiner: '大模型推理的两个物理阶段：Prefill 一次性并行算完所有输入词（只跑 1 遍），Decode 必须逐词串行吐出所有输出词（吐 N 个词跑 N 遍）。',
    mechanism:
      'Prefill 阶段 GPU 只需把整套模型权重从显存读取 1 遍，就能并行算完上千个输入 Token 并写入初始 KV Cache，算力利用率极高；Decode 阶段即便有 KV Cache 免去重算历史词，每吐 1 个新词仍须完整读取 1 遍模型权重与历史缓存，受限于显存带宽，因此单个输出 Token 成本通常是输入的 3～5 倍。',
    inProject:
      '第 01 章 1.2 节拆解了 Prefill / Decode 与输出定价差异的底层原因；第 07 章围绕 Prefill 缓存复用展开上下文成本控制。',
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
    term: 'Microcompact（细粒度工具结果压缩）',
    aliases: ['Microcompact', 'cache_edits'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 3 级压缩机制：不调模型摘要，直接清理陈旧工具输出，并区分冷热缓存采用两种执行路径。',
    mechanism:
      '在冷缓存场景（超过时间间隔、服务端缓存大概率已过期）采用时间触发本地清理，直接将旧工具结果替换为占位符；在热缓存场景绝不修改本地消息体，而是向 API 发送 cache_edits 指令块并在 addCacheBreakpoints() 中钉住位置，由服务端在保留前缀的前提下执行定向清除。',
    inProject:
      '同时在 API 层还支持 context_management.edits（clear_tool_uses_20250919），并设置至少释放 140K Token 的 clear_at_least 门槛，避免为了清掉少量内容而得不偿失地打碎缓存。',
    sourceRef: 'src/services/compact/microCompact.ts:257-426 · src/services/compact/apiMicrocompact.ts:37-140',
    related: ['kv-cache', 'context-collapse', 'autocompact'],
  },
  {
    id: 'context-collapse',
    term: 'Context Collapse（投影折叠）',
    aliases: ['Context Collapse'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 4 级压缩机制：在不改写原始消息数组的前提下，通过读时投影将早期对话段折叠为轻量摘要视图。',
    mechanism:
      '作为按需开启的投影层运行在 Autocompact 之前：当上下文水位逼近高阈值（约 90%）时提交折叠段，约 95% 触发阻塞保护；且在启用时会抑制常规 Autocompact（约 93% 阈值），避免两套压缩机制在同一轮发生竞态。',
    inProject:
      '当遇到 413 prompt_too_long 且仍有已暂存的折叠段未提交时，query() 会优先在无工具恢复分支中执行 collapse 排水，而不是直接动用成本更高的全量摘要。',
    sourceRef: 'src/services/contextCollapse/index.ts:45-73 · src/query.ts:627-648',
    related: ['microcompact', 'autocompact', 'reactive-compact'],
  },
  {
    id: 'autocompact',
    term: 'Autocompact（自动全量压缩）',
    aliases: ['Autocompact', 'AUTOCOMPACT_BUFFER_TOKENS'],
    category: 'claude-code',
    oneLiner: 'Claude Code 第 5 级主动压缩：在窗口预留 13,000 Token 缓冲区触发全量摘要，并带连续失败 3 次熔断保护。',
    mechanism:
      '首先尝试 Session Memory Compact（复用后台维护的 summary.md，免去一次摘要模型调用）；不可用时回退到 Fork 子 Agent 生成 9 段结构化摘要，剥离 <analysis> 草稿只留 <summary>。若摘要请求本身遇到超长错误，通过 truncateHeadForPTLRetry 最多截断头部重试 3 次；连续失败达到 MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES（3 次）则熔断跳过，防止死循环烧费。',
    inProject:
      '压缩完成后由 compactConversation 与 runPostCompactCleanup 恢复最近读取的前 5 个文件（单文件上限 5,000 Token）与已激活技能（上限 25,000 Token），确保模型不会忘记当前工作现场。',
    sourceRef: 'src/services/compact/autoCompact.ts:62, 99, 291 · src/services/compact/compact.ts:126-134, 411',
    related: ['session-memory-compact', 'reactive-compact', 'task-budget'],
  },
  {
    id: 'session-memory-compact',
    term: 'Session Memory Compact',
    aliases: ['Session Memory Compact'],
    category: 'claude-code',
    oneLiner: 'Autocompact 的快速通道：直接复用会话后台持续维护的 summary.md，跳过额外的大模型摘要调用。',
    mechanism:
      '通过 calculateMessagesToKeepIndex 与 adjustIndexToPreserveAPIInvariants 计算保留区边界（确保不把同一轮的 tool_use 和 tool_result 切开），将早于该边界的历史直接替换为现成的会话摘要文档，既降低压缩延迟又省掉摘要生成费用。',
    inProject:
      '在 shouldUseSessionMemoryCompaction() 条件满足时优先接管 Autocompact；若摘要文件尚未就绪或校验不通过，自动回落至常规摘要模型路径。',
    sourceRef: 'src/services/compact/sessionMemoryCompact.ts:234, 326, 405, 516',
    related: ['autocompact', 'context-collapse'],
  },
  {
    id: 'reactive-compact',
    term: 'Reactive Compact（反应式应急压缩）',
    aliases: ['Reactive Compact', 'reactiveCompactOnPromptTooLong'],
    category: 'claude-code',
    oneLiner: '当模型 API 已经返回 413 prompt_too_long 错误时的最后兜底压缩机制。',
    mechanism:
      '在 query() 流式阶段对 413 错误执行错误扣留（Withholding），进入无工具恢复分支后，若 Context Collapse 排水仍无法解决，则调用 reactiveCompactOnPromptTooLong 触发应急压缩，随后通过 Continue Site 回到循环顶部重新发起推理请求。',
    inProject:
      '用于兜底估算偏差或单轮超大工具输出绕过前置预算线导致的硬超限场景，避免直接把 413 抛给终端用户导致会话中断。',
    sourceRef: 'src/services/compact/reactiveCompact.ts:14 · src/query.ts:1396-1480',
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
      '外部服务只需按统一协议暴露工具列表、参数结构和调用接口，Agent 宿主就能像调用内置工具一样接管它们。本地工具通常走标准输入输出（stdio），远程服务走 HTTP / SSE / WebSocket，并配合 OAuth 完成授权。',
    inProject:
      'Claude Code 用 MCPTool 代理接入 7 种传输（8 种服务端配置）与 7 层配置作用域；DeepSeek Harness 用 mcp-client 统一命名为 mcp__<本地名>__<工具名>，并补齐了按需加载、指数退避重连与凭据脱敏。',
    sourceRef: 'Claude Code: src/services/mcp/ · DeepSeek: packages/mcp/mcp-client/',
    related: ['defer-loading', 'ptc', 'seam-decoupling'],
  },
  {
    id: 'defer-loading',
    term: 'SearchExtraTools / ExecuteExtraTool（本机按需发现）',
    aliases: ['SearchExtraTools', 'ExecuteExtraTool', 'defer_loading'],
    category: 'claude-code',
    oneLiner: '默认不把非核心工具放进请求的 tools 数组，模型先搜索再经另一个工具执行，从而稳住 tools 前缀。',
    mechanism:
      '默认模式 tst 下，不在 CORE_TOOLS、也没有 alwaysLoad 的工具不进入 API 的 tools 数组。模型调用 SearchExtraTools（select:、关键词、+前缀、discover:），再用 ExecuteExtraTool 带上 tool_name 和 params 执行。发现结果不再写回 tools 数组。',
    inProject:
      '这份源码已经去掉 defer_loading 和 tool_reference。ENABLE_SEARCH_EXTRA_TOOLS=false 或 CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS 时进入 standard，全部内联。设为 auto 时，推迟工具的 token 达到窗口的 10% 才搜索。',
    sourceRef: 'src/Tool.ts · src/services/api/claude.ts · src/utils/searchExtraTools.ts',
    related: ['mcp', 'kv-cache'],
  },
  {
    id: 'fail-closed',
    term: 'fail-closed（默认收紧安全原则）',
    aliases: ['fail-closed'],
    category: 'general',
    oneLiner: '在没明确证明“安全”之前，一律按最保守的方式处理——宁可多拦截一次，也不放过一次风险。',
    mechanism:
      '面对工具并发和权限判断时，遗漏标注的代价是不对称的：把只读工具当成写工具只是多弹一次确认或慢一点，把写工具误当成只读工具却可能并发写坏文件。因此缺省配置必须默认“不可并发、需要鉴权、不自动放行”。',
    inProject:
      'Claude Code 的 TOOL_DEFAULTS 默认 isConcurrencySafe 与 isReadOnly 均为 false；DeepSeek Harness 只有工具显式返回严格 true 才允许并发，未声明或分类异常一律按独占屏障串行执行。',
    sourceRef: 'Claude Code: src/Tool.ts:768 · DeepSeek: packages/core/tools/src/pipeline.ts:170',
    related: ['exclusive-barrier', 'tools-guard'],
  },
  {
    id: 'ptc',
    term: 'PTC（Programmatic Tool Calling）',
    aliases: ['PTC', 'run_code'],
    category: 'deepseek-harness',
    oneLiner: '不让模型一轮一轮反复调工具，而是直接写一段沙箱代码，把批量查询、循环过滤和汇总一次跑完。',
    mechanism:
      '切换为 PTC 根注册表后，模型眼里只剩一个 run_code 入口，原本几十个工具自动变成沙箱里的 TypeScript SDK 函数（如 tools.read、tools.mcp__*）。中间几十万字原始数据全留在沙箱内存里用完即丢，只有显式调用 inspect() 打印出的精炼结果才会进对话历史。',
    inProject:
      'DeepSeek Harness 在不改一行工具代码的前提下，通过 ctx.tools.setRoot() 就能在 Native 与 PTC 之间一键切换，且沙箱里每次 tools.* 子调用照样回宿主走完审批、硬守卫与并发屏障。',
    sourceRef: 'packages/core/tool-registry-ptc/src/index.ts · packages/ptc-runtime/ptc-runtime-node/',
    related: ['scoped-repl', 'workflow-ptc', 'tools-guard'],
  },
  {
    id: 'tool-step',
    term: 'ToolStep（单步工具快照）',
    aliases: ['ToolStep'],
    category: 'deepseek-harness',
    oneLiner: '每轮发请求前给当前可见工具拍一张对象快照，防止模型思考期间插件热更新导致“旧参数打到新工具上”。',
    mechanism:
      '发起模型调用前调用 ToolStep.capture() 锁住本步所有工具的实例引用；模型返回 tool_call 时用严格引用相等（===）校验该工具是不是拍照时那同一个对象。若思考途中被替换或卸载，本步直接安全返回 UNKNOWN_TOOL，等下一步按新定义重试。',
    inProject:
      '整个类仅 47 行代码，是热插拔微内核里保证工具调用一致性的关键小机关。',
    sourceRef: 'packages/core/tools/src/step.ts:15-47',
    related: ['cordis', 'ptc'],
  },
  {
    id: 'seam-decoupling',
    term: '三角 Seam 解耦（接口 / 后端 / 工具三分）',
    aliases: ['三角 Seam', 'Seam'],
    category: 'deepseek-harness',
    oneLiner: '把“接口规范、干活后端、给模型用的工具”拆成三类独立插件，换掉底层后端就能让所有工具零改动切到沙箱或远端 SSH。',
    mechanism:
      'Definition 只定义服务接口和错误码（如 ctx.fs、ctx.shell）；Provider 负责实现并可整套替换（本机 local、沙箱 sandbox、远端 ssh）；Consumer（如 read、edit、bash）只面向接口编程，严禁直接调用 node:fs 或 child_process。',
    inProject:
      '部署配置中把 fs-local 换成 fs-ssh，上层全部文件与终端工具立刻在远端主机协同工作，且可叠加旁路策略插件（如 fs-observation-policy 实现“先读才能改”）。',
    sourceRef: 'packages/fs/README.zh.md · packages/shell/README.zh.md',
    related: ['cordis', 'mcp'],
  },
  {
    id: 'tools-guard',
    term: 'ctx.tools.guard()（一票否决硬守卫）',
    aliases: ['ctx.tools.guard()', 'ctx.tools.guard'],
    category: 'deepseek-harness',
    oneLiner: '排在权限审批之后的同步一票否决检查：只允许拦住调用，不允许任何插件或免审模式把它翻盘放行。',
    mechanism:
      '守卫函数只能返回 undefined（不反对）或拒绝理由字符串（直接拦死），根本没有“允许”这个返回值。哪怕用户开启了自动免审把 tools/pre-execute 全改成了 allow，硬守卫依然一票否决。',
    inProject:
      '典型用法：子 Agent 调用 structured_output 交完最终结果后，用 guard 立刻锁死同轮后续排队的 bash 等工具，防止多跑副作用。',
    sourceRef: 'packages/core/tools/src/index.ts:583-595 · packages/subagent/subagent/src/structured.ts:123',
    related: ['fail-closed', 'ptc'],
  },
  {
    id: 'exclusive-barrier',
    term: '独占屏障（Barrier）',
    aliases: ['独占屏障', 'Barrier'],
    category: 'general',
    oneLiner: '批量工具调度中的状态分界线：写文件或改环境等独占操作必须等前面并发读取全部结束、自己单独跑完后，才放行后面的新读取。',
    mechanism:
      '调度器无法凭空猜出后面的 read 或 grep 是否依赖前面的 write 或 git checkout。因此把连续并发安全工具聚成组并发，一旦遇到写操作就立起屏障：先等前一组按序提交完毕，再单独执行写操作，最后才开启新一组并发。',
    inProject:
      'Claude Code 用 partitionToolCalls 按顺序分批，DeepSeek Harness 在 batch.ts 中结合上限 10 的滑动并发池与队头保序提交实现同一套强一致语义。',
    sourceRef: 'Claude Code: src/services/tools/toolOrchestration.ts:106 · DeepSeek: packages/core/tools/src/batch.ts:139-218',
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
    term: 'workflow-ptc（动态代码工作流）',
    aliases: ['workflow-ptc'],
    category: 'deepseek-harness',
    oneLiner: '复用 PTC 沙箱底座，让模型写一段 JS 脚本把几十上百个子 Agent 编排成大规模并发或分阶段流水线。',
    mechanism:
      '通过 workflow 工具提供 5 个编排原语：agent() 派发受管子 Agent（支持 Schema 结构化输出校验，单点失败返回 null 不拖垮整条链）、parallel() 并发派发（单次上限 4096）、pipeline() 流水线推进、phase()/log() 仅向界面汇报进度不污染父上下文。',
    inProject:
      '总派发上限 1,000 个子 Agent，并发数默认按 CPU 核数解析，中止时一键清理沙箱进程和全部在途子 Agent。',
    sourceRef: 'packages/workflow/workflow-ptc/README.zh.md',
    related: ['ptc', 'scoped-repl'],
  },
  {
    id: 'memory-md',
    term: 'MEMORY.md（记忆入口索引）',
    aliases: ['MEMORY.md'],
    category: 'claude-code',
    oneLiner: 'Claude Code 记忆目录的入口文件。truncateEntrypointContent 按 200 行和 25_000 字节截断。',
    mechanism:
      'MAX_ENTRYPOINT_LINES = 200，MAX_ENTRYPOINT_BYTES = 25_000。超出时附带警告，说明索引只加载了一部分。主题正文在同目录的其他 Markdown 文件里。',
    inProject:
      '正文在同目录的其他 Markdown。startRelevantMemoryPrefetch 受 tengu_moth_copse 控制，默认关闭。',
    sourceRef: 'src/memdir/memdir.ts:35-84',
    related: ['closed-taxonomy', 'forked-memory-extract'],
  },
  {
    id: 'closed-taxonomy',
    term: 'MEMORY_TYPES',
    aliases: ['MEMORY_TYPES'],
    category: 'claude-code',
    oneLiner: '记忆类型只有 user、feedback、project、reference。能从仓库、git 或 CLAUDE.md 推出来的内容不放进记忆。',
    mechanism:
      'feedback 要写 Why 和 How to apply。project 把相对日期写成绝对日期。reference 只记外部系统入口。parseMemoryType 遇到未知类型返回 undefined。',
    inProject:
      '这套分类规则直接写进系统提示词与后台提取指令，并可在团队模式下按类型分配私有或团队共享作用域。',
    sourceRef: 'src/memdir/memoryTypes.ts · src/memdir/memdir.ts',
    related: ['memory-md', 'forked-memory-extract'],
  },
  {
    id: 'forked-memory-extract',
    term: 'runForkedAgent（后台共享缓存提取）',
    aliases: ['runForkedAgent'],
    category: 'claude-code',
    oneLiner: '回合结束从 handleStopHooks 进入。runForkedAgent 共享父级 prompt cache，Edit 和 Write 只写 isAutoMemPath。',
    mechanism:
      '从 handleStopHooks 进入。主对话已经写过记忆时 hasMemoryWritesSince 跳过。否则 runForkedAgent 共享父级 prompt cache。进行中的提取把新回合放进 pendingContext。createAutoMemCanUseTool 放行 Read、Grep、Glob；Bash 只放行 isReadOnly；Edit 和 Write 只放行 isAutoMemPath。',
    inProject:
      '与技能系统的 fork 隔离模式共用底层子代理机制，共享前缀缓存能省掉绝大部分提取输入成本。',
    sourceRef: 'src/services/extractMemories/extractMemories.ts:120-508',
    related: ['closed-taxonomy', 'kv-cache'],
  },
  {
    id: 'skill-progressive',
    term: '技能目录（skill_listing / available_skills）',
    aliases: ['SkillTool', 'available_skills', 'skill_listing'],
    category: 'general',
    oneLiner: '先发技能名称和短说明。用户敲 /name 或模型调用技能工具时，再读正文。',
    mechanism:
      'Claude Code 的字符预算是 contextWindowTokens × 4 × SKILL_BUDGET_CONTEXT_PERCENT（0.01），单条描述上限 MAX_LISTING_DESC_CHARS = 1536。DeepSeek Harness 的目录在 available_skills 里，DEFAULT_CATALOG_DESCRIPTION_MAX_LENGTH = 500。',
    inProject:
      'Claude Code 的目录预算是 contextWindowTokens × 4 × 0.01，单条描述上限 MAX_LISTING_DESC_CHARS = 1536，按 agentId 只补发 skill_listing。DeepSeek Harness 把目录放进 available_skills，agent/pre-step 用 digest 比对，摘要没变不重发。',
    sourceRef: 'Claude Code: src/skills/loadSkillsDir.ts · DeepSeek: packages/skill/tool-skill/src/index.ts',
    related: ['disable-model-invocation', 'context-modifier', 'kv-cache'],
  },
  {
    id: 'context-modifier',
    term: 'contextModifier（执行上下文修改器）',
    aliases: ['contextModifier'],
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
      'DeepSeek Harness 的 session-query-sqlite 基于它为所有永不删改的原始 Session Log 建立全文索引，哪怕老会话被 /compact 压缩过，原始对话和报错仍可一字不落检索。',
    sourceRef: 'packages/session-query/session-query-sqlite/',
    related: ['session-query', 'append-only'],
  },
  {
    id: 'session-query',
    term: 'session-query（跨会话原始日志检索）',
    aliases: ['session-query'],
    category: 'deepseek-harness',
    oneLiner: '检索原始会话日志的服务。面向模型的五个工具在实验包里，默认组合不挂。',
    mechanism:
      '程序调用走 ctx.sessionQuery，全文索引在 session-query-sqlite。@deepseek-ai/dsh-tool-session-query 暴露 session_search、session_event_search、session_trace、session_event_trace、session_event_read。跨会话要求 cwd 相等，参数里没有 cursor 或 limit，maxSearchResults 默认 100。本包不截断；内联输出另挂 dsh-spill-policy。',
    inProject:
      '它补齐了内核不内置长期记忆库后的“精确回忆历史事实”能力，而主观偏好与知识图谱则留给外部 MCP 记忆服务按需挂载。',
    sourceRef: 'packages/session-query/ · packages/experimental/tool-session-query/',
    related: ['sqlite-fts5', 'seam-decoupling', 'spill-policy'],
  },
  {
    id: 'disable-model-invocation',
    term: 'disable-model-invocation（仅人触发保护）',
    aliases: ['disable-model-invocation'],
    category: 'general',
    oneLiner: '技能元数据里的安全开关：设为 true 后，高危技能不会出现在模型目录中，只能由用户手动输入 /name 触发。',
    mechanism:
      '像“发布上线”“清库重置”这类不可逆操作绝不能让模型看氛围自己自动触发。打开该开关后，系统直接把技能从模型可见目录里剔除，只有用户明确敲出 /技能名 时才由宿主把正文注入当前步。',
    inProject:
      'Claude Code 与 DeepSeek Harness 的技能系统均原生支持这一安全开关。',
    sourceRef: 'Claude Code: src/skills/loadSkillsDir.ts · DeepSeek: packages/skill/tool-skill/src/index.ts:196',
    related: ['skill-progressive'],
  },
  {
    id: 'preset-generation',
    term: 'Generation（agentPreset 挂载）',
    aliases: ['Generation', 'agentPreset'],
    category: 'deepseek-harness',
    oneLiner: '每个预设挂载是一个 Generation。已加入的 Agent 记在 users 上，users 没归零就不 dispose。',
    mechanism:
      '定义卸下时 generation.retired = true，collect 要等 users 归零。会话事件 agent-preset/selected 记下的是预设 id。进程重启后按当前声明重新挂载，不会把内存里的旧 Generation 带回来。',
    inProject:
      '由 packages/preset/agent-preset-registry 统一管理，派生子 Agent 时也可以直接按名选用指定预设。',
    sourceRef: 'packages/preset/agent-preset-registry/src/index.ts:32 · session.ts',
    related: ['skill-progressive', 'event-sourcing'],
  },
  {
    id: 'git-worktree',
    term: 'Git Worktree（工作树物理隔离）',
    aliases: ['Git Worktree', 'Worktree'],
    category: 'claude-code',
    oneLiner: '基于同一个 Git 仓库检出多个独立工作目录，让并行改代码的多个子代理各改各的副本，彻底杜绝写文件冲突。',
    mechanism:
      '相比整仓重新克隆，Git Worktree 共享底层 .git 对象库、仅创建独立的工作目录与分支。Claude Code 校验 slug 防路径穿越后在 .claude/worktrees/<slug>/ 建副本，对 node_modules 等大目录使用符号链接省空间；任务结束后通过 git diff 检查，无改动自动删除，有改动再交回合并。',
    inProject:
      '在 AgentTool 中传入 isolation: "worktree" 即可开启，是重度并行修改同一仓库时最彻底的物理隔离手段。',
    sourceRef: 'src/utils/worktree.ts',
    related: ['coordinator-mode', 'cas-task-board'],
  },
  {
    id: 'fork-subagent',
    term: 'Fork 子代理（热缓存共享派发）',
    aliases: ['Fork 子代理', 'CacheSafeParams', 'buildForkedMessages'],
    category: 'general',
    oneLiner: '让子代理精确继承父级的系统提示词、工具定义与历史前缀，只在末尾追加各自指令，从而直接命中父级留下的热 KV Cache。',
    mechanism:
      'spawn 从空白上下文启动，可以换 agentPreset。FORK_AGENT 和 subagent-fork-in-process 都让前缀与父级已完成内容一致，请求才能命中已有 prompt cache。',
    inProject:
      'Claude Code 靠复用已渲染系统提示词、统一占位 tool_result 与克隆 contentReplacementState 维持缓存一致；DeepSeek Harness 靠严格截断在父级上一个已完成轮次并禁止更换 agentPreset 实现逐字节前缀命中。',
    sourceRef: 'Claude Code: forkSubagent.ts:107-169 · DeepSeek: packages/subagent/subagent-fork-in-process/',
    related: ['kv-cache', 'anti-deadlock-pool'],
  },
  {
    id: 'coordinator-mode',
    term: 'Coordinator 模式（纯编排模式）',
    aliases: ['Coordinator 模式', 'Coordinator'],
    category: 'claude-code',
    oneLiner: '将主 Agent 限制为只分析、派活、综合与汇报的纯编排者，硬性剥离读写文件与命令执行工具。',
    mechanism:
      '如果协调器既能决策又能直接改文件，它往往会“自己顺手干了”而退化为串行单 Agent。剥离读写工具只留 Agent、SendMessage 和 TaskStop 后，迫使它并行调度 Worker，并强制要求消化研究结果后下发带精确行号的具体指令，严禁转发“based on your findings”。',
    inProject:
      '配合 Continue vs Spawn 决策矩阵：上下文高度重叠选 SendMessage 续聊，方向错误或验证他人代码则 Spawn 新 Worker 防认知锚定。',
    sourceRef: 'src/coordinator/coordinatorMode.ts',
    related: ['git-worktree', 'cross-session-authority'],
  },
  {
    id: 'cross-session-authority',
    term: '跨会话权限边界与不可豁免安全检查',
    aliases: ['跨会话权限洗白', 'safetyCheck', 'cross_session_messages_rule'],
    category: 'claude-code',
    oneLiner: '明确“另一个 Agent 会话发来的消息不等于真人用户授权”，堵死平级会话借刀越权与跨机提示注入传染。',
    mechanism:
      '跨会话消息到达后虽形似用户输入，但本质是另一个可能已被攻陷的模型发出的不可信输入：绝不能用来解开 Auto Mode 的 SOFT BLOCK，转发被拒动作更会直接判定为跨会话权限洗白拦截。出站发往另一台机器的 bridge: 消息则设有排在 bypassPermissions 之前的 safetyCheck（classifierApprovable: false），哪怕全自动免审模式也必须真人确认。',
    inProject:
      '由 SendMessageTool.ts:585 的出站守卫与 <cross_session_messages_rule> 入站规则共同构成 Agent Teams 的纵深安全边界。',
    sourceRef: 'packages/builtin-tools/src/tools/SendMessageTool/SendMessageTool.ts:585',
    related: ['coordinator-mode', 'fail-closed'],
  },
  {
    id: 'anti-deadlock-pool',
    term: '共享容量池“满额即拒防死锁”',
    aliases: ['ACTIVATION_LIMIT_REACHED', 'maxActiveSubagents'],
    category: 'deepseek-harness',
    oneLiner: '整棵代理树共享固定并发槽位，槽位用尽时直接返回拒绝错误而非排队等待，从根源避免父子嵌套环形死锁。',
    mechanism:
      '若 8 个槽位已满且允许排队，已占 1 槽的子代理 A 在等待派生孙子 B 完成才退出释放槽位，而 B 又在队列里等空槽位才能启动，就会形成死锁。立刻返回 ACTIVATION_LIMIT_REACHED 迫使模型复用现有子代理或先等待部分任务结算。',
    inProject:
      'DeepSeek Harness 默认配置 maxDepth = 1、maxActiveSubagents = 8，由 packages/subagent/subagent 统一准入管控。',
    sourceRef: 'packages/subagent/subagent/src/activation.ts:34 · index.ts:192',
    related: ['cold-resume', 'fork-subagent'],
  },
  {
    id: 'cold-resume',
    term: '单点冷恢复（Cold Resume）',
    aliases: ['单点冷恢复', '冷恢复'],
    category: 'deepseek-harness',
    oneLiner: '本地子代理干完退出内存释放资源后，后续收到消息时可直接依托事件日志原地复活该节点，无需唤醒整条父链。',
    mechanism:
      '因为每个本地子代理底层都是只追加的持久化 Session Log，退出内存进入冷状态后不占内存也不占容量槽；当树内任意成员再发 send_message 给它时，运行时只在树根下恢复这一个目标子代理继续对话，甚至允许在冷态先切换模型再唤醒。',
    inProject:
      '配合 8 槽共享容量池使用，让长期多角色协作既省资源又能随时找回原上下文续聊。',
    sourceRef: 'packages/subagent/subagent/README.zh.md:87-91',
    related: ['anti-deadlock-pool', 'event-sourcing'],
  },
  {
    id: 'cas-task-board',
    term: '双锁 CAS 共享任务板',
    aliases: ['expectedRevision', 'TEAM_TASK_STALE_REVISION', 'journal.transact'],
    category: 'deepseek-harness',
    oneLiner: '用“Promise 串行事务链 + 版本号乐观锁”双重防护，确保多队友同一毫秒抢领同一任务绝不互相覆盖。',
    mechanism:
      '第一层 journal.transact 将并发写入排成单行道顺序落盘；第二层要求认领时携带读取时的 expectedRevision 版本号，先抢到者版本号递增，后到者比对不匹配立刻收到 TEAM_TASK_STALE_REVISION 重读任务板改领其他任务。',
    inProject:
      '由 packages/team/agent-team 实现，同时搭配 blockedBy 前置依赖硬锁、自动环检测和 writeScopes 路径重叠预警。',
    sourceRef: 'packages/team/agent-team/src/journal.ts:45-55 · task-board.ts:129-134',
    related: ['git-worktree', 'event-sourcing'],
  },
  {
    id: 'goal-autonomy',
    term: 'Goal 自治循环与防失控保护',
    aliases: ['goal-round-driver', 'ScheduleWakeup', 'maxGoalRounds'],
    category: 'general',
    oneLiner: '让 Agent 在一轮结束后无需人工催促自动推进多轮长目标，同时严防死循环、草率认输和重启后半夜空烧额度。',
    mechanism:
      '核心难点不在“让它循环起来”，而在“什么时候该停、什么时候绝不能擅自重启”。必须同时解决客观验收、人工插队优先级、重启安全默认关闭与防无效短轮询。',
    inProject:
      'Claude Code 的 /goal 靠 Stop Hook 独立无工具裁判以 JSON Schema 判达成或 impossible，/loop 靠 ScheduleWakeup 设 1200s+ 兜底；DeepSeek Harness 的 goal-round-driver 等主子全空闲再续推，且会话恢复/fork 后默认关闭自动续行。',
    sourceRef: 'Claude Code: docs/17-autonomy-goal-loop.md · DeepSeek: packages/goal/goal-round-driver/src/index.ts',
    related: ['cold-resume', 'event-sourcing'],
  },
  {
    id: 'dynamic-workflows',
    term: 'Dynamic Workflows（确定性脚本工作流）',
    aliases: ['Dynamic Workflows', 'StructuredOutput', 'resumeFromRunId'],
    category: 'claude-code',
    oneLiner: '把“当协调器的模型”换成一段确定性 JS 脚本，一次性并发派发几十上百个叶子子代理，带强校验结果与断点续跑。',
    mechanism:
      '脚本禁用 Date.now 与 Math.random 保证可重放；默认用无屏障 pipeline() 让每条任务独立穿过各阶段压缩总耗时，只有跨项去重才用 parallel() 屏障。给 agent() 传 schema 时自动注入 StructuredOutput 工具强校验输出，每次调用按内容哈希记入 journal.jsonl，中断后凭 resumeFromRunId 跳过已完成前缀。',
    inProject:
      '支持并发上限 min(16, cores - 2)、单批 4096、总代理 1000 与 budget 硬预算，内置 /deep-research 即基于此实现多路搜索与 3 票对抗复核。',
    sourceRef: 'docs/19-dynamic-workflows.md · Workflow 工具 · journal.jsonl',
    related: ['workflow-ptc', 'coordinator-mode'],
  },
  {
    id: 'background-fleet',
    term: '/bg 脱终端与 On-demand Daemon 舰队',
    aliases: ['claude agents', 'On-demand Daemon', 'idle-exit'],
    category: 'claude-code',
    oneLiner: '把长程会话从终端剥离转入后台常驻，由按需启停的本地守护进程统一监管存活、重生与孤儿回收。',
    mechanism:
      '执行 /bg 后会话与终端解绑，关闭窗口依然继续运行；通过 claude agents 总表巡视所有后台会话，并用 attach 独占接管（与 --resume 互斥）。底层按需 Daemon 在无活跃会话时自动 idle-exit 不占内存，新起实例绝不顶替运行中的主守护进程。',
    inProject:
      '完工后可自动在功能分支提交代码并开 draft PR，但严禁直推 main/master、force-push 或自动 merge。',
    sourceRef: 'docs/21-background-fleet.md · claude agents / attach / logs',
    related: ['goal-autonomy', 'git-worktree'],
  },
  {
    id: 'bypass-immune',
    term: 'bypass-immune 安全硬边界',
    aliases: ['bypass-immune', 'DANGEROUS_FILES', 'DANGEROUS_DIRECTORIES', 'bypassPermissions'],
    category: 'claude-code',
    oneLiner: '即便用户开启了全自动免审模式，仍排在免审判定之前、绝不允许静默跳过的核心文件与目录红线。',
    mechanism:
      '权限判定链把敏感配置（.gitconfig、.bashrc、.mcp.json）与关键目录（.git/、.claude/）以及显式 ask 规则放在 bypassPermissions 分支之前执行。这样即便在宽松模式下，攻击者也无法借仓库文档静默植入持久化后门。',
    inProject:
      'Claude Code 在 hasPermissionsToUseToolInner 与 filesystem.ts 中对路径做大小写归一化匹配，命中即强制拦截或要求人工确认。',
    sourceRef: 'src/utils/permissions/permissions.ts · src/utils/permissions/filesystem.ts',
    related: ['reasoning-blind-classifier', 'sandbox-escalation'],
  },
  {
    id: 'reasoning-blind-classifier',
    term: '审核输入裁剪',
    aliases: ['yoloClassifier', 'buildTranscriptEntries', 'auto-review', 'REVIEW_POLICY'],
    category: 'general',
    oneLiner: '送给安全审核模型的记录不含主模型回复正文，避免这段正文进入审核请求。',
    mechanism:
      'Claude Code 的 buildTranscriptEntries 只保留用户文本和 assistant 的 tool_use。DeepSeek Harness 的 auto-review 在 assistant/message 里只取 tool-call，并跳过 source.kind 为 tool 的用户消息；审核请求的 system 固定为 REVIEW_POLICY，不写入 Session。',
    inProject:
      'yoloClassifier 的外部模板只有 allow、soft_deny、environment。默认 both 模式下阶段 1 的 max_tokens 是 64（只跑 fast 时是 256），阶段 2 是 4096，两者都加 thinkingPadding。连续 3 次或累计 20 次拒绝后，无头模式抛 AbortError，否则退回弹窗。auto-review 只在会话预设为 auto 时审查原生调用和 PTC 内部调用，外层 run_code 不审。',
    sourceRef: 'CC: src/utils/permissions/yoloClassifier.ts · DSH: packages/experimental/auto-review/src/index.ts',
    related: ['bypass-immune', 'approval-seam'],
  },
  {
    id: 'approval-seam',
    term: 'ctx.approval（一次性审批接口）',
    aliases: ['ctx.approval', 'dsh-user-approval', 'ApprovalOutcome', 'dsh-permission-presets'],
    category: 'deepseek-harness',
    oneLiner: '与前端交互通道解耦的一次性权限审批服务，无人接管一律拒绝，且每次请求强制成对写入审计日志。',
    mechanism:
      'dsh-user-approval 通过 approval/request 事件链把审批请求发给 Web 弹窗、CLI 或外部审批服务；策略为 never 时直接在服务内部、事件分发之前确定性拦截。所有批准严格仅限当次（allowed-once），绝不积累永久白名单，并要求在活跃轮次内顺序写入 approval/asked 与 approval/decided 事件。',
    inProject:
      '与 dsh-sandbox-policy 组成两个独立配置维度，经 dsh-permission-presets 打包给用户选择。',
    sourceRef: 'packages/interaction/user-approval/src/index.ts · packages/interaction/permission-presets/src/index.ts',
    related: ['sandbox-escalation', 'one-way-credentials'],
  },
  {
    id: 'sandbox-escalation',
    term: '统一沙箱策略与单次审批提权',
    aliases: ['ctx.sandboxPolicy', 'dsh-sandbox-local', 'FS_SANDBOX_DENIED', 'SANDBOX_UNAVAILABLE', 'runnerFailureRules', 'denialSignatures'],
    category: 'deepseek-harness',
    oneLiner: '用一套统一沙箱策略管理 Bash、文件、终端与远端 SSH 的目录边界，被拦后允许写明理由申请一次审批重试。',
    mechanism:
      'ctx.sandboxPolicy.resolve() 按“已批准单次模式 > 会话事件 > 部署默认 read-only”逐次计算；底层覆盖 Linux bwrap/Landlock、macOS Seatbelt 与 Windows ACL，如实上报 full/partial 且缺少可用沙箱直接报 SANDBOX_UNAVAILABLE（绝不无隔离放行）。通过后端专属 stderr 规则先判沙箱故障、再判权限拦截，被拒后模型可带最小所需模式与理由在同轮次申请一次审批重试。',
    inProject:
      'dsh-fs-sandbox 共用同一份可写目录清单并在写入前重新解析真实路径，保证文件工具与进程沙箱边界始终一致。',
    sourceRef: 'packages/sandbox/sandbox/src/index.ts · sandbox-policy · sandbox-local · fs-sandbox',
    related: ['approval-seam', 'one-way-credentials'],
  },
  {
    id: 'one-way-credentials',
    term: 'CredentialRef 与 describe / resolve',
    aliases: ['dsh-credentials', 'CredentialRef', 'CredentialsController', 'FS_NOT_OBSERVED', 'FS_STALE_VERSION'],
    category: 'deepseek-harness',
    oneLiner: '配置保存 CredentialRef；describe() 只给配置界面脱敏预览，resolve() 在每次调用时把值交给消费方。',
    mechanism:
      'CredentialRef 是引用，不是把明文写进配置。describe() 返回配置状态和可选的掩码预览，不返回完整值。resolve() 每次调用重新读取，供消费方使用，调用方不应跨操作缓存。MCP 诊断和工具失败把已解析的值换成 [redacted]。',
    inProject:
      '与 dsh-fs-observation-policy（先读再改与版本核验）及 packages/guard/ 防死循环超时保护共同构成底层安全能力。',
    sourceRef: 'packages/credentials/credentials/src/index.ts · packages/fs/fs-observation-policy/src/index.ts',
    related: ['approval-seam', 'sandbox-escalation'],
  },
  {
    id: 'blocked-on-user-span',
    term: 'tool.blocked_on_user 独立计时 Span',
    aliases: ['tool.blocked_on_user', 'logicalParentUuid', 'logPermissionDecision', 'TRACEPARENT'],
    category: 'claude-code',
    oneLiner: '在工具调用耗时树里把“等人类点确认”单独拆成子 Span，避免人工等待时间把真实工具性能淹没。',
    mechanism:
      'Claude Code 在 claude_code.tool 下分出 tool.blocked_on_user 与 tool.execution 两个子 Span：前者由 logPermissionDecision 回填审批来源与真实弹窗等待毫秒数；配合本地 JSONL 的 parentUuid / logicalParentUuid 双指针，压缩历史后仍可完整回查多轮因果。',
    inProject:
      '同时在并发模型请求时显式传递 Span 句柄防串台，活跃 Span 由弱引用加 30 分钟后台清理防止内存泄漏。',
    sourceRef: 'src/utils/telemetry/sessionTracing.ts · src/utils/sessionStorage.ts',
    related: ['feedback-only-otel', 'keyless-snapshot-replay'],
  },
  {
    id: 'feedback-only-otel',
    term: 'FEEDBACK_ONLY 反馈后导出与脱敏链',
    aliases: ['FEEDBACK_ONLY', 'dsh-otel', 'sessionTelemetry/record', 'dsh-session-telemetry-otel'],
    category: 'deepseek-harness',
    oneLiner: '默认拒绝静默全量上传会话日志，仅在用户主动提交反馈时释放截至该步的深拷贝前缀，并经报错即拦的脱敏链清洗。',
    mechanism:
      'ctx.otel 把产品埋点与会话日志分成两条物理隔离通道且严控 4MB 整包上限；外发前先复制不含 data 的 sourceEvent 与独立 body 过 sessionTelemetry/record 脱敏链，任一脱敏插件报错或丢失外层元数据立即拦截，本地主日志永不改写，服务端按 (session.id, format_version, event.seq) 去重。',
    inProject:
      '支持逐条与按批（128 条 / 1MB）上报，发模型请求、恢复历史会话与父会话反馈均不触发上传。',
    sourceRef: 'packages/telemetry/otel/ · packages/session/session-telemetry/ · session-telemetry-otel/',
    related: ['blocked-on-user-span', 'keyless-snapshot-replay'],
  },
  {
    id: 'keyless-snapshot-replay',
    term: '无密钥录制回放快照（test:snapshot）',
    aliases: ['test:snapshot', 'dsh-llm-replay', 'normalizeSessionSnapshot', 'workspace.expected/'],
    category: 'deepseek-harness',
    oneLiner: '只 Mock 非确定模型响应流，其余全部跑真实构建产物并直接核对磁盘结果，在无 API Key 的 CI 里确定性验回归。',
    mechanism:
      '用真实子进程运行打包后的 lib/bin.js（覆盖 Headless/SDK/ACP/Web），经 dsh-llm-replay 注入录制流，normalizeSessionSnapshot 稳定化动态 ID、路径与系统提示词/Schema 并独立核对配套预期文件；磁盘改动靠 workspace.expected/ 逐字节比对，不轻信模型口头汇报。',
    inProject:
      'CI 强制只读 DSH_SNAPSHOT=replay；record/refresh 绝不自动改写 workspace.expected/，配合 built-bin.e2e.ts 防止打包导出回归。',
    sourceRef: 'docs/testing.zh.md · packages/test-support/session-snapshot/src/normalize.ts',
    related: ['persistence-schema-evolution', 'feedback-only-otel'],
  },
  {
    id: 'persistence-schema-evolution',
    term: '持久化日志格式兼容校验（persistence-changes）',
    aliases: ['same-version', 'version-bump', 'finalized/vN', '@persistenceReserved'],
    category: 'deepseek-harness',
    oneLiner: '把全部持久化会话头与事件类型提取为 16 位结构哈希表，在 CI 自动判断改动会不会破坏历史旧日志。',
    mechanism:
      '只有真正改了字段语义才变哈希，注释和调换顺序不误报；加可选字段、新事件或更高 data.version（保留旧分支）允许 same-version，可选改必选、改类型、删字段或碰 @persistenceReserved 禁区强制人工评审或显式 version-bump，并由不可改 finalized/vN.json 基线护航。',
    inProject:
      '每次格式变更落 4 份配套记录（英/中说明、双语一致性与 .schema.json），且保留历史版本快照实测迁移。',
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
    oneLiner: '让句子里每个 Token 一步直接计算与所有其他 Token 的关联权重，并按权重聚合上下文信息的矩阵运算。',
    mechanism:
      '同一词向量分别乘以 Wq / Wk / Wv 投影出 Query（找谁）、Key（被谁找）、Value（交出什么）；计算 softmax(QKᵀ / √d) 得到注意力权重，再对 V 加权求和。所有位置可一次矩阵乘法并行算完，彻底打破 RNN 的串行瓶颈。',
    inProject:
      '详见第 01 章 1.2 节 4 阶段前向计算流程；也是第 07 章上下文工程中 KV Cache 前缀匹配与成本优化的底层物理来源。',
    related: ['rope', 'kv-cache', 'flash-attention'],
  },
  {
    id: 'bpe-tokenization',
    term: 'Byte-level BPE（字节级子词分词）',
    aliases: ['Byte-level BPE', '子词 BPE', 'BPE'],
    category: 'general',
    oneLiner: 'BPE 全称 Byte Pair Encoding（字节对编码），按语料词频反复合并高频相邻字节对，生成介于字符与整词之间的子词词表。',
    mechanism:
      '最初是 1994 年的数据压缩算法：扫描语料不断把最常相邻出现的字符/字节对合并成新符号。相比按字符切（序列过长、无语义）与按整词切（词表百万级、遇新词报错），子词 BPE 把高频词保为整词、低频词拆成词根（如 tokenization → token + ization），空格合并到后一词开头保证无损还原；底层预置 256 个原始字节兜底，生僻字（如「龘」→ [0xE9, 0xBE, 0x98]）退化为 UTF-8 字节永不报错。',
    inProject: '详见第 01 章 1.2 节阶段 ① 文本数字化流水线。',
    related: ['embedding', 'self-attention'],
  },
  {
    id: 'embedding',
    term: 'Embedding（词嵌入 / 词向量表）',
    aliases: ['Embedding'],
    category: 'general',
    oneLiner: '一张在预训练中学出来的参数矩阵，按 Token ID 行号把离散整数映射成高维连续向量，使语义相近的词在空间中更接近。',
    mechanism:
      '词表 ID 只是没有大小含义的编号。Embedding 矩阵形状为「词表大小 × 隐藏维度」（如 128K × 4096），每个 ID 对应矩阵中的固定一行。训练初期全部是随机数，在海量语料梯度下降后，语义或语法相近的词会自动聚拢到相近方向。刚查出的 Embedding 仍是静态向量，要经过后续自注意力层才会融入上下文语境。',
    inProject: '详见第 01 章 1.2 节阶段 ①；在 RAG 检索场景中，也会通过专门训练的句向量 Embedding 模型把整段文本压缩为单一向量存入向量库。',
    related: ['bpe-tokenization', 'self-attention'],
  },
  {
    id: 'softmax',
    term: 'Softmax（归一化指数函数）',
    aliases: ['Softmax'],
    category: 'general',
    oneLiner: '把一组任意正负实数得分，通过先取指数 e^x 再除以总和 Σe^x，平滑转换成总和为 100% 的概率或权重分布。',
    mechanism:
      '公式为 P(i) = e^(x_i) / Σ e^(x_j)。之所以先取 e^x 而不直接按比例归一化，是因为原始分（点积或 Logits）可能全为负数，真正有意义的是分差：e^x 把所有正负数都映射为正数、放大高分优势且处处可导便于反向传播。在 Transformer 中它出现两次：一次在注意力层把当前句子的词间得分转为注意力权重，另一次在输出层把全词表 50,000+ 候选词的 Logits 转为下一词概率。',
    inProject: '详见第 01 章 1.2 节阶段 ③（注意力权重）与阶段 ④（全词表采样）。',
    related: ['temperature', 'self-attention'],
  },
  {
    id: 'ffn',
    term: 'FFN（前馈神经网络）',
    aliases: ['FFN', '前馈神经网络'],
    category: 'general',
    oneLiner: '紧跟在多头注意力之后的逐词非线性变换模块，承担模型约 2/3 的参数量，是存储与提取事实知识的主要位置。',
    mechanism:
      '如果说 Self-Attention 负责「词与词之间交换信息」，FFN（Feed-Forward Network）则对每个词向量独立做加工：先通过线性层将维度放大约 4 倍（相当于并行用上万个条件检测器扫描当前语境），再过非线性激活函数（GELU / SwiGLU）过滤未命中项，最后降维写回原向量。',
    inProject: '详见第 01 章 1.2 节阶段 ③；第 04 章的 Sparse MoE 正是把单一大 FFN 拆成多个专家子网络按需激活，以降低推理算力。',
    related: ['self-attention'],
  },
  {
    id: 'temperature',
    term: 'Temperature（采样温度 T）',
    aliases: ['Temperature'],
    category: 'general',
    oneLiner: '在全词表 Softmax 之前用于缩放原始得分（Logits ÷ T）的超参数，用来控制模型输出是更确定保守还是更多样发散。',
    mechanism:
      '因为 Softmax 放大的是得分差值：当 T < 1（如 0.5）时，除以小数会把分差拉大，高分词概率更集中；当 T > 1（如 2.0）时，分差被压扁，次优词也有更高机会被抽中；当 T = 0 时跳过除法直接取最高分（贪心解码）。注意 T=0 只保证稳定可复现，并不会消除模型幻觉。',
    inProject: '详见第 01 章 1.2 节阶段 ④ 实时采样实验与章末问答。',
    related: ['softmax'],
  },
  {
    id: 'rope',
    term: 'RoPE（旋转位置编码）',
    aliases: ['RoPE', '旋转位置编码'],
    category: 'general',
    oneLiner: '不把位置向量加到词向量上，而是在每层算出 Q 和 K 后按位置编号做二维旋转，使注意力点积只取决于两词相对距离。',
    mechanism:
      '将 Q、K 每 2 个维度配成 1 对二维坐标（例如 4096 维拆为 2048 对，分配不同快慢转速 θ），在位置 m 处旋转角度 mθ：q0′ = q0·cos(mθ) − q1·sin(mθ)，q1′ = q0·sin(mθ) + q1·cos(mθ)。V 保持不旋转以保留纯净语义。计算 Q_m · K_n 时，由三角恒等式绝对位置偏移自动抵消，结果只取决于相对距离 m − n。搭配频率缩放（如 YaRN），可将模型上下文平滑扩展到 128K 乃至 1M。',
    inProject: '详见第 01 章 1.3 节交互旋转盘对比。',
    related: ['self-attention', 'flash-attention'],
  },
  {
    id: 'decoder-only',
    term: 'Decoder-only（仅解码器架构）',
    aliases: ['Decoder-only'],
    category: 'general',
    oneLiner: '砍掉原始 Transformer 的 Encoder 与 Cross-Attention，只保留带因果掩码的 Decoder 统一堆叠的架构路线。',
    mechanism:
      '将注意力矩阵右上角设为 -∞，确保每个词只看左侧历史词，天然适配自回归逐词生成与 KV Cache。全部参数集中在单一结构中，在大规模预训练下展现出最强的通用涌现能力。',
    inProject: 'GPT、Claude、Gemini、DeepSeek、LLaMA、Qwen 全部采用此架构，详见第 01 章 1.4 节。',
    related: ['self-attention', 'kv-cache'],
  },
  {
    id: 'cross-entropy-loss',
    term: '交叉熵 Loss（Cross-Entropy Loss）',
    aliases: ['交叉熵 Loss', '交叉熵损失', '损失函数'],
    category: 'general',
    oneLiner: '语言模型预训练的核心误差指标，公式为 −log(P_gold)，用来衡量模型给标准答案分配的概率离 100% 差多远。',
    mechanism:
      '如果标准答案是 "mat"：模型猜中概率为 0.91 时，−log(0.91) ≈ 0.094（惩罚极小）；概率为 0.50 时，Loss = 0.693；概率跌到 0.01 时，Loss 飙升至 4.605。这种对“严重猜错”的非线性重罚，会在反向传播时产生大梯度，推动权重快速纠偏。',
    inProject: '详见第 02 章 2.1 节预训练四步闭环。',
    related: ['gradient-descent', 'softmax'],
  },
  {
    id: 'gradient-descent',
    term: '梯度下降与学习率（Gradient Descent）',
    aliases: ['梯度下降', '学习率', 'Learning Rate'],
    category: 'general',
    oneLiner: '在反向传播算出每个参数的梯度后，按 W ← W − lr · ∇ 沿误差下降方向迈步更新权重的优化步骤。',
    mechanism:
      '梯度 ∇ 指向 Loss 上升最快的方向，因此减去 lr · ∇ 就是朝 Loss 下降的方向移动。学习率（lr）控制单步步长：过大容易跨过最优点导致震荡发散，过小则收敛极慢。现代预训练普遍配合 AdamW 优化器与「前期 Warmup 升温 + 后期余弦衰减」动态调整学习率。',
    inProject: '详见第 02 章 2.1 节预训练四步闭环与章末问答。',
    related: ['cross-entropy-loss', 'vanishing-gradient'],
  },
  {
    id: 'scaling-laws',
    term: 'Scaling Laws（规模法则）',
    aliases: ['Scaling Laws', '规模法则'],
    category: 'general',
    oneLiner: '模型交叉熵 Loss 随参数量 N、数据量 D 与计算量 C 呈平滑幂律下降，且效果可提前预测的经验规律。',
    mechanism:
      '算力估算约 C ≈ 6ND。2022 年 Chinchilla 修正指出训练算力最优配比约为 20 Token/参数；而 2024 年后为了压低线上推理成本，小尺寸模型（如 8B）常故意喂入 10T+ Token 过训练。',
    inProject: '详见第 02 章 2.2 节与第 04 章 Test-Time Scaling 第二条曲线。',
    related: ['chinchilla', 'test-time-compute'],
  },
  {
    id: 'chinchilla',
    term: 'Chinchilla 法则',
    aliases: ['Chinchilla'],
    category: 'general',
    oneLiner: 'DeepMind 在 2022 年提出的训练算力最优配比结论：数据 Token 数应约为模型参数量的 20 倍。',
    mechanism:
      '证明早期大模型（如 GPT-3 175B 与 Gopher 280B 均仅喂 300B Token）严重欠训练；在同等算力下，70B 参数 × 1.4T Token 的 Chinchilla 显著击败 Gopher 等更大但数据不足的模型。',
    inProject: '详见第 02 章 2.2 节 Chinchilla 配比对照。',
    related: ['scaling-laws'],
  },
  {
    id: 'in-context-learning',
    term: 'In-Context Learning（上下文学习 / ICL）',
    aliases: ['In-Context Learning', 'ICL', '上下文学习'],
    category: 'general',
    oneLiner: '不更新模型任何权重，仅在 Prompt 里给出少量示例，让模型在单次前向计算中即时推断并执行新任务。',
    mechanism:
      'GPT-3（175B）规模下突然涌现的标志性能力。零训练启动、改 Prompt 秒级生效，但示例会持续占用上下文窗口与输入 Token 成本。',
    inProject: '详见第 02 章 2.3 节 GPT-1/2/3 范式三连跳。',
    related: ['scaling-laws'],
  },
  {
    id: 'sft',
    term: 'SFT（监督微调）',
    aliases: ['SFT', '监督微调'],
    category: 'general',
    oneLiner: '用几万条人工写好的“用户提问 → 助手回答”标准示范继续微调基座权重，教会模型一问一答的对话格式。',
    mechanism:
      '训练方式与预训练一样，仍用交叉熵 Loss 预测下一个词，但数据从海量互联网网页换成了高质量问答示范，只算回答部分的误差，从而快速把“续写机器”改造成听懂指令的助手。',
    inProject: '详见第 03 章 3.1 节 RLHF 三步对齐。',
    related: ['rlhf', 'dpo'],
  },
  {
    id: 'rlhf',
    term: 'RLHF（人类反馈强化学习）',
    aliases: ['RLHF'],
    category: 'general',
    oneLiner: '用“SFT 监督微调 → 奖励模型排序打分 → PPO 强化学习”三步，把只会续写的基座模型对齐成有用、诚实、无害的对话助手。',
    mechanism:
      'SFT 先教会一问一答格式；接着人类对同一问题的多个回答排优劣，训出自动打分裁判（奖励模型）；最后在强化学习中强化高分回答，并用锁死的原始参考模型算 KL 散度约束，防止模型钻裁判空子胡说刷分（Reward Hacking）。',
    inProject: '详见第 03 章 3.1 节 RLHF 三步对齐。',
    related: ['sft', 'dpo', 'grpo', 'rlvr'],
  },
  {
    id: 'dpo',
    term: 'DPO（直接偏好优化）',
    aliases: ['DPO'],
    category: 'general',
    oneLiner: '通过数学化简省去独立奖励模型与 Critic，直接在提前准备好的“好回答 / 差回答”偏好对上微调的轻量对齐算法。',
    mechanism:
      '显存占用从 PPO 的 4 个模型减半到 2 个模型（主模型 + 锁死参考模型），无需在线生成试错，训练像普通微调一样稳定，大幅推动了 2023–2024 年开源对话模型爆发。',
    inProject: '详见第 03 章 3.2 节后训练算法演进。',
    related: ['rlhf', 'grpo'],
  },
  {
    id: 'grpo',
    term: 'GRPO（组相对策略优化）',
    aliases: ['GRPO'],
    category: 'general',
    oneLiner: '对同一题并行生成一组回答，用组内平均分代替占显存的 Critic 估分模型，省一半显存跑通在线强化学习。',
    mechanism:
      '2024 年由 DeepSeek 在 DeepSeekMath 中提出，2025 年规模化用于 DeepSeek-R1。省去与主模型等大的 Critic 模型，搭配代码单元测试或数学验算这类不占显存的客观程序裁判（RLVR），让大规模推理强化学习在可控算力下跑通。',
    inProject: '详见第 03 章 3.2 节与第 04 章 4.2 节推理缩放图解。',
    related: ['rlhf', 'dpo', 'rlvr'],
  },
  {
    id: 'flash-attention',
    term: 'FlashAttention',
    aliases: ['FlashAttention'],
    category: 'general',
    oneLiner: '通过把 Q/K/V 切小块塞进 GPU 极速片上缓存（SRAM）算完、全程不把 N×N 中间矩阵写回大显存（HBM），将显存从 O(N²) 压到 O(N) 的精确注意力算法。',
    mechanism:
      '现代 GPU 乘法极快但主显存 HBM 读写慢近 10 倍。FlashAttention 利用增量 Softmax 在片上 SRAM 内一次性完成分块计算并直接写回最终输出，数学公式严格等价（非近似）且训练推理提速 2～4 倍。',
    inProject: '详见第 03 章 3.3 节 FlashAttention 实验图解。',
    related: ['self-attention', 'rope'],
  },
  {
    id: 'sparse-moe',
    term: 'Sparse MoE（稀疏混合专家）',
    aliases: ['Sparse MoE', 'MoE'],
    category: 'general',
    oneLiner: '把巨大的前馈网络拆成几十上百个小“专家”，每来一个词只由路由器挑少数几个专长专家干活，其余跳过。',
    mechanism:
      '把「装知识的总容量（总参数）」和「每吐一个词的计算量（激活参数）」拆开。例如 DeepSeek-V3 总参 671B，但每个 Token 仅激活 37B，并用动态偏置维持各专家负载均衡。',
    inProject: '详见第 04 章 4.1 节 MoE 路由演示。',
    related: ['mla', 'kv-cache'],
  },
  {
    id: 'mla',
    term: 'MLA（多头潜在注意力）',
    aliases: ['MLA', 'Multi-head Latent Attention'],
    category: 'general',
    oneLiner: '先把 K 和 V 压缩成一条极短的低维浓缩向量存入 KV Cache，省下 90% 以上显存又不损失精度的注意力结构。',
    mechanism:
      '相比 MHA 每头独存 K/V 和 GQA 分组共用，DeepSeek-V2/V3 提出的 MLA 将单个 Token 的 KV 缓存压缩到原来的 5%～8%，并在计算时利用矩阵合并直接参与运算，大幅提升长文本并发能力。',
    inProject: '详见第 04 章 4.1 节 MHA → GQA → MLA 显存压缩对照。',
    related: ['kv-cache', 'sparse-moe'],
  },
  {
    id: 'rlvr',
    term: 'RLVR（可验证奖励强化学习）',
    aliases: ['RLVR'],
    category: 'general',
    oneLiner: '用代码测试通不通过、数学最终答案对不对等客观 0/1 程序裁判，替代人类主观打分的强化学习方法。',
    mechanism:
      '堵死了模型靠空洞套话向奖励模型刷分的漏洞；在海量试错中倒逼模型自发练出拆解问题、代入边界验算、出错推翻重来等深度思考能力。',
    inProject: 'OpenAI o1/o3 与 DeepSeek-R1 的核心后训练引擎，详见第 04 章 4.2 节。',
    related: ['grpo', 'test-time-compute'],
  },
  {
    id: 'test-time-compute',
    term: 'Test-Time Compute（测试时算力缩放）',
    aliases: ['Test-Time Compute', 'Test-Time Scaling'],
    category: 'general',
    oneLiner: '在正式回答前给模型分配更多内部“思考草稿”预算做推演与验算，用推理时间换高难题准确率跃升。',
    mechanism:
      '在互联网公开预训练文本趋近见顶后开辟了第二条提升曲线：简单问题少想快答，复杂问题展开几千至上万 Token 推演回溯，并进一步延伸到多轮调用工具的现代 Agent。',
    inProject: '详见第 04 章 4.2 节思考预算实验。',
    related: ['rlvr', 'scaling-laws'],
  },
  {
    id: 'constrained-decoding',
    term: '约束解码（Constrained Decoding）',
    aliases: ['约束解码', 'Constrained Decoding', 'Structured Outputs'],
    category: 'general',
    oneLiner: '推理引擎在每步 Softmax 前，把违反目标 JSON 语法的候选词得分强行改成 −∞（概率归零），从物理上 100% 保证输出格式合法。',
    mechanism:
      '服务端先把工具要求的 JSON Schema 编译为语法状态机，每吐 1 个词前对照当前状态检查词表：合法词保留模型原始得分，违规词得分全部置为 −∞（经 Softmax 后 e^(−∞)=0 绝不可能被抽中），选完词状态机再前进一格。注意它只锁死“格式合法”，不保证填入的语义内容正确。',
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
