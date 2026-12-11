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
    title: '架构哲学基座',
    subtitle: 'Architectural Foundations',
    question: '同样是构建生产级 Agent，为什么两家从第 1 行代码就走向了截然不同的世界观？',
    mechanismName: '双内核装配台',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'planned',
    highlights: [
      'CC：单机一体化双层生成器，面向单一模型与终端体验极致打磨',
      'DSH：Cordis 微内核「一切皆插件」，Profile → Bundle → Patch 声明式装配',
      '可逆副作用 ctx.effect() 与对象能力隔离 AgentHandle',
    ],
  },
  {
    id: 'p01',
    code: '01',
    slug: 'execution-state',
    title: '执行引擎与状态持久化',
    subtitle: 'Execution Engine & State Persistence',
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
    question: '窗口有限且账单昂贵，如何在不失忆的前提下死守 KV Cache？',
    mechanismName: '水位警报 + KV 热力条 + 五道压缩闸',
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
    title: '安全防线与可控执行 (HITL)',
    subtitle: 'Safety Guardrails & Human-in-the-Loop',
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
