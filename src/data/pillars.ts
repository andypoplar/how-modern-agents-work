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
  'rag-chunking': {
    name: '文档切片与检索',
    short: '切片',
    colorVar: 'var(--color-accent)',
    softVar: 'var(--color-accent-soft)',
  },
  paradigms: {
    name: '主流范式全景',
    short: '范式',
    colorVar: 'var(--color-accent)',
    softVar: 'var(--color-accent-soft)',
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
 * Part 1: LLM History & Underlying Principles (2017–2026)
 * From RNN & Transformer mechanics through Training, RLHF/DPO, MoE/MLA & Reasoning into Agents.
 */
export const LLM_PILLARS: PillarMeta[] = [
  {
    id: 'l01',
    code: '01',
    chapterNumber: 1,
    part: 1,
    readingMinutes: 8,
    sections: [
      { id: 'sec-rnn-vs-transformer', label: '1.1 RNN 瓶颈 vs 自注意力' },
      { id: 'sec-transformer-8steps', label: '1.2 Transformer 完整计算流程' },
      { id: 'sec-rope-position', label: '1.3 绝对位置 vs RoPE 旋转' },
      { id: 'sec-arch-families', label: '1.4 Encoder vs Decoder 分叉' },
    ],
    slug: 'llm-transformer',
    track: 'llm',
    era: '2017–2021',
    title: '从 RNN 到 Transformer：注意力全解剖',
    subtitle: 'RNN Bottleneck → Transformer 4-Stage Forward Pipeline',
    summary: '拆解 RNN 固定维度隐藏状态的串行瓶颈，用真实数值逐步推演 BPE、RoPE、Q/K/V、FFN、全词表采样与 Decoder-only 胜出原因。',
    topics: ['RNN 串行瓶颈', 'Transformer 4 阶段前向', 'RoPE 与 Decoder-only'],
    question: '为什么 Transformer 能一次矩阵运算替代 RNN 的逐词传递，并最终收敛到 Decoder-only 架构？',
    mechanismName: '4 阶段前向图解 + RoPE 旋转盘 + 掩码矩阵对照',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '拆解 RNN 前向信息瓶颈、反向梯度消失与串行依赖三道枷锁，以及自注意力 O(1) 直连背后的 O(N²) 代价',
      '衔接经典例句 "it was tired" 完整拆解 BPE、Embedding、位置编码、Q/K/V 点积、Softmax、加权 V 与 KV Cache',
      '对比绝对位置与 RoPE 相对旋转编码，以及 Encoder-only (BERT) / Encoder-Decoder (T5) / Decoder-only (GPT) 三条路线',
    ],
  },
  {
    id: 'l02',
    code: '02',
    chapterNumber: 2,
    part: 1,
    readingMinutes: 6,
    sections: [
      { id: 'sec-training-temp', label: '2.1 预训练四步闭环' },
      { id: 'sec-scaling-chinchilla', label: '2.2 Scaling Laws 与 Chinchilla' },
      { id: 'sec-gpt-evolution', label: '2.3 GPT-1 到 GPT-3 的演进' },
      { id: 'sec-gpt3-wall', label: '2.4 GPT-3 暴露的三大局限' },
    ],
    slug: 'llm-training-scaling',
    track: 'llm',
    era: '2018–2024',
    title: '预训练与规模法则：模型是如何变聪明的',
    subtitle: 'Pre-training Loop, Scaling Laws & GPT-1 → GPT-3',
    summary: '图解前向传播、交叉熵 Loss、反向传播与梯度下降的预训练闭环，剖析 Scaling Laws 与 Chinchilla 配比规律，以及 GPT-1 到 GPT-3 的范式跃迁与三大局限。',
    topics: ['预训练四步闭环', 'Scaling Laws 与 Chinchilla', 'GPT-1/2/3 与三大局限'],
    question: '预测下一个词为什么能学出知识与推理？参数与数据该如何配比？GPT-3 又暴露了什么根本问题？',
    mechanismName: '预训练四步闭环演示 + Chinchilla 配比对照',
    narrativeMode: 'escalation',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '前向传播、交叉熵 Loss (-log P)、反向传播链式求导与梯度下降更新的完整单步闭环',
      'Scaling Laws 幂律下降、Chinchilla 20× 训练最优配比与现代小模型推理过训练',
      'GPT-1 (Fine-tune) → GPT-2 (Zero-Shot) → GPT-3 (Few-Shot ICL) 范式跃迁，暴露对齐、指令遵循与知识截止三大问题',
    ],
  },
  {
    id: 'l03',
    code: '03',
    chapterNumber: 3,
    part: 1,
    readingMinutes: 6,
    sections: [
      { id: 'sec-rlhf-3steps', label: '3.1 从基座到对话助手：RLHF 三步对齐' },
      { id: 'sec-ppo-dpo-grpo', label: '3.2 后训练算法演进：PPO、DPO 与 GRPO' },
      { id: 'sec-flash-attention', label: '3.3 打破长上下文显存墙：FlashAttention' },
      { id: 'sec-open-multimodal', label: '3.4 原生多模态与开源生态追平' },
    ],
    slug: 'llm-alignment-open',
    track: 'llm',
    era: '2022–2024',
    title: '后训练与长上下文：从基座模型到对话助手',
    subtitle: 'RLHF → DPO/GRPO, FlashAttention & Multimodal Era',
    summary: '拆解 SFT → 奖励模型 → 强化学习如何把只会续写的基座训成对话助手，对比 PPO / DPO / GRPO 显存演进、FlashAttention 长文本突破与原生多模态格局。',
    topics: ['RLHF 三步对齐', 'PPO vs DPO vs GRPO', 'FlashAttention 与开源多模态'],
    question: '如何让只会续写的基座模型听懂人类指令？长上下文显存墙又是怎么被打破的？',
    mechanismName: '三段式对齐流水线 + 显存槽位消融 + SRAM 分块图',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      'InstructGPT / ChatGPT：SFT 教格式 → Reward Model 学排序 → PPO 带 KL 约束强化优化',
      '后训练轻量化：DPO 去掉奖励模型与 Critic，GRPO 以组内平均分重启在线强化学习，开源模型 (LLaMA / Qwen / Mistral) 追平闭源',
      'FlashAttention 通过 GPU SRAM 分块融合把注意力显存从 O(N²) 压到 O(N)，支撑 128K+ 与原生多模态',
    ],
  },
  {
    id: 'l04',
    code: '04',
    chapterNumber: 4,
    part: 1,
    readingMinutes: 7,
    sections: [
      { id: 'sec-moe-mla', label: '4.1 省算力与省显存：Sparse MoE 与 MLA' },
      { id: 'sec-reasoning-rlvr', label: '4.2 先打草稿再作答：推理模型与 RLVR' },
      { id: 'sec-agentic-bridge', label: '4.3 从对话到动手：工具调用与 Agent 循环' },
      { id: 'sec-four-layer-stack', label: '4.4 一次请求穿透的四层系统：从 Agent 到 GPU' },
      { id: 'sec-decade-timeline', label: '4.5 2017–2026 十年演进全景' },
    ],
    slug: 'llm-reasoning-agentic',
    track: 'llm',
    era: '2024–2026',
    title: '推理模型与工具调用：通往现代 Agent 之路',
    subtitle: 'Sparse MoE / MLA, Reasoning Models & Agentic Bridge',
    summary: '图解 Sparse MoE 与 MLA 如何同时降算力与省 KV 显存，剖析 o1 / DeepSeek-R1 先打草稿再作答的推理机制，以及工具调用与运行时外壳如何开启现代 Agent 时代。',
    topics: ['Sparse MoE 与 GQA/MLA', '推理模型与 RLVR (o1/R1)', '工具调用、四层栈与十年全景'],
    question: '预训练趋近瓶颈后，大模型靠哪三条主线继续跃升，并一步步长成今天能自主执行任务的 Agent？',
    mechanismName: 'MoE 路由演示 + 思考预算实验 + 四层系统栈全景',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '架构提效：Sparse MoE（DeepSeek-V3 671B 总参仅激活 37B）+ 注意力 KV 压缩（MHA → GQA → MLA）',
      '第二条缩放曲线：Test-Time Compute 与 RLVR/GRPO（o1 / o3 / DeepSeek-R1），模型学会反思、回溯与验算',
      '从对话到行动：工具调用 + 约束解码 + 四层运行栈，无缝衔接第二卷（第 05–12 章）现代 Agent 工程架构',
    ],
  },
];

/**
 * Part 2: 00 Foundation + 01~07 Seven Core Agent Architecture Pillars
 * Focused on Claude Code × DeepSeek Harness
 */
export const AGENT_PILLARS: PillarMeta[] = [
  {
    id: 'p00',
    code: '05',
    chapterNumber: 5,
    part: 2,
    readingMinutes: 7,
    slug: 'foundation',
    title: '架构哲学',
    subtitle: 'Architectural Philosophy',
    summary: '拆清 Agent 编排层四大正统控制流架构与运行时 Harness 七大子系统，对照 Claude Code 与 DeepSeek Harness 的真实工程取舍。',
    topics: ['四大正统编排架构', 'Model + Harness 分层', '代表实现与演进路线'],
    question: 'Agent 编排架构到底分哪几类？运行时 Harness 工程底座又由哪些核心子系统构成？',
    mechanismName: '两层架构全景 + 代表实现对照 + 四阶演进路线',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '编排层：确定性工作流、先规划后执行、单 Agent ReAct 与多 Agent 协作四大正统架构（厘清 SDK/框架并非架构）',
      '运行时层：Agent = Model + Harness，串联第二卷七大工程子系统，对照 Claude Code 与 DeepSeek Harness 的 3 处核心架构差异',
      '落地演进：从最简工作流与单 Agent 起步，按真实瓶颈分四阶演进并守住三条工程底线',
    ],
  },
  {
    id: 'p01',
    code: '06',
    chapterNumber: 6,
    part: 2,
    readingMinutes: 8,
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
    code: '07',
    chapterNumber: 7,
    part: 2,
    readingMinutes: 7,
    slug: 'context-cost',
    title: '上下文工程与成本控制',
    subtitle: 'Context Engineering & Cost Control',
    summary: '窗口有限、调用昂贵，看如何压缩历史、守住缓存命中率并防止费用失控。',
    topics: ['KV 缓存前缀保护', '分级压缩与存盘', '预算上限与防空转'],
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
    code: '08',
    chapterNumber: 8,
    part: 2,
    readingMinutes: 7,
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
    code: '09',
    chapterNumber: 9,
    part: 2,
    readingMinutes: 7,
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
    code: '10',
    chapterNumber: 10,
    part: 2,
    readingMinutes: 8,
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
    code: '11',
    chapterNumber: 11,
    part: 2,
    readingMinutes: 7,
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
    code: '12',
    chapterNumber: 12,
    part: 2,
    readingMinutes: 7,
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

/** Single Source of Truth combining Part I (Ch.01–04) and Part II (Ch.05–12) */
export const PILLARS: PillarMeta[] = [...LLM_PILLARS, ...AGENT_PILLARS];

export interface BookPartMeta {
  part: 1 | 2;
  code: string;
  title: string;
  shortTitle: string;
  rangeLabel: string;
  description: string;
  pillars: PillarMeta[];
}

export const BOOK_PARTS: BookPartMeta[] = [
  {
    part: 1,
    code: 'PART I',
    title: '大模型底层运行原理',
    shortTitle: '大模型底层原理',
    rangeLabel: '第 01–04 章',
    description:
      '从 RNN、Transformer、规模法则、对齐革命到稀疏化与推理模型，先建立对大模型底层运行边界的直觉。',
    pillars: LLM_PILLARS,
  },
  {
    part: 2,
    code: 'PART II',
    title: '现代 Agent 核心架构',
    shortTitle: '现代 Agent 架构',
    rangeLabel: '第 05–12 章',
    description:
      '基于 Claude Code 与 DeepSeek Harness 真实源码，逐章拆解 8 大核心子系统的运行机制与工程权衡。',
    pillars: AGENT_PILLARS,
  },
];
