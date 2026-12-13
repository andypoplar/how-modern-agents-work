import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DeepSeekContextSvg } from './DeepSeekContextSvg';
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

interface ContextStage {
  id: string;
  order: number;
  label: string;
  title: string;
  lead: string;
  twoCol?: StageTwoCol;
  strip?: StageStrip;
  points: StagePoint[];
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

const STAGES: ContextStage[] = [
  {
    id: 'dsh-tools',
    order: 1,
    label: '首轮锁死 1/2 · tools[] 工具定义',
    title: '按显式顺序固定工具列表，并与当前步执行快照保持严格一致',
    lead: 'DeepSeek 服务端自动按字节前缀复用 KV Cache，因此工具列表的顺序和声明必须保持稳定，同时严防热重载造成「给模型看的工具」和「稍后执行的工具」不一致。',
    points: [
      {
        heading: '显式 toolOrder 固定顺序，防插件加载顺序飘移打碎缓存',
        summary: '通过配置项 toolOrder（带唯一 <unlisted-tools> 占位）固定面向模型的工具顺序，不会因为插件启动先后变动而把前面的工具定义前缀打乱。',
      },
      {
        heading: '原生工具池与 PTC 沙箱模式一键切换，同一步内快照锁定',
        summary: '原生模式把可见工具逐个声明给模型；PTC 模式下只声明 run_code 入口把大量工具定义移进沙箱绑定；每一步开始时按 ToolStep 冻结本步工具快照，重试也复用同一份声明。',
      },
    ],
    sourceDetails: [
      {
        heading: 'ToolRuntime 自动注册与 toolOrder 校验',
        detail:
          'packages/core/system-prompt 中 toolOrder 加载时强制校验恰好含一个 "<unlisted-tools>" 且无重复项；每步 assemble(context) 按 context.toolStep 渲染该步绑定的工具 schema，工具的使用说明（guidance）与工具注册绑定，工具被限制隐藏时自动消失。',
      },
    ],
    file: 'packages/core/system-prompt/README.zh.md · packages/core/tools/',
    codeSnippet:
      'toolOrder: ["read", "edit", "<unlisted-tools>"] // 按本步 ToolStep 快照固定工具声明',
  },
  {
    id: 'system-prefix',
    order: 2,
    label: '首轮锁死 2/2 · 第 0 条 system',
    title: '开场把所有插件的系统提示词段按序写进第 0 条，会话期间锁死绝不回改',
    lead: '自动前缀缓存从第 0 个字节开始逐字比对：只要最顶部的系统提示词改了一个标点，后面几万 Token 的对话缓存就会瞬间报废。',
    points: [
      {
        heading: '按插件分段注册、按 order 排序，首轮合并写入第 0 条',
        summary: '每个插件用 ctx.systemPrompt.section() 注册各自的一小段提示词；第 1 轮全部排好写进会话第 0 条 system/message，从此受保护不轻易回改。',
      },
      {
        heading: '明令禁止在系统提示词模板里写 {{cwd}} 等易变变量',
        summary: '工作目录、当前时间这类会中途变化的信息严禁塞进第 0 条模板（写了会在加载或组装前直接报错失败），彻底杜绝「切个目录就打穿开头前缀缓存」。',
      },
    ],
    sourceDetails: [
      {
        heading: '第 0 条保护与禁止 {{cwd}} 约束',
        detail:
          'packages/core/system-prompt/src/admission.ts：开场将各活跃段按 order 与 name 排序写入 Surface 节点 0；README 明确规定循环不注册内置 {{cwd}} 变量，工作目录由 working-directory 服务走独立上下文通道注入。',
      },
    ],
    file: 'packages/core/system-prompt/src/admission.ts · README.zh.md',
    codeSnippet:
      'ctx.systemPrompt.section({ name, order, text, replacement, retirement }) // 首轮写入 Node 0 锁死',
  },
  {
    id: 'context-plugins',
    order: 3,
    label: '末尾追加 1/2 · 对话与独立上下文',
    title: '工作区文档、时间与 @file 引用抽成独立插件组，以持久消息写入日志不碰第 0 条',
    lead: '非工具类的模型可见上下文不再硬塞进系统提示词，而是拆为可按需启停的独立插件，像普通对话一样向后追加。',
    points: [
      {
        heading: '默认自动加载 AGENTS.md / CLAUDE.md，文件改动后自动刷新',
        summary: 'agent-instructions 插件负责读取工作区指令并监听编辑变化；time-context、file-reference（@file）、session-reference 与 tmux-context 按需挂载。',
      },
      {
        heading: '作为持久用户消息入日志：可回放、可压缩、不污染顶部前缀',
        summary: '因为以持久消息追加在对话流中（没变化就不重复发），不仅能被后续压缩正常浓缩，还能 100% 离线确定性回放，同时保证第 0 条系统前缀一字节不动。',
      },
    ],
    sourceDetails: [
      {
        heading: 'packages/context/ 持久上下文插件组',
        detail:
          '包含 agent-instructions、time-context、file-reference、file-reference-local、session-reference、tmux-context 等独立 Cordis 插件；高频动态环境走 ctx.systemPrompt.context() 变为 <system-reminder> 追加在末尾。',
      },
    ],
    file: 'packages/context/ · packages/core/system-prompt/',
    codeSnippet:
      'packages/context/{agent-instructions, time-context, file-reference, tmux-context} → 持久消息入日志',
  },
  {
    id: 'system-patch',
    order: 4,
    label: '末尾追加 2/2 · 末尾 system 补丁',
    title: '第 10 轮插件热重载或卸载时，绝不回改第 0 条，只在末尾追加原生 system 补丁',
    lead: '这是 DeepSeek Harness 独有的缓存保卫解法：平时变更追在末尾保住前 9 轮缓存，直到发生 /compact 压缩时顺手合并重整回干净的第 0 条。',
    strip: {
      title: '系统提示词如何兼顾「插件随时热插拔」与「前缀缓存不断」',
      items: [
        { label: '第 1 轮开场', sub: '所有活跃段写死进第 0 条 system/message', highlight: true },
        { label: '第 10 轮插件变更/卸载', sub: '不碰第 0 条，在对话末尾追加带替代/作废声明的原生 system 补丁', highlight: true },
        { label: '触发 /compact 后', sub: '反正要重开前缀，顺手清掉零散补丁，把当前活跃段重整写回新第 0 条' },
      ],
      note: '前面第 0 条到第 9 轮的几万 Token 前缀一字节未动，服务端自动前缀缓存直接 100% 命中。',
    },
    points: [
      {
        heading: '为什么追加在末尾的补丁能稳稳盖过顶部的第 0 条？',
        summary: '靠四重保障：① 紧贴当前提问（近因效应权重极高）；② 刻意用原生 role: "system"（不伪装成 user 消息丢失权限）；③ 附带明文 replacement / retirement 声明；④ 遇只认顶部单一 system 字段的模型协议时，适配器自动转换或合并回顶部确保规则 100% 生效。',
      },
    ],
    sourceDetails: [
      {
        heading: 'append 与 rebuild 双模式准入 + 协议降级',
        detail:
          'assembleSystemAdmission() 对比当前段与会话投影 SectionAdmissions：正常对话期产出 kind: "append" 尾部补丁；压缩后置位 state.needsRebuild 调用 rebuildSystemPrompt() 折叠重整；支持中途系统消息的模型适配器标 systemPromptUpdate: "in-history"。',
      },
    ],
    file: 'packages/core/system-prompt/src/admission.ts · packages/llm/llm/README.zh.md',
    codeSnippet:
      'assembleSystemAdmission(committed, sections) // 运行期: kind="append" | 压缩后: kind="rebuild"',
  },
  {
    id: 'spill-policy',
    order: 5,
    label: '工具期 1/3 · 入库前存盘（spill-policy）',
    title: '超预算工具输出还没进日志前就先拦截存盘，留头 50% 和尾 50%',
    lead: '挂在工具执行后链条最前端的源头防线：把 5 万行编译日志拦在入库之前，既不撑爆窗口，也不碰前面任何缓存前缀。',
    strip: {
      title: '一道算术题看懂裁剪规则（假设上限 10,000 Token，Bash 吐出 50,000 Token）',
      items: [
        { label: '① 先扣提示语预算', sub: '扣除省略符与磁盘路径提示占的 100 Token → 剩 9,900' },
        { label: '② 头尾各留一半', sub: '留前 4,950 + [...] + 后 4,950（同时保住开头环境与末尾报错）', highlight: true },
        { label: '③ 完整全文存磁盘', sub: '附带路径提示，模型想查中间内容直接用 read / grep 回查' },
      ],
      note: 'read 工具本身豁免防递归存盘；代码编排（PTC）拿到完整原始值，只对写进日志的模型副本截断。',
    },
    points: [
      {
        heading: '图文共享同一预算，存盘失败安全降级不丢数据',
        summary: '含图片的结果会叠加视觉 Token 一起计预算并在占位文本里标出只读路径；若环境未配磁盘存储或计算异常，记录告警并原样保留内联内容。',
      },
    ],
    sourceDetails: [
      {
        heading: 'tools/post-execute 前置拦截与二分切片',
        detail:
          '以 { prepend: true } 挂在 tools/post-execute：按 estimateContent + imageRequestPricing 测算是否超 maxInlineTokens；全文写入 spillStore 后，retainContent() / fitText() 二分查找精确切出头尾各半，并自动避开 UTF-16 代理对。',
      },
    ],
    file: 'packages/spill/spill-policy/src/index.ts · retention.ts',
    codeSnippet:
      'ctx.on("tools/post-execute", ..., { prepend: true }) // 扣提示开销 → retainContent(头 50% + 尾 50%)',
  },
  {
    id: 'timeout-policy',
    order: 6,
    label: '工具期 2/3 · 慢工具定时中止（timeout-policy）',
    title: '只对声明了时限的工具装协作式闹钟，到期取消并返回清晰报错',
    lead: '挂在工具执行链上的独立守卫插件，防止单个网页抓取或慢接口无限卡死拖垮整轮会话。',
    points: [
      {
        heading: '只管声明了 timeoutMs 的工具，不乱掐长命令',
        summary: '只有工具定义里明确声明了超时时间（如网页抓取默认 30 秒）才会启动计时；未声明时限的读文件、编辑或通用命令直接放行。',
      },
      {
        heading: '发送取消信号而非粗暴丢弃，让模型立刻换方案',
        summary: '到期时通过派生取消信号通知工具平稳停止（不留失控后台任务），随后返回带超时时间的标准错误给模型，让模型自动换更窄的查询或参数。',
      },
    ],
    sourceDetails: [
      {
        heading: '协作式 deadline 与信号还原',
        detail:
          '挂载在 tools/execute：用 using d = deadline(exec.signal, timeoutMs, TOOL_TIMEOUT) 临时替换 exec.signal 并在 finally 还原上游信号；若 timeoutOf(d.signal, TOOL_TIMEOUT) 确认是本策略到期，返回 { isError: true, error: { info: { code: "TOOL_TIMEOUT" } } }。',
      },
    ],
    file: 'packages/guard/timeout-policy/src/index.ts',
    codeSnippet:
      'using d = deadline(exec.signal, timeoutMs, TOOL_TIMEOUT) // 到期返回 TOOL_TIMEOUT',
  },
  {
    id: 'repeat-guard',
    order: 7,
    label: '工具期 3/3 · 重复调用提醒（repeat-tool-reminder）',
    title: '连续 3 / 5 / 8 次用相同参数调同一工具时温和提醒，防模型原地空转',
    lead: '只观察和追加提示，绝不粗暴拦截报错；既能叫停无效死循环，又不误伤正常的等待轮询。',
    points: [
      {
        heading: '按键排序判重，换参数字段顺序也能认出',
        summary: '把工具参数 JSON 递归按键排序再比对，字段顺序不同也能识别为重复；反复重试被权限拒绝的调用也会一并计入。',
      },
      {
        heading: '两档渐进提醒（第 3 次温和 → 第 5 / 8 次亮出详情）',
        summary: '第 3 次先温和建议换思路；第 5、8 次升级为点名工具、连续次数与参数预览（限 500 字符防参数自身撑爆上下文），并打上专用来源标签防冒充用户输入。',
      },
      {
        heading: '防误伤正常等待 + 防穿插记待办绕过检测',
        summary: '等待子代理或询问用户成功后自动清零计数；记待办类工具对计数透明（既不加也不清零），防止穿插记笔记躲避检测。',
        example: '例：grep("login") → todo_write → grep("login") → todo_write → grep("login")，todo_write 不清零计数，照样抓出连续 3 次重复。',
      },
    ],
    sourceDetails: [
      {
        heading: 'sortJsonValue 与三类过滤配置',
        detail:
          'thresholds 默认 [3, 5, 8]，argumentsPreviewChars 默认 500；restartCountAfter（wait_agent、job_output、ask_user_question）成功即清零、失败照算；exclude（todo_write、team_task_update、update_goal）完全透明；agent/pre-step 收到新用户消息时自动清空计数链。',
      },
    ],
    file: 'packages/guard/repeat-tool-reminder/src/index.ts',
    codeSnippet:
      'thresholds: [3, 5, 8] // 3: 温和提醒 | 5,8: 具名与参数预览(≤500字) → additionalContexts',
  },
  {
    id: 'pressure-gate',
    order: 8,
    label: '容量门控 · 统一计量与切模型保护',
    title: '用双上限公式统一测算容量，同时接管切换小模型和超窗报错重试',
    lead: '平时不紧张时不碰历史（护住缓存）；把步前测压、大模型切小模型前的预压缩与超窗报错自愈统一收口在这里。',
    strip: {
      title: '触发减压的主动容量线（取两者较小值）',
      items: [
        { label: '窗口 × 80%', sub: '例如 1M 窗口在 800K 触发', highlight: true },
        { label: '窗口 − 输出预留 − 65,536', sub: '例如 200K 窗口（8K 输出）在 128K 触发', highlight: true },
      ],
      note: '由独立计量服务 ctx.tokenMeter 回放持久日志算清总用量与逐条用量，不调模型、全系统（压缩 / 界面 / 遥测）共用同一口径。',
    },
    points: [
      {
        heading: '切换小模型前先压窗，失败就回退不丢用户输入',
        summary: '检测到切换模型时，趁当前步还没写入启动记录先按新窗口测压并压缩；如果实在装不下，保留原模型路由并报错，绝不丢弃用户刚发的指令。',
      },
      {
        heading: '超窗报错后核验压缩进展，有效就自动重试',
        summary: '收到超窗报错后先走免费裁剪再走摘要；只要活跃视图版本号向前推进了（说明确实腾出空间），立刻重试请求，恢复正常回复后清零重试计数。',
      },
    ],
    sourceDetails: [
      {
        heading: 'ctx.tokenMeter 与 replaceGeneration 校验',
        detail:
          'ctx.tokenMeter.measure(session, requestHeader?) 零模型调用输出 totalTokens / surfaceTokens / nodes[].tokens（仅 headerEquals 一致时复用服务端 usage）；switchedHeader 切窗失败抛 MODEL_SWITCH_COMPACTION_FAILED；超窗校验 surface.replaceGeneration > prevGen 即返回 { kind: "retry" }。',
      },
    ],
    file: 'packages/llm/token-meter/src/index.ts · packages/compaction/compaction-basic/src/index.ts',
    codeSnippet:
      'thresholdTokens = Math.floor(Math.min(W * 0.8, W - O - 65_536)) // 超窗校验: replaceGeneration++',
  },
  {
    id: 'tool-pruner',
    order: 9,
    label: '免费减压 1/2 · 免费裁剪旧工具',
    title: '临近上限先免费把超 8 千字的旧工具输出剪成前 4K + 后 1K，达标即免调摘要',
    lead: '平时不紧张一动不动（绝不提前破缓存）；一旦触达容量线，先不花钱把当前桌面上的长工具输出各剪一刀。',
    strip: {
      title: '零费用裁剪规则（只扫当前发给模型的活跃工具结果）',
      items: [
        { label: '触发单条线', sub: '纯文本超 8,192 字符（按 Unicode 码点算，不切碎 emoji）' },
        { label: '裁剪后保留', sub: '前 4,096 字 + 省略标记 + 后 1,024 字（总长约 5,150 字，不会反复重剪）', highlight: true },
        { label: '直接收益', sub: '剪完重测若已低于容量线，直接跳过昂贵的大模型摘要！', highlight: true },
      ],
      note: '与入库前存盘不同，这里不另建临时文件：隔了多轮后模型若真需要中间某几行，直接重调 read / grep 读最新磁盘文件即可。',
    },
    points: [
      {
        heading: '只替换模型视图，底层原始日志一字不删',
        summary: '每剪一条先记一条省下多少 Token 的计价记录，再在日志末尾追加替换后的精简版本；图片等非文本块原样保留。',
      },
    ],
    sourceDetails: [
      {
        heading: 'Unicode 码点裁剪与影子计价事件',
        detail:
          'DEFAULTS = { thresholdChars: 8192, headChars: 4096, tailChars: 1024 }；仅扫描 session.surface.nodes 中的 tool/result，按 Array.from(text) 计量；先追加 compaction/prune 记录 shadowedTokenCount，再追加带 surfaceOp: { op: "replace", startSeq: seq, endSeq: seq } 的冻结新消息。',
      },
    ],
    file: 'packages/compaction/compaction-tool-result-pruner/src/index.ts',
    codeSnippet:
      'DEFAULTS = { thresholdChars: 8192, headChars: 4096, tailChars: 1024 } // compaction/prune + Surface replace',
  },
  {
    id: 'image-offload',
    order: 10,
    label: '免费减压 2/2 · 按序卸载旧图片',
    title: '图片超限时只按时间卸掉最老的 K 张图，不误删纯文本推理历史',
    lead: '多模态对话里图片体积超标时，由独立插件精准卸载旧图片并换上路径占位符，且不扣正常错误重试配额。',
    points: [
      {
        heading: '精准接管图片超限报错，其余错误原样放行',
        summary: '只有模型返回明确的「需卸载图片」错误码和卸载张数 K 时才出手，避免把珍贵的纯文本推理过程误压缩掉。',
      },
      {
        heading: '换成可回查的路径占位符，立即零配额重试',
        summary: '按时间从最早的消息挑出 K 张图，追加卸载记录把它们替换成带附件 ID 与只读路径的占位文本（模型想再看可调 read_image），随即立刻重试且不扣常规重试次数。',
      },
    ],
    sourceDetails: [
      {
        heading: 'agent/request-error 拦截与缓存影响范围',
        detail:
          '匹配 failure.code === IMAGE_OFFLOAD_REQUIRED_CODE 及 offloadImages 数量，追加 image/offload 决策事件并返回 { kind: "retry" }；该次重试的 KV Cache 止于第一张被替换图片之前，之后恢复复用。',
      },
    ],
    file: 'packages/compaction/compaction-image-offload/src/index.ts',
    codeSnippet:
      'if (failure.code !== IMAGE_OFFLOAD_REQUIRED_CODE) return next(); // append("image/offload") → 零配额重试',
  },
  {
    id: 'compaction-basic',
    order: 11,
    label: '兜底摘要 · 复用热缓存生成摘要',
    title: '原样回放会话前缀让摘要请求自己命中热缓存，且支持旧大模型代写',
    lead: '免费裁剪后仍超限时才调模型生成摘要；四项工程设计同时解决了费用、防失忆、跨模型切窗与并发锁死。',
    twoCol: {
      title: '摘要请求如何省掉几万 Token 的重算费用',
      left: {
        badge: '常规写法',
        heading: '另起“你是摘要助手”新请求',
        desc: '换了系统提示词和格式，刚才聊出来的 10 万字完全吃不到 KV Cache，必须按原价从头重算一遍。',
      },
      right: {
        badge: 'DeepSeek 写法',
        heading: '原样回放前缀，末尾追加一句指令',
        desc: '第 0 条系统提示词 + 工具定义 + 历史原文逐字节一致，直接命中热 KV Cache，只为末尾几十字指令和新摘要付费。',
        highlight: true,
      },
    },
    points: [
      {
        heading: '护住第 0 条，留近期 16% 原文且绝不劈开工具对',
        summary: '永远不压第 0 条系统提示词；默认一字不改保留最近约 16% 有效容量的原文（例如 200K 窗口留近 30K）防刚压完就失忆；若切口落在工具调用和结果之间，自动退回边界防报 400。',
      },
      {
        heading: '1M 切 64K 时由旧大模型代写，并先写持久锁防崩溃死锁',
        summary: '会话投影始终记着「上一个成功回答的模型」，切小模型装不下时先让 1M 旧模型压完再交接；动手前先写持久锁防手动和自动压缩冲突，崩溃重启后自动作废旧锁不死锁。',
      },
    ],
    sourceDetails: [
      {
        heading: '选区边界、工具配对与跨模型路由',
        detail:
          'selectCompactableRange() 跳过 Node 0，留 (W - O) × 16% 原文（超窗应急时 retainTokens = 0），经 toolPairingBalancedBefore / After 防劈开工具对；先写 compaction/start 持久锁（重启遇更新的 session/end-seed 自动过期），返回后经 assertStable 提交 Surface replace 与 compaction/end；默认读取 compactionAnsweredRoute 投影委托旧模型代写。',
      },
    ],
    file: 'packages/compaction/compaction-basic/src/region.ts · summarizer.ts · answered-route.ts',
    codeSnippet:
      'summarizeWithLlm([...replayedPrefix, COMPACTION_INSTRUCTION]) // compaction/start → Surface replace → compaction/end',
  },
  {
    id: 'surface-spine',
    order: 12,
    label: '协同底座 · 只追加会话日志与双视图',
    title: '旧历史一字不改，所有插件只往日志末尾追加替换标记与持久锁，实现零耦合协同',
    lead: 'DeepSeek 的上下文防线分散在不同生命周期钩子上，互不直接调用——唯一连接它们的，就是底部这份只追加日志与活跃视图序号表。',
    points: [
      {
        heading: '旧记录永久保留，压缩只改「模型该读哪些序号」',
        summary: '无论是系统提示词补丁、单条工具裁剪、图片卸载还是区间摘要，都只往日志末尾追加新记录并附带替换范围，不删改历史旧行。',
      },
      {
        heading: '同一份日志同时服务模型和前端',
        summary: '发给模型时按最新活跃序号列表拼出精简消息省 Token；前端界面和历史审计则读取完整追加流，压缩前的原文和工具输出一字不丢。',
      },
      {
        heading: '跨插件靠日志投影与版本号同步状态',
        summary: '递增版本号用于确认前一步裁剪是否真腾出了空间，持久锁协调自动与手动压缩，回答路由投影则为切小模型代写摘要提供依据。',
      },
    ],
    sourceDetails: [
      {
        heading: 'Surface replace 与跨插件数据契约',
        detail:
          '底层 .jsonl.zstd 严格 Append-only；surfaceOp: { op: "replace", startSeq, endSeq } 更新轻量序号数组 surface.nodes 并递增 surface.replaceGeneration；session.deriveMessages() 派生模型消息并增量冻结；compaction/start、compactionAnsweredRoute 与 systemSections 投影全部由同一条日志确定性派生。',
      },
    ],
    file: 'packages/core/session-store/src/surface.ts · packages/core/session/src/surface.ts',
    codeSnippet:
      'session.append(eventType, payload, { surfaceOp: { op: "replace", startSeq, endSeq } }) // replaceGeneration++',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '首条锁死与末尾补丁 × 工具期源头守卫 × 分级减压 × 只追加日志底座',
  summary:
    'DeepSeek Harness 不把压缩写死在主循环里，而是按自身插件化架构拆为 4 层：自动前缀缓存靠「第 0 条锁死 + 末尾补丁」，工具返回进日志前先止血防空转，超容量先免费裁剪再回放热缓存做摘要，所有插件全靠底部只追加日志零耦合协同。',
  pillars: [
    {
      index: '01',
      title: '第 0 条锁死 + 变更追在末尾（自动前缀缓存）',
      detail:
        '无需手动打缓存断点：tools 与第 0 条 system 开场写死不动，工作区文档与时间走独立持久消息插件，中途插件增删只在末尾追加原生 system 补丁，等 /compact 再合并重整。',
    },
    {
      index: '02',
      title: '工具执行期先源头止血，对旧前缀缓存零损伤',
      detail:
        '三个工具钩子插件在结果入库前就截住风险：spill-policy 留头尾各半存磁盘，timeout-policy 协作中止慢工具，repeat-tool-reminder 对连续 3/5/8 次重复调用温和纠偏。',
    },
    {
      index: '03',
      title: '达容量线先免费减压，兜底摘要也吃满热缓存，全靠日志双视图协同',
      detail:
        'tokenMeter 统一测压触发后，先免费剪旧工具（4K+1K）或卸旧图，仍不够再原样回放前缀吃热缓存写摘要（1M 切 64K 由旧模型代写）；所有操作仅追加替换标记，旧原文永不删改。',
    },
  ],
  sourceDetails: [
    {
      heading: '四层对应的 Cordis 插件与核心包路径',
      detail:
        '前缀锁与独立上下文：packages/core/system-prompt/、packages/context/；工具期守卫与存盘：packages/spill/spill-policy、packages/guard/timeout-policy、repeat-tool-reminder；计量与减压：packages/llm/token-meter、packages/compaction/compaction-tool-result-pruner、compaction-image-offload、compaction-basic；日志底座：packages/core/session-store/、packages/core/session/。',
    },
  ],
  sourceFiles:
    'packages/core/system-prompt · packages/context · packages/spill · packages/guard · packages/compaction',
  codeSnippet:
    '[tools+第0条锁死 | 对话+上下文 | 末尾补丁] → 工具期3守卫 → 门控/免费裁剪/热缓存摘要 → 只追加日志双视图',
};

const ALWAYS_VISIBLE = () => true;

export function DeepSeekContextView() {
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
        {/* LEFT: Native 4-Band DeepSeek Context Architecture Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-6 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <DeepSeekContextSvg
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
                      backgroundColor: 'var(--color-brand-deepseek-soft)',
                      color: 'var(--color-brand-deepseek)',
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
                              ? 'var(--color-brand-deepseek-soft)'
                              : 'var(--color-bg-nested)',
                          }}
                        >
                          <div
                            className="text-[11px] font-semibold"
                            style={{
                              color: col.highlight
                                ? 'var(--color-brand-deepseek)'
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
                              ? 'var(--color-brand-deepseek-soft)'
                              : 'var(--color-bg-nested)',
                          }}
                        >
                          <span
                            className="text-[12px] font-semibold"
                            style={{
                              color: item.highlight
                                ? 'var(--color-brand-deepseek)'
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
                            style={{ color: 'var(--color-brand-deepseek)' }}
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

                <SourceDetailsFold
                  accentColor="var(--color-brand-deepseek)"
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
                            ? 'var(--color-brand-deepseek)'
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
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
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
                          style={{ color: 'var(--color-brand-deepseek)' }}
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
                  accentColor="var(--color-brand-deepseek)"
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
