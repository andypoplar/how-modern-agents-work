import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L01_ACTS: TheaterAct[] = [
  {
    id: 'l01-rnn-to-transformer',
    tone: 'flow',
    badge: '第 01 章 · 底层机制',
    title: '从 RNN 到 Transformer：自注意力与前向计算',
    narration:
      'Transformer 以自注意力机制取代 RNN 的串行隐藏状态递推，配合分词嵌入、残差归一化、RoPE 位置编码、KV Cache 与 Decoder-only 架构，奠定了现代大语言模型的底层基础。',
  },
];

export const L01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    'RNN 依赖固定维度的隐藏状态按时间步串行递推，长距离依赖容易受梯度消失限制且无法并行训练；2017 年 Transformer 改用自注意力机制，将任意可见 Token 之间的信息路径压缩为 O(1)，并通过矩阵运算充分利用 GPU 并行算力。一次 Decoder-only 前向计算依次经过 BPE 分词与 Embedding 查表、多层堆叠的 Pre-LN Transformer Block（含 RoPE 旋转、因果多头自注意力、输出投影 W_O、残差连接、RMSNorm 与 FFN）、LM Head 输出 Logits 以及采样解码。凭借统一结构、并行预训练与天然适配 KV Cache，Decoder-only 成为 GPT、Claude、DeepSeek 等现代大模型的主流底座。',
  elevatorPoints: [
    {
      label: '范式切换 · 为何取代 RNN',
      tone: 'neutral',
      text: 'RNN 每步依赖上一时刻的隐藏状态，无法整句并行且长距离梯度易衰减；自注意力把任意可见位置的路径长度压到 O(1)，支持整句矩阵并行计算。',
    },
    {
      label: '单层结构 · 注意力、残差与 FFN',
      tone: 'accent',
      text: '独立投影 Wq/Wk/Wv 支持非对称依赖，除以 √d_k 稳定点积方差，因果掩码屏蔽未来 Token；多头输出经 W_O、残差连接、RMSNorm 与 FFN 逐层堆叠。',
    },
    {
      label: '位置与推理 · RoPE 与 KV Cache',
      tone: 'signal',
      text: 'RoPE 旋转 Q/K 使点积编码相对距离，配合 YaRN 等频率缩放可扩展长上下文；推理期通过 KV Cache 复用历史 K/V，Decoder-only 成为通用大模型统一底座。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么自注意力中 Wq 与 Wk 要分开训练，且点积后必须除以 √d_k？',
      summary:
        '拆开 Wq 与 Wk 是为了建模自然语言的非对称依赖关系；除以 √d_k 是为了控制高维点积方差，防止 Softmax 饱和导致梯度消失。',
      columns: [
        {
          label: '为什么 Wq ≠ Wk',
          tone: 'accent',
          points: [
            {
              title: '自然语言依赖天然非对称',
              detail:
                '例如「tired」强依赖主语「it」，并不等于「it」以同等权重依赖「tired」。若共用同一矩阵（Q = K），分数矩阵 Q·Qᵀ 被迫对称，无法表达方向性语义关系。',
            },
            {
              title: '分离查询空间与索引空间',
              detail:
                '独立矩阵将“当前位置需要寻找的特征”（Q）与“作为上下文被匹配的特征”（K）映射到各自子空间，V 则独立负责提供被聚合的特征表示。',
            },
          ],
        },
        {
          label: '为什么除以 √d_k',
          tone: 'signal',
          points: [
            {
              title: '控制高维点积方差不随维度膨胀',
              detail:
                '当单头向量分量独立且近似零均值单位方差时，d_k 维点积的方差为 d_k。d_k 达到 64 或 128 时，原始点积绝对值会显著增大。',
            },
            {
              title: '避免 Softmax 饱和与梯度消失',
              detail:
                '过大的得分差经 Softmax 后会趋近于极端 one-hot 分布，反向传播梯度趋近于 0；除以 √d_k 可将点积方差拉回 1 附近，保证训练稳定。',
            },
          ],
        },
      ],
    },
    {
      question: '2. RoPE 相比绝对位置编码的优势是什么？原生 RoPE 能否免训练直接外推？',
      summary:
        'RoPE 通过旋转 Q/K 让注意力点积自然编码相对距离 (m − n)；但原生 RoPE 超出训练窗口同样会性能下降，需配合频率缩放（PI / NTK / YaRN）与微调才能稳定扩展。',
      columns: [
        {
          label: '相比绝对位置编码的核心收益',
          tone: 'success',
          points: [
            {
              title: '输入表示不再绑定绝对索引',
              detail:
                '不在输入端叠加绝对位置向量，而在每层点积前旋转 Q 和 K（保持 V 不变），内积中绝对位置偏移相减抵消，只保留语义夹角与相对位置差 (m − n)。',
            },
            {
              title: '天然兼容线性注意力分析与 KV Cache',
              detail:
                '每个 Token 缓存经过对应位置旋转后的 K 向量即可直接复用，无需随序列增长反复重算历史位置的相对偏置矩阵。',
            },
          ],
        },
        {
          label: '常见误区：长度外推的真实边界',
          tone: 'warning',
          points: [
            {
              title: '原生 RoPE 在相对距离超出训练窗口时仍会失效',
              detail:
                '训练长度 2048 的原生 RoPE 模型直接推理到 3500+ Token 时，虽然局部相邻词的相对距离不变，但后半段 Token 回看句首时相对距离 (m − n) 超出了 2048，低频维度会遇到训练期从未见过的相对旋转角，困惑度会迅速恶化。',
            },
            {
              title: '工程扩展依赖频率缩放与继续训练',
              detail:
                '实际将 4K/8K 底座扩展至 128K～1M，需要结合位置插值（PI）、NTK-aware 或 YaRN 调整旋转基频，并配合长文本阶段微调。',
            },
          ],
        },
      ],
    },
    {
      question: '3. 推理时的 KV Cache 为什么只缓存 K 和 V，不缓存 Q？它与 Agent 成本有何关系？',
      summary:
        '因果掩码下，历史 Token 的 K/V 一经计算便固定不变可直接复用；Q 代表当前新生成 Token 的查询向量，每步都会变化无法复用。',
      answer:
        '在 Decoder-only 因果注意力中，第 t 个 Token 只依赖 0～t 的历史，因此算出的 Kₜ 与 Vₜ 不会因后续新 Token 生成而改变。Decode 生成第 100 个 Token 时，读取缓存中前 99 个 Token 的 K/V，只需计算当前这 1 个新 Token 的 Q/K/V 与 FFN，避免把前 99 个 Token 从头重算。在多轮对话与 Agent 场景中，推理服务端还会跨请求复用逐字节一致的输入前缀 KV Cache（Prompt Cache）；若随意改动系统提示词或工具定义开头，改动点之后的缓存将全部失效并重新执行 Prefill，这也是第 07 章上下文工程强调前缀稳定的根本原因。',
    },
    {
      question: '4. 同样基于 Transformer，为什么通用大模型最终收敛到 Decoder-only？',
      summary:
        'Decoder-only 用单一结构集中全部参数，因果掩码兼顾并行预训练与自回归生成，且天然适配 KV Cache 与统一提示词范式。',
      answer:
        'Encoder-only（BERT / RoBERTa）采用双向注意力与填空式预训练，擅长提取语义表示，但无法直接自回归生成，如今主要作为 Embedding 与重排模型服务检索和分类；Encoder-Decoder（T5 / BART）需要分别维护编码器、解码器与交叉注意力三组模块，在超大规模预训练下参数相对分散。Decoder-only 通过上三角因果掩码让整句所有位置并行完成“预测下一个 Token”的训练，推理时直接逐 Token 生成并复用 KV Cache，在规模化竞争中展现出最强的通用能力。',
    },
    {
      question: '5. 把 Temperature 设为 0 能提高准确率吗？为什么工程上还要配 Top-p / Top-k？',
      summary:
        'Temperature = 0 只提高确定性与可复现性，不会消除事实错误；而在较高温度下必须配合 Top-p 或 Top-k 截断词表长尾，否则低概率 Token 累计占比会急剧膨胀。',
      columns: [
        {
          label: 'Temperature = 0 的作用与局限',
          tone: 'success',
          points: [
            {
              title: '关闭随机采样，提高输出稳定性',
              detail:
                'T = 0 等价于贪心解码（argmax），每步固定选择得分最高的 Token，适合抽取、分类、回归测试与对 JSON 格式要求严格的场景（工程常设 0～0.2）。',
            },
            {
              title: '更确定不等于更准确',
              detail:
                'T = 0 不改变模型内部知识与排序；如果模型对某条事实本身记错、给错误 Token 打了最高分，T = 0 只会让错误稳定复现，长文本生成也更容易陷入重复循环。',
            },
          ],
        },
        {
          label: '为什么需要 Top-p / Top-k 配合',
          tone: 'warning',
          points: [
            {
              title: '防止高温导致词表长尾概率膨胀',
              detail:
                '词表包含数万个低分候选 Token。当 T > 1 时，Logits 差距被压平，数万个极低分 Token 的指数和会迅速累积并挤占头部概率，容易采样出无关词或乱码。',
            },
            {
              title: '只在高置信候选集合内做多样性采样',
              detail:
                'Top-p（核采样）仅保留累计概率达到阈值 p（如 0.9）的头部候选并重新归一化，Top-k 则直接截断前 k 个候选，在保留探索空间的同时排除明显不合理的长尾词。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '序列建模核心路线对照',
  comparisonHeaders: ['维度', 'RNN / LSTM（2017 前）', 'Transformer Decoder-only（主流）'],
  comparison: [
    {
      dimension: '信息传递路径',
      claudeCode: '固定维度隐藏状态逐步递推，长距离路径 O(N)，易受梯度消失影响',
      deepseekHarness: '自注意力直接关联所有可见历史，路径长度恒为 O(1)',
    },
    {
      dimension: '训练并行度',
      claudeCode: '第 t 步强依赖第 t−1 步，无法对序列时间维度并行',
      deepseekHarness: '因果掩码矩阵一次前向并行计算整条序列，充分适配 GPU 矩阵运算',
    },
    {
      dimension: '位置建模方式',
      claudeCode: '依赖循环步骤隐式传递顺序',
      deepseekHarness: '显式编码（经典正弦/余弦绝对位置 → 现代 RoPE 相对旋转）',
    },
    {
      dimension: '推理显存开销',
      claudeCode: '仅维护固定大小隐藏状态 hₜ，显存恒定但表达容量受限',
      deepseekHarness: '缓存历史 K/V（KV Cache）避免重算，显存随上下文长度线性增长',
    },
    {
      dimension: '当前定位',
      claudeCode: '淡出通用大模型主干（部分思想演进为线性注意力与 SSM 混合架构）',
      deepseekHarness: 'GPT、Claude、Gemini、DeepSeek、LLaMA、Qwen 统一底层架构',
    },
  ],
};
