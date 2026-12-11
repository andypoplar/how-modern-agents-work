import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { ClaudeCodeContextSvg } from './ClaudeCodeContextSvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface StageSlot {
  label: string;
  desc: string;
}

interface StageKeyPoint {
  heading: string;
  body: string;
  slots?: StageSlot[];
}

interface ContextStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: StageKeyPoint[];
  codeSnippet: string;
}

const STAGES: ContextStage[] = [
  {
    id: 'budget',
    order: 1,
    label: '01 · Tool Result 预算裁剪',
    title: '超 50K 字符工具输出落盘留 2KB 预览，跨轮字节一致不破坏缓存前缀',
    file: 'src/utils/toolResultStorage.ts:77 · src/utils/tokens.ts:251 · src/query.ts:567',
    summary:
      '第 1 级为纯本地、零延迟、零模型费用的入口拦截，解决单次 Read 万行文件或 Bash 大量日志直接撑爆上下文窗口的问题。',
    keyPoints: [
      {
        heading: '落盘而非硬截断',
        body: '每个工具声明 maxResultSizeChars（默认 DEFAULT_MAX_RESULT_SIZE_CHARS = 50,000 字符，支持 GrowthBook 按工具覆盖）。超限时将全文写入 {projectDir}/{sessionId}/tool-results/{tool_use_id}.{txt|json}，消息内仅留 <persisted-output> 路径引用与 2.0 KB（PREVIEW_SIZE_BYTES = 2,000）头部预览，模型后续仍可按需用 Read 读取指定行。',
      },
      {
        heading: '跨轮决定性一致（保护缓存前缀）',
        body: '通过 ContentReplacementState 持久化记录每个已替换的 tool_use_id 决策；无论后续轮次还是会话 --resume 恢复，同一条超长工具输出始终生成字节完全一致的占位文本，不会反复改写历史消息导致 Prompt Cache 失效。',
      },
      {
        heading: '零 API 延迟的锚点水位估算',
        body: '压缩前的水位计量由 tokenCountWithEstimation() 完成：从消息末尾倒序找到最近一条含服务端精确 usage 的 assistant 消息（跳过同 message.id 的流式分裂块），以其作为精确锚点，仅对锚点之后的新增尾部消息做本地估算（普通文本按字符数 ÷ 4，密集 JSON 按 ÷ 2），兼顾 <5% 误差与零网络延迟。',
      },
    ],
    codeSnippet:
      'messagesForQuery = await applyToolResultBudget(messagesForQuery, contentReplacementState)',
  },
  {
    id: 'snip',
    order: 2,
    label: '02 · History Snip',
    title: '模型调 Snip 工具或用户 /force-snip 打标记，第 2 级按边界过滤并修正后续阈值',
    file: 'packages/builtin-tools/src/tools/SnipTool/SnipTool.ts · src/commands/force-snip.ts · src/services/compact/snipCompact.ts',
    summary:
      '第 2 级由编译期开关 HISTORY_SNIP 门控，query() 本身不决定删哪些消息，而是按模型或用户事先打下的剪裁标记执行剥离，把旧历史从发往模型的序列中移除。',
    keyPoints: [
      {
        heading: '谁来打标记：模型调 Snip 工具 + 用户 /force-snip 双入口',
        body: '① 模型主动标记：对话达到 SNIP_NUDGE_THRESHOLD（30 条）时，系统注入 context_efficiency 提醒；由模型自行判断哪些早期探索或大输出不再需要原文，调用内置 Snip({ message_ids, reason }) 工具提交要剪裁的消息 ID 与原因。② 用户手动打点：敲 /force-snip 本地命令，直接收集当前所有消息 UUID 并在末尾追加一条 subtype === "snip_boundary"（携带 snipMetadata.removedUuids）的系统标记消息，终端 UI 仍保留完整历史供翻阅。',
      },
      {
        heading: '模型视图剥离与内存同步裁剪',
        body: '下一轮进入 query() 时，snipCompactIfNeeded() 倒序查找最后一条 snip_boundary：若存在 removedUuids，则按集合精准过滤对应旧消息并保留边界本身与后续消息；若无元数据则回退为仅保留边界及之后消息。同时 projectSnippedView() 在读取历史时同步投影，QueryEngine 的 snipReplay 则裁剪内存 mutableMessages 防止长会话内存持续膨胀。',
      },
      {
        heading: '向后续阶段同步释放量（防误触发）',
        body: '剪裁阶段按每 4 字符约 1 Token 估算被移除消息的 snipTokensFreed，并直接传入第 5 级 Autocompact 的阈值公式（tokenCount - snipTokensFreed >= threshold）。因为上一条 assistant 消息携带的服务端 usage 仍是剪裁前的旧值，若不扣除该差值，即使空间已充足仍会过早触发昂贵的全量摘要。',
      },
    ],
    codeSnippet:
      '标记: 模型调 Snip({ message_ids, reason }) 或用户 /force-snip → 执行: snipCompactIfNeeded(messagesForQuery)',
  },
  {
    id: 'microcompact',
    order: 3,
    label: '03 · Microcompact',
    title: '按服务端缓存冷热分叉双路径，叠加 API 原生策略清理旧工具结果',
    file: 'src/services/compact/microCompact.ts:257-426 · cachedMicrocompact.ts:19-112 · apiMicrocompact.ts:16-149',
    summary:
      '第 3 级专门清理早期不再需要的旧工具输出（覆盖 FileRead、Bash/Shell、Grep、Glob、WebSearch、WebFetch、FileEdit、FileWrite 八类工具），核心设计是根据 Prompt Cache 冷热状态严格区分执行方式。',
    keyPoints: [
      {
        heading: '路径 A · 基于时间（缓存已冷，优先级更高）',
        body: '距上一条主循环 assistant 消息超过 gapThresholdMinutes（默认 60 分钟，覆盖 5 分钟与 1 小时全档位 TTL，确保服务端缓存必然已过期）时，evaluateTimeBasedTrigger() 直接在本地将旧工具结果替换为 "[Old tool result content cleared]"，仅留最近 keepRecent = 5 条（最少 1 条）。因为前缀本来就要重写，趁发请求前本地缩小体积可省下缓存写入费；此路径命中即跳过路径 B。',
      },
      {
        heading: '路径 B · 缓存编辑 cache_edits（缓存仍热，本地零改写）',
        body: '活跃对话中累计可压缩工具结果超过 TRIGGER_THRESHOLD（10 条）时，绝不改写本地消息字节（否则 100K+ 前缀缓存立刻失效），而是为最早的 active.length - 5 条（KEEP_RECENT = 5）生成 { type: "cache_edits", edits: [{ type: "delete_tool_result", tool_use_id }] } 块，通过 pinCacheEdits() 钉在用户消息位置上并在后续请求按原位置重发，由服务端在缓存中就地删除。',
      },
      {
        heading: '路径 C · API 原生 context_management.edits',
        body: 'clear_tool_uses_20250919 在 input_tokens > 180K 时由服务端清理旧工具结果，并强制要求 clear_at_least 达到 140K（180K − 40K），因为清理会打碎受影响前缀并产生缓存写入费，必须一次释放足够空间才划算；clear_thinking_20251015 默认 keep: "all" 以保全缓存，仅当距上次 API 完成超 1 小时 TTL 过期后，才将 clearAllThinking 会话级锁存为 keep: { thinking_turns: 1 }。',
      },
    ],
    codeSnippet:
      '冷缓存(>60m): 本地占位留最近 5 条 | 热缓存(>10 工具): pinCacheEdits(cache_edits) | API: clear_at_least 140K',
  },
  {
    id: 'collapse',
    order: 4,
    label: '04 · Context Collapse',
    title: '读时投影视图分级折叠旧段落，并在约 93% 区间主动抑制 Autocompact',
    file: 'src/services/contextCollapse/index.ts:45-73 · operations.ts · src/query.ts:627-648',
    summary:
      '第 4 级类似数据库的 View（视图）：不修改原始消息数组，而是在每次构造 API 请求前叠加一层可持久化、可回退的折叠投影，比不可逆的全量摘要保留更高上下文粒度。',
    keyPoints: [
      {
        heading: '读时投影，底层历史零改写',
        body: '折叠摘要保存在独立的 collapse store 中；每轮进入 query() 时由 applyCollapsesIfNeeded() / projectView() 将已提交的折叠段叠加到原始消息序列之上，既减小发往模型的体积，又保留回退能力。',
      },
      {
        heading: '90% 提交 / 95% 阻塞与防竞态抑制机制',
        body: '以 effectiveWindow 为同一分母：Context Collapse 在约 90% 利用率开始提交折叠、约 95% 触发阻塞并派生子任务；而 Autocompact 恰好在约 93%（effectiveWindow − 13K）触发。若不加以协调，Autocompact 会抢先胜出并一次性抹平 Collapse 正准备保留的细粒度上下文——因此源码在 shouldAutoCompact() 中明确规定：Context Collapse 启用且活跃时抑制 Autocompact。',
      },
      {
        heading: '413 超限恢复第一顺位（collapse_drain_retry）',
        body: '若某轮请求仍触发 413 prompt_too_long，query() 在无工具恢复分支里会优先执行 collapse 排水（立即提交所有尚未落地的暂存折叠段释放空间并重试），仅当排水不足以解除超限时才降级至第 9 步的 Reactive Compact。',
      },
    ],
    codeSnippet:
      'const collapseResult = await contextCollapse.applyCollapsesIfNeeded(messagesForQuery, toolUseContext, querySource)',
  },
  {
    id: 'autocompact',
    order: 5,
    label: '05 · Autocompact',
    title: '五重触发检查与双通道全量摘要：优先复用 summary.md，连续失败 3 次熔断',
    file: 'src/services/compact/autoCompact.ts:62-375 · sessionMemoryCompact.ts:234-516 · prompt.ts',
    summary:
      '第 5 级是主动压缩的最后防线，按成本拆成「5a 复用会话笔记」和「5b Fork 子 Agent 生成 9 段摘要」两条子通道，并在压缩前插入 compact_boundary 标记（后续仅发送边界之后的消息）。',
    keyPoints: [
      {
        heading: '五重触发检查与精确阈值公式',
        body: 'shouldAutoCompact() 需同时满足 5 项条件：① 递归守卫（querySource 非 compact / session_memory 防死循环）；② 三重开关未禁用；③ 非 Reactive-only 模式；④ Context Collapse 未活跃抑制；⑤ tokenCount − snipTokensFreed ≥ effectiveWindow − 13,000（AUTOCOMPACT_BUFFER_TOKENS）。其中 effectiveWindow = contextWindow − min(maxOutputTokens, 20,000)（20K 基于 p99.99 实测摘要输出 17,387 Token），200K 窗口下触发线约 167K~179K（提前 20K 出 UI 警告）。',
      },
      {
        heading: '通道 5a · Session Memory Compact（10 个固定槽位，免调摘要模型）',
        body: '优先复用后台周期维护的本会话 {sessionId}/session-memory/summary.md（区别于跨会话 MEMORY.md；≥10K 初始化，之后每增 5K 且 ≥3 次工具调用更新；单槽位上限 2,000、总上限 12,000 Token，强约束后台代理严禁增删 # 标题与 _斜体说明_，只并行 Edit 槽位正文）。尾部保留 10K~40K 原文（至少 5 条含文本消息），由 adjustIndexToPreserveAPIInvariants 确保不切散 tool_use/tool_result 与 thinking 块；若文件为空模板则自动回落 5b。',
        slots: [
          { label: '01 Session Title', desc: '5~10 词高密会话标题' },
          { label: '02 Current State', desc: '正在做的工作、未完待办与紧接下一步' },
          { label: '03 Task specification', desc: '用户需求与关键设计决策' },
          { label: '04 Files and Functions', desc: '核心文件、职责与相关性' },
          { label: '05 Workflow', desc: '常用命令顺序与输出解读' },
          { label: '06 Errors & Corrections', desc: '报错修复、用户纠正与失败路线' },
          { label: '07 Codebase & Docs', desc: '核心系统组件与协作关系' },
          { label: '08 Learnings', desc: '有效经验与避坑点' },
          { label: '09 Key results', desc: '用户要求的精确产出（表格/结论）' },
          { label: '10 Worklog', desc: '按步骤极简执行流水' },
        ],
      },
      {
        heading: '通道 5b · Fork 子 Agent 两阶段摘要（剥离草稿 + 9 个固定槽位）',
        body: '以强约束 NO_TOOLS_PREAMBLE 禁止摘要模型调用任何工具，要求先输出 <analysis> 逐条分析草稿，再严格按 9 个固定槽位填充 <summary>；随后由 formatCompactSummary() 剥离 <analysis> 只保留 <summary>，兼顾推理深度与 Token 体积。其中第 6 槽原字保留所有用户安全约束且防将模型仿写误认作用户授权，第 9 槽强制附带最近对话原话引用防止压缩后任务漂移。',
        slots: [
          { label: '01 Primary Request', desc: '用户全部显式请求与意图' },
          { label: '02 Key Technical Concepts', desc: '讨论过的技术栈、框架与模式' },
          { label: '03 Files and Code', desc: '读/改/建文件、改动原因与关键代码段' },
          { label: '04 Errors and Fixes', desc: '遇到的错误、修复方式与用户纠正' },
          { label: '05 Problem Solving', desc: '已解决的问题与进行中的排查' },
          { label: '06 All User Messages', desc: '全部非工具结果的用户原话与安全禁令' },
          { label: '07 Pending Tasks', desc: '明确要求但尚未完成的待办清单' },
          { label: '08 Current Work', desc: '压缩前一刻正在做的具体现场' },
          { label: '09 Optional Next Step', desc: '与最新指令对齐的下一步（附原话引用）' },
        ],
      },
      {
        heading: '摘要超限头部截断 + 连续失败 3 次熔断',
        body: '若待摘要历史本身已超过模型窗口导致摘要请求报错，truncateHeadForPTLRetry() 按 API 轮次从头部丢弃最旧对话，最多重试 3 次；连续失败达到 MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES（3 次）即熔断跳过后续自动压缩，避免不可恢复会话持续空耗 API 调用。',
      },
    ],
    codeSnippet:
      'autoCompactThreshold = (contextWindow - min(maxOut, 20_000)) - 13_000 // 5a: trySessionMemoryCompaction → 5b: compactConversation',
  },
  {
    id: 'post-compact',
    order: 6,
    label: '06 · 压缩后恢复与清理',
    title: '受控回注文件、技能与增量通告，按线程边界清理缓存并结转任务预算',
    file: 'src/services/compact/compact.ts:126-134, 411, 1467-1620 · postCompactCleanup.ts:43-81',
    summary:
      '全量摘要必然抹平早期细节，因此每次压缩完成后立刻执行受 Token 预算约束的现场恢复与模块缓存重置，确保长程编码任务不断片。',
    keyPoints: [
      {
        heading: '文件与技能预算回注',
        body: '从压缩前的 readFileState 缓存取回最近读取的前 5 个文件（POST_COMPACT_MAX_FILES_TO_RESTORE = 5，单文件上限 5,000 Token，文件总上限 50,000 Token），并恢复所有已激活技能（单技能 5,000、总上限 25,000 Token），同时恢复活跃 Plan 模式状态。',
      },
      {
        heading: '重新通告增量上下文 + 线程隔离清理',
        body: '压缩会清掉此前注入的延迟工具列表、Agent 定义与 MCP 指令，需从当前状态重新生成通告；runPostCompactCleanup() 仅在主线程重置 microcompact、contextCollapse 与 CLAUDE.md 缓存，防止子代理压缩误清主线程模块状态。',
      },
      {
        heading: '跨压缩 Task Budget 结转与输出槽位节流',
        body: '每次压缩前捕获 finalContextTokensFromLastResponse()，压缩后从 taskBudgetRemaining 中扣除已消耗额度，与外层 QueryEngine（maxBudgetUsd）形成跨压缩预算闭环。同时默认以 CAPPED_DEFAULT_MAX_TOKENS = 8,000（覆盖实测 p99 输出 4,911 Token）限制单次 max_output_tokens，避免按 32K/64K 过度预留 8~16 倍推理槽位；仅真实触发 max_tokens 截断时自动升级至 64,000 重试。',
      },
    ],
    codeSnippet:
      'createPostCompactFileAttachments(5, 5_000) → createSkillAttachmentIfNeeded(25_000) → runPostCompactCleanup(querySource)',
  },
  {
    id: 'cache-chain',
    order: 7,
    label: '07 · 前缀分段与缓存锁存',
    title: '按 tools → system → messages 排布全链路断点，并锁存会话级缓存参数',
    file: 'src/constants/prompts.ts:114 · src/context.ts · src/utils/api.ts:317 · src/services/api/claude.ts:405, 3217 · utils/messages.ts',
    summary:
      'Anthropic API 按精确字节前缀匹配 KV Cache，任意 1 字节变动都会使该位置之后全部失效；请求组装层通过边界切割、Section 级缓存警示、三段式注入顺序与会话锁存守护整条缓存链。',
    keyPoints: [
      {
        heading: '静态/动态边界切割与 Section 级缓存守卫',
        body: 'splitSysPromptPrefix() 在 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 处切开全局静态前缀与会话动态尾部（无 MCP 时静态段可走 global 缓存，有用户专属 MCP 时降级为 org）；工具数组排在 system 之前由 system 断点一并覆盖。常规段经 systemPromptSection() 缓存至 /clear 或 /compact，每轮重算的段必须调用显式警示的 DANGEROUS_uncachedSystemPromptSection(name, fn, reason) 并说明理由。',
      },
      {
        heading: '三段注入顺序、Git 快照防幻觉与 <system-reminder>',
        body: 'getSystemContext() 并行跑 5 条 git 命令（--no-optional-locks、2,000 字符截断并显式声明“仅会话初快照，不实时更新”防幻觉）后置于 system；getUserContext() 将 CLAUDE.md（MDM → 全局 → CWD 向上遍历 → CLAUDE.local.md → --add-dir 从远到近加载利用近因效应，支持 @include）与日期包装为 <system-reminder> 置于 messages[0]。startRelevantMemoryPrefetch() 用 using 与流式调用并行检索记忆（settledAt 单次消费去重），工具结束后以附件注入并经 smooshSystemReminderSiblings 合并相邻提醒避免多余轮次边界。',
      },
      {
        heading: '会话级粘性锁存（Sticky Latches）与消息规范化',
        body: 'TTL 与 4 个 Beta Header（AFK、fast-mode、cache-editing、thinking-clear）均参与缓存键计算：setPromptCache1hEligible() 首轮锁定 1h 资格，4 个 Header 一经发送即锁存至 /clear 或 /compact。发前经 normalizeMessagesForAPI() 重排附件、过滤虚拟消息、合并同 ID 分裂响应并修复孤儿 tool_use/tool_result；addCacheBreakpoints() 先按原位置重插已钉住的 cache_edits，再于消息末尾非 thinking 块打上 cache_control 断点（辅助查询打在倒数第二条防污染主链）。',
      },
    ],
    codeSnippet:
      'splitSysPromptPrefix(systemPrompt) → normalizeMessagesForAPI(messages) → addCacheBreakpoints(messages, pinnedEdits)',
  },
  {
    id: 'cache-detect',
    order: 8,
    label: '08 · 缓存断裂检测',
    title: '发前记全量哈希、回包查命中骤降：两阶段自动归因三类断裂根因',
    file: 'src/services/api/promptCacheBreakDetection.ts:247, 435, 672-699',
    summary:
      '作为四层 Prompt Cache 防御的诊断闭环，每次请求前后自动比对缓存键指纹与服务端返回的命中统计，把隐蔽的缓存失效第一时间定位到具体字段。',
    keyPoints: [
      {
        heading: '发前快照 + 回包阈值判定',
        body: 'recordPromptState() 在请求发出前分别记录系统提示词、每个工具 schema、Beta Header 列表与 TTL 配置的哈希快照；checkResponseForCacheBreak() 收到响应后，若 cache_read_input_tokens 较上次下降超过 5% 且绝对降幅大于 2,000 Token，即判定发生缓存断裂。',
      },
      {
        heading: '三类根因精确归因',
        body: '自动区分：① TTL 过期（距上次请求超过缓存窗口）；② 客户端变更（逐项 diff 快照，可精确指出是哪一个工具 schema 或请求头发生变动）；③ 服务端驱逐（客户端所有指纹不变但命中骤降）；并通过 notifyCompaction / notifyCacheDeletion 排除预期内的主动重置。',
      },
    ],
    codeSnippet:
      'recordPromptState(snapshot) → checkResponseForCacheBreak(usage) // drop > 5% && > 2,000 tokens → 归因',
  },
  {
    id: 'reactive',
    order: 9,
    label: '09 · Reactive Compact（413 兜底）',
    title: '前置压缩漏网触发 413 时的反应式应急压缩，配合错误扣留无感自愈',
    file: 'src/services/compact/reactiveCompact.ts:14 · src/query.ts:1396-1480',
    summary:
      '当 Autocompact 被关闭、单轮突发超大输出一步跨过阈值、或 Context Collapse 排水释放空间不足导致 API 返回 413 prompt_too_long 时，由本分支完成最后兜底。',
    keyPoints: [
      {
        heading: '错误扣留（Withholding）与两阶段 PTL 恢复',
        body: '流式接收阶段对 413 与媒体超限错误执行扣留，不直接抛给客户端；进入无工具恢复分支后，先尝试第 1 阶段 collapse_drain_retry 提交暂存折叠，若仍不足再进入第 2 阶段 tryReactiveCompact() 触发应急压缩。',
      },
      {
        heading: '复用缓存安全参数与单次防环守卫',
        body: '传入 hasAttempted 标记保证每轮最多尝试一次反应式压缩，并传入 cacheSafeParams（systemPrompt、userContext、systemContext 等）复用安全上下文；压缩成功后构建压缩后消息，以 reactive_compact_retry 经 Continue Site 回到循环顶部重新发起请求。',
      },
    ],
    codeSnippet:
      'await reactiveCompact.tryReactiveCompact({ hasAttempted, messages, cacheSafeParams }) // → reactive_compact_retry',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '5 级渐进压缩流水线 + 4 层 Prompt Cache 防线',
  summary:
    'Claude Code 的上下文工程围绕“在不打碎前缀缓存的前提下控制窗口水位”展开：每轮推理前先按代价由低到高依次经过 5 级压缩，再通过严格的静态/动态前缀切分、会话级参数锁存与两阶段哈希检测把服务端缓存命中率拉满。',
  pillars: [
    {
      index: '01',
      title: '5 级渐进式压缩与 413 反应式兜底',
      detail:
        '在 query() 每轮调模型前按成本由低到高推进：Tool Result 预算裁剪（>50K 落盘）→ History Snip → Microcompact → Context Collapse → Autocompact（预留 13K 缓冲、优先复用 Session Memory Compact、连续失败 3 次熔断）；若仍撞上 413，则走 Reactive Compact 应急压缩。',
    },
    {
      index: '02',
      title: '4 层 Prompt Cache 前缀守护与断裂归因',
      detail:
        '按 tools → system → messages 严格排布前缀，通过 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 分隔静态与动态段，辅以 1h TTL 与 Beta Header 会话级锁存、热缓存下的 cache_edits 服务端编辑，以及 promptCacheBreakDetection 两阶段哈希归因闭环。',
    },
    {
      index: '03',
      title: '压缩后受控现场恢复与跨压缩预算结转',
      detail:
        '全量摘要完成后自动回注最近前 5 个文件（单文件 ≤5K Token）与已激活技能（≤25K Token），按主线程/子代理边界执行 runPostCompactCleanup，并将 Task Budget 跨压缩持续结转至外层金额上限。',
    },
  ],
  sourceFiles: [
    'src/query.ts:567-670',
    'src/services/api/claude.ts:3217',
    'src/services/compact/autoCompact.ts',
    'src/services/compact/microCompact.ts',
    'src/services/api/promptCacheBreakDetection.ts',
  ],
};

export function ClaudeCodeContextView() {
  const [playStep, setPlayStep] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const selectedStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;

  const isVisible = useCallback(
    (order: number) => (playStep === null ? true : playStep >= order),
    [playStep],
  );

  const isCurrent = useCallback(
    (order: number, id: string) => {
      if (selectedId !== null) return selectedId === id;
      if (playStep !== null) return playStep === order;
      return false;
    },
    [selectedId, playStep],
  );

  useEffect(() => {
    if (!isPlaying) return;
    if (playStep !== null && playStep >= STAGES.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setPlayStep((prev) => {
        const next = prev === null ? 1 : Math.min(prev + 1, STAGES.length);
        const stage = STAGES.find((s) => s.order === next);
        if (stage) setSelectedId(stage.id);
        return next;
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playStep]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (playStep === null || playStep >= STAGES.length) {
      setPlayStep(1);
      setSelectedId(STAGES[0].id);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPlayStep(null);
    setSelectedId(null);
  };

  const handleSelectNode = (_order: number, id: string) => {
    setIsPlaying(false);
    setSelectedId(id);
  };

  const handleStepNav = (delta: -1 | 1) => {
    setIsPlaying(false);
    const currentOrder = selectedStage ? selectedStage.order : delta > 0 ? 0 : STAGES.length + 1;
    const nextOrder = Math.max(1, Math.min(STAGES.length, currentOrder + delta));
    const target = STAGES.find((s) => s.order === nextOrder);
    if (target) {
      setSelectedId(target.id);
      if (playStep !== null && playStep < nextOrder) {
        setPlayStep(nextOrder);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-6 lg:h-[720px] lg:grid-cols-12">
        {/* LEFT: Top-to-Bottom Architecture Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
          {/* Header Row */}
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {playStep === null ? '完整架构' : `播放 ${playStep} / ${STAGES.length}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: isPlaying
                    ? 'var(--color-brand-claude-soft)'
                    : 'var(--color-brand-claude)',
                  color: isPlaying ? 'var(--color-brand-claude)' : '#FFFFFF',
                }}
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? '暂停' : '播放'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="恢复初始状态"
                aria-label="恢复初始状态"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <ClaudeCodeContextSvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="缓存编辑 / 归因"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        {/* RIGHT: Architecture Overview OR Selected Node Details */}
        <div className="flex min-w-0 flex-col p-6 lg:col-span-5 lg:h-full lg:min-h-0">
          {selectedStage ? (
            <motion.div
              key={selectedStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3.5 overflow-y-auto pb-1 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--color-brand-claude-soft)',
                      color: 'var(--color-brand-claude)',
                    }}
                  >
                    {selectedStage.label}
                  </span>
                </div>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={selectedStage.title} />
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={selectedStage.summary} />
                  </p>
                </div>

                <div className="space-y-2">
                  <div
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    关键机制
                  </div>
                  <ul className="space-y-2">
                    {selectedStage.keyPoints.map((pt, i) => (
                      <li
                        key={i}
                        className="rounded-xl px-3.5 py-3 text-[12.5px] leading-relaxed"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          <span
                            className="font-mono-num text-[11px] font-bold"
                            style={{ color: 'var(--color-brand-claude)' }}
                          >
                            0{i + 1}
                          </span>
                          <span>
                            <GlossaryText text={pt.heading} />
                          </span>
                        </div>
                        <p
                          className="mt-1.5 text-[12.5px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={pt.body} />
                        </p>
                        {pt.slots && pt.slots.length > 0 && (
                          <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {pt.slots.map((slot) => (
                              <div
                                key={slot.label}
                                className="rounded-lg px-2.5 py-1.5"
                                style={{ backgroundColor: 'var(--color-bg-nested)' }}
                              >
                                <div
                                  className="font-mono-num text-[11px] font-semibold"
                                  style={{ color: 'var(--color-text-primary)' }}
                                >
                                  {slot.label}
                                </div>
                                <div
                                  className="mt-0.5 text-[11px] leading-snug"
                                  style={{ color: 'var(--color-text-secondary)' }}
                                >
                                  {slot.desc}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="min-w-0">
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
                      {selectedStage.file}
                    </span>
                  </div>
                  <pre
                    className="font-mono-num max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <code>{selectedStage.codeSnippet}</code>
                  </pre>
                </div>
              </div>

              {/* Footer Stepper */}
              <div className="mt-4 flex shrink-0 items-center justify-between pt-3">
                <div className="flex items-center gap-1.5">
                  {STAGES.map((s) => {
                    const active = s.id === selectedStage.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectNode(s.order, s.id)}
                        title={s.label}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: active ? '20px' : '6px',
                          backgroundColor: active
                            ? 'var(--color-brand-claude)'
                            : 'var(--color-bg-subtle)',
                        }}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={selectedStage.order <= 1}
                    onClick={() => handleStepNav(-1)}
                    aria-label="上一步"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedStage.order >= STAGES.length}
                    onClick={() => handleStepNav(1)}
                    aria-label="下一步"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
                <span
                  className="font-mono-num inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-brand-claude-soft)',
                    color: 'var(--color-brand-claude)',
                  }}
                >
                  架构总览
                </span>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={ARCHITECTURE_OVERVIEW.headline} />
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={ARCHITECTURE_OVERVIEW.summary} />
                  </p>
                </div>

                <div className="space-y-2">
                  {ARCHITECTURE_OVERVIEW.pillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="rounded-xl px-3.5 py-2.5"
                      style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono-num text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-claude)' }}
                        >
                          {pillar.index}
                        </span>
                        <span
                          className="text-[13px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <GlossaryText text={pillar.title} />
                        </span>
                      </div>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pillar.detail} />
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <div
                    className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    核心源码入口
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ARCHITECTURE_OVERVIEW.sourceFiles.map((file) => (
                      <span
                        key={file}
                        className="font-mono-num rounded-md px-2 py-0.5 text-[11px]"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex shrink-0 items-center justify-between pt-4">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意节点查看源码细节
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectNode(1, STAGES[0].id)}
                  className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>从第 1 步开始</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
