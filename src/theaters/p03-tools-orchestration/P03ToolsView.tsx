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
    heading: '编译期裁剪 + 内置/MCP 分区排序护缓存 + API 侧延迟展开',
    points: [
      {
        label: '静态裁剪与分区排序',
        text: '55~60 个工具经编译期 feature() 宏与运行期四层过滤；先排序内置工具、再把 MCP 拼在末尾并按名去重（同名内置优先），防止增删外部工具击穿前缀缓存。',
      },
      {
        label: 'API 侧延迟加载（defer_loading）',
        text: '请求 tools 数组仍传完整定义供服务端检索，但开局仅让 3~5 个高频工具进入系统前缀；模型调 ToolSearch（select: / 关键词 / +前缀）命中后由服务端在末尾追加 tool_reference 就地展开（依赖服务端协议支持）。',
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
        text: '每步发请求前拍下当前工具对象引用快照，执行前严格比对引用；若中途被热替换则安全返回工具未找到，让模型下轮按新定义重试，绝不拿旧参数调新实现。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '静态清单启动快 vs 动态注册表支撑热插拔与多代理裁剪',
    summary:
      '产品形态固定、追求启动速度时，静态清单加分区排序与延迟加载最直接；底座需要插件热重载和多子代理独立裁剪工具集时，动态注册表加单步引用快照是必备基础。',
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
        text: 'StreamingToolExecutor 在模型吐字期间，每闭合一个并发安全工具块就立刻并发启动（静态批量路径默认 10 并发上限），把只读 I/O 重叠进模型生成窗口。',
      },
      {
        label: '按入参判定安全与保序',
        text: '默认全串行，由接收具体入参的 isConcurrencySafe(input) 门控并发（与 isReadOnly 分立，如 ls 并发、rm 独占）；写操作独占排队，同批命令报错联动取消兄弟，最终按原始调用顺序（FIFO）交付。',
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
        text: '原生模式下先写完回复日志拿序号，再进入上限 10 的滑动并发池与写独占屏障。',
      },
      {
        label: 'PTC 代码编排（一行不改工具）',
        text: '切换根注册表（setRoot）即可将全部工具暴露为独立 OS 沙箱内的编程接口：百万字中间数据留在沙箱内存就地过滤，默认丢弃 return 值、仅 inspect() 输出进上下文，支持跨轮保变量（Scoped REPL，重启丢失自动提醒）。',
      },
    ],
  },
  {
    tag: '为什么不用 bash 脚本替代 PTC？',
    tone: 'neutral',
    heading: 'PTC 不绕过审批与限额，且能统一编排跨环境与外部 MCP 工具',
    summary:
      'bash 脚本放行后即脱离工具级细粒度审批，也无法直调远程 MCP；而 PTC 中每次 await tools.*() 都经 IPC 回宿主走完审批、独占屏障与按超时折算的硬调用限额（try/catch 无法绕过），并可统一串联内置、MCP 与多子代理工具。',
  },
];

const PIPELINE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '8 步调用流水线：前置钩子与分类器并行，允许显式改写入参',
    points: [
      {
        label: '两阶段校验与参数修正',
        text: '经 Zod 模式与自定义规则校验后，PreToolUse 钩子与命令分类器并行运行，允许显式返回 updatedInput 修正参数（如补全路径或注入默认值）。',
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
    heading: '直连本机叠加三档隔离 vs 接口/后端/工具三层解耦切 SSH',
    points: [
      {
        label: 'Claude Code',
        text: '直连本机 API 深度集成终端体验，按需叠加三档隔离：本机 OS 沙箱（sandbox-exec / bwrap）、Git Worktree 独立目录与整会话迁云端远程环境（CCR）。',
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
        text: '传输层支持 stdio / SSE / SSE-IDE / HTTP / WebSocket / SDK 共 6 种传输（配置类型共 8 种，含 ws-ide 与 claudeai-proxy）与 7 层作用域，内置 OAuth 2.0 + PKCE 自动续期，超 25K Token 输出自动截断并压缩图片。',
      },
      {
        label: 'DeepSeek Harness 5 项生产加固',
        text: '按本地配置名强制命名空间（mcp__本地名__工具名）防碰撞；宿主侧 load_tools 按需加载且不污染子代理；500ms~30s 指数退避自动重连（最多 10 次）；报错诊断与 MCP 错误结果密钥自动脱敏为 [redacted]；支持运行期热增删启停。',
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
        lead="工具定义一多动辄消耗 50K+ Token，随便增删还会击穿前缀缓存。下面对照静态分区排序与动态引用快照两种解法。"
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
