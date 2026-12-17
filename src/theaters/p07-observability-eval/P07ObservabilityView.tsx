import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  ObservabilityArchitectureSvg,
  PrivacyRedactionSvg,
  ReleaseGatesSvg,
  ReplayVerificationSvg,
} from './P07ObservabilitySvgs';

const OBSERVABILITY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '指标、事件、Span 和会话 JSONL；tool.blocked_on_user 单独计时',
    points: [
      {
        label: '指标、事件、Span、JSONL',
        text: '8 个默认 delta 汇总指标拒绝 prompt.id 且默认关闭 app.version 防基数爆炸；明细事件靠 prompt.id 与递增 event.sequence 恢复乱序；6 类 Span 树靠 AsyncLocalStorage 串联；本地 JSONL 默认持久化，工具结果 parentUuid 指向发起调用的 assistant 消息，压缩时用 logicalParentUuid 保留逻辑链。',
      },
      {
        label: '拆分等人耗时与防句柄错配',
        text: '在 claude_code.tool 下拆出 tool.blocked_on_user（等用户审批）与 tool.execution（工具执行）精确归因；并发模型请求回填须显式传 Span 句柄，并配弱引用与 30 分钟回收防泄漏。',
      },
      {
        label: '实时算费、权限分发与冷启动守卫',
        text: '按模型 × 4 类 Token（input / output / cacheRead / cacheCreation）即时算费并跨 /resume 续接；logPermissionDecision 同步分发 4 处记清审批来源；1.2MB 导出器按需动态导入，BigQuery opt-out 用 1 小时内存 + 24 小时磁盘缓存压至约日均 1 次查询。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '不装全局 OTel Provider，产品埋点与完整会话日志物理分道',
    points: [
      {
        label: '零隐式副作用的共享 OTel 服务',
        text: 'dsh-otel 挂载时不创建传输、不安装全局 Provider、不继承环境变量授权头或 TLS 身份，并显式排除 exporter 与 processor 自观测指标防监控噪声回灌。',
      },
      {
        label: '产品埋点通道（createEventReporter）',
        text: '仅发显式提交的标量分析事件，不读会话、账号或文件内容，按条数批量（512 条/批、队列 2048、30 秒间隔、21 秒排空期限）。',
      },
      {
        label: '会话日志通道（createSessionLogReporter）',
        text: '与产品通道彻底隔离队列与连接，严控压缩前请求 ≤ 4,000,000 字节（单条超限直接拒绝不截断），支持 per-event 与 per-batch（128 条 / 1MB / 1 秒连续 seq 区间）串行发送，默认 3 秒排空。',
      },
    ],
  },
  {
    tag: '设计共性',
    tone: 'neutral',
    heading: '高基数克制与主路径零阻塞是可观测性的底线',
    summary:
      '聚合指标严禁引入无限增长的高基数 ID，事件提交与导出在主循环外异步或尽力而为完成；即便采集端不可达，也绝不允许观测设施拖慢或阻塞 Agent 执行。',
  },
];

const PRIVACY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '默认只导“形状”、编译期超长类型断言、CI 剥离认证头与内部裁剪',
    points: [
      {
        label: '5 项正文开关默认全关',
        text: '客户遥测默认仅导长度、耗时、Token 与决策状态，用户 Prompt、助手回复、工具参数与输入输出、原始 API 体均默认打码或省略；System Prompt 仅 Beta 详细追踪按哈希去重发一次，模型思考原文外部永不导出。',
      },
      {
        label: '编译期防泄密类型约束',
        text: '内部分析 logEvent 拒绝裸字符串，必须显式断言为 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS 才能过 CI；敏感 PII 须标 _PROTO_ 前缀并在扇出 Datadog 前统一剥离。',
      },
      {
        label: '不可信 CI 剥离认证头与内部裁剪',
        text: '开启 CLAUDE_CODE_SUBPROCESS_ENV_SCRUB 时从子进程环境剥离 4 个携带 Authorization 的 OTLP Header，但保留 W3C TRACEPARENT 延续调用链；ant-trace 与 Perfetto 在外部构建中经死代码消除裁空。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '严格 FEEDBACK_ONLY、本地原文零改写、fail-closed 脱敏链与三字段去重',
    points: [
      {
        label: '严格反馈后导出（拒绝 FULL）',
        text: '仅允许 FEEDBACK_ONLY 或 DISABLED：只有在活跃会话收到新显式反馈（文本、评分、备注或撤回）后才释放截至该事件的日志前缀；模型请求、恢复、热重载与父会话反馈均不触发，直接调 emit() 无效。',
      },
      {
        label: '本地零改写 + fail-closed 脱敏链',
        text: '仅深拷贝不含 data 的 sourceEvent 与独立 body 副本送入 sessionTelemetry/record 脱敏链（本地权威日志不动）；任一插件抛错或丢失 sourceEvent 立刻丢弃该条不阻塞主循环（明示不内置默认词库，由部署方挂载规则）。',
      },
      {
        label: '非阻塞交接与服务端幂等去重',
        text: 'WeakMap<Session, seq> 记已移交最高序号，同步路径零等待；重启再反馈可能重发前缀，由采集端按 (session.id, session.format_version, event.seq) 统一去重。',
      },
    ],
  },
  {
    tag: '安全原则',
    tone: 'neutral',
    heading: '把脱敏边界从“人工自觉”固化到编译期与 fail-closed 运行时',
    summary:
      '靠开发者自觉打码极易遗漏；将隐私红线固化为编译期类型约束（Claude Code）或默认拒绝全量上传加脱敏失败即拦（DeepSeek Harness），才能在高频迭代中守住不外泄底线。',
  },
];

const REPLAY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '四端无密钥回放、结构归一化、workspace.expected 逐字节验盘与双层冒烟',
    points: [
      {
        label: '只替换模型响应流，其余全跑真实产物',
        text: 'test:snapshot 以真实子进程跑打包后的 lib/bin.js。dsh-llm-replay 按首次调用顺序回放选中的最高 replay 输入，写出当前 generation 的可比会话。replay.override.json 注入抛错、挂起和取消。覆盖 Headless、TS/Python SDK、ACP 与 Chromium/WebKit。CI 的 replay 只读。这里的 generation 是录制文件的代次，不是 agentPreset 的 Generation。',
      },
      {
        label: '结构归一化与独立 Schema 核对',
        text: 'normalizeSessionSnapshot 将动态 ID 映射为首次出现占位符、目录转 {{cwd}}，并按同类唯一样本独立核对 system-prompt.expected.md 与 tool-schemas.expected.json。',
      },
      {
        label: '验证外部世界而非模型自述',
        text: '改文件场景逐字节比对完整 workspace.expected/（record/refresh 绝不自动改写），配合 built-bin.e2e.ts 产物冒烟与无密钥自动跳过的真实 API test:e2e，彻底堵死“Mock 全绿但交付失败”的盲区。',
      },
    ],
  },
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'tengu_tree_sitter_shadow、auto-mode critique 与 VERIFICATION_AGENT',
    points: [
      {
        label: 'Shadow 双轨观察',
        text: '底层命令解析升级（如 Tree-sitter AST）先并行跑新旧两套逻辑并把分歧上报 tengu_tree_sitter_shadow，最终决策仍走旧路径，收敛后再切流。',
      },
      {
        label: 'claude auto-mode critique',
        text: '命令在 src/cli/handlers/autoMode.ts。querySource 是 auto_mode_critique，用来检查用户写给 Auto Mode 的规则是否清楚、是否互相矛盾。',
      },
      {
        label: 'VERIFICATION_AGENT',
        text: 'feature(\'VERIFICATION_AGENT\') 且 tengu_hive_evidence 为真时注册。提示词要求尝试弄坏实现，禁止改项目目录里的文件。PASS 步骤没有命令输出，或输出和重跑不一致，报告会被拒绝。',
      },
    ],
  },
  {
    tag: '评测要点',
    tone: 'neutral',
    heading: '确定性回放兜住工程回归，真实环境与对抗探测兜住模型退化',
    summary:
      '日常 PR 靠无密钥回放 + 真实产物 + 磁盘验收实现秒级确定性回归；关键路径叠加真实 API 冒烟、线上 Shadow 双轨观察与独立对抗验证，把代码回归与模型退化拆开治理。',
  },
];

const GATES_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '逐文件 100% 覆盖、HMR 热卸载、纯 Node 性能基准与 16 位结构哈希演进',
    points: [
      {
        label: '逐文件 100% 覆盖与热卸载零残留',
        text: 'test:coverage 对 packages/*/*/src 拆并发分区校验 100% 覆盖（未覆盖行优先删死代码，同时强调行覆盖率只是必要非充分条件）；每个注册表必测 HMR dispose 清理，进程异常退出自动打印 PID、文件与信号。',
      },
      {
        label: '纯 Node 性能基准门禁',
        text: 'test:bench 先构建 library 与 worker，严禁 TSX 参与计时，按大历史会话打开等真实路径卡死耗时、堆内存与缩放预算，作为 Linux PR 必过检查。',
      },
      {
        label: '16 位结构哈希日志版本兼容演进',
        text: 'docs/persistence-changes/ 提取会话头、JSONL 头行与全部事件生成 16 位十六进制 .schema.json 摘要对照不可变 finalized/vN.json 基线：加可选字段或更高 data.version 保旧分支走 same-version；改类型、删字段、改头版本或触及 @persistenceReserved 强制评审或 version-bump。',
      },
    ],
  },
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '从终端渲染帧率到冷启动延迟的全链路运行时自省',
    points: [
      {
        label: '交互体验纳入自观测',
        text: '除 API 与工具耗时外，连终端 UI 渲染流畅度都通过 fpsMetrics 纳入持续观测。',
      },
      {
        label: '低开销纪律固化进代码结构',
        text: '1.2MB OTLP 导出器懒加载、opt-out 两级缓存熔断与 Span 弱引用定时回收，共同守住冷启动速度与长会话内存稳定。',
      },
    ],
  },
  {
    tag: '全卷收束',
    tone: 'neutral',
    heading: '从架构基座到可观测与评测，现代 Agent 工程构成完整闭环',
    summary:
      '第二卷八章（第 05–12 章）由此闭环：第 05 章厘清编排范式与 Harness 基座，第 06–07 章夯实主循环、持久化与成本控制，第 08–10 章展开工具、安全与记忆技能，第 11 章扩展为多代理团队与长程自治，而第 12 章的可观测、脱敏与确定性门禁让整套复杂系统真正可排障、可灰度、可放心迭代。',
  },
];

export function P07ObservabilityView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="p07-observability-architecture"
        numberLabel="12.1"
        shortLabel="可观测性分层、因果追踪与通道隔离"
        title="一次跨多轮的 Agent 任务跑慢或跑偏，怎样同时看清总账费用、明细动作与耗时因果？"
        lead="指标不带 prompt.id。事件用 prompt.id 和 event.sequence。Span 靠 AsyncLocalStorage。会话 JSONL 用 parentUuid。DeepSeek Harness 把产品埋点和会话日志分成两条队列。"
        isFirst
        figure={<ObservabilityArchitectureSvg />}
        insights={OBSERVABILITY_INSIGHTS}
      />

      <VolumeTwoSection
        id="p07-privacy-redaction"
        numberLabel="12.2"
        shortLabel="隐私边界、出口脱敏与防泄密护栏"
        title="排障希望记得越全越好、安全要求发得越少越好，如何守住代码与凭证绝不外泄？"
        lead="Claude Code 侧重“默认只导元数据形状 + 编译期类型约束”，DeepSeek Harness 侧重“仅显式反馈后授权导出 + 外发副本 fail-closed 脱敏链”。"
        figure={<PrivacyRedactionSvg />}
        insights={PRIVACY_INSIGHTS}
      />

      <VolumeTwoSection
        id="p07-replay-verification"
        numberLabel="12.3"
        shortLabel="无密钥确定性回放、真实磁盘验收与在线验证"
        title="大模型输出不稳定、CI 不能每次调用真 API，怎么避免“单元测试全绿、交付产物却坏了”？"
        lead="纯手写 Mock 抓不住打包导出与竞态缺陷；两套系统分别通过离线四端无密钥回放验盘与在线双轨灰度、对抗验证补齐闭环。"
        figure={<ReplayVerificationSvg />}
        insights={REPLAY_INSIGHTS}
      />

      <VolumeTwoSection
        id="p07-release-gates"
        numberLabel="12.4"
        shortLabel="工程质量门禁、性能预算与日志格式兼容演进"
        title="几十个插件包高频发版，靠哪些自动化门禁守住代码质量、运行性能与历史会话可读性？"
        lead="长期演进的 Agent 底座不仅要防功能 Bug，还要用自动化门禁守住热卸载零残留、大历史会话打开性能与旧日志跨版本可读性。"
        figure={<ReleaseGatesSvg />}
        insights={GATES_INSIGHTS}
      />
    </div>
  );
}
