import { useState } from 'react';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  SourceDetailsFold,
  type SourceDetailItem,
} from '@/components/theater/SourceDetailsFold';
import {
  ObservabilityArchitectureSvg,
  PrivacyRedactionSvg,
  ReleaseGatesSvg,
  ReplayVerificationSvg,
  type PrivacySimMode,
} from './P07ObservabilitySvgs';

/* ==========================================================================
   12.1 Observability: Metrics, Events, Traces & Channel Isolation
   ========================================================================== */
const OBSERVABILITY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先懂原理',
    tone: 'accent',
    heading: '为什么不能把所有日志塞进同一张监控表？',
    points: [
      {
        label: '先分清「看总账」和「查单次」',
        text: '汇总指标用来画全局折线图（例如今天一共花了多少钱、跑了多少轮）。如果把每次提问的随机 ID 也放进汇总维度，几百万次提问就会生成几百万条统计曲线，很快把专门存监控曲线的时序数据库撑爆——这就是监控里常说的「高基数问题」。因此，提问编号只能放进单条明细事件，不能塞进汇总指标。',
      },
      {
        label: '把「等人确认」从工具耗时里摘出来',
        text: 'Agent 执行高危命令前常常会弹出确认框等用户点头。如果不把等待确认的时间单独拆出来计时，监控报表就会误报「Bash 命令跑了 13 秒」，让人误以为程序性能退化，其实命令本身只跑了 0.4 秒。',
      },
      {
        label: '轻量统计与大体积日志要分开传输',
        text: '统计按钮点击这类轻量事件只有几百字节，而一条包含工具返回的完整会话日志可能高达几百 KB。两者如果共用同一条发送队列，大日志一旦堆积就会把轻量统计堵死，也容易把不同敏感度的数据混在一起。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '按用途拆成四层数据，单独拆出人工审批等待时间',
    points: [
      {
        label: '四层分工明确',
        text: '汇总指标只记录增量总账（刻意排除提问 ID）；明细事件附带提问 ID 和递增序号，用来按单次任务还原顺序；链路追踪（Span）把整轮交互拆成模型请求、工具等待审批和工具实际执行；本地 JSONL 日志负责完整存档——就算中途触发上下文压缩把旧历史截断，也会额外留一条逻辑父指针连回压缩前的消息，方便事后完整回溯。',
      },
      {
        label: '不让监控拖慢正常使用',
        text: '体积较大的 OTel 导出器只在需要时才动态加载，避免拖慢命令行启动；并发调用多个模型时显式传入对应的 Span 句柄防止归属错乱，费用按模型和 4 类 Token 实时累计并在恢复会话后接着算。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '用共享 OTel 工厂显式创建通道，产品埋点与会话日志物理隔离',
    points: [
      {
        label: '挂载零副作用，一切显式配置',
        text: '基础观测插件只提供创建通道的工厂，单独挂载时不会自动发起网络连接、不注册全局 Provider，也不读取环境变量里的认证头或证书，所有上报目标都由上层业务显式传入。',
      },
      {
        label: '两条通道独立队列、独立限流',
        text: '产品埋点通道只发显式提交的标量统计，按条数批量发送；会话日志通道拥有独立队列和连接，严格控制单次请求字节上限，单条超限直接拒绝而不是静默截断，避免上传残缺日志。',
      },
    ],
  },
  {
    tag: '核心结论',
    tone: 'neutral',
    heading: '可观测性有两条底线：控制指标基数、绝不阻塞主循环',
    summary:
      '汇总层绝不引入无限增长的高基数 ID；所有上报都在主循环外异步或尽力而为完成，就算监控服务端宕机或超时，也绝不允许观测设施拖慢甚至卡死 Agent 执行。',
  },
];

const OBSERVABILITY_SOURCE_ITEMS: SourceDetailItem[] = [
  {
    heading: 'Claude Code 四层数据与 Span 细节',
    detail:
      '8 个默认 delta 汇总计数器（会话、代码行、PR、Commit、费用、Token、代码编辑决策、活跃时长），拒绝 prompt.id 且默认关闭 app.version（OTEL_METRICS_INCLUDE_VERSION）；明细事件带 prompt.id 与递增 event.sequence；6 类 Span（interaction / llm_request / tool / tool.blocked_on_user / tool.execution / hook）通过 AsyncLocalStorage 串联，配 WeakRef 与 30 分钟后台清理；1.2MB 导出器懒加载，组织级指标 opt-out 配 1 小时内存 + 24 小时磁盘缓存；logPermissionDecision 统一记录分析事件、OTel 事件、上下文决策表及代码编辑指标。',
  },
  {
    heading: 'DeepSeek Harness 共享工厂与两套适配器参数',
    detail:
      '@deepseek-ai/dsh-otel 提供 ctx.otel 共享工厂，不设部署默认值，关闭 exporter 与 processor 自观测指标，其中会话通道内置 4,000,000 字节的未压缩整包上限（SESSION_LOG_MAX_REQUEST_BYTES）。具体默认参数由上层适配器持有：产品适配器 @deepseek-ai/dsh-host-product-telemetry-otel 默认 512 条/批、队列 2048、30 秒发送间隔、退出最多等待 21 秒；会话适配器 @deepseek-ai/dsh-session-telemetry-otel 默认退出等 3 秒，支持 per-event（默认）与 per-batch（128 条 / 1 MB / 1 秒）。',
  },
];

/* ==========================================================================
   12.2 Privacy Boundary & Fail-Closed Redaction
   ========================================================================== */
const PRIVACY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先懂原理',
    tone: 'accent',
    heading: '为什么靠「写代码时记得打码」一定守不住隐私？',
    points: [
      {
        label: '默认不传，比事后清理安全得多',
        text: '如果系统默认把全部对话和文件内容都上传，只要某次迭代漏配了一条过滤规则，用户的私有源码就已经外泄。更稳妥的思路是反过来设计：默认只传不含正文的统计元数据，或者默认根本不上传，必须由用户主动触发授权。',
      },
      {
        label: '脱敏失败时，宁可丢日志也不能放原文',
        text: '脱敏规则本身也是代码，运行过程中可能报错。工程上把「出错就拦下来、绝不放行」称为 fail-closed（失败即关闭）。脱敏插件一旦抛异常，正确做法是立刻丢弃这条外发记录，同时保证本地日志和 Agent 主循环不受影响。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '默认只上报统计元数据，把防泄密检查前移到编译期',
    points: [
      {
        label: '正文开关默认全关',
        text: '遥测默认只记录提示词长度、耗时、Token 消耗和成功状态；用户提示词、工具参数细节与工具输入输出默认全部关闭，不离开本机（提示词位置默认替换为 <REDACTED>）。',
      },
      {
        label: '让 TypeScript 编译器当第一道安检',
        text: '内部埋点函数直接拒绝普通字符串类型，开发者必须经过显式核验类型标记才能过编译，在合入代码前就把误传文件路径或源码的风险拦住。在 CI 等不可信环境运行子进程前，还会自动剥离 23 个高危密钥环境变量及其 INPUT_* 副本，防止恶意仓库内容诱导模型执行类似 echo $ANTHROPIC_API_KEY 的命令套取凭证。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '禁止静默全量上传，仅在显式反馈后清洗副本外发',
    points: [
      {
        label: '严格反馈后授权，配置全量模式直接报错',
        text: '会话上报后端默认只允许在活跃会话收到用户新的显式反馈（如提交反馈意见、点赞/点踩或修改备注）后，才导出截至该步的历史前缀；日常对话、恢复历史会话、热重载甚至继承自父会话的反馈都不会触发上传。如果误配成全量上传模式，程序会直接拒绝启动。',
      },
      {
        label: '本地原文不动，外发副本走失败即拦截脱敏链',
        text: '导出前先深拷贝一份副本送入可插拔的脱敏流水线，本地权威会话日志始终原封不动；框架本身不内置写死的敏感词库，由部署方按需挂载规则，一旦任一脱敏插件报错立刻扣下该条记录。若重启后再次反馈导致前缀重发，接收端会按「会话 ID + 日志格式版本 + 事件序号」自动去重。',
      },
    ],
  },
  {
    tag: '核心结论',
    tone: 'neutral',
    heading: '好的安全设计，是让「不该发的数据默认发不出去」',
    summary:
      '点击上方图里的「模拟误传与脱敏报错」可以看到：无论是编译期报错、子进程剥离密钥，还是脱敏插件异常即丢弃，核心目标都是把隐私边界固化进工具链和运行时，不依赖人工自觉。',
  },
];

const PRIVACY_SOURCE_ITEMS: SourceDetailItem[] = [
  {
    heading: 'Claude Code 隐私开关、编译期类型与子进程清理',
    detail:
      '当前源码包含 3 个默认关闭的环境变量：OTEL_LOG_USER_PROMPTS、OTEL_LOG_TOOL_DETAILS、OTEL_LOG_TOOL_CONTENT；内部埋点 logEvent 要求显式断言为 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS；敏感名称标 _PROTO_ 前缀进 BigQuery 受控专用列并在扇出 Datadog 等外部通道前经 stripProtoFields 剥离；CLAUDE_CODE_SUBPROCESS_ENV_SCRUB 剥离 GHA_SUBPROCESS_SCRUB 中 23 个高危变量及对应 INPUT_* 副本（含 Anthropic 密钥、云凭证、GitHub Actions 令牌及 4 个 OTLP Header 变量）；Perfetto 经 feature("PERFETTO_TRACING") 编译期死代码消除，ant-trace 仅在 USER_TYPE=ant 内部构建注册。',
  },
  {
    heading: 'DeepSeek Harness 反馈授权与脱敏流水线',
    detail:
      'dsh-session-telemetry-otel 仅接受 FEEDBACK_ONLY（默认）与 DISABLED，配置 FULL 直接报错；直接调 emit() 为空操作；外发深拷贝不含 data 的 sourceEvent 与独立 body 副本送入 session-telemetry/record 瀑布流（fail-closed 异常即丢弃）；内存 WeakMap 记录已移交最高序号，采集端按 (session.id, session.format_version, event.seq) 幂等去重。',
  },
];

/* ==========================================================================
   12.3 Deterministic Replay, Disk Verification & Online Checks
   ========================================================================== */
const REPLAY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先懂原理',
    tone: 'accent',
    heading: '为什么测 Agent 时，全用 Mock 和全调真 API 都不行？',
    points: [
      {
        label: '先分清「代码写坏了」和「模型回答变了」',
        text: '整条 Agent 链路里，真正具有随机性的其实只有「大模型每次吐什么字」。其余环节——参数解析、工具调度、权限拦截、文件写入、日志落盘——都是确定性代码。如果全靠手写假数据（Mock），测不出打包错误和真实竞态；如果每次 CI 都调真实付费 API，又慢又贵还容易因模型波动误报。',
      },
      {
        label: '只替换大模型这一环，并且验收真实结果',
        text: '最实用的工程折中是「录制回放」：把真实模型的响应流录成磁带，在 CI 里只替换模型响应这一环，其余全部运行真实打包程序。而且验收时绝不能轻信模型自己回复的「已修复」，必须直接检查磁盘上的文件到底改对了没有。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '无密钥录制回放跑真实打包产物，逐字节验收磁盘文件',
    points: [
      {
        label: '一套录制回放体系，零 API Key 稳定覆盖四类入口',
        text: '无密钥快照测试体系覆盖命令行、TS/Python SDK、协议服务与浏览器界面，在 CI 中直接启动打包后的正式程序运行；只用回放适配器重放模型响应（并可额外注入网络抛错、卡死或中途取消等异常），无需 API Key 就能确定性复现整条流程。',
      },
      {
        label: '消除随机噪声后再比对，且硬核验收磁盘产出',
        text: '比对日志前先把随机 ID、时间戳和本地目录归一化为固定占位符，并独立核对系统提示词和工具定义是否发生意外漂移；凡涉及修改文件的用例，逐字节比对整个预期目录（自动刷新命令绝不自动覆盖预期文件）。此外配套构建产物冒烟测试和带密钥时的真实 API 端到端测试。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '用线上双轨灰度、权限规则体检与独立只读 Agent 补足盲区',
    points: [
      {
        label: '高危底层升级先跑双轨灰度（Shadow 模式）',
        text: '例如从旧版命令字符串拆分升级到更严谨的语法树解析时，线上同时跑新旧两套逻辑，把分歧上报给遥测团队分析，但实际拦截决策依然按旧路径走；等真实流量下的差异彻底收敛后再正式切流。',
      },
      {
        label: '用独立模型审查规则并做对抗验证',
        text: '提供专门命令用独立模型反向检查用户写的自然语言安全规则，提前揪出含糊或互相矛盾的条款；在实验性验证模式下，完成涉及 3 个以上文件、后端接口或基础设施的改动前，还会派出一个禁止改文件的只读验证 Agent，强制要求它实际运行命令并测试并发、异常输入等边界，且主 Agent 会抽查重跑以防报告失真。',
      },
    ],
  },
  {
    tag: '核心结论',
    tone: 'neutral',
    heading: '日常 PR 靠无密钥回放保工程确定性，发版靠真实环境与对抗检查兜底',
    summary:
      '把工程回归测试和模型质量评测拆开治理：开发期秒级离线回放锁死代码逻辑与打包产物，关键节点再用真实 API 冒烟、线上灰度和独立对抗验证守住最终体验。',
  },
];

const REPLAY_SOURCE_ITEMS: SourceDetailItem[] = [
  {
    heading: 'DeepSeek Harness 录制回放与冒烟清单',
    detail:
      '无密钥回放体系按入口分车道运行：test:snapshot 跑 snapshots/session、snapshots/sdk（TypeScript SDK）与 snapshots/acp（CI 设 DSH_EXAMPLE_MODE=lib 针对打包产物 lib/bin.js 运行）；test:web 在 Chromium/WebKit 中跑 snapshots/web 浏览器快照；Python SDK 快照位于 scripts/snapshots/python-sdk-single-exe/ 由独立 Python CI 车道执行。三者均由 dsh-llm-replay 回放最高代次录制输入，replay.override.json 注入 throw/hang/cancel，CI 强制只读 DSH_SNAPSHOT=replay。normalizeSessionSnapshot 归一动态 ID 与 {{cwd}}，独立核对 system-prompt.expected.md 与 tool-schemas.expected.json，改文件场景逐字节比对 workspace.expected/。另配 built-bin.e2e.ts 产物冒烟与无密钥自动跳过的 test:e2e。',
  },
  {
    heading: 'Claude Code 灰度对照与验证机制',
    detail:
      'Tree-sitter 命令解析灰度通过 tengu_tree_sitter_shadow 上报新旧分歧；claude auto-mode critique（src/cli/handlers/autoMode.ts，querySource: auto_mode_critique）审查用户自定义 Auto Mode 规则；实验特性 VERIFICATION_AGENT（需 feature("VERIFICATION_AGENT") 且 tengu_hive_evidence 为真）禁用写文件工具，要求至少执行一项对抗性边界探测并附真实命令输出。',
  },
];

/* ==========================================================================
   12.4 Continuous Release Gates, Benchmarks & Log Compatibility
   ========================================================================== */
const GATES_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先懂原理',
    tone: 'accent',
    heading: '项目长期迭代，最容易踩的三个「慢性坑」是什么？',
    points: [
      {
        label: '老用户的历史会话文件必须永远打得开',
        text: 'Agent 的会话日志就是用户的长期资产。如果某次发版无意间改了某个字段的类型或删了一个旧字段，新版本代码去读半年前存下的历史会话时就会直接崩溃——因此会话日志结构必须像数据库表结构一样，做严格的向后兼容审查。',
      },
      {
        label: '别在开发转译环境里测运行性能',
        text: '平时开发用 tsx 直接跑 TypeScript 很方便，但转译层本身会占用额外的 CPU 和内存。真要守住“打开大历史会话不卡顿”的性能底线，必须先构建出正式产物，再在纯 Node 环境下测真实耗时与堆内存。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '把覆盖率、热卸载、纯 Node 基准与日志格式兼容全做成 CI 硬门禁',
    points: [
      {
        label: '逐文件 100% 覆盖 + 热卸载零残留',
        text: 'CI 校验核心源码逐文件在语句、分支、函数、行四项上全部达到 100% 覆盖，并明确指出遇到未覆盖代码时优先删掉死代码而非硬凑测试；同时针对支持热插拔的插件架构，每个注册表都必须通过卸载清理测试，防止重载后留下残留监听器或内存泄漏。',
      },
      {
        label: '纯 Node 性能预算 + 自动化日志兼容检查',
        text: '性能基准门禁在构建正式产物后以纯 Node 跑大历史会话打开等真实路径，卡死耗时与堆内存上限；持久化日志结构则由仓库脚本自动提取类型摘要，并与不可变的历史基线比对——新增可选字段直接放行，任何可能读坏老日志的改动都会在 CI 直接拦截，强制评审或升级版本号。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '把终端帧率、启动延迟与内存回收固化为常态纪律',
    points: [
      {
        label: '连终端掉不掉帧都纳入统计',
        text: '除了接口与工具耗时，还会持续采集终端界面的平均帧率与最差 1% 帧率，避免流式输出变长时界面掉帧卡顿却无人察觉。',
      },
      {
        label: '把低开销约束写进代码结构',
        text: '大体积遥测导出器一律按需懒加载，组织级开关查询用内存加磁盘两级缓存避免频繁请求接口，追踪对象靠弱引用与后台定时回收防止长会话内存持续增长。',
      },
    ],
  },
  {
    tag: '子系统闭环 · 衔接到第 14 章',
    tone: 'neutral',
    heading: '七大子系统全部拆完，下一章用一次真实任务把全链路串起来',
    summary:
      '到这里，前面第 05–13 章已经把 Agent 运行时的架构哲学、七大核心子系统与外接 RAG 文档检索流水线逐一拆清：主循环、上下文压缩、工具编排、权限沙箱、记忆技能与文档分块、多 Agent 协作以及可观测与评测门禁。最后一章（第 14 章）不再引入新子系统，而是把这些零件装回同一条时间线，用一次真实的代码排障任务端到端走完后台全链路。',
  },
];

const GATES_SOURCE_ITEMS: SourceDetailItem[] = [
  {
    heading: 'DeepSeek Harness CI 覆盖率、基准与持久化类型图',
    detail:
      'vitest.config.ts 对 packages/*/*/src 执行逐文件 statements / branches / functions / lines 四项 100% 门禁（本地运行 test:coverage，CI 按并发分区运行 test:coverage:partitioned；子进程异常退出由 coverage-fork-diagnostics.ts 打印 PID、文件、退出码与信号）；每个注册表必测 HMR dispose 清理；test:bench 先执行 build:bench 与 build:web，计时代码在纯 Node 运行（Linux PR 必过门禁）。scripts/persistence-schema.ts 提取会话头、JSONL 头行与全部事件生成内容寻址的 .schema.json（节点以子图摘要前 16 位十六进制作键），对照 docs/persistence-changes/finalized/vN.json 不可变基线区分 same-version 与强制评审/version-bump（含 @persistenceReserved 保留字段校验）。',
  },
  {
    heading: 'Claude Code 运行时自省锚点',
    detail:
      'src/context/fpsMetrics.tsx 与 src/cost-tracker.ts 记录平均帧率（lastFpsAverage）与 1% 低帧率（lastFpsLow1Pct）；1.2MB OTLP 导出器在 instrumentation.ts 中动态导入；metricsOptOut.ts 实行 1 小时内存 + 24 小时磁盘缓存；sessionTracing.ts 对活跃 Span 实行 WeakRef + 30 分钟回收。',
  },
];

export function P07ObservabilityView() {
  const [privacyMode, setPrivacyMode] = useState<PrivacySimMode>('normal');

  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="p07-observability-architecture"
        numberLabel="13.1"
        shortLabel="可观测性：怎么看清 Agent 到底慢在哪、钱花在哪"
        title="当用户说「今天回答很慢、账单还翻倍了」，为什么零散的日志根本查不清原因？"
        lead="传统接口调一次数据库就能看出瓶颈，但 Agent 跑一个任务往往跨越多轮模型调用、工具执行和人工弹窗确认。只靠一团 console.log，既算不清总账，也分不清究竟是模型变慢、工具卡死，还是用户看着确认框停了十几秒。"
        isFirst
        figure={<ObservabilityArchitectureSvg />}
        insights={OBSERVABILITY_INSIGHTS}
        footer={
          <SourceDetailsFold
            title="展开源码实现与具体参数（Claude Code / DeepSeek Harness）"
            accentColor="var(--color-accent)"
            items={OBSERVABILITY_SOURCE_ITEMS}
          />
        }
      />

      <VolumeTwoSection
        id="p07-privacy-redaction"
        numberLabel="13.2"
        shortLabel="隐私边界与脱敏：排障想看全、安全要少传怎么兼顾"
        title="Agent 天生能读到私有源码和本机密钥，怎样从机制上防止它们被误打进日志发到外网？"
        lead="排查复杂故障时总希望日志记得越全越好，但安全上又要求敏感数据越少离开本机越好。靠口头提醒「记得打码」在高频迭代中迟早会漏，两套系统分别用默认不传正文、编译期防误传、反馈后授权和失败即拦截脱敏链守住底线。"
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              切换场景，直观对比正常流程与异常拦截：
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'normal', label: '正常外发路径' },
                  { id: 'fault', label: '模拟误传与脱敏报错' },
                ] as const
              ).map((item) => {
                const selected = privacyMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPrivacyMode(item.id)}
                    className="rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--color-tab-active-bg)'
                        : 'var(--color-bg-surface)',
                      color: selected
                        ? 'var(--color-tab-active-text)'
                        : 'var(--color-text-secondary)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        figure={<PrivacyRedactionSvg mode={privacyMode} />}
        insights={PRIVACY_INSIGHTS}
        footer={
          <SourceDetailsFold
            title="展开源码实现与具体参数（开关名称 / 类型护栏 / 脱敏事件）"
            accentColor="var(--color-accent)"
            items={PRIVACY_SOURCE_ITEMS}
          />
        }
      />

      <VolumeTwoSection
        id="p07-replay-verification"
        numberLabel="13.3"
        shortLabel="测试与验证：大模型每次答得不一样，怎么测才靠谱"
        title="每次 CI 都调真实 API 又贵又不稳，全写 Mock 又测不出打包故障，工程上怎么破局？"
        lead="普通代码可以断言 1 + 1 永远等于 2，但 Agent 每次运行结果都可能略有不同。把「代码逻辑回归」和「模型效果波动」分开治理——离线靠无密钥录制回放跑真实产物，在线靠灰度对照和独立验证 Agent 兜底——才能堵住「单测全绿、发版就坏」的盲区。"
        figure={<ReplayVerificationSvg />}
        insights={REPLAY_INSIGHTS}
        footer={
          <SourceDetailsFold
            title="展开源码实现与测试命令（录制回放 / 灰度对照 / 验证 Agent）"
            accentColor="var(--color-accent)"
            items={REPLAY_SOURCE_ITEMS}
          />
        }
      />

      <VolumeTwoSection
        id="p07-release-gates"
        numberLabel="13.4"
        shortLabel="发版质量门禁：如何防止越改越慢、老会话打不开"
        title="几十个插件包高频发版，靠哪些自动化门禁守住卸载清理、运行性能与历史记录可读性？"
        lead="项目做大之后，最危险的往往不是一眼能看见的崩溃，而是三种慢性退化：插件卸载残留状态、打开大历史会话越来越卡、以及改了日志字段导致老用户的历史记录无法打开。把这三条底线做成自动化门禁，团队才能放心持续发版。"
        figure={<ReleaseGatesSvg />}
        insights={GATES_INSIGHTS}
        footer={
          <SourceDetailsFold
            title="展开源码实现与 CI 门禁明细（覆盖率 / 基准测试 / 日志格式基线）"
            accentColor="var(--color-accent)"
            items={GATES_SOURCE_ITEMS}
          />
        }
      />
    </div>
  );
}
