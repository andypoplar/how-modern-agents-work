import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L02_ACTS: TheaterAct[] = [
  {
    id: 'l02-training-and-scaling',
    tone: 'stress',
    badge: '第 02 章 · 训练与规模',
    title: '预训练闭环、Scaling Laws 与 GPT-1 → GPT-3 演进',
    narration:
      '从“随机数字如何学会预测下一词”出发，串联预训练四步闭环、算力与数据配比的三次认知反转、GPT-1 到 GPT-3 的使用范式变革，以及纯预训练基座为何还不是对话助手与 Agent。',
  },
];

export const L02_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '大模型预训练的核心思路很直接：把普通文本拆成“看前文猜下一词”的自监督题库，反复执行「前向算概率 → 交叉熵 −ln(P) 算误差 → 反向传播算梯度 → AdamW 配合预热和余弦衰减更新参数」。跑通训练后，Scaling Laws 与 Chinchilla（约 20 Tokens / 参数）回答了算力与数据的最优配比，而推理时代的小模型又通过过训练换取低推理成本。顺着规模扩张，GPT 系列完成了从“每任务单独微调”到“提示词驱动上下文学习（ICL）”的跃迁；但纯预训练基座仍停留在文本续写层面，暴露出不遵循指令、事实幻觉与静态知识截止三大局限。',
  elevatorPoints: [
    {
      label: '训练闭环 · 四步分工',
      tone: 'neutral',
      text: '前向传播算概率 → 交叉熵 −ln(P) 度量偏差 → 反向传播按链式法则求各参数梯度（不改权重）→ 优化器按学习率调度统一更新。',
    },
    {
      label: '算力配比 · 三次认知演进',
      tone: 'accent',
      text: 'Scaling Laws 确立幂律可预测性 → Chinchilla 指出训练最优约 20 Tokens / 参数（70B×1.4T 击败 Gopher 280B 与 GPT-3 175B）→ 推理时代小模型（Llama 3 8B 喂 15T）主动过训练换低推理账单。',
    },
    {
      label: '基座局限 · 承上启下',
      tone: 'warning',
      text: '只会续写不遵循指令、概率拟合导致低频事实幻觉、权重冻结存在知识截止且无法交互——直接引出第 03 章对齐、第 04 章工具调用与第二卷 Agent 架构。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 预训练只是“看前文猜下一个词”，为什么能学出世界知识、代码能力和逻辑推理？',
      summary: '要在万亿级 Token 上持续压低预测误差，死背表面词频远远不够，模型被迫把文本背后的语法、常识和因果逻辑提炼进权重。',
      answer:
        '假设训练文本里出现一段 Python 代码、一道推理题或一句事实陈述：只靠统计常见相邻词，预测误差很快就会卡在高位降不下去。为了把海量文本上的平均交叉熵损失压得更低，参数在梯度更新的持续压力下，必须学会变量作用域、常识关系和上下文推理规律——“猜得足够准”本身就要求模型形成高效的内部知识表示。',
    },
    {
      question: '2. Chinchilla 说约 20 Tokens / 参数最划算，为什么 Llama 3 8B 还要训练 15T Token（接近 100 倍配比）？',
      summary: '因为账本变了：Chinchilla 省的是“一次性训练算力”，而真实产品更贵的是“上线后每天几十亿次推理算力”。',
      columns: [
        {
          label: 'Chinchilla 配比（省训练算力）',
          tone: 'success',
          points: [
            {
              title: '适合“预算固定、训一次拿最低损失”',
              detail: '如果只看单次训练花多少钱能拿到最低验证损失，参数量 N 和数据量 D 按约 20 Tokens / 参数同步放大效率最高（如 70B × 1.4T）。',
            },
            {
              title: '纠偏早期盲目堆参数',
              detail: '证明 Gopher（280B）和 GPT-3（175B）只喂 300B Token 属于严重欠训练，同等算力下把一部分参数预算挪给数据效果好得多。',
            },
          ],
        },
        {
          label: '面向推理成本的过训练（省线上推理费）',
          tone: 'signal',
          points: [
            {
              title: '训练只花一次钱，推理长期高频计费',
              detail: '上线后每次生成都要读取全部权重。在显存带宽受限的解码阶段，8B 模型的权重显存与单请求读取开销可降至 70B 模型的约 1/9。',
            },
            {
              title: '多花训练算力换取小尺寸模型的高能力',
              detail: '把 15T 高质量语料灌进 8B 参数，让小尺寸模型在保持低显存、低延迟的同时大幅抬高能力上限，成为高频路由与端侧部署主力。',
            },
          ],
        },
      ],
    },
    {
      question: '3. 工程落地时，微调（Fine-tuning）、上下文学习（ICL）和外部检索（RAG）怎么分工？',
      summary: '按“改不改权重、信息变不变”分工：快速试错和临时示例用 ICL，实时或私有事实用 RAG，需要固化风格或蒸馏小模型再上微调。',
      columns: [
        {
          label: 'Prompt / ICL 与 RAG（冻结权重）',
          tone: 'accent',
          points: [
            {
              title: '上下文学习（Few-Shot Prompt）',
              detail: '零训练启动、改完立刻生效，最适合快速验证业务想法和示范输出格式；代价是示例每轮都要占上下文窗口与输入 Token 费。',
            },
            {
              title: '外部检索（RAG）与工具查询',
              detail: '专门解决知识截止和私有资料溯源：业务文档随时更新都无需重训模型，且能让回答基于原文依据，显著减少事实幻觉。',
            },
          ],
        },
        {
          label: '任务微调（更新权重）',
          tone: 'warning',
          points: [
            {
              title: '固化垂直领域风格，或把大模型能力蒸馏给小模型',
              detail: '当很长的 Prompt 依然压不住格式漂移，或者想把大模型的专长蒸馏到更便宜、更快的 7B/8B 专用模型时，微调才划算。',
            },
            {
              title: '不适合用微调充当实时知识库',
              detail: '往权重里塞高频变化的新资料不仅训练成本高，还容易稀释模型原本的通用能力（灾难性遗忘），且事后难以精确删改单条知识。',
            },
          ],
        },
      ],
    },
    {
      question: '4. 损失函数为什么选 −ln(P) 而不是直观的 1 − P？学习率为什么要先预热再衰减？',
      summary: '−ln(P) 对严重误判惩罚更陡且求导极简；学习率先小后大再变小，是为了“初期防跑飞、中期快收敛、后期稳落底”。',
      columns: [
        {
          label: '为什么选交叉熵 −ln(P)',
          tone: 'accent',
          points: [
            {
              title: '低概率误判时惩罚急剧增大，加速早期纠偏',
              detail: '用 1 − P 时，概率从 0.50 掉到 0.01，损失只从 0.50 涨到 0.99（不到 2 倍）；换成 −ln(P) 则从 0.69 飙升到 4.61，给早期训练极强的纠偏推力。',
            },
            {
              title: '和 Softmax 搭配求导简洁且数值稳定',
              detail: '交叉熵与 Softmax 复合求导后，对原始得分的梯度直接化简为「预测概率 − 真实标签（p − y）」，计算高效且不易出现梯度消失。',
            },
          ],
        },
        {
          label: '为什么采用 Warmup + 余弦衰减',
          tone: 'signal',
          points: [
            {
              title: '初期预热（Warmup）：防随机权重阶段跑飞',
              detail: '刚初始化时参数全是乱数、优化器还没攒够统计信息，一上来给大学习率极易导致梯度爆炸，所以先从小步长线性升到峰值。',
            },
            {
              title: '中后期余弦衰减（Cosine Decay）：稳步落进谷底',
              detail: '等损失降到较低区间后，如果步子还是太大，就会在谷底附近来回跨过最优点；按余弦曲线平滑缩小步长，才能让模型精细收敛。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '模型适配范式横向对照',
  comparisonHeaders: ['维度', '任务微调（Fine-tuning）', '上下文学习（ICL）'],
  comparison: [
    {
      dimension: '是否更新模型权重',
      claudeCode: '是（经反向传播与优化器永久修改参数）',
      deepseekHarness: '否（权重完全冻结，仅在单次前向中推理）',
    },
    {
      dimension: '数据与算力门槛',
      claudeCode: '需千至万级标注样本与 GPU 训练算力',
      deepseekHarness: '仅需在 Prompt 中放 1～10 个示例，零训练启动',
    },
    {
      dimension: '单次推理 Token 成本',
      claudeCode: '较低（规则已写进权重，无需长示例）',
      deepseekHarness: '较高（示例每轮随请求发送，可借前缀缓存缓解）',
    },
    {
      dimension: '迭代与回滚速度',
      claudeCode: '小时至天级（需重训、评测并重新上线）',
      deepseekHarness: '秒级（修改提示词立即生效）',
    },
    {
      dimension: '典型适用场景',
      claudeCode: '垂直领域格式固化、大模型向小模型蒸馏降本',
      deepseekHarness: '通用任务快速验证、动态规则注入、多任务切换',
    },
  ],
};
