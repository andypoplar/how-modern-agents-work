import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L01_ACTS: TheaterAct[] = [
  {
    id: 'l01-rnn-to-transformer',
    tone: 'flow',
    badge: '第 01 章 · 底层机制',
    title: '从 RNN 串行瓶颈到 Transformer 注意力全解剖',
    narration:
      '2017 年 Transformer 用 Self-Attention 取代 RNN 的逐词隐状态传递，解放了 GPU 并行算力；配合 BPE、RoPE、KV Cache 与 Decoder-only 统一结构，奠定了所有现代大模型的底层地基。',
  },
];

export const L01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    'RNN 的核心矛盾是用固定维度隐状态串行压缩任意长序列，导致梯度消失且无法发挥 GPU 并行能力；2017 年 Transformer 改用 Self-Attention 让每个 Token 一步直接关联全部词，经 BPE 分词、Embedding 查表、位置编码（现代多用 RoPE 旋转 Q/K 保留相对距离）、Q/K/V 投影与缩放点积 Softmax 加权聚合 V，再叠加多头与 FFN 堆叠。最终 Decoder-only 凭借统一结构和天然适配自回归生成与 KV Cache 胜出，成为 GPT、Claude、DeepSeek 等现代大模型的一致底座。',
  elevatorPoints: [
    {
      label: '破局点 · 为什么淘汰 RNN',
      tone: 'neutral',
      text: 'RNN 必须串行等前一步算完，且固定容量隐状态会不断覆写遗忘早期信息；Self-Attention 把任意两词路径压缩到 O(1) 并用一次矩阵乘法吃满 GPU 并行。',
    },
    {
      label: '核心计算 · Q/K/V 与 RoPE',
      tone: 'accent',
      text: '同一词向量投影成 Q（找谁）、K（被谁找）、V（给什么），除以 √d 防梯度饱和；RoPE 旋转 Q/K 使点积只剩相对距离，支撑长上下文外推。',
    },
    {
      label: '推理与架构收敛',
      tone: 'signal',
      text: '推理时复用历史词不变的 KV Cache 省去重复算力；Decoder-only 砍掉 Encoder 集中全部参数，赢得规模化竞赛，BERT 转入 RAG Embedding 赛道。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么 Self-Attention 里 Q 和 K 不能共用同一个权重矩阵，且点积后必须除以 √d？',
      summary: '拆开 Wq/Wk 是为了打破“每个词永远最关注自己”的对称死锁；除以 √d 是为了防止高维点积把 Softmax 推入梯度为零的饱和区。',
      columns: [
        {
          label: '为什么 Wq ≠ Wk',
          tone: 'accent',
          points: [
            {
              title: '同矩阵导致自点积往往占优且矩阵被迫对称',
              detail: '若 Wq = Wk，则 Q = K，向量与自己的点积 Q·Q 往往最大，注意力权重会塌缩到对角线上，模型无法有效把 "it" 关联到 "tired" 或 "animal"。',
            },
            {
              title: '解耦“查询意图”与“被检索标签”',
              detail: '独立矩阵让“我在找状态词”（Q）与“我是一个状态词”（K）分离，V 再负责交付真正融合进上下文的语义内容。',
            },
          ],
        },
        {
          label: '为什么除以 √d',
          tone: 'signal',
          points: [
            {
              title: '控制高维点积方差不爆炸',
              detail: '当单头维度 d 达到 64 或 128 时，随机点积的方差按 d 倍放大，注意力原始得分的绝对值会变得极大。',
            },
            {
              title: '防止 Softmax 饱和梯度归零',
              detail: '极大原始得分过 Softmax 后会变成极端 [0.9999, 0.0001]，反向传播梯度接近 0，模型难以收敛；除以 √d 把方差稳在 1 左右。',
            },
          ],
        },
      ],
    },
    {
      question: '2. RoPE 旋转位置编码相比原始 sin/cos 绝对位置加法，核心优势在哪里？',
      summary: '语言规律遵循相对位置（主语在动词前几位），而不是绝对座位号；RoPE 让注意力点积在数学上直接依赖相对距离 m − n。',
      columns: [
        {
          label: '原始绝对位置编码的短板',
          tone: 'warning',
          points: [
            {
              title: '绑定固定槽位编号',
              detail: '将 PE(pos) 加进词向量后，模型容易对训练见过的具体编号形成过拟合经验。',
            },
            {
              title: '超出训练长度精度骤降',
              detail: '训练窗口为 2048 时，推理遇到位置 3500 的编码从未见过，长文本理解迅速退化。',
            },
          ],
        },
        {
          label: 'RoPE 的工程收益',
          tone: 'success',
          points: [
            {
              title: '内积自动消去绝对偏移',
              detail: '只旋转 Q 和 K（V 保持不动），相同相对距离无论在文首还是第 10 万词，点积结果保持一致。',
            },
            {
              title: '兼容长上下文扩展与 KV Cache',
              detail: '配合频基缩放（如 YaRN / NTK-aware），可把 4K/8K 底座平滑扩展至 128K 乃至 1M 上下文。',
            },
          ],
        },
      ],
    },
    {
      question: '3. 推理时的 KV Cache 为什么只能缓存 K 和 V，不能缓存 Q？它和 Agent 成本有什么关系？',
      summary: '自回归生成每步吐出 1 个新词：历史词的 K/V 固定不变可直接复用，新词的 Q 代表当前最新查询必须现算。',
      answer:
        '在 Decoder-only 因果掩码下，第 t 个历史词只看它左侧的词，因此算完后它的 K 和 V 永远不会因后续新词而改变。生成第 100 个 Token 时，缓存前 99 个词的 K/V 可把当前步需重算 Q/K/V 与 FFN 的词数从 100 个降为 1 个，避免把前 99 个词从头再算一遍。但 Q 是当前新词发出的“提问”，每次都不同无法缓存。正因为服务端 KV Cache 严格按前缀逐字节复用，现代 Agent（如 Claude Code 与 DeepSeek Harness）在上下文工程里才必须把系统提示词与工具定义锁死在前缀，绝不轻易修改头部字节。',
    },
    {
      question: '4. 同样基于 Transformer，为什么今天主流大模型全是 Decoder-only，而 BERT 退居二线？',
      summary: 'Decoder-only 把全部参数集中在一个统一结构中，天然契合 Next-Token 自回归预训练、Prompt 统一接口与 KV Cache 推理。',
      answer:
        'Encoder-only（BERT）虽然双向视野适合理解分类，但结构上无法流式逐词生成，如今主要以 Embedding 句向量模型形态服务 RAG 检索；Encoder-Decoder（T5）把参数分散在编解码两半并引入 Cross-Attention，在千亿参数级别扩展效率不如单一模块。Decoder-only 用极简下三角掩码把翻译、问答、写代码全部统一成“续写下一个词”，配合 Scaling Laws 展现出最强的通用涌现能力。',
    },
    {
      question: '5. 把采样温度（Temperature）调成 0，能不能提高 Agent 输出的准确度？',
      summary:
        '不能直接提高准确度。T = 0 只是让模型每一步都固定选概率第 1 名，改变的是“输出稳不稳定”，而不是“模型本身懂不懂”——如果第 1 名本来就是错的，T = 0 只会让它 100% 稳定地输出同一个错误。',
      columns: [
        {
          label: 'T = 0 真正擅长什么（确定性）',
          tone: 'success',
          points: [
            {
              title: '每次都选概率第 1 名，结果稳定可复现',
              detail: 'T = 0 会关闭随机抽签，永远只选得分最高的那一个词。同一段输入多跑几遍结果几乎一致，很适合分类、数据抽取与回归评测。',
            },
            {
              title: '减少工具调用的格式出错',
              detail: '生成 JSON 或工具调用参数时，不乱抽低概率词，能明显减少拼错字段名、漏括号等格式问题，工程上这类环节通常设在 0～0.2。',
            },
          ],
        },
        {
          label: '为什么不等于「更准确」',
          tone: 'warning',
          points: [
            {
              title: '第 1 名错了，就会 100% 稳定犯错',
              detail: 'T = 0 只是在最后挑词时更死板，并不会给模型增加知识，也不消除幻觉；模型原本记错事实时，调成 0 只会让错误答案每次都原样复现。',
            },
            {
              title: '步步选第 1 名，长任务反而容易卡死',
              detail: '写代码或做多步 Agent 规划时，前面某一步选了看似最稳的第 1 名，可能后面越走越偏甚至复读死循环；推理模型（如 DeepSeek-R1）反而推荐 T ≈ 0.6，留一点探索空间。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '序列建模路线核心对照',
  comparisonHeaders: ['维度', 'RNN / LSTM（2017 前）', 'Transformer Decoder-only（主流）'],
  comparison: [
    {
      dimension: '信息传递路径',
      claudeCode: '固定维度隐藏状态逐步覆写，长距离路径 O(N)，易梯度消失',
      deepseekHarness: 'Self-Attention 任意两词一步直接关联，路径恒为 O(1)',
    },
    {
      dimension: 'GPU 训练并行度',
      claudeCode: '第 t 步强依赖第 t−1 步，无法整句并行',
      deepseekHarness: '因果掩码矩阵一次前向并行算完所有位置，吃满 GPU',
    },
    {
      dimension: '位置感知方式',
      claudeCode: '依赖循环步骤隐式顺序',
      deepseekHarness: '显式注入（原始 sin/cos 加法 → 现代 RoPE 相对旋转）',
    },
    {
      dimension: '推理复用机制',
      claudeCode: '仅维护固定大小 hₜ，显存省但表达受限',
      deepseekHarness: '缓存历史 K/V（KV Cache）避免重算，显存随上下文线性增长',
    },
    {
      dimension: '今天的角色定位',
      claudeCode: '被主流通用大模型淘汰（部分思路演进为线性注意力/SSM 混合层）',
      deepseekHarness: 'GPT、Claude、Gemini、DeepSeek、LLaMA、Qwen 统一底座',
    },
  ],
};
