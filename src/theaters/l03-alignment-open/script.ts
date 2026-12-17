import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L03_ACTS: TheaterAct[] = [
  {
    id: 'l03-alignment-and-long-context',
    tone: 'compare',
    badge: '第 03 章 · 对齐与长上下文',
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
      question: '2. PPO 里为什么一定要留一个锁死的参考模型来算 KL 散度？',
      summary: '没有这根安全绳，正在训练的模型会很快钻裁判的空子（刷分作弊），输出讨好打分器但人类看不懂的套话或乱码。',
      answer:
        '奖励模型本身也是神经网络，不可能把所有古怪输入都判断对。如果强化学习只追求把裁判分数刷到最高，模型很快就会发现捷径——堆砌“非常感谢您精彩的提问、总而言之”这类空洞套话，甚至输出奇怪的重复词来骗取高分，把预训练原本学会的语言能力全毁掉。加上 KL 散度惩罚后，只要正在训练的模型说话习惯偏离锁死的原始 SFT 模型太远，就会被扣分拉回来，确保它既拿高分又好好说人话。',
    },
    {
      question: '3. FlashAttention 是“丢精度换速度”的近似算法吗？它到底省在哪里？',
      summary: '不是近似，数学结果与标准注意力完全一致；它省的不是计算量，而是 GPU 大显存（HBM）与片上高速缓存（SRAM）之间的巨量数据搬运。',
      answer:
        '现代 GPU 的乘法计算速度极快，真正拖后腿的是主显存 HBM 的读写速度（比片上 SRAM 慢近 10 倍）。标准实现每次都要把庞大的 N×N 注意力中间矩阵写回 HBM 再读回来，长文本时既慢又会直接把显存撑爆。FlashAttention 把 Q、K、V 切成小块搬进极速 SRAM，在片内用增量公式一次性算完点积、Softmax 和乘以 V，全程不把 N×N 矩阵写回 HBM，把显存占用从 O(N²) 压到 O(N)，同时零精度损失地提速 2～4 倍。',
    },
    {
      question: '4. DPO 既然比 PPO 省一半显存又稳定，为什么 2025 年推理模型又回到了在线强化学习（GRPO）？',
      summary: 'DPO 适合照着静态题库学说话风格，但在线强化学习允许模型现场试错、自己探索新解法，并根据客观程序验证结果不断进化。',
      answer:
        'DPO 属于离线学习，只能照着提前准备好的“好答案 / 差答案”静态数据微调，模型很难自己发现题库之外的更优解题思路。而在数学与编程任务中，答案对错可以用程序客观判定（数学验算、跑单元测试），不需要容易被钻空子的主观奖励模型；此时采用 GRPO 这种省显存的在线强化学习，让模型自己反复试错探索，才能真正练出反思与纠错能力。',
    },
    {
      question: '5. 串起前三章：大模型的「幻觉」究竟是怎么产生的？为什么调低温度或做 RLHF 都无法根除？',
      summary: '结合 STOC 2024、OpenAI 2025 等研究结论：幻觉不是偶发 Bug，而是三个环节共同作用的结果——逐词概率生成（第 01 章）、预训练的概率拟合本质（第 02 章），以及后训练与评测榜对“自信猜答案”的激励（第 03 章）。',
      columns: [
        {
          label: '推理与预训练根因（对应第 01、02 章）',
          tone: 'warning',
          points: [
            {
              title: '推理阶段（第 01 章）：逐词概率生成无真假开关，且会“误差滚雪球”',
              detail: '模型每步都必须给全词表算概率并挑词输出（T=0 也只是更稳定地吐出最高概率词，记错了就会稳定编造）；且推理时每一步都依赖自己刚吐出的词，前面一旦吐错一个前提，后面会为了逻辑自洽顺着错话越圆越离谱。',
            },
            {
              title: '预训练阶段（第 02 章）：概率拟合非查表，冷门孤立事实在统计上必然出错',
              detail: '权重不是精确数据库。STOC 2024 论文从数学上证明：哪怕语料 100% 干净，只要没有规律可推的任意事实（如某人生日、冷门文献编号）在训练集里只出现过一次，概率校准好的模型就必然会产生对应比例的幻觉。',
            },
          ],
        },
        {
          label: '后训练激励与真正解法（对应第 03 章及后续）',
          tone: 'accent',
          points: [
            {
              title: '后训练与评测榜共同奖励“不懂也要蒙”（OpenAI 2025）',
              detail: '无论 RLHF 人类打分还是主流排行榜，大多按“答对 +1、承认不知道 0 分、答错不倒扣分”的刷题逻辑计分——数学上留白稳拿 0 分，大胆猜至少有蒙对机会，系统性把模型推向自信编造。',
            },
            {
              title: '真正的工程与评测解法',
              detail: '一是改革评测与后训练激励（给诚实拒答加分、对自信胡说重罚）；二是在应用层接入外部真实资料检索（第 10 章 RAG / 搜索）与代码/工具客观校验（第 04 章及第二卷 Agent 架构）。',
            },
          ],
        },
      ],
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
      claudeCode: '在线 Online（边生成边探索，上限高）',
      deepseekHarness: '离线 Offline（固定偏好对，训练极稳）',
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
