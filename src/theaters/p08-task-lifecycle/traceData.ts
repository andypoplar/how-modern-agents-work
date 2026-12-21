export type EngineId = 'claude-code' | 'deepseek-harness';

export interface ConsoleEvent {
  role: 'user' | 'assistant' | 'tool' | 'terminal' | 'system' | 'diff';
  label: string;
  badge?: string;
  badgeTone?: 'ok' | 'warn' | 'danger' | 'accent' | 'neutral';
  lines: string[];
  /** Optional plain-language purpose for non-obvious runtime mechanism steps */
  why?: string;
}

export interface ContextBlock {
  label: string;
  detail: string;
  status: 'cached' | 'new' | 'replaced' | 'skipped';
  sizeHint: string;
}

export interface DiskLogLine {
  id: string;
  eventType: string;
  summary: string;
  visibility: 'model' | 'log-only' | 'shadowed' | 'repaired';
}

export interface RuntimeStat {
  label: string;
  value: string;
  tone?: 'ok' | 'warn' | 'danger' | 'accent' | 'neutral';
}

export interface EngineSnapshot {
  modelCallCount: string;
  cacheStatus: string;
  cacheTone: 'ok' | 'warn' | 'neutral';
  consoleEvents: ConsoleEvent[];
  contextBlocks: ContextBlock[];
  diskFileLabel: string;
  diskLogs: DiskLogLine[];
  runtimeStats: RuntimeStat[];
  whatHappened: string;
  engineMechanism: string;
  otherEngineContrast: string;
  watchOut: string;
}

export interface FrameScenario {
  id: string;
  label: string;
  isMain?: boolean;
  tone: 'ok' | 'accent' | 'warn' | 'danger';
  triggerText: string;
  engines: Record<EngineId, EngineSnapshot>;
}

export interface ReplayFrame {
  index: number;
  code: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  scenarios: FrameScenario[];
}

export const REPLAY_FRAMES: ReplayFrame[] = [
  /* ========================================================================
     FRAME 1 · T0: User Input & Request Preparation
     ======================================================================== */
  {
    index: 0,
    code: '01',
    shortTitle: '接收输入',
    fullTitle: 'T0 · 收到用户提问后，发出第 1 次模型请求前后台做了什么？',
    subtitle: '大模型 API 是无状态的。按下回车后，运行时必须先分流本地命令、检查队列与窗口余量，再把系统提示词、工具表和历史组装成完整请求包。',
    scenarios: [
      {
        id: 'normal',
        label: '正常新任务',
        isMain: true,
        tone: 'ok',
        triggerText: '系统空闲且上下文充裕，用户输入：“排查 src/auth.ts 和 src/session.ts 登录偶发过期原因，修好并跑 pnpm test auth 验证”',
        engines: {
          'claude-code': {
            modelCallCount: '准备第 1 次调用',
            cacheStatus: '静态前缀已锁定',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'user',
                label: '用户输入（QueryEngine.submitMessage）',
                badge: 'shouldQuery = true',
                badgeTone: 'ok',
                lines: [
                  '排查 src/auth.ts 和 src/session.ts 登录偶发过期原因，修好并跑 pnpm test auth 验证',
                ],
              },
              {
                role: 'system',
                label: '后台并行启动（不阻塞请求）',
                badge: '并行预取',
                badgeTone: 'accent',
                lines: [
                  'processUserInput()：确认非 /clear 本地命令，写入 mutableMessages 与本地 JSONL',
                  'startRelevantMemoryPrefetch()：后台检索 MEMORY.md 相关历史笔记，待本轮结束后合入',
                ],
                why: '先把原话落盘防丢，同时把记忆检索放到后台并行，不拖慢第 1 次模型请求的首字响应。',
              },
            ],
            contextBlocks: [
              { label: 'System Prompt', detail: '固定系统指令与工作规范（静态前置）', status: 'cached', sizeHint: '稳定前缀' },
              { label: 'Tools Schema', detail: '内置工具排前 + MCP 置后；低频工具标 defer_loading (ToolSearch)', status: 'cached', sizeHint: '分区锁定' },
              { label: 'User Context + 新提问', detail: 'CLAUDE.md、动态环境信息后置 + 本次用户原话', status: 'new', sizeHint: '本轮新增' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'u-01', eventType: 'user', summary: '"排查 src/auth.ts 和 src/session.ts 登录偶发过期原因..."', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '入口层', value: 'QueryEngine → query()', tone: 'accent' },
              { label: '水位压缩', value: '未超阈值（跳过）', tone: 'ok' },
              { label: '流式执行器', value: 'StreamingToolExecutor 就绪', tone: 'neutral' },
            ],
            whatHappened:
              '发给大模型的不是你刚敲的那一句话，而是一整包组装好的上下文。系统先把你的原话落盘防丢，确认这不是本地命令且上下文没超限，然后把长期不变的系统规则与工具清单锁在最前面（为了让服务端前缀缓存命中），再向大模型发起流式 API 请求。',
            engineMechanism:
              'Claude Code 在 QueryEngine.submitMessage() 中调用 processUserInput() 解析输入与附件并持久化到本地 JSONL；进入内层 query() 的 while (true) 后按需过一遍压缩阈值检查，将内置工具固定排在 MCP 工具之前保护前缀缓存，低频工具标记 defer_loading 由 ToolSearch 按需展开，同时后台并行启动 startRelevantMemoryPrefetch() 检索相关记忆，随即调用 callModel()。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 不会把消息直接塞进内存数组，而是先写入持久化收件箱事件 agent/inbox/spliced，经 preStep() 拍下 ToolStep 工具实例快照、走完 agent/pre-step 插件与 prepareRequest() 后，再从持久化日志现场投影出 5 类模型可见消息并深层冻结发出。',
            watchOut:
              '此时模型上下文里还没有 auth.ts 和 session.ts 的文件内容，所以第 1 次模型回答不可能直接告诉你 Bug 在哪一行，它只能先请求调用 Read 工具。',
          },
          'deepseek-harness': {
            modelCallCount: '准备第 1 次调用',
            cacheStatus: '固定第 0 条系统段',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'user',
                label: 'agent.followup(msg) 入队',
                badge: 'next-turn 队列',
                badgeTone: 'accent',
                lines: [
                  '排查 src/auth.ts 和 src/session.ts 登录偶发过期原因，修好并跑 pnpm test auth 验证',
                ],
                why: '把多端（Web/CLI/SDK）输入统一收口进持久化队列，保证断电重启也不丢用户提问。',
              },
              {
                role: 'system',
                label: 'preStep() → prepareRequest() 准备请求',
                badge: 'ToolStep 已锁定',
                badgeTone: 'ok',
                lines: [
                  '1. inbox.claim() 取出消息（暂存 claim.pending 防崩溃丢失）',
                  '2. ToolStep.capture() 锁定本步工具对象实例，防止中途热更新插件引发参数错配',
                  '3. 过 agent/pre-step 链式插件并经 prepareRequest() 选定适配器后，才正式落盘 user/message',
                ],
                why: '确保插件热更新不会半途换掉工具定义，且准备阶段被取消时不会在日志里留下多余记录。',
              },
            ],
            contextBlocks: [
              { label: 'seq #0 system/message', detail: '固定第 0 条系统提示词与绑定在工具上的使用说明', status: 'cached', sizeHint: '自动前缀缓存' },
              { label: 'Tools (ToolStep 快照)', detail: '本步冻结声明的工具定义列表（热更新留到下一步生效）', status: 'cached', sizeHint: '步内不变' },
              { label: 'seq #3 user/message', detail: '本次用户提问 + 仅在变化时附带的 <system-reminder>', status: 'new', sizeHint: 'deepFreeze 只读' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（只追加事件日志）',
            diskLogs: [
              { id: 'seq 0', eventType: 'system/message', summary: '系统指令与工具说明（surfaceOp: append）', visibility: 'model' },
              { id: 'seq 1', eventType: 'agent/inbox/spliced', summary: '用户消息进入 next-turn 收件箱并被认领', visibility: 'log-only' },
              { id: 'seq 2', eventType: 'turn/start · step/start', summary: '轮次与步骤开启，挂载 ToolCallRecovery 监听', visibility: 'log-only' },
              { id: 'seq 3', eventType: 'user/message', summary: '"排查 src/auth.ts 和 src/session.ts..."（surfaceOp: append）', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '状态机 Phase', value: 'idle → running', tone: 'ok' },
              { label: '工具防漂移', value: 'ToolStep 快照已锁定', tone: 'accent' },
              { label: '对象保护', value: 'WeakSet 增量 deepFreeze', tone: 'neutral' },
            ],
            whatHappened:
              '在 DeepSeek Harness 里，磁盘上的只追加事件日志是唯一事实源。你的提问先记入收件箱日志，等步前检查、工具实例快照和底层适配器全部确认就绪、且中途未被取消后，才正式写下 user/message，并直接从这份日志投影出消息数组发给模型。',
            engineMechanism:
              'preStep() 依次完成 inbox.claim()、锁定 ModelSelection、ToolStep.capture() 拍照、systemPrompt.assemble() 与 agent/pre-step 链式拦截。放行后写 step/start 并先异步执行 prepareRequest()（若此时取消，日志里不会多写多余聊天记录），确认无误才落盘 system/message、user/message 与 request/header，最后由 deriveMessages() 仅投影 5 类模型可见事件（surface）并用 WeakSet 增量 deepFreeze 发出。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 面向单机终端低延迟，直接读写内存数组并追加本地 JSONL，不存在运行中插件热替换问题，也不需要维护事件溯源收件箱。',
            watchOut:
              '注意右下角磁盘日志里的标牌：turn/start、step/start、agent/inbox/spliced 标着「仅存日志」，它们在 TypeScript 编译期就被隔离在模型上下文之外，大模型看不到这些控制事件。',
          },
        },
      },
      {
        id: 'local-cmd',
        label: '/clear 或 /compact',
        tone: 'accent',
        triggerText: '用户在输入框键入 /clear（清屏重置）或 /compact（手动压缩历史）',
        engines: {
          'claude-code': {
            modelCallCount: '0 次模型调用',
            cacheStatus: '不触发 API 请求',
            cacheTone: 'neutral',
            consoleEvents: [
              {
                role: 'user',
                label: '用户输入本地斜杠命令',
                badge: 'shouldQuery = false',
                badgeTone: 'accent',
                lines: ['/clear'],
              },
              {
                role: 'system',
                label: 'QueryEngine 直接短路返回',
                badge: '本地毫秒级完成',
                badgeTone: 'ok',
                lines: [
                  'processUserInput() 识别为纯本地控制指令，标记 shouldQuery = false',
                  '清空当前会话消息状态，输出本地提示后直接 return，彻底跳过 query() 循环',
                ],
                why: '省去一次无意义的网络往返和 Token 费用，让清屏命令毫秒级响应。',
              },
            ],
            contextBlocks: [
              { label: '跳过 API 请求组装', detail: '纯本地命令不构建模型请求包，不产生 Token 消耗', status: 'skipped', sizeHint: '0 Token' },
            ],
            diskFileLabel: '本地命令状态更新（无模型请求记录）',
            diskLogs: [
              { id: 'cmd', eventType: 'local_command', summary: '/clear 执行完成并写入本地记录', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: 'shouldQuery', value: 'false（直接短路）', tone: 'ok' },
              { label: '模型费用', value: '$0.00', tone: 'ok' },
              { label: '进入 query()', value: '否', tone: 'neutral' },
            ],
            whatHappened:
              '并不是输入框里敲的每一句话都会发给大模型。像 /clear 这类只控制本地会话状态的命令，在入口解析阶段就会被直接拦截处理，既不用等网络，也不花一分钱。',
            engineMechanism:
              'QueryEngine.submitMessage() 在阶段 3 调用 processUserInput() 解析斜杠命令；对于不需要大模型推理的本地命令，会设置 shouldQuery = false。阶段 5 检测到该标记后直接 yield 命令输出并提前 return，不进入内层 query() 异步生成器。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：对于像 /compact 这种需要调用摘要模型耗时数秒的本地控制命令，DSH 会通过 agent.runMaintenance() 切入内部维护锁状态，防止压缩期间新发的消息产生并发冲突。',
            watchOut:
              '并非所有斜杠命令都零费用：/clear 纯本地零消耗，而 /compact 手动压缩需要调用模型生成摘要。',
          },
          'deepseek-harness': {
            modelCallCount: '仅压缩摘要调用（不开启新 Turn）',
            cacheStatus: '维护锁定中',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'user',
                label: '用户触发 /compact 命令',
                badge: 'runMaintenance()',
                badgeTone: 'warn',
                lines: ['/compact'],
              },
              {
                role: 'system',
                label: '切入内部 maintenance 维护态（对外仍显示 idle）',
                badge: '防止并发冲突',
                badgeTone: 'accent',
                lines: [
                  '记录 command/run 与持久化锁 compaction/start（不进入模型历史）',
                  '若压缩这 5 秒内你又发了新提问，新提问安全排入 Inbox 并贴唤醒标记，等压缩完自动启动',
                ],
                why: '锁住两轮对话之间的空档防止并发写乱历史，同时对外保持 idle 避免误触自动续行监听。',
              },
            ],
            contextBlocks: [
              { label: '压缩前旧历史（摘要用）', detail: '摘要模型原样接收初始系统段与待压缩原文，直接复用热前缀缓存', status: 'cached', sizeHint: '复用前缀' },
              { label: '末尾摘要指令', detail: '仅在末尾附加简短摘要请求，不启动正常对话 Turn', status: 'new', sizeHint: '低额外成本' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（事务锁对）',
            diskLogs: [
              { id: 'seq 40', eventType: 'command/run · compaction/start', summary: '写入持久压缩锁，防止并发重复压缩', visibility: 'log-only' },
              { id: 'seq 41', eventType: 'compaction/summary', summary: '保存本次压缩元信息，供界面渲染折叠提示条', visibility: 'log-only' },
              { id: 'seq 42', eventType: 'user/message (replace)', summary: 'surfaceOp: replace(2..35) 替换给模型看的历史区间', visibility: 'model' },
              { id: 'seq 43', eventType: 'compaction/end · command/done', summary: '释放持久锁，退出 maintenance 回到 idle', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '内部 Phase', value: 'maintenance（维护锁）', tone: 'warn' },
              { label: '对外 status', value: 'idle（防误触结束监听）', tone: 'neutral' },
              { label: '旧日志行', value: '一字节不删', tone: 'ok' },
            ],
            whatHappened:
              '像 /compact 这种耗时数秒的维护任务，如果让对话循环同时执行就会破坏历史一致性。DeepSeek Harness 用内部维护锁状态把两轮对话之间的空档锁住，既不让新消息并发介入，也不会丢失新消息。',
            engineMechanism:
              'command-compact 通过 agent.runMaintenance() 把内部 phase 切为 maintenance（但对外 agent.status 故意保持 idle，避免监听 running → idle 的目标续行或子代理结算插件误触发）。日志上先写持久化锁 compaction/start，生成摘要后写 compaction/summary、替换用 user/message 与 compaction/end，最后释放锁。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 的 /clear 在入口设 shouldQuery = false 立即 return；压缩则直接在主循环或手动命令路径内执行并写入 compact_boundary。',
            watchOut:
              '注意右下角日志：seq 40、41、43 全部是「仅存日志」，只有 seq 42 的替换检查点会通过 surfaceOp: replace 生效到下一轮发给模型的上下文中。',
          },
        },
      },
      {
        id: 'busy',
        label: '后台正忙',
        tone: 'accent',
        triggerText: '上一轮模型还在流式输出或执行工具时，用户在输入框又发来第 2 条补充或纠偏指令',
        engines: {
          'claude-code': {
            modelCallCount: '当前轮继续，步尾或中断后消化',
            cacheStatus: '主循环前缀不受打扰',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'user',
                label: '运行中用户追加新指令',
                badge: '入 commandQueue',
                badgeTone: 'accent',
                lines: [
                  '顺便确认一下 refreshToken 过期时间有没有一起受影响',
                ],
              },
              {
                role: 'system',
                label: 'messageQueueManager 内存优先级队列（now > next > later）',
                badge: '步尾自动吸收 / 按 Esc 立即中断',
                badgeTone: 'ok',
                lines: [
                  '默认不打断正在跑的模型流或工具：新指令进入模块级 commandQueue，并异步记一条 queue-operation 日志',
                  '本步工具跑完后，query() 末尾调用 getCommandsByMaxPriority("next") 取出并作为附件带入下一次模型调用',
                  '若用户按 Esc 主动中止，则触发 abortController.abort() 立刻停掉当前流，随后重起新提问',
                ],
                why: '避免两条 API 请求并发打架，既保护正在执行的工具不被半途破坏，又能在步尾及时吸收新指示。',
              },
            ],
            contextBlocks: [
              { label: '当前步前缀 + 本步工具结果', detail: '本步已发出的模型调用和工具执行照常走完，不破坏前缀缓存', status: 'cached', sizeHint: '维持稳定' },
              { label: '步尾排空的排队指令', detail: 'query() 在工具结果后通过 getAttachmentMessages() 拼入排队的新指令', status: 'new', sizeHint: '下一步生效' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'q-op', eventType: 'queue-operation', summary: '记录新指令入队/出队操作（用于审计追踪，不直接重建内存队列）', visibility: 'log-only' },
              { id: 'att-next', eventType: 'user (attachment)', summary: '步尾从 commandQueue 消费后写入正式消息链，进入下一次调用', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '队列实现', value: '内存优先级队列 (now/next/later)', tone: 'accent' },
              { label: '消费时机', value: '当前工具步末尾 / 轮次结束', tone: 'ok' },
              { label: '崩溃持久化', value: '仅记审计，重启不重放内存队列', tone: 'warn' },
            ],
            whatHappened:
              '上一轮还在跑时你又发来一句话，Claude Code 不会把两条 API 请求并发撞在一起，而是把新指令放进进程内的优先级队列：等当前这一步工具执行完，就在进入下一次模型调用前顺势拼入上下文；如果你想立刻改方向，按中断键即可触发 abortController 停掉当前流。',
            engineMechanism:
              'src/utils/messageQueueManager.ts 维护模块级 commandQueue（优先级 now > next > later），并通过 recordQueueOperation() 异步落盘 queue-operation 记录；在 query.ts 工具执行完成后，主循环调用 getCommandsByMaxPriority("next") 批量认领主线程的排队指令并作为附件送入下一轮。主动中断则调用 QueryEngine.interrupt() 触发 abortController.abort()。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 明确拆分了 followup（排到下一轮依次执行）与 steer（当前步结束立刻介入）两条语义队列，且队列本身完全由持久化日志 agent/inbox/spliced 投影而来，即便中途崩溃重启也能 100% 恢复未发消息。',
            watchOut:
              'Claude Code 的 commandQueue 存在进程内存里，虽然会记录 queue-operation 日志，但崩溃重启后不会自动重放排队中的普通提问（仅对未持久化的 orphanedPermission 做单次重放）。',
          },
          'deepseek-harness': {
            modelCallCount: '写入持久化 Inbox，按语义分流',
            cacheStatus: '不打断当前步执行',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'user',
                label: '运行中收到新指令（双队列语义分流）',
                badge: 'followup / steer',
                badgeTone: 'accent',
                lines: [
                  '普通追问 → agent.followup() 写入 next-turn（等本轮彻底做完，再启动下一轮）',
                  '中途纠偏 → agent.steer() 写入 next-step（等当前这一步工具跑完，立刻在下一步生效）',
                ],
              },
              {
                role: 'system',
                label: 'ReactLoopInbox 事件投影 + 三态相位锁',
                badge: '崩溃不丢队',
                badgeTone: 'ok',
                lines: [
                  '入队、插队、认领全部落盘为 agent/inbox/spliced，队列内容由日志纯函数投影还原',
                  '若当前正处于 maintenance（如正在 /compact），新消息照常入队并设 wakeRequested = true，维护结束自动唤醒',
                ],
                why: '把排队状态写进持久事件日志而非纯内存，保证维护锁期间或程序意外重启后都不丢消息。',
              },
            ],
            contextBlocks: [
              { label: '当前步前缀 + 本步工具结果', detail: '正在跑的 Step 完整收尾并落盘 step/end，不强行打断在途工具', status: 'cached', sizeHint: '维持稳定' },
              { label: 'next-step 认领消息（steer）', detail: '若为中途纠偏，在下一步 preStep() 中由 inbox.claim() 认领并追加为 user/message', status: 'new', sizeHint: '下一步生效' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（收件箱事件流）',
            diskLogs: [
              { id: 'seq 37', eventType: 'agent/inbox/spliced', summary: '记录新消息写入 next-step 或 next-turn 队列（崩溃重启可完整还原）', visibility: 'log-only' },
              { id: 'seq 38', eventType: 'user/message', summary: '下一步 preStep() 认领并准备完成后正式落盘进入模型上下文', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '双队列语义', value: 'next-turn + next-step', tone: 'accent' },
              { label: '维护唤醒', value: 'wakeRequested = true', tone: 'ok' },
              { label: '崩溃持久化', value: '日志投影 100% 还原', tone: 'ok' },
            ],
            whatHappened:
              'DeepSeek Harness 面向 Web、CLI、SDK 与子代理多端并发接入，因此把“等做完再说”和“现在就改方向”做成两条明确分开的持久化队列。新消息既不会和正在执行的步骤冲突，也不会因为程序重启或正在维护压缩而丢失。',
            engineMechanism:
              'ReactLoopInbox 将所有入队、插队与认领统一追加为 agent/inbox/spliced 事件（模型不可见），运行时直接从日志投影队列状态；当外部发来消息时，followup 进入 next-turn、steer 进入 next-step，若主循环处于 maintenance 维护态则标记 wakeRequested，退出维护后自动衔接执行。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 用进程内模块级优先级队列 commandQueue（now / next / later）加步尾排空，结构更轻量，适合单机交互式终端，但不以持久化日志作为队列真源。',
            watchOut:
              '注意 agent/inbox/spliced 标着「仅存日志」：队列排队期间模型完全看不到这些控制事件，只有真正被认领并写成 user/message 后，才会进入发给大模型的请求包。',
          },
        },
      },
      {
        id: 'near-limit',
        label: '历史接近上限',
        tone: 'warn',
        triggerText: '这是一场已聊了 30 轮的老会话，累计 Token 逼近模型上下文窗口上限',
        engines: {
          'claude-code': {
            modelCallCount: '请求前先过 5 级压缩防线',
            cacheStatus: '优先零费用裁剪',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: 'query() 入口检测水位：触发 5 级阶梯压缩',
                badge: '先压再发',
                badgeTone: 'warn',
                lines: [
                  '1. applyToolResultBudget → snipCompact → microcompact（先零费用清理陈旧工具输出）',
                  '2. contextCollapse → autocompact（仍超阈值时调用摘要模型生成全局前情摘要）',
                  '3. 写入 compact_boundary 与摘要消息（摘要正文附带本 JSONL 路径，必要时可回查原文）',
                ],
                why: '在发请求前主动腾出窗口空间防 413 报错，且优先用零费用裁剪，实在不够才花钱调摘要模型。',
              },
            ],
            contextBlocks: [
              { label: 'compact_boundary 之前原文', detail: '原样留在硬盘 JSONL，但发请求前由 getMessagesAfterCompactBoundary() 排除', status: 'replaced', sizeHint: '不发给模型' },
              { label: '全局摘要 + 保留尾部', detail: '精简后的前情摘要 + 最近几轮完整对话与文件状态', status: 'cached', sizeHint: '上下文大幅压降' },
              { label: '本次新提问', detail: '窗口留出足够余量后再正式发起本轮 API 调用', status: 'new', sizeHint: '安全发送' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'old-1..28', eventType: '早期原文消息', summary: '原样留在磁盘文件，不物理删除', visibility: 'shadowed' },
              { id: 'cb-29', eventType: 'system (compact_boundary)', summary: 'parentUuid 置空（另存 logicalParentUuid 保留追踪链）', visibility: 'log-only' },
              { id: 'sum-30', eventType: 'user (summary)', summary: '前情摘要文本（附带本 JSONL 文件路径供按需检索）', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '压缩阶梯', value: '5 级渐进（零费优先）', tone: 'warn' },
              { label: '自动压缩熔断', value: '连续失败 3 次停试', tone: 'warn' },
              { label: '防 413 策略', value: '请求前主动压降', tone: 'ok' },
            ],
            whatHappened:
              '面对快塞满窗口的老会话，Claude Code 不会被动等到接口报 413 才补救，而是在发请求前就按 5 级防线先压降体积：能免费清掉陈旧工具输出的绝不花钱调摘要模型；确实必须全量摘要时，则划出压缩边界，只把摘要和近期原文送给模型。',
            engineMechanism:
              'query() 每次迭代入口依次运行 applyToolResultBudget、snipCompact、microcompact、contextCollapse 与 autocompact（连续失败 3 次触发熔断器防止反复空耗摘要 API）。全量压缩写入 compact_boundary 后，后续由 getMessagesAfterCompactBoundary() 截取边界之后的消息发起请求；磁盘原文一字不删。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 平时刻意不提前修改历史以免破坏 KV Cache，到达阈值时才协同裁剪并用热前缀生成摘要，同时用 surfaceOp: replace 保证重启后界面仍能完整翻看压缩前的原文。',
            watchOut:
              'Claude Code 的 compact_boundary 把 parentUuid 置空了：同一次运行中界面还能往上翻原文，但关掉重开后，恢复链会停在边界，已摘要的旧消息不再展示在会话界面里（仍完整保留在磁盘 JSONL 文件中）。',
          },
          'deepseek-harness': {
            modelCallCount: '平时保缓存，达阈值协同压缩',
            cacheStatus: '摘要复用热前缀缓存',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'system',
                label: 'agent/pre-step 压缩插件协同执行',
                badge: '保留 16% 近期原文',
                badgeTone: 'warn',
                lines: [
                  '1. 平时 tool-result-pruner 保持克制，不提前改写历史，避免破坏昂贵的 KV Cache 前缀',
                  '2. 触及阈值时 compaction-basic 先协同免费裁剪旧工具结果，仍超限再生成摘要',
                  '3. 生成摘要时原样回放前置历史以命中热前缀缓存，保留最近 16% 原文且不拆散工具调用对',
                ],
                why: '平时不动历史是为了保住 KV Cache 省钱提速；到阈值再集中压缩，且保留近期原文防止丢失刚查到的上下文。',
              },
            ],
            contextBlocks: [
              { label: 'seq 2..35 早期历史', detail: '被 seq 36 的 surfaceOp: replace(2..35) 遮蔽，不发给模型，但界面照常展示', status: 'replaced', sizeHint: '模型隐藏' },
              { label: 'seq 36 摘要替换块', detail: '复用热前缀生成的摘要 + 保留近期 16% 原文（保持工具调用与结果完整配对）', status: 'cached', sizeHint: '模型可见' },
              { label: '本次新提问', detail: '窗口压缩到位后，正常追加 user/message 发起 API 请求', status: 'new', sizeHint: '安全发送' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（一份日志，两套视图）',
            diskLogs: [
              { id: 'seq 2..35', eventType: '早期原始消息', summary: '硬盘原文一字未改，人类界面按 append 事件完整展示', visibility: 'shadowed' },
              { id: 'seq 36', eventType: 'user/message (replace)', summary: 'surfaceOp: { op: "replace", startSeq: 2, endSeq: 35 }', visibility: 'model' },
              { id: 'seq 37', eventType: 'compaction/summary', summary: '记录压缩元信息供界面渲染折叠提示条（模型不可见）', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '前缀保护', value: '达阈值才统一裁剪', tone: 'ok' },
              { label: '近期保留比', value: 'retainRatio = 0.16', tone: 'accent' },
              { label: '重启界面历史', value: '压缩前原文 100% 可见', tone: 'ok' },
            ],
            whatHappened:
              'DeepSeek Harness 把“保前缀缓存”和“保界面完整历史”放在最高优先级：没到水位线前绝不轻易动历史；到了阈值才集中裁剪或摘要，而且摘要请求直接复用热缓存，落盘时只追加一条替换指令，硬盘上的老消息一字节都不改。',
            engineMechanism:
              'agent/pre-step 阶段由 compaction-basic 统一调度：平时不让 tool-result-pruner 零散修改历史以免打断前缀缓存；触发压缩时先裁剪旧工具结果，必要时原样回放前缀命中热 KV Cache 生成摘要（retainRatio 0.16 且按工具对边界对齐），最后以 surfaceOp: replace 追加落盘。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 在每次 query() 入口就跑 5 级阶梯防线更早介入控窗，且全量压缩会通过置空 parentUuid 的 compact_boundary 截断重启后的界面恢复链。',
            watchOut:
              '为什么 DeepSeek Harness 压缩后重启界面还能看到完整老对话？因为前端读取的是 isAppendSurfaceEvent()（原始追加记录），而模型读取的是经过 surfaceOp: replace 投影后的视图——一份只追加日志，两套互不干扰的读法。',
          },
        },
      },
    ],
  },

  /* ========================================================================
     FRAME 2 · Step 1: Parallel File Reading (Why LLM Replies >= 2 Times)
     ======================================================================== */
  {
    index: 1,
    code: '02',
    shortTitle: '读取文件',
    fullTitle: 'Step 1 · 模型第 1 次回复请求读取 2 个文件，两套运行时在“何时读取”上完全不同',
    subtitle: '第 1 次调用模型时它看不到本地源码，只能吐出 tool_use 请求并交还控制权。看两套框架如何把两份文件正文读出来并送进第 2 次模型调用。',
    scenarios: [
      {
        id: 'parallel-2',
        label: '并行读 2 文件（2 次调用）',
        isMain: true,
        tone: 'ok',
        triggerText: '第 1 次模型流式回复同时输出 Read("src/auth.ts") 与 Read("src/session.ts")',
        engines: {
          'claude-code': {
            modelCallCount: '第 1 次模型调用 → 进第 2 次',
            cacheStatus: '下轮前缀命中 KV Cache',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: '第 1 次模型流式输出（0ms → 1400ms）',
                badge: 'stop_reason: tool_use',
                badgeTone: 'accent',
                lines: [
                  'chunk @ 650ms  → tool_use #1 闭合: Read({ path: "src/auth.ts" })',
                  'chunk @ 1250ms → tool_use #2 闭合: Read({ path: "src/session.ts" })',
                ],
              },
              {
                role: 'tool',
                label: 'StreamingToolExecutor 流式提前并行执行',
                badge: 'I/O 隐藏在流式输出窗口内',
                badgeTone: 'ok',
                lines: [
                  '660ms  开始读 auth.ts（不等回复结束！同步查 readFileState mtime）→ 720ms 就绪',
                  '1260ms 开始读 session.ts（与 #1 并发安全）→ 1330ms 就绪',
                  '1400ms 流式刚结束，两份正文早已就位，按 #1 → #2 原序交付！',
                ],
                why: '趁模型还在输出后续内容时就把磁盘 I/O 提前跑完，用并行隐藏等待时间，并靠 mtime 跳过未变更文件的重读。',
              },
            ],
            contextBlocks: [
              { label: '原前缀（System + Tools + 提问）', detail: '与第 1 次请求逐字节一致，第 2 次直接命中服务端缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'assistant: 2× tool_use', detail: 'Read("src/auth.ts") + Read("src/session.ts")', status: 'new', sizeHint: '第 1 次回复' },
              { label: 'user: 2× tool_result + 预取记忆', detail: 'auth.ts (142 行) + session.ts (98 行) + 后台预取好的记忆附件', status: 'new', sizeHint: '第 2 次首见源码' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'a-02', eventType: 'assistant', summary: '包含 2 个 Read tool_use 块', visibility: 'model' },
              { id: 'u-03', eventType: 'user (tool_result)', summary: '按原序回填 auth.ts 与 session.ts 正文', visibility: 'model' },
              { id: 'att-04', eventType: 'attachment', summary: '合入帧 01 后台预取的相关记忆卡片', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '执行时机', value: '闭合单个只读块即启动', tone: 'ok' },
              { label: '防重读缓存', value: 'readFileState mtime 校验', tone: 'accent' },
              { label: '累计模型调用', value: '即将进入第 2 次', tone: 'neutral' },
            ],
            whatHappened:
              '因为你在提问里直接给出了两个文件名，模型第 1 次回复一口气发出了 2 个 Read 请求。Claude Code 甚至不等整条回复吐完：第 650 毫秒刚收完第 1 个 Read JSON，就立刻在后台开始读硬盘；等第 1400 毫秒模型吐完字，两份文件早就读好了，立刻拼进上下文发起第 2 次模型调用。',
            engineMechanism:
              'StreamingToolExecutor.addTool() 在流式解析完单个 tool_use 块后，检查 tool.isConcurrencySafe(parsedInput) === true 即刻调度执行（流式路径无固定并发上限，静态批量默认上限 10），并结合 readFileState 检查文件 mtime（若前文已读同一范围且未修改则返回 file_unchanged 占位标记省 Token）。流式结束后通过 getRemainingResults() 严格按发出顺序交付结果，再注入预取记忆走 next_turn。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 故意放弃了这几百毫秒的提前读取，坚持等整条回复完全结束、先调用 live.settle() 写入持久化日志拿到 seq 后，再把两个 Read 送进上限 10 的并发池——用极小延迟换取零副作用取消与严格日志顺序。',
            watchOut:
              '为什么读两个文件模型不可能只答 1 次？因为单次推理中途无法停下来去访问本地磁盘，至少要「第 1 次发 tool_use → 宿主读取文件回填 → 第 2 次读正文作答」。',
          },
          'deepseek-harness': {
            modelCallCount: '第 1 次模型调用 → 进第 2 次',
            cacheStatus: '下轮前缀命中 KV Cache',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: '第 1 次模型流式输出（0ms → 1400ms）',
                badge: '流式期间零副作用',
                badgeTone: 'neutral',
                lines: [
                  'AssistantStreamAttempt 实时向前端推送文字帧，绝不提前执行工具',
                  '1400ms 回复闭合 → 先调 live.settle() 写入 assistant/message 拿到 seq 4',
                ],
                why: '先确立不可篡改的日志提交边界再执行工具，确保流式输出中途按取消时零副作用、无残留记录。',
              },
              {
                role: 'tool',
                label: 'ctx.tools.execute(calls, toolStep) 三段流水线',
                badge: '上限 10 滚动并发池',
                badgeTone: 'ok',
                lines: [
                  '1405ms 准备段：按序核对 ToolStep 快照 + 参数 deepFreeze 冻结',
                  '1410ms 执行段：Read(auth.ts) 与 Read(session.ts) 并行经 ctx.fs 读取文件',
                  '1480ms 收尾段：按原序写 tool/call 审计与 tool/result 模型可见事件 + step/end',
                ],
                why: '用受控并发池同时读取两份源码提速，同时按原顺序写回结果，并通过 ctx.fs 解耦本地与远端 SSH。',
              },
            ],
            contextBlocks: [
              { label: '原前缀（seq 0 + seq 3）', detail: '固定第 0 条系统段与提问，第 2 次自动命中前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'seq 4 assistant/message', detail: '已提交落盘的完整回复（含 2 个 Read tool_call）', status: 'new', sizeHint: '先落盘拿 seq' },
              { label: 'seq 6, 8 tool/result', detail: '按原序落盘的两份源码正文（进入 Step 2）', status: 'new', sizeHint: '第 2 次首见源码' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（严格递增序号）',
            diskLogs: [
              { id: 'seq 4', eventType: 'assistant/message', summary: 'live.settle() 先提交完整回复，内含 2 个 Read', visibility: 'model' },
              { id: 'seq 5, 7', eventType: 'tool/call', summary: '两条工具启动审计记录（仅审计不进模型）', visibility: 'log-only' },
              { id: 'seq 6, 8', eventType: 'tool/result', summary: '按原序写入 auth.ts 与 session.ts 正文', visibility: 'model' },
              { id: 'seq 9', eventType: 'step/end', summary: 'Step 1 正常结束，自动进入 Step 2', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '提交边界', value: 'live.settle() 先写后执行', tone: 'accent' },
              { label: '并发池上限', value: 'DEFAULT_MAX_PARALLEL = 10', tone: 'ok' },
              { label: '文件抽象层', value: 'ctx.fs（支持 Local / SSH）', tone: 'neutral' },
            ],
            whatHappened:
              'DeepSeek Harness 坚守“回复先写入日志拿到永久序号，再执行外部操作”。在模型流式输出的 1.4 秒里它只做前端实时展示，不访问磁盘；输出完成后立刻将回复持久化拿到 seq 4，再核对工具快照、冻结参数，放进并发池同时读出两份文件，最后按原序把结果记入日志进入第 2 次调用。',
            engineMechanism:
              'AssistantStreamAttempt 同步完成前端推流、块组装和时间戳记录；live.settle() 落盘拿到 seq 后，ctx.tools.execute() 将整批调用拆为 prepare（串行核对 ToolStep + deepFreeze）→ dispatch（上限 10 并发池经 ctx.fs 执行）→ complete（按原序写 tool/result 并广播监控），最后写 step/end。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 的 StreamingToolExecutor 在第 650ms 刚闭合第 1 个块就开始读取文件，省下了 1400ms 之后的磁盘等待时间，但在流式取消时需要清理已经启动的后台工具。',
            watchOut:
              '因为工具通过 ctx.fs 接口解耦，如果当前会话配置为远端 SSH 后端，这里的两次 Read 会零改动地直接去读远端服务器上的文件。',
          },
        },
      },
      {
        id: 'serial-3',
        label: '串行依赖读（3 次调用）',
        tone: 'warn',
        triggerText: '用户没提 session.ts，模型第 1 次只读了 auth.ts，读到 import ./session 后第 2 次才请求读 session.ts',
        engines: {
          'claude-code': {
            modelCallCount: '第 1 次 → 第 2 次 → 第 3 次调用',
            cacheStatus: '每次均复用前序 KV Cache',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: '第 1 次模型调用：只知道入口文件',
                badge: 'Step 1',
                badgeTone: 'accent',
                lines: ['tool_use: Read({ path: "src/auth.ts" })'],
              },
              {
                role: 'tool',
                label: '读回 auth.ts，暴露依赖线索',
                badge: '发现 import',
                badgeTone: 'warn',
                lines: ['line 18: import { verifySessionTTL } from "./session"'],
              },
              {
                role: 'assistant',
                label: '第 2 次模型调用：顺着依赖继续读',
                badge: 'Step 2（多 1 趟往返）',
                badgeTone: 'warn',
                lines: ['tool_use: Read({ path: "src/session.ts" }) → 读完后进入第 3 次调用定根因'],
                why: '模型推理中途无法停下来补读文件，发现新依赖就必须再发起一轮新的工具调用往返。',
              },
            ],
            contextBlocks: [
              { label: '原前缀 + 第 1 轮 Read/Result', detail: '第 2、3 次请求均命中前序服务端 KV Cache', status: 'cached', sizeHint: '复用不重算' },
              { label: '第 2 轮 Read(session.ts) + 正文', detail: '新增的依赖文件正文，只需对这段做 Prefill', status: 'new', sizeHint: '增量计算' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 't1', eventType: 'assistant + tool_result', summary: '第 1 轮：Read(auth.ts) 及其正文', visibility: 'model' },
              { id: 't2', eventType: 'assistant + tool_result', summary: '第 2 轮：Read(session.ts) 及其正文', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '模型调用次数', value: '3 次（比并行多 1 次）', tone: 'warn' },
              { label: '额外代价', value: '多 1 趟网络 RTT + 解码', tone: 'warn' },
              { label: '前序缓存', value: '命中（仅算新增段）', tone: 'ok' },
            ],
            whatHappened:
              '同样是读两个文件，如果模型一开始不知道第二个文件名，只能先读第 1 个、回传给模型看懂 import、模型第 2 次再请求读第 2 个，最终第 3 次才凑齐代码。这就是为什么提问时直接给出关键文件路径能明显提速。',
            engineMechanism:
              '每一轮依赖追查都会走一次 query() 的 next_turn 循环。好在前缀缓存按从头逐字节比对生效，第 1 轮的提示词和 auth.ts 正文都会被服务端缓存复用，第 2、3 次请求只对新增内容计全价。',
            otherEngineContrast:
              '在串行依赖场景下，Claude Code 与 DeepSeek Harness 都需要 3 次模型调用——这是无状态大模型协议本身决定的最小往返次数，与框架无关。',
            watchOut:
              '如果要排查的不是 2 个文件而是 30 个文件，串行或主窗口硬读都会很快撑满上下文：Claude Code 会用 AgentTool 派生只读 Explore 子代理隔离探索；DeepSeek Harness 则还可切到 PTC（run_code）用沙箱脚本一次批量过滤只用 inspect() 返回精炼结论。',
          },
          'deepseek-harness': {
            modelCallCount: 'Step 1 → Step 2 → Step 3（3 次调用）',
            cacheStatus: '自动前缀缓存持续命中',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: 'Step 1（第 1 次调用）',
                badge: 'live.settle() seq 4',
                badgeTone: 'accent',
                lines: ['tool_call: Read("src/auth.ts") → 回填正文发现 import ./session'],
              },
              {
                role: 'assistant',
                label: 'Step 2（第 2 次调用）',
                badge: 'live.settle() seq 10',
                badgeTone: 'warn',
                lines: ['tool_call: Read("src/session.ts") → 回填正文后进 Step 3 定根因'],
              },
            ],
            contextBlocks: [
              { label: 'seq 0..8（前缀 + Step 1）', detail: '第 0 条系统段与 Step 1 原样保持，自动命中前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'seq 10..13（Step 2 新增）', detail: '仅新增 Read(session.ts) 与正文，进入 Step 3 推理', status: 'new', sizeHint: '增量计算' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 4..9', eventType: 'Step 1 完整记录', summary: 'Read(auth.ts) → tool/result → step/end', visibility: 'model' },
              { id: 'seq 10..15', eventType: 'Step 2 完整记录', summary: 'Read(session.ts) → tool/result → step/end', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '模型调用次数', value: '3 次（Step 1~3）', tone: 'warn' },
              { label: '日志序', value: '严格单调递增可回溯', tone: 'ok' },
              { label: '大范围备选', value: '可切 PTC (run_code)', tone: 'accent' },
            ],
            whatHappened:
              '每发现一个新依赖文件，DeepSeek Harness 就顺着主循环自然推进一个完整的 Step（Step 1 → Step 2 → Step 3）。每一步都按固定格式落盘并保持开头不变以维持前缀缓存命中。',
            engineMechanism:
              'Step 1 写完 step/end 后进入 Step 2 的 preStep()，固定第 0 条系统段与历史前缀不变；所有工具调用与结果按严格递增 seq 记入同一本日志。若排查规模扩大到几十个文件，可一键切到 PTC 根注册表，让模型写一段 TypeScript 在隔离 Node 沙箱内循环读完过滤，仅通过 inspect() 输出关键 3 行，把几十轮压成 1 轮。',
            otherEngineContrast:
              'Claude Code 面对 30 个文件时主要通过 AgentTool 派生空白上下文的 Explore 子代理隔开检索噪声；DeepSeek Harness 除了子代理外还原生提供 PTC 沙箱脚本编排。',
            watchOut:
              '记住最小往返换算：总模型调用次数 = 串联依赖的工具批次数 + 1 次最终作答。减少串联批次（提问给清路径、并发只读或上 PTC）是提速最直接的杠杆。',
          },
        },
      },
      {
        id: 'truncated-or-err',
        label: '超大文件或读报错',
        tone: 'danger',
        triggerText: '读到了一个 300KB 超大日志文件，或模型把路径拼错成 src/auth_old.ts（ENOENT）',
        engines: {
          'claude-code': {
            modelCallCount: '不中断主循环，下轮模型自行调整',
            cacheStatus: '单条 50K 字符上限保护',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'tool',
                label: '情况 A · 读到 300KB 大日志（触发体积保护）',
                badge: '存盘换开头预览',
                badgeTone: 'warn',
                lines: [
                  '超过 DEFAULT_MAX_RESULT_SIZE_CHARS (50,000 字符) 上限',
                  '完整正文自动写入本地临时文件，tool_result 仅返回前段预览 + 文件路径',
                ],
                why: '防止单个大文件瞬间占满上下文窗口导致高额费用或 413 报错，同时保留文件路径方便模型按行号分段查。',
              },
              {
                role: 'tool',
                label: '情况 B · 路径拼错 ENOENT（错误转可读文本）',
                badge: 'is_error: true · 不级联中止',
                badgeTone: 'danger',
                lines: [
                  'tool_result: { is_error: true, content: "ENOENT: no such file src/auth_old.ts" }',
                  '普通 Read 失败不触发 siblingAbortController，同批另一个 Read(session.ts) 正常完成',
                ],
                why: '把异常变成可读报错交回模型自行纠偏，而不是直接崩掉整场会话，也不误伤同批其他只读任务。',
              },
            ],
            contextBlocks: [
              { label: '原前缀 + tool_use', detail: 'assistant 里仍留着 Read("src/auth_old.ts") 调用记录', status: 'cached', sizeHint: '调用意图' },
              { label: 'tool_result（预览或错误）', detail: '受 50K/100K Token/200K 聚合三道上限保护，或带 is_error: true', status: 'new', sizeHint: '真实结果' },
            ],
            diskFileLabel: '临时溢写文件 + JSONL 错误记录',
            diskLogs: [
              { id: 'a-02', eventType: 'assistant (tool_use)', summary: 'Read("src/auth_old.ts") —— 仅代表调用意图', visibility: 'model' },
              { id: 'u-03', eventType: 'user (tool_result)', summary: 'is_error: true 或“已截断，完整内容见临时路径”', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '单条默认存盘', value: '50,000 字符', tone: 'warn' },
              { label: '单条硬上限', value: '100,000 Token (~400KB)', tone: 'warn' },
              { label: '单消息聚合上限', value: '200,000 字符', tone: 'accent' },
            ],
            whatHappened:
              '如果把 300KB 文件全文直接写入上下文，一轮就会耗尽上下文窗口；如果读文件报错就直接抛异常，整场会话就会中断。因此运行时把超大结果落到磁盘只提供预览，把报错包装成可读文本返回模型，让模型下一轮按行号分段读取或换路径搜索。',
            engineMechanism:
              'Claude Code 在 toolLimits.ts 设立三道防线：单条超 50,000 字符落盘换预览、单条绝对硬上限 100,000 Token、单条消息内所有并发工具结果总和不超过 200,000 字符。执行抛错不会崩溃主循环，且非 Bash 工具（Read / WebFetch）失败互不级联中止。',
            otherEngineContrast:
              'DeepSeek Harness 同样在 tools/post-execute 阶段将超大结果溢写到外部文件只留摘要指针，并将读取错误落盘为结构化 isError: true 的 tool/result。',
            watchOut:
              '排障铁律：看到 assistant 里出现 Read("src/auth.ts") 绝对不能断定模型已经读过完整源码！必须查配对的 tool_result——它可能是报错、可能被截断成预览、也可能命中缓存返回了占位标记。',
          },
          'deepseek-harness': {
            modelCallCount: '不中断主循环，下轮模型自行调整',
            cacheStatus: '写入前溢写防撑满窗口',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'tool',
                label: '情况 A · 300KB 大日志在 tools/post-execute 被溢写',
                badge: '写入上下文前存外部文件',
                badgeTone: 'warn',
                lines: [
                  'spill 插件拦截超大输出，写入外部文件，上下文仅保留摘要指针与路径',
                ],
                why: '在结果写入上下文之前就把体积拦在门外，既保护上下文预算又保留完整原始文件供按需检索。',
              },
              {
                role: 'tool',
                label: '情况 B · 路径报错或命中 guard() 守卫',
                badge: 'isError: true',
                badgeTone: 'danger',
                lines: [
                  '落盘结构化错误 tool/result，模型下一 Step 读取错误原因后改查正确路径',
                ],
                why: '把读取失败转为结构化日志并反馈给模型，让模型在下一步自主修正路径而不是中断任务。',
              },
            ],
            contextBlocks: [
              { label: '原前缀 + assistant/message', detail: '已提交的 tool_call 记录', status: 'cached', sizeHint: '缓存命中' },
              { label: 'tool/result（指针或错误）', detail: '仅含外部文件路径指针，或结构化错误文本', status: 'new', sizeHint: '轻量安全' },
            ],
            diskFileLabel: '外部溢写文件 + session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 5', eventType: 'tool/call', summary: '记录本次调用参数（深层冻结）', visibility: 'log-only' },
              { id: 'seq 6', eventType: 'tool/result', summary: '溢写摘要指针或 isError: true 错误详情', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '溢写挂载点', value: 'tools/post-execute', tone: 'warn' },
              { label: '报错隔离', value: '不中断主循环', tone: 'ok' },
              { label: '日志审计', value: '完整记录失败原因', tone: 'neutral' },
            ],
            whatHappened:
              '大输出在进入模型上下文之前就被外挂的溢写插件存到外部文件，只把轻量路径指针放进日志；遇到文件不存在或被安全守卫拒绝，同样生成结构化错误结果交回模型，不会打崩循环。',
            engineMechanism:
              '在 ctx.tools.execute() 的收尾段（tools/post-execute），溢写插件按原序拦截超大结果并转存外部文件；调用异常或被拒绝则转为结构化错误 tool/result 落盘，随后冻结并广播给只读监控插件。',
            otherEngineContrast:
              'Claude Code 用三道字符/Token 硬阈值控制单条与单轮聚合输出体积；DeepSeek Harness 通过可插拔的 tools/post-execute 插件实现溢写与重复调用提醒。',
            watchOut:
              '无论哪套框架，排障时都要按 tool_call_id 找配对的 tool_result，确认既没报错也没被截断掉关键行。',
          },
        },
      },
    ],
  },

  /* ========================================================================
     FRAME 3 · Step 2: Code Edit (Exclusive Barrier, Permissions & Guard)
     ======================================================================== */
  {
    index: 2,
    code: '03',
    shortTitle: '修改代码',
    fullTitle: 'Step 2 · 模型分析完源码，调用 Edit("src/session.ts") 修改代码',
    subtitle: '从只读切到写文件，并发立刻切换为串行互斥。对比两套框架在“前置扩展能否改写参数”与“权限守卫”上的关键工程分歧。',
    scenarios: [
      {
        id: 'edit-approved',
        label: '校验通过并保存修改',
        isMain: true,
        tone: 'ok',
        triggerText: '第 2 次模型调用定位到 session.ts 过期比较符号写反，发出 Edit("src/session.ts")',
        engines: {
          'claude-code': {
            modelCallCount: '第 2 次模型调用 → 进第 3 次',
            cacheStatus: '写操作串行执行',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'diff',
                label: 'Edit("src/session.ts") 修改内容',
                badge: 'isConcurrencySafe = false',
                badgeTone: 'warn',
                lines: [
                  '- if (now - session.updatedAt < TTL_MS) return "expired";',
                  '+ if (now - session.updatedAt > TTL_MS) return "expired";',
                ],
              },
              {
                role: 'system',
                label: '校验与权限裁决流水线（顺序通过）',
                badge: '允许 PreToolUse 改参',
                badgeTone: 'ok',
                lines: [
                  '1. 串行互斥：等待前序所有并发只读完成，后续调用须等本次写完',
                  '2. 两阶段校验（Zod + 业务校验）→ 运行 PreToolUse 钩子（可返回 updatedInput 修正参数）',
                  '3. 汇总 8 个权限来源（Deny > Ask > Allow）→ 放行并直接写入本地文件（可叠加沙箱 / Worktree）',
                ],
                why: '写文件会改变真实磁盘状态：串行互斥防并发写花文件，参数校验与权限规则防误改关键代码。',
              },
            ],
            contextBlocks: [
              { label: '前两轮历史（含两份源码）', detail: '继续命中服务端前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'assistant: Edit(session.ts)', detail: '第 2 次模型调用产出的修改请求', status: 'new', sizeHint: '写操作意图' },
              { label: 'user: tool_result (Edit 成功)', detail: '磁盘写入成功确认 + 变更 Diff 片段', status: 'new', sizeHint: '交回第 3 轮' },
            ],
            diskFileLabel: 'src/session.ts 已落盘 + JSONL 追记',
            diskLogs: [
              { id: 'a-05', eventType: 'assistant', summary: 'tool_use: Edit("src/session.ts", old → new)', visibility: 'model' },
              { id: 'u-06', eventType: 'user (tool_result)', summary: '文件更新成功，触发 PostToolUse 钩子', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '并发模式', value: '串行互斥（写屏障）', tone: 'warn' },
              { label: '前置钩子', value: 'PreToolUse 可改写参数', tone: 'accent' },
              { label: '权限裁决', value: '8 来源 Deny > Ask > Allow', tone: 'ok' },
            ],
            whatHappened:
              '模型读懂两份源码后，发现是 session.ts 里过期判断的大于/小于号写反了，于是发出 Edit 工具调用。因为改文件有副作用，执行器立刻切到串行互斥模式，依次通过格式校验、PreToolUse 钩子和权限规则，确认安全后真正修改磁盘文件，再把成功确认交回给第 3 次模型调用。',
            engineMechanism:
              'FileEditTool 的 isConcurrencySafe 默认返回 false，触发串行排队；依次经 Zod 结构校验、工具自定义校验、runPreToolUseHooks（支持显式返回 updatedInput 修正入参）与 8 来源权限规则裁决（拒绝优先于询问、询问优先于允许），最后直连本机文件系统写入（按配置可叠加 OS 沙箱或 Git Worktree）。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 严禁前置扩展改写入参（一进入准备段就 deepFreeze 冻结），在常规审批后还额外设有一层不可绕过的同步 guard() 守卫，并且通过 ctx.fs 接口解耦，换到远端 SSH 或容器里零改工具代码。',
            watchOut:
              '为什么 Claude Code 允许 PreToolUse 改参而 DeepSeek Harness 禁止？前者看重个人终端里的本地自动化便利（比如自动补全路径或加安全参数），后者看重平台级审计与离线回放的严格逐字段一致。',
          },
          'deepseek-harness': {
            modelCallCount: '第 2 次模型调用 → 进第 3 次',
            cacheStatus: '写操作串行 + 参数冻结',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'diff',
                label: 'Edit("src/session.ts") · 准备段核对与冻结',
                badge: '入参只读不可改写',
                badgeTone: 'accent',
                lines: [
                  '- if (now - session.updatedAt < TTL_MS) return "expired";',
                  '+ if (now - session.updatedAt > TTL_MS) return "expired";',
                ],
                why: '一进准备段就锁定模型原始修改参数为只读，杜绝日志记录的意图与实际落盘内容不一致。',
              },
              {
                role: 'system',
                label: '三段流水线 + 双重门禁（审批 + guard）',
                badge: 'ctx.fs 接口解耦',
                badgeTone: 'ok',
                lines: [
                  '1. 串行写屏障 + ToolStep 核对工具对象引用 + 入参 deepFreeze 深层冻结',
                  '2. 关卡 1: tools/pre-execute 常规审批 → 关卡 2: ctx.tools.guard() 同步守卫（不可绕过）',
                  '3. 经抽象接口 ctx.fs 写入（切换 SSH / 容器后端零改动；可选插件核验此前已读过 session.ts）',
                ],
                why: '即便在全自动免审模式下也靠不可绕过的 guard() 守住安全底线，并通过 ctx.fs 支持跨本机/容器/SSH 写入。',
              },
            ],
            contextBlocks: [
              { label: 'Step 1 完整前缀', detail: '自动命中前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'seq 10 assistant/message', detail: 'live.settle() 先落盘 Edit 调用', status: 'new', sizeHint: '先落盘拿 seq' },
              { label: 'seq 12 tool/result', detail: 'ctx.fs 写入成功结果，进入 Step 3', status: 'new', sizeHint: '交回第 3 轮' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（参数与执行严格一致）',
            diskLogs: [
              { id: 'seq 10', eventType: 'assistant/message', summary: 'Edit("src/session.ts")（模型原始入参）', visibility: 'model' },
              { id: 'seq 11', eventType: 'tool/call', summary: '冻结后的入参与实际执行逐字节一致', visibility: 'log-only' },
              { id: 'seq 12', eventType: 'tool/result', summary: '写入成功 + step/end 进入 Step 3', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '参数保护', value: 'deepFreeze 禁止篡改', tone: 'accent' },
              { label: '硬安全底线', value: 'ctx.tools.guard() 单向否决', tone: 'ok' },
              { label: '执行后端', value: 'ctx.fs (Local / SSH / 沙箱)', tone: 'neutral' },
            ],
            whatHappened:
              '写操作同样进入串行写屏障。DeepSeek Harness 的特别之处在于进入准备段就把参数冻结为只读，禁止前置插件擅自修改参数，防止日志记的是参数 A、实际改的是参数 B；审批完还要再过一层全自动模式也绕不过的同步守卫，才通过抽象文件接口写入文件。',
            engineMechanism:
              '在 pipeline.ts 的 prepare 阶段，参数经深拷贝并 deepFreeze；先过 tools/pre-execute 审批，再过同步守卫 ctx.tools.guard()（只返回否决或弃权，没有放行返回值）。执行段通过 ctx.fs Seam 落盘，开启先读后改事件插件时会自动在 fs/* 拦截未读先写。',
            otherEngineContrast:
              '切换到 Claude Code 可以看到：CC 允许 PreToolUse 钩子返回 updatedInput 修正参数，并默认直连本机文件系统换取最低延迟。',
            watchOut:
              '全自动免审模式并不等于无安全底线：DeepSeek Harness 的 guard() 独立于常规审批之外，只能否决或弃权，保证红线永远不可绕过。',
          },
        },
      },
      {
        id: 'user-denied',
        label: '用户点“拒绝”',
        tone: 'warn',
        triggerText: '模型尝试修改受保护配置文件（或高危命令），弹出确认框后用户点击“拒绝”并留言“只改 session.ts”',
        engines: {
          'claude-code': {
            modelCallCount: '循环不崩溃，继续进下一轮调整方案',
            cacheStatus: '拒绝理由作为 tool_result 回传',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: '权限弹窗（命中 Ask 规则）',
                badge: '用户点击拒绝',
                badgeTone: 'danger',
                lines: [
                  '工具未触碰磁盘，canUseTool() 将此次拦截记入 permission_denials 清单',
                ],
              },
              {
                role: 'tool',
                label: '回填给下一轮模型的 tool_result',
                badge: 'is_error: true',
                badgeTone: 'warn',
                lines: [
                  '用户拒绝了该操作，附言：“不要动全局配置，只修改 src/session.ts”',
                ],
                why: '把拒绝原因和人工指令传回模型，既保持工具调用协议合法，又让模型下一轮顺着你的约束改方案。',
              },
            ],
            contextBlocks: [
              { label: '原前缀 + 被拒的 tool_use', detail: '必须配对回填 tool_result 保持协议合法', status: 'cached', sizeHint: '协议配对' },
              { label: 'user: tool_result (拒绝理由)', detail: '把你的拒绝和附言送回模型，下一轮立刻按新约束重改', status: 'new', sizeHint: '纠偏反馈' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'u-rej', eventType: 'user (tool_result)', summary: 'is_error: true + 用户拒绝原因（最终结果汇总 permission_denials）', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '磁盘改动', value: '0（完全未执行）', tone: 'ok' },
              { label: '主循环状态', value: '继续推进（不崩溃）', tone: 'accent' },
              { label: '拒绝记录', value: '计入 permission_denials', tone: 'neutral' },
            ],
            whatHappened:
              '很多新手以为点“拒绝”会直接把整个对话杀掉。其实不会：宿主只是拦下这次高风险操作、不动磁盘，然后把“用户拒绝了，原因是……”打包成一条 tool_result 喂回给模型。下一轮模型看见你的意见，立刻按新约束切换为安全方案。',
            engineMechanism:
              'QueryEngine.submitMessage() 包装了 canUseTool() 以记录所有权限拒绝事件（最终写入结果消息的 permission_denials 字段供桌面端/SDK 消费），并将拒绝作为错误 tool_result 返回主循环继续推进。',
            otherEngineContrast:
              'DeepSeek Harness 的处理理念一致：审批被拒或触发 guard() 单向否决，同样落盘一条 isError: true 的 tool/result 供下一轮模型调整方案。',
            watchOut:
              '实战技巧：在审批弹窗点拒绝时，多写半句原因（比如“别改配置文件，只修函数逻辑”），模型下一轮的修正命中率会高得多。',
          },
          'deepseek-harness': {
            modelCallCount: '循环不崩溃，继续进下一 Step 调整',
            cacheStatus: '拒绝事实完整落盘审计',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: 'tools/pre-execute 审批被拒或 guard() 否决',
                badge: '阻断外部副作用',
                badgeTone: 'danger',
                lines: [
                  '不进入 dispatch 执行段，不调用 ctx.fs / ctx.subprocess',
                ],
              },
              {
                role: 'tool',
                label: '落盘 isError: true 的 tool/result',
                badge: '审计留痕',
                badgeTone: 'warn',
                lines: [
                  '将拒绝原因与用户附言写入日志并传给下一步，模型读取后调整修改方案',
                ],
                why: '既留下不可篡改的拦截审计记录，又把人工约束反馈给模型，驱动下一步重新规划安全改法。',
              },
            ],
            contextBlocks: [
              { label: '原前缀 + 被拒的 tool_call', detail: '已提交的调用必须配对 tool/result', status: 'cached', sizeHint: '协议配对' },
              { label: 'seq 12 tool/result (拒绝)', detail: 'isError: true + 拒绝理由进入下一 Step', status: 'new', sizeHint: '纠偏反馈' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 11', eventType: 'tool/call', summary: '记录模型曾发起高风险操作提议', visibility: 'log-only' },
              { id: 'seq 12', eventType: 'tool/result', summary: 'isError: true + 审批/守卫拒绝理由（永久可审计）', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '外部副作用', value: '0（未进入执行段）', tone: 'ok' },
              { label: '主循环状态', value: '进入下一 Step 调整', tone: 'accent' },
              { label: '审计轨迹', value: '提议与拦截均永久落盘', tone: 'neutral' },
            ],
            whatHappened:
              '无论是人工点拒绝，还是被不可绕过的 guard() 拦停，操作都不会进入执行段，磁盘毫发无损；同时“模型提议过什么、为什么被拦下”会一字不差记在只追加日志里，下一轮模型读到拒绝理由后重新规划安全改法。',
            engineMechanism:
              'prepare 阶段返回拒绝结果后跳过 dispatch，在 complete 阶段写入 isError: true 的 tool/result 并广播只读审计事件，随后写 step/end 推进下一 Step。',
            otherEngineContrast:
              'Claude Code 同样会把拒绝转为错误 tool_result 喂回模型，并在最终结果里额外汇总 permission_denials 清单。',
            watchOut:
              '如果被拒的是 guard() 硬红线，即使系统运行在全自动免审模式下也绝对放行不了。',
          },
        },
      },
    ],
  },

  /* ========================================================================
     FRAME 4 · Step 3: Sandbox Testing, Failure Loop & API Error Recovery
     ======================================================================== */
  {
    index: 3,
    code: '04',
    shortTitle: '运行测试',
    fullTitle: 'Step 3 · 模型运行 pnpm test auth 验证：测试失败如何驱动“修复 → 重测”闭环？',
    subtitle: '改完代码不会直接结束，模型在第 3 次调用运行测试命令。查看真实报错如何回流修复直至全部通过，以及中途遇到 429/413 如何原地恢复。',
    scenarios: [
      {
        id: 'test-loop',
        label: '首次失败 → 二次修复通过',
        isMain: true,
        tone: 'ok',
        triggerText: '第 3 次模型调用发出 Bash("pnpm test auth")：首次失败 2 个用例，回流修复后重测全部通过',
        engines: {
          'claude-code': {
            modelCallCount: '第 3 次测试 → 修复 → 全部通过',
            cacheStatus: '真实终端报错回流',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'terminal',
                label: 'OS 沙箱首次运行：Bash("pnpm test auth")',
                badge: 'exit code 1 · FAIL',
                badgeTone: 'danger',
                lines: [
                  '预检：Bash allow 分类器与 PreToolUse 并行启动 → macOS Seatbelt / Linux bubblewrap 沙箱执行',
                  'FAIL src/auth.test.ts > expires after 30m: Expected "expired", got "valid" (毫秒/秒单位差 1000 倍)',
                ],
                why: '不轻信模型自称“改好了”，而是用真实测试在 OS 沙箱里跑出客观反馈，同时并行做安全预检压低等待时间。',
              },
              {
                role: 'terminal',
                label: '报错回流 → 模型二次 Edit 修正单位 → 重测全部通过',
                badge: 'PASS (12/12)',
                badgeTone: 'ok',
                lines: [
                  '首次报错堆栈作为 tool_result 返回模型 → 模型补修 TTL_SEC * 1000 → 重跑 pnpm test auth',
                  '✓ src/auth.test.ts (12 passed) 182ms',
                ],
              },
            ],
            contextBlocks: [
              { label: '前序前缀 + 首次 Edit', detail: '持续命中服务端前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: '首次 FAIL 堆栈 → 二次 Edit', detail: '真实环境报错驱动模型自我纠偏', status: 'new', sizeHint: '自主迭代' },
              { label: '重测 PASS (12/12)', detail: '测试全部通过的结果送入第 4 次模型调用做总结', status: 'new', sizeHint: '准备收尾' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 't-fail', eventType: 'tool_result (Bash)', summary: 'exit 1: FAIL src/auth.test.ts (单位换算报错堆栈)', visibility: 'model' },
              { id: 'e-fix2', eventType: 'assistant + tool_result', summary: '模型二次 Edit 补乘 1000，写入成功', visibility: 'model' },
              { id: 't-pass', eventType: 'tool_result (Bash)', summary: 'exit 0: PASS (12/12)，进入帧 05 最终总结', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '沙箱隔离', value: 'Seatbelt / bubblewrap', tone: 'ok' },
              { label: '并行预检', value: '分类器与 PreToolUse 并行', tone: 'accent' },
              { label: '兄弟级联', value: '仅 Bash 错触发 siblingAbort', tone: 'warn' },
            ],
            whatHappened:
              '写完代码第一次运行测试失败，是真实开发中最常见的情况。宿主在操作系统沙箱里跑完命令，把原始报错栈截断后返回上下文；模型看到“秒和毫秒差了 1000 倍”，立刻再次修改一行并重跑测试，直到 12/12 全部通过。',
            engineMechanism:
              'toolExecution.ts 对 Bash 工具推测性提前启动安全分类器，使其与 PreToolUse Hook 并行执行以压低等待延迟；实际命令在 OS 级沙箱内运行限制写目录与外网。注意 StreamingToolExecutor 规定只有 Bash 命令报错时才由 siblingAbortController 级联中止同批其他工具。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 通过抽象接口 ctx.subprocess 运行命令（本地、容器、远端 SSH 同一套代码），同时产出结构化结果（供 PTC 脚本处理）与格式化文本（供模型阅读），超长报错日志写入前先溢写外文件。',
            watchOut:
              '现代 Agent 之所以比纯对话框强大，不在于它第一遍就能写对所有代码，而在于它能拿到真实的编译/测试报错并自己迭代到通过。',
          },
          'deepseek-harness': {
            modelCallCount: 'Step 3 失败 → Step 4 修复 → Step 5 通过',
            cacheStatus: '每步清晰递增可追溯',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'terminal',
                label: 'ctx.subprocess 首次运行：pnpm test auth',
                badge: 'exit code 1 · FAIL',
                badgeTone: 'danger',
                lines: [
                  '准备段冻结命令参数并过 guard() → 按环境配置路由至本机/容器/SSH 沙箱带超时运行',
                  'FAIL src/auth.test.ts: Expected "expired", got "valid" (TTL 单位未乘 1000)',
                ],
                why: '用受控子进程和超时机制安全验证修改效果，确保挂死测试不会拖垮进程且可无缝切到远端测试环境。',
              },
              {
                role: 'terminal',
                label: '失败落盘回流 → 二次修改重测通过',
                badge: 'PASS (12/12)',
                badgeTone: 'ok',
                lines: [
                  '同时产出结构化 value 与格式化文本 content；若报错超长，写入上下文前由 spill 溢写存盘',
                  '下一 Step 模型二次 Edit 后重跑 → ✓ 12 passed',
                ],
              },
            ],
            contextBlocks: [
              { label: '前序前缀（Step 1~2）', detail: '自动命中前缀缓存', status: 'cached', sizeHint: '缓存命中' },
              { label: 'Step 3 FAIL + Step 4 补修', detail: '报错文本与二次修改按严格 seq 依次追加', status: 'new', sizeHint: '可追溯迭代' },
              { label: 'Step 5 PASS (12/12)', detail: '验证通过，进入最终总结步', status: 'new', sizeHint: '准备收尾' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 15', eventType: 'tool/result (FAIL)', summary: 'exit 1 失败断言文本（超长时先溢写外部文件）', visibility: 'model' },
              { id: 'seq 16..20', eventType: 'Step 4 二次修复', summary: 'Edit 修正毫秒换算并写入成功', visibility: 'model' },
              { id: 'seq 21..24', eventType: 'Step 5 重测 PASS', summary: 'exit 0: 12 passed，进入帧 05 最终总结', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '命令执行层', value: 'ctx.subprocess（可切 SSH）', tone: 'accent' },
              { label: '输出双通道', value: '结构化 value + 模型文本', tone: 'ok' },
              { label: '超时与溢写', value: '超时受控 + 写入前溢写', tone: 'neutral' },
            ],
            whatHappened:
              '测试命令经抽象子进程接口在受控环境（本机、沙箱或远端测试机）带超时运行。首次测试失败后，报错文本被写成正式 tool/result 进入下一步，模型读懂报错自动二次修改并重跑直到全部通过，每一轮修改与结果都有清晰的递增序号可复盘。',
            engineMechanism:
              'ctx.tools.execute() 在 dispatch 段给子进程挂载工具级超时策略，产出 value（给 PTC 脚本用）与 content（给模型用）双份结果；若报错日志巨大，tools/post-execute 会在写入上下文前自动溢写外部文件防止超出上下文窗口。',
            otherEngineContrast:
              'Claude Code 默认直连本机加 OS 沙箱，并针对 Bash 专门做了“安全分类与 PreToolUse 并行预检”和“仅 Bash 出错级联中止兄弟工具”两项终端优化。',
            watchOut:
              '如果测试一直修不好陷入死循环怎么办？两套框架都有轮次/预算上限兜底（见帧 06 故障演练）。',
          },
        },
      },
      {
        id: 'api-error',
        label: '429/529 或 413 恢复',
        tone: 'danger',
        triggerText: '调用大模型途中遭遇 429 限流、连续 3 次 529 过载，或收到 413 prompt_too_long 报错',
        engines: {
          'claude-code': {
            modelCallCount: '循环内无感自愈重试',
            cacheStatus: '错误暂扣不暴露给前端',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: '情况 A · 429 / 529 限流与过载（withRetry + Fallback）',
                badge: '连续 3 次 529 切备用模型',
                badgeTone: 'warn',
                lines: [
                  '429/529 先在 withRetry 层指数退避重试',
                  '连续 3 次 529 抛 FallbackTriggeredError：清空半截回复、给已出现 tool_use 补错误结果、重建执行器并切备用模型',
                ],
                why: '把瞬时限流与上游过载消化在运行时内部，并清理半截回复防协议错乱，让用户无感完成任务。',
              },
              {
                role: 'system',
                label: '情况 B · 413 prompt_too_long（暂扣 + 两级被动压缩）',
                badge: '不直接打断前端',
                badgeTone: 'danger',
                lines: [
                  '413 先扣留在 assistantMessages 不向外 yield',
                  '先走 collapse_drain_retry 提交暂存折叠；不够再走 reactive_compact_retry 强制压缩后原地重试（仍失败才交出错误并跳过 Stop Hook）',
                ],
                why: '遇到上下文超限时先原地自动压缩救场，避免直接把红色报错甩给用户打断整场长任务。',
              },
            ],
            contextBlocks: [
              { label: '失败的半截回复', detail: '已清空或暂扣，绝不直接混进重试后的上下文', status: 'skipped', sizeHint: '彻底隔离' },
              { label: '压缩后的精简上下文', detail: '413 压短或切备用模型后，带着干净历史原地重发', status: 'new', sizeHint: '干净重发' },
            ],
            diskFileLabel: '仅记录干净恢复后的最终消息',
            diskLogs: [
              { id: 'sys-fb', eventType: 'system (warning)', summary: '切备用模型时提示“因高需求已切换备用模型”', visibility: 'log-only' },
              { id: 'a-ok', eventType: 'assistant', summary: '恢复成功后才正式向调用方输出干净回复', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '错误扣留', value: 'Withholding 静默恢复', tone: 'ok' },
              { label: '413 恢复链', value: 'collapse_drain → reactive_compact', tone: 'warn' },
              { label: '备用切换条件', value: '连续 3 次 529', tone: 'accent' },
            ],
            whatHappened:
              '调 API 偶发限流或突然报 413 超长时，Claude Code 不会立刻把报错甩到用户脸上：它把可恢复错误扣在循环内部，413 就地压缩再重发，连续 3 次 529 就清空半截回复切备用模型重发。只要重试成功，用户几乎无感知。',
            engineMechanism:
              'query.ts 实现了错误扣留策略（Withholding）：413 依次走 collapse_drain_retry 和 reactive_compact_retry 两个继续点，压缩均失败才 yield 错误、执行 executeStopFailureHooks 并直接 return（跳过 Stop Hook）。遇 FallbackTriggeredError 时调用 yieldMissingToolResultBlocks()、清空 assistantMessages 并重建 StreamingToolExecutor。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 把失败半截流落盘记作 assistant/attempt（物理隔离在模型历史外），再派发 agent/request-error 给 llm-retry 或 compaction-basic 插件决定是否重试，且重试时跳过重复写 user/message。',
            watchOut:
              '为什么要把半截回复清空或隔离？如果把断网吐出一半的 JSON 留进历史，下一次发请求要么格式错乱，要么直接报 400。',
          },
          'deepseek-harness': {
            modelCallCount: '原 Step 原地重试（不重录提问）',
            cacheStatus: 'attempt 物理隔离不污染历史',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'system',
                label: '失败流写入 assistant/attempt，派发 agent/request-error',
                badge: '策略全由插件接管',
                badgeTone: 'warn',
                lines: [
                  '429 限流 → llm-retry 插件指数退避后返回 { kind: "retry" }',
                  '上下文超限 → compaction-basic 原地压缩，必须确认长度确实缩短才放行重试防死循环',
                ],
                why: '把失败半截流隔离在模型上下文之外以免污染历史，同时把重试和压缩策略解耦给外挂插件灵活接管。',
              },
              {
                role: 'system',
                label: '跳回本 Step 开头干净重发',
                badge: 'firstAttempt = false',
                badgeTone: 'ok',
                lines: [
                  '因为 firstAttempt 已为 false，跳过写入 user/message，绝不会把用户原话重复记两遍',
                ],
              },
            ],
            contextBlocks: [
              { label: 'assistant/attempt (失败流)', detail: '编译期排除在 5 类可见事件之外，模型永远看不到', status: 'skipped', sizeHint: '仅排障日志' },
              { label: '干净原历史（或压短后历史）', detail: '不重复写用户提问，原地发起干净重试', status: 'cached', sizeHint: '零污染重发' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（失败留痕但不进模型）',
            diskLogs: [
              { id: 'seq 14', eventType: 'assistant/attempt', summary: '[失败记录] 429 限流中断，仅供排障审计，模型不可见', visibility: 'log-only' },
              { id: 'seq 15', eventType: 'assistant/message', summary: '[重试成功] 完整回复拿到永久 seq，正式进入模型历史', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '失败隔离', value: 'assistant/attempt（不进模型）', tone: 'ok' },
              { label: '重试决策', value: 'agent/request-error 插件链', tone: 'accent' },
              { label: '防重复提问', value: 'firstAttempt = false 跳过写 user', tone: 'ok' },
            ],
            whatHappened:
              'DeepSeek Harness 主循环自己不写死任何重试逻辑：遇到报错先把残缺流记成一行仅供排障的 assistant/attempt（绝不给模型看），然后把错误抛给外挂插件处理——限流就退避重试，超长就先压短确认有效再重试，并且保证你的提问不会被重复写两遍。',
            engineMechanism:
              'agent.ts 在 step() 内用布尔值 firstAttempt 区分首次尝试与报错重试：只有首次才落盘 user/message。失败流写为 assistant/attempt 后经 Waterfall 事件 agent/request-error 依次询问 llm-retry 与 compaction-basic（确认推进了 surface.contentGeneration 才允许重试）。',
            otherEngineContrast:
              'Claude Code 将 413 压缩与备用模型切换内置在 query() 主循环中并静默扣留错误；DeepSeek Harness 将所有恢复策略解耦到插件中，同时保留完整的失败 attempt 日志用于离线排障。',
            watchOut:
              '注意右下角 seq 14 的标牌是「仅存日志」——这就是“日志里的内容并非模型都能看到”的最经典例子。',
          },
        },
      },
    ],
  },

  /* ========================================================================
     FRAME 5 · Step 4: Completion Check, Persistence & Observability
     ======================================================================== */
  {
    index: 4,
    code: '05',
    shortTitle: '结束与保存',
    fullTitle: 'Step 4 · 测试通过且模型输出总结，后台还要完成哪些检查才真正结束？',
    subtitle: '模型不再发出 tool_use 只是“请求结束本轮”。看清结束前复核、截断与验收钩子拦截、日志缓存持久化与脱敏观测上报。',
    scenarios: [
      {
        id: 'normal-done',
        label: '验收通过正常结束',
        isMain: true,
        tone: 'ok',
        triggerText: '第 4 次模型调用看到 PASS (12/12)，输出最终修复报告且不再调用任何工具',
        engines: {
          'claude-code': {
            modelCallCount: '本轮结束（共完成全部步骤）',
            cacheStatus: '账单与 JSONL 已保存',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: '最终总结（stop_reason: end_turn · 无 tool_use）',
                badge: '请求结束本轮',
                badgeTone: 'ok',
                lines: [
                  '“已定位并修复 src/session.ts 中的过期比较符号与毫秒换算问题，pnpm test auth 12/12 全部通过。”',
                ],
              },
              {
                role: 'system',
                label: '无工具分支 6 项检查全部放行 → 结算与脱敏上报',
                badge: '正式退出 Turn',
                badgeTone: 'ok',
                lines: [
                  '1. 核查无 413、无 max_output_tokens 截断、Stop Hook 放行、无预算续跑',
                  '2. QueryEngine 结算 getTotalCost()、turns、permission_denials 并保存本地 JSONL',
                  '3. 异步导出四层脱敏耗时 Trace（审批等待时间单独拆分）与终端帧率指标',
                ],
                why: '防止模型漏项或半截截断就草率收尾，同时完成费用结算、本地存档与不含正文隐私的性能归因。',
              },
            ],
            contextBlocks: [
              { label: '完整会话上下文', detail: '含前序工具记录与最终总结，已同步写入本地 JSONL', status: 'cached', sizeHint: '等待下轮提问' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'a-final', eventType: 'assistant (end_turn)', summary: '最终文字修复说明，无未闭合工具调用', visibility: 'model' },
              { id: 'res-meta', eventType: 'result 元数据', summary: '汇总 usage、USD 费用、轮次与 permission_denials', visibility: 'log-only' },
              { id: 'otel', eventType: '脱敏 OTel / 帧率', summary: '默认不上传正文，审批等待与模型耗时分开归因', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '无工具继续点', value: '6 项检查全部放行', tone: 'ok' },
              { label: '预算校验', value: 'getTotalCost() < maxBudgetUsd', tone: 'ok' },
              { label: '隐私防线', value: '默认关闭正文上报', tone: 'accent' },
            ],
            whatHappened:
              '屏幕上看到模型吐完最后一个字时，后台其实还没立刻结束：它要先逐一确认这不是输出截断、也没有外部验收钩子反对，再把本次消耗的美元费用、轮次、被拒权限清单和最终消息保存进本地 JSONL，并在后台上报不含隐私正文的耗时指标。',
            engineMechanism:
              'query() 在无工具调用分支核查其余 6 个 Continue Site 均未命中后退出；外层 QueryEngine 阶段 7–8 校验 maxBudgetUsd 并产出最终结果消息。观测侧把耗时拆为四层并将人工审批等待时间独立剥离，同时采集平均帧率与 1% 低帧率。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 写完 step/end 后会先查 next-step 队列为空、串行跑完 agent/turn-stopping 确认无插件反对，再写入不可改的 turn/end (completed)，按“日志先刷盘、缓存后跟随”更新投影缓存检查点，最后查 next-turn 决定回 idle 还是立刻开 Turn 2。',
            watchOut:
              '记住判断任务完成的公式：模型不再发 tool_use（申请结束）+ 运行时复核全部放行 + 未触碰轮次/预算上限。',
          },
          'deepseek-harness': {
            modelCallCount: 'Turn 1 结束（写入 turn/end）',
            cacheStatus: '日志与投影快照均已刷盘',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'assistant',
                label: '最终总结（无 tool_call · live.settle() 落盘）',
                badge: '请求结束本轮',
                badgeTone: 'ok',
                lines: [
                  '“已定位并修复 src/session.ts 中的过期比较符号与毫秒换算问题，pnpm test auth 12/12 全部通过。”',
                ],
              },
              {
                role: 'system',
                label: 'Data Decides 终态判定与持久化收尾',
                badge: 'turn/end (completed)',
                badgeTone: 'ok',
                lines: [
                  '1. 确认 next-step 为空 → 串行触发 agent/turn-stopping，无插件调 steer() 反对',
                  '2. 写入 turn/end { reason: { kind: "completed" } }',
                  '3. 日志先刷盘 → 写入 session-projection-cache 快照 → 导出双通道脱敏 OTel → 回 idle',
                ],
                why: '确认无人反对且队列为空才写终态，并用“日志先刷盘、快照后跟随”保证下次秒开历史且断电不乱序。',
              },
            ],
            contextBlocks: [
              { label: 'surface.nodes 视图', detail: '含系统段、提问、工具记录与最终总结；控制事件全部排除', status: 'cached', sizeHint: '等待 Turn 2' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd + projection-cache',
            diskLogs: [
              { id: 'seq 25', eventType: 'assistant/message', summary: '最终文字修复说明（surfaceOp: append）', visibility: 'model' },
              { id: 'seq 26', eventType: 'step/end', summary: '最后一步正常闭合', visibility: 'log-only' },
              { id: 'seq 27', eventType: 'turn/end', summary: 'reason: { kind: "completed" }，随后刷盘投影缓存检查点', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '状态收敛', value: 'running → idle（队列空）', tone: 'ok' },
              { label: '缓存纪律', value: '日志领先，缓存跟随', tone: 'accent' },
              { label: '观测通道', value: '产品埋点与日志双通道隔离', tone: 'neutral' },
            ],
            whatHappened:
              '最后一条回复写进日志后，主循环检查没有中途插队消息、也没有外挂验收插件反对结束，就写下一条不可改的 turn/end 正式画上句号。紧接着先把日志彻底刷到硬盘，再打一张投影快照（让左侧历史列表下次秒开），如果门口队列里没有你提前排队的下一句话，就切回空闲。',
            engineMechanism:
              'agent.ts 在步尾只靠“next-step 是否为空”决定去留：先串行派发 agent/turn-stopping，无人调 steer() 塞新数据就跳出循环写 turn/end。session-projection-cache 在每轮 turn/end 必存快照（严格先刷日志缓冲再写缓存，断电绝不产生比日志还新的幽灵状态）。',
            otherEngineContrast:
              'Claude Code 收尾后直接把控制权交回终端提示符；DeepSeek Harness 的外层 kick() 还会检查 next-turn 队列，如果刚才运行期间你又发了下一个任务，立刻自动开启 Turn 2。',
            watchOut:
              '为什么必须“日志先刷盘、缓存后跟随”？这样哪怕下一毫秒突然断电，重启时缓存最多比日志旧几条，补算那几条尾巴即可恢复 100% 一致状态。',
          },
        },
      },
      {
        id: 'pullback',
        label: '输出截断或钩子拦截',
        tone: 'warn',
        triggerText: '情况 A：回复写到一半撞到 max_tokens 截断；情况 B：模型自称改完，但外部脚本查出类型错误',
        engines: {
          'claude-code': {
            modelCallCount: '拦截退出 → 自动继续下一轮',
            cacheStatus: '命中 Continue Site 续跑',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: '情况 A · 输出被 max_output_tokens 截断',
                badge: '升 64K 或续写 3 次',
                badgeTone: 'warn',
                lines: [
                  '若 tengu_otk_slot_v1 开启且未设 CLAUDE_CODE_MAX_OUTPUT_TOKENS：直接升至 64K 重试一次（不插用户消息）',
                  '否则注入 isMeta 续写提示：“Output token limit hit. Resume directly...” 最多重试 3 次',
                ],
                why: '防止模型因为单次输出字数上限说了一半就被当成“已完工”，自动放宽额度或续写完整。',
              },
              {
                role: 'system',
                label: '情况 B · Stop Hook 外部验收脚本报错',
                badge: 'stop_hook_blocking',
                badgeTone: 'danger',
                lines: [
                  'Stop Hook 执行 pnpm typecheck 检出 auth.ts 漏改返回类型 → 阻断退出，把报错送入下一轮继续修',
                ],
                why: '用确定的外部脚本验收给模型兜底，一旦查出类型或构建遗漏就立刻拦回循环继续修完。',
              },
            ],
            contextBlocks: [
              { label: '原上下文 + 截断/自称完成回复', detail: '错误先被暂扣，未向外部暴露失败', status: 'cached', sizeHint: '拦截续跑' },
              { label: '续写提示或 Stop Hook 报错', detail: '注入上下文后跳回主循环继续执行', status: 'new', sizeHint: '强制修复' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'hook', eventType: 'Stop Hook 阻断', summary: '触发 stop_hook_blocking（7 个 Continue Site 之一）', visibility: 'log-only' },
              { id: 'meta', eventType: 'user (isMeta)', summary: '续写提示或验收报错注入，拉起下一轮修复', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '64K 升级', value: 'max_output_tokens_escalate', tone: 'accent' },
              { label: '续写上限', value: '最多 3 次', tone: 'warn' },
              { label: '验收机制', value: 'Stop Hook 阻断退出', tone: 'ok' },
            ],
            whatHappened:
              '模型不调工具并不一定代表干完了——它可能是字数撞墙说了一半，也可能是自我感觉良好漏跑了类型检查。Claude Code 在退出前用内置恢复和 Stop Hook 守门，查出没干完就直接拉回下一轮继续修。',
            engineMechanism:
              'query.ts 在无工具分支依次检查 isWithheldMaxOutputTokens（满足条件走 max_output_tokens_escalate 升至 64K 重试一次，否则走 max_output_tokens_recovery 最多 3 次）与 Stop Hook（返回阻断原因走 stop_hook_blocking），命中任一即通过 state = next; continue 留在循环内。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 对验收拦截设计得极其统一——插件不是靠返回布尔值吵架，而是直接调 agent.steer(报错内容) 往 next-step 队列塞数据，主循环一看队列非空就自动继续跑。',
            watchOut:
              '给代码项目挂一个类型检查或测试验收钩子，是把 Agent 从“差不多先生”变成“稳定交付”最立竿见影的工程手段。',
          },
          'deepseek-harness': {
            modelCallCount: '取消写 turn/end → 立即开下一 Step',
            cacheStatus: 'Data Decides 统一驱动',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: '情况 A · 遇 max-tokens 输出截断',
                badge: 'sticky 终态标记',
                badgeTone: 'warn',
                lines: [
                  '记录明确的 max-tokens 终态（且具粘性不被后续覆盖），长目标续行驱动器见此立即停止防空转',
                ],
                why: '明确标记截断终态并阻断自动续行，防止长任务驱动器在上限边界反复空转浪费额度。',
              },
              {
                role: 'system',
                label: '情况 B · agent/turn-stopping 验收插件拦截',
                badge: '调用 agent.steer() 注入报错',
                badgeTone: 'danger',
                lines: [
                  '验收插件跑检查发现遗漏 → 调 agent.steer("tsc 检查未通过：...") 写入 next-step 队列',
                  '主循环重查发现 inbox.nextStep 非空 → 不写 turn/end，带报错立即进入下一 Step！',
                ],
                why: '用统一的队列数据机制让外部验收无缝驱动下一轮修复，同时在日志里留清“为何多跑一轮”的证据。',
              },
            ],
            contextBlocks: [
              { label: '前序对话与模型回复', detail: '写完 step/end 准备结束', status: 'cached', sizeHint: '缓存命中' },
              { label: 'next-step 注入的验收报错', detail: '下一 Step 的 preStep() 认领该报错，作为新输入发给模型', status: 'new', sizeHint: '驱动重修' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 26', eventType: 'step/end', summary: '本步结束，触发内存事件 agent/turn-stopping', visibility: 'log-only' },
              { id: 'seq 27', eventType: 'agent/inbox/spliced', summary: '验收插件调 steer() 写入 next-step 队列', visibility: 'log-only' },
              { id: 'seq 28', eventType: 'user/message (Step N+1)', summary: '带着验收报错开启下一步修复，未写 turn/end', visibility: 'model' },
            ],
            runtimeStats: [
              { label: '拦截方式', value: 'agent.steer() 写队列', tone: 'accent' },
              { label: '判定原则', value: 'nextStep 非空即继续', tone: 'ok' },
              { label: '截断护栏', value: 'max-tokens 阻止自动续行', tone: 'warn' },
            ],
            whatHappened:
              'DeepSeek Harness 不让多个插件靠返回 true/false 互相打架：哪个验收插件觉得还没做完，就直接调用 agent.steer() 把具体报错写进 next-step 收件箱。主循环最后只看一眼收件箱是不是空的——有数据就不写 turn/end，直接带着报错继续下一轮。',
            engineMechanism:
              'agent.ts 在步尾执行 serial("agent/turn-stopping") 后再次检查 this.inbox.nextStep.length === 0；只要有插件通过 steer() 写入了新消息（或中途用户自己发了纠偏、工具附带了 additionalContexts），循环便继续推进。',
            otherEngineContrast:
              'Claude Code 通过内置的 7 个 Continue Site 显式区分 64K 升级、3 次续写与 Stop Hook 阻断；DeepSeek Harness 用“数据决定去留”统一收口了中途纠偏、工具附言和验收拦回。',
            watchOut:
              '因为所有拦回都落成了真实的 inbox 与 user/message 记录，事后翻日志时一眼就能看清“为什么本来要结束了，又多跑了一轮”。',
          },
        },
      },
    ],
  },

  /* ========================================================================
     FRAME 6 · Fault Lab: Cancel / Hard Limit / Crash & Restart Recovery
     ======================================================================== */
  {
    index: 5,
    code: '06',
    shortTitle: '中断与恢复',
    fullTitle: '中断与恢复 · 用户中途取消、触达上限或进程崩溃重启后，系统如何安全接续？',
    subtitle: '生产级运行时最见功力的不是顺利跑通，而是半路被打断或断电崩溃时如何守住 API 协议底线（绝不报 400）并安全续跑。',
    scenarios: [
      {
        id: 'cancel-or-limit',
        label: '中途按 Ctrl+C / 达上限',
        isMain: true,
        tone: 'danger',
        triggerText: '工具正在执行到一半时用户按下 Ctrl+C，或循环触达 maxTurns / maxBudgetUsd 强制上限',
        engines: {
          'claude-code': {
            modelCallCount: '立即强制终止并修平协议断口',
            cacheStatus: '补齐缺失 tool_result 防 400',
            cacheTone: 'warn',
            consoleEvents: [
              {
                role: 'system',
                label: '触达上限或触发 abortController',
                badge: '级联中止',
                badgeTone: 'danger',
                lines: [
                  'QueryEngine 外层 return 沿异步生成器调用链中止在途 API 流与子进程命令',
                ],
              },
              {
                role: 'tool',
                label: '为未配结果的 tool_use 补齐错误结果',
                badge: '防下次请求报 400',
                badgeTone: 'ok',
                lines: [
                  'StreamingToolExecutor 补齐错误结果（未走流式执行器时补 "Interrupted by user"）',
                  '确保每条已保留的 tool_use 后面都有合法配对的 tool_result',
                ],
                why: '满足大模型 API“tool_use 必须紧跟配对 tool_result”的硬协议，保住这条会话下次还能继续聊。',
              },
            ],
            contextBlocks: [
              { label: '已发出的 assistant (tool_use)', detail: '工具已启动但被中途打断', status: 'cached', sizeHint: '需要配对' },
              { label: '补齐的 tool_result (中断)', detail: '"Interrupted by user" 或执行器错误结果，保住会话合法性', status: 'new', sizeHint: '防止 400' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'a-cut', eventType: 'assistant (tool_use)', summary: '被打断前已经发出的工具调用', visibility: 'model' },
              { id: 'u-fix', eventType: 'user (tool_result)', summary: '自动补齐的中断结果，保证下次发消息不报 400', visibility: 'repaired' },
            ],
            runtimeStats: [
              { label: '硬上限护栏', value: 'maxTurns / maxBudgetUsd', tone: 'danger' },
              { label: '协议兜底', value: '补齐缺失 tool_result', tone: 'ok' },
              { label: '会话可用性', value: '下次提问照常继续', tone: 'ok' },
            ],
            whatHappened:
              '大模型 API 有一条硬规矩：对话历史里只要出现过 tool_use，后面就必须紧跟着配对的 tool_result，否则下一次发消息直接报 400 整条会话作废。所以按 Ctrl+C 或撞预算上限时，运行时除了立刻杀掉在途请求和命令，最关键的一步就是把缺掉的 tool_result 补平。',
            engineMechanism:
              'QueryEngine 实时用 getTotalCost() 对比 maxBudgetUsd，或收到 abortController 信号 / max_turns_reached 附件时直接 return 级联清理生成器；未配结果的 tool_use 由执行器补错误结果（非流式路径补 "Interrupted by user"）。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 精细区分“流式输出中途未落盘的调用（直接由 interruptedBlocks() 丢弃只留文字）”和“已落盘的调用（由 ToolCallRecovery 补齐 tool/result）”，还用 wakingAfterAbort 防止取消瞬间发新消息导致无响应。',
            watchOut:
              '千万不要在写自己的 Agent 时简单 break 退出循环了事——只要留下一条没配结果的 tool_use，用户发下一句话就会当场报 400。',
          },
          'deepseek-harness': {
            modelCallCount: '分阶段精准清理 + 写明确终态',
            cacheStatus: '绝不留未配对工具调用',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'system',
                label: '时机 A · 模型还在流式输出（尚未落盘）时按取消',
                badge: 'interruptedBlocks() 丢弃调用',
                badgeTone: 'accent',
                lines: [
                  '把吐了一半或未派发的 tool_call 全部丢弃，只保留非空文字与思考存成 interrupted: true 的消息',
                ],
                why: '趁调用还没写进持久日志直接丢弃半截 tool_call，既不留废记录，又能保住屏幕上已生成的文字。',
              },
              {
                role: 'tool',
                label: '时机 B · 工具已开始执行（已落盘）时按取消',
                badge: 'ToolCallRecovery 补齐结果',
                badgeTone: 'ok',
                lines: [
                  '因为 assistant/message 已落盘不可改，ToolCallRecovery 自动给缺结果的调用补写 tool/result',
                  '写入 turn/end (aborted)；若 0.2 秒内立刻发新话，wakingAfterAbort 将其路由至 next-turn 防止无响应',
                ],
                why: '在只追加日志不可改写旧行的前提下补平协议断口，同时防住用户“刚点停止又秒发新话”的竞态丢失。',
              },
            ],
            contextBlocks: [
              { label: '已落盘的 assistant/message', detail: '不可修改的历史记录', status: 'cached', sizeHint: '只追加原则' },
              { label: 'ToolCallRecovery 补齐结果', detail: '自动配对缺失的 tool/result，下轮请求 100% 合法', status: 'new', sizeHint: '防止 400' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd',
            diskLogs: [
              { id: 'seq 18', eventType: 'assistant/message', summary: '已落盘的调用（或带 interrupted: true 的纯文字前缀）', visibility: 'model' },
              { id: 'seq 19', eventType: 'tool/result (recovery)', summary: 'ToolCallRecovery 自动补齐的取消/失败结果', visibility: 'repaired' },
              { id: 'seq 20', eventType: 'turn/end', summary: 'reason: { kind: "aborted" }', visibility: 'log-only' },
            ],
            runtimeStats: [
              { label: '流式期取消', value: 'interruptedBlocks() 丢弃调用', tone: 'accent' },
              { label: '执行期取消', value: 'ToolCallRecovery 补齐结果', tone: 'ok' },
              { label: '防极速重发竞态', value: 'wakingAfterAbort 锁存唤醒', tone: 'ok' },
            ],
            whatHappened:
              '按取消的瞬间，系统先看工具调用有没有写入持久化日志：还在流式输出未落盘就直接把工具调用丢弃，只保留屏幕上已输出的文字；已经落盘开始执行则不改写旧行，由工具调用恢复器（ToolCallRecovery）把缺失的 tool/result 补齐，然后写明 aborted 终态。',
            engineMechanism:
              'step/start 时预先挂载 ToolCallRecovery 监听；流式阶段取消走 live.interruptedBlocks() 过滤掉全部 tool_call；工具阶段取消由 ToolCallRecovery 在 catch 中补齐缺失 tool/result。取消后几十毫秒收尾窗口内到达的新消息，经 wakingAfterAbort 改路由到 next-turn 并置 wakeRequested = true。',
            otherEngineContrast:
              'Claude Code 在取消时统一由执行器补齐错误结果（或 Interrupted by user）；DeepSeek Harness 依托“先落盘再执行”的清晰边界，能做到流式期取消零多余工具记录。',
            watchOut:
              '细节见真章：如果用户刚点“停止”后 0.2 秒就迫不及待发了新指令，没有 wakingAfterAbort 锁存机制的 Agent 很容易把新指令咽掉并停在 idle 不动。',
          },
        },
      },
      {
        id: 'crash-resume',
        label: '断电崩溃后重启恢复',
        tone: 'accent',
        triggerText: '进程在 Step 3 跑测试中途意外崩溃或断电，用户重新启动程序打开该会话',
        engines: {
          'claude-code': {
            modelCallCount: '只接已落盘历史，就绪等用户',
            cacheStatus: '沿 parentUuid 恢复 JSONL 链',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'system',
                label: '重启读取本地 JSONL，沿 parentUuid 回溯建链',
                badge: '遇压缩边界停住',
                badgeTone: 'accent',
                lines: [
                  '从最新一条完整落盘记录沿 parentUuid 往回串联出当前会话链',
                  '若中途做过压缩，链停在 parentUuid 为空的 compact_boundary（另存 logicalParentUuid 保留追踪链）',
                ],
                why: '只以已完整保存的记录重建上下文，避免加载半截损坏数据，并快速跳过已压缩的冗长历史。',
              },
              {
                role: 'system',
                label: '单次重放未持久化的权限授权',
                badge: 'orphanedPermission',
                badgeTone: 'warn',
                lines: [
                  '若崩溃前用户刚点过“始终允许某工具”但还没来得及持久化，QueryEngine 只在首次 submitMessage() 重放一次即清空',
                ],
              },
            ],
            contextBlocks: [
              { label: 'compact_boundary 之前旧行', detail: '留在磁盘 JSONL 文件中，重启后不再加载进当前会话界面', status: 'replaced', sizeHint: '停在边界' },
              { label: '已落盘的摘要与最新尾部', detail: '严格基于磁盘已保存记录恢复，不伪造未完成命令结果', status: 'cached', sizeHint: '安全接续' },
            ],
            diskFileLabel: '~/.claude/projects/.../<session>.jsonl',
            diskLogs: [
              { id: 'cb', eventType: 'compact_boundary', summary: 'parentUuid: null（物理断链点），logicalParentUuid 保留追踪', visibility: 'log-only' },
              { id: 'tail', eventType: '最新已落盘消息链', summary: '沿 parentUuid 恢复，缺结果调用补错误后就绪', visibility: 'repaired' },
            ],
            runtimeStats: [
              { label: '恢复锚点', value: 'parentUuid 链表回溯', tone: 'accent' },
              { label: '压缩边界行为', value: '重开停在 compact_boundary', tone: 'neutral' },
              { label: '遗留权限', value: '首次 submitMessage 重放一次', tone: 'ok' },
            ],
            whatHappened:
              '断电重启后，Claude Code 直接读取本地 JSONL，从最后一条完整记录顺着 parentUuid 往回拼出会话历史。如果之前压缩过，恢复链会停在压缩边界（原文仍留在文件里）；如果崩溃前刚好卡在一次刚授权却没落盘的权限上，会在你发第一句话时自动重放一次。',
            engineMechanism:
              'sessionStorage.ts 在写入 compact_boundary 时将 parentUuid 置空、另存 logicalParentUuid 保留可观测追踪连续性；重启恢复按 parentUuid 重建活动链。QueryEngine.ts 的 hasHandledOrphanedPermission 守卫确保 orphanedPermission 只在首次 submitMessage() 触发一次。',
            otherEngineContrast:
              '切换到 DeepSeek Harness 可以看到：DSH 分两步恢复——先在 sessionData.open() 截断损坏的 Zstd 尾帧并补写 interrupted 与区分“已开始/未开始”的缺失 tool/result，再进 maintenance 态把未进 step/start 的排队消息退回队头，且界面照样能翻到压缩前的全部原文。',
            watchOut:
              '可靠的崩溃恢复绝不是“假装没崩过”，而是严格以已落盘记录为准，把断口修平后等待人类决定下一步。',
          },
          'deepseek-harness': {
            modelCallCount: '两阶段事务级恢复，自动续行默认关',
            cacheStatus: '日志与双视图 100% 还原',
            cacheTone: 'ok',
            consoleEvents: [
              {
                role: 'system',
                label: '阶段 A · sessionData.open() 读取并修复断口',
                badge: 'interruptedTurnClosers()',
                badgeTone: 'accent',
                lines: [
                  '1. 遇断电写残的 Zstd 尾帧：保留前面全部完整帧与可解行，只截断损坏尾字节',
                  '2. 补写 turn/end (interrupted) 与缺失 tool/result（区分“已开始结果未知，谨慎重试”vs“未开始，可安全重试”）',
                ],
                why: '最大程度保住断电前的完整历史，并提醒模型区分“已执行但结果未知”的写操作，防止盲目重试引发重复副作用。',
              },
              {
                role: 'system',
                label: '阶段 B · initializeAgent() 进入 maintenance 维护启动',
                badge: '退回排队消息 + 默认静默',
                badgeTone: 'ok',
                lines: [
                  '1. 刷完未落盘后缀，inbox.restoreInterrupted() 把崩溃前刚取出、未进 step/start 的消息退回 next-turn 队头',
                  '2. 从完整日志重建界面原文与模型摘要双视图；长目标自动续行默认关闭，防止重启后无人值守空耗额度',
                ],
                why: '把崩溃前已排队却还没开始执行的提问退回队头防丢失，同时默认静默等人类确认，避免重启后自动消耗额度。',
              },
            ],
            contextBlocks: [
              { label: '已落盘历史 + surface 视图', detail: '重启仍从完整日志重算：界面看全文，模型套用 replace 摘要', status: 'cached', sizeHint: '双视图无损' },
              { label: '合成补齐的 tool/result', detail: '明确告知模型上次工具已启动但结果未知，不要盲目重试有副作用操作', status: 'new', sizeHint: '区分幂等风险' },
            ],
            diskFileLabel: 'session.v4.jsonl.zstd（损坏尾帧已安全截断）',
            diskLogs: [
              { id: 'tail-cut', eventType: 'Zstd 尾帧截断', summary: '保留全部已提交校验帧，丢弃断电写残的最后半行', visibility: 'log-only' },
              { id: 'seq 22', eventType: 'tool/result (interrupted)', summary: 'TOOL_OUTCOME_UNKNOWN / TOOL_NOT_STARTED 精准区分提示', visibility: 'repaired' },
              { id: 'seq 23', eventType: 'turn/end (interrupted)', summary: '闭合未完成的旧 Turn，随后在 maintenance 退回未入步队列', visibility: 'repaired' },
            ],
            runtimeStats: [
              { label: '阶段 A (open)', value: '截损坏尾帧 + 补 interrupted', tone: 'accent' },
              { label: '阶段 B (maintenance)', value: '刷后缀 + 退回未入步队列', tone: 'ok' },
              { label: '重启自动续行', value: '默认关闭（须人工重开）', tone: 'warn' },
            ],
            whatHappened:
              '断电重启时，DeepSeek Harness 先在打开文件阶段救回所有完整数据、截断写残的末尾字节，给未完成的旧轮次补上中断终态和缺失的工具结果（并明确区分“已开始执行但结果未知”和“尚未开始执行”）；随后进入维护启动态，把当时排队中尚未开始执行的消息退回队头，且默认关闭自动续行，防止无人值守重启后自动消耗额度。',
            engineMechanism:
              'agent-loop/src/index.ts 先调 sessionData.open(id, { mode: "write" }) 读取持久日志并经 session/src/repair.ts 的 interruptedTurnClosers()（内置 ToolCallRecovery，使用 TOOL_OUTCOME_UNKNOWN / TOOL_NOT_STARTED 文本）闭合断口；接着在 initializeAgent() 的 maintenance 保护态下刷残余后缀并调 inbox.restoreInterrupted()。',
            otherEngineContrast:
              'Claude Code 重启逻辑更轻量，沿 parentUuid 回溯本地 JSONL（停在 compact_boundary）并单次重放 orphanedPermission；DeepSeek Harness 额外保障了压缩帧截断、未入步队列还原与双视图无损重算。',
            watchOut:
              '看 seq 22 的细节：对于已经开始执行的写操作或外部 API 调用，恢复提示明确警告模型“结果未知，不要盲目重试有副作用的操作，应先检查外部状态或询问用户”——这是非常成熟的生产级设计。',
          },
        },
      },
    ],
  },
];
