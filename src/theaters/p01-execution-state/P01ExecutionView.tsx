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
    heading: 'QueryEngine 管历史、本地命令短路与费用硬刹车',
    points: [
      {
        label: '输入预处理与短路',
        text: '维护跨轮会话历史，经 processUserInput() 补齐上次异常退出遗留的权限记录；识别到 /clear、/help 等纯本地命令直接短路返回，不调模型。',
      },
      {
        label: '消费流与预算中断',
        text: '通过 for await 消费内层 query() 流式事件并逐条累计费用；超 maxBudgetUsd 或按下 Ctrl+C 时直接 return，借助异步生成器自动中止底层模型流（REPL 也可直连 query()）。',
      },
    ],
  },
  {
    tag: '流式并发',
    tone: 'claude',
    heading: '内层 query.ts 在模型吐字期间并行预取记忆与只读工具',
    points: [
      {
        label: '后台记忆预取',
        text: '请求前按需压缩上下文，流式生成期间后台经 startRelevantMemoryPrefetch() 并行检索相关记忆。',
      },
      {
        label: '流式提前执行工具',
        text: 'StreamingToolExecutor 一旦收到完整的并发安全只读工具块（isConcurrencySafe(input) === true，默认 false）立刻派发，写操作排队独占，同类并发命令报错联动取消。',
      },
      {
        label: '循环内自愈',
        text: '遇到 413 上下文超限或输出截断时先留在循环内尝试压缩或续写，不立刻向上抛错。',
      },
    ],
  },
  {
    tag: '双分支流转',
    tone: 'claude',
    heading: '有工具收齐结果开下一轮，无工具先过 6 处内置继续点',
    points: [
      {
        label: '工具分支',
        text: '等待尾部工具跑完并按原调用顺序汇总结果，注入预取记忆、技能或文件变更附件，确认未超 maxTurns 后跳回下一轮。',
      },
      {
        label: '6 处继续点检查',
        text: '无工具调用时依次检查两级压缩重试、输出上限由 8K 升至 64K 重试、自动续写（最多 3 次）、Stop Hook 外部验收与预算续跑，全部放行才结束。',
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
        text: '正常追问（followup()）进入 next-turn 等下一轮；中途纠偏（steer()）与静默补充（inject()）进入 next-step，在当前步结束立刻生效。',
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
        text: '每步先经 ToolStep.capture() 固定工具清单，热更新工具留到下一步生效；新输入仅写一次日志，重试不重复记账。',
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
        text: 'finally 块必写带 5 类原因（completed / max-tokens / blocked / aborted / error）的 turn/end 记录，并检查收件箱决定立即开下一轮或切回 idle。',
      },
    ],
  },
];

const STATE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '内存消息列表主驱，同步追加保存本地 JSONL',
    points: [
      {
        label: '直接读写内存',
        text: '运行期直接维护 mutableMessages，零额外格式转换，调模型前按需执行分级压缩（详见第 07 章）。',
      },
      {
        label: '本地持久化恢复',
        text: '同步追加保存到本地 JSONL 文件，重启或执行恢复命令时直接读回记录。',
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
        text: '压缩绝不删旧记录，只在末尾追加 surfaceOp: replace 摘要：发模型前经 deriveMessages() 跳过旧输出并 deepFreeze 只读保护，界面直接读原文一字不丢。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '单机直观轻便 vs 历史零丢失与多端一致',
    summary:
      '内存列表实现最简、单机交互最直接；只追加日志增加了派生缓存与格式演进成本，但彻底解决了压缩丢原文、多端状态分歧与离线回放复现问题。',
  },
];

const RECOVERY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '01 请求失败与输出截断',
    tone: 'neutral',
    heading: '自动重试、切换备用模型或续写，失败半截不污染正常历史',
    points: [
      {
        label: 'Claude Code',
        text: '在主循环内置降级切模型（作废旧半截输出并丢弃未跑完工具）、调高输出上限与自动续写。',
      },
      {
        label: 'DeepSeek Harness',
        text: '失败请求单独记为尝试记录不送入模型上下文，交由外部重试插件决定退避重发或压缩后重试。',
      },
    ],
  },
  {
    tag: '02 工具执行中途取消（Ctrl+C）',
    tone: 'neutral',
    heading: '立即中止子进程并补写「已取消」结果，防止下一轮 API 报 400',
    points: [
      {
        label: '核心约束',
        text: '大模型 API 要求每条 tool_call 后必须紧跟对应 tool_result，否则残缺配对会导致下一轮直接报 400 卡死会话。',
      },
      {
        label: '两家落地',
        text: 'Claude Code 在内存中直接合成取消结果；DeepSeek Harness 流式期直接丢弃未发调用，进入工具阶段则向日志补写中止结果，并将队列中未开始的新消息退回队头。',
      },
    ],
  },
  {
    tag: '03 进程崩溃与断点恢复',
    tone: 'neutral',
    heading: '重启加载持久化文件，清理残缺尾部并补齐未收尾记录',
    points: [
      {
        label: 'Claude Code',
        text: '重启直接读取本地 JSONL，并在下一次用户输入时补齐遗留权限记录。',
      },
      {
        label: 'DeepSeek Harness',
        text: '启动期先暂停接收外部消息，自动扫描日志截断损坏尾部并补写中断记录，确认结构合法后再恢复运行。',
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
        title="两层异步生成器如何串联输入预处理、流式并发工具、6 处内置继续点与费用刹车？"
        lead="拆解 Claude Code 从用户输入到保存返回的完整链路，看它如何用异步生成器把流式输出、并发只读工具和预算控制收束在一条直线上。"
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
        title="会话记录存在哪里？压缩上下文或重启之后，怎么保证给用户看的历史不丢？"
        lead="长对话既要压低发给模型的上下文长度，又要保住完整聊天记录并支持重启续跑，两套系统在持久化架构上走了不同路线。"
        figure={<StatePersistenceSvg />}
        insights={STATE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-loop-recovery"
        numberLabel="6.4"
        shortLabel="异常处理与中断恢复"
        title="请求失败、工具跑到一半按 Ctrl+C，或者进程崩溃重启，Agent 怎么保住会话并续跑？"
        lead="相比普通聊天接口，Agent 主循环多了一层工具配对与长会话状态；遇到中断时抓住重试、取消补结果防 400 和重启修复尾部三件事即可稳妥接续。"
        figure={<RecoveryComparisonSvg />}
        insights={RECOVERY_INSIGHTS}
      />
    </div>
  );
}
