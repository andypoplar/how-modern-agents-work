import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  LongTermMemorySvg,
  MemoryRetrievalSvg,
  SkillDisclosureSvg,
  SkillIsolationPresetSvg,
} from './P05MemorySvgs';

const MEMORY_BOUNDARY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'MEMORY_TYPES 只有四类，MEMORY.md 按 200 行和 25_000 字节截断',
    points: [
      {
        label: 'MEMORY_TYPES',
        text: '类型是 user、feedback、project、reference。memoryTypes.ts 写明不保存能从当前项目、grep、git 或 CLAUDE.md 推出来的内容。feedback 要写 Why 和 How to apply。project 把相对日期写成绝对日期。reference 只记外部系统的入口。',
      },
      {
        label: '索引与目录',
        text: 'truncateEntrypointContent 使用 MAX_ENTRYPOINT_LINES = 200 和 MAX_ENTRYPOINT_BYTES = 25_000。findCanonicalGitRoot 让同一仓库的 worktree 共用一个 auto-memory 目录。autoMemoryDirectory 只读 policySettings、flagSettings、localSettings、userSettings，不读 projectSettings。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '默认发行不含长期记忆库，三份参考 patch 默认关闭',
    points: [
      {
        label: '内核边界',
        text: '历史检索走 ctx.sessionQuery，全文索引在 session-query-sqlite。长期偏好不在内核里实现。',
      },
      {
        label: '三份参考配置',
        text: 'docs/user/guide/mcp-memory.zh.md 给出 Memorix、MCP Reference Memory（@modelcontextprotocol/server-memory）和 Engram。不传 --patch 时三项都不启动。接上之后，工具名是 mcp__<serverName>__<tool>。',
      },
    ],
  },
  {
    tag: '选型',
    tone: 'neutral',
    heading: '编码助手用 MEMORY_TYPES 或原始日志；人物关系和工单分级是业务自己的库',
    summary:
      'Claude Code 把跨会话事实放进 MEMORY_TYPES。DeepSeek Harness 用 session-query 查原始日志，长期记忆只通过可选的 MCP patch 接进来。工单、人物关系、向量库不在这两个运行时里。',
  },
];

const RETRIEVAL_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · 异步预取与后台提炼',
    tone: 'claude',
    heading: 'query 开头可预取最多 5 条；默认开关是关的',
    points: [
      {
        label: 'startRelevantMemoryPrefetch',
        text: '它在 query 循环开头启动，不挡住主请求。getFeatureValue_CACHED_MAY_BE_STALE(\'tengu_moth_copse\', false) 默认是 false，poor mode 和只有一个词的输入也会跳过。打开后，scanMemoryFiles 用 readFileInRange 读每个文件前 FRONTMATTER_MAX_LINES = 30 行，只解析 frontmatter，按 mtime 留最新 MAX_MEMORY_FILES = 200。sideQuery 使用 getDefaultSonnetModel()，提示词要求最多 5 个文件名。单条读取上限 MAX_MEMORY_BYTES = 4096。会话累计达到 RELEVANT_MEMORIES_CONFIG.MAX_SESSION_BYTES = 60 * 1024 后不再预取。',
      },
      {
        label: '新鲜度与回合后提取',
        text: 'memoryFreshnessText 在 memoryAgeDays ≤ 1 时不附加；更老则写明天数，并要求先对照当前代码。extractMemories 从 handleStopHooks 进入，用 runForkedAgent 共享父级 prompt cache。主对话已经写过记忆则 hasMemoryWritesSince 跳过。进行中的提取把新回合放进 pendingContext。createAutoMemCanUseTool 放行 Read、Grep、Glob；Bash 只放行 isReadOnly；Edit 和 Write 只放行 isAutoMemPath。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 原始日志 FTS5 检索',
    tone: 'deepseek',
    heading: 'FTS5 在 session-query-sqlite；面向模型的五个工具是实验包',
    points: [
      {
        label: 'ctx.sessionQuery 与五个工具',
        text: '程序调用走 ctx.sessionQuery，全文索引由 session-query-sqlite 的 FTS5 提供。面向模型的五个工具在 @deepseek-ai/dsh-tool-session-query，默认组合不挂它。名字是 session_search、session_event_search、session_trace、session_event_trace、session_event_read。session_search 省略调用方自己的会话。',
      },
      {
        label: 'cwd、上限和另一套列表工具',
        text: '跨会话要求 cwd 严格相等。这五个工具的参数里没有 cursor、offset 或 limit。maxSearchResults 默认 100，searchTimeoutMs 默认 30000。失败对外是 SESSION_QUERY_TOOL_FAILED 或 SESSION_QUERY_TOOL_UNAUTHORIZED。本包不截断正文；要限制内联输出另挂 @deepseek-ai/dsh-spill-policy。两个搜索工具独占，三个 trace / read 可以并行。另有可选的 @deepseek-ai/dsh-tool-session-list，工具是 list_workspace 和 list_session，limit 对模型可见，默认 20、最多 100。',
      },
    ],
  },
  {
    tag: '仓库与日志',
    tone: 'neutral',
    heading: '这两个运行时都没有版面解析、BM25、Cross-Encoder 这条流水线',
    summary:
      '仓库文件用 Glob、Grep、Read。历史会话用 session-query-sqlite。静态文档的切片和重排是业务侧自己的系统。',
  },
];

const SKILL_DISCLOSURE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '目录预算是窗口的 1%，单条描述上限 1536 字符',
    points: [
      {
        label: '加载顺序与 paths',
        text: 'loadAllCommands 的顺序是 bundledSkills、builtinPluginSkills、skillDirCommands、workflowCommands、pluginCommands、pluginSkills，然后是内置 COMMANDS()。getSkillToolCommands 去掉 source === \'builtin\'、disableModelInvocation 和非 prompt 项。MCP 技能来自 getMcpSkillCommands，要 feature(\'MCP_SKILLS\') 打开；合并时 uniqBy name，先出现的本地项留下。带 paths 的技能先放进 conditionalSkills，activateConditionalSkillsForPaths 按 gitignore 风格匹配到被碰过的文件后才激活。',
      },
      {
        label: '预算、MCP 与 SAFE_SKILL_PROPERTIES',
        text: 'SKILL_BUDGET_CONTEXT_PERCENT = 0.01，字符预算是 contextWindowTokens × 4 × 0.01，缺省 DEFAULT_CHAR_BUDGET = 8000。MAX_LISTING_DESC_CHARS = 1536。source === \'bundled\' 的描述不截，其余条目平分剩余预算。sentSkillNames 按 agentId 记录，只把没发过的技能放进 skill_listing。loadedFrom === \'mcp\' 时不跑 executeShellCommandsInPrompt。SAFE_SKILL_PROPERTIES 之外有值的字段不能自动 allow。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '目录是 available_skills；摘要没变就不重发',
    points: [
      {
        label: 'digest 与 500 字符',
        text: '目录是一条 user 消息，包在 system-reminder 和 available_skills 里。DEFAULT_CATALOG_DESCRIPTION_MAX_LENGTH = 500。agent/pre-step 用 digestCatalogEntries 比对；摘要没变就不重发。变了就替换已有目录消息。目录被清空时，替换文案写明不要再用更早目录里的名字。',
      },
      {
        label: 'renderSkillContent 与 environment',
        text: '用户消息首行 /name 和 skill 工具都调用 renderSkillContent。disable-model-invocation 的技能不进目录，也不进 skill 工具，只走这条 /name 监听。skill-filesystem 在 lookup 指定了非本地 environment 时，从该环境的项目根读项目技能，其余根留在宿主。',
      },
    ],
  },
];

const SKILL_ISOLATION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · 执行隔离与压缩保活',
    tone: 'claude',
    heading: 'context: fork 走子代理；压缩后按 5_000 / 25_000 重新挂上',
    points: [
      {
        label: '主对话与 context: fork',
        text: '不是 fork 时，正文进入主对话。结果可以带 contextModifier：把 allowedTools 写进 command 的 alwaysAllowRules，用 resolveSkillModelOverride 换 mainLoopModel，并把 effort 写入 effortValue。context === \'fork\' 时走 executeForkedSkill。',
      },
      {
        label: 'POST_COMPACT 预算',
        text: 'createSkillAttachmentIfNeeded 只取这个 agentId 的 getInvokedSkillsForAgent，按 invokedAt 倒序。每条 truncateToTokens 到 POST_COMPACT_MAX_TOKENS_PER_SKILL = 5000，总和不超过 POST_COMPACT_SKILLS_TOKEN_BUDGET = 25000。Fork 结束时 clearInvokedSkillsForAgent(agentId)。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · agentPreset 与 Generation',
    tone: 'deepseek',
    heading: '已加入的 Agent 留在原来的 Generation 上，直到 users 归零',
    points: [
      {
        label: 'agentPreset',
        text: 'web-app 的预设补丁有 standard、ptc、minimal、cordis，经 @deepseek-ai/dsh-agent-preset 注册。子 Agent 可以按 id 调用 select。',
      },
      {
        label: 'Generation',
        text: '进程内每次挂载是一个 Generation。已加入的 Agent 使 users 加一。定义卸下时 generation.retired = true，users 没归零就不 dispose。会话里持久化的是 agent-preset/selected 的预设 id。进程重启后按当前声明重新挂载。',
      },
    ],
  },
];

export function P05MemoryView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-long-term-memory"
        numberLabel="10.1"
        shortLabel="长期记忆：内置轻量档案 vs 内核外置"
        title="Agent 应该记住什么、不该记什么？长期记忆该做进内核，还是外置给插件？"
        lead="能从仓库、git 或 CLAUDE.md 推出来的内容不进记忆。Claude Code 用 MEMORY_TYPES 存跨会话事实，DeepSeek Harness 默认不带长期记忆库。"
        isFirst
        figure={<LongTermMemorySvg />}
        insights={MEMORY_BOUNDARY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-retrieval-rag"
        numberLabel="10.2"
        shortLabel="记忆预取与 session-query"
        title="记忆何时写入与召回？面对历史会话、活代码库与静态文档库，分别该用什么检索方式？"
        lead="Claude Code 在 query 开头可以预取记忆，DeepSeek Harness 用 session-query 查原始日志。两边都没有一条内置的文档切片流水线。"
        figure={<MemoryRetrievalSvg />}
        insights={RETRIEVAL_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-disclosure"
        numberLabel="10.3"
        shortLabel="技能目录与调用时再读正文"
        title="技能目录怎么进上下文，调用时才读正文，摘要没变时为什么不重发？"
        lead="两边都先发技能目录，调用时再读正文。Claude Code 按字符预算截目录，DeepSeek Harness 用 digest 决定要不要重发。"
        figure={<SkillDisclosureSvg />}
        insights={SKILL_DISCLOSURE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-isolation"
        numberLabel="10.4"
        shortLabel="技能运行隔离、压缩保活与角色版本隔离"
        title="技能在主对话跑还是 context: fork？压缩后正文怎么挂回去？卸下预设后，已加入的 Agent 何时离开？"
        lead="Claude Code 用 context: fork 和压缩后的技能附件把正文留在会话里。DeepSeek Harness 让已经加入的 Agent 留在原来的 Generation 上。"
        figure={<SkillIsolationPresetSvg />}
        insights={SKILL_ISOLATION_INSIGHTS}
      />
    </div>
  );
}
