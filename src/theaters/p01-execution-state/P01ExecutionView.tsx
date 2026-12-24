import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  ClaudeCodeLoopSvg,
  DeepSeekLoopSvg,
  RecoveryComparisonSvg,
  StatePersistenceSvg,
} from './P01ExecutionSvgs';

const CLAUDE_CODE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '双层生成器',
    tone: 'claude',
    heading: '内层 query() 是全场景唯一主循环，外层按场景决定是否加会话管理',
    points: [
      {
        label: '为什么拆两层，谁直接调用内层',
        text: '源码里真正运行 while (true) 循环的是内层 query()（query.ts），命令行交互界面与子 Agent 都直接读取它传出的事件；外层 QueryEngine（QueryEngine.ts）主要面向 SDK 与批处理脚本模式（如 claude -p），负责跨轮保存会话历史（mutableMessages）、解析斜杠命令与附件（像 /clear 这类本地命令设 shouldQuery = false，直接返回结果、不调用模型），并在调模型前先把用户输入写入本地 JSONL，避免发出后立刻中止导致无法恢复会话。',
      },
      {
        label: '为什么两层都用 async function*',
        text: '异步生成器（async function*）配合 for await 有两个直接好处：一是模型吐字分片、工具执行进度和系统消息产生一条就通过 yield 传出一条，外层按自己的处理速度逐步读取，不会在内存里积压；二是外层在逐条接收事件时同步累计费用，一旦达到 maxBudgetUsd、格式校验（jsonSchema）重试超限或用户取消，外层只需 return，JS 生成器机制就会自动结束内层循环并触发内层 finally，统一关闭监控追踪并释放未完成的后台资源。',
      },
    ],
  },
  {
    tag: '流式并发与后台查找',
    tone: 'claude',
    heading: '让模型吐字、只读工具与后台查找同时推进，同时避免乱序与半截残留',
    points: [
      {
        label: 'StreamingToolExecutor 边吐字边跑安全工具',
        text: '传统循环必须等整条回复吐完才开始执行工具；Claude Code 在流式阶段每解析完一个 tool_use 块就立刻交由 StreamingToolExecutor 调度。并发安全（isConcurrencySafe）的只读工具立即与模型吐字并行执行；遇到写操作则必须单独执行——等当前运行中的工具全部结束再启动，后面的工具也必须等它写完才能运行；最终结果仍按原调用顺序回填。并发失败时，只有 Bash 出错会经 siblingAbortController 一并中止同批正在执行的工具，读文件或网络读取失败不牵连其他工具。',
      },
      {
        label: '两类后台提前查找的时机区别',
        text: '查找相关记忆（startRelevantMemoryPrefetch）只在进入 while (true) 循环前启动一次（因为单次提问在整轮内不变），每轮工具收尾时检查结果是否已返回，没回来就直接跳过留给下轮，绝不卡住主流程；查找相关技能与扩展工具则在每轮循环开头发起，把查询耗时藏在模型吐字与工具执行期间。',
      },
      {
        label: '高负载切换备用模型的干净撤回',
        text: '单次模型流式请求内置备用模型切换：遇到高负载触发 FallbackTriggeredError 时，主循环立刻发出撤回标记（tombstone）清理此前已吐出的半截内容（避免残缺的思考内容因签名不完整导致下次请求报错），并调用 streamingToolExecutor.discard() 中止已起跑的工具、丢弃结果，再切换备用模型重发。',
      },
    ],
  },
  {
    tag: '状态机与退出检查',
    tone: 'claude',
    heading: '用统一 State 与 7 种继续条件管理整个循环，区分工具推进、错误恢复与结束验收',
    points: [
      {
        label: '工具分支的消息注入时机约束',
        text: '主循环不轻信可能失准的 stop_reason === "tool_use"，而是以流式阶段实际收到 tool_use 块（needsFollowUp）作为唯一分叉依据。进入工具分支后，先等剩余未跑完的工具全部结束并拼齐全部 tool_result，再统一从全局队列取出运行中途排队的通知或插话、文件变更与后台查好的记忆和技能——必须卡在这一步，是因为模型 API 禁止在 tool_use 与 tool_result 之间穿插普通消息；最后刷新工具清单并校验 maxTurns，通过后将 State 推进到下一轮（next_turn）。',
      },
      {
        label: '为什么可恢复错误必须先留住不发给外层',
        text: '流式收到上下文超长（HTTP 413 / prompt_too_long）或输出截断（max_output_tokens）时，主循环会先把该错误消息留在 assistantMessages 里，不立刻通过 yield 传给外层。原因很直接：桌面端或 SDK 客户端一旦在流里看到带 error 字段的消息，就会立即判定失败并关闭会话，导致内层紧接着要做的自动恢复无人接收；只有恢复耗尽仍失败时，才把错误放出去。',
      },
      {
        label: '无工具分支的 6 种继续条件与防死循环保护',
        text: '模型本轮不再调用工具，只代表它请求结束，主循环仍按固定顺序做两道检查：① 自动恢复（4 种条件）：上下文超长时先应用已准备好的历史折叠，不行再立刻触发压缩重试；输出截断时先尝试调高输出上限重试一次，仍超限则注入续写提示最多 3 次。② 结束验收与预算继续（2 种条件）：运行结束前检查钩子（Stop Hook，未通过则携带错误发回给模型继续），以及在 Token 预算未用完时自动继续。若末尾本身已是未恢复的 API 错误，则直接跳过 Stop Hook 退出，避免“报错 → 钩子要求继续 → 再报错”的死循环。全部通过后，返回 10 类明确的退出原因（如 completed、max_turns 等）之一。',
      },
    ],
  },
  {
    tag: '架构取舍',
    tone: 'neutral',
    heading: '把所有流程合在一条主循环里换取极低响应延迟，也决定了扩展与多端协作的边界',
    summary:
      '把上下文整理、流式并发、切换备用模型、错误自动恢复与结束验收合在同一条状态机循环里，使单会话端到端延迟极低、边界条件集中可控；代价是所有策略耦合在主循环内部，新增通用能力（如自定义重试或验收插件）需改动核心流程，多端并发接入同一会话也必须在外部协调——这正是 6.2 节 DeepSeek Harness 选择三层解耦与事件插件的出发点。',
  },
];

const DEEPSEEK_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '三层解耦',
    tone: 'deepseek',
    heading: 'AgentRegistry → AgentLoop → ReactLoopAgent 拆开入口、会话管理与实际循环',
    points: [
      {
        label: '隔开调用与关闭权限，自动记录调用发起方',
        text: 'AgentRegistry 面向 Web、CLI、SDK 与子 Agent 提供统一的 create() / resume() 入口，返回 { agent, dispose } 把日常调用与关闭会话的权限分开（只有创建者能销毁）；同时通过 AsyncLocalStorage 在进程内自动传递发起方，深层工具执行与权限审批无需层层传参即可确认当前由哪个 Agent 发起。',
      },
      {
        label: '会话管理与循环实现独立可换',
        text: 'AgentLoop 作为可替换插件负责初始化会话存储、崩溃恢复与有序清理，内部默认创建并管理 ReactLoopAgent 运行主循环；如需切换自定义状态机，只需替换循环插件，外部调用方零改动。',
      },
    ],
  },
  {
    tag: '双队列与三状态',
    tone: 'deepseek',
    heading: '持久化收件箱分流三类输入，隐藏维护态既防并发冲突又防插件误判',
    points: [
      {
        label: '三类输入全部先写入日志再读取',
        text: '外部消息统一先写入持久化日志再入队：正常追问（followup）排入 next-turn，等当前轮次结束再开启新轮；中途插话（steer）进入 next-step，在下一步边界生效，空闲时也会立即唤醒循环；补充信息（inject）同样进入 next-step，但空闲时不主动唤醒，只留给后续步骤读取。',
      },
      {
        label: '为什么维护态对外仍显示空闲',
        text: '循环内部维护空闲（idle）、维护中（maintenance）与运行中（running）三态，避免同一会话同时跑起两个主循环；但执行手动压缩或修复的维护态对外仍报告空闲，既能锁住会话防止与新对话冲突，又能避免监听 running → idle 的外部插件（如长任务自动继续、汇总子 Agent 结果）误判为一轮对话结束。维护期间新到的消息会记下“待唤醒”标记，等维护一结束就自动接着跑。',
      },
    ],
  },
  {
    tag: '先写日志再调模型',
    tone: 'deepseek',
    heading: '每步开始前固定清单、先写日志再生成只读请求，失败记审计日志并本步直接重试',
    points: [
      {
        label: '固定本步清单并设为只读防篡改',
        text: '每步开始前先同时固定本步工具清单（ToolStep.capture）与模型选择（提供方、模型与推理强度），运行期热更新统一留到下一步生效。随后先把系统提示词的更新部分与本步输入写入只追加不改旧行的日志，再经 deriveMessages() 从日志重新生成发给模型的消息并设为只读（deepFreeze），防止外部插件私下改写历史导致“日志记录与真实发给模型的内容不一致”。',
      },
      {
        label: '流式不提前跑工具，失败不污染上下文',
        text: '与 Claude Code 边吐字边并发跑工具不同，这里流式阶段只把文本推送给前端，绝不提前执行工具：完整回复必须先经 live.settle() 写入日志为 assistant/message 拿到递增编号（seq），再按本步固定的工具清单过权限并批量执行工具（工具执行完也可附带补充信息留给下一步，或直接标记本轮已完成）。若模型请求失败，这次失败记录会写入模型不可见的审计日志（assistant/attempt），再交给 agent/request-error 决定是否在本步内直接重试——重试不重跑每步前检查，也不重复写入用户提问。',
      },
    ],
  },
  {
    tag: '事件插件与统一收尾',
    tone: 'deepseek',
    heading: '策略全部通过三类事件交给插件，只用「队列空不空」统一控制停机',
    points: [
      {
        label: '三个事件扩展点保持循环本体极简',
        text: 'ReactLoopAgent 本体不内嵌压缩、重试或验收规则，而是把这些策略交给三个生命周期事件：每步开始前触发 agent/pre-step（压缩历史、注入提醒或拒绝进入），报错派发 agent/request-error（等待后重试或压缩后重试），模型不再调工具准备结束时触发 agent/turn-stopping（验收或长任务插件如需继续，只需调用 steer() 写入 next-step，队列非空即自动继续下一步，队列空才真正结束）。',
      },
      {
        label: '未开始即失败时自动退回队列，退出必写 turn/end',
        text: '若在 step/start 写入日志前就因报错或取消中断，收件箱会把已取出但尚未开始的消息自动退回 next-turn 队头防丢失；每轮退出无论成败都必写 turn/end（记录 completed、max-tokens、blocked、aborted、error 五类原因），随后自动检查收件箱，有待办立刻开下一轮，清空才切回空闲。',
      },
    ],
  },
  {
    tag: '双路线对照小结',
    tone: 'accent',
    heading: '两条主循环职责相同，核心分叉在于「极低延迟一体循环」vs「先写日志再调模型的插件架构」',
    points: [
      {
        label: '共同边界',
        text: '1 次用户任务（Turn）往往包含多次模型问答（Step）；两条主循环都不亲自思考或碰磁盘，只负责按顺序调度上下文压缩、模型生成、工具权限执行、会话存储以及监控与超限停止，并由「模型不再调工具 → 运行时自动恢复与外部验收 → 达到上限或用户取消时强制停止」三层条件共同决定何时结束。',
      },
      {
        label: '工程取舍',
        text: 'Claude Code 把流式并发、错误留住重试与 7 种继续条件合在一条紧凑循环里，换取极低响应延迟与紧密的模型控制；DeepSeek Harness 用“先写日志生成只读请求 + 完整回复写入日志后再执行工具”的轻微延迟，换取多端并发安全、完整历史回放，以及不用改主循环就能挂载各类插件的扩展能力。',
      },
    ],
  },
];

const STATE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'JSONL 同时留下原文和摘要，界面与模型各读一段',
    points: [
      {
        label: '文件里两类记录都在',
        text: '会话按时间追加写入本地 JSONL。压缩时再写入 compact_boundary 和一条摘要，已经写下的旧消息不删。摘要正文里带有这份文件的路径，模型要压缩前的原文时去读它。',
      },
      {
        label: '本次还能翻，重开停在边界',
        text: '同一次运行里，界面还能往上翻到边界前的消息，摘要正文默认收起。query() 经 getMessagesAfterCompactBoundary() 只把摘要和保留的尾部发给模型。关掉再打开时，恢复沿 parentUuid 从最新消息往回走；compact_boundary 的 parentUuid 为空，链停在边界。已经摘要的消息不再出现，只留在 JSONL 里，保留的尾部和摘要仍在。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '只追加日志为唯一数据源，模型上下文与用户历史分开读取',
    points: [
      {
        label: '不可改事件日志',
        text: '消息、队列变更与工具结果均只追加写入 .jsonl.zstd（可选 SQLite），严守「凡模型可见，必先写入日志」。',
      },
      {
        label: '一份日志，两种读法',
        text: '压缩不改旧行，只在末尾追加一条区间替换记录（surfaceOp: replace，标明用摘要替换掉哪几条旧消息）。发给模型时由 deriveMessages() 套用替换并设为只读（deepFreeze）；界面则直接读取所有新增原文（append 事件）。关掉再打开后仍从完整日志重算，界面翻得到原文，模型继续套用替换。',
      },
    ],
  },
  {
    tag: '常见误区',
    tone: 'accent',
    heading: '日志里的内容模型都能看到吗？磁盘全量账本 ≠ 模型可见上下文',
    points: [
      {
        label: 'DeepSeek Harness 按事件类型严格隔离',
        text: '在代码里把日志事件严格分成两类：只有 5 种对话消息事件（system/message、developer/message、user/message、assistant/message、tool/result）会由 deriveMessages() 组装发给模型，且已被替换摘要覆盖的旧消息模型不可见；其余控制与审计记录（如 turn/start、turn/end、step/start、request/header、assistant/attempt、tool/call、收件箱变更与压缩记录）只留在磁盘日志和内部状态视图里，模型一律看不到。',
      },
      {
        label: 'Claude Code 过滤读取 + 界面与模型的双向差异',
        text: '本地 JSONL 同样保留全量记录（包括 compact_boundary 之前的原文、工具进度、api_error、撤回标记与完整工具结果），但发给 API 前必须经 getMessagesAfterCompactBoundary() 与多级压缩筛选。反过来，也有模型每轮必读、但聊天界面默认不摊开的内容：系统提示词、工具参数定义（JSON Schema）、压缩摘要、后台查好的记忆，以及 DeepSeek Harness 在工具列表变更时插入的 developer/message。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '重开后原文还在不在会话里',
    summary:
      '两边发给模型的都是摘要加保留的尾部，原文也都留在文件里。Claude Code 关掉再打开后，已摘要的消息不再出现在会话里。DeepSeek Harness 重启后界面仍能翻到原文，模型继续套用替换。',
  },
];

const RECOVERY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '01 这次请求没完成',
    tone: 'neutral',
    heading: '半截回复先不进入下一轮，再按失败原因决定怎么续',
    points: [
      {
        label: 'Claude Code · 换备用模型',
        text: '高负载触发 FallbackTriggeredError 时，清掉这次半截回复，给已经出现的 tool_use 补一条错误结果，丢掉还没跑完的工具，换备用模型重发。',
      },
      {
        label: 'Claude Code · 上下文超长',
        text: '遇到上下文超长（HTTP 413）时，先应用已准备好的历史折叠，不够再立刻做一次压缩并重试。压缩仍失败就把错误交给外层，不再运行结束前检查钩子（Stop Hook）。',
      },
      {
        label: 'Claude Code · 输出被截断',
        text: '未固定输出上限且开启自动扩容时，会把单次输出上限从 8,000 调高到 64,000 重试一次；否则插入一条续写提示，让模型从断开处接着输出，最多 3 次。',
      },
      {
        label: 'DeepSeek Harness',
        text: '这次失败记录写入模型不可见的审计日志（assistant/attempt），再交给 agent/request-error 插件处理：重试插件（llm-retry）遇到限流（429）先等待再重试；压缩插件（compaction-basic）必须确认压缩后上下文确实变短，才允许重试。',
      },
    ],
  },
  {
    tag: '02 工具被打断',
    tone: 'neutral',
    heading: '缺了 tool_result 的 tool_use 必须补上，否则下一次请求报 400',
    points: [
      {
        label: 'Claude Code',
        text: '中止当前请求和正在跑的命令。还没配上结果的 tool_use，由工具执行器补一条错误结果；没走流式执行器时，结果文本是 Interrupted by user。',
      },
      {
        label: 'DeepSeek Harness',
        text: '还在吐字、工具调用还没写入日志时，interruptedBlocks() 丢掉这些调用，只保留已经生成的文字。工具调用已经写入日志后，ToolCallRecovery 给缺结果的调用补上 tool/result。还没开始的消息退回 next-turn 队头。',
      },
    ],
  },
  {
    tag: '03 关掉再打开',
    tone: 'neutral',
    heading: '只接上已经落盘的进度，不把崩溃前的半截状态重新发明一遍',
    points: [
      {
        label: 'Claude Code',
        text: '重启读取 JSONL，沿 parentUuid 接上已经保存的会话链。第 6.3 节里的 compact_boundary 仍会把链停住。若上次停在一个还没答完的权限询问上，QueryEngine 只在第一次 submitMessage() 时重新弹出一次确认，处理完即清空。',
      },
      {
        label: 'DeepSeek Harness',
        text: '启动时先进入维护态（maintenance），把崩溃前尚未写完的尾部日志补写落盘，不删已有记录；给上次意外中断、没正常结束的那一轮补写 turn/end（原因为 interrupted）；再由 inbox.restoreInterrupted() 把当时已取出、还没写进 step/start 的消息退回 next-turn 队头。',
      },
    ],
  },
];

export function P01ExecutionView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-cc-loop"
        numberLabel="6.1"
        shortLabel="Claude Code 的主循环"
        title="统一内层 query() 与外层会话管理：如何用异步生成器串联流式并发、错误恢复与超限停止？"
        lead="Claude Code 把全部核心循环收束在单个 async function* while (true) 里：命令行交互界面与子 Agent 直接读取它的输出，SDK 与批处理脚本模式再在外层加一层 QueryEngine。理解这条主循环，关键在于抓住双层分工、边吐字边跑安全工具、中途消息注入时机，以及无工具分支的错误留住与退出检查。"
        isFirst
        figure={<ClaudeCodeLoopSvg />}
        insights={CLAUDE_CODE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-dsh-loop"
        numberLabel="6.2"
        shortLabel="DeepSeek Harness 的主循环"
        title="三层解耦、先写日志与事件插件：如何承接多端并发并把主循环本体保持极简？"
        lead="面对多端同时发消息、运行中途插话与可替换循环实现的需求，DeepSeek Harness 走了与 Claude Code 截然不同的路线：把入口、会话管理与实际循环拆成三层，用持久化双队列和三状态机制防并发冲突，坚持「先写日志、再生成只读请求」，并把压缩、重试与验收全部通过事件交给插件处理。"
        figure={<DeepSeekLoopSvg />}
        insights={DEEPSEEK_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-session-persistence"
        numberLabel="6.3"
        shortLabel="会话存储与历史持久化"
        title="压缩之后谁读原文、谁读摘要？关掉再打开，已摘要的消息还在不在会话里？"
        lead="Claude Code 同一次运行里界面还能翻到原文，模型只从边界后的摘要接着算；关掉再打开，已摘要的消息不再出现。DeepSeek Harness 不删旧行，重启后界面仍读原文，模型套用替换。摘要正文怎么写出来，放在第 07 章。"
        figure={<StatePersistenceSvg />}
        insights={STATE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-loop-recovery"
        numberLabel="6.4"
        shortLabel="异常处理与中断恢复"
        title="请求没完成、工具被打断、进程关掉再打开，会话怎么接下去？"
        lead="这三件事不是同一种重试。请求没完成时，半截结果不能进下一轮。工具被打断时，缺的 tool_result 要补上。进程重启时，只接已经落盘的进度。"
        figure={<RecoveryComparisonSvg />}
        insights={RECOVERY_INSIGHTS}
      />
    </div>
  );
}
