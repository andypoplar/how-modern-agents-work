import type { NarrativeMode, PillarMeta, StepTone, SystemVariant } from '@/types/theater';

export const SYSTEM_LABELS: Record<
  SystemVariant,
  { name: string; short: string; colorVar: string; softVar: string }
> = {
  all: {
    name: '双方案对照',
    short: '对照',
    colorVar: 'var(--color-text-primary)',
    softVar: 'var(--color-bg-subtle)',
  },
  'claude-code': {
    name: 'Claude Code',
    short: 'CC',
    colorVar: 'var(--color-brand-claude)',
    softVar: 'var(--color-brand-claude-soft)',
  },
  'deepseek-harness': {
    name: 'DeepSeek Harness',
    short: 'DSH',
    colorVar: 'var(--color-brand-deepseek)',
    softVar: 'var(--color-brand-deepseek-soft)',
  },
};

export const NARRATIVE_MODE_META: Record<
  NarrativeMode,
  { label: string; description: string; colorVar: string; softVar: string }
> = {
  walkthrough: {
    label: '真实过程拆帧',
    description: '直接跑真系统，按时间轴拆解每一步状态与落盘变化，配合故障开关验证红线',
    colorVar: 'var(--color-signal)',
    softVar: 'var(--color-signal-soft)',
  },
  escalation: {
    label: '压力递增演进',
    description: '随真实任务变长、上下文膨胀或并发升高，观察系统如何逼近红线并逐级激活防线',
    colorVar: 'var(--color-warning)',
    softVar: 'var(--color-warning-soft)',
  },
  comparison: {
    label: '同题横向对照',
    description: '用同一个真实任务同屏跑不同架构路线，直观呈现哲学分叉与延迟/成本差异',
    colorVar: 'var(--color-accent)',
    softVar: 'var(--color-accent-soft)',
  },
};

export const STEP_TONE_META: Record<StepTone, { colorVar: string; softVar: string }> = {
  flow: { colorVar: 'var(--color-signal)', softVar: 'var(--color-signal-soft)' },
  stress: { colorVar: 'var(--color-danger)', softVar: 'var(--color-danger-soft)' },
  mechanism: { colorVar: 'var(--color-success)', softVar: 'var(--color-success-soft)' },
  compare: { colorVar: 'var(--color-accent)', softVar: 'var(--color-accent-soft)' },
  experiment: { colorVar: 'var(--color-warning)', softVar: 'var(--color-warning-soft)' },
};

/**
 * Single Source of Truth for 00 Foundation + 01~07 Seven Core Pillars
 * Focused on Claude Code × DeepSeek Harness
 */
export const PILLARS: PillarMeta[] = [
  {
    id: 'p00',
    code: '00',
    slug: 'foundation',
    title: '架构哲学',
    subtitle: 'Architectural Philosophy',
    summary: '对比两种底层架构思路：固定主循环、围绕单一模型打磨的单体架构，与「一切皆插件」、连主循环都可替换的插件化架构。',
    topics: ['编译期裁剪 vs 插件热装配', '异步生成器流 vs 事件溯源', '统一 Tool 接口 vs 能力接口解耦'],
    question: '同样是构建生产级 Agent，为什么两家从第 1 行代码就走向了截然不同的世界观？',
    mechanismName: '四大顶层分叉对照 + 团队选型沙盘',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：一体化单仓 + 嵌套异步生成器 + Bun 编译期裁剪，围绕单一顶尖模型把终端体验打穿',
      'DSH：Cordis 一切皆插件微内核 + Profile/Bundle/Patch 分层装配，统一交付多端与双语 SDK',
      '可逆 Fiber 副作用、Capability Seam 三分与事件溯源铁律 + 5 类团队场景选型沙盘',
    ],
  },
  {
    id: 'p01',
    code: '01',
    slug: 'execution-state',
    title: '执行引擎与状态持久化',
    subtitle: 'Execution Engine & State Persistence',
    summary: '看主循环如何流转、工具何时并发、异常怎么恢复，以及状态如何持久化保存。',
    topics: ['主循环控制流', '工具并发时机', '异常恢复与状态存储'],
    question: '主循环如何流转？工具如何并发或异常补齐？只追加不改的事件日志如何同时服务模型与前端？',
    mechanismName: '双引擎过程解剖台',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：QueryEngine + query() 双层异步生成器、StreamingToolExecutor 流式并发、错误扣留',
      'DSH：三态机 (idle/maintenance/running) + 事件溯源 Inbox 双队列 + wakeRequested 锁存',
      'DSH：Append-only 日志 + Surface 双视图 + 投影缓存 Object.is 节流',
    ],
  },
  {
    id: 'p02',
    code: '02',
    slug: 'context-cost',
    title: '上下文工程与成本控制',
    subtitle: 'Context Engineering & Cost Control',
    summary: '窗口有限、调用昂贵，看如何压缩历史、守住缓存命中率并防止费用失控。',
    topics: ['KV 缓存前缀保护', '分级压缩与落盘', '预算上限与防空转'],
    question: '窗口有限且调用成本高，如何在保留关键上下文的前提下维持 KV Cache 命中率？',
    mechanismName: '上下文用量监控 + KV 缓存分析 + 5 级压缩',
    narrativeMode: 'escalation',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：5 级渐进式压缩流水线 + 4 层 Prompt Cache 防线与断裂哈希归因',
      'DSH：Node 0 系统前缀锁死、spill-policy 入库前落盘与零模型费优先裁剪',
      'DSH：compaction-basic 原样回放前缀复用热 KV Cache + 跨模型切窗代写',
    ],
  },
  {
    id: 'p03',
    code: '03',
    slug: 'tools-orchestration',
    title: '工具系统与扩展编排',
    subtitle: 'Tool System & Orchestration',
    summary: '拆解大量工具如何按需加载、安全并发、用代码批量调用，并接入外部生态。',
    topics: ['工具池与按需加载', '并发调度与代码编排', '跨环境隔离与 MCP'],
    question: '如何打破“每调一次工具都要往返一次 LLM”的延迟与 Token 瓶颈？',
    mechanismName: '串行调用 vs PTC 赛跑 + Seam 切换器',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：静态裁剪 + 分区排序 + ToolSearch 延迟展开 + 流式并发 8 步流水线',
      'DSH：双根注册表一键切换 Native ↔ PTC 沙箱代码编排与 workflow-ptc',
      'DSH：三阶段 5 关流水线、上限 10 滑动并发池 + 三角 Seam 零改动切 SSH',
    ],
  },
  {
    id: 'p04',
    code: '04',
    slug: 'safety-hitl',
    title: '权限控制与安全审批',
    subtitle: 'Permissions & Safety Approval',
    summary: 'Agent 能操作终端和文件，看权限规则、系统沙箱、AI 审核与人工确认如何把关。',
    topics: ['权限分级与人工审批', '命令检查与系统沙箱', 'AI 审核与防提示注入'],
    question: 'Agent 手握终端与文件权限，如何分层拦截高危指令并做到可控审批？',
    mechanismName: '四道安全防线 + 高危动作拦截推演',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：8 层规则链与敏感路径底线、Bash AST 23 项检查 + 环境变量过滤、两阶段防忽悠分类与 OS 沙箱',
      'DSH：沙箱×审批双维度预设与一次性审批、统一 OS 沙箱与单次提权闭环、Auto Review 逐调用审核',
      '单向密钥零明文隔离、先读后改版本核验 + 5 类真实高危场景双方案拦截推演',
    ],
  },
  {
    id: 'p05',
    code: '05',
    slug: 'memory-skills',
    title: '记忆、知识检索与技能',
    subtitle: 'Memory, Retrieval & Skills',
    summary: '既不能每次失忆，又不能开局塞爆窗口，看记忆、历史检索与技能如何按需加载。',
    topics: ['长期记忆与防过时', '跨会话历史检索', '技能按需加载与隔离'],
    question: '既不能每次失忆，又不能开局塞爆窗口，知识如何按需唤醒并防过期？',
    mechanismName: '四大知识模块对比 + 三大记忆流派对照',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：四类封闭 Markdown 记忆、MEMORY.md 双截断索引、Sonnet 异步召回与新鲜度告警',
      'DSH：内核克制外置 MCP 长期记忆 + 不可改原始日志 SQLite FTS5 跨会话检索与安全边界',
      '技能渐进式披露：1% 预算增量注入与 Inline/Fork 隔离 vs digest 保缓存目录与配置版本隔离',
    ],
  },
  {
    id: 'p06',
    code: '06',
    slug: 'multi-agent-plan',
    title: '多 Agent 协作与长任务编排',
    subtitle: 'Multi-Agent & Long-Horizon Autonomy',
    summary: '任务变复杂后，看如何派子代理隔噪声、团队并行分工，以及无人值守运行。',
    topics: ['子代理与上下文隔离', '团队分工与防写冲突', '脚本并发与后台自治'],
    question: '如何隔离探索噪声、治理并发深度，并让长程任务无人值守推进？',
    mechanismName: '五大协作模式全景 + 双方案同题对照',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：Subagent/Fork、Coordinator、Agent Teams、Dynamic Workflows 与 /bg 后台舰队 5 大模式',
      'DSH：树形反死锁子代理、6 后端跨生态桥接、CAS 任务板、workflow-ptc 与收件箱自治',
      '横向对比物理 Worktree vs 软预警、模型协调 vs 确定性脚本，以及防空烧与跨会话安全红线',
    ],
  },
  {
    id: 'p07',
    code: '07',
    slug: 'observability-eval',
    title: '可观测性、测试与评测',
    subtitle: 'Observability, Testing & Evals',
    summary: '黑盒任务跑偏怎么排查？看耗时费用追踪、数据脱敏与不花模型费的回归测试。',
    topics: ['耗时与费用追踪', '外发日志脱敏', '无费用回放测试'],
    question: '黑盒跑偏怎么看清？改完代码和 Prompt 怎么敢零费用确定性发版？',
    mechanismName: '四维度可观测与验证 + 排障发版实战台',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'live',
    highlights: [
      'CC：四层监控分工、tool.blocked_on_user 单独计时、编译期防泄密类型与双轨灰度',
      'DSH：ctx.otel 双隔离通道 + FEEDBACK_ONLY 脱敏导出、四端无密钥回放与磁盘逐字节验盘',
      '逐文件 100% 覆盖率、纯 Node 性能预算与 16 位结构哈希日志版本兼容校验',
    ],
  },
];
