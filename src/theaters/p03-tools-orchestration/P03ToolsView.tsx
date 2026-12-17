import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  ConcurrencyAndPtcSvg,
  CrossEnvAndMcpSvg,
  ToolExecutionPipelineSvg,
  ToolRegistryDiscoverySvg,
} from './P03ToolsSvgs';

const REGISTRY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '编译期裁剪 + 内置/MCP 分区排序护缓存 + SearchExtraTools 本机发现',
    points: [
      {
        label: '静态裁剪与分区排序',
        text: 'getAllBaseTools() 用编译期 feature() 去掉内部工具；getTools() 再按 SIMPLE、REPL、deny 规则和 isEnabled() 过滤。assembleToolPool() 先按名排内置工具、再拼接 MCP，uniqBy 同名时内置优先，避免 MCP 插进内置前缀打掉缓存断点。',
      },
      {
        label: '本机搜索（SearchExtraTools）',
        text: '环境变量未设置时是 tst：不在 CORE_TOOLS、也没有 alwaysLoad 的工具不进请求的 tools 数组。模型用 SearchExtraTools 查询（select:、关键词、+前缀、discover:），再用 ExecuteExtraTool 执行。这份源码不再给工具标 defer_loading，也不靠服务端 tool_reference 展开。设为 false，或 CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS 为真，进入 standard，全部内联。设为 auto 时，推迟工具的 token 达到上下文窗口的 10% 才搜索，没到也内联。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '动态工具注册表按 Agent 只收不放，步前拍快照防热更新错配',
    points: [
      {
        label: '说明绑定与严格收缩',
        text: '工具说明（guidance）随工具注册绑定，禁用即自动从提示词消失；多层 restrict 规则取交集只收不放，白名单拼错当场报错；状态工具通过 AgentToolRegistry 按 Agent 动态启停。',
      },
      {
        label: '单步引用快照（ToolStep）',
        text: '每步发请求前 ToolStep.capture() 记下工具对象引用，执行时用 === 比对。思考期间换成新实例或卸掉，本步还没开始的调用返回 UNKNOWN_TOOL。新定义要等下一步重新 capture，这一步不会自动改去调用新实例。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '静态清单启动快 vs 动态注册表支撑热插拔与多代理裁剪',
    summary:
      '产品形态固定、追求启动速度时，静态清单、分区排序和 SearchExtraTools 最直接；底座需要插件热重载和按 Agent 裁剪工具集时，动态注册表加 ToolStep 快照把同一步的工具引用锁住。',
  },
];

const CONCURRENCY_PTC_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '流式提前并发把只读耗时叠进吐字期，写操作独占排队按原序交付',
    points: [
      {
        label: '流式提前派发',
        text: 'StreamingToolExecutor 在模型吐字期间，每闭合一个 isConcurrencySafe(input) 为真的块就启动。这条流式路径没有数字并发上限。静态路径 runToolsConcurrently() 才用 getMaxToolUseConcurrency()，默认 10，可用 CLAUDE_CODE_MAX_TOOL_USE_CONCURRENCY 覆盖。',
      },
      {
        label: '按入参判定安全与保序',
        text: 'TOOL_DEFAULTS 里 isConcurrencySafe 默认为 false，与 isReadOnly 分开判断。返回 false 的调用独占排队。只有 Bash 出错才经 siblingAbortController.abort(\'sibling_error\') 取消同批正在执行的工具；Read、WebFetch 失败不级联。结果按模型输出顺序交付。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '原生走上限 10 并发池，切到 PTC 沙箱将多轮往返压成 1 段代码',
    points: [
      {
        label: '原生上限 10 滑动并发',
        text: '原生模式等整步回复落盘后，再进 DEFAULT_MAX_PARALLEL_TOOL_CALLS（10）的滑动池。已启动的调用记下 tool/call 的 seq，结果按模型顺序提交。exclusive 调用是屏障，不跳过它去跑后面的调用。',
      },
      {
        label: 'PTC 代码编排（一行不改工具）',
        text: 'setRoot() 换成 PTC 根注册表后，getAll() 只返回 run_code，其余工具写成系统提示词里的 SDK 声明。discardCompletion 为 true，return 不进上下文，只有 inspect() 送出。默认 persistent-in-memory 按 stateOwner 跨轮保留变量；环境失效时发 ptc-runtime/state-lost。maxOldGenerationSizeMb 默认 512。',
      },
    ],
  },
  {
    tag: '为什么不用 bash 脚本替代 PTC？',
    tone: 'neutral',
    heading: 'PTC 不绕过审批与限额，且能统一编排跨环境与外部 MCP 工具',
    summary:
      'bash 放行后不再逐次走工具审批，也不能直接调 MCP。PTC 里每次 await tools.*() 经子进程 birpc 回宿主，仍过审批和独占屏障。子调用限额是 maxSubCallsPerMinute（默认 1024）乘以超时分钟数；ptc-runtime-node 的 timeoutMs 默认 120_000，maxTimeoutMs 默认 600_000，所以默认上限是 2048 次。第 2049 次会 abort 这次运行并返回 CODE_RUN_FAILED，catch 住这一次也发不出后面的子调用。',
  },
];

const PIPELINE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '8 步调用流水线：PreToolUse 可改入参，Bash 才并行分类器',
    points: [
      {
        label: '两阶段校验与参数修正',
        text: '经 Zod 与 validateInput() 之后跑 PreToolUse。工具名是 Bash 时，startSpeculativeClassifierCheck() 会先启动，和钩子重叠。钩子可以返回 updatedInput，替换这一次的入参。',
      },
      {
        label: '8 源拒绝优先与三道体积防线',
        text: '汇总 8 个规则来源按 deny > ask > allow 裁决；输出按 50,000 字符存盘、100,000 Token 单条上限与 200,000 字符聚合上限控体积，异常转为模型可读数据。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '三阶段 5 关流水线：入参即冻结，审批后再加不可绕过底线守卫',
    points: [
      {
        label: 'prepare 冻结入参与 guard() 守卫',
        text: '拆成 prepare → dispatch → complete（仅中间段并发）。入参进门立刻 deepFreeze 禁改参，确保日志、界面与执行 100% 一致；审批后设只能拒绝或弃权的 guard()，全自动免审模式亦不可绕过。',
      },
      {
        label: '双通道产出与按序收尾',
        text: 'dispatch 挂超时并同时产出原始 JSON 值（给 PTC）与渲染文本（给模型）；complete 按原序完成大输出存盘、重复调用提醒与只读监控广播。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '灵活改参纠偏 vs 审计回放绝对一致与免审底线',
    summary:
      '允许前置钩子改参方便脚本自动纠偏和注默认值；冻结参数配不可绕过底线守卫则换来全链路离线回放一致与全自动模式下的硬安全红线。',
  },
];

const CROSS_ENV_MCP_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '跨环境执行与隔离',
    tone: 'neutral',
    heading: '本机进程、可选沙箱与远端 vs 接口 / 后端 / 工具三层切 SSH',
    points: [
      {
        label: 'Claude Code',
        text: '文件和 Bash 直接调用本机进程。OS 沙箱走 @anthropic-ai/sandbox-runtime，Linux 路径的注释写的是 bwrap。EnterWorktreeTool 另开 Git Worktree；CCR 把整段会话迁到远端环境。',
      },
      {
        label: 'DeepSeek Harness',
        text: '严拆抽象接口（ctx.fs / ctx.shell）、后端（local / sandbox / ssh）与工具三层；替换后端即零改代码迁容器或远端 SSH，不支持远端的工具在准备期直接拦截不静默退回本机。',
      },
    ],
  },
  {
    tag: '大规模 MCP 生态接入',
    tone: 'neutral',
    heading: '传输协议全覆盖与自动续期 vs 命名隔离、宿主按需加载与凭据脱敏',
    points: [
      {
        label: 'Claude Code',
        text: 'TransportSchema 有 7 个值：stdio、sse、sse-ide、http、ws、sdk、claudeai-proxy。McpServerConfigSchema 是 8 种配置，比传输枚举多出 ws-ide。ConfigScopeSchema 有 7 个作用域。OAuth 走授权码加 PKCE。MCP 输出默认 DEFAULT_MAX_MCP_OUTPUT_TOKENS 25,000，超出就地截断，图片块先压缩。',
      },
      {
        label: 'mcp-client 命名、加载与重连',
        text: 'publicToolName() 用本地配置名拼 mcp__<serverName>__<rawName>；名字被替换或超过 64 字符时才附 12 位 SHA-256。toolLoading 默认 eager；设成 on-demand 后用 mcp__<server>__load_tools 加载，只进当前 agent，子 agent 起步没有已加载工具。重连默认 500ms 起到 30s、最多 10 次。诊断里已解析的凭据换成 [redacted]。',
      },
    ],
  },
];

export function P03ToolsView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-tool-registry"
        numberLabel="8.1"
        shortLabel="工具注册、按需加载与热更新一致"
        title="几十上百个内置与 MCP 工具怎么避免塞爆上下文、不打碎缓存，并防止热更新错配？"
        lead="工具定义会占掉请求前缀，增删还会改掉 tools 数组。下面对照分区排序、本机工具搜索，以及按步锁定工具引用。"
        isFirst
        figure={<ToolRegistryDiscoverySvg />}
        insights={REGISTRY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-concurrency-ptc"
        numberLabel="8.2"
        shortLabel="并发调度与代码编排（原生 vs PTC）"
        title="面对多文件扫描和重 I/O 任务，如何打破“一轮一调工具”的延迟与 Token 瓶颈？"
        lead="串行调工具每步都要往返大模型且把大量中间数据灌进上下文；两套系统分别将流式提前并发与沙箱代码编排（PTC）做到了生产级。"
        figure={<ConcurrencyAndPtcSvg />}
        insights={CONCURRENCY_PTC_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-execution-pipeline"
        numberLabel="8.3"
        shortLabel="单次工具执行流水线与参数约束"
        title="一条工具调用进门后要过哪些关卡？前置钩子到底该不该允许修改参数？"
        lead="从参数校验、权限审批、超时控制到体积截断，单次调用的流水线决定了整个工具系统的灵活性与审计一致性。"
        figure={<ToolExecutionPipelineSvg />}
        insights={PIPELINE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-cross-env-mcp"
        numberLabel="8.4"
        shortLabel="跨环境执行解耦与 MCP 生态接入"
        title="如何把工具从本机迁移到容器或远端 SSH？接入大规模 MCP 服务时怎么做好生产治理？"
        lead="工具不仅要在本机跑通，还要应对容器、远端主机与数十个外部 MCP 服务；看两家在运行环境抽象与 MCP 加固上的不同取舍。"
        figure={<CrossEnvAndMcpSvg />}
        insights={CROSS_ENV_MCP_INSIGHTS}
      />
    </div>
  );
}
