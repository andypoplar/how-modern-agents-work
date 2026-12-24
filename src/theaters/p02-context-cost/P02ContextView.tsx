import {
  CodeCompareRow,
  CodeExampleFold,
  MarkdownCodeBlock,
} from '@/components/book/MarkdownCodeBlock';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  ContextAssemblySvg,
  CostGuardsSvg,
  MessageNormalizationSvg,
  ProgressiveCompactionSvg,
  PromptCacheLayoutSvg,
  SummaryMechanicsSvg,
  TokenBudgetSvg,
} from './P02ContextSvgs';

/* ==========================================================================
   统一结构（与第 08 章一致）：通用做法 → Claude Code 怎么做 → DeepSeek Harness 怎么做 → 怎么选
   ========================================================================== */

/* ==========================================================================
   7.1 Context Assembly & Request Structure
   ========================================================================== */
const CONTEXT_ASSEMBLY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '一次请求里要装七八类上下文信息，先按“变化频率从低到高”划清位置',
    summary:
      '假设让 Agent 在大型代码库里连续跑 50 轮重构任务。大模型 API 本身是无状态的，每次请求都必须重新携带完整的工具列表、系统指令、项目信息与对话历史。自己从 0 开发上下文模块时，第一步是按变化频率把请求体拆成三层：',
    points: [
      {
        label: '第 1 层 · 跨会话不变的全局固定区（排在最前）',
        text: '放按固定顺序排列的 tools[] 工具定义，以及所有会话通用的核心角色指令、安全边界与工具调用规范。==这一层严禁拼入当前时间、工作目录路径或实时命令输出等易变字段==，确保前缀字节完全稳定。',
      },
      {
        label: '第 2 层 · 会话启动时采集一次的环境与项目快照',
        text: '放因项目或用户而异、但在单次会话期内保持不变的信息（项目规则文件、当前日期、会话开始时的 Git 分支与状态快照）。它们只在会话初始化时计算并缓存，不随每轮对话反复刷新。',
      },
      {
        label: '第 3 层 · 随对话轮次向末尾追加的动态区',
        text: '放每一轮新增的用户提问、模型回复、工具返回结果，以及运行中途按需加载的长期记忆、技能目录或环境变更提醒。==所有运行期新增信息一律只往 messages[] 末尾追加，绝不回头插进前面的固定区==。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="按变化频率分三层组装请求 vs 把动态时间、目录与实时状态拼进 System Prompt"
          >
            <CodeCompareRow
              goodTitle="三层分离：固定前缀 + 启动快照 + 末尾追加"
              goodCode={`// ✅ 1. 静态系统提示词：跨会话逐字节不变
const staticSystem = CORE_AGENT_RULES;

// ✅ 2. 会话启动只采集一次，放入首条消息
const initCtx = await getSessionInitOnce();

// ✅ 3. 运行期动态提醒统一追加到对话末尾
const messages = [
  createSystemReminderMessage(initCtx),
  ...conversationHistory,
  ...(memoryDelta
    ? [createSystemReminderMessage(memoryDelta)]
    : []),
];`}
              badTitle="动态变量直接拼进 System Prompt"
              badCode={`// ❌ 每轮重拼：时间戳与目录变化会导致
//    整段前缀缓存每轮全部失效重算
const systemPrompt = \`你是编码助手。
当前时间: \${new Date().toISOString()}
当前目录: \${process.cwd()}
实时 Git: \${execSync('git status').toString()}
项目规则: \${loadAllProjectDocs()}\`;`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '运行期注入的系统元数据统一用 <system-reminder> 标签隔离语义边界',
        text: '运行中途经常需要向模型补充信息（如刚匹配到的相关记忆、可用延迟工具目录、空文件读取警告）。如果直接当成普通 user 文本发过去，模型会误以为是用户亲自说的话并专门作答。两套系统都在系统提示词里事先约定好 <system-reminder> 标签语义，==将所有系统自动注入的上下文包裹在该 XML 标签内==，让模型明确区分“系统提供的背景提醒”与“用户的真实指令”。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '用静态/动态边界切开 system，启动快照与项目规则放进 messages[0]',
    points: [
      {
        label: '边界标记切分 system，不缓存的分段必须写明理由',
        text: '通过 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 将 system 数组切为全局固定段与会话可变段；每个提示词分段默认通过 systemPromptSection() 缓存到会话重置为止。若某个分段确实需要每轮动态重算（如连接状态随时变化的外部服务说明），必须调用前缀带警示的 DANGEROUS_uncachedSystemPromptSection(name, fn, reason) 并强制在代码参数里写明破坏缓存的理由，从代码评审源头卡住无意引入的动态变量。',
      },
      {
        label: '环境快照必须限长，并显式声明“不会实时更新”',
        text: '大型仓库可能有上百个未提交文件，直接把 git status 原文塞进上下文会白白占掉大量窗口；更隐蔽的问题是，只在启动时采集一次后，模型跑到第 15 轮提交代码，看到顶部还写着旧的未提交状态，很容易误判提交失败。Claude Code 在 getGitStatus() 中并行执行 5 条无锁 Git 命令，==把状态输出截断在 2,000 字符以内，并在开头明确告知模型“这是会话开始时的快照，对话期间不会更新”==。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码模式"
            badgeTone="claude"
            label="getGitStatus()：并行无锁采集、2,000 字符截断与快照免责声明"
          >
            <MarkdownCodeBlock
              title="src/context.ts · getGitStatus（memoize 会话级单次采集）"
              language="ts"
              code={`export const getGitStatus = memoize(async (): Promise<string | null> => {
  // 5 条只读命令加 --no-optional-locks 并行执行，避免与用户或其他工具抢 Git 锁
  const [branch, mainBranch, status, log] = await Promise.all([
    getBranch(),
    getDefaultBranch(),
    execGit(['--no-optional-locks', 'status', '--short']),
    execGit(['--no-optional-locks', 'log', '--oneline', '-n', '5']),
  ]);
  const truncated =
    status.length > 2000 ? status.slice(0, 2000) + '\\n... (truncated)' : status;

  return [
    // ✅ 关键声明：防止模型在后续轮次把启动快照误当成当前实时 Git 状态
    'This is the git status at the start of the conversation. ' +
      'Note that this status is a snapshot in time, and will not update during the conversation.',
    \`Current branch: \${branch} (main: \${mainBranch})\`,
    \`Status:\\n\${truncated || '(clean)'}\`,
    \`Recent commits:\\n\${log}\`,
  ].join('\\n\\n');
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '项目级指令文件按“由远及近”加载，并放在 messages[0] 而非核心 system',
        text: '像 CLAUDE.md（支持 @相对路径 / @~/路径 引入文本文件并检测循环引用，以及加载 .claude/rules/*.md）内容因仓库而异。Claude Code 把它和当前 ISO 日期一起通过 prependUserContext() 放在 messages[0]，避免污染前面可跨项目共享的核心 system 块；同时按“全局策略 → 用户主目录 → 仓库根目录 → 当前子目录 CWD → 本地个人配置”由远及近排列——越靠近当前工作目录的规则排在越后面，利用模型对后文更高的注意力自然覆盖上层通用规则。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '分段注册后锁定第 0 条系统消息，高频环境信息走独立通道',
    points: [
      {
        label: '静态规则：section() 按 order 合并写入节点 0 后锁定',
        text: '每个插件通过 ctx.systemPrompt.section({ name, order, text, replacement, retirement }) 注册自己的一小段提示词；首轮按 order 排序合并，写入会话节点 0（system/message）后锁定，且明确禁止在模板里写 {{cwd}} 等动态变量，杜绝“切个目录就把开头缓存打穿”。',
      },
      {
        label: '动态环境：context() 仅在值变化时才追加 user/message',
        text: '高频变化的环境信息（时间、当前目录、终端会话状态）一律走 ctx.systemPrompt.context()，仅在值真正变化时才生成带 <system-reminder> 的 user/message 追加到对话末尾，没变化就不重发。工作区文档与引用文件同样作为独立消息向后追加，不改动开头。',
      },
      {
        label: '工具指引随工具启停同步增删',
        text: '工具专属的使用指引（guidance）与工具绑定注册，工具一旦被禁用或卸载，对应段落自动从 System Prompt 消失，避免提示词教模型去调一个已不存在的工具。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '想靠代码评审卡住动态变量选“显式声明不缓存”；多插件协作选“分段注册 + 追加通道”',
    summary:
      'Claude Code 把约束放在代码层面：用边界标记和带警示前缀的函数名，让评审时一眼看出谁在破坏缓存；DeepSeek Harness 把约束放在注册层面：每个插件只能注册带 order 的分段，运行期变化统一走追加通道。自研单体 Agent 可以先学前者“显式声明并写明理由”的做法，需要多插件扩展时再采用后者的分段注册。',
  },
];

/* ==========================================================================
   7.2 Prompt Cache Mechanics & Hit-Rate Optimization
   ========================================================================== */
const PROMPT_CACHE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用前提',
    tone: 'accent',
    heading: '前缀缓存按逐字节匹配：两类服务端接口，排布纪律相同',
    summary:
      '当重构任务跑到第 20 轮、累积了 12 万 Token 上下文时，只要本次请求的前缀与上一轮从第 0 个字节起完全一致，推理服务端就能直接复用显存中已算好的 KV Cache——缓存命中部分的输入单价通常只有原价的约 10%，首字延迟（TTFT）也大幅降低。针对两类主流模型 API，生产排布方式如下：',
    points: [
      {
        label: '显式缓存断点接口（Anthropic Messages · cache_control）',
        text: '要求客户端在请求里显式声明“缓存到这里为止”的位置，渲染顺序为 tools → system → messages；标在 system 块上的断点会把排在前面的整份 tools[] 一并纳入缓存前缀。',
      },
      {
        label: '服务端自动前缀缓存接口（DeepSeek / OpenAI 兼容）',
        text: '服务端无需客户端打断点，会自动从请求最开头往后比对最长公共前缀。在这种模式下，==保住高命中率的核心纪律是“固定工具定义顺序 + 首条系统消息写定不改 + 未达压缩阈值前绝不修改旧历史”==。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '双断点链 + 会话级锁存 + 哈希快照诊断',
    points: [
      {
        label: '两处 cache_control 断点：断点 ① 固定前缀，断点 ② 随对话后移',
        text: '断点 ① 标在 system 静态段末尾（未安装个人 MCP 工具时可跨会话共享，接入个人 MCP 后降级为组织内共享）；断点 ② 通过 addCacheBreakpoints() 标在 messages 末尾消息的内容块上（自动跳过内容不稳定的 thinking 块），随对话每轮后移，使下一轮只需计算最新增加的那一条消息。此外，后台发起的旁路辅助查询会把断点标在倒数第二条消息上，防止临时请求覆盖并污染主对话的缓存链。',
      },
      {
        label: '会话级粘性锁存：防止 TTL 与请求头中途翻转',
        text: '服务端计算缓存键（Cache Key）时，不只算提示词文本，还会把缓存有效期（如 5 分钟或 1 小时 TTL）和部分功能请求头（beta headers，如快速模式、思考块清理开关）一起算进去。一旦中途某个服务端特性开关变化导致少发了一个请求头，或用户额度变化导致 TTL 从 1 小时降为 5 分钟，整段缓存立刻报废。因此 Claude Code 在首轮确定 TTL 资格与已发送的 beta 请求头后，在当前会话期内全程保持锁定（Sticky-on Latch），仅在执行 /clear 或 /compact 重建上下文时才重置。',
      },
      {
        label: '两阶段哈希对比自动排查缓存断裂（promptCacheBreakDetection）',
        text: '防御措施上线后仍需监控兜底：每次请求前记录 system 哈希、逐个工具的 Schema 哈希、请求头列表与 TTL；收到响应后检查 cache_read_input_tokens。==一旦缓存读取量较上一轮下降超过 5% 且减少至少 2,000 Token，立刻对比前后快照自动定位根因==（超过时间窗口 TTL 过期、客户端具体哪个字段或工具定义变了、或是客户端完全未变但被服务端驱逐）。',
        example: (
          <CodeExampleFold
            badge="生产诊断代码"
            badgeTone="claude"
            label="两阶段快照对比：自动归因缓存命中率骤降的具体根因"
          >
            <MarkdownCodeBlock
              title="promptCacheBreakDetection.ts（缓存失效在线归因模式）"
              language="ts"
              code={`function diagnoseCacheBreak(prev: CacheKeySnapshot, curr: CacheKeySnapshot, usage: ApiUsage) {
  const drop = prev.cacheReadTokens - usage.cache_read_input_tokens;
  const isBreak = drop > 2_000 && drop / Math.max(prev.cacheReadTokens, 1) > 0.05;
  if (!isBreak) return null;

  // 1. 先查时间间隔是否已超过服务端缓存有效期（5m / 1h）
  if (curr.timestamp - prev.timestamp > curr.ttlMs) return { reason: 'ttl_expired' };

  // 2. 逐项比对客户端哈希，精确定位到具体变动的请求头或某一个工具的 Schema
  if (prev.headersHash !== curr.headersHash) return { reason: 'headers_flipped' };
  if (prev.systemHash !== curr.systemHash) return { reason: 'system_prompt_mutated' };
  const changedTool = findChangedToolSchema(prev.toolHashes, curr.toolHashes);
  if (changedTool) return { reason: 'tool_schema_changed', toolName: changedTool };

  // 3. 客户端所有影响缓存键的输入均逐字节一致 → 判定为服务端缓存驱逐
  return { reason: 'server_side_eviction' };
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '首条系统消息写定不改，中途变更只在对话末尾追加声明',
    summary:
      '服务端自动前缀缓存无法由客户端局部编辑，所以 DeepSeek Harness 只守一条纪律：会话一旦开始，绝不回头修改开头。实际生产中用户经常在对话中途启用新插件、卸载旧工具或切换模式，它用“末尾追加补丁 + 压缩时合并重整”解决这个矛盾：',
    points: [
      {
        label: '固定工具顺序，首条系统消息写定后不再改写',
        text: '按配置固定所有工具定义的排列顺序，防止插件加载顺序变动打乱开头字节；首轮将所有启用插件的系统提示词合并写入开头第一条系统消息（节点 0）后便固定不变，未达压缩阈值前也不修改任何旧历史。',
      },
      {
        label: '末尾追加原生 role: "system" 更新/停用声明',
        text: '每轮发请求前对比当前活跃分段与已提交分段：只有真正发生变化或被卸载的分段，才会作为一条新的 system/message 追加到当前对话末尾，并附带显式的 replacement（替换声明）或 retirement（停用声明，明确告知模型此前某段旧规则不再适用）。前 9 轮前缀一字节未改，缓存 100% 命中；同时新指令紧贴当前提问（近因注意力强）且具备原生 system 角色权重。等触发全量摘要压缩、本来就要重建缓存前缀时，再把这些零散声明合并回开头那条系统消息。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="末尾追加增量 system 更新声明（保住前 9 轮缓存） vs 原地覆写 messages[0]"
          >
            <CodeCompareRow
              goodTitle="末尾追加增量声明，压缩时再合并"
              goodCode={`// ✅ Node 0 保持不变，前 9 轮缓存继续命中
//    仅把变更分段作为增量 system 追加到末尾
if (sectionChanged) {
  surface.append({
    role: 'system',
    content:
      \`[System Update] Section "\${sec.name}" \` +
      \`updated. Follow new rules:\\n\${sec.text}\`,
  });
}
// 等触发 /compact 重建前缀时再合并回 Node 0`}
              badTitle="原地覆写首条 system 消息"
              badCode={`// ❌ 第 10 轮直接改写开头 messages[0]：
//    第 0 个块哈希改变，导致第 1~9 轮全部
//    历史对话与工具结果的 KV Cache 清零重算
messages[0] = {
  role: 'system',
  content: rebuildFullSystemPrompt(activePlugins),
};`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '按目标模型协议自动适配（systemPromptUpdate: "in-history"）',
        text: '并非所有大模型接口都允许在对话中途出现 role: "system"。DeepSeek Harness 在模型路由层做了协议适配：支持中途系统消息的模型（如 DeepSeek、OpenAI）原样保留在历史末尾；遇到仅允许顶部单一 system 字段的接口，序列化适配器会自动把增量声明合并回顶部，优先保证新规则 100% 生效。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '接口允许客户端打断点选“双断点 + 诊断”；依赖服务端自动匹配选“只追加纪律”',
    summary:
      '显式断点接口让客户端掌握缓存位置，可以用旁路请求前移断点、按会话锁存缓存键参数，代价是客户端要维护更多缓存状态与诊断逻辑；自动前缀接口只需守住“开头不改、只追加”的纪律，中途变更靠末尾声明解决，代价是必须确认目标模型接口是否允许中途出现 system 消息，不允许时要靠适配层合并。',
  },
];

/* ==========================================================================
   7.3 Token Estimation & Context Window Budget Management
   ========================================================================== */
const TOKEN_BUDGET_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '发请求前怎么准确知道当前用了多少 Token？用“服务端 usage 锚点 + 增量字符折算”',
    summary:
      '运行时每步发请求前都要判断是否达到压缩阈值。如果每轮先调一次官方 count_tokens 接口，每次都会多增加一次网络往返延迟；如果把十几万字从头按字符粗算，不同语言和代码的编码密度差异会让误差高达 20%~30%。两套系统采用了同一种零网络开销方案：',
    points: [
      {
        label: '锚定最近一次服务端精确 usage，只估算末尾新增的几条消息',
        text: '大模型每次返回响应时，自带的 usage 字段已经给出了截至上一轮服务端分词器算出的精确输入与输出 Token 数。因此只需从消息列表末尾往前找到最近一条带 usage 的模型回复作为精确锚点，==仅对那条回复之后新产生的少量工具结果或用户消息做本地字符折算==，整体误差通常小于 5%。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="服务端 usage 锚点 + 新增消息保守估算 vs 每轮调远程计数接口或全量粗算"
          >
            <CodeCompareRow
              goodTitle="服务端锚点 + 增量估算（0 网络开销）"
              goodCode={`export function estimateContextTokens(msgs: Message[]) {
  for (let i = msgs.length - 1; i >= 0; i--) {
    const usage = getTokenUsage(msgs[i]);
    if (!usage) continue;
    // ✅ 并行工具流式输出会把一次响应拆成多条
    //    同 ID 消息并穿插 tool_result，必须向前跨越
    //    这些记录，锚定到同一响应的最早一条
    const id = getAssistantResponseId(msgs[i]);
    for (let j = i - 1; id && j >= 0; j--) {
      const pid = getAssistantResponseId(msgs[j]);
      if (pid === id) i = j;
      else if (pid !== undefined) break;
    }
    return sumUsage(usage) + estimateNewOnly(msgs.slice(i + 1));
  }
  return estimateNewOnly(msgs); // 首轮尚无 usage
}`}
              badTitle="每步远程 RPC 计数或全量 /4 盲算"
              badCode={`// ❌ 反例 A：每步发远程请求，多出 N 次网络 RTT
const { input_tokens } = await client.messages.countTokens({
  system,
  tools,
  messages,
});

// ❌ 反例 B：全量 /4 粗算，遇到密集 JSON 或中文
//    严重低估真实 Token，未触发压缩就撞上 HTTP 413
const rough = JSON.stringify(messages).length / 4;`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '窗口不能吃满才压缩，输出上限也不能一律设成模型最大值',
        text: '触发压缩的阈值必须先扣除生成摘要所需的输出预留，再减去一段安全缓冲，否则单步多个工具连续返回就会直接越过窗口。同时 max_output_tokens 并不是“填大点反正没写满不扣费”：推理服务端会根据请求声明的上限提前预留显存与并发槽位（Slot Capacity），人人都填模型最大值会造成严重的资源浪费。',
      },
      {
        label: '严格分离“当前窗口占用”与“整场任务累计消耗”',
        text: '上下文压缩只能把当前窗口占用从 170K 降回 35K，前面已经花掉的 API 额度并不会退回。这两个数字必须分开统计，否则任务总预算会因为上下文压缩而被变相清零。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: 'tokenCountWithEstimation 锚点估算 + 分级缓冲阈值 + 跨压缩预算结转',
    points: [
      {
        label: 'tokenCountWithEstimation：分档折算并扣减剪裁释放量',
        text: '从消息末尾向前找最近一条带 usage 的回复，并向前跨越同 message.id 的分裂记录；对其后的新增消息，普通自然语言按约 4 字符折算 1 Token，代码与密集 JSON 符号按更保守的 2 字符折算 1 Token。若本轮已在本地做过历史剪裁，还要在结果中减去已释放的 Token（snipTokensFreed）——因为上一轮 usage 反映的还是剪裁前的旧窗口大小，不扣减会导致误触发全量压缩。',
      },
      {
        label: '压缩触发阈值：有效窗口扣摘要预留，再按窗口大小分级留缓冲',
        text: '有效窗口 = 总窗口 − min(模型最大输出, 20,000)（20,000 基于线上 p99.99 摘要长度 17,387 Token 设定），触发线 = 有效窗口 − 安全缓冲（常规 200K 窗口留 13,000，400K 以上留 30,000，800K 以上留 50,000），在 200K 窗口下约 167K~179K（83.5%~89.5%）触发压缩，并在触发线前 20,000 Token 提前向界面发出容量警告。',
      },
      {
        label: '默认申请 8,000 输出上限，截断时自动升至 64,000 重试',
        text: 'Claude Code 统计线上数据发现 99% 的输出不足 4,911 Token，因此在启用输出槽位控制时==默认只申请 8,000 Token 输出上限；只有当写长文件真正因 max_tokens 截断时，才自动提升至 64,000 干净重发一次==（未开启槽位控制时则按模型默认上限，如 Opus 4.6 为 64K、Sonnet 4.6 为 32K）。',
      },
      {
        label: '压缩前捕获已用上下文，从剩余任务预算中扣除',
        text: '每次压缩前捕获当前已消耗的上下文 Token，并在压缩后从剩余任务预算（taskBudgetRemaining）中扣除，防止任务总预算因压缩而被清零；外层同时设有总费用上限与最大轮次上限。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: 'token-meter 统一估算 + 保守双上限公式 + 容量与账单模块解耦',
    points: [
      {
        label: 'token-meter：前缀未变才沿用上次 usage 锚点',
        text: '由统一的用量统计模块 token-meter 负责计算：先核对本轮系统提示词与工具列表是否发生变更，仅在未变更时才直接拿上一次服务端返回的精确用量作为基准，再加上新增消息的本地估算值。',
      },
      {
        label: '触发阈值取双上限中的较小者',
        text: '默认阈值公式为 floor(min(总窗口 × 80%, 总窗口 − 输出预留 − 65,536))：1M 窗口按 80% 在 800K 处触发，200K 窗口（8K 输出）按后者在约 126K 处触发，既保证大窗口有充足余量，也保证小窗口留出至少 64K 缓冲应对单步连续多工具返回。收到模型上下文超限报错或切换到更小窗口的模型时，同样会触发。',
      },
      {
        label: '窗口占用与累计账单分属两个模块',
        text: '窗口容量估算只服务于“要不要压缩”的决策；整场会话累计花了多少 Token 和费用，由独立的统计模块分开记录，避免把“历史累计花费”和“当前窗口占用”混在一起。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '估算方式两家一致；差别在阈值保守程度与预算管理的颗粒度',
    summary:
      '两套系统都用服务端 usage 做锚点，区别在于：Claude Code 按窗口大小分级设缓冲，并把任务预算跨压缩结转，适合单会话长任务；DeepSeek Harness 用 80% 与固定 64K 缓冲两个上限取小，并把窗口估算与账单拆成独立模块，适合多模型、多窗口大小切换的平台场景。自研时最少要做到：用 usage 锚点估算、扣除输出与摘要预留、窗口占用与累计花费分开记。',
  },
];

/* ==========================================================================
   7.4 Pre-Request Message Normalization & Format Validation
   ========================================================================== */
const MESSAGE_NORMALIZATION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '运行时内存里的会话记录 ≠ 大模型 API 接受的请求协议',
    summary:
      '自研 Agent 上线后最常见的一类崩溃，是在用户点了一次“停止生成”、流式并行执行了几个工具、或者中途切换了一次模型之后，下一轮发请求直接收到大模型 API 返回的 HTTP 400 / 422 格式错误，且之后每发必挂。根源在于运行时内部状态为了支撑界面展示与中断恢复，不可避免会产生违反 API 严格协议的记录：',
    points: [
      {
        label: '五类直接触发 API 400 报错的内部脏状态',
        text: '① 用户中途取消或工具崩溃，留下一条 assistant 的 tool_use 块，后面却没有配对的 tool_result；② 流式并发解析将同一次模型回复拆成了多条具有相同 message.id 的 AssistantMessage，导致连续两条 assistant 消息违反角色交替规则；③ 混入了仅供 UI 显示进度的虚拟消息或延迟工具内部引用块；④ 用户从支持推理思考的模型切到不支持 thinking 块的目标模型，历史里仍残留旧的 thinking / signature 块；⑤ 某张超大图片或 PDF 上一轮已触发体积超限报错，却仍留在历史里每轮重发。',
      },
      {
        label: '每次调模型前统一做一遍规范化，把内部历史收敛为合法序列',
        text: '无论采用哪种实现，规范化都要覆盖同样几件事：按压缩边界截取活跃历史并剔除纯界面消息，合并同一次回复的流式分片，按目标模型能力剥离不兼容的思考块与已报错的媒体块，==最后核验每个 tool_use 都有配对的 tool_result，缺失的补一条合成错误结果==。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="发请求前统一修复配对、合并分片与剥离不兼容块 vs 直接透传内部 messages 数组"
          >
            <CodeCompareRow
              goodTitle="发送前统一做配对与兼容校验"
              goodCode={`export function normalizeForAPI(
  raw: InternalMsg[],
  model: ModelSpec,
) {
  // 1. 取压缩边界后历史，剔除 UI 虚拟消息
  const active = sliceAfterBoundary(raw)
    .filter((m) => !m.isVirtual);
  // 2. 合并同 ID 分裂回复，剥离不兼容块与坏图
  const merged = mergeSplitsAndStrip(active, model);
  // 3. 为孤立 tool_use 补合成错误结果防 400
  return ensureToolResultPairing(merged);
}`}
              badTitle="直接透传内部会话数组"
              badCode={`// ❌ 一旦上一轮用户在工具执行途中取消，
//    末尾留着未配对的 tool_use，此后每轮
//    请求都会稳定触发 HTTP 400 卡死会话
const resp = await llmClient.messages.create({
  model: currentModel,
  system: systemPrompt,
  messages: session.messages,
});`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '内存列表同时服务界面与 API，发请求前集中走 normalizeMessagesForAPI()',
    points: [
      {
        label: '约 380 行的集中防御层（src/utils/messages.ts）',
        text: '先按最新压缩边界（compact_boundary）截取活跃历史，过滤掉 isVirtual 消息与内部 tool_reference 块，把附件消息重排到关联消息之前并将相邻的 <system-reminder> 合并以免打断角色交替；接着合并同 message.id 的分裂 AssistantMessage，按目标模型能力剥离不支持的 thinking 块，以及 errorToBlockTypes 记录的已报错超限媒体块（后续轮次自动剥离，不再每轮重发）；==最后扫描全部工具调用配对，为缺失返回值的孤立 tool_use 自动补上合成错误 tool_result==。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '从事件日志投影生成请求，未落盘的调用直接丢弃，输出结果只读冻结',
    points: [
      {
        label: 'deriveMessages()：只投影 5 类标准对话事件',
        text: '底层日志虽然记录了回合启停、请求头、失败重试（assistant/attempt）与压缩审计等十几类事件，但发请求前由 session.deriveMessages() 仅提取 5 类标准对话事件（system / developer / user / assistant / tool_result）并套用摘要替换规则，控制与审计记录天然不会混入请求。',
      },
      {
        label: 'ToolCallRecovery：未落盘丢弃，已落盘补齐',
        text: '流式回复在调用写入日志之前被取消，直接丢弃这些调用、只保留已经生成的文字；调用已经写入日志后中断，由 ToolCallRecovery 给缺结果的调用补上错误的 tool/result。',
      },
      {
        label: '增量 deepFreeze 递归冻结最终消息',
        text: '生成的消息数组立刻经 WeakSet 增量 deepFreeze 递归冻结为只读，防止后续扩展插件意外篡改“日志记录”与“真实发给模型的内容”之间的一致性。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '内存列表要兼顾界面时选“发送前集中修复”；日志是唯一数据源时选“事件投影”',
    summary:
      'Claude Code 的内部消息同时服务界面展示与 API 请求，不可避免产生脏状态，因此用一个集中防御函数兜底；DeepSeek Harness 把模型可见内容限定为日志里的 5 类事件，从架构上就不让审计记录混入，再用恢复器补齐中断留下的缺口。自研时如果会话数据同时承担界面渲染，建议至少实现配对修复与同 ID 合并这两项。',
  },
];

/* ==========================================================================
   7.5 Tiered Context Compaction (Claude Code L1–L5 / DeepSeek Harness 4 stages)
   ========================================================================== */
const COMPACTION_LADDER_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '为什么不能“每轮删一点”或“快满了直接让模型总结”？排一条由轻到重的压缩阶梯',
    summary:
      '重构任务跑到第 30 轮时，真正占满窗口的往往是早期读过的几十份源码与搜索结果。两种直觉做法在生产环境都会出问题：每轮滑动删除旧工具结果，会反复击穿前缀缓存；快满了就调模型把全文总结一遍，既要额外花钱，又会清空缓存并永久丢失原始细节。因此两套系统都把压缩拆成由轻到重的多个层次：',
    points: [
      {
        label: '省下 8K 旧输出，却击穿后方 100K 热缓存',
        text: '旧工具结果排在对话历史很靠前的位置。如果第 11 轮删掉第 6 轮的结果、第 12 轮又删掉第 7 轮的结果，每次修改位置之后的 100K+ 前缀哈希都会改变，导致每轮前缀缓存全部失效并按全价重算 Prefill。因此，==无模型调用成本的本地清理必须严格配合“缓存冷热状态”与“容量触发阈值”分级执行==（工具刚返回那一刻的单条超大输出落盘细节已在第 08 章 8.6 节拆解，本节聚焦多轮累积后的整场容量治理）。',
      },
      {
        label: '分级原则：能免费清理就不调模型，能保留原文就不做不可逆替换',
        text: '前几级完全不调用模型、零额外费用，可以每轮高频检查：写入前存文件、缓存已冷时本地清理、达到容量阈值后批量裁剪旧输出。只有这些都压不下来，才进入需要调模型写摘要的最后一级，且排序原则变成“能不能撤回、丢不丢原文”。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="未达阈值保缓存、达阈值一次性批量裁剪并重测跳过摘要 vs 每轮滑动删除早期输出"
          >
            <CodeCompareRow
              goodTitle="未达线保缓存，达线裁剪达标跳过摘要"
              goodCode={`// ✅ 未达阈值一字不改，完整保住前缀缓存
if (estimateTokens(messages) >= threshold) {
  messages = pruneLargeOldToolResults(messages, {
    minChars: 8_192,
    headChars: 4_096,
    tailChars: 1_024,
  });
  // ✅ 降回阈值内就直接省掉全量模型摘要！
  if (estimateTokens(messages) < threshold) {
    return messages;
  }
  return await runFullSummaryCompaction(messages);
}`}
              badTitle="每轮滑动清空早期工具结果"
              badCode={`// ❌ 每轮都在历史靠前位置新改一条旧消息：
//    第 6 轮改第 1 轮 → 前缀缓存全废
//    第 7 轮改第 2 轮 → 前缀缓存又全废
//    结果：整场会话缓存命中率跌至接近 0%
messages = clearToolResultsOlderThan(messages, {
  keepRecent: 5,
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '走到全量摘要时的两道关：切分不劈开工具配对，摘要请求不另起新 System Prompt',
        text: '全量摘要必须逐字保留末尾近期对话，并始终保护首条系统消息不进入压缩区；==切分起点若恰好落在 assistant(tool_use) 与其配对的 tool_result 之间，必须自动前移切分点==，否则保留区开头出现孤立的 tool_result 会让下一轮请求直接报 400。另外，许多教程写摘要时会新建请求：System: "你是对话摘要助手" + User: "请总结以下 15 万字..."，开头 System Prompt 一变，这 15 万字完全无法命中已有前缀缓存，只能全价重算。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="原样回放会话前缀命中热缓存 + 配对边界校验 vs 另起新 System Prompt + 硬切条数"
          >
            <CodeCompareRow
              goodTitle="回放前缀命中热缓存 + 配对边界校验"
              goodCode={`// ✅ 1. 保留近 16% 原文且不拆散工具配对
const cut = findBalancedCutIndex(messages, 0.16);
const prefix = messages.slice(0, cut);

// ✅ 2. 原样保持会话前缀，仅末尾加摘要指令
const summaryResp = await callModel({
  system: currentSessionSystem,
  tools: currentSessionTools,
  messages: [
    ...prefix,
    { role: 'user', content: SUMMARY_PROMPT },
  ],
});`}
              badTitle="另起新提示词重算 + 固定条数硬切"
              badCode={`// ❌ 1. 硬切易劈开 tool_use 留孤立结果报 400
const toSummarize = messages.slice(0, -10);

// ❌ 2. 换掉 System Prompt 后十几万字前缀
//    完全无法命中热缓存，100% 全价重算
const summaryResp = await callModel({
  system: '你是对话摘要助手，请总结下文。',
  messages: [
    { role: 'user', content: dump(toSummarize) },
  ],
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '摘要质量：禁止调用工具，先分析再总结，入库前剥离草稿',
        text: '现场生成编码会话摘要时，模型很容易习惯性尝试调用工具看文件而导致无摘要输出，所以摘要请求要明确禁用工具；再让模型先按时间顺序梳理全过程，然后按固定结构输出正式摘要，写入上下文前剥离分析草稿只保留结论——既利用思维链保证准确度，又不让草稿占用后续上下文。',
      },
    ],
  },
  {
    tag: 'Claude Code · 五级压缩 L1～L3',
    tone: 'claude',
    heading: '每次发请求前按 L1 → L5 顺序执行；前三级不调用模型，公开版日常运行 L1 与 L3',
    summary:
      '这五级不是五个并列开关：前三级（L1～L3）完全不调用模型、零额外费用，因此可以每轮高频检查；L4 与 L5 都要调模型写摘要，排序原则切换为“能不能撤回、丢不丢原文”。其中 L2、L4 以及五级之外的超长报错应急恢复受内部开关控制，打包对外发布版时相关代码会被剔除。',
    points: [
      {
        label: 'L1 · 超大工具结果存文件（公开版 · 零费用 · 可随时回读）',
        text: '默认单条结果超过 50,000 字符，或同一条用户消息内多个并发结果合计超过 200,000 字符，就把完整原文存到本地会话目录，上下文里只留文件路径和前 2,000 字节预览，模型需要时调 Read 读取。同时用 ContentReplacementState 持久化每次替换的精确占位文本，恢复会话或 Fork 子 Agent 时直接查表填回，保证历史前缀逐字节不变。',
      },
      {
        label: 'L2 · 历史消息剪裁 History Snip（仅内部版）',
        text: '五级中唯一配了独立裁剪工具（SnipTool）、让模型自己决定“哪些探索过程以后不用再看了”的一级。发请求前把被标记的消息从发送列表中隐藏，本地完整历史不动。这里有一个很细的工程坑：上一条回复返回的精确用量统计的还是剪裁之前的较大上下文，所以必须把本次省出来的估算 Token（snipTokensFreed）传给 L5 做扣减，否则 L5 会按偏高的旧数字过早触发全量压缩。',
      },
      {
        label: 'L3 · 路径 A：缓存已过期，直接本地换成简短提示（公开版，由配置开关控制）',
        text: '用户离开一段时间后回来，距上一条模型回复超过空闲阈值（开启后默认 60 分钟，此时服务端缓存必然已过期、整段前缀本来就得重算），系统在发请求前直接把文件读写、Shell、Grep、Glob、网页抓取等 8 类工具的早期结果替换成 [Old tool result content cleared]，只保留最近 5 条；闲置超过 1 小时后还会把历史 thinking 块收紧为仅保留最近 1 轮。既不花模型调用费，也顺带减少了这次重建缓存的写入量。',
      },
      {
        label: 'L3 · 路径 B：缓存仍热，本地不动，让服务端按编号删除（内部版 cache_edits）',
        text: '活跃对话期间缓存还是热的，本地消息必须一字不改、照常全发。热路径给每条旧工具结果标上编号，并在请求里附带 cache_edits 删除指令，告诉服务端“在已有热缓存里按编号删掉这些旧正文”，且后续每轮都要在原位置继续重发这些指令以保持一致。客户端照样全发并不浪费——网络传几十 KB 文本几乎不花钱，它省的是上下文窗口占用和服务端重算 100K+ KV Cache 的昂贵算力。路径 A 与路径 B 互斥，缓存已过期时优先走 A。',
      },
      {
        label: 'L3 · 路径 C：交给服务端按规则自动清理（context_management，仅部分内部用户）',
        text: '客户端完全不动消息，改为在请求里声明服务端清理规则。但服务端清理旧工具结果会打断受影响的缓存前缀，带来一次重新计算缓存的费用，因此硬性规定输入超过 180,000 Token 时单次至少清出 140,000 Token（目标压回 40,000），避免省一点空间却赔掉整段重算费。相比之下，保留思考块本身不会破坏缓存，所以默认全部保留。',
      },
    ],
  },
  {
    tag: 'Claude Code · 五级压缩 L4～L5',
    tone: 'claude',
    heading: 'L4 局部折叠兼任超长报错第一道救援，L5 自动全量压缩作为最后手段',
    points: [
      {
        label: 'L4 · 上下文局部折叠 Context Collapse（仅内部版 · 可撤回）',
        text: '类似数据库的只读视图：把“提前写好摘要（花钱）”和“正式盖住原文（损失细节）”拆成两步，原始聊天记录完整留在底层不删，发请求前才按需要把提前写好的短摘要叠到临时发给模型的列表里，所以随时可以撤回。上下文占用升至有效窗口约 90% 时开始把暂存的折叠逐份启用，一旦降回安全区间就立刻停止；增长过快到约 95% 仍跟不上，就暂停当前请求等后台补做。',
      },
      {
        label: '为什么 L4 活跃时要暂停 L5',
        text: 'L5 的触发点（约 93%）正好夹在 L4 的 90% 和 95% 之间。如果不加协调，L5 会抢在 L4 之前把整段历史压成一份较粗的总摘要，直接覆盖 L4 按段保留的细节。因此==只要 L4 处于活跃状态，就会自动暂停 L5==。',
      },
      {
        label: 'L5 · 自动全量压缩 Autocompact：五项条件同时满足才触发（公开版）',
        text: '必须同时满足：当前不是负责压缩的子 Agent 自己在运行（防止自己压缩自己陷入死循环）、未关闭自动压缩、未开启“仅超限时才压缩”模式、L4 折叠未接管当前上下文，且扣掉 L2 释放量后的估算用量达到触发线（阈值公式见 7.3 节）。',
      },
      {
        label: 'L5 · 5a 优先复用本会话笔记；5b 无笔记时无工具子 Agent 写 9 段摘要',
        text: '开启会话笔记压缩时，先读取后台持续维护的 summary.md 直接替换早期历史，省去压缩时刻的模型调用：后台在会话满 10,000 Token 后初始化，之后每增长 5,000 Token 且累计满 3 次工具调用才更新一次；文件路径带会话 ID，只在本会话有效，与跨会话长期记忆 MEMORY.md 完全独立；末尾保留 10,000～40,000 Token 且至少 5 条文本消息的原文，切分位置自动前移以免拆散工具配对与同一回复里的思考块。笔记未开启或仍为空模板时，单独启动一个不带任何工具的子 Agent：先在 <analysis> 草稿里按时间顺序梳理，再按固定 9 段输出 <summary>（用户核心诉求、关键技术概念、涉及文件与代码、报错与修复、排查进展、全部用户原话、待办、压缩前正在做的工作、下一步），==写入前 formatCompactSummary() 剥离草稿只保留结论==。若摘要请求本身也超长，按轮次从头部丢弃最旧对话重试；自动压缩连续失败 3 次就停止再试（见 7.7 节）。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码模式"
            badgeTone="claude"
            label="formatCompactSummary()：剥离 <analysis> 草稿，只保留 9 段结构化结论"
          >
            <MarkdownCodeBlock
              title="src/services/compact/prompt.ts（摘要提纯）"
              language="ts"
              code={`// 摘要提示词开头先用 NO_TOOLS_PREAMBLE 强禁调用工具，
// 再要求先写 <analysis> 草稿、后出 9 段 <summary>。
// 写入上下文前只保留 <summary>，草稿不占后续窗口：
export function formatCompactSummary(rawModelOutput: string): string {
  const withoutAnalysis = rawModelOutput.replace(/<analysis>[\\s\\S]*?<\\/analysis>/gi, '');
  const match = withoutAnalysis.match(/<summary>([\\s\\S]*?)<\\/summary>/i);
  return (match ? match[1] : withoutAnalysis).trim();
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 四级压缩',
    tone: 'deepseek',
    heading: '未达阈值保持历史不动：写前存文件 → 查阈值 → 免费裁剪 → 复用热缓存写摘要',
    summary:
      '因为 DeepSeek 使用服务端自动前缀缓存、客户端无法局部编辑热缓存，所以策略非常明确：没到容量阈值之前绝不改动旧历史，用几个独立插件按顺序逐级接管。',
    points: [
      {
        label: '第 1 级 · spill-policy：写进历史前先截断超大结果并存文件',
        text: '工具执行完、结果写进会话历史之前就按大小处理：先留出说明文字占用的 Token，再把剩余额度对半分给开头和结尾（日志开头通常是环境与首个报错，结尾通常是最终结果与报错堆栈，留头留尾最容易保住关键线索），中间省略并把完整原文存成本地文件，附路径供模型用 read 或 grep 按需读取。read 工具本身不受此限（避免越读越截），代码调用（PTC）脚本仍能拿到完整数据，且全程不改动旧历史，对前缀缓存零影响。',
      },
      {
        label: '第 2 级 · 容量阈值检查',
        text: '触发阈值默认为 floor(min(总窗口 × 80%, 总窗口 − 输出预留 − 65,536))。只要当前占用还没到这条线，系统保持历史一字不动，充分复用前缀缓存；只有达到阈值、接口报上下文超限，或者切换到了更小窗口的模型时，才启动后面的压缩插件。',
      },
      {
        label: '第 3 级 · tool-result-pruner 与 image-offload：无模型费用的旧结果裁剪与旧图片替换',
        text: '先由 tool-result-pruner 扫描当前发给模型的历史里超过 8,192 字符的旧工具输出，统一裁剪为「前 4,096 字符 + 省略标记 + 后 1,024 字符」（图片不计字数、原样保留），完整原文仍保留在底层日志里；==裁剪后立刻重测用量，如果已经降回阈值以下，就直接跳过后面的模型摘要，不花额外调用费==。另外，多模态对话里的历史图片总大小超限时，image-offload 会按时间把最早的若干张图替换成带附件 ID 与只读路径的占位文本（模型想再看可调 read_image），且不占用正常重试次数，立即重发。',
      },
      {
        label: '第 4 级 · compaction-basic：原样回放前缀写摘要，切小窗口时请旧模型代写',
        text: '裁剪后仍超阈值，才调用模型写摘要。默认逐字保留近期 (总窗口 − 输出预留) × 16% 预算的对话，节点 0 永不进入压缩选区；允许切进一个长 Turn 的内部（压掉前 25 步），但选区两端必须通过 toolPairingBalancedBefore / After 校验，绝不能把 assistant(tool_call) 压进摘要却把配对的 tool/result 留在外面。发起摘要时不换新系统提示词，而是把会话第 0 条系统消息、工具定义和待压缩历史一字不差地照常发一遍，只在末尾加一句“请总结上面的对话”，前面十几万字直接命中热前缀 KV Cache。',
      },
      {
        label: '压缩锁与跨模型代写',
        text: '调用摘要模型之前，先同步写入 compaction/start 作为唯一持久锁，自动压缩与手动 /compact 共用同一把锁不会撞车。如果用户先在 1M 窗口大模型里聊了 15 万字，突然切到 64K 窗口小模型，新模型连待压缩的历史本身都装不下，这时通过 compactionAnsweredRoute 找到上一次真正成功应答的模型，==先请原来的大窗口模型把历史压进 64K 以内，再交给新模型继续对话==。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '服务端能局部编辑热缓存才选“就地删除”；否则选“未达线不动、达线批量裁剪”',
    summary:
      'Claude Code 面对 Anthropic 的显式缓存接口，把重点放在更细的分级与可撤回：缓存已冷就本地清理，缓存仍热则靠 cache_edits 或折叠视图避免击穿；DeepSeek Harness 面对无法局部编辑的自动前缀缓存，选择“写前存文件、达阈值一次性免费裁剪、裁剪后重测、最后才写摘要”。自研系统先把通用三级做扎实，即可拦住大部分早期爆窗与缓存击穿；只有裁剪完仍超过阈值，才需要实现全量摘要。',
  },
];

/* ==========================================================================
   7.6 Post-Compaction Context Restoration
   ========================================================================== */
const SUMMARY_MECHANICS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '摘要写完不等于结束：模型刚压缩完就可能忘了自己正在改哪几个文件',
    summary:
      '全量压缩把早期历史换成了几段文字，但模型刚才读到的文件原文、已加载的技能说明、当前计划都随着旧消息一起被压掉了。如果压缩完直接继续，模型要么重新调 Read 把文件再读一遍，要么凭摘要里的描述凭空改代码。压缩后的衔接要解决三件事：',
    points: [
      {
        label: '补回继续工作所需的状态',
        text: '压缩完成后，把最近读过的几个活跃文件、已激活技能与当前计划状态作为附件重新注入上下文，让模型接着往下做时手里有最新原文。',
      },
      {
        label: '持久化压缩边界，重启后仍能接上',
        text: '压缩边界必须写进会话存储，重启恢复时才知道“边界之前的消息已经被摘要覆盖”，不会把旧消息和摘要同时发给模型，也不会丢掉保留的尾部。',
      },
      {
        label: '清理依赖旧消息的内部状态，防止污染下一轮',
        text: '压缩前累积的微压缩记录、折叠状态、提示词分段缓存等内部状态，都是针对旧消息的；压缩后必须统一重置，否则下一轮可能引用已经不存在的消息。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="压缩后补回活跃文件并清理旧状态 vs 只替换消息就继续"
          >
            <CodeCompareRow
              goodTitle="压缩后补回状态并清理旧缓存"
              goodCode={`// ✅ 1. 写入压缩边界与摘要
session.commitCompaction(summary, cutIdx);

// ✅ 2. 补回最近正在读改的活跃文件
const restored = getMostRecentReadFiles(
  readFileState,
  { maxFiles: 5, maxTokensPerFile: 5_000 },
);
session.appendAttachments(restored);

// ✅ 3. 清空依赖旧消息的内部状态
session.resetPostCompactState();`}
              badTitle="只替换消息就继续下一轮"
              badCode={`// ❌ 摘要替换了早期历史，但：
//    模型手里没有刚改过的文件原文，
//    只能重新 Read 或凭摘要描述盲改，
//    旧的折叠与分段缓存还指向已不存在的消息
messages = [summaryMessage, ...tail];
return callModel({ system, tools, messages });`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '写入压缩边界，主动补回最近 5 个文件、技能与计划，再统一清理内部旧状态',
    points: [
      {
        label: '用 compact_boundary 标记边界，请求只取边界之后的消息',
        text: '压缩时在 JSONL 里写入 compact_boundary 和一条摘要，已经写下的旧消息不删；之后每次请求通过 getMessagesAfterCompactBoundary() 只把摘要和保留的尾部发给模型。重启恢复时沿 parentUuid 从最新消息往回走，compact_boundary 的 parentUuid 为空，链停在边界（详见第 06 章 6.3 节）。',
      },
      {
        label: '补回最近 5 个文件、已激活技能、计划状态与工具增量',
        text: '主压缩流程完成后，立即从已读文件缓存（readFileState）中挑出==最近访问过的最多 5 个文件（每个上限 5,000 Token）、已激活技能全文（总预算 25,000 Token）、当前计划状态==，重新作为附件注入；压缩把之前的延迟工具、Agent 列表与 MCP 指令的增量通告一并压掉了，所以也要从当前状态重新生成。',
      },
      {
        label: 'runPostCompactCleanup() 统一重置旧状态',
        text: '紧接着由 runPostCompactCleanup() 统一清空旧的微压缩记录、上下文折叠状态与系统提示词分段缓存，让下一轮从干净状态开始。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码模式"
            badgeTone="claude"
            label="压缩后重新注入最近 5 个活跃文件与已激活技能"
          >
            <MarkdownCodeBlock
              title="src/services/compact/compact.ts（上下文恢复）"
              language="ts"
              code={`// 压缩后立即补回最近正在读改的活跃文件与已加载技能，
// 避免模型重复调 Read 工具
const restoredFiles = getMostRecentReadFiles(readFileState, {
  maxFiles: 5,               // POST_COMPACT_MAX_FILES_TO_RESTORE
  maxTokensPerFile: 5_000,   // POST_COMPACT_MAX_TOKENS_PER_FILE
});
const restoredSkills = getActiveSkillsWithinBudget({
  totalTokenBudget: 25_000,  // POST_COMPACT_SKILLS_TOKEN_BUDGET
});`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '日志只追加，模型读摘要、界面读原文；下一轮把末尾增量声明合并回第 0 条',
    points: [
      {
        label: '追加替换区间，不删改底层旧日志',
        text: '压缩结果通过 Surface replace 追加一条区间替换记录（标明用摘要替换掉哪几条旧消息），底层 .jsonl.zstd 只追加不改旧行，严守“凡模型可见，必先写入日志”。',
      },
      {
        label: '一份日志，两种读法',
        text: '发给模型时由 deriveMessages() 套用替换并设为只读，模型读到的是“摘要 + 近 16% 原文”；界面则直接读取所有新增原文，用户往上翻历史依然完整。关掉再打开后仍从完整日志重算，界面翻得到原文，模型继续套用替换（衔接第 06 章 6.3 节）。',
      },
      {
        label: '压缩后的下一次请求，把末尾零散的增量 system 合并回第 0 条',
        text: '7.2 节提到，中途变更只在对话末尾追加 system 更新声明，不改第 0 条。等到压缩发生，反正本来就要重建缓存前缀，系统在压缩后的下一次模型请求时，把末尾这些零散声明清空，把当前所有活跃分段合并写回一条全新的、干净的第 0 条 system/message。',
      },
      {
        label: '写 compaction/end 释放锁，崩溃后旧锁自动作废',
        text: '摘要生成并确认比原文更短后，追加 compaction/summary 与替换用的 user/message，最后写 compaction/end 释放压缩锁。万一半路断电，重启后遇到更新的 session/end-seed，会将旧的未闭合锁视为过期作废，不会把恢复后的会话永久卡死。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '单机编码连贯体验选“补回文件与技能”；多端协作与可追溯选“日志只追加 + 双视图”',
    summary:
      '压缩后的衔接本质上是在“继续工作的连贯性”和“可追溯性”之间做平衡。Claude Code 重点保住单机编码的连续体验：压缩完主动把最近读过的文件和技能重新注入；DeepSeek Harness 重点保住多端协作的可追溯性：底层日志只追加，模型与界面从同一份日志分别读取，用户历史完整保留。自研时最少要做到持久化压缩边界，并补回压缩前正在编辑的文件。',
  },
];

/* ==========================================================================
   7.7 Overflow Recovery, Circuit Breakers & Loop Cost Guards
   ========================================================================== */
const COST_GUARDS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '通用做法',
    tone: 'accent',
    heading: '单步大结果冲破阈值报 HTTP 413，或者自动压缩连续失败停不下来怎么办？',
    summary:
      '主动压缩在发请求前靠估算触发，但线上仍会遇到“当前已用 80%，一条刚达不到落盘线的新结果一步把总长度推过 100% 窗口上限”的突发情况，直接收到服务端的上下文超长错误（HTTP 413 / prompt_too_long / CONTEXT_WINDOW_EXCEEDED）。无人值守任务必须同时配齐三道兜底：',
    points: [
      {
        label: '第 1 道 · 内部拦住 413，触发应急压缩后重试',
        text: '主循环收到 413 时不能直接把错误事件推给前端界面或 SDK 调用方（否则外部客户端看到 error 会立刻终止会话），必须先在循环内部拦住错误并触发应急压缩后重试，并且校验压缩后消息确实变短才允许重发。如果历史极端膨胀导致==摘要请求本身也触发 413==，要按轮次从开头丢弃最旧对话缩小输入再重试。',
      },
      {
        label: '第 2 道 · 给自动压缩加上连续失败熔断器',
        text: '如果上下文里卡着无法压缩的超大单轮内容导致自动压缩失败，没有熔断器的主循环会在下一轮再次检测到超阈值、再次发起摘要模型调用，把费用持续烧掉。连续失败达到上限就应立即停止自动压缩并明确报错退出。',
      },
      {
        label: '第 3 道 · 控制循环空转与总成本',
        text: '模型陷入死循环时，往往会用完全相同的参数反复调用同一个失败的工具；外部网络请求或抓取工具无响应时，会把整场对话卡死。需要同时具备重复调用检测、慢工具限时取消，以及会话级的总费用与轮次硬上限。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '先折叠后应急压缩、3 次失败熔断，外层用总金额与轮次上限强制停止',
    points: [
      {
        label: '413 两阶段恢复 + 摘要请求头部丢弃重试（≤3 次）',
        text: '主循环先把 413 错误留在内部不外抛：第一阶段把局部折叠暂存区里剩下的折叠一次性全部启用并重试；仍不够或未开启折叠时，第二阶段触发应急全量压缩（Reactive Compact）；两步都失败才把错误返回给用户。如果摘要请求本身也触发 413，会通过 truncateHeadForPTLRetry() 按完整 API 轮次从开头丢弃最旧对话缩小输入，最多重试 3 次。这两阶段恢复属于内部开关特性。',
      },
      {
        label: '连续失败 3 次熔断（附真实线上数据）',
        text: 'Claude Code 源码记录了上线熔断器前的真实生产数据：==曾有 1,279 个线上会话连续压缩失败超过 50 次（最高达 3,272 次），每天白白浪费约 25 万次 API 调用==。修复后设置 MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3，连续失败 3 次立即熔断停止自动压缩。',
        example: (
          <CodeExampleFold
            badge="运行期保护代码"
            badgeTone="claude"
            label="连续 3 次压缩失败熔断器 + 校验压缩确实生效才允许重试"
          >
            <MarkdownCodeBlock
              title="自动压缩熔断与有效缩减校验（防止无限重试消耗额度）"
              language="ts"
              code={`const MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3;

if (consecutiveCompactFailures >= MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES) {
  // ✅ 连续失败达 3 次立即熔断，不再每轮反复调用摘要模型浪费 API 费用
  return { compacted: false, circuitBroken: true };
}

const beforeTokens = estimateTokens(messages);
const result = await tryRunCompaction(messages);
if (!result.ok || estimateTokens(result.messages) >= beforeTokens) {
  // ✅ 压缩失败，或生成的摘要并未让上下文真正变短 → 计入失败次数并拒绝盲目重发
  consecutiveCompactFailures += 1;
  return { compacted: false, circuitBroken: false };
}
consecutiveCompactFailures = 0;`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '外层总金额与轮次上限，输出截断有限重试',
        text: '外层同时设有总费用上限（maxBudgetUsd）和最大轮次上限（maxTurns），达到即强制停止；输出被截断时，先把单次输出上限从 8,000 调高到 64,000 重试一次，否则插入续写提示让模型从断开处接着输出，最多 3 次。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '错误交给压缩插件处理并校验变短，重复调用与超时由独立守卫插件负责',
    points: [
      {
        label: 'agent/request-error 触发压缩，必须确认压缩后确实变短',
        text: '请求报上下文超限后，错误交给 agent/request-error 事件处理：压缩插件（compaction-basic）必须确认压缩后的上下文确实变短，才允许自动重发；压缩摘要若未比原文更短则视为无效，拒绝提交重试，避免陷入反复压缩的死循环。',
      },
      {
        label: 'repeat-tool-reminder：相同参数连调第 3、5、8 次注入提醒',
        text: '对工具入参做深度 JSON 键排序后比对，在连续第 3、5、8 次重复调用时向末尾注入提醒消息（不修改旧历史、不破坏前缀缓存，也不粗暴抛错中断任务），引导模型检查前次结果或换方案。为贴合真实生产场景，它还做了两项防漏防误判设计：==① 忽略中间穿插的 todo_write、update_goal 等记录类工具（防止“查日志 → 记待办 → 查同一日志”绕过连续计数）；② 遇到 wait_agent、job_output、ask_user_question 等正常轮询等待工具成功时自动清零计数==。',
        example: (
          <CodeExampleFold
            badge="DSH 源码模式"
            badgeTone="deepseek"
            label="repeat-tool-reminder：深度键排序比对 + 穿透记笔记工具 + 放行正常等待"
          >
            <MarkdownCodeBlock
              title="packages/guard/repeat-tool-reminder（防重复调用空转）"
              language="ts"
              code={`function onPostToolExecute(call: ToolCall, result: ToolExecResult, state: RepeatState) {
  // 1. 先检查正常轮询等待工具（仅在调用成功时重置计数；失败的等待照常计入重复检测）
  if (result.ok && RESTART_AFTER_TOOLS.has(call.name)) {
    state.reset();
    return;
  }
  // 2. 记录进度类工具对检测链透明（既不增加重复计数、也不打断清零，防穿插记笔记绕过检测）
  if (EXCLUDED_TOOLS.has(call.name)) return; // todo_write / team_task_update / update_goal

  // 3. 参数对象深度按 key 排序后生成完整签名；第 3 次温和提醒，第 5/8 次附截断至 500 字的参数详情
  const canonicalArgs = canonicalJsonStringify(call.args);
  const count = state.recordAndCount(\`\${call.name}:\${canonicalArgs}\`);
  if (count === 3 || count === 5 || count === 8) {
    const preview = canonicalArgs.length > 500 ? \`\${canonicalArgs.slice(0, 500)}…\` : canonicalArgs;
    injectTrailingSystemReminder(\`工具 \${call.name} 已用相同参数连续调用 \${count} 次 (\${preview})，请核对前次结果并更换方案。\`);
  }
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: 'timeout-policy：按工具声明的 timeoutMs 限时取消',
        text: '仅对显式声明了 timeoutMs 的工具（如 web_fetch 默认 30 秒，本地常规 bash / read 不乱设硬掐时间）挂载派生取消信号，超时后等待清理停稳并返回清晰的 TOOL_TIMEOUT 提示，让模型自主切换方案；这是协作式超时，依赖工具本身响应取消信号。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '一体化主循环靠“内部拦截 + 熔断 + 外层上限”；插件化底座靠“独立守卫插件”',
    summary:
      'Claude Code 把应急恢复与熔断写进主循环内部，并在最外层设置金额与轮次硬上限；DeepSeek Harness 把重复调用检测与超时做成可独立开关的守卫插件，对旧历史零修改，便于按部署场景调整阈值。自研时建议至少具备：413 内部拦截并校验压缩有效、自动压缩连续失败熔断、会话级总预算上限这三项。',
  },
];

const COMPLETE_CONTEXT_PIPELINE_CODE = `// 综合串联本章 7.1 ~ 7.7 核心机制的生产级单步上下文准备骨架（运行在宿主主循环每次调模型之前）
export async function prepareContextForModelCall(session: AgentSession, model: ModelSpec) {
  // 1. [7.1 & 7.2] 固定前缀与启动快照：静态 system 与排序后的 tools 全程不变，保证前缀缓存命中
  const tools = session.getOrderedTools();
  const system = session.getLockedStaticSystemPrompt(); // 严禁拼入当前时间、cwd 等动态变量

  // 2. [7.3] 计算有效窗口预算，并用“最近一次服务端 usage 锚点 + 增量字符折算”零网络开销估算当前用量
  const maxOutputTokens = session.isOutputEscalated ? 64_000 : 8_000; // 默认 8K，截断再升至 64K
  const reservedForSummary = Math.min(maxOutputTokens, 20_000);
  const compactThreshold = model.contextWindow - reservedForSummary - 13_000;

  let activeMessages = session.getMessagesAfterCompactBoundary();
  let estimatedTokens = estimateContextTokens(activeMessages);

  // 3. [7.5] 空闲回来缓存本已过期时，趁重建前缀先在本地清理早期旧工具输出（零模型调用费）
  if (session.isPromptCacheExpired()) {
    activeMessages = clearColdOldToolResults(activeMessages, { keepRecent: 5 });
    estimatedTokens = estimateContextTokens(activeMessages);
  }

  // 4. [7.5 压缩 -> 7.6 恢复 -> 7.7 熔断] 达到压缩阈值：先跑零费用旧结果裁剪，仍超限再走带熔断保护的全量摘要
  if (estimatedTokens >= compactThreshold) {
    activeMessages = pruneLargeOldToolResults(activeMessages, {
      minChars: 8_192,
      headChars: 4_096,
      tailChars: 1_024,
    });
    estimatedTokens = estimateContextTokens(activeMessages);

    // 免费裁剪后若仍超阈值，且未触发“连续失败 3 次”熔断器，则执行全量结构化摘要
    if (estimatedTokens >= compactThreshold && session.compactFailures < 3) {
      const cutIdx = findToolPairingBalancedCutIndex(activeMessages, { keepTailRatio: 0.16 });
      // 原样回放当前会话前缀并在末尾追加摘要指令，让十几万字输入直接命中热 KV Cache
      const rawSummary = await summarizeReusingHotPrefix(system, tools, activeMessages.slice(0, cutIdx));
      const cleanSummary = stripAnalysisScratchpad(rawSummary); // 剥离 <analysis> 草稿只留 9 段结论

      if (cleanSummary && isShorterThanOriginal(cleanSummary, activeMessages.slice(0, cutIdx))) {
        // 跨压缩结转扣减已消耗预算，写入压缩边界并自动补回最近访问的最多 5 个活跃文件与已激活技能
        session.deductConsumedTokensBeforeCompact(estimatedTokens);
        activeMessages = session.commitCompactionAndRestoreRecentFiles(cleanSummary, cutIdx, { maxFiles: 5 });
        session.compactFailures = 0;
      } else {
        session.compactFailures += 1; // 失败或未有效缩短则累计失败次数，满 3 次自动熔断
      }
    }
  }

  // 5. [7.1 & 7.4] 追加本轮增量 <system-reminder>，执行发送前消息规范化（合并分片 + 补齐孤立 tool_use + 只读冻结）
  const withReminders = appendPendingSystemReminders(activeMessages, session.consumeContextDeltas());
  const normalizedMessages = deepFreeze(normalizeForAPI(withReminders, model));

  return { system, tools, messages: normalizedMessages, maxOutputTokens };
}`;

export function P02ContextView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-context-assembly"
        numberLabel="7.1"
        shortLabel="上下文构建与请求结构"
        title="从第 1 轮请求开始：系统提示词、项目指令、环境信息与动态提醒应该如何分层组织？"
        lead="用一条真实长任务串起全章：假设让 Agent 在大型代码库里连续执行 50 轮重构。在讨论缓存与压缩之前，第一步是把每次发给大模型 API 的请求体结构搭对——区分全局固定指令、会话启动快照与按轮追加的动态提醒，既避免易变字段打乱前缀，也防止模型把启动快照误当成实时状态。"
        isFirst
        figure={<ContextAssemblySvg />}
        insights={CONTEXT_ASSEMBLY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-prompt-cache"
        numberLabel="7.2"
        shortLabel="前缀缓存与命中率优化"
        title="多轮对话每步都要重发完整历史，如何维持高前缀缓存命中率、处理中途规则变更并排查意外失效？"
        lead="请求结构分层排好后，进入多轮连续调用。只要本次请求前缀与上一轮逐字节一致，服务端即可直接复用已算好的 KV Cache，使命中部分输入单价降至约 10% 并显著缩短首字延迟（TTFT）。"
        figure={<PromptCacheLayoutSvg />}
        insights={PROMPT_CACHE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-token-budget"
        numberLabel="7.3"
        shortLabel="Token 估算与上下文预算"
        title="不额外调用计数接口，如何准确估算当前 Token 用量，并合理切分输入、输出与安全缓冲预算？"
        lead="在决定何时启动上下文压缩之前，运行时每步都必须算清当前已经占用了多少上下文窗口、还要为模型单次输出与生成摘要预留多少空间，同时将“当前窗口占用”与“整场任务累计消耗”分开统计。"
        figure={<TokenBudgetSvg />}
        insights={TOKEN_BUDGET_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-message-normalization"
        numberLabel="7.4"
        shortLabel="消息规范化与格式校验"
        title="经历流式并发、用户取消或切换模型后，发请求前如何校验并修复消息格式以防 HTTP 400？"
        lead="大模型 API 严格要求角色交替、每个 tool_use 必须紧跟配对的 tool_result，且不允许混入目标模型不支持的思考块或失效媒体块。每次真正发出请求前，都必须通过一道规范化处理把内部记录收敛为合法的 API 消息序列。"
        figure={<MessageNormalizationSvg />}
        insights={MESSAGE_NORMALIZATION_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-progressive-compaction"
        numberLabel="7.5"
        shortLabel="分级压缩与全量摘要"
        title="上下文逼近窗口上限时，如何由轻到重分级压缩：先零费用清理旧工具输出，最后才调用模型写摘要？"
        lead="重构跑到二三十轮时，占满窗口的往往是早期读取的几十份文件与搜索结果。直接调用模型生成全量摘要既花钱又会清空热缓存、丢失原始细节，但每轮随意删改前部旧消息又会击穿后方十万级前缀缓存——所以两套系统都把压缩拆成由轻到重的多级：Claude Code 的 L1～L5 五级，与 DeepSeek Harness 的四级插件。"
        figure={<ProgressiveCompactionSvg />}
        insights={COMPACTION_LADDER_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-post-compact-restore"
        numberLabel="7.6"
        shortLabel="压缩后的上下文恢复"
        title="压缩完成后，如何让模型接着干活：补回刚编辑的文件、技能与状态，并保证重启后能接上？"
        lead="摘要只是几段文字，模型刚读到的文件原文、已加载的技能说明与当前计划都随旧消息一起被压掉了。压缩后的衔接要解决三件事：补回继续工作所需的状态、持久化压缩边界、清理依赖旧消息的内部状态。"
        figure={<SummaryMechanicsSvg />}
        insights={SUMMARY_MECHANICS_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-recovery-and-guards"
        numberLabel="7.7"
        shortLabel="超限恢复、熔断与成本控制"
        title="遇到 HTTP 413 超长报错、自动压缩连续失败或模型重复调用死循环时，生产系统如何兜底？"
        lead="长任务在无人值守运行时仍可能撞上单步大输出越过主动压缩线、不可压缩块导致摘要连续失败、外部慢工具挂死或相同参数反复重试。补齐超限拦截重试、连续失败熔断器与循环控制，整条上下文管线才算真正闭环。"
        figure={<CostGuardsSvg />}
        insights={COST_GUARDS_INSIGHTS}
        footer={
          <div className="space-y-3 pt-1">
            <p
              className="text-[13.5px] leading-[1.78]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <strong style={{ color: 'var(--color-text-primary)' }}>
                自己开发上下文模块时如何把 7.1～7.7 串进主循环？
              </strong>
              下面这段宿主侧参考代码把本章全部关键环节（固定前缀组装、服务端 usage 锚点估算、冷缓存清理与达阈值裁剪、复用热前缀写结构化摘要并重注活跃文件、连续 3 次失败熔断，以及发送前消息配对规范化）串成了每次调用模型前的完整执行流程：
            </p>
            <CodeExampleFold
              badge="完整范本"
              badgeTone="success"
              label="prepareContextForModelCall.ts（串联本章 7 大环节的上下文准备流水线参考代码）"
            >
              <MarkdownCodeBlock
                title="prepareContextForModelCall.ts（生产级单步上下文准备流水线）"
                language="ts"
                caption="整合三层请求组装、usage 锚点估算、冷缓存与阈值裁剪、复用热前缀摘要与活跃文件恢复、3 次失败熔断及发送前配对规范化"
                code={COMPLETE_CONTEXT_PIPELINE_CODE}
              />
            </CodeExampleFold>
          </div>
        }
      />
    </div>
  );
}
