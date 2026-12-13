import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L03_ACTS: TheaterAct[] = [
  {
    id: 'l03-alignment-and-long-context',
    tone: 'compare',
    badge: 'L3 · 对齐与破壁',
    title: '对齐革命（RLHF → DPO）、FlashAttention 与开源多模态',
    narration:
      '2022 至 2024 年，RLHF 与 DPO 把续写基座塑造成听懂指令的对话助手；FlashAttention 打破 O(N²) 显存墙催生长上下文；开源权重与原生多模态全面追平，为 Agent 爆发铺平道路。',
  },
];

export const L03_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '2022 年 InstructGPT 与 ChatGPT 靠 SFT → 奖励模型 → PPO（带 KL 惩罚）三步 RLHF 解决了“基座模型不听指令”的痛点；随后 2023 年 DPO 在数学上消去独立奖励模型，大幅降低了开源对齐门槛。硬件与系统侧，FlashAttention 通过片上 SRAM 分块融合与 Online Softmax，在不损失任何精度的前提下将注意力显存从 O(N²) 降至 O(N)，与 RoPE 一起撑起了 128K~1M 长上下文及多模态时代。',
  elevatorPoints: [
    {
      label: '对齐本质 · SFT + RLHF',
      tone: 'neutral',
      text: 'SFT 教助手格式，Reward Model 把人类排序泛化成自动打分，PPO 在 KL 散度护栏内把生成分布推向人类偏好。',
    },
    {
      label: '显存轻量化 · PPO → DPO → GRPO',
      tone: 'accent',
      text: 'PPO 需 4 个模型同驻显存；DPO 直接在离线偏好对优化砍掉 RM 与 Critic；GRPO 用组内相对分砍掉 Critic 支撑推理 RL。',
    },
    {
      label: '系统破壁 · FlashAttention',
      tone: 'success',
      text: '标准注意力卡在 HBM 显存 IO 带宽而非算力；FlashAttention 片上分块计算精确等价，显存复杂度 O(N²) → O(N)。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么只做 SFT（监督微调）不够，还要加 Reward Model + RLHF？',
      summary: 'SFT 只能模仿“正确示范”且标注成本高，无法有效传递“好回答与差回答之间细微排序”和负向惩罚信号。',
      columns: [
        {
          label: 'SFT 的边界',
          tone: 'signal',
          points: [
            {
              title: '只给正向模仿，缺少负样本对比',
              detail: '交叉熵逐词拟合标准答案，模型分不清“换种说法也很好”和“写错一个关键事实很致命”的区别。',
            },
            {
              title: '人类写满分答案太贵',
              detail: '请专家手写 10 万条高质量长回答成本极高，覆盖面受限。',
            },
          ],
        },
        {
          label: 'RLHF / 偏好优化的增益',
          tone: 'accent',
          points: [
            {
              title: '人类做排序比写作快 10 倍',
              detail: '对比两个回答选更好的（A > B），能快速规模化采集安全、诚实、有帮助等细腻偏好。',
            },
            {
              title: '整段级别奖励塑形',
              detail: '对整段完整输出打分，显式压低有害、敷衍或跑题回答的概率。',
            },
          ],
        },
      ],
    },
    {
      question: '2. PPO 里为什么一定要留一个冻结的 Reference Model 计算 KL 散度？',
      summary: '没有 KL 约束，策略模型会迅速找到奖励模型的评分漏洞（Reward Hacking），输出讨好裁判但人类看不懂的套话或乱码。',
      answer:
        '奖励模型本身也是神经网络，存在分布外盲区。如果 PPO 目标函数只追求最大化 r(x, y)，策略模型很快会学会堆砌“总而言之、非常感谢您的提问”之类的讨好词甚至重复乱码来刷高分，同时丢失预训练积累的语言能力。加上 −β·KL(π || π_ref) 惩罚项，强制新策略不能偏离初始 SFT 分布太远，才能既拿高分又说人话。',
    },
    {
      question: '3. FlashAttention 是近似加速还是精确计算？它到底省在哪里？',
      summary: '严格数学等价的精确计算；它省的不是浮点乘加次数（FLOPs），而是 GPU 显存 HBM 与片上 SRAM 之间的巨量数据搬运（IO）。',
      answer:
        '现代 GPU 的 Tensor Core 算力极强，但 HBM 显存带宽远慢于片上 SRAM。标准 PyTorch 实现会把中间的 N×N 注意力矩阵 S 和 P 完整写回 HBM 再读回来，长序列时既慢又直接 OOM。FlashAttention 把 Q/K/V 切成小块加载进 SRAM，用 Online Softmax 在片内一次性完成点积、归一化和乘 V，完全不把 N×N 矩阵落入 HBM，从而把显存复杂度从 O(N²) 降为 O(N)。',
    },
    {
      question: '4. DPO 既然比 PPO 省一半显存又稳定，为什么 2025 年推理模型又回到在线 RL（GRPO / PPO）？',
      summary: 'DPO 适合拟合静态人类风格偏好，但在线 RL 允许模型在解题过程中自己试错、探索新路径并根据客观验证器反馈进化。',
      answer:
        'DPO 依赖提前准备好的离线偏好对，模型只能向数据集中已有的好答案靠拢，难以在分布外自主发现更优的解题策略。而数学与编程任务拥有确定性的自动裁判（答案验算、单元测试通过率），采用 GRPO 等在线强化学习让模型自主采样成千上万条思维链并持续探索，才能涌现出自我纠错与回溯能力。',
    },
  ],
  comparisonTitle: '后训练对齐算法对照',
  comparisonHeaders: ['维度', 'RLHF (PPO)', 'DPO（直接偏好优化）'],
  comparison: [
    {
      dimension: '是否需独立奖励模型',
      claudeCode: '需要（先训 RM，再在线打分）',
      deepseekHarness: '不需要（隐式融进策略与参考模型比值）',
    },
    {
      dimension: '显存驻留模型数量',
      claudeCode: '4 个（Actor + Ref + RM + Critic）',
      deepseekHarness: '2 个（Actor + 冻结 Ref）',
    },
    {
      dimension: '采样模式',
      claudeCode: '在线 On-policy（边生成边探索，上限高）',
      deepseekHarness: '离线 Off-policy（固定偏好对，训练极稳）',
    },
    {
      dimension: '工程调参难度',
      claudeCode: '高（易遭遇 Reward Hacking 与方差震荡）',
      deepseekHarness: '低（近似标准分类损失，开源最易复现）',
    },
    {
      dimension: '后续演进方向',
      claudeCode: '演化为 GRPO + RLVR（去 Critic + 规则验证）',
      deepseekHarness: '演化为迭代式 Online DPO / SimPO 混合管线',
    },
  ],
};
