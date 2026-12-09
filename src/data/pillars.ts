import type { NarrativeMode, PillarMeta, StepTone, SystemVariant } from '@/types/theater';

export const SYSTEM_LABELS: Record<
  SystemVariant,
  { name: string; short: string; colorVar: string; softVar: string }
> = {
  all: {
    name: '全景对照',
    short: '全景',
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
  langgraph: {
    name: 'LangGraph',
    short: 'LG',
    colorVar: 'var(--color-brand-langgraph)',
    softVar: 'var(--color-brand-langgraph-soft)',
  },
};

export const NARRATIVE_MODE_META: Record<
  NarrativeMode,
  { label: string; description: string; colorVar: string; softVar: string }
> = {
  walkthrough: {
    label: '真实过程拆帧',
    description: '直接跑真系统，按时间轴拆解每一步状态与落盘变化，配合破坏开关验证红线',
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
 * Aligned with docs/specs/PILLAR_BLUEPRINT.md
 */
export const PILLARS: PillarMeta[] = [
  {
    id: 'p00',
    code: '00',
    slug: 'foundation',
    title: '架构哲学基座',
    subtitle: 'Architectural Foundations',
    question: '同样是写 Agent，为什么三家在第 1 行代码上就走向三条不同世界观？',
    mechanismName: '三方内核装配台',
    narrativeMode: 'comparison',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness', 'langgraph'],
    status: 'planned',
    highlights: [
      'CC：单机一体化单主循环',
      'DSH：Cordis 微内核「一切皆插件」与可逆副作用',
      'LG：编译消解图边 → channels + nodes 两张表',
    ],
  },
  {
    id: 'p01',
    code: '01',
    slug: 'execution-state',
    title: '执行引擎与状态持久化',
    subtitle: 'Execution Engine & State Persistence',
    question: '主循环如何流转？并发怎么不乱序？进程挂了如何无损断点续跑？',
    mechanismName: '回合心跳轨道 + 落盘解剖台',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness', 'langgraph'],
    status: 'planned',
    highlights: [
      'CC：StreamingToolExecutor 流式工具抢跑',
      'DSH：事件溯源 JSONL (Model-visible ⟺ logged) + 纯函数投影',
      'LG：Pregel 回合制 + Postgres 3 张真表增量去重与跳过已成功节点',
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
    status: 'planned',
    highlights: [
      '静态前缀锁 vs 动态时间戳引发的 KV Cache 雪崩',
      'DSH 超大工具输出自动溢写 (Spill) 与指针引用',
      'Claude Code 五级压缩流水线与防死循环 Guard',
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
    status: 'planned',
    highlights: [
      '传统多轮 Tool Calling vs DSH PTC 沙箱代码一次编排',
      '三角能力 Seam (Definition / Provider / Consumer) 一键切 SSH',
      '统一 MCP 协议挂载与并发工具执行管道',
    ],
  },
  {
    id: 'p04',
    code: '04',
    slug: 'safety-hitl',
    title: '安全防线与可控执行 (HITL)',
    subtitle: 'Safety Guardrails & Human-in-the-Loop',
    question: '如何防止 Agent 删库闯祸？人工审批如何不占内存实现跨天复活？',
    mechanismName: '安检流水线 + interrupt() 冰冻复活台',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness', 'langgraph'],
    status: 'planned',
    highlights: [
      'LG：interrupt() 25 行真相 — throw 抛异常冰冻 & 从第 1 行重跑',
      'CC：PreToolUse Hook + 权限分类器 (Auto Mode)',
      'DSH：OS 级沙箱隔离 + ctx.tools.guard() 一票否决红线',
    ],
  },
  {
    id: 'p05',
    code: '05',
    slug: 'memory-skills',
    title: '记忆、知识检索与技能',
    subtitle: 'Memory, Retrieval & Skills',
    question: '既不能每次失忆，又不能开局塞爆窗口，知识如何按需唤醒并防过期？',
    mechanismName: '双层档案索引柜 + 技能卡槽插拔',
    narrativeMode: 'escalation',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'planned',
    highlights: [
      'CC：MEMORY.md 轻量索引 + 封闭分类法 + 新鲜度告警',
      'DSH：SQLite FTS 跨会话检索与血缘追踪',
      'Skills 渐进式披露：目录常驻，命中时动态插槽加载',
    ],
  },
  {
    id: 'p06',
    code: '06',
    slug: 'multi-agent-plan',
    title: '多 Agent 协作与长任务编排',
    subtitle: 'Multi-Agent & Long-Horizon Autonomy',
    question: '如何隔离探索噪声、治理并发深度，并让长程任务无人值守推进？',
    mechanismName: '父子上下文分叉树 + 依赖 DAG 看板',
    narrativeMode: 'escalation',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness', 'langgraph'],
    status: 'planned',
    highlights: [
      'CC：Subagent 隔离 + Git Worktree + Agent Teams',
      'DSH：Fork/Spawn + 跨生态桥接 Claude Code / Codex + Goal/Schedule',
      'LG：Send 动态折扇扇出 + NamedBarrierValue 汇聚开闸',
    ],
  },
  {
    id: 'p07',
    code: '07',
    slug: 'observability-eval',
    title: '可观测性、测试与评测',
    subtitle: 'Observability, Testing & Evals',
    question: '黑盒跑偏怎么看清？改完代码和 Prompt 怎么敢零费用确定性发版？',
    mechanismName: 'Span 瀑布流 + 脱敏闸 + 无密钥回放机',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all', 'claude-code', 'deepseek-harness'],
    status: 'planned',
    highlights: [
      'OTel Span 耗时树与私密内容出口脱敏红线',
      'DSH 无 API Key 快照录屏确定性回放 (test:snapshot)',
      'per-file 100% 覆盖率门禁与持久化代际演进校验',
    ],
  },
];
