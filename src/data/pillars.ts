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
      { id: 'sec-rnn-vs-transformer', label: '1.1 为什么会有 Transformer' },
      { id: 'sec-transformer-8steps', label: '1.2 前向计算全流程' },
      { id: 'sec-kv-cache-prefill', label: '1.3 KV Cache 与 Prefill / Decode' },
      { id: 'sec-rope-position', label: '1.4 绝对位置编码与 RoPE' },
      { id: 'sec-arch-families', label: '1.5 为什么全是 Decoder-only' },
    ],
    slug: 'llm-transformer',
    track: 'llm',
    era: '2017–2021',
    title: '从 RNN 到 Transformer：自注意力与前向计算',
    subtitle: 'RNN Limitations, Transformer Forward Pass, RoPE & Decoder-only',
    summary: '从 RNN 的串行计算与长距离依赖瓶颈出发，逐步拆解 Decoder-only Transformer 的分词嵌入、因果自注意力、残差与归一化、FFN、输出采样（Temperature / Top-p）、KV Cache、RoPE 位置编码与三大架构分叉。',
    topics: ['RNN 瓶颈与自注意力', '前向计算与 KV Cache', 'RoPE 与 Decoder-only'],
    question: 'Transformer 为什么能取代 RNN 成为大模型底座？一次前向计算经历了哪些核心步骤，又为何最终收敛到 Decoder-only 架构？',
    mechanismName: 'RNN vs 自注意力 + 8 步前向计算 + KV Cache + RoPE + 架构掩码',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '对比 RNN 固定维度隐藏状态、BPTT 梯度消失与串行依赖，以及自注意力 O(1) 路径长度与 O(N²) 复杂度权衡',
      '以 "it was tired" 完整贯通 Byte-level BPE、Embedding、Q/K/V 投影、因果自注意力、残差连接与 RMSNorm、FFN、LM Head 采样与 KV Cache',
      '厘清绝对位置编码与 RoPE 的相对旋转机制及长度外推前提，以及 Encoder-only、Encoder-Decoder 与 Decoder-only 三条架构路线',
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
    summary: '从“随机权重如何学会预测下一词”出发，串联预训练四步闭环、算力与数据配比的三次认知反转、GPT-1 到 GPT-3 的范式变革，以及纯预训练基座为何还不是对话助手与 Agent。',
    topics: ['预训练四步闭环', 'Scaling Laws 与 Chinchilla', 'GPT-1/2/3 与三大局限'],
    question: '预测下一个 Token 为什么能学出知识与推理？参数与数据该如何配比？纯预训练基座又暴露了什么根本局限？',
    mechanismName: '预训练四步闭环演示 + Chinchilla 配比对照',
    narrativeMode: 'escalation',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '前向传播、交叉熵损失 (−ln P)、反向传播链式求导与 AdamW / 梯度下降更新的完整闭环',
      'Scaling Laws 幂律下降、Chinchilla 约 20 Tokens/参数训练最优配比与现代小模型面向推理成本的过训练',
      'GPT-1（任务微调）→ GPT-2（零样本提示）→ GPT-3（少样本上下文学习）演进，及指令遵循、事实幻觉与知识截止三大局限',
    ],
  },
  {
    id: 'l03',
    code: '03',
    chapterNumber: 3,
    part: 1,
    readingMinutes: 6,
    sections: [
      { id: 'sec-rlhf-3steps', label: '3.1 从基座模型到对话助手：RLHF 三步对齐' },
      { id: 'sec-ppo-dpo-grpo', label: '3.2 后训练算法演进：PPO、DPO 与 GRPO' },
      { id: 'sec-flash-attention', label: '3.3 打破长上下文显存墙：FlashAttention' },
      { id: 'sec-open-multimodal', label: '3.4 原生多模态与开源生态演进' },
    ],
    slug: 'llm-alignment-open',
    track: 'llm',
    era: '2022–2025',
    title: '后训练与长上下文：从基座模型到对话助手',
    subtitle: 'RLHF → DPO/GRPO, FlashAttention & Multimodal Era',
    summary: '拆解 SFT、奖励模型与强化学习如何将文本续写基座对齐为对话助手，对比 PPO / DPO / GRPO 训练结构、FlashAttention 显存突破与原生多模态演进。',
    topics: ['RLHF 三步对齐', 'PPO vs DPO vs GRPO', 'FlashAttention 与原生多模态'],
    question: '如何让只会续写的基座模型听懂人类指令？长上下文显存墙又是怎么被打破的？',
    mechanismName: 'RLHF 三步对齐流程 + 训练组件矩阵 + FlashAttention 显存实验',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      'InstructGPT / ChatGPT：SFT 建立对话格式 → 奖励模型拟合偏好排序 → PPO 带 KL 散度惩罚优化策略',
      '后训练演进：DPO 用静态偏好对消去奖励模型与 Critic；GRPO 用组内相对优势省去 Critic，并与奖励模型或规则验证器解耦',
      'FlashAttention 通过 GPU 片上 SRAM 分块融合与在线 Softmax，将注意力额外显存从 O(N²) 降至 O(N)（计算量仍为 O(N²)）',
    ],
  },
  {
    id: 'l04',
    code: '04',
    chapterNumber: 4,
    part: 1,
    readingMinutes: 7,
    sections: [
      { id: 'sec-moe-mla', label: '4.1 降低推理算力与显存：Sparse MoE 与 MLA' },
      { id: 'sec-reasoning-rlvr', label: '4.2 测试时扩展与强化学习：推理模型与 RLVR' },
      { id: 'sec-agentic-bridge', label: '4.3 从对话到行动：工具调用与 Agent 循环' },
      { id: 'sec-four-layer-stack', label: '4.4 一次请求经过的系统分层：从 Agent 运行时到 GPU' },
      { id: 'sec-decade-timeline', label: '4.5 2017–2026 十年演进全景' },
    ],
    slug: 'llm-reasoning-agentic',
    track: 'llm',
    era: '2024–2026',
    title: '推理模型与工具调用：通往现代 Agent 之路',
    subtitle: 'Sparse MoE / MLA, Reasoning Models & Agentic Bridge',
    summary: '图解 Sparse MoE 与 MLA 如何降低单步算力与 KV Cache 显存，对照 DeepSeek-R1 公开实测数据拆解测试时扩展与 RLVR，以及工具调用与 Agent 运行时如何开启现代 Agent 时代。',
    topics: ['Sparse MoE 与 GQA/MLA', '测试时扩展与 RLVR (o1/R1)', '工具调用、四层执行栈与十年演进'],
    question: '预训练语料趋紧后，大模型沿哪三条主线继续突破，并与现代 Agent 运行时完成衔接？',
    mechanismName: 'MoE 路由示意 + R1 阶段实测对照 + 四层执行栈',
    narrativeMode: 'walkthrough',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '架构提效：Sparse MoE（DeepSeek-V3 总参 671B、每 Token 激活 37B）+ 注意力 KV 压缩（MHA → GQA → MLA，含解耦 RoPE 与矩阵吸收）',
      '测试时扩展：以 OpenAI o1 与 DeepSeek-R1（GRPO + 可验证规则奖励及四阶段训练）为代表，结合 AIME 2024 公开数据解析长思维链演进',
      '从对话到行动：工具调用、约束解码（Logits Masking）与四层执行架构，自然衔接第二卷（第 05–12 章）现代 Agent 工程体系',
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
    summary: '拆解上下文排布与前缀缓存、Claude Code 5 级压缩体系与 DeepSeek Harness 四级插件流水线、全量摘要与压后恢复，以及预算与重复调用控制。',
    topics: ['前缀缓存排布', '5 级渐进式压缩', '预算上限与重复调用提醒'],
    question: '窗口有限且调用昂贵，怎么排布上下文保持高缓存命中率，并逐级压缩历史、控制总成本？',
    mechanismName: '前缀缓存双轨排布 + 5 级压缩流程 + 成本控制',
    narrativeMode: 'escalation',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '前缀缓存：Claude Code 静态/动态切分与显式断点 vs DeepSeek Harness 自动前缀缓存、固定第 0 条与末尾补充消息',
      '渐进压缩：Claude Code 5 级压缩（存文件 / 历史剪裁 / 冷热微压缩 / 局部折叠 / 自动全量压缩 + PTL 恢复）vs DeepSeek Harness 写入前存盘、无费用裁剪、旧图片替换与热前缀摘要',
      '成本控制：基于服务端 usage 锚点的零调用用量估算、输出限额与预算结转，以及慢工具超时与重复调用提醒',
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
    summary: '顺着一次“排查登录报错并远端验证”的真实任务，讲清工具按需发现、并发与编程式工具调用（PTC）、调用流水线约束，以及跨环境与 MCP 工程治理的前因后果。',
    topics: ['工具管理与按需发现', '并发调度与 PTC 脚本', '调用流水线与跨环境 MCP'],
    question: '接入几十上百个工具后，为什么会变慢、费钱甚至出错？现代 Agent 是如何一步步解决这些问题的？',
    mechanismName: '分区排序与单步快照 + 并发与 PTC + 调用流水线 + 跨环境 MCP',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '注册与发现：Claude Code 静态裁剪、内置/MCP 分区排序与 ToolSearch 延迟加载 vs DeepSeek Harness 动态注册表、交集收紧与单步实例快照',
      '并发与编排：Claude Code 流式提前并发与写操作独占屏障 vs DeepSeek Harness 上限 10 并发池与编程式工具调用（PTC）沙箱脚本编排',
      '流水线与扩展：前置钩子可改参 vs 参数只读冻结加不可绕过守卫；本机直连按需叠加沙箱/Worktree/远端 vs 接口、后端与工具三层解耦及 MCP 按需加载、重连与脱敏',
    ],
  },
  {
    id: 'p04',
    code: '09',
    chapterNumber: 9,
    part: 2,
    readingMinutes: 7,
    slug: 'safety-hitl',
    title: '权限控制与安全防线',
    subtitle: 'Permissions, Sandboxing & Defense in Depth',
    summary: '如果你刚给 Agent 接上文件读写、终端和联网工具，很容易接连撞上审批疲劳、脚本越界、审批超时和提示注入四个坑。本章按四道防线循序拆解它们的前因后果与真实落地做法。',
    topics: ['权限裁决与拒绝优先', '操作系统级沙箱', 'HITL 挂起恢复与纵深防御'],
    question: 'Agent 能直接操作文件、终端和外部接口，如何通过权限模型、内核沙箱、人工审批与纵深防御做到既好用又可控？',
    mechanismName: '权限裁决流水线 + OS 沙箱剖面 + HITL 挂起恢复 + 纵深防御矩阵',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '权限与裁决：拆分“允许边界”与“询问时机”，坚持 PreToolUse → Deny → Ask → Allow 与默认拒绝（Fail-Closed）',
      'OS 级沙箱：macOS Seatbelt、Linux bubblewrap / Landlock 与本地网络代理，对照 Claude Code 与 OpenAI Codex CLI 的真实隔离实践',
      'HITL 与纵深防御：LangGraph Checkpointer + interrupt() 跨天挂起恢复与幂等性红线，以及应对间接提示注入与凭据外泄的四道防线',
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
    summary: '先分清记忆、检索与技能三者各管什么，再顺着日常痛点讲清长期记忆边界、四类资料的检索路线、技能“先菜单后菜谱”按需加载，以及长会话三大翻车解法。',
    topics: ['长期记忆边界', '四类资料检索', '技能按需加载与稳定'],
    question: '为什么不能把聊过的内容全记下来？代码、历史对话与文档为什么各有各的找法？几十套技能又该如何按需加载、久跑不乱？',
    mechanismName: '概念地图 + 记忆边界 + 四类检索 + 渐进式技能 + 三大翻车解法',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '长期记忆：讲清“全记反被过时代码误导”的前因后果，对照 Claude Code 四类轻量 Markdown 档案与 DeepSeek Harness 内核留白、按需外挂 MCP',
      '召回与检索：区分活代码直查、偏好笔记预取、历史日志 SQLite FTS5 与静态文档外部 RAG，拆解陈旧天数提醒与工作区隔离',
      '技能与稳定：用“先菜单、后菜谱 + 高危仅人触发”治理技能，并对照子代理隔噪声、压缩后补挂与预设引用计数平滑热更新',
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
    summary: '对照 Claude Code 与 DeepSeek Harness 在子代理委派、共享任务板防冲突、确定性脚本工作流，以及长任务自动续行与定时调度上的工程实现。',
    topics: ['子代理隔离与前缀复用', '共享任务板与跨会话边界', '脚本工作流与长任务护栏'],
    question: '什么时候该让子代理空白启动或复用父级前缀？多成员并发协作怎么防冲突？长任务如何安全停机？',
    mechanismName: '子代理委派 + 共享任务板 + 脚本流水线 + 续行与定时护栏',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '子代理委派：Explore / Plan 空白角色、前缀分叉复用与 Git Worktree 隔离 vs 6 种可插拔后端、深度/活跃双上限满额即拒防死锁，以及休眠后按需恢复单节点',
      '团队与批量编排：文件级任务锁、显式消息与跨会话安全边界 vs DAG 依赖环检测、CAS 乐观锁任务板与 workflow-ptc 无屏障 pipeline 流水线',
      '长任务与定时：本地时区 Cron 错点抖动与空闲触发 vs 目标自动续行三道停机护栏，以及宿主级定时服务的防补跑风暴机制',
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
    summary: '从实际排障与发版痛点出发，讲清可观测分层、防源码与密钥外泄、无密钥录制回放，以及保护性能与历史会话兼容的自动化门禁。',
    topics: ['可观测分层与耗时归因', '隐私边界与数据脱敏', '无密钥回放与发版门禁'],
    question: 'Agent 变慢或出错怎么定位？如何防源码与密钥外泄？大模型结果不固定，代码改完怎么稳定测试与发版？',
    mechanismName: '耗时拆分与双通道 + 隐私闸门 + 无密钥回放 + 兼容门禁',
    narrativeMode: 'comparison',
    supportedVariants: ['all'],
    status: 'live',
    highlights: [
      '可观测性：Claude Code 拆四层并独立统计审批等待耗时 vs DeepSeek Harness 用共享 OTel 工厂隔离产品埋点与会话日志双通道',
      '隐私脱敏：默认关闭正文开关、TS 编译期防误传与子进程密钥剥离 vs 仅显式反馈后导出与失败即拦截（fail-closed）脱敏链',
      '测试与门禁：四端无密钥录制回放与工作区逐字节比对、线上双轨灰度与独立只读验证，配合覆盖率、纯 Node 基准与日志格式兼容校验',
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
