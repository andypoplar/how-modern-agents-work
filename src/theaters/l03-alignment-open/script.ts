import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L03_ACTS: TheaterAct[] = [
  {
    id: 'l03-alignment-and-long-context',
    tone: 'compare',
    badge: '第 03 章 · 后训练与长上下文',
    title: '后训练对齐（RLHF → DPO / GRPO）、FlashAttention 与原生多模态',
    narration:
      '先让基座模型听懂人话（RLHF），再给训练显存做减法（DPO / GRPO），接着打破长文本显存墙（FlashAttention），最后迈向原生多模态、开源权重与函数调用，为现代 Agent 铺平道路。',
  },
];

export const L03_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '2022 年 InstructGPT 与 ChatGPT 靠 SFT → 奖励模型 → PPO（带 KL 散度惩罚）三步 RLHF，让只会续写的基座模型变成对话助手；因为 PPO 同时养两个可训练大模型门槛太高，2023 年 DPO 改用静态偏好对省掉奖励模型和价值模型，2024–2025 年 GRPO 则用“同题多答取均值”砍掉价值模型，让在线强化学习重新跑得起。系统层面，FlashAttention 借高速片上缓存 SRAM 分块计算与在线 Softmax，在不损失精度的前提下将单头额外注意力显存从 O(N²) 压到 O(N)，与 RoPE 外推、GQA/MLA 及序列并行共同撑起了长上下文与多模态时代。',
  elevatorPoints: [
    {
      label: '对齐因果 · SFT → RM → PPO',
      tone: 'neutral',
      text: 'SFT 教会对话格式；奖励模型靠人类排序学会自动打分；PPO 按分数优化策略，同时用 KL 散度惩罚防止模型钻打分空子。',
    },
    {
      label: '显存减法 · PPO → DPO → GRPO',
      tone: 'accent',
      text: 'PPO 要同时训练策略模型和价值模型；DPO 直接学离线偏好对省去 RM 和 Critic；GRPO 用组内均值代替 Critic，并与打分方式解耦。',
    },
    {
      label: '打破显存墙 · FlashAttention',
      tone: 'success',
      text: '标准注意力卡在慢速 HBM 来回搬运与 N×N 矩阵显存；FlashAttention 在高速 SRAM 分块算完再写回，额外显存 O(N²) → O(N)（计算量仍为 O(N²)）。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么只做 SFT（监督微调）不够，还需要做奖励模型 + 强化学习或 DPO？',
      summary: '只靠人工写满分答案太贵，而且 SFT 只有正面示范、缺少优劣对比，很难教会模型区分“及格回答”和“高质量回答”的细腻差距。',
      columns: [
        {
          label: 'SFT 的局限',
          tone: 'signal',
          points: [
            {
              title: '只有正面示范，缺少负向纠偏',
              detail: '交叉熵损失逐词模仿参考答案，很难向模型传达“换种合理说法也没问题”和“答错一个关键事实很致命”的区别。',
            },
            {
              title: '从零撰写高质量长回答成本高',
              detail: '请专业标注员手写大量覆盖各类场景的满分长答案耗时昂贵，规模难以无限放大。',
            },
          ],
        },
        {
          label: '偏好优化（RLHF / DPO）的补足',
          tone: 'accent',
          points: [
            {
              title: '比较排序比从零手写轻松得多',
              detail: '把几个候选回答摆在一起排优劣（A > B），能更高效地采集有用性、诚实性与安全性偏好。',
            },
            {
              title: '整段回答级别的优劣引导',
              detail: '直接针对整段回复拉高好回答概率、压低敷衍、跑题或有害回答的概率。',
            },
          ],
        },
      ],
    },
    {
      question: '2. PPO 里为什么一定要留一个冻结的参考模型来算 KL 散度惩罚？',
      summary: '防止奖励劫持（Reward Hacking）——如果不拉住，模型很快会钻奖励模型的漏洞，靠空洞套话或乱码刷高分。',
      answer:
        '奖励模型本身也是神经网络，不可能把所有古怪输出都判断准确。如果不加约束地一味追求高分，正在训练的模型很快会发现捷径：堆砌讨好套话或生成奇怪的重复文本去骗取高分，反而毁掉预训练原本学会的自然语言能力。加上对照冻结 SFT 参考模型的 KL 散度惩罚后，只要新模型的输出分布偏离原模型太远就会被扣分拉回，确保它既符合人类偏好又好好说话。',
    },
    {
      question: '3. FlashAttention 是“丢精度换速度”的近似算法吗？它到底省在哪里？',
      summary: '不是近似，数学结果与标准注意力严格等价；它没减少矩阵乘法计算量，省下的是慢速显存 HBM 与高速片上缓存 SRAM 之间的海量数据搬运。',
      answer:
        '现代 GPU 的乘法算力极快，真正拖慢标准注意力的是数据搬运：以 A100 为例，片上缓存 SRAM 带宽约 19 TB/s，而主显存 HBM 只有约 2 TB/s。标准实现每次都要把庞大的 N × N 中间矩阵写回 HBM 再读出来，长序列下既慢又爆显存。FlashAttention 把 Q、K、V 切成小块搬进极速 SRAM，靠在线 Softmax（Online Softmax）在片内一口气算完再写回最终结果，不在 HBM 里存下 N × N 矩阵，单头只额外保存长度 N 的统计量（FlashAttention-2 合并为单条 logsumexp 向量 L，供反向重计算使用），从而零精度损失地把额外显存从 O(N²) 压到 O(N)，在训练与长序列预填充阶段通常提速 2～4 倍。需要注意的是，注意力本身的计算量依然是 O(N²)。',
    },
    {
      question: '4. DPO 既稳定又省显存，为什么推理模型时代又回到了 GRPO 这类在线强化学习？',
      summary: 'DPO 擅长照着静态题库学对话风格，而在线强化学习允许模型现场试错探索新解法，更适合数学与编程难题。',
      answer:
        '原始 DPO 属于离线优化，只能基于提前收集的“好回答 / 差回答”题库调整分布，很难让模型自己摸索出题库之外的巧妙解法。GRPO 通过“同一道题生成一组回答、拿组内平均分当基准线”，砍掉了 PPO 里最吃显存的可训练价值模型（Critic），让大规模在线强化学习变得算力可控；再把打分环节换成单元测试、数学验算这类零显存的规则验证器（RLVR），既堵死了主观奖励模型的刷分漏洞，又让模型在海量试错中练出了反思与纠错能力。',
    },
    {
      question: '5. 串起前三章：大模型的幻觉为什么难以靠调低温度或只做 RLHF 彻底根除？',
      summary: '结合 STOC 2024 与 OpenAI 2025 等研究：幻觉来自自回归逐词生成（第 01 章）、预训练的概率拟合本质（第 02 章）以及后训练和评测榜对“猜答案”的激励（第 03 章）。',
      columns: [
        {
          label: '推理与预训练根因（对应第 01、02 章）',
          tone: 'warning',
          points: [
            {
              title: '推理阶段（第 01 章）：逐词概率采样没有真假开关，且会误差累积',
              detail: '模型每步都按概率挑下一个词（把 Temperature 调到 0 也只是稳定输出最高概率词，记错了就会稳定编造）；而且前面一旦说错前提，后面会为了上下文连贯顺着错话越圆越远。',
            },
            {
              title: '预训练阶段（第 02 章）：权重是概率拟合而非精确数据库',
              detail: 'Kalai & Vempala（STOC 2024）证明：对于没有规律可推的冷门孤立事实（如某人生日或冷门编号），只要在训练集里只出现极少次数，统计校准良好的模型就必然会产生对应比例的幻觉。',
            },
          ],
        },
        {
          label: '后训练激励与缓解路径（对应第 03 章及后续）',
          tone: 'accent',
          points: [
            {
              title: '传统评测与人类偏好都在无形中鼓励“不懂也要猜”（OpenAI 2025）',
              detail: '主流评测榜大多按“答对 +1、承认不知道 0 分、答错 0 分”计分——从期望得分看，瞎猜优于留白；人类标注员也往往偏爱完整自信的回答，系统性把模型推向自信编造。',
            },
            {
              title: '现实可行的工程解法',
              detail: '一是调整评测与后训练激励（奖励诚实拒答、重罚错误编造）；二是在应用层接入外部真实资料检索（第 10 章）和代码/工具客观核验（第 04 章及第二卷 Agent 架构）。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '后训练对齐算法对照',
  comparisonHeaders: ['维度', 'PPO-RLHF', 'DPO / GRPO'],
  comparison: [
    {
      dimension: '可训练模型数量',
      claudeCode: '2 个（策略模型 Actor + 价值模型 Critic，显存大头）',
      deepseekHarness: '1 个（仅训练 Actor，都省去了价值模型 Critic）',
    },
    {
      dimension: '怎么给回答打分',
      claudeCode: '冻结的神经网络奖励模型（RM）',
      deepseekHarness: 'DPO 用静态偏好对数学化简替代；GRPO 与打分方式解耦（可接 RM 或规则验证器）',
    },
    {
      dimension: '学习与采样方式',
      claudeCode: '在线强化学习（边答题边拿反馈）',
      deepseekHarness: 'DPO 为离线偏好学习（可迭代在线）；GRPO 为在线组采样强化学习',
    },
    {
      dimension: '主要工程难点',
      claudeCode: '双训练模型显存开销高、调参复杂、易发生奖励劫持',
      deepseekHarness: 'DPO 受限于静态题库上限；GRPO 侧重多样本在线推理吞吐与 KV Cache 管理',
    },
    {
      dimension: '典型适用场景',
      claudeCode: '通用对话安全与细腻人类偏好对齐',
      deepseekHarness: 'DPO 适合轻量稳定的对话对齐；GRPO + 规则验证器适合数学、代码与深度推理训练',
    },
  ],
};
