import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ClaudeCodeContextSvg } from './ClaudeCodeContextSvg';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

interface StagePoint {
  heading: string;
  summary: string;
  example?: string;
}

interface StageTwoCol {
  title: string;
  left: { badge: string; heading: string; desc: string; highlight?: boolean };
  right: { badge: string; heading: string; desc: string; highlight?: boolean };
}

interface StageStripItem {
  label: string;
  sub: string;
  highlight?: boolean;
}

interface StageStrip {
  title: string;
  items: StageStripItem[];
  note: string;
}

interface StagePathItem {
  badge: string;
  title: string;
  detail: string;
  example?: string;
  highlight?: boolean;
}

interface ContextStage {
  id: string;
  order: number;
  label: string;
  title: string;
  lead: string;
  twoCol?: StageTwoCol;
  strip?: StageStrip;
  paths?: StagePathItem[];
  points: StagePoint[];
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

const STAGES: ContextStage[] = [
  {
    id: 'api-tools',
    order: 1,
    label: '静态区 1/2 · tools[] 工具定义',
    title: '内置工具与 MCP 工具定义排在最前端，随 cache_control ① 一并进入缓存',
    lead: 'Anthropic API 固定按 tools → system → messages 渲染；只要会话内不反复增删工具，这一整块就能持续命中前缀缓存。',
    points: [
      {
        heading: '里面放了哪些工具？',
        summary: '包含 Read、Edit、Bash、Grep、Glob 等内置工具、用户安装的 MCP 工具，以及排在末尾的服务端工具；MCP 工具可标记 defer_loading 延迟展开，减少工具列表变动。',
      },
      {
        heading: '装了 MCP 工具也放这里吗？缓存怎么算？',
        summary: '是的，MCP 工具就在 tools[] 里，同一会话照常复用缓存；区别只在于共享范围——没装 MCP 时所有用户的 tools + 静态系统指令完全一致，可走全局共享（global）；装了个人 MCP 后因人而异，自动降级为组织内共享（org）。',
      },
    ],
    sourceDetails: [
      {
        heading: 'tools[] 渲染顺序与缓存降级规则',
        detail:
          '主查询路径未给单个 tool schema 单独打 cache_control，而是由 system 静态段末尾的 cache_control ① 一并覆盖；splitSysPromptPrefix() 决策：有 MCP 工具 → 降级 scope: "org"；无 MCP 且支持全局缓存 → 静态段走 scope: "global"。',
      },
    ],
    file: 'src/utils/api.ts · src/services/api/claude.ts',
    codeSnippet:
      'tools: [内置工具, MCP工具(可 defer_loading), 服务端工具] // 位于静态区最前，随 cache_control ① 缓存',
  },
  {
    id: 'api-system-static',
    order: 2,
    label: '静态区 2/2 · system 静态段',
    title: '全用户相同的核心指令与安全规则，末尾打上第 1 个 cache_control 断点',
    lead: '通过边界哨兵把 system 切成前后两半：前半段跨会话完全不变，打上 cache_control ① 就能跨会话复用 50K~100K 基础前缀。',
    points: [
      {
        heading: '里面放什么？为什么叫「静态区」？',
        summary: '包含核心身份指令、工具使用规范与安全规则——所有用户、所有会话完全一字不差，不会随项目或对话轮次变化。',
      },
      {
        heading: '为什么需要 cache_control ①（而不只打在消息末尾）？',
        summary: '新开会话、换项目或执行 /clear 后，后面的消息全变了；有了断点 ①，服务端依然能把前面 50K~100K 的 tools[] + 通用系统指令直接命中缓存，不必每次新会话从零重算。',
      },
    ],
    sourceDetails: [
      {
        heading: '边界哨兵与优先级链',
        detail:
          'buildEffectiveSystemPrompt() 按 override → coordinator → agent → custom → default + append 组装；SYSTEM_PROMPT_DYNAMIC_BOUNDARY（__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__）将静态通用段与后续动态段隔开，并在静态段末尾标注 cache_control ①。',
      },
    ],
    file: 'src/constants/prompts.ts · src/utils/systemPrompt.ts · src/utils/api.ts',
    codeSnippet:
      'system[0..2] = [归属头, CLI前缀, 通用核心指令 /* cache_control ① */] // __SYSTEM_PROMPT_DYNAMIC_BOUNDARY__',
  },
  {
    id: 'api-system-dynamic',
    order: 3,
    label: '动态区 1/2 · system 动态段',
    title: '放因人、因会话而异的输出风格与开场 Git 状态，不污染前面的静态区缓存',
    lead: '紧接在静态/动态边界之后：这里的内容每个用户或会话不同，刻意切到边界后面，防止改动波及前面 50K~100K 共享前缀。',
    points: [
      {
        heading: '里面放什么？「初始 Git 状态」是什么？',
        summary: '放用户的输出风格、语言偏好、MCP 说明，以及开场时自动执行 git branch / git status / git log -n 5 采集的当前分支、未提交改动和近 5 次提交记录（因为只在会话开始抓一次、后面不再更新，所以源码里叫 Git 快照）。',
      },
      {
        heading: '为什么要截断 2,000 字并声明「非实时」？',
        summary: '防止大型仓库里几百个未提交文件瞬间撑爆上下文，同时明文告知模型这是开场状态、不会随对话实时更新，避免模型凭空编造当前 Git 状态。',
      },
      {
        heading: '每轮重算的段必须带 DANGEROUS_ 前缀并写明理由',
        summary: '常规系统提示词段每会话只计算一次；只有确需轮次间更新的段（如 MCP 连接变化）才允许调用 DANGEROUS_uncachedSystemPromptSection 并强制注明理由。',
      },
    ],
    sourceDetails: [
      {
        heading: 'getSystemContext 与 Section 级缓存护栏',
        detail:
          'src/context.ts 中 getGitStatus() 经 memoize + Promise.all 并行执行 5 条 git 命令（MAX_STATUS_CHARS = 2,000）；Section 缓存由 systemPromptSection() 与 DANGEROUS_uncachedSystemPromptSection(name, fn, reason) 分治，/clear 或 /compact 时统一清空重算。',
      },
    ],
    file: 'src/context.ts · src/utils/systemPromptSections.ts',
    codeSnippet:
      'system[3] = [输出风格, 语言偏好, MCP说明] + getSystemContext(/* 并行 Git 快照, ≤2000字 */)',
  },
  {
    id: 'api-messages',
    order: 4,
    label: '动态区 2/2 · messages[] 消息列表',
    title: '首条放 CLAUDE.md 与日期，对话与提醒向后追加，末尾打上第 2 个 cache_control',
    lead: '每轮增长的内容全部排在最右侧；末尾打上 cache_control ② 后，下一轮只需计算新增的几条消息，发前再做 7 步清洗防 400。',
    points: [
      {
        heading: 'CLAUDE.md 放 messages[0]，记忆与技能走 <system-reminder> 追加',
        summary: '不同项目的 CLAUDE.md 内容各异，放 messages[0]（按企业 → 全局 → 向上遍历 → 本地加载，支持 @include）不碰顶部 system；记忆预取（与模型流式并行）、技能和延迟工具只在变化时以 <system-reminder> 追在末尾。',
      },
      {
        heading: '为什么还需要 cache_control ②？（不会自动存历史）',
        summary: '与自动前缀缓存不同，Claude 显式缓存只存「开头到标记处」的前缀；不打 ②，服务端压根不会存前 19 轮聊天记录。① 固定钉在静态边界，② 每轮跟着最新一条非思考消息往后挪，把刚聊完的内容存给下一轮复用。',
        example: '例：第 1 轮在 msg1 末尾打 ②；第 20 轮把 ② 挪到 msg20 末尾 → 前 19 轮直接命中第 19 轮的 ② 缓存，只按原价算 msg20。',
      },
      {
        heading: '发前 7 步消息规范化（防 400 底线）',
        summary: '发请求前过滤界面虚拟消息、剥离报错的超限 PDF/图片、合并流式分裂的同 ID 回复、剥离不兼容思考块，并自动补齐崩溃或中断遗留的孤儿 tool_use/tool_result。',
      },
    ],
    sourceDetails: [
      {
        heading: '并行记忆预取与 normalizeMessagesForAPI()',
        detail:
          'getUserContext() 前置 CLAUDE.md + 日期；startRelevantMemoryPrefetch() 用 using 与流式调用并行搜索记忆（settledAt 单次消费、每会话限 60KB）；normalizeMessagesForAPI()（src/utils/messages.ts）执行附件重排、过滤 isVirtual、剥离报错媒体与内部块、处理 thinking/signature、合并分裂响应、修复孤儿配对；addCacheBreakpoints() 跳过 thinking 块打上 cache_control ②。',
      },
    ],
    file: 'src/context.ts · src/utils/claudemd.ts · src/utils/attachments.ts · src/utils/messages.ts',
    codeSnippet:
      'messages = [CLAUDE.md+日期, 对话与工具, <system-reminder>附件] → normalizeMessagesForAPI() → cache_control ②',
  },
  {
    id: 'l1-budget',
    order: 5,
    label: 'L1 · 超大工具输出存盘',
    title: '单条工具输出超 5 万字符直接存磁盘，上下文只留路径和 2KB 预览',
    lead: '第 1 级完全在本地执行、零费用，防止单次读万行文件或超长终端日志一步撑爆窗口。',
    points: [
      {
        heading: '存磁盘而非直接截断，需要时可随时回查',
        summary: '超过 50,000 字符的完整输出写入本地文件，对话里只保留路径引用与前 2KB 预览；模型若要看中间某段，随时用 Read 指定行号读取。',
        example: '例：Bash 输出 2.3 MB 构建日志 → 自动存盘并替换为「文件路径 + 前 2KB 预览」，正文不占窗口。',
      },
      {
        heading: '跨轮次保持占位文本一字不改，护住前缀缓存',
        summary: '系统持久化记录每条已替换工具的决策；后续轮次或恢复会话时始终生成字节完全一致的占位文本，不会反复改写旧历史导致缓存失效。',
      },
    ],
    sourceDetails: [
      {
        heading: '默认阈值与 ContentReplacementState',
        detail:
          'applyToolResultBudget() 默认 DEFAULT_MAX_RESULT_SIZE_CHARS = 50,000（支持 GrowthBook tengu_satin_quoll 按工具覆盖），原文存至 {projectDir}/{sessionId}/tool-results/{tool_use_id}.{txt|json}，预览 PREVIEW_SIZE_BYTES = 2,000 字节；ContentReplacementState 保障 --resume 字节一致。',
      },
    ],
    file: 'src/utils/toolResultStorage.ts · src/query.ts',
    codeSnippet:
      'messagesForQuery = await applyToolResultBudget(messagesForQuery, contentReplacementState)',
  },
  {
    id: 'l2-snip',
    order: 6,
    label: 'L2 · 历史消息剪裁（History Snip）',
    title: '不靠 Token 阈值硬切，而是按「模型自主选 ID」或「用户 /force-snip」打下的标记精准剥离',
    lead: 'L2 本身不替你决定删哪条消息，而是作为执行器读取历史里最新一条剪裁边界，把标记过的旧消息从发往模型的序列中移除。',
    strip: {
      title: '剪裁依据与执行规则（谁决定删什么？）',
      items: [
        { label: '规则 1 · 模型自主挑 ID', sub: '对话达 30 条时提醒模型调 Snip({ message_ids, reason }) 挑出无用旧探索' },
        { label: '规则 2 · 用户一刀切', sub: '敲 /force-snip 收集当前全部消息 UUID，末尾写入 snip_boundary 标记', highlight: true },
        { label: '规则 3 · 发前精准剥离', sub: '倒序找最后一条边界：有 UUID 清单就按清单剔除，无清单则只留边界之后', highlight: true },
      ],
      note: '终端界面始终保留完整历史供翻阅，剪裁只作用于发给模型的视图（同时裁剪 SDK 内存防膨胀）。',
    },
    points: [
      {
        heading: '为什么要把释放的 Token 传给后续层级？',
        summary: '上一条模型回复自带的 usage 仍是剪裁前的旧值；L2 按每 4 字符约 1 Token 估算省下的空间并传入 L5 与硬上限检查，防止空间明明够用却被旧数字误判而白跑全量摘要。',
      },
    ],
    sourceDetails: [
      {
        heading: 'HISTORY_SNIP 门控与 snipCompactIfNeeded() 逻辑',
        detail:
          'SNIP_NUDGE_THRESHOLD = 30（刻意按消息条数而非昂贵 Token 数触发提醒）；SnipTool 声明仅剪裁确定不再需要原文的早期探索且不可反悔；/force-snip 将全部已有消息 UUID 记入 snipMetadata.removedUuids；snipCompactIfNeeded() 过滤 removedSet 并返回 tokensFreed（每 4 字符 ≈ 1 Token）修正 L5 公式（tokenCount - snipTokensFreed >= threshold）。',
      },
    ],
    file: 'packages/builtin-tools/src/tools/SnipTool/SnipTool.ts · src/commands/force-snip.ts · snipCompact.ts',
    codeSnippet:
      'Snip(message_ids) 或 /force-snip 写 snip_boundary → snipCompactIfNeeded() 过滤 UUID 并返回 tokensFreed',
  },
  {
    id: 'l3-microcompact',
    order: 7,
    label: 'L3 · 旧工具清理（Microcompact）',
    title: '覆盖 8 类旧工具结果的三条清理路径，按缓存冷热与端侧分工执行',
    lead: '仅对主线程的 8 类工具（读/写/改文件、Bash、Grep、Glob、网页检索）清理早期旧结果；其中路径 A 与路径 B 互斥（冷缓存优先短路）。',
    paths: [
      {
        badge: '路径 A · 缓存已冷（时间触发，优先）',
        title: '超过 60 分钟缓存必过期，本地直接清成占位文本',
        detail:
          '触发条件：距上一条主循环模型回复超过 60 分钟（覆盖 5 分钟与 1 小时全档位 TTL）。做法：直接改本地消息，把早期旧工具结果替换为 "[Old tool result content cleared]"，仅留最近 5 条（最少 1 条）。缓存影响：前缀本来就要从头重传，趁重传前压小体积还能省缓存写入费；此路径命中即跳过路径 B。',
      },
      {
        badge: '路径 B · 缓存仍热（条数触发，本地零改写）',
        title: '活跃对话超 10 条旧工具，发 cache_edits 服务端就地删并持续重发',
        detail:
          '触发条件：缓存仍热且主线程累计可压缩工具结果超过 10 条（Claude 4.x 支持）。做法：保留最近 5 条，本地消息一字不改（防 100K+ 前缀作废），在旧工具块上挂 cache_reference 并在最后一条用户消息里塞入 cache_edits 指令，由服务端在缓存内就地删掉旧结果。',
        example:
          '必须持续重发：第 12 轮发出「删 #1~#5」后，系统用 pinCacheEdits 把指令钉在消息[12]；第 13、14、15 轮每次请求都自动原位重插并去重，直到 /clear 或 /compact——否则第 12 条消息字节与缓存对不上，整段缓存立刻断裂。',
        highlight: true,
      },
      {
        badge: '路径 C · 服务端原生策略（API 端 context_management.edits）',
        title: '由 API 在建缓存时顺手清理工具与思考块，但设 140K 回本下限',
        detail:
          '两条独立策略：① 清旧工具（clear_tool_uses_20250919）：输入超 180K 触发，强制 clear_at_least = 140K（目标压到 40K）——因为清工具会打碎受影响前缀并产生缓存写入费，只清几千 Token 得不偿失；② 清思考块（clear_thinking_20251015）：默认 keep: "all" 全留保缓存，仅当闲置超 1 小时 TTL 必过期后，才锁存切为仅留最近 1 轮。',
      },
    ],
    points: [],
    sourceDetails: [
      {
        heading: 'pinCacheEdits 持续重发与防子代理污染',
        detail:
          'cachedMicrocompact 仅在主线程（isMainThreadSource）启用，防子代理注册工具污染全局状态；触发线 TRIGGER_THRESHOLD = 10、保留 KEEP_RECENT = 5；addCacheBreakpoints() 先循环 pinnedEdits 按原 userMessageIndex 重插并经 seenDeleteRefs 去重，再插入新 edits 并调用 pinCacheEdits(i, block) 持久化；同时调 notifyCacheDeletion 避免断裂检测误报；路径 C 实现在 apiMicrocompact.ts。',
      },
    ],
    file: 'src/services/compact/microCompact.ts · cachedMicrocompact.ts · apiMicrocompact.ts · claude.ts',
    codeSnippet:
      '路径A(冷>60m 本地留5条) | 路径B(热>10条 pinCacheEdits 持续重发) | 路径C(API clear_at_least 140K)',
  },
  {
    id: 'l4-collapse',
    order: 8,
    label: 'L4 · 局部折叠（Context Collapse）',
    title: '后台按消息区间预先生成 <collapsed> 短摘要暂存，90% 渐进提交、遇 PTL 一次性全量提交',
    lead: '区别于 L5 的 9 槽全量重写：局部折叠像代码编辑器折起某段代码一样，只把早期某段连续消息压成短摘要占位，底层原始消息一字不改且可回查。',
    points: [
      {
        heading: '怎么折叠的？（不是 9 槽全量重写，而是按区间生成 <collapsed> 占位）',
        summary: '随上下文增长，后台会周期性派 ctx-agent 子代理挑选早期某段连续消息（起止 UUID），压缩成一条 <collapsed id="...">短摘要</collapsed> 并打上风险分（risk），先放进「暂存队列（staged）」备用（此时还不生效）。提交后，每次发请求前把已提交的区间在发送视图里替换成该短摘要，底层原始对话数组一字不改，后续折叠甚至可引用前面折叠的摘要。',
        example: '例：把第 4~11 条排查日志（起止 UUID）折叠成 1 条 <collapsed id="...">已定位登录超时由连接池耗尽引起</collapsed>，保留具体结论、腾出几千 Token，原文仍留在会话记录中可按 ID 回查。',
      },
    ],
    strip: {
      title: '什么时机生效？（平时渐进提交 vs 遇 PTL 一次性全量提交）',
      items: [
        { label: '平时 ~90% 用量', sub: '从暂存队列里按需一点一点提交部分折叠段，够用即停（保细节 + 少动前缀）', highlight: true },
        { label: '平时 ~93%（L5 线）', sub: '主动抑制 L5 自动全量摘要，防止提前把局部折叠正要保住的细粒度上下文一锅端' },
        { label: '平时 ~95% 用量', sub: '暂存不够时阻塞当前流程，现场派 ctx-agent 补做新的折叠段' },
        { label: '触发 PTL（请求超长）', sub: '先扣留报错，一次性把暂存队列里所有剩余折叠段全量提交并重试（每轮仅试 1 次；图片/PDF 超限跳过本步，仍超长再降级 L5 应急压缩）', highlight: true },
      ],
      note: '为什么平时不一次性全提交？过早全量折叠既会提前丢掉马上可能引用的细节，也会频繁改写前缀打碎 KV Cache；只有真报 PTL（Prompt-Too-Long，请求超长）时才全力释放全部暂存段救急。',
    },
    sourceDetails: [
      {
        heading: 'marble-origami 提交日志、暂存队列与恢复源码依据',
        detail:
          'src/types/logs.ts 定义了两类持久化记录：① ContextCollapseCommitEntry（marble-origami-commit，追加日志，记录 collapseId、firstArchivedUuid..lastArchivedUuid 与 <collapsed id="...">summary</collapsed>，不重复存原文，resume 时 projectView() 按日志重建折叠视图）；② ContextCollapseSnapshotEntry（marble-origami-snapshot，最新覆盖，记录 staged 队列含 startUuid/endUuid/summary/risk 及 armed/lastSpawnTokens）。query.ts 在 PTL（HTTP 413）分支调用 contextCollapse.recoverFromOverflow() 全量提交暂存段。',
      },
    ],
    file: 'src/types/logs.ts · src/services/contextCollapse/index.ts · src/services/compact/autoCompact.ts · src/query.ts',
    codeSnippet:
      '后台 ctx-agent 暂存区间(start..end, summary, risk) → 90% 渐进 / 95% 阻塞 / 遇 PTL 全量提交 staged',
  },
  {
    id: 'l5-autocompact',
    order: 9,
    label: 'L5 · 自动全量压缩与恢复',
    title: '优先复用会话笔记免调模型，否则 9 段摘要；压完回注 5 文件，遇 PTL 应急兜底',
    lead: '第 5 级是最后防线：先走免费复用的 5a 通道，没有现成笔记再派子代理写 9 段摘要，压完立刻恢复工作现场。',
    twoCol: {
      title: 'L5 双通道全量压缩（由低到高）',
      left: {
        badge: '5a · 复用会话笔记（免调模型）',
        heading: '套用本会话 summary.md',
        desc: '用后台维护的 10 段工作笔记替换早期对话，尾部留 10K~40K 原文且保证不劈散工具对与思考块。',
        highlight: true,
      },
      right: {
        badge: '5b · 子代理生成摘要（兜底）',
        heading: '先写草稿，再填 9 段模板',
        desc: '禁止调工具，先输出思考草稿再填 9 个固定槽位（随后剥离草稿只留正式摘要），原字保留用户要求与安全禁令。',
      },
    },
    points: [
      {
        heading: '压完立刻按预算回注最近 5 文件与已激活技能',
        summary: '自动取回最近读过的 5 个文件（单文件 ≤5K）、已激活技能（≤25K）和活跃 Plan 状态，重新通告延迟工具与 MCP 清单，并隔离主线程与子代理清理范围。',
      },
      {
        heading: '连续失败 3 次熔断 + 漏网触发 PTL 走应急自愈',
        summary: '触发线为「有效窗口 − 13K」；若摘要本身超限则按轮次裁头最多重试 3 次，连续失败 3 次熔断防空耗；真遇请求超长（PTL）先扣留报错并走 Reactive Compact（每轮最多 1 次）。',
      },
    ],
    sourceDetails: [
      {
        heading: '模板细节、恢复常量与 PTL 兜底',
        detail:
          '5a 路径为 {sessionId}/session-memory/summary.md（区别于跨会话 MEMORY.md）；5b 经 NO_TOOLS_PREAMBLE + <analysis> 剥离保留 9 槽 <summary>；压后 POST_COMPACT_MAX_FILES_TO_RESTORE = 5（≤5K/个）、POST_COMPACT_SKILLS_TOKEN_BUDGET = 25,000、runPostCompactCleanup(querySource)；MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3；PTL（HTTP 413）走 tryReactiveCompact({ hasAttempted, cacheSafeParams })。',
      },
    ],
    file: 'src/services/compact/autoCompact.ts · sessionMemoryCompact.ts · compact.ts · reactiveCompact.ts',
    codeSnippet:
      '5a summary.md → 5b 9段摘要(3次熔断) → 回注5文件+技能 | 遇 PTL 扣留 → tryReactiveCompact',
  },
  {
    id: 'cache-guard',
    order: 10,
    label: '保护 · 四层前缀缓存保护与归因',
    title: '代码级防误改 + 会话级「只开不关」锁定 + 防污染排布 + 哈希断裂归因',
    lead: '前缀缓存不只看文本内容，还把缓存时长和 HTTP 请求头算进缓存键；任意一处中途变动都会让 50K~100K 前缀瞬间作废。',
    strip: {
      title: '由代码到运行时的 4 层前缀缓存防线',
      items: [
        { label: '第 1 层 · 切分 + 代码级 DANGEROUS_ 护栏', sub: '切开静态/动态段；每轮重算的提示词必须调用 DANGEROUS_ 接口并写理由', highlight: true },
        { label: '第 2 层 · 会话级「只开不关」锁定', sub: 'TTL 与 4 个 Beta 请求头一经启用就锁死到清空/压缩，中途开关关闭也不撤', highlight: true },
        { label: '第 3 层 · 排布隔离与防污染', sub: '动态内容追末尾、热删指令持续重发；后台辅助查询断点打在倒数第二条' },
        { label: '第 4 层 · 两阶段哈希断裂归因', sub: '发前记各段哈希、回包查命中骤降 >5% 且 >2K 自动定位 3 类根因', highlight: true },
      ],
      note: '第 2 层的「只开不关」锁定（源码称 sticky-on latch），正是靠第 4 层检测在线上抓出「灰度开关中途关闭导致请求头消失、打碎 70K 缓存」后补上的。',
    },
    points: [
      {
        heading: '什么是「只开不关」锁定？为什么不直接按最新开关发？',
        summary: '因为 1 小时 TTL 和 AFK / fast-mode / cache-editing / thinking-clear 4 个 Beta 请求头都参与计算服务端缓存键。如果第 1~9 轮带着 fast-mode 头、第 10 轮灰度开关关闭突然少发这个头，前面 50K~70K 缓存立刻作废。宁可牺牲中途关闭功能的灵活性，也要锁到 /clear 或 /compact 才重评。',
      },
      {
        heading: '发前记全量哈希、回包自动归因 3 类根因',
        summary: '一旦命中骤降，自动排查：① TTL 过期（离开太久）；② 客户端变动（比对哈希能精确到具体哪个工具 schema 或请求头变了）；③ 服务端驱逐（客户端一字未动）。',
      },
    ],
    sourceDetails: [
      {
        heading: '代码级护栏、锁定重置与防污染断点细节',
        detail:
          '第 1 层：systemPromptSection() 缓存至 /clear 或 /compact，易变段强制调用 DANGEROUS_uncachedSystemPromptSection(name, fn, reason) 在代码审查期标红；第 2 层：setPromptCache1hEligible() 与 clearBetaHeaderLatches() 统一在 /clear 或 /compact 重置；第 3 层：addCacheBreakpoints() 跳过 thinking 块，后台辅助查询（skipCacheWrite）把断点移到倒数第二条（messages.length - 2）防止尾巴污染主缓存链；第 4 层：promptCacheBreakDetection（recordPromptState + checkResponseForCacheBreak + notifyCompaction/notifyCacheDeletion）。',
      },
    ],
    file: 'src/constants/systemPromptSections.ts · src/services/api/claude.ts · promptCacheBreakDetection.ts',
    codeSnippet:
      'DANGEROUS_uncachedSection(reason) + 只开不关锁定(TTL/4 Headers) + recordPromptState() 哈希归因',
  },
  {
    id: 'budget-meter',
    order: 11,
    label: '预算 · 用量估算、输出节流与总预算',
    title: '零延迟锚点算准用量，默认只预留 8K 输出槽位，并跨压缩持续扣减总预算',
    lead: '除了压缩和缓存，成本控制还要管住三件事：别为算 Token 额外调接口、别过度预留输出槽位、别在压缩后忘掉前面花过的预算。',
    points: [
      {
        heading: '不调 API 算准用量（误差 <5%，零网络延迟）',
        summary: '倒序找到最近一条带服务端精确 usage 的回复作锚点，只对之后新增的几条消息按字符粗估（普通文本 ÷4、密集 JSON ÷2），直接驱动 5 级压缩决策。',
      },
      {
        heading: '输出槽位按需扩容：默认限 8K，真被截断才升 64K',
        summary: '实测 99% 回复不超过 5K Token；若每次都声明 32K/64K 上限，会白白多占服务端 8~16 倍推理槽位。默认卡在 8K，仅真遇 max_tokens 截断时自动升至 64K 重试。',
      },
      {
        heading: '跨压缩结转任务预算 + 外层金额与轮次硬上限',
        summary: '每次压缩前捕获已消耗 Token 从剩余任务预算中扣除（防压缩后服务端看不到历史消耗），并与外层 QueryEngine 的费用上限（maxBudgetUsd）和最大轮次（maxTurns）形成闭环。',
      },
    ],
    sourceDetails: [
      {
        heading: '锚点估算、8K→64K 节流与跨压缩结转',
        detail:
          'tokenCountWithEstimation()（src/utils/tokens.ts）跳过同 message.id 分裂块锚定服务端 usage；CAPPED_DEFAULT_MAX_TOKENS = 8,000（基于 p99 实测输出 4,911 Token），截断升级 ESCALATED_MAX_TOKENS = 64,000；每次压缩执行 taskBudgetRemaining -= finalContextTokensFromLastResponse(messages)，外层由 QueryEngine 核查 maxBudgetUsd / maxTurns。',
      },
    ],
    file: 'src/utils/tokens.ts · src/utils/context.ts · src/query.ts · src/QueryEngine.ts',
    codeSnippet:
      'usage 锚点 + 尾部估算 → max_output: 8K(默认) → 64K(截断重试) | compact 时结转 taskBudgetRemaining',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '请求组成（tools → system → messages）× 5 级压缩 × 缓存与预算',
  summary:
    'Claude Code 的上下文工程不只是“满了再压缩”：先按 API 渲染顺序组织 tools、system、messages 并打上两处 cache_control，历史膨胀时按价格由低到高做 5 级压缩，最后靠 4 层缓存保护与预算闭环兜住成本。',
  pillars: [
    {
      index: '01',
      title: '按 tools → system → messages 排布，用两处 cache_control 串起缓存链',
      detail:
        'tools[] 排最前、system 切开通用指令与个人配置并打 cache_control ①；CLAUDE.md 放 messages[0] 不破顶部缓存，记忆与技能走 <system-reminder> 追加并在末尾打 cache_control ②。',
    },
    {
      index: '02',
      title: '消息膨胀时竖向逐级走完 L1 ~ L5 渐进压缩',
      detail:
        '依次经过 L1 超 50K 存盘、L2 Snip 剪裁、L3 冷热旧工具清理、L4 不改原文折叠，直到 L5 优先复用笔记或 9 段摘要；压完立刻回注 5 文件与技能，遇请求超长（PTL）内部应急兜底。',
    },
    {
      index: '03',
      title: '4 层前缀缓存保护 + 零延迟用量与费用预算闭环',
      detail:
        '首轮锁死 1 小时缓存资格与 4 个请求头并靠哈希自动归因断裂；用服务端 usage 锚点零延迟估算用量，默认限 8K 输出槽位按需升 64K，并跨压缩持续扣减总预算。',
    },
  ],
  sourceDetails: [
    {
      heading: '三大模块对应的源码分布',
      detail:
        '上下文组成与规范化：src/context.ts、src/utils/systemPrompt.ts、src/utils/claudemd.ts、src/utils/attachments.ts、src/utils/messages.ts；5 级压缩与恢复：src/query.ts、src/utils/toolResultStorage.ts、src/services/compact/*、src/services/contextCollapse/*；缓存保护与预算：src/utils/api.ts、src/services/api/claude.ts、promptCacheBreakDetection.ts、src/utils/tokens.ts。',
    },
  ],
  sourceFiles:
    'src/context.ts · src/utils/messages.ts · src/query.ts · src/services/compact/* · promptCacheBreakDetection.ts',
  codeSnippet:
    'tools[] → system(cache_control ①) → messages[](cache_control ②) | L1~L5 压缩 | 4 层缓存保护 & 用量预算',
};

const ALWAYS_VISIBLE = () => true;

export function ClaudeCodeContextView() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;

  const isCurrent = (_order: number, id: string) => selectedId === id;

  const handleReset = () => {
    setSelectedId(null);
  };

  const handleSelectNode = (_order: number, id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleStepNav = (delta: -1 | 1) => {
    const currentOrder = selectedStage ? selectedStage.order : delta > 0 ? 0 : STAGES.length + 1;
    const nextOrder = Math.max(1, Math.min(STAGES.length, currentOrder + delta));
    const target = STAGES.find((s) => s.order === nextOrder);
    if (target) {
      setSelectedId(target.id);
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-6 lg:h-[720px] lg:grid-cols-12">
        {/* LEFT: Clean 3-Band Context & Compaction Anatomy Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-6 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <ClaudeCodeContextSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
          </div>
        </div>

        {/* RIGHT: Architecture Overview OR Selected Card Details */}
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
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    返回总览
                  </button>
                </div>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={selectedStage.title} />
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={selectedStage.lead} />
                  </p>
                </div>

                {selectedStage.twoCol && (
                  <div
                    className="rounded-xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div
                      className="mb-2 text-[11px] font-semibold"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {selectedStage.twoCol.title}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {[selectedStage.twoCol.left, selectedStage.twoCol.right].map((col) => (
                        <div
                          key={col.badge}
                          className="rounded-lg p-2.5"
                          style={{
                            backgroundColor: col.highlight
                              ? 'var(--color-brand-claude-soft)'
                              : 'var(--color-bg-nested)',
                          }}
                        >
                          <div
                            className="text-[11px] font-semibold"
                            style={{
                              color: col.highlight
                                ? 'var(--color-brand-claude)'
                                : 'var(--color-text-secondary)',
                            }}
                          >
                            {col.badge}
                          </div>
                          <div
                            className="mt-1 text-[12.5px] font-semibold"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            {col.heading}
                          </div>
                          <p
                            className="mt-1 text-[11.5px] leading-relaxed"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            <GlossaryText text={col.desc} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedStage.strip && (
                  <div
                    className="rounded-xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div
                      className="mb-2 text-[11px] font-semibold"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {selectedStage.strip.title}
                    </div>
                    <div className="space-y-1.5">
                      {selectedStage.strip.items.map((item) => (
                        <div
                          key={item.label}
                          className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 rounded-lg px-2.5 py-1.5"
                          style={{
                            backgroundColor: item.highlight
                              ? 'var(--color-brand-claude-soft)'
                              : 'var(--color-bg-nested)',
                          }}
                        >
                          <span
                            className="text-[12px] font-semibold"
                            style={{
                              color: item.highlight
                                ? 'var(--color-brand-claude)'
                                : 'var(--color-text-primary)',
                            }}
                          >
                            {item.label}
                          </span>
                          <span
                            className="text-[11px]"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {item.sub}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p
                      className="mt-2 text-[11.5px] leading-relaxed"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <GlossaryText text={selectedStage.strip.note} />
                    </p>
                  </div>
                )}

                {selectedStage.paths && selectedStage.paths.length > 0 && (
                  <div className="space-y-2">
                    {selectedStage.paths.map((path) => (
                      <div
                        key={path.badge}
                        className="rounded-xl px-3.5 py-3"
                        style={{
                          backgroundColor: path.highlight
                            ? 'var(--color-brand-claude-soft)'
                            : 'var(--color-bg-subtle)',
                        }}
                      >
                        <div
                          className="text-[11px] font-semibold"
                          style={{
                            color: path.highlight
                              ? 'var(--color-brand-claude)'
                              : 'var(--color-text-muted)',
                          }}
                        >
                          {path.badge}
                        </div>
                        <div
                          className="mt-1 text-[13px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <GlossaryText text={path.title} />
                        </div>
                        <p
                          className="mt-1 text-[12px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={path.detail} />
                        </p>
                        {path.example && (
                          <p
                            className="mt-2 rounded-lg px-2.5 py-1.5 text-[11.5px] leading-relaxed"
                            style={{
                              backgroundColor: 'var(--color-bg-surface)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <GlossaryText text={path.example} />
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {selectedStage.points.length > 0 && (
                  <ul className="space-y-2">
                    {selectedStage.points.map((pt, i) => (
                      <li
                        key={pt.heading}
                        className="rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          {selectedStage.points.length > 1 && (
                            <span
                              className="font-mono-num text-[11px] font-bold"
                              style={{ color: 'var(--color-brand-claude)' }}
                            >
                              0{i + 1}
                            </span>
                          )}
                          <span>
                            <GlossaryText text={pt.heading} />
                          </span>
                        </div>
                        <p
                          className="mt-1 text-[12.5px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={pt.summary} />
                        </p>
                        {pt.example && (
                          <p
                            className="mt-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] leading-relaxed"
                            style={{
                              backgroundColor: 'var(--color-bg-nested)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <GlossaryText text={pt.example} />
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                <SourceDetailsFold
                  accentColor="var(--color-brand-claude)"
                  items={selectedStage.sourceDetails}
                  file={selectedStage.file}
                  codeSnippet={selectedStage.codeSnippet}
                />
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
                    className="mt-1.5 text-sm leading-relaxed"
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

                <SourceDetailsFold
                  accentColor="var(--color-brand-claude)"
                  items={ARCHITECTURE_OVERVIEW.sourceDetails}
                  file={ARCHITECTURE_OVERVIEW.sourceFiles}
                  codeSnippet={ARCHITECTURE_OVERVIEW.codeSnippet}
                />
              </div>

              <div className="mt-5 flex shrink-0 items-center justify-between pt-4">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意模块查看原理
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
                  <span>从第 1 块开始</span>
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
