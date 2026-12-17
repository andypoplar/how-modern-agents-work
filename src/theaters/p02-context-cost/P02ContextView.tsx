import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  CostGuardsSvg,
  ProgressiveCompactionSvg,
  PromptCacheLayoutSvg,
  SummaryMechanicsSvg,
} from './P02ContextSvgs';

const PROMPT_CACHE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '为什么前缀缓存最关键',
    tone: 'neutral',
    heading: '命中后的缓存读取按输入价的约 10% 计，前提是开头逐字节一致',
    points: [
      {
        label: '每轮重发',
        text: '多轮 Agent 每步都要重发系统提示词、工具清单与历史。前缀逐字节一致时，服务端复用已有 KV Cache，缓存读取大约按基础输入价的 10% 计。',
      },
      {
        label: '严格逐字匹配',
        text: '服务端从第 0 个字节逐字比对，开头只要变动一个时间、目录路径或工具顺序，后面数万 Token 的缓存立刻失效重算。',
      },
    ],
  },
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'splitSysPromptPrefix() 切静态/动态，system 与 messages 各打一处 cache_control',
    points: [
      {
        label: '静态段的 cacheScope',
        text: '请求顺序是 tools → system → messages。system 上的断点把前面的工具数组一并算进前缀。shouldUseGlobalCacheScope() 为真且未跳过时，边界前的静态段 cacheScope 为 global；MCP 触发 skipGlobalCacheForSystemPrompt 时整段降为 org。动态段在全局模式下 cacheScope 为 null。',
      },
      {
        label: '动态信息后置',
        text: '输出风格在 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 后面的动态段里。Git 快照由 appendSystemContext() 接到 system 数组末尾，超过 MAX_STATUS_CHARS（1,000 字符）就截断。每轮重算的段走 DANGEROUS_uncachedSystemPromptSection，调用处要写明为什么必须打断缓存。CLAUDE.md 单独作为第一条 meta user 消息，包在 project-instructions 里；日期和其他用户上下文放在下一条 system-reminder。记忆和技能也以 system-reminder 追在末尾。addCacheBreakpoints() 把第 2 个 cache_control 标在最新消息上。',
      },
      {
        label: 'TTL 锁存与断裂归因',
        text: '首轮 setPromptCache1hEligible() 把 1 小时 TTL 资格记在进程里：内部用户，或未超额的 Claude.ai 订阅，且 querySource 落在 tengu_prompt_cache_1h_config 的允许列表里。没资格就不发 1 小时 TTL。AFK、fast mode、cache editing 的 beta 头一旦发出就粘住；/clear 和 /compact 只清这三个锁存，不清 1 小时资格。PROMPT_CACHE_BREAK_DETECTION 打开时，cache_read_input_tokens 比上次降超过 5% 且绝对下降不少于 2,000，才记为断裂。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '锁死第 0 条系统提示词，插件热更新只追加末尾原生 system 补丁',
    points: [
      {
        label: '开场即锁定前缀',
        text: '配置固定 tools[] 顺序，开场将活跃插件的系统提示词合并写入第 0 条 system 消息并锁死，禁止模板引入 {{cwd}} 或时间等易变变量；工作区文档与 @file 作为持久消息向后追加。',
      },
      {
        label: '热更新尾部打补丁',
        text: '运行中途插件增删绝不回改第 0 条，仅在末尾追加原生 role: "system" 补丁，待后续压缩时再统一合并重整回新的第 0 条。',
      },
      {
        label: '补丁如何生效',
        text: '变更段带 replacement，卸载段带 retirement，追加成 role: "system" 的 system/message。适配器 systemPromptUpdate 为 in-history 时留在历史末尾；只认单头 system 的协议在序列化时并回顶部。',
      },
    ],
  },
];

const COMPACTION_LADDER_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · L1 & L2',
    tone: 'claude',
    heading: 'L1 applyToolResultBudget() 存磁盘，L2 在 HISTORY_SNIP 打开时按 removedUuids 剪历史',
    points: [
      {
        label: 'L1 工具结果预算（零费用）',
        text: '单条工具输出超 50,000 字符直接存磁盘文件，上下文只留路径与前 2,000 字节预览（按需用 Read 回查），并持久化替换决策确保重启后占位字节一致护缓存。',
      },
      {
        label: 'L2 History Snip',
        text: 'HISTORY_SNIP 打开后，模型调用 Snip 传入 message_ids，或使用 /force-snip。snipCompactIfNeeded() 按 snip_boundary.removedUuids 从发给模型的数组里拿掉这些消息，并把 tokensFreed 从 autocompact 阈值里扣掉。',
      },
    ],
  },
  {
    tag: 'Claude Code · L3 微压缩',
    tone: 'claude',
    heading: 'L3（Microcompact）按缓存冷热走互斥路径，兼顾清理与热前缀保护',
    points: [
      {
        label: '冷路径（tengu_slate_heron）',
        text: '默认 enabled: false，gapThresholdMinutes: 60，keepRecent: 5。打开后，距上一条 assistant 超过 60 分钟，就把 Read、Bash、PowerShell、Grep、Glob、WebSearch、WebFetch、Edit、Write 的更早结果改成占位符。',
      },
      {
        label: '热路径（cache_edits）',
        text: '要同时有特性 CACHED_MICROCOMPACT、环境变量 CLAUDE_CACHED_MICROCOMPACT=1、模型名匹配 Claude 4，并且 CACHE_EDITING_BETA_HEADER 非空。可压缩结果超过 10 条才删。本地消息不改，改发 cache_edits，再经 pinCacheEdits() 原位重发。这份源码里该 beta 头常量是空字符串，注释写明带上 cache_edits 会返回 400，所以当前快照发不出这条路径。',
      },
      {
        label: 'API context_management',
        text: 'clear_tool_uses_20250919 在这份源码里默认开，USE_API_CLEAR_TOOL_RESULTS=0 可关。输入超过 180,000 时 clear_at_least 为 140,000。思考块要闲置超过 1 小时，才从保留全部改成只留最近一轮。',
      },
    ],
  },
  {
    tag: 'Claude Code · L4 & L5',
    tone: 'claude',
    heading: 'L4 局部区间折叠主动抑制 L5，兜底再走 L5 全量摘要',
    points: [
      {
        label: 'L4 区间折叠（Context Collapse）',
        text: '不改原始数组，由后台子代理把早期连续段预压成短摘要暂存：约 90% 水位渐进提交、95% 阻塞补做，并在约 93% 主动抑制 L5 防止提前覆盖细粒度上下文；撞 413 时一次性全量提交。',
      },
      {
        label: 'L5 Autocompact',
        text: 'tengu_session_memory 与 tengu_sm_compact 都为真时，先走 trySessionMemoryCompaction()，用本会话 session-memory/summary.md，免去这次摘要调用。ENABLE_CLAUDE_CODE_SM_COMPACT 可以强制打开，DISABLE_CLAUDE_CODE_SM_COMPACT 可以关掉。没有可用笔记再走 compactConversation()：无工具子代理按 9 段模板写摘要。连续失败达到 MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES（3）即停止。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 压缩插件',
    tone: 'deepseek',
    heading: 'spill-policy 先截断，compaction-basic 按阈值决定是否交给 pruner、image-offload 和摘要',
    points: [
      {
        label: 'spill-policy',
        text: '工具结果进历史前，先扣掉省略提示的 Token，再把剩余行内预算对半：开头留一半、结尾留一半，中间省略并存盘。read 不溢写。PTC 程序仍拿到完整原值。旧历史不改。',
      },
      {
        label: 'compaction-basic 阈值',
        text: 'thresholdTokens = min(窗口 × thresholdRatio, 窗口 − 输出预留 − headroomTokens)。默认 thresholdRatio 0.8、headroomTokens 65,536。未到线不改上下文。',
      },
      {
        label: 'pruner 与 image-offload',
        text: 'compaction-tool-result-pruner 按 Unicode 码点把超过 8,192 的 tool/result 剪成前 4,096 + 后 1,024。剪完降到阈值以下就不再摘要。compaction-image-offload 接到 IMAGE_OFFLOAD_REQUIRED 后，按时间卸载最早的 K 张图，不扣正常重试次数。',
      },
      {
        label: 'compaction-basic 摘要',
        text: '仍超阈值才摘要。默认保留 (窗口 − 输出预留) × retainRatio，retainRatio 默认 0.16，且不拆开 tool_call 与 tool/result。先写 compaction/start，摘要返回非空文本后再写 compaction/summary 与 compaction/end。',
      },
    ],
  },
];

const SUMMARY_MECHANICS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '两个 flag 打开时复用会话笔记，压完由 runPostCompactCleanup() 补回最近文件',
    points: [
      {
        label: '优先用笔记、兜底 9 段模板',
        text: '两个 flag 都打开时，用本会话 session-memory/summary.md（路径带 sessionId，与跨会话的 MEMORY.md 不是同一份），并留尾部 10,000～40,000 Token 原文。没有可用笔记时，无工具子代理先写 analysis 再按 9 段模板输出 summary。连续失败 3 次停止。',
      },
      {
        label: '压后主动恢复工作现场',
        text: 'runPostCompactCleanup() 取回最近读过的 5 个文件（POST_COMPACT_MAX_TOKENS_PER_FILE = 5,000）以及已激活技能（预算 25,000 Token）和计划状态。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '摘要请求回放前缀复用热缓存，大窗切小窗请旧模型代写',
    points: [
      {
        label: '回放原前缀省摘要费',
        text: '摘要请求原样回放第 0 条 system/message、工具定义和要压缩的原文，只在末尾追加摘要指令。默认保留 (窗口 − 输出预留) × 0.16 的近期原文。',
      },
      {
        label: '跨模型切小窗平滑交接',
        text: '切到更小窗口、新模型装不下历史时，compactionAnsweredRoute 记下上一个真正回答过的模型，先用它把历史压进新窗口。compaction/start 在调用摘要模型之前写入。界面仍按 append 事件保留原文。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '压后补回最近文件，或原样回放前缀再摘要',
    summary:
      'Claude Code 在两个 flag 都打开时用本会话 summary.md 省掉这次摘要调用，压完再注入最近读过的文件。DeepSeek Harness 的摘要请求回放原前缀，切到更小窗口时先用 compactionAnsweredRoute 指向的旧模型写摘要。',
  },
];

const COST_GUARDS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '01 零额外调用估算 Token',
    tone: 'neutral',
    heading: '不花额外接口费算准窗口水位，驱动压缩与界面展示',
    points: [
      {
        label: 'Claude Code',
        text: 'tokenCountWithEstimation() 从后往前找到最近一条带服务端 usage 的回复做锚点，只对后面的新消息做 roughTokenCountEstimation()，默认约 4 个字符 1 个 Token。按文件扩展名估算时，json / jsonl / jsonc 才改用 2。这条消息估算不再为计数单独打接口。',
      },
      {
        label: 'DeepSeek Harness',
        text: '压缩读 tokenMeter.measure()。请求头和锚点一致时，用服务端 usage 做基线，再加上表面增量。tokenUsage 投影另记累计用量，不代替这次测量。',
      },
    ],
  },
  {
    tag: '02 预算、轮次与输出上限',
    tone: 'neutral',
    heading: '输出上限、maxBudgetUsd 与压缩后的 taskBudgetRemaining 分开记账',
    points: [
      {
        label: 'Claude Code',
        text: 'tengu_otk_slot_v1 打开时，默认输出上限降到 CAPPED_DEFAULT_MAX_TOKENS 8,000（注释里的 p99 输出是 4,911）。没有 CLAUDE_CODE_MAX_OUTPUT_TOKENS 时，截断后升到 64,000 重试一次。特性默认关闭。没开时用 getModelMaxOutputTokens() 的 default：Opus 4.6 / 4.7 是 64,000，Sonnet 4.6 是 32,000，Claude 3 一代是 4,096 或 8,192。外层另有 maxBudgetUsd 与 maxTurns。压缩时 taskBudgetRemaining 扣掉压缩前的上下文 Token。',
      },
      {
        label: 'DeepSeek Harness',
        text: 'compaction-basic 用 thresholdTokens 提前触发压缩。切到更小窗口、新模型装不下时，摘要调用走 compactionAnsweredRoute 记下的上一个已回答模型。用户原文仍留在日志里。',
      },
    ],
  },
  {
    tag: '03 超时与重复调用',
    tone: 'neutral',
    heading: '外层用金额和轮次停住，内层用 timeout-policy 与 repeat-tool-reminder',
    points: [
      {
        label: 'Claude Code',
        text: '主要靠外层总金额、总轮次硬上限以及自动压缩连续失败 3 次熔断止损。',
      },
      {
        label: 'DeepSeek Harness',
        text: 'timeout-policy 只处理声明了 timeoutMs 的工具。web_fetch 的 fetchTimeoutMs 默认 30,000，到点返回 TOOL_TIMEOUT。repeat-tool-reminder 默认在第 3、5、8 次相同调用时注入提醒；参数按键排序后比对。restartCountAfter 里的成功调用清零，exclude 里的工具不加计数也不清零。这两个列表的库默认都是空的。',
      },
    ],
  },
];

export function P02ContextView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-prompt-cache"
        numberLabel="7.1"
        shortLabel="上下文排布与前缀缓存"
        title="多轮 Agent 每步都重发整段前缀，怎么排布上下文才能复用服务端已算过的 KV Cache？"
        lead="前缀逐字节一致时，服务端复用已有 KV Cache，缓存读取大约按基础输入价的 10% 计。开头变动一个字节，该位置之后的缓存就失效。"
        isFirst
        figure={<PromptCacheLayoutSvg />}
        insights={PROMPT_CACHE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-progressive-compaction"
        numberLabel="7.2"
        shortLabel="渐进式上下文压缩"
        title="Claude Code 的 5 级压缩与 DeepSeek Harness 的 spill-policy、pruner、compaction-basic 如何逐级减压？"
        lead="直接调大模型写摘要既花钱又会清空热缓存，因此两套系统都将压缩拆成由轻到重的阶梯，尽可能用零费用局部清理解决水位压力。"
        figure={<ProgressiveCompactionSvg />}
        insights={COMPACTION_LADDER_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-summary-mechanics"
        numberLabel="7.3"
        shortLabel="全量摘要如何省调用并留住现场"
        title="真走到全量摘要时，怎么少调一次模型、留住刚读过的文件，并在切到更小窗口时还能装下请求？"
        lead="全量摘要有三件要处理的事：重放历史要重算、压完后最近读过的文件不在上下文里、切到更小窗口时摘要请求本身可能装不下。"
        figure={<SummaryMechanicsSvg />}
        insights={SUMMARY_MECHANICS_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-cost-guards"
        numberLabel="7.4"
        shortLabel="用量估算、预算与重复调用"
        title="除了缓存和压缩，用量估算、预算上限和工具守卫怎么兜住费用？"
        lead="慢工具、相同参数的连续调用，以及把 max_output_tokens 预留得过大，都会把费用抬上去。计量、预算和工具守卫分头处理这三件事。"
        figure={<CostGuardsSvg />}
        insights={COST_GUARDS_INSIGHTS}
      />
    </div>
  );
}
