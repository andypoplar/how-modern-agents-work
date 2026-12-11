import type { InterviewBrief } from '@/types/theater';

export const P02_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '两家上下文工程在组织形态上走向两条典型路线：Claude Code 是“集中式请求前总闸”，在每轮调模型前将 5 级渐进压缩一口气收口于 query() 顶部并叠加 4 层 Prompt Cache 防线，换取跨层间的最紧密协同；DeepSeek Harness 是“分布式全生命周期防线”，用 Cordis 把系统前缀锁、入库前落盘、防空转守卫、零费用裁剪与热缓存回放摘要拆到各自生命周期钩子上，统一依托不可变 Session Log 与 Surface 协同，换取平台级可插拔扩展性。',
  tradeoffs: [
    {
      question: '1. 做上下文压缩时，如何保证关键信息不丢失？两家各自是怎么做的？',
      summary:
        '核心原则是把防丢拆成“压前保原文、压中守结构、压后保连续”三段：不能只靠一句“请总结对话”赌模型记忆，必须靠落盘回查、刚性结构或原文保护托底。',
      claudeCode: [
        {
          title: '压前保原文：超大结果落盘 + 读时投影',
          detail:
            '超 50,000 字符的工具输出先存磁盘，对话中只留 2KB 预览与文件路径，模型随时可用 Read 回查；Context Collapse 走读时投影视图，底层原始消息数组不被改写，支持安全回退。',
        },
        {
          title: '压中锁槽位：9 段摘要模板 + 10 段会话笔记',
          detail:
            '5b 全量摘要先写 <analysis> 草稿再按 9 个固定槽位填 <summary>：第 6 槽原字保留所有用户请求与安全禁令，第 7~9 槽锁住待办、当前工作，并要求下一步附带最近原话引用防任务漂移；5a Session Memory Compact 锁死 10 个固定槽位标题与斜体指令，尾部保留 10K~40K 原文并校验不劈开工具配对与 thinking 块。',
        },
        {
          title: '压后主动回注工作现场',
          detail:
            '摘要完成后立即按预算回注最近读过的前 5 个文件（单文件 ≤5K Token）、已激活技能（≤25K）、活跃 Plan 状态，并重新通告延迟工具与 MCP 指令，防止模型忘记手头代码。',
        },
      ],
      deepseekHarness: [
        {
          title: '入口与卸载保留可回查路径',
          detail:
            'spill-policy 入库前二分留头 50% + 尾 50%，全文落盘附 read/grep 路径；image-offload 卸载老图时换成带附件 ID 与只读路径的占位文本（支持 read_image 回查）；tool-result-pruner 留 4,096 头 + 1,024 尾，不删磁盘原文件。',
        },
        {
          title: '第 0 条系统规则永不压缩 + 留最近 16% 原文不劈开工具对',
          detail:
            'compaction-basic 永远跳过第 0 条系统提示词；从对话最末尾往前倒推，把最新约 (窗口 − 输出预留) × 16% 的消息一字不改保留原文防止刚压完就失忆；若切口正好落在一次 tool_call 和 tool/result 之间，toolPairingBalancedBefore/After 会把切口往回挪，确保整组工具调用不被劈成两半导致 API 报 400。',
        },
        {
          title: '多次压缩合并有效前提 + 底层日志一字不改',
          detail:
            '第 2、3 次压缩遇到旧 <compacted-summary> 时，指令明文要求挑出其中依然成立的事实合并进新摘要、淘汰过期结论；且底层 Append-only Session Log 永不改旧行，仅通过 Surface replace 切换模型视图，原始历史永久可回溯。',
        },
      ],
    },
    {
      question: '2. 为什么说上下文压缩很容易“省了窗口、却把账单打爆”？两家分别是怎么护住 KV Cache 的？',
      summary:
        '服务端 KV Cache 按 tools → system → messages 逐字节前缀匹配：只要前缀中任意 1 个字节改动、删减或请求头翻转，该位置之后的整段缓存就会失效并触发全量 Prefill 重算。',
      claudeCode: [
        {
          title: '静态/动态切分 + Section 级缓存警示',
          detail:
            '用 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 切开静态全局前缀与动态尾部，把 CLAUDE.md 和当前日期放到 messages[0] 避免污染 system；每轮重算的段必须走显式带警示前缀的 DANGEROUS_uncachedSystemPromptSection。',
        },
        {
          title: '会话级锁存 + 热缓存 API 定向删除',
          detail:
            '首轮锁存 1h TTL 资格与 4 个影响缓存键的 Beta Header 直至 /clear 或 /compact；活跃热缓存下 Microcompact 不改本地消息，改发 cache_edits 由服务端就地删旧工具结果。',
        },
        {
          title: '两阶段哈希断裂归因闭环',
          detail:
            'promptCacheBreakDetection 发前记各段哈希、回包查 cache_read 骤降（>5% 且 >2,000 Token），自动归因为 TTL 过期、客户端字段变动还是服务端驱逐。',
        },
      ],
      deepseekHarness: [
        {
          title: 'Node 0 系统提示词锁死 + 尾部追加补丁',
          detail:
            '第 0 条 system/message 首轮写入后永不修改；会话中途插件增删只在历史末尾追加带 replacement / retirement 声明的增量系统消息，前面的几万 Token 前缀一字节不动。',
        },
        {
          title: '动态环境踢出系统提示词',
          detail:
            '严禁在系统提示词模板中插值 {{cwd}}，工作目录、时间与工作区指令全部走 ctx.systemPrompt.context() 或 packages/context/ 独立持久消息通道。',
        },
        {
          title: '摘要请求本身原样回放前缀复用热缓存',
          detail:
            'compaction-basic 不另起“你是摘要助手”的独立系统提示词，而是把原会话的 system、tools 和历史前缀原样回放、只在末尾追加一句摘要指令，让摘要调用直接命中热 KV Cache。',
        },
      ],
    },
    {
      question: '3. 面对单条几十万字符的工具输出（如大型测试日志），两家如何避免瞬间撑爆上下文？',
      summary:
        '两家都禁止原始超大工具输出直接撑满对话历史，核心区别在于拦截时机、保留策略以及如何同时护住前缀缓存。',
      claudeCode: [
        {
          title: '50K 字符落盘 + 2KB 头部预览',
          detail:
            '第 1 级 applyToolResultBudget 以 DEFAULT_MAX_RESULT_SIZE_CHARS（50,000 字符）为默认线，超限时落盘至 {sessionId}/tool-results/，消息内仅留 <persisted-output> 路径与 2.0 KB 预览。',
        },
        {
          title: 'ContentReplacementState 保证跨轮字节一致',
          detail:
            '持久化记录每个已替换的 tool_use_id 决策，无论后续轮次还是 --resume 恢复会话，始终输出完全一致的占位文本，不会反复改写旧消息打碎 Prompt Cache。',
        },
      ],
      deepseekHarness: [
        {
          title: 'tools/post-execute 入库前落盘，零缓存损伤',
          detail:
            'spill-policy 在结果写入 Session Log 之前就先拦截落盘至 spillStore，完全不碰既有历史前缀；若含图片则按模型视觉定价计入同一预算并写入可读附件路径。',
        },
        {
          title: '扣净提示开销 + 二分留头 50% / 尾 50%',
          detail:
            '先从 maxInlineTokens 扣除省略符与最坏情况路径提示占用的 Token，再通过 fitText 二分截取头 50% + 尾 50%（避开 UTF-16 代理对），同时保住日志开头启动环境与末尾报错汇总；read 豁免溢写，PTC 路径保留完整原始值。',
        },
      ],
    },
    {
      question: '4. 为什么要做多层渐进压缩，而不是等上下文快满了直接调一次大模型摘要？',
      summary:
        '直接调用大模型做全量摘要有三大高昂代价：额外摘要费用、高延迟、以及重建前缀导致既有缓存清零；两家都坚持“零模型费确定性裁剪优先”，只是编排方式一集中、一分布。',
      claudeCode: [
        {
          title: '集中式 5 级递进总闸（代价由低到高）',
          detail:
            '在 query() 顶部一口气按顺序过关：Tool Result 预算裁剪（零费）→ History Snip（零费）→ Microcompact（冷替换/热 cache_edits，零摘要费）→ Context Collapse（读时投影，在 ~93% 抑制 Autocompact 防竞态）→ Autocompact（优先复用 summary.md 免调模型，连续失败 3 次熔断）。',
        },
        {
          title: '413 Reactive Compact 事后兜底',
          detail:
            '若因估算误差或单轮突发大输出直接撞上 413 prompt_too_long，流式阶段先扣留错误，依次尝试 collapse 排水与 Reactive Compact 应急压缩后重试。',
        },
      ],
      deepseekHarness: [
        {
          title: '分布式生命周期防线，按需逐层介入',
          detail:
            '入库前先由 spill-policy 拦住单条大输出、repeat-tool-reminder / timeout-policy 防止空转膨胀；平时水位不紧张时绝不提前动历史，护住 KV Cache。',
        },
        {
          title: '触达水位先零费用裁剪，仍超标才调摘要',
          detail:
            '达到 floor(min(W×0.8, W-O-65536)) 或 CONTEXT_WINDOW_EXCEEDED 时，先跑零模型费的 tool-result-pruner（>8,192 码点剪为 4,096+1,024）或 image-offload（卸载老图），重测若已回落安全区即直接免调 compaction-basic。',
        },
      ],
    },
    {
      question: '5. 从 1M 窗口大模型中途切换到 64K 小模型时，历史已经超窗连摘要都发不出去怎么办？',
      summary:
        '多模型切窗与极端超长历史都会引发“待压缩内容本身超过模型窗口上限”的死锁，两家基于自身产品定位给出了截然不同的工程解法。',
      claudeCode: [
        {
          title: '摘要超限头部截断重试（最多 3 次）',
          detail:
            '当待摘要历史本身触发 Prompt-Too-Long 时，truncateHeadForPTLRetry() 按 API 轮次分组、从头部丢弃最旧轮次缩小摘要请求体积，最多重试 3 次。',
        },
        {
          title: '连续失败 3 次熔断 + 单会话同模型建议',
          detail:
            '不同模型缓存空间不共享，Claude Code 默认聚焦单会话同模型运行；若连续 3 次自动压缩均失败则触发熔断跳过，避免死循环烧费。',
        },
      ],
      deepseekHarness: [
        {
          title: 'compactionAnsweredRoute 委托旧大模型代写',
          detail:
            'Session 投影持续记录“上一次成功应答的模型路由”。切到 64K 小模型前，compaction-basic 在 agent/pre-step 按新模型容量测压，超标时先交由原本容纳得下历史的 1M 旧模型完成摘要，再无缝切换给小模型。',
        },
        {
          title: '切窗失败回滚保护，队列输入不丢失',
          detail:
            '该压窗检查发生在写入 step/start 之前：若旧模型也无法压到目标窗口以下，直接抛出 MODEL_SWITCH_COMPACTION_FAILED 并保留原模型路由，用户输入安全退回队列不丢失。',
        },
      ],
    },
    {
      question: '6. 不调用额外 API 怎么算准上下文水位？系统提示词补丁追加在末尾又怎么确保生效？',
      summary:
        '频繁调分词/计费接口会拖慢每一轮响应；两家都用“服务端精确 usage 为锚 + 本地增量估算”实现零延迟测压，并在动态规则生效上各有设计。',
      claudeCode: [
        {
          title: 'tokenCountWithEstimation 尾部锚点估算',
          detail:
            '倒序找到最近一条含服务端精确 usage 的 assistant 消息（跳过同 message.id 分裂块）作为锚点，只对之后新增的少量尾部消息做启发式估算（普通文本 ÷4、密集 JSON ÷2），误差 <5% 且零网络开销。',
        },
        {
          title: '静态边界 + <system-reminder> XML 通道',
          detail:
            '动态增量信息（记忆预取、技能列表、工具发现）统一包装为 <system-reminder> 附件追在消息流中，经 smooshSystemReminderSiblings 合并防多余轮次边界，同时默认输出限 8K、截断才升 64K 节省服务端槽位。',
        },
      ],
      deepseekHarness: [
        {
          title: 'ctx.tokenMeter 日志投影统一计价',
          detail:
            '通过回放持久会话日志投影输出确定性 totalTokens、surfaceTokens 与逐节点计价，叠加视觉图片定价，且仅在请求 envelope 完全一致（headerEquals）时复用服务端 usage，让压缩、UI 与遥测共享同一口径。',
        },
        {
          title: '尾部 system 补丁 4 重保障与协议自动降级',
          detail:
            '靠 U 型注意力近因效应 + 原生 role: "system" 指令层级 + 显式 replacement/retirement 声明生效；支持历史中途 system 的适配器标 systemPromptUpdate: "in-history" 留尾保缓存，只认顶部单一 system 的协议则由适配器合并回顶部确保必生效。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '水位计量与上下文注入',
      claudeCode: 'tokenCountWithEstimation 锚定 usage 估算尾部；CLAUDE.md 置 messages[0] + <system-reminder> + 8K→64K 槽位节流',
      deepseekHarness: 'ctx.tokenMeter 日志投影统一计价（headerEquals 复用 usage）；packages/context/ 独立插件组持久入日志',
    },
    {
      dimension: '系统提示词与前缀缓存保护',
      claudeCode: 'SYSTEM_PROMPT_DYNAMIC_BOUNDARY 切分静态/动态段 + 1h TTL 与 Beta Header 会话锁存 + 哈希断裂归因',
      deepseekHarness: 'Node 0 system/message 首轮锁死，会话中途改写/卸载以末尾增量系统消息追加，/compact 时折叠',
    },
    {
      dimension: '超大工具输出治理',
      claudeCode: 'applyToolResultBudget（>50K 落盘 + 2KB 预览 + ContentReplacementState 决定性一致）',
      deepseekHarness: 'spill-policy 在 tools/post-execute 入库前落盘，fitText 二分留头 50% + 尾 50%（read 豁免）',
    },
    {
      dimension: '零模型费减压层',
      claudeCode: 'History Snip + Microcompact（冷时间替换 / 热 cache_edits / 服务端 clear_at_least 140K）',
      deepseekHarness: 'tool-result-pruner（>8,192 码点剪为 4,096 头 + 1,024 尾）+ image-offload（零预算重试）',
    },
    {
      dimension: '全量摘要与缓存复用',
      claudeCode: 'Autocompact（13K 缓冲，优先 Session Memory Compact 复用 summary.md，3 次失败熔断）',
      deepseekHarness: 'compaction-basic（留 16% 原文、compaction/start 持久锁、原样回放前缀复用热 KV Cache）',
    },
    {
      dimension: '压缩后恢复与跨模型切换',
      claudeCode: '回注前 5 个文件（≤5K/个）与技能（≤25K）+ runPostCompactCleanup + 结转 Task Budget',
      deepseekHarness: 'Surface replace 保留前端完整原文；compactionAnsweredRoute 委托旧大模型代写跨窗摘要',
    },
    {
      dimension: '防空转与成本守卫',
      claudeCode: 'QueryEngine 外层 maxBudgetUsd / maxTurns 硬顶 + 413 Reactive Compact 扣留自愈',
      deepseekHarness: 'timeout-policy（协作式 AbortSignal → TOOL_TIMEOUT）+ repeat-tool-reminder（3/5/8 软提醒）',
    },
  ],
};
