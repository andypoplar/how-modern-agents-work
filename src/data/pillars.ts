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
    summary: '拆清 Agent 编排层四类常见控制流与运行时 Harness 七大子系统，对照 Claude Code 与 DeepSeek Harness 的真实工程取舍。',
    topics: ['四类控制流', 'Model + Harness 分层', '代表实现与演进路线'],
    question: 'Agent 编排架构到底分哪几类？运行时 Harness 工程底座又由哪些核心子系统构成？',
    mechanismName: '两层架构全景 + 代表实现对照 + 四阶演进路线',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '编排层：确定性工作流、先规划后执行、单 Agent ReAct 与多 Agent 协作这四类控制流（SDK 与框架用来实现这些控制流）',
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
    title: '执行循环与会话持久化',
    subtitle: 'Execution Loop & Session Persistence',
    summary: '深入拆解 Claude Code 与 DeepSeek Harness 的主循环架构、会话历史持久化以及请求重试、取消与崩溃恢复机制。',
    topics: ['Claude Code 主循环', 'DeepSeek Harness 主循环', '会话持久化与中断恢复'],
    question: '两条生产级主循环具体怎么运转？会话历史如何持久化？遇到报错、取消或重启怎么安全续跑？',
    mechanismName: '双主循环拆解 + 会话持久化 + 通用中断恢复',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      'Claude Code：QueryEngine + query() 双层异步生成器、StreamingToolExecutor 流式并发与 7 个继续点',
      'DeepSeek Harness：AgentRegistry → AgentLoop → ReactLoopAgent 三层解耦、双队列收件箱与事件插件扩展',
      '持久化与恢复：内存列表 + JSONL vs 只追加日志分离模型上下文与用户历史，及请求重试、取消补结果与崩溃续跑',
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
    summary: '拆解上下文排布与前缀缓存、Claude Code 5 级压缩与 DeepSeek Harness 的 spill-policy / pruner / compaction-basic、摘要后恢复，以及预算和重复调用提醒。',
    topics: ['前缀缓存排布', '5 级渐进式压缩', '预算上限与重复调用提醒'],
    question: '窗口有限且调用昂贵，怎么排布上下文守住缓存命中率，并逐级压缩历史、兜住总费用？',
    mechanismName: '前缀缓存双轨排布 + 5 级压缩流水线 + 成本守卫',
    narrativeMode: 'escalation',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '前缀缓存：Claude Code 显式断点与请求头锁定 vs DeepSeek Harness 自动前缀缓存、首条锁死与末尾补丁',
      '渐进压缩：Claude Code L1~L5（applyToolResultBudget / History Snip / Microcompact / Context Collapse / Autocompact）vs spill-policy、tool-result-pruner、image-offload、compaction-basic',
      '成本兜底：tokenCountWithEstimation 与 token-meter、slot cap 下的 8K/64K 输出上限，以及 timeout-policy 与 repeat-tool-reminder',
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
    summary: '拆解大量工具如何按需加载与防热更错配、流式并发与 PTC 代码编排、执行流水线约束，以及跨环境与 MCP 生产治理。',
    topics: ['工具注册与按需加载', '并发调度与 PTC 编排', '跨环境解耦与 MCP'],
    question: '如何打破“每调一次工具都要往返一次大模型”的延迟与 Token 瓶颈，并安全接入跨环境与外部 MCP？',
    mechanismName: '工具池与快照 + 并发与 PTC + 流水线 + 跨环境 MCP',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '注册与发现：Claude Code 静态裁剪、分区排序与 SearchExtraTools / ExecuteExtraTool vs DeepSeek Harness 动态注册表、交集收紧与 ToolStep 引用快照',
      '并发与编排：Claude Code 流式提前并发与写独占屏障 vs DeepSeek Harness 上限 10 滑动池与一键切换 PTC 沙箱代码编排',
      '流水线与扩展：PreToolUse 可返回 updatedInput vs 参数 deepFreeze；sandbox-runtime、Worktree 与 CCR vs 三层接口切 SSH；传输枚举 7 值与 mcp-client 按需加载、重连、脱敏',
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
    summary: 'Agent 手握终端与文件权限，拆解权限分级、命令检查与 OS 沙箱、AI 自动安全审核与典型攻防纵深兜底。',
    topics: ['权限分级与人工审批', '命令检查与 OS 沙箱', 'AI 审核与纵深防御'],
    question: 'Agent 能直接操作终端和文件系统，如何分层拦截高危指令、防止提示注入并做到可控审批？',
    mechanismName: '权限审批 + 语法与沙箱 + AI 审核 + 典型攻防',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '权限与审批：5 个外部模式加 auto、8 个规则来源先 deny 再 ask vs 沙箱三模式 × ask/never，放行只有 allowed-once',
      '检查与沙箱：Tree-sitter + 24 项 BASH_SECURITY_CHECK_IDS + 可选 sandbox-runtime vs bwrap/Landlock、Seatbelt、Windows ACL',
      'AI 审核：分类器排除 assistant 正文，外部规则只有 allow/soft_deny/environment；auto-review 仅预设 auto 时审，外层 run_code 不审',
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
    summary: '拆解 MEMORY_TYPES、session-query 与技能目录：谁预取记忆、谁查原始日志、目录预算和 Generation 各是什么。',
    topics: ['MEMORY_TYPES 与 MCP 记忆', 'session-query 与预取', '技能目录与 Generation'],
    question: '跨会话事实放在哪、历史日志怎么查、技能目录怎么进上下文且不把正文一次塞满？',
    mechanismName: 'MEMORY_TYPES + session-query + 技能目录与 Generation',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '长期记忆：MEMORY_TYPES 四类，MEMORY.md 按 200 行和 25_000 字节截断 vs 默认不含记忆库，Memorix / server-memory / Engram 三份 patch 默认关闭',
      '检索：tengu_moth_copse 打开后 Sonnet 最多预取 5 条 vs session-query-sqlite 的 FTS5；面向模型的五个工具在实验包 tool-session-query',
      '技能：目录预算 1%、单条 1536 字符、context: fork 与 5_000/25_000 再注入 vs available_skills 的 digest 与 Generation.users',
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
    summary: '对照 AgentTool、FORK_AGENT、SendMessage、workflow 引擎和 goal-round-driver：谁派子代理、谁认领任务、脚本并发上限是多少。',
    topics: ['AgentTool 与六个后端', 'SendMessage 与 agent-team', 'workflow 与 goal / schedule'],
    question: '子代理从空白上下文启动还是继承父级前缀？任务怎么认领？空闲之后谁再开一轮？',
    mechanismName: 'AgentTool + ctx.subagents + workflow + goal-round-driver',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '子代理：Explore / Plan / general-purpose，FORK_AGENT.permissionMode = bubble vs spawn、fork、dsh-sdk、acp、claude-code、codex；maxActiveSubagents 默认 8',
      '团队与脚本：SendMessage 的 to 含名字、*、uds:、bridge:；agent-team 用 expectedRevision。workflow 的 maxConcurrency 默认 3、硬顶 16，MAX_ITEMS_PER_CALL = 4096',
      '续行：goal-round-driver 在主代理和子代理都空闲时投入 goal_round；schedule 一批到期只带每个任务最近一次错过的发生时点',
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
    summary: '对照 Claude Code 与 DeepSeek Harness 的分层可观测性、隐私脱敏护栏、无密钥回放磁盘验收与持续发版门禁。',
    topics: ['分层追踪与通道隔离', '隐私脱敏与反馈授权', '无密钥回放与质量门禁'],
    question: '复杂多轮任务怎么看清耗时与费用？怎样防代码外泄，并在不烧真 API 的情况下确定性验证发版？',
    mechanismName: '指标 / 事件 / Span / JSONL + test:snapshot + .schema.json',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '可观测与隐私：指标拒绝 prompt.id，事件用 prompt.id 与 event.sequence，Span 拆 tool.blocked_on_user vs dsh-otel 不装全局 Provider，导出模式是 FEEDBACK_ONLY',
      '确定性验证：四端无密钥回放 + workspace.expected 逐字节验盘 vs Shadow 双轨灰度、规则元评估与独立 Verification 对抗探测',
      '发版门禁：逐文件 100% 覆盖、HMR 热卸载清理、纯 Node 性能基准与 16 位结构哈希日志版本兼容校验',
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
