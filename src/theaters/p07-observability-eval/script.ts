import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const P07_ACTS: TheaterAct[] = [
  {
    id: 'p07-obs-eval',
    tone: 'compare',
    badge: '07 · 可观测性、测试与评测',
    title: '四维度可观测与验证架构 + 排障发版实战台',
    narration:
      'Agent 是多轮、非确定、会改本地文件的系统：上线前靠无密钥回放、逐文件覆盖率与日志格式校验兜住确定性；上线后靠分层追踪、脱敏出口和精准耗时拆分把黑盒变成白盒。',
  },
];

export const P07_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '要让黑盒 Agent 既“查得清”又“敢发版”，可观测性和测试验证必须配套建设。Claude Code 把运行时排查做成类似数据库 EXPLAIN 的四层体系：指标、事件、追踪和本地记录各司其职（汇总指标绝不带细粒度 ID），把“等人批权限”拆成独立 Span 计时，出口默认只导元数据不导正文内容，并用编译期超长类型名拦住源码进统计后台；DeepSeek Harness 则把工程验收和合规导出做到极致：OTel 双通道隔离且默认只有用户主动点反馈才上报脱敏前缀，CI 靠无密钥录制回放校验真实打包产物与磁盘文件改动，叠加逐文件 100% 覆盖率、纯 Node 性能预算和 16 位结构哈希校验，保证大改动零费用确定性发版且永不搞坏老会话。',
  tradeoffs: [
    {
      question: '1. 为什么不能把所有日志、耗时、Token 消耗全塞进一个大日志里？四层监控数据该如何切分并串联？',
      summary:
        '“团队花了多少钱”、“某次高危命令谁批的”、“哪一步最慢”对应汇总统计、条件检索、耗时调用链和完整重放四种完全不同的查询需求。',
      claudeCode: [
        {
          title: '四层分工 + prompt.id 差异化关联',
          detail:
            '8 个汇总计数器（默认增量上报）坚决拒绝 prompt.id 且默认关闭 app.version 防止时序库维度爆炸；明细事件靠 prompt.id 与递增 event.sequence 归拢；追踪 Span 靠 AsyncLocalStorage 父子关系串联；本地 JSONL 靠 user 行 promptId 定位并顺着 parentUuid 查清完整因果。',
        },
        {
          title: '监控本身绝不能拖慢主流程',
          detail:
            '约 1.2MB 的三协议 OTLP 导出库按协议动态 await import() 避免拖慢冷启动；BigQuery 组织级开关检查经 1h 内存 + 24h 磁盘两级缓存折叠高频调用；活跃 Span 配弱引用加 30 分钟清理兜底防泄漏。',
        },
      ],
      deepseekHarness: [
        {
          title: '双通道物理隔离，不装全局 Provider',
          detail:
            'ctx.otel 为产品埋点和完整会话日志各自提供独立导出器、队列与 HTTP 连接池，两者绝不混发；并关闭 SDK 自监控指标，防止监控组件反向产生噪声。',
        },
        {
          title: '本地主日志与外发遥测彻底解耦',
          detail:
            '本地事件日志永远原样保留作为唯一完整记录；dsh-session-telemetry 按需深拷贝外层元数据与内容异步非阻塞入队，清洗脱敏后再送 OTel 通道（严控 4MB 整包上限与 3s 退出排空上限），不拖慢主循环。',
        },
      ],
    },
    {
      question: '2. 一次 Agent 任务耗时 40 秒，怎么快速区分是模型慢、磁盘/工具慢，还是用户离开去倒咖啡了？',
      summary:
        '如果只记工具总耗时，人类等待审批的时间会把真正的工具性能完全淹没，甚至把性能优化带偏方向。',
      claudeCode: [
        {
          title: '把“等人批权限”拆成独立子 Span 计时',
          detail:
            '在 claude_code.tool 下专门分出 tool.blocked_on_user 与 tool.execution 两个子 Span：前者只记真实弹窗等待毫秒数并记录批准/拒绝来源（由 logPermissionDecision 回写），后者只记工具真实 I/O 与命令运行耗时。',
        },
        {
          title: '并发请求显式传 Span 句柄防响应串台',
          detail:
            '一轮交互里主线程、预热与分类器常同时发模型请求；sessionTracing.ts 要求回填响应时显式传当时的 Span 句柄，而不是隐式取“最近开的那个”，彻底杜绝并发耗时算错账。',
        },
      ],
      deepseekHarness: [
        {
          title: '事件日志时间戳 + 审批成对记录天然分段',
          detail:
            '本地完整日志按精确序号与时间戳记录 turn/start、request/header、approval/asked → approval/decided、tool/result 与 turn/end，复盘时可直接切分模型耗时、人工等待段和工具执行段。',
        },
        {
          title: '纯 Node 性能基准把关核心路径',
          detail:
            'benchmarks/ 按真实用户操作路径（如打开大历史会话）在构建后的纯 Node 环境（禁用 TSX）跑耗时、堆内存与规模缩放预算，防止性能退化混入主干。',
        },
      ],
    },
    {
      question: '3. 可观测性和隐私保护天生冲突：怎么做到既好排障，又绝不把用户源码、私钥或上报 Token 漏到后台？',
      summary:
        '靠开发人员自觉写日志早晚会出事故，必须靠编译检查、默认脱敏出口和显式授权开关把防泄密变成系统硬约束。',
      claudeCode: [
        {
          title: '编译期超长类型名拦住裸字符串 + 默认只导元数据',
          detail:
            '内部 logEvent 拒绝普通 string，必须显式断言 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS 才能过 CI；客户 OTLP 默认只导长度、Token、耗时和工具名，Prompt/回复/工具内容/原始 API 体须 5 个 OTEL_LOG_* 逐项手动打开，模型思考原文外部永不导出。',
        },
        {
          title: '不可信 CI 剥掉 OTLP 认证头但保留链路 ID',
          detail:
            'CI 场景开启 CLAUDE_CODE_SUBPROCESS_ENV_SCRUB 后，自动去掉 4 个带 Authorization 的 OTLP Header 防止 Shell 打印泄露 Token，同时仍传入 W3C TRACEPARENT 让子进程耗时挂回同一调用链。',
        },
      ],
      deepseekHarness: [
        {
          title: '默认 FEEDBACK_ONLY，拒绝静默全量上传',
          detail:
            'dsh-session-telemetry-otel 拒绝 FULL 模式：只有在活跃会话里收到用户新的显式反馈才上传截至该步的日志前缀；模型请求、会话恢复、热重载和父会话反馈都不触发上传，DISABLED 下连导出器都不初始化。',
        },
        {
          title: '报错即拦的出口脱敏链',
          detail:
            '外发前复制不含 data 的外层元数据与独立 body 穿过 sessionTelemetry/record 脱敏链：任一脱敏插件报错或弄丢 sourceEvent 立即拦下该条事件，绝不原文外发，且永不改写本地主日志。',
        },
      ],
    },
    {
      question: '4. 改了系统提示词、工具编排或主循环逻辑，如何在不烧 API 费用、无模型抖动的前提下在 CI 里确定性验收？',
      summary:
        '大模型每次输出都有随机性，不能把 CI 稳定性押在实时调真模型上；但全靠手写 mock 又极易测出“单测全绿、上线就崩”的假绿。',
      claudeCode: [
        {
          title: '双轨灰度对比 + 离线规则体检',
          detail:
            '高风险底层替换（如 Tree-sitter 解析器）靠 Shadow 测试与旧实现并行跑，对比线上差异数据确认零回退再切流；Auto Mode 另配 auto-mode critique 离线排查分类盲区。',
        },
        {
          title: '本地 JSONL 压缩双指针支持完整回溯',
          detail:
            '会话压缩时把 parentUuid 置空以稳住前缀缓存，同时保留 logicalParentUuid 接上前文，让离线回放和诊断工具仍能还原跨压缩的多轮因果。',
        },
      ],
      deepseekHarness: [
        {
          title: '四端无密钥录制回放（test:snapshot）',
          detail:
            '用真实子进程运行打包后的 lib/bin.js（覆盖 Headless/SDK/ACP/Web），挂载真实主循环、工具流水线、沙箱和 JSONL 写盘，仅用 dsh-llm-replay 注入录制好的模型响应流；normalizeSessionSnapshot 稳定化动态 ID、{{cwd}}、{{system}} 与 {{tools}}，CI 强制只读 replay 零费用确定性验回归。',
        },
        {
          title: '直接验磁盘结果而非模型自述 + 真实构建产物冒烟',
          detail:
            'workspace.expected/ 逐字节比对磁盘真实文件改动且绝不被刷新脚本自动覆盖；built-bin.e2e.ts 专抓 tsx 会掩盖的打包导出回归（如事故 0001），并保留真实 API test:e2e 冒烟（没密钥自动跳过）。',
        },
      ],
    },
    {
      question: '5. 长生命周期 Agent 的会话日志格式不断演进，如何避免某次字段改动把老用户的历史会话全搞崩？',
      summary:
        '事件溯源系统的日志结构就是长期对外契约，一旦发布就躺在用户硬盘里，必须像管数据库表结构一样靠机器校验防破坏性修改。',
      claudeCode: [
        {
          title: 'JSONL 增量可选字段 + 逻辑指针向后兼容',
          detail:
            '本地 ~/.claude/projects/ JSONL 按行追加，新功能（如 goal_status、logicalParentUuid）靠增量可选字段扩展，保证旧会话 /resume 恢复链路和按 sessionId 存盘的成本统计平滑兼容。',
        },
        {
          title: '明确区分稳定对外接口与内部裁剪工具',
          detail:
            '清楚划分稳定指标（8 个核心计数器对齐官方文档）、演进中事件与对外打包裁掉的内部工具（ant-trace / Perfetto），避免外部工具误依赖内部私有字段。',
        },
      ],
      deepseekHarness: [
        {
          title: '16 位结构哈希表 + 不可改 finalized/vN.json 基线',
          detail:
            '自动提取会话头、JSONL 头行与全部事件类型生成 .schema.json 16 位十六进制结构摘要；只有真正改了字段语义才变哈希，注释和调换字段顺序不误报。',
        },
        {
          title: '机器自动判断同版本兼容还是必须升版本',
          detail:
            '加可选字段、新事件或更高 data.version（保留旧分支）允许 same-version；可选改必选、改类型、删字段或碰 @persistenceReserved 禁区强制人工评审或升版本，并配英/中配套说明与历史版本快照实测迁移。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '可观测核心形态',
      claudeCode: '四层数据分工（8 个汇总计数器 / 双流事件 / 6 类耗时树 / 本地 JSONL 链表）',
      deepseekHarness: '不可改本地事件主日志 + ctx.otel 双隔离通道（产品埋点 / 4MB 分包会话日志）',
    },
    {
      dimension: '耗时与权限归因',
      claudeCode: '独立 tool.blocked_on_user 子 Span + logPermissionDecision 同步分发 4 处 + 并发显式句柄',
      deepseekHarness: '本地主日志精确事件序列（asked/decided 成对落盘）+ 纯 Node 路径性能基准',
    },
    {
      dimension: '隐私与出口脱敏',
      claudeCode: '编译期超长类型名拦代码入库 + 默认只导元数据逐项开开关 + CI 清理 OTLP 认证头',
      deepseekHarness: '默认 FEEDBACK_ONLY（拒绝 FULL）+ sessionTelemetry/record 报错即拦脱敏链',
    },
    {
      dimension: '算费与性能开销',
      claudeCode: '4 类 Token 按模型实时累账跨 resume 接续 + 1.2MB 导出库懒加载 + 两级开关缓存',
      deepseekHarness: '异步内存入队不拖主循环 + 不装全局 Provider/自监控 + 3s 退出排空上限',
    },
    {
      dimension: '无密钥回归测试',
      claudeCode: '单元测试 + Tree-sitter 双轨灰度对比 + auto-mode critique 离线规则体检',
      deepseekHarness: 'Headless/SDK/ACP/Web 四端无密钥回放 + workspace.expected/ 逐字节验盘',
    },
    {
      dimension: 'CI 质量与真实入口',
      claudeCode: '编译期 feature() 裁剪隔离内部工具（ant-trace / Perfetto）+ 终端帧率自监控',
      deepseekHarness: '逐文件 100% 覆盖率 + 全注册表热卸载清理测试 + 打包后 lib/bin.js 冒烟',
    },
    {
      dimension: '日志格式演进兼容',
      claudeCode: 'JSONL 按行增量扩展 + parentUuid / logicalParentUuid 压缩双指针保回溯',
      deepseekHarness: '16 位类型结构哈希 + finalized/vN.json 基线 + 同版本 / 升版本机器校验',
    },
  ],
};
