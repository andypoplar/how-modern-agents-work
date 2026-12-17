import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L02_ACTS: TheaterAct[] = [
  {
    id: 'l02-training-and-scaling',
    tone: 'stress',
    badge: '第 02 章 · 训练与规模',
    title: '训练闭环、Scaling Laws 与 GPT-1 → GPT-3 演进',
    narration:
      '通过前向 Loss、反向传播与梯度下降的百万次迭代，Next-Token 预测把世界知识压缩进权重矩阵；Scaling Laws 与 Chinchilla 揭示了算力配比规律，而 GPT-3 的爆发则引出了对齐与工具化命题。',
  },
];

export const L02_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '大模型预训练用极简的 Next-Token 预测做自监督目标：每步经过前向算 logits 与交叉熵 Loss（-log P）、Backprop 链式求导算梯度、Gradient Descent 按学习率更新权重。OpenAI 的 Scaling Laws 与 DeepMind 的 Chinchilla 法则（训练最优约 20 Token/参数）指明了规模化路径，推动 GPT-1（微调）→ GPT-2（Zero-Shot）→ GPT-3（175B 涌现 Few-Shot ICL）的三连跳；但纯预训练基座仍停留在“文本续写”，暴露出指令遵循、对齐幻觉与知识截止三大根本问题。',
  elevatorPoints: [
    {
      label: '训练闭环 · 四步分工',
      tone: 'neutral',
      text: 'Forward 算概率分布 → −log(P) 衡量预测偏差 → Backprop 倒算各参数梯度（不改权重）→ Gradient Descent 沿负梯度迈步更新。',
    },
    {
      label: '规模法则 · Chinchilla 与过训练',
      tone: 'accent',
      text: '训练算力最优配比约为 20 Token / 参数（70B×1.4T 赢过 175B×300B）；现代小模型（如 8B 喂 15T）则主动过训练换取极低推理成本。',
    },
    {
      label: 'GPT-3 遗留的三堵墙',
      tone: 'warning',
      text: '只会续写不听指令、目标与人类偏好错位导致幻觉、静态权重知识截止——直接催生了 RLHF、RAG 与 Agent 工具系统。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 只是“预测下一个词”，为什么能学出知识、代码能力和逻辑推理？',
      summary: 'Next-Token 预测看起来简单，实则是最严苛的世界压缩任务：为了持续压低交叉熵 Loss，模型必须内化语言背后的因果与事实结构。',
      answer:
        '如果语料里出现一段 Python 代码、一道证明题或一句“北京是中国的___”，只靠死背表面词频根本无法把交叉熵 Loss 压低。在千亿参数与万亿 Token 的压力下，梯度下降会把语法规则、世界常识、代码执行语义与逻辑关系提炼成压缩后的知识表示，存进多层 FFN 和 Attention 权重里——压缩即理解。',
    },
    {
      question: '2. 既然 Chinchilla 法则说 20 Token / 参数最优，为什么 LLaMA-3 8B 还要喂 15T Token（高达 1,875 Token / 参数，接近 Chinchilla 配比的 100 倍）？',
      summary: 'Chinchilla 优化的是“单次训练算力成本”，而真实线上业务更贵的是“千亿次推理算力成本”。',
      columns: [
        {
          label: 'Chinchilla 最优（训练视角）',
          tone: 'success',
          points: [
            {
              title: '固定训练预算求最低 Loss',
              detail: '假设只关心训练花 100 万美元能训出多低 Loss 的模型，70B × 1.4T 是算力利用率峰值。',
            },
            {
              title: '适合旗舰超大模型定规模',
              detail: '指导实验室不再盲目堆大参数、喂少数据（避免重蹈 GPT-3 欠训练覆辙）。',
            },
          ],
        },
        {
          label: '推理最优过训练（部署视角）',
          tone: 'signal',
          points: [
            {
              title: '训练只花一次钱，推理天天花钱',
              detail: '如果模型会被调用几十亿次，8B 模型的显存占用与单步延迟可降至 70B 模型的约 1/9。',
            },
            {
              title: '拿额外训练算力换小体积与高综合能力',
              detail: '喂满 15T 高质量语料，让小尺寸模型逼近上一代大模型的综合能力，成为端侧与高频路由主力。',
            },
          ],
        },
      ],
    },
    {
      question: '3. Fine-tune（微调）、ICL（上下文学习）和 RAG 在工程中应该怎么选？',
      summary: '记住“教格式与风格用 Fine-tune，临时给示例用 ICL，补实时与私有事实用 RAG/搜索”。',
      columns: [
        {
          label: 'Prompt / ICL 与 RAG（不改权重）',
          tone: 'accent',
          points: [
            {
              title: 'ICL（Few-Shot Prompt）',
              detail: '零训练成本、即时生效；适合验证想法、快速调整输出模板，缺点是每轮都占上下文窗口与 Token 费用。',
            },
            {
              title: 'RAG / Agentic Search',
              detail: '解决知识截止和私有资料溯源；资料更新无需重训模型，显著降低事实幻觉。',
            },
          ],
        },
        {
          label: 'Fine-tune（更新权重）',
          tone: 'warning',
          points: [
            {
              title: '固化特定领域风格、协议或小模型提速',
              detail: '当 Prompt 已写到几千 Token 仍不稳定，或想把大模型能力蒸馏到低延迟 7B/8B 专用模型时，再上微调。',
            },
            {
              title: '不要指望微调替代实时知识库',
              detail: '往权重里塞最新文档成本高，还容易让模型忘掉原本学会的通用能力（灾难性遗忘）并诱发幻觉。',
            },
          ],
        },
      ],
    },
    {
      question: '4. 预训练的交叉熵 Loss 为什么用 −log(P) 而不是 1 − P？学习率设太大或太小会怎样？',
      summary: '−log(P) 会在严重猜错时急剧放大惩罚以加速早期纠偏；学习率决定每次沿负梯度更新的步长，通常前期预热、中后期逐步衰减。',
      columns: [
        {
          label: '为什么选 −log(P)',
          tone: 'accent',
          points: [
            {
              title: '低概率猜错时惩罚呈对数级放大',
              detail: '用 1 − P 时，概率从 0.5 掉到 0.01，惩罚只增加不到 2 倍；而 −ln(P) 会从 0.69 飙升到 4.61，产生极大梯度迫使权重迅速修正严重错误。',
            },
            {
              title: '搭配 Softmax 导数极简且数值稳定',
              detail: '交叉熵与 Softmax 求导后，梯度直接简化为「预测概率 − 真实标签（p − y）」，既好算又避免严重猜错时梯度停滞。',
            },
          ],
        },
        {
          label: '学习率（Learning Rate）调度',
          tone: 'signal',
          points: [
            {
              title: '过大易震荡发散，过小难收敛',
              detail: '学习率太大，每次更新会直接跨过 Loss 最低点、误差越调越乱；太小则跑完几百万步依然在原地缓慢爬行。',
            },
            {
              title: '工业界标配 Warmup（预热）+ 余弦衰减',
              detail: '训练初期先从小步长慢慢线性增大（预热），等随机权重稳定下来后，中后期再按余弦曲线平缓缩小步长，方便精细逼近最优点。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '模型适配范式横向对照',
  comparisonHeaders: ['维度', 'Fine-tune（微调）', 'In-Context Learning（ICL）'],
  comparison: [
    {
      dimension: '是否更新模型权重',
      claudeCode: '是（经反向传播永久修改参数）',
      deepseekHarness: '否（权重完全冻结，仅在单次前向中推理）',
    },
    {
      dimension: '数据与算力门槛',
      claudeCode: '需千至万级标注样本 + GPU 训练时长',
      deepseekHarness: '仅需在 Prompt 中放 1~10 个示例，零训练启动',
    },
    {
      dimension: '单次推理 Token 成本',
      claudeCode: '较低（规则已内化进权重，无需长 Prompt）',
      deepseekHarness: '较高（示例每轮随请求发送，可借 KV Cache 缓解）',
    },
    {
      dimension: '迭代与回滚速度',
      claudeCode: '小时至天级（需重训与重新评测上线）',
      deepseekHarness: '秒级（改 Prompt 立即生效）',
    },
    {
      dimension: '典型适用场景',
      claudeCode: '垂直领域协议固化、大模型向小模型蒸馏降本',
      deepseekHarness: '通用任务快速适配、动态规则注入、多任务切换',
    },
  ],
};
