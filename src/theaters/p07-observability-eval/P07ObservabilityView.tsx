import { useState } from 'react';
import {
  CodeExampleFold,
  MarkdownCodeBlock,
} from '@/components/book/MarkdownCodeBlock';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AgentEvalSvg,
  DebugAttributionSvg,
  ObservabilityFundamentalsSvg,
  OnlineAndReleaseGatesSvg,
  ReplayVerificationSvg,
  TelemetryPrivacyGovernanceSvg,
  type PrivacySimMode,
} from './P07ObservabilitySvgs';

interface SceneTabsProps<T extends string> {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}

function SceneTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: SceneTabsProps<T>) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </span>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex flex-wrap items-center gap-1 rounded-full p-1"
        style={{ backgroundColor: 'var(--color-tab-track)' }}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   Chapter-wide 6-stage progressive roadmap
   Observe (13.1-13.3) -> Test, Eval & Ship (13.4-13.6)
   ========================================================================== */
const CHAPTER_ROADMAP = [
  {
    code: '13.1',
    sectionId: 'sec-obs-fundamentals',
    name: '可观测基础：四类核心数据',
    desc: '指标、事件、链路追踪与本地会话日志的分工及任务关联方式',
  },
  {
    code: '13.2',
    sectionId: 'sec-debug-attribution',
    name: '耗时、成本、权限与长任务排查',
    desc: '拆出审批等待耗时、4 类 Token 统计、权限审计与长任务追踪',
  },
  {
    code: '13.3',
    sectionId: 'sec-telemetry-privacy',
    name: '遥测上报与隐私脱敏',
    desc: '双通道隔离、低开销控制、编译期检查、密钥剥离与 fail-closed 脱敏',
  },
  {
    code: '13.4',
    sectionId: 'sec-deterministic-replay',
    name: '工程回归：无密钥录制回放',
    desc: '只替换大模型边界跑构建产物、故障注入与磁盘文件逐字节验收',
  },
  {
    code: '13.5',
    sectionId: 'sec-agent-evals',
    name: '效果评测：三层评分与稳定性',
    desc: '确定性代码验收、轨迹检查、裁判模型与 pass@k / pass^k 指标',
  },
  {
    code: '13.6',
    sectionId: 'sec-online-release-gates',
    name: '线上验证与持续发版门禁',
    desc: 'Shadow 双轨灰度、规则审查、独立验证与长期防退化 CI 门禁',
  },
];

/* ==========================================================================
   13.1 Observability Fundamentals: Four Data Layers & Linking
   ========================================================================== */
const OBS_FUNDAMENTALS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先建基本认知',
    tone: 'accent',
    heading: '传统接口查一条请求日志就够了，为什么 Agent 运行一次要拆成四类数据？',
    summary:
      '用户交给 Agent 一个任务（例如“修登录报错并补测试”），后台并不是调一次接口就结束，而是会展开成多轮模型推理、工具调用、权限确认甚至子 Agent 委派。事后排障要回答的，其实是三类结构完全不同的问题：',
    points: [
      {
        label: '看总账与趋势 → 汇总指标（Metrics）',
        text: '例如“团队本月一共花了多少费用、消耗了多少 Token、改动了多少行代码”。这类问题只需要可累加的数值计数器；为了不把时序数据库撑爆，==聚合指标层必须拒绝每次提问的随机 ID（prompt.id）等高基数维度==，连高频变更的客户端版本号（app.version）也应默认关闭。',
      },
      {
        label: '查单次动作 → 明细事件（Events）',
        text: '例如“昨天那条 git push 是谁放行的、某次提问一共调用了几次模型 API”。这类问题需要带时间戳的离散事件记录，靠 prompt.id 归拢同一次提问，并靠会话内单调递增的 event.sequence 恢复网络批量到达后可能乱序的发送次序。',
      },
      {
        label: '查耗时与完整因果 → 链路追踪（Traces）与本地会话日志',
        text: '例如“这 8 步里哪一步最慢、哪条工具结果对应哪次模型调用”。链路追踪（Span 树）用父子嵌套关系直接表达因果与耗时；而默认落盘的本地会话日志保证即使没接任何外部监控平台，也能完整回放和恢复整场对话。',
      },
    ],
  },
  {
    tag: '两家如何落地',
    tone: 'neutral',
    heading: '从入口建立统一关联，把离散事件、父子调用树与持久化日志串成一条完整链路',
    points: [
      {
        label: 'Claude Code',
        tone: 'claude',
        text: '收到用户输入时，入口代码生成 prompt.id，同时开启根 Span 并发出 user_prompt 事件。四层各守边界：① 8 个只增不减的 delta 汇总计数器（会话、代码行、PR、Commit、费用、Token、编辑决策、活跃时长），拒绝 prompt.id；② 明细事件从同一处代码并行写入内部分析流（tengu_*）与客户 OTel 流（logOTelEvent）；③ 6 类 Span 通过 AsyncLocalStorage 自动建立父子树（默认关闭，需显式开启遥测与追踪）；④ 默认落盘的本地 JSONL 日志里，工具结果的 parentUuid 指向发起它的 assistant 消息，上下文压缩清空物理 parentUuid 保前缀缓存，同时保留 logicalParentUuid 维持逻辑链路不断。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码骨架"
            badgeTone="claude"
            label="processTextPrompt.ts 与 logging.ts：入口生成关联 ID + 一次成功同步写入三层"
          >
            <MarkdownCodeBlock
              title="src/utils/processUserInput/processTextPrompt.ts & src/services/api/logging.ts"
              language="ts"
              code={`// 1. 入口同一处代码生成 prompt.id，同步开启根 Span 与 user_prompt 事件
const promptId = randomUUID();
setPromptId(promptId);
startInteractionSpan(userPromptText);
void logOTelEvent('user_prompt', { /* ... */ 'prompt.id': promptId });

// 2. 模型调用成功瞬间：同一处代码并行写入内部分析、客户 OTel 事件与 Span 树
logEvent('tengu_api_success', { model, inputTokens, outputTokens, costUSD });
void logOTelEvent('api_request', { model, input_tokens: String(inputTokens), /* ... */ });
endLLMRequestSpan(llmSpan, { success: true, inputTokens });`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: 'DeepSeek Harness',
        tone: 'deepseek',
        text: '以本地只追加的持久化会话日志为单一事实源，每一轮用户输入、模型完整响应流、工具调用与结果、权限与压缩事件都带严格递增的 event.seq 落盘；向上导出时拆成两类逻辑记录——ledger（与本地会话日志一一对应的镜像，带 session.id、session.format_version、event.seq）与 ops（agent-error / shutdown 两类运行告警，刻意省略 seq 以免与日志条目混淆）。',
        example: (
          <CodeExampleFold
            badge="DSH 源码接口"
            badgeTone="deepseek"
            label="SessionTelemetryRecord：ledger 日志镜像与 ops 运行告警的双通道数据模型"
          >
            <MarkdownCodeBlock
              title="packages/session/session-telemetry/src/index.ts"
              language="ts"
              code={`interface SessionTelemetryRecord {
  sourceEvent?: { sessionId: SessionId; envelope: Omit<SessionEvent, 'data'> };
  channel: 'ledger' | 'ops';                 // ledger 镜像事件日志；ops 仅承载运行告警
  time: number;
  severity: 'info' | 'warn' | 'error';       // 捕获时预映射告警级别（如 tool isError → error）
  attributes: Record<string, string | number>; // ledger 带 session.id / format_version / event.seq
  body: unknown;                             // 深拷贝后的独立载荷副本
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '承上启下',
    tone: 'neutral',
    heading: '明确四类数据的职责之后，日常排障到底要盯哪些核心维度？',
    summary:
      '知道“要记哪四类数据”只是第一步。真正面对“今天任务很慢、账单翻倍、某条命令被自动放行、后台任务跑了十几轮”时，数据字段怎么拆才能精准定位？下一节展开耗时、成本、权限与长任务四项排查维度。',
  },
];

/* ==========================================================================
   13.2 Core Debugging Dimensions: Latency, Cost, Permissions & Long-Horizon
   ========================================================================== */
const DEBUG_ATTRIBUTION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 耗时拆分',
    tone: 'accent',
    heading: '把「等用户点确认」从工具耗时里剥出来，并防住并发子请求 Span 归属错乱',
    points: [
      {
        label: '6 类 Span 调用树 + 单独计时 blocked_on_user',
        text: 'Claude Code 定义了 interaction → llm_request / tool（再拆 tool.blocked_on_user 与 tool.execution）/ hook 六类 Span，通过 AsyncLocalStorage 自动挂载父子层级。如果用户看高危确认框思考了 12.4 秒、命令实际只跑了 0.4 秒，不拆分就会把 0.4 秒的命令误判为 12.8 秒的性能退化。拆开后才能清晰区分：该去优化模型上下文与缓存（第 7 章），还是去调优权限规则减少无效弹窗（第 9 章）。',
      },
      {
        label: '并发子请求必须显式传 Span 句柄，并用 WeakRef 定时清理防泄漏',
        text: '一轮交互里主模型回复、话题分类、路径抽取常同时在跑。回填响应时不能隐式读取“最近打开的 Span”，必须==显式把各自的 llmSpan 句柄传给 endLLMRequestSpan(llmSpan, ...)==，防止先返回的后台小模型覆盖主请求耗时。此外，流中断或抛异常时未正常结束的 Span 靠 WeakRef + 30 分钟后台清理强制回收，防止追踪系统自身内存泄漏。',
      },
    ],
  },
  {
    tag: '2. 成本与缓存统计',
    tone: 'claude',
    heading: '4 类 Token 分单价实时累加、跨 /resume 续算，直接联动第 7 章前缀缓存排查',
    points: [
      {
        label: '不拆 4 类 Token 就算不准钱，更看不出前缀缓存是否被破坏',
        text: '每次模型调用成功后，cost-tracker.ts 即时把用量按模型和 4 类 Token（input、output、cacheRead、cacheCreation）分别累加——缓存读命中价格远低于普通输入，混合统计既算错账单，也掩盖了前缀缓存失效。一旦 api_request 流水里 cache_read_tokens 突然归零、cache_creation_tokens 飙升，就能立刻定位到第 7 章 7.2 节的缓存失效点（例如工具列表顺序变动或 System Prompt 被中途改写）。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码骨架"
            badgeTone="claude"
            label="api_request 客户事件字段：一次模型调用的完整资源账本"
          >
            <MarkdownCodeBlock
              title="src/services/api/logging.ts · logOTelEvent('api_request', ...)"
              language="ts"
              code={`void logOTelEvent('api_request', {
  model,
  input_tokens: String(usage.input_tokens),
  output_tokens: String(usage.output_tokens),
  cache_read_tokens: String(usage.cache_read_input_tokens),
  cache_creation_tokens: String(usage.cache_creation_input_tokens),
  cost_usd: String(costUSD),
  duration_ms: String(durationMs),
  speed: fastMode ? 'fast' : 'normal',
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '派生子调用单独计费，跨会话恢复不从零清零',
        text: '主循环内部触发的派生子调用（如内部 advisor 调用）单独计费上报，避免漏算成本；累计费用状态持久化到项目配置中，/resume 恢复旧会话时按会话 ID 接续累加，用户随时用 /cost 核对总账。',
      },
    ],
  },
  {
    tag: '3. 权限审计与长任务追踪',
    tone: 'neutral',
    heading: '把「谁放行了高危命令」与第 12 章的多 Agent / 自治循环同样纳入追踪闭环',
    points: [
      {
        label: '权限决策唯一出口四路扇出（Claude Code logPermissionDecision）',
        text: '所有工具批准或拒绝都收口到一个函数，结构化记录 source（config 配置规则、hook、user_temporary 单次允许、user_permanent 永久允许、classifier 分类器、user_reject 用户拒绝、user_abort 用户中止）以及实际弹出确认框时的等待毫秒数（配置自动放行时不计），同时扇出到内部分析事件（用于统计审批通过与拒绝比例）、代码编辑决策计数器、工具上下文（供 tool.blocked_on_user Span 标明来源）和客户 tool_decision 事件——安全复盘时可以明确查清是人工确认、配置规则还是分类器放行。',
      },
      {
        label: '长任务自治循环与子会话 Fork 串联（承接第 12 章）',
        text: 'Claude Code 针对 /goal 在会话记录中持续累计结构化 goal_status（目标条件、迭代轮数、总耗时、Token 与评估判词），针对 /loop 发送带语义的调度/唤醒/保活/回收事件；DeepSeek Harness 则在子会话与 Fork 的 ledger 属性中记录 session.parent_id 与 session.seed_length（继承前缀长度），默认实时捕获只上报子会话自有后缀避免重复统计父历史，而开启 includeHistory 按需导出时也可凭 seed_length 精确区分继承前缀与新增事件。',
      },
    ],
  },
  {
    tag: '承上启下',
    tone: 'neutral',
    heading: '本地和单次任务都能查清了，一旦要把这些数据往外上报给生产监控平台，会立刻遇到哪两个难题？',
    summary:
      '第一是性能与队列稳定性：大体积会话日志和几百字节的产品埋点如果混在一条管道里，或者上报阻塞了主循环，观测设施本身就会拖垮产品；第二是隐私安全：Agent 能读到私有源码和本机密钥，怎么从机制上防止敏感内容随遥测泄漏？下一节专门讲遥测上报与隐私脱敏。',
  },
];

/* ==========================================================================
   13.3 Production Telemetry Governance: Channel Isolation & Privacy
   ========================================================================== */
const TELEMETRY_PRIVACY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 传输隔离与低开销',
    tone: 'accent',
    heading: '把轻量埋点和大体积会话日志物理隔离，确保观测设施绝不阻塞 Agent 主循环',
    points: [
      {
        label: 'DeepSeek Harness：共享工厂零副作用 + 双通道独立队列 + 4 MB 拒收不截断',
        text: '@deepseek-ai/dsh-otel 只提供 ctx.otel 共享工厂（createEventReporter 与 createSessionLogReporter），单独挂载不分配全局 Provider、不连网、不隐式读取环境变量认证头，且关闭导出器自观测指标。上层把数据拆成两条完全隔离的通道：① 产品埋点（dsh-host-product-telemetry-otel）只收显式挑选的标量字段，按 512 条/批、队列 2048、30 秒间隔发送，退出最多等 21 秒；② 会话日志（dsh-session-telemetry-otel）走独立队列与连接，默认逐条发或按批（128 条 / 1 MB / 1 秒）发送、退出等 3 秒，对未压缩整包设 4,000,000 字节硬上限——==单条超限直接拒收而不静默截断，避免大日志既堵死轻量统计又传出半截损坏日志==。',
      },
      {
        label: 'Claude Code：1.2 MB 导出器懒加载 + opt-out 两级缓存 + 编译期裁除内部设施',
        text: '三条 OTLP 协议导出器合计约 1.2 MB，不在 CLI 启动时静态导入，而是在开启遥测后按协议动态 import()；面向 API/企业版的 BigQuery 指标管线用==1 小时内存缓存 + 24 小时磁盘缓存==将高频 claude -p 的组织 opt-out 检查压到每天约一次网络请求，非必要流量关闭时直接停发。此外，ant-trace 与 Perfetto 火焰图追踪在外部构建中通过编译期开关（feature("PERFETTO_TRACING")）直接做死代码消除。',
      },
    ],
  },
  {
    tag: '2. Claude Code 隐私防线',
    tone: 'claude',
    heading: '默认只传元数据 + TypeScript 编译期拦截 + 不可信 CI 子进程剥离 23 个密钥',
    points: [
      {
        label: '正文开关默认全关，提示词默认替换为 <REDACTED>',
        text: '源码中 OTEL_LOG_USER_PROMPTS、OTEL_LOG_TOOL_DETAILS、OTEL_LOG_TOOL_CONTENT 全部默认关闭（官方文档中新增的助手回复与原始请求体开关同样默认关闭）；默认只上报字数、耗时、Token 与状态等元数据，模型思考原文在外部版本永不导出。',
      },
      {
        label: '通过 TypeScript 类型约束在编译期拦截裸字符串传入',
        text: '内部 logEvent 的元数据值只收 boolean | number | undefined，直接拒绝裸 string。若确需传字符串，开发者必须显式断言为 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS（底层定义为 never），把隐私核验前移到编译与评审期；受控敏感名统一标 _PROTO_ 前缀路由至受控 BigQuery 专列，并在扇出 Datadog 等通用监控前由 stripProtoFields() 统一剥离。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码骨架"
            badgeTone="claude"
            label="src/services/analytics/index.ts：never 类型防误传与 _PROTO_ 剥离"
          >
            <MarkdownCodeBlock
              title="src/services/analytics/index.ts"
              language="ts"
              code={`// 元数据只允许 boolean | number，直接拒绝裸 string
type LogEventMetadata = { [key: string]: boolean | number | undefined };

// 必须显式断言核验后才能传入非敏感字符串，把隐私审计前移到编译期
export type AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS = never;
export type AnalyticsMetadata_I_VERIFIED_THIS_IS_PII_TAGGED = never;

// 扇出到 Datadog 等非一方通用后端前统一剥离所有 _PROTO_* 受控字段
export function stripProtoFields<V>(metadata: Record<string, V>): Record<string, V> {
  let result: Record<string, V> | undefined;
  for (const key in metadata) {
    if (key.startsWith('_PROTO_')) {
      result ??= { ...metadata };
      delete result[key];
    }
  }
  return result ?? metadata;
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '不可信 CI 场景剥离 23 个高危环境变量，按需注入 W3C TRACEPARENT',
        text: '当 CLAUDE_CODE_SUBPROCESS_ENV_SCRUB 开启（如面向外部 PR 的 CI 场景），启动子进程前自动剥离 23 个高危环境变量及其 INPUT_* 副本（含模型密钥、云凭证、GitHub 令牌及 4 个带 Bearer 的 OTLP Header 变量），防止恶意仓库诱导执行 echo $KEY 窃取凭证；同时保留无凭证的 OTEL_EXPORTER_OTLP_ENDPOINT，且据官方文档在追踪开启时向子进程注入 W3C TRACEPARENT（只传链路关联 ID，不传导出凭据）。',
      },
    ],
  },
  {
    tag: '3. DeepSeek Harness 隐私与脱敏',
    tone: 'deepseek',
    heading: '禁止全量上传模式，仅在显式反馈后深拷贝走 fail-closed 脱敏并做接收端去重',
    points: [
      {
        label: '严格反馈后按需捕获，误配 FULL 直接启动失败',
        text: 'dsh-session-telemetry-otel 仅接受 FEEDBACK_ONLY（默认）与 DISABLED，配置成全量上传 FULL 会直接抛错拒启，直接调 emit() 为空操作。只有活跃会话收到用户新的显式反馈（提交反馈、点赞/点踩或修改备注），才导出截至该步的规范日志前缀；日常对话、恢复历史会话、热重载及继承自父会话的反馈都不会触发外发。',
      },
      {
        label: '副本脱敏不改本地原件，异常即丢弃，重发靠三元组幂等去重',
        text: '捕获协调器先深拷贝事件载荷，再送入 session-telemetry/record 脱敏流水线（waterfall）。框架本身不硬编码敏感词库，由部署方按需挂载脱敏规则链；==任一监听器抛异常都在协调器内按 fail-closed 策略直接拦截并丢弃该条记录==，本地持久化日志永不被改写。内存用 WeakMap 记已移交最高序号，重启后再次反馈导致的重叠前缀由接收端按 (session.id, session.format_version, event.seq) 幂等去重。',
        example: (
          <CodeExampleFold
            badge="DSH 源码契约"
            badgeTone="deepseek"
            label="session-telemetry/record 脱敏扩展点签名"
          >
            <MarkdownCodeBlock
              title="packages/session/session-telemetry/src/index.ts"
              language="ts"
              code={`// 脱敏扩展点：只作用于深拷贝后的外发副本，不改本地持久化日志
// 监听器不调用 next() 即替换下游；任意监听器抛异常 → 协调器按 fail-closed 直接丢弃本条
ctx.on('session-telemetry/record', (record, next) => {
  const cleaned = redactSecrets(next());
  return cleaned;
});`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '承上启下 · 进入后半章',
    tone: 'neutral',
    heading: '可观测体系闭环之后：修好问题、改完代码或换了模型，怎么测试、评测并安全发版？',
    summary:
      '前半章（13.1–13.3）讲清了 Agent 运行时“记什么、看什么、怎么安全上报”。接下来后半章（13.4–13.6）顺着研发与发版节奏推进：先用无密钥录制回放测准代码逻辑（13.4），再用离线评测评估模型与提示词效果（13.5），最后靠线上灰度、独立验证与 CI 门禁守住长期演进（13.6）。',
  },
];

/* ==========================================================================
   13.4 Engineering Regression Testing: Keyless Replay & Disk Verification
   ========================================================================== */
const REPLAY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先破两个误区',
    tone: 'accent',
    heading: '为什么测 Agent 代码时，「全写 Mock」和「每次 CI 调真 API」两条路都走不通？',
    points: [
      {
        label: '全用 Mock 测不出真实打包与集成事故',
        text: '手写替身只能证明桥接层在搬运对象，根本抓不住构建产物默认导出覆盖具名导出、模块单例分裂、文件系统竞态或 tsx 转译掩盖的异步收尾时序问题。DeepSeek Harness 的工程复盘直接记录过「单元测试全绿、交付产品却坏了」的真实事故。',
      },
      {
        label: '每次 PR 调用真实 API 成本高且容易误报',
        text: '整条 Agent 链路里，真正具有非确定性的只有大模型响应这一环；其余的参数解析、工具并发、权限拦截、文件落盘与协议投影全都是确定性代码。如果把工程代码回归和大模型随机波动绑死在一起，CI 会频繁因模型措辞变化而随机失败。',
      },
    ],
  },
  {
    tag: '核心解法：只替换模型边界',
    tone: 'deepseek',
    heading: 'DeepSeek Harness 的无密钥录制回放体系：跑真实构建产物 + 逐字节验收磁盘文件',
    points: [
      {
        label: '一套录制样本覆盖四类真实交付入口（零 API Key）',
        text: '@deepseek-ai/dsh-llm-replay 直接从最新版本已录制会话文件（如 session.v4.jsonl）中提取压缩过的 Assistant 流与显式标记的本地压缩响应，在 CI 中只替换模型适配器这一环，其余全部通过真实构建产物（CI 设 DSH_EXAMPLE_MODE=lib，纯 Node 运行 lib/bin.js）启动运行，覆盖四类入口：snapshots/session（Headless CLI）、snapshots/sdk 与 python-sdk-single-exe（TS / Python SDK）、snapshots/acp（ACP 协议子进程）以及 snapshots/web（Chromium 与 WebKit 浏览器）。',
      },
      {
        label: '字段归一化 + 请求头比对 + 磁盘文件逐字节验收',
        text: '比对会话快照前，先把随机 ID 归一为带类型占位符（保父子身份关系）、本地目录替换为 {{cwd}}、省略正文中的 seq 与时间戳字段；对固定请求头的场景，独立核对 system-prompt.expected.md 与 tool-schemas.expected.json，==一旦改动工具描述或系统提示词意外破坏前缀缓存，CI 立刻拦截==。凡涉及改文件的场景，必须逐字节比对整个 workspace.expected/ 目录（含断言未修改文件逐字节不变），不能只检查模型回复文本中是否包含“已修复”——且 record / refresh 命令严禁自动改写预期工作区，防止将错误结果误覆盖为基准预期。',
      },
      {
        label: '故障注入与零 sleep 精确取消（replay.override.json）',
        text: '常规会话录制无法还原网络断流和流中挂起。回放适配器支持用 replay.override.json 覆盖单步脚本：kind: "throw" 可先输出部分前缀分片再抛出错误（配合 accepted 标记区分分片前后失败，断言失败分片绝不产生脏消息或重复工具副作用）；kind: "hang" 输出前缀分片后写入 readyFile 信号文件并挂起等待取消，测试脚本检测到信号文件后再发 Abort，彻底避免固定 sleep / setTimeout 引起的时序不稳定。',
        example: (
          <CodeExampleFold
            badge="DSH 源码结构"
            badgeTone="deepseek"
            label="ReplayEntry 联合类型：用 chunks / throw / hang 把异常路径变成确定性回归"
          >
            <MarkdownCodeBlock
              title="packages/test-support/llm-replay/src/index.ts"
              language="ts"
              code={`export type ReplayEntry =
  | { kind: 'chunks'; chunks: StreamChunk[] }
  | {
      kind: 'throw';
      chunks: StreamChunk[]; // 可先输出前缀分片再抛错，验证残片清理与防重放
      message: string;
      code: string;
      accepted?: boolean;
    }
  | {
      kind: 'hang';
      readyFile?: string;    // 输出前缀后落盘信号文件，测试侧收到后再触发取消，替代固定 sleep
    };`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '分层配合',
    tone: 'neutral',
    heading: '离线回放守住日常 PR，有密钥时保留真实 API 冒烟验证端到端通路',
    points: [
      {
        label: '优先使用真实实现，只 mock 昂贵或不确定边界',
        text: '即便在包级桥接测试中（如 makeBridgeHarness()），也只把最外层的 LLM 换成脚本化 MockAdapter，下游的 Agent Loop、会话存储、工具注册表与 JSONL 持久化全部用真实实现。',
      },
      {
        label: '无密钥不阻塞贡献者，有密钥时保留真实 API 冒烟测试',
        text: 'DeepSeek Harness 明确区分：test:snapshot（CI 强制只读 DSH_SNAPSHOT=replay）与 test:web 负责每次 PR 秒级拦截代码与产物回归；test:e2e 则启动已交付 profile 发送真实提示词，覆盖多轮对话、文件写入、工具调用与流中取消，无密钥环境自动跳过不阻塞 CI，有密钥时直接验证真模型端到端链路。',
      },
    ],
  },
  {
    tag: '承上启下',
    tone: 'neutral',
    heading: '录制回放验证了「代码逻辑没改坏」，但它回放的是旧响应——换了新模型或改了提示词，怎么衡量真实效果？',
    summary:
      '这就是工程回归测试（13.4）与效果评测 Eval（13.5）的分水岭：录制回放不调用真实大模型，测不出策略、提示词和模型升级带来的能力变化。下一节专门讲 Agent 离线效果评测。',
  },
];

/* ==========================================================================
   13.5 Agent Evaluation (Offline Evals): 3-Tier Graders & Stability
   ========================================================================== */
const AGENT_EVAL_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 评测集怎么建',
    tone: 'accent',
    heading: '从真实失败案例和核心任务沉淀评测集，每条用例自带隔离环境与明确验收标准',
    points: [
      {
        label: '把线上故障和用户高频场景固化为离线任务集',
        text: '借助前半章 13.1–13.3 收集到的真实会话轨迹与脱敏失败案例，把反复出错的典型场景（例如跨文件重构、权限边界处理、长上下文压缩后继续修改）沉淀为可重复执行的离线评测任务：包含固定初始仓库快照、任务指令与清晰的完成判定条件。',
      },
      {
        label: '每次评测在干净隔离环境中运行，消除环境污染',
        text: '同一批任务在切换模型版本、调整系统提示词、修改工具描述或改动压缩阈值后重复运行，必须每次重置工作区与外部依赖状态，保证前后分数变化反映的是 Agent 能力本身而非残留文件干扰。',
      },
    ],
  },
  {
    tag: '2. 三层评分方法',
    tone: 'neutral',
    heading: '优先用确定性代码验收，再用轨迹检查效率和合规，最后用校准后的裁判模型评开放维度',
    points: [
      {
        label: '第 1 层 · 确定性外部状态验收（Code-based Grader）',
        text: '与 13.4 一样坚持“验证真实结果而非模型自述”——在隔离沙箱直接跑单元测试、类型检查、编译构建、接口返回或磁盘状态比对。它速度快、成本低、零主观偏差，==凡是能用代码明确判定对错的结果，都不要交给模型打分==。',
      },
      {
        label: '第 2 层 · 执行轨迹与资源效率检查（Transcript / Trajectory）',
        text: '只看最终结果通过还不够，还需回看 13.1/13.2 记录下的会话轨迹：检查 Agent 是否陷入重复调用同一工具的死循环、是否触发越权拦截、总轮次与 Token/缓存消耗是否异常膨胀。结果正确但绕路消耗 5 倍成本，轨迹评测会立刻标出异常。',
      },
      {
        label: '第 3 层 · 校准后的 LLM-as-a-Judge 评分清单（Rubric）',
        text: '针对方案设计说明、代码可读性等没有唯一标准答案的维度，把评分标准拆成逐条客观是非题（评分清单 / Rubric），交由独立裁判模型打分；定期用人工标注集校准裁判一致性，并在送审前剥离主模型的自我辩解，防止确认偏误。',
      },
    ],
  },
  {
    tag: '3. 非确定性稳定性指标',
    tone: 'neutral',
    heading: '单次运行通过说明不了稳定：必须多次采样，同时区分 pass@k 与 pass^k',
    points: [
      {
        label: 'pass@k（能力上限）vs pass^k（生产稳定性）',
        text: '大模型采样存在随机性。假设同一任务单次通过率 p = 75%，重复运行 5 次：pass@5（5 次中至少成功 1 次）高达 99.9%，衡量的只是模型的能力上限；而 pass^5（连续 5 次全部成功）会骤降到 23.7%。==探索型交互任务可以参考 pass@k，但面向生产交付与第 12 章无人值守自动任务时，必须盯紧 pass^k==。',
      },
      {
        label: '区分能力评测集与回归评测集',
        text: '能力评测集用来测新模型或新架构能解决多难的问题（允许通过率还在爬坡）；核心回归评测集则要求高 pass^k，一旦某次提示词或工具改动把既有高频任务的稳定性拉低，发版前就应及时回退。',
      },
    ],
  },
  {
    tag: '承上启下',
    tone: 'neutral',
    heading: '离线回归测试和离线效果评测都过了，但真实线上总有评测集覆盖不到的长尾环境——上线与长期迭代怎么守住底线？',
    summary:
      '离线评测只能在有限任务集里运行，无法穷举真实用户的奇异 Shell 语法、自定义规则和半年后攒下的超大历史会话。最后一节看上线阶段的灰度验证与长期发版 CI 门禁。',
  },
];

/* ==========================================================================
   13.6 Online Verification & Continuous Release Gates
   ========================================================================== */
const ONLINE_RELEASE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 上线与交付期验证（Claude Code）',
    tone: 'claude',
    heading: '用双轨灰度、规则静态审查与独立只读验证 Agent 补足离线评测盲区',
    points: [
      {
        label: '高危解析器升级：先跑 Shadow 双轨灰度，差异收敛后再正式切换',
        text: '将命令安全检查从旧版字符串拆分升级到更严谨的 Tree-sitter 语法树解析时，如果直接全量替换，极易在各类复杂 Shell 语法中误拦正常命令或放行危险命令。Claude Code 在线上同时跑新旧两套解析，实际拦截决策依然按旧路径走，把新旧分歧通过 tengu_tree_sitter_shadow 上报遥测；等真实流量里的边界分歧全部排查收敛后再正式切换为主路径。',
      },
      {
        label: '规则生效前做静态审查（claude auto-mode critique）',
        text: '用户在 Auto Mode 下写的一堆自然语言允许/禁止条款，容易暗藏语义含糊或前后冲突的漏洞。专门命令 claude auto-mode critique（querySource: auto_mode_critique）会调独立模型逐条审视整份规则集，提前找出过宽授权和易被提示注入钻空子的表述。',
      },
      {
        label: '复杂改动交付前的独立只读验证 Agent（VERIFICATION_AGENT）',
        text: '在开启实验特性（feature("VERIFICATION_AGENT") 且 tengu_hive_evidence 为真）后，面对 3 个以上文件改动、后端接口或基础设施变更，契约要求主 Agent 拉起独立只读子 Agent（subagent_type="verification"），禁用写文件工具并强制执行真实命令与边界探测。两道防失真规则尤为关键：① 独立输入不带偏见：==主 Agent 禁止把自己的测试结果或“已经通过”结论传给验证者==；② 抽查核对防报告失真：只有验证者可判 PASS / FAIL / PARTIAL，==即便判 PASS，主 Agent 也必须抽查重跑报告里的 2～3 条命令核对真实输出==，缺失命令块或输出不符立即发回验证 Agent 重新核查。',
        example: (
          <CodeExampleFold
            badge="Claude Code 契约骨架"
            badgeTone="claude"
            label="src/constants/prompts.ts：VERIFICATION_AGENT 独立对抗验证闭环"
          >
            <MarkdownCodeBlock
              title="src/constants/prompts.ts（VERIFICATION_AGENT 核心契约要点）"
              language="text"
              code={`触发条件：非平凡改动（3+ 文件编辑 / 后端 API 变更 / 基础设施变更）
执行角色：独立只读子 Agent（subagent_type="verification"，禁用写文件工具）

1. 独立输入：仅传原始需求、全部改动文件列表与实现方案
   × 严禁附带主 Agent 自己的测试结果或“已经工作”声明（防确认偏误）
2. 裁决权限：仅验证者可给 PASS / FAIL / PARTIAL（主 Agent 不得自判 PARTIAL）
   - 每条 PASS 必须附带实际运行的命令与真实输出证据
3. 复测与抽查：
   - FAIL → 主 Agent 修复后带问题项 resume 验证者复测，直到 PASS
   - PASS → 主 Agent 抽查重跑 2~3 条报告命令核对输出；不符或无命令块发回重新核查`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '2. 长期迭代发版门禁（DeepSeek Harness × Claude Code）',
    tone: 'deepseek',
    heading: '把覆盖率与热卸载、纯 Node 性能/帧率与历史会话格式兼容固化进 CI 硬门禁',
    points: [
      {
        label: '逐文件 100% 覆盖 + HMR 热卸载清理 + 并发安全零容忍',
        text: 'DeepSeek Harness 的 vitest.config.ts 对 packages/*/*/src 执行逐文件语句、分支、函数、行四项 100% 覆盖门禁（CI 并发分区跑 test:coverage:partitioned，子进程异常退出由 coverage-fork-diagnostics.ts 打印 PID、文件、退出码与信号），并明确原则：==未覆盖代码往往意味着应直接删掉死代码，而不是编写无意义的补覆盖测试==。每个注册表都必须通过 HMR dispose 清理测试防监听器残留；仅在单独运行时通过、并发执行时失败的用例一律视为测试缺陷。',
      },
      {
        label: '纯 Node 构建产物性能基准 + 真实产物冒烟 + 终端帧率监控',
        text: '开发阶段常使用 tsx 运行 TypeScript，但转译层会掩盖真实耗时与打包问题。DeepSeek Harness 的 test:bench 先构建 library 与 worker，再用纯 Node 针对打开大历史会话等关键路径校验耗时、堆内存占用与规模增长斜率，并配 built-bin / built-lib 产物冒烟断言无意外 default 导出；Claude Code 则通过 src/context/fpsMetrics.tsx 持续记录终端平均帧率（lastFpsAverage）与 1% 低帧率（lastFpsLow1Pct），确保流式输出变长时界面渲染退化同样可见。',
      },
      {
        label: '历史会话日志不可变 Schema 基线（确保老用户的会话文件永远可读）',
        text: 'DeepSeek Harness 以 packages/core/session/src/types.ts 中的 SESSION_FORMAT_VERSION 为唯一写入器版本真源（连 alpha / beta / rc 预发布版本也确立向后兼容义务）。scripts/persistence-schema.ts 自动扫描会话头、JSONL 头行与全部事件类型，生成按结构哈希（16 位十六进制）索引的 .schema.json，并与 docs/persistence-changes/finalized/v4.json 不可变基线逐项比对——==新增可选字段直接同版本放行；任何可能读坏老日志的改动（含 @persistenceReserved 保留字段误用）都在 CI 直接拦截，强制评审或升 N+1 版本并补齐相邻迁移 codec==。',
        example: (
          <CodeExampleFold
            badge="DSH 兼容基线结构"
            badgeTone="deepseek"
            label="docs/session-format-status.zh.md：写入器版本、定稿基线与发布证据单一真源"
          >
            <MarkdownCodeBlock
              title="docs/session-format-status.zh.md & scripts/persistence-schema.ts"
              language="yaml"
              code={`# 1. 代码唯一写入器版本真源：packages/core/session/src/types.ts
SESSION_FORMAT_VERSION: 4

# 2. 定稿兼容性基线（不可变检查点：docs/persistence-changes/finalized/v4.json）
latestFinalizedVersion: 4

# 3. 已发布产品证据（预发布 rc 同样确立向后兼容义务，开发主干绝不回退）
latestReleasedVersion: 4
evidenceTag: dsh-v0.2.0-rc.2

# CI 裁决：新增可选字段 → 保留 v4 放行；破坏性改动 → 拦截，强制评审或升 v5 + 补 4→5 迁移`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '子系统闭环 · 衔接到第 14 章',
    tone: 'neutral',
    heading: '七大核心子系统全部拆完，下一章用真实源码流程图把全链路装回同一条时间线',
    summary:
      '至此，第 05–13 章已经把现代 Agent 运行时的架构哲学、执行循环与持久化、上下文与成本控制、工具与 MCP 编排、权限与安全沙箱、记忆检索与技能（含第 11 章 RAG 流水线）、多 Agent 协作与自治循环，以及可观测、上报脱敏、工程回放、效果评测与发版门禁全部拆清。最后一章（第 14 章）不再引入新概念，而是直接对照 Claude Code 与 DeepSeek Harness 的真实源码，把这些模块装回同一张两层交互执行流程图，逐节点下钻看清一条真实任务从进门到收尾的全过程。',
  },
];

export function P07ObservabilityView() {
  const [privacyMode, setPrivacyMode] = useState<PrivacySimMode>('normal');

  const handleJumpSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full space-y-14">
      {/* Chapter-wide 6-stage progressive roadmap */}
      <div className="surface-outer p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <p
            className="text-sm font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            全章总览：前半章讲清运行时「记什么、看什么、怎么安全上报」，后半章讲清迭代时「代码怎么测、效果怎么评、发版怎么把关」
          </p>
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            点击卡片直达对应小节
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTER_ROADMAP.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleJumpSection(item.sectionId)}
              className="group cursor-pointer rounded-xl bg-[var(--color-bg-nested)] p-3 text-left transition-colors hover:bg-[var(--color-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="font-mono-num inline-flex h-5 items-center rounded-full px-2 text-[11px] font-bold"
                  style={{
                    color: 'var(--color-accent)',
                    backgroundColor: 'var(--color-accent-soft)',
                  }}
                >
                  {item.code}
                </span>
                <span
                  className="truncate text-[13px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {item.name}
                </span>
              </div>
              <p
                className="text-[12px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* 13.1 */}
      <VolumeTwoSection
        id="sec-obs-fundamentals"
        numberLabel="13.1"
        shortLabel="可观测基础：Agent 运行要记录哪四类数据"
        title="一次 Agent 任务跨越多轮模型调用、工具执行和人工审批：为什么单靠普通日志查不清，必须拆成指标、事件、追踪与会话日志四类数据？"
        lead="把 Agent 真正投入工程运行后，第一步是“看得见”——先搞清汇总指标、明细事件、链路追踪和本地会话日志各自解决什么问题，以及它们如何通过唯一标识和父子指针关联回同一次任务。"
        isFirst
        figure={<ObservabilityFundamentalsSvg />}
        insights={OBS_FUNDAMENTALS_INSIGHTS}
      />

      {/* 13.2 */}
      <VolumeTwoSection
        id="sec-debug-attribution"
        numberLabel="13.2"
        shortLabel="耗时、成本、权限与长任务排查"
        title="四类数据记下来之后，日常排障具体看什么：如何拆出等待人工确认的耗时、算清 4 类 Token 账单，并查明高危命令是谁放行的？"
        lead="很多团队上了监控依然定位不了问题，根因在于把人类等待耗时混进了工具执行、把缓存命中与普通输入混成一笔总 Token、或者只记了命令跑过却没记批准来源。这一节把耗时瀑布、分价计费、权限审计与长任务追踪一次拆透。"
        figure={<DebugAttributionSvg />}
        insights={DEBUG_ATTRIBUTION_INSIGHTS}
      />

      {/* 13.3 */}
      <VolumeTwoSection
        id="sec-telemetry-privacy"
        numberLabel="13.3"
        shortLabel="遥测上报：通道隔离、低开销与隐私脱敏"
        title="要把数据汇总上报给团队监控平台时，如何做到通道隔离不拖慢主循环，同时从机制上防住源码与本机密钥泄漏？"
        lead="本地能查清之后，进入生产上报阶段会立刻面对性能与安全两条红线：一方面要隔开轻量埋点与大体积会话日志并压低冷启动开销，另一方面不能依赖人工自觉脱敏，必须把防泄漏写进默认开关、类型系统、子进程清理与 fail-closed 脱敏流水线。"
        controls={
          <SceneTabs
            label="切换场景，对比正常上报与异常拦截："
            value={privacyMode}
            onChange={setPrivacyMode}
            options={[
              { id: 'normal', label: '正常上报路径' },
              { id: 'fault', label: '模拟异常拦截' },
            ]}
          />
        }
        figure={<TelemetryPrivacyGovernanceSvg mode={privacyMode} />}
        insights={TELEMETRY_PRIVACY_INSIGHTS}
      />

      {/* 13.4 */}
      <VolumeTwoSection
        id="sec-deterministic-replay"
        numberLabel="13.4"
        shortLabel="工程回归测试：无密钥录制回放与结果验收"
        title="查清问题改完代码后怎么回归验证：每次 CI 调用真实 API 成本高且不稳定，全写 Mock 又测不出打包故障，工程上怎么破局？"
        lead="整条 Agent 链路里，只有大模型响应本身具有非确定性，其余代码、打包产物与磁盘操作全是确定性的。只替换模型边界跑构建产物，再用故障注入复现断流和取消，最后逐字节验收磁盘工作区，才能彻底消灭「单测全绿、发版就坏」。"
        figure={<ReplayVerificationSvg />}
        insights={REPLAY_INSIGHTS}
      />

      {/* 13.5 */}
      <VolumeTwoSection
        id="sec-agent-evals"
        numberLabel="13.5"
        shortLabel="效果评测（Eval）：三层评分与稳定性指标"
        title="录制回放验证了代码没改坏，但如果换了新模型、改了提示词或工具描述，如何科学评估 Agent 解决问题的真实准确率与稳定性？"
        lead="工程回归测试与效果评测回答的是两个不同的问题。这一节拆解如何从真实失败样本沉淀评测集，按「确定性代码验收 → 轨迹效率检查 → 校准后的裁判模型」三层评分，并用 pass@k 与 pass^k 度量非确定性输出下的真实稳定性。"
        figure={<AgentEvalSvg />}
        insights={AGENT_EVAL_INSIGHTS}
      />

      {/* 13.6 */}
      <VolumeTwoSection
        id="sec-online-release-gates"
        numberLabel="13.6"
        shortLabel="线上验证与发版门禁：双轨灰度与长期防退化"
        title="离线测试与评测都通过之后，上线过程如何用灰度与独立验证控住长尾风险，持续迭代半年后又靠哪些 CI 门禁防止性能与老会话退化？"
        lead="离线评测集无法穷举真实生产环境的全部边界。这一节收束上线阶段的 Shadow 双轨灰度、规则审查与独立只读验证闭环，以及守住长期迭代的覆盖率、热卸载清理、纯 Node 性能基准与历史会话格式兼容门禁。"
        figure={<OnlineAndReleaseGatesSvg />}
        insights={ONLINE_RELEASE_INSIGHTS}
      />
    </div>
  );
}
