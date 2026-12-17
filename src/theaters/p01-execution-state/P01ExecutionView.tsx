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
    tag: '外层入口',
    tone: 'claude',
    heading: 'QueryEngine 管历史、本地命令短路与 maxBudgetUsd',
    points: [
      {
        label: '输入预处理与短路',
        text: '维护跨轮 mutableMessages。submitMessage() 第一次调用时重放 orphanedPermission，与 processUserInput() 分开。processUserInput() 解析斜杠命令和附件；shouldQuery = false 的本地命令（如 /clear）直接返回，不调模型。',
      },
      {
        label: '消费流与预算中断',
        text: '通过 for await 消费内层 query() 的流式事件，并用 getTotalCost() 累计费用。达到 maxBudgetUsd，或 abortController 被触发时，外层 return，生成器沿调用链中止。REPL 也可以直接消费 query()。',
      },
    ],
  },
  {
    tag: '流式并发',
    tone: 'claude',
    heading: '内层 query.ts 在模型吐字期间并行预取记忆，并提前执行并发安全的工具',
    points: [
      {
        label: '后台记忆预取',
        text: '请求前按需压缩上下文，流式生成期间后台经 startRelevantMemoryPrefetch() 并行检索相关记忆。',
      },
      {
        label: '流式提前执行工具',
        text: 'StreamingToolExecutor 解析完一个 tool_use 块后，isConcurrencySafe(input) === true 就立即执行，否则独占排队。只有 Bash 出错时，siblingAbortController 才中止其他正在并行的工具；读文件和 WebFetch 失败不级联。',
      },
      {
        label: '循环内自愈',
        text: 'prompt_too_long（代码里记为 413）或 max_output_tokens 先扣留在 assistantMessages 里，不立刻 yield 给调用方。',
      },
    ],
  },
  {
    tag: '双分支流转',
    tone: 'claude',
    heading: '有工具走 next_turn；无工具分支再查其余 6 个继续点',
    points: [
      {
        label: '工具分支',
        text: '等待尾部工具跑完并按原调用顺序汇总结果，注入预取记忆、技能或文件变更附件，确认未超 maxTurns 后跳回下一轮。',
      },
      {
        label: '7 个继续点',
        text: 'query() 共 7 个 Continue Site，用 state.transition.reason 标记。有工具调用时为 next_turn。无工具分支里，prompt_too_long 先走 collapse_drain_retry，再走 reactive_compact_retry。max_output_tokens 只在特性 tengu_otk_slot_v1 打开、且没有 CLAUDE_CODE_MAX_OUTPUT_TOKENS 时，用 max_output_tokens_escalate 从 8,000 升到 64,000 重试一次；否则走 max_output_tokens_recovery，最多 3 次。Stop Hook 阻断走 stop_hook_blocking。TOKEN_BUDGET 打开时还可以走 token_budget_continuation。',
      },
    ],
  },
  {
    tag: '收尾与特点',
    tone: 'neutral',
    heading: '退出前保存 JSONL，单线紧凑换取极低延迟',
    summary:
      '全部检查放行后汇总耗时、轮次、费用与权限拒绝记录并保存本地 JSONL。单线结构直观、体感延迟低，但重试、钩子与预算续跑耦合在一条大循环里，多端并发接入需在外部协调。',
  },
];

const DEEPSEEK_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '三层解耦',
    tone: 'deepseek',
    heading: 'AgentRegistry → AgentLoop → ReactLoopAgent 拆开入口、生命周期与执行体',
    points: [
      {
        label: '统一入口隔离权限',
        text: 'AgentRegistry 面向 Web、CLI、SDK 与子代理提供 create() / resume()，返回 { agent, dispose } 隔开调用权与销毁权，并用 AsyncLocalStorage 追踪发起方。',
      },
      {
        label: '可替换内核',
        text: 'AgentLoop 负责初始化存储、崩溃恢复与有序清理，内部默认由 ReactLoopAgent 跑循环；替换 AgentLoop 插件即可切换自定义状态机，外部零改动。',
      },
    ],
  },
  {
    tag: '双队列与三状态',
    tone: 'deepseek',
    heading: '持久化 Inbox 分流正常追问与中途插队，三状态防并发踩踏',
    points: [
      {
        label: '双队列收件箱',
        text: 'followup() 进入 next-turn，等当前 Turn 结束。steer() 进入 next-step，在步边界生效，空闲时也会唤醒。inject() 同样进入 next-step，但空闲时不唤醒。',
      },
      {
        label: '三态串行把关',
        text: '内部维护 idle / maintenance / running 三态（对外仅暴露空闲与运行中）；压缩或取消收尾时到达的新消息记下唤醒标记，待维护结束自动衔接，既不冲突也不丢失。',
      },
    ],
  },
  {
    tag: '单步提交边界',
    tone: 'deepseek',
    heading: '步前固定工具快照，回复先写日志拿序号再批量执行工具',
    points: [
      {
        label: '固定步内快照',
        text: '每步先经 ToolStep.capture() 固定工具清单，热更新留到下一步。重试时 firstAttempt 已为 false，本步用户提问不再写第二次；只有压缩改过的系统段才补写 system/message。',
      },
      {
        label: '清晰持久化边界',
        text: '流式阶段只推文本到界面、绝不提前跑工具；整条回复先经 live.settle() 写入不可改日志拿递增序号（seq），再统一过权限并批量执行工具。',
      },
    ],
  },
  {
    tag: '事件插件与收尾',
    tone: 'neutral',
    heading: '策略全部外挂到生命周期事件，退出必写 turn/end',
    points: [
      {
        label: '插件挂载点',
        text: '步前触发 agent/pre-step（压缩、提醒或拦截），报错派发 agent/request-error，准备结束触发 agent/turn-stopping（插件可调 agent.steer() 拉回循环）。',
      },
      {
        label: '明确终态收尾',
        text: '循环里写出的 turn/end.reason.kind 是 completed、max-tokens、blocked、aborted、error 之一。崩溃恢复另补 interrupted，fork 种子另写 forked。写完后若 Inbox 还有 followup 就开下一轮，否则回到 idle。',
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
        label: '双视图无损读取',
        text: '压缩不改旧行，只追加 surfaceOp: { op: "replace", startSeq, endSeq }。deriveMessages() 按 surface 读给模型，并 deepFreeze。界面用 append 事件保留原文。关掉再打开后仍从完整日志重算，界面翻得到原文，模型继续套用替换。',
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
        text: '高需求触发 FallbackTriggeredError 时，清掉这次半截回复，给已经出现的 tool_use 补一条错误结果，丢掉还没跑完的工具，换模型重发。',
      },
      {
        label: 'Claude Code · 上下文超长',
        text: '413 先提交已经暂存的折叠，再做一次反应式压缩，然后重试。压缩没成功就把错误交出去，不再跑 Stop Hook。',
      },
      {
        label: 'Claude Code · 输出被截断',
        text: '特性 tengu_otk_slot_v1 打开、且没有 CLAUDE_CODE_MAX_OUTPUT_TOKENS 时，同一请求从 8,000 提到 64,000 重试一次。否则插入一条让模型从切断处继续的消息，最多 3 次。',
      },
      {
        label: 'DeepSeek Harness',
        text: '失败的流写入 assistant/attempt，不进入模型上下文。agent/request-error 交给插件处理：llm-retry 遇到 429 先退避再重试；compaction-basic 要确认上下文确实变短，才允许重试。',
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
        text: '中止当前请求和正在跑的命令。还没配上结果的 tool_use，由执行器补一条错误结果；没走流式执行器时，结果文本是 Interrupted by user。',
      },
      {
        label: 'DeepSeek Harness',
        text: '还在吐字、工具调用还没落盘时，interruptedBlocks() 丢掉这些调用，只保留已经生成的文字。工具调用已经写入日志后，ToolCallRecovery 给缺结果的调用补上 tool/result。还没开始的消息退回 next-turn 队头。',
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
        text: '重启读取 JSONL，沿 parentUuid 接上已经落盘的会话链。第 6.3 节里的 compact_boundary 仍会把链停住。若上次停在一个还没答完的权限询问上，QueryEngine 只在第一次 submitMessage() 重放它，用过即清空。',
      },
      {
        label: 'DeepSeek Harness',
        text: '启动先进入 maintenance，把还没刷到磁盘的后缀写完，不删已有日志。未闭合的 Turn 补上 turn/end，reason.kind 为 interrupted。inbox.restoreInterrupted() 再把当时已经取出、还没写进 step/start 的消息放回 next-turn 队头。',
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
        title="两层异步生成器如何串联输入预处理、流式并发工具、7 个继续点与 maxBudgetUsd？"
        lead="拆解 Claude Code 从用户输入到保存返回的完整链路，看它如何用异步生成器把流式输出、并发安全的工具和预算控制收束在一条直线上。"
        isFirst
        figure={<ClaudeCodeLoopSvg />}
        insights={CLAUDE_CODE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-dsh-loop"
        numberLabel="6.2"
        shortLabel="DeepSeek Harness 的主循环"
        title="AgentRegistry、AgentLoop 与 ReactLoopAgent 如何分层协作，并通过双队列与事件插件驱动循环？"
        lead="为承接多端并发消息、运行中途纠偏与可替换执行内核，DeepSeek Harness 将入口、生命周期与循环体拆成三层，并用持久化双队列和事件插件保持本体极简。"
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
