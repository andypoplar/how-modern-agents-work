import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  ArchitectureSplitSvg,
  KvCachePrefillDecodeSvg,
  L01_SENTENCES,
  PositionRopeSvg,
  RnnVsTransformerSvg,
  TransformerAttnAndStackSvg,
  TransformerInputPipelineSvg,
  TransformerOutputSamplingSvg,
  TransformerPosQkvSvg,
  type ArchRouteId,
  type KvCacheStep,
  type L01AspectId,
  type L01AttnMode,
  type L01EndingMode,
} from './L01TransformerSvgs';

interface PanelContent {
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
  detailsTitle?: string;
  details?: SourceDetailItem[];
  formula?: string;
}

interface AspectSpec extends PanelContent {
  id: L01AspectId;
  code: string;
  shortLabel: string;
}

interface PipelineStage {
  id: string;
  badge: string;
  heading: string;
  lead: string;
  points: { tag: string; heading: string; body: string }[];
  detailsTitle?: string;
  details?: SourceDetailItem[];
  formula?: string;
}

const CHAPTER_ROADMAP = [
  { id: 'sec-rnn-vs-transformer', num: '1.1', label: '为什么抛弃 RNN', note: '串行卡住 → 自注意力直连' },
  { id: 'sec-transformer-8steps', num: '1.2', label: '前向计算 4 阶段', note: '从文本到下一个 Token' },
  { id: 'sec-kv-cache-prefill', num: '1.3', label: 'KV Cache 与定价', note: '免重算与为何输出更贵' },
  { id: 'sec-rope-position', num: '1.4', label: '位置编码与 RoPE', note: '长文如何记住相对顺序' },
  { id: 'sec-arch-families', num: '1.5', label: 'Decoder-only 胜出', note: 'BERT / T5 / GPT 三路分叉' },
] as const;

const TRANSFORMER_PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'stage-input',
    badge: '阶段 1/4',
    heading: '先把文字变成向量：Byte-level BPE 分词与 Embedding',
    lead: '第一道门槛很直接：神经网络只能做数字运算，不认识字母和汉字。我们先把 "it was tired" 切分成标准单元（Token），再查表换成向量：',
    points: [
      {
        tag: '为什么用子词 BPE，而不是按字或按整词切？',
        heading: '在“词表别太大”和“句子别太长”之间找平衡，再用 256 个字节兜底',
        body: '按单个字母切，一句短话会拆成几十段，后面自注意力的 O(N²) 计算会暴涨；按整词切，词表动辄上百万，遇到没见过的新词还会直接报错。Byte-level BPE 按语料频率合并常见片段：高频词保留整词，低频词或新词拆成常见子词，遇到极生僻字（如「龘」）也能直接回退成 UTF-8 字节序列，永不报错。',
      },
      {
        tag: 'Token ID 只是编号，Embedding 才是语义向量',
        heading: '按 ID 查表取出高维向量，把文字放进可计算的几何空间',
        body: '分词得到的 ID（例如 GPT-2 词表中的 270、373、10032，不同模型词表编号不同）只是行号，本身没有“谁和谁意思更近”的含义。模型按行号去查预训练学出的 Embedding 参数表，把每个 Token 映射成一条高维向量（可理解为词的“语义坐标”：意思相近的词方向更接近；图中简化为 4 维，真实大模型常为 4096 维以上）。此时 3 条向量彼此独立，还不知道上下文。',
      },
    ],
    detailsTitle: '展开补充：API 为什么按 Token 计费？空格为什么要带在前面？',
    details: [
      {
        heading: '计费与窗口上限都按 Token 数计算',
        detail:
          '模型真正送进神经网络的是切分后的 Token ID 列表，因此 API 账单和上下文窗口（如 128K）都精确统计 Token 个数，而不是中文字数或英文单词数。',
      },
      {
        heading: '保留前导空格 ␣ 保证可逆还原',
        detail:
          '将空格合并在下一个子词开头（如 "␣was"、"␣tired"），解码时只要把各个 Token 的字节直接拼接，就能无损还原原文里的所有空格与换行。',
      },
    ],
  },
  {
    id: 'stage-pos-qkv',
    badge: '阶段 2/4',
    heading: '补上词序，再为每个 Token 生成 Q / K / V',
    lead: '有了 3 条词向量，马上会遇到两个新问题：第一，自注意力分不清「猫追狗」和「狗追猫」的顺序；第二，每个 Token 该怎么向别的 Token 提问并提取信息？',
    points: [
      {
        tag: '先解决词序：显式注入位置信息',
        heading: '经典做法在输入端加上正弦/余弦位置编码，现代大模型改用 RoPE',
        body: '自注意力把句子当成一组向量两两计算，本身不自带先后顺序。为方便看清数据流，下图左侧先用 2017 年原始 Transformer 的做法示意——在输入端将多频率正弦/余弦位置向量直接加到词嵌入上（Emb + PE）；而现代主流大模型（LLaMA、DeepSeek、Qwen）改在算出 Q、K 之后施加旋转位置编码（RoPE），具体演进原因将在 1.4 节专门拆解。',
      },
      {
        tag: '再解决交互：用三组独立矩阵投影出 Query、Key、Value',
        heading: '类比查资料：Q 是检索词，K 是索引标签，V 是要提取的内容',
        body: '为了让同一条向量在交互中各司其职，模型用三组独立的权重矩阵把它投影出三个角色：Query（Q，当前位置想找什么上下文）、Key（K，自己能被哪些特征匹配）、Value（V，被选中后实际用来融合的特征）。',
      },
    ],
    detailsTitle: '展开公式与推导：为什么 Wq 与 Wk 必须分开训练？',
    details: [
      {
        heading: '自然语言的依赖天然是非对称的',
        detail:
          '在 "it was tired" 里，"tired" 需要重点关联主语 "it"，但不代表 "it" 以同样强度依赖 "tired"。如果 Wq 与 Wk 共用同一矩阵，得分矩阵 Q·Qᵀ 会被迫对称，无法表达方向性依赖。',
      },
      {
        heading: '线性投影维度与多头拆分',
        detail:
          '实际模型中，每个 Token 的 d 维隐藏向量经 Wq/Wk/Wv 投影后，会拆分为 H 个注意力头，每个头拥有单头维度 d_k = d / H（常见 d_k = 64 或 128）。',
      },
    ],
    formula: 'Q = X·Wq,   K = X·Wk,   V = X·Wv   (Wq ≠ Wk ≠ Wv)',
  },
  {
    id: 'stage-attn-stack',
    badge: '阶段 3/4',
    heading: '算关联、防偷看，再叠几十层不训崩：Transformer Block',
    lead: '有了 Q、K、V，就能算出每个 Token 该分配多少注意力给历史 Token，并加权融合它们的 V。但只靠一层注意力远远不够——还要靠掩码、残差连接、归一化与 FFN 组合成可深层堆叠的单层模块：',
    points: [
      {
        tag: '算权重 + 因果掩码（Causal Mask）',
        heading: '点积算相关度、除以 √d_k 防饱和，再把未来位置置为 −∞',
        body: '用当前词的 Q 与每个词的 K 做点积得到相关分数，除以 √d_k 防止高维点积过大，再把右侧所有未来位置的得分强行改成 −∞（过 Softmax 后权重严格为 0），最后按剩余可见词的权重把 V 加权相加。这就是为什么第 0 行只看过 "it"，只有末行看过完整前文。',
      },
      {
        tag: '多头并行 + 残差连接与归一化（Pre-LN / RMSNorm）',
        heading: '多组注意力同时抓不同线索，靠残差连接让几十上百层网络能稳定训练',
        body: '单个注意力头一次只擅长一种关系，真实模型每层会并行跑几十个头，拼接后经输出矩阵 W_O 融合。接着把子层输出直接加回原始输入（残差连接 x + Sublayer(x)），并在子层前做层归一化（LayerNorm / RMSNorm）稳住数值尺度——就像“保留原稿、每层只学增量修正”，没有这两步，几十上百层深网根本训不起来。',
      },
      {
        tag: '前馈神经网络（FFN）',
        heading: '自注意力负责“Token 之间交换信息”，FFN 负责“每个 Token 独立深加工”',
        body: '交换完上下文后，每个 Token 的向量会单独进入前馈神经网络（FFN）做非线性变换，再叠加一次残差连接，输出形状仍保持 3 Token × 4 维，方便一路堆叠 32～96 层。FFN 通常占据 Transformer 层的主体参数量，也是第 04 章 Sparse MoE 拆分成多个专家的对象。',
      },
    ],
    detailsTitle: '展开公式与细节：为什么除以 √d_k？现代 FFN 为什么用 SwiGLU？',
    details: [
      {
        heading: '缩放因子 1 / √d_k 的统计学来源',
        detail:
          '假设 Q、K 各分量独立且均值为 0、方差为 1，则 d_k 维点积的方差为 d_k。当 d_k = 64 或 128 时，原始点积绝对值过大，Softmax 会饱和在 0 或 1 附近导致反向传播梯度趋近 0；除以 √d_k 可将点积方差稳回 1 左右。',
      },
      {
        heading: '经典两层 FFN vs 现代 SwiGLU 三矩阵',
        detail:
          '原始 Transformer 的 FFN 先将隐藏维度升维 4 倍、经激活函数再降回原维度（2 组矩阵）；现代主流大模型（LLaMA / DeepSeek / Qwen）普遍改用 SwiGLU（含 Gate 门控、Up 升维、Down 降维 3 组矩阵），为保持总参数量与计算量相当，中间层宽度通常相应缩放到约 8/3 倍隐藏维度（≈ 2.67d）。',
      },
    ],
    formula: 'Attention(Q, K, V) = softmax(Q·Kᵀ / √d_k + CausalMask) · V\nh′ = x + MultiHeadAttn(RMSNorm(x)),   out = h′ + FFN(RMSNorm(h′))',
  },
  {
    id: 'stage-output',
    badge: '阶段 4/4',
    heading: '把向量变回文字：LM Head、Temperature 与 Top-p 采样',
    lead: '穿过全部 N 层后，模型手里依然是一张 3 Token × 4 维的矩阵。最后一步把它翻译回全词表的候选概率，挑出下一个 Token 并拼回句尾循环：',
    points: [
      {
        tag: '为什么只取最后一行？',
        heading: '因果掩码下只有末位 Token 汇集了全部前文，经 LM Head 映射为全词表 Logits',
        body: '回顾上一阶段的因果掩码矩阵：第 0 行只看过 "it"，第 1 行只看过 "it was"，只有最后一行 h_N(␣tired) 吸收了整句前文。取出这一条向量，乘以输出投影层 LM Head，就能一次性算出词表全部 50,000 个候选 Token 的未归一化得分（Logits）。',
      },
      {
        tag: '怎么从 50,000 个候选里选一个？',
        heading: 'Temperature 控制随机度，合理温度再配 Top-p / Top-k 截断长尾',
        body: '选词前先用采样温度 T 缩放得分（Logit ÷ T），再经 Softmax 转为概率：T = 0 是贪心解码，永远选第 1 名，稳定但不会修正模型记错的事实；T 过高（比如图中的 T = 2.0）会把分差压平，让数万个极低分长尾项累计占到 95%，极易输出乱码或无关内容。因此工程上通常把 Temperature 控制在合理区间（如 0.6～1.0），并配合 Top-p（核采样，只保留累计概率前 p 的头部候选）或 Top-k 截断低概率长尾。选出 "␣so" 后，拼回句尾变成 "it was tired so"，再进入下一轮。',
      },
    ],
    detailsTitle: '展开补充：末层归一化与模型全部可学习参数分布（衔接第 02 章）',
    details: [
      {
        heading: '末层归一化与五类可学习权重',
        detail:
          '在现代 Pre-LN 架构（如 LLaMA、DeepSeek、Qwen）中，走出第 N 层 Transformer Block 后会先经过一层最终归一化（Final RMSNorm / LayerNorm），再乘以 LM Head。纵观全流程，模型全部可学习参数分布在五类模块中：① 词嵌入矩阵（Embedding）；② 各层及末层归一化缩放参数（LayerNorm / RMSNorm）；③ 各层注意力投影矩阵（Wq、Wk、Wv、W_O）；④ 各层前馈网络矩阵（FFN，通常占总参数量主体）；⑤ 输出投影层（LM Head，部分模型与 Embedding 共享权重）。这些参数如何通过海量语料训练得出，正是第 02 章的主题。',
      },
      {
        heading: '为什么 T = 0 不能消除幻觉？',
        detail:
          'T = 0 只改变最后一步“挑词的随机性”，并不增加模型知识。如果模型对某条事实本身记错、给错误 Token 打了最高分，T = 0 只会让同一个错误每次都 100% 稳定复现。',
      },
    ],
    formula: 'P(token_i) = exp(Logit_i / T) / Σ_j exp(Logit_j / T)   (再按 Top-p / Top-k 截断重归一化)',
  },
];

const PIPELINE_OVERVIEW_STEPS = [
  { id: 'stage-input', num: '01', label: '文字变向量（BPE → Embedding）' },
  { id: 'stage-pos-qkv', num: '02', label: '词序与 Q / K / V 投影' },
  { id: 'stage-attn-stack', num: '03', label: '因果注意力、残差与 FFN' },
  { id: 'stage-output', num: '04', label: 'LM Head 与采样选词' },
] as const;

const ASPECTS: AspectSpec[] = [
  {
    id: 'rnn-vs-transformer',
    code: '01',
    shortLabel: '为什么会有 Transformer',
    title: '从 RNN 逐词递推撞墙，到自注意力一步直连',
    lead: '想让电脑读懂一句话，最自然的想法是像人一样从左到右逐词读，把读过的内容不断汇总成一条「当前记忆」——这就是 2017 年前主流的 RNN。但句子一变长，这套直觉做法立刻撞上了几堵硬墙：',
    concepts: [
      {
        term: 'RNN（循环神经网络）',
        desc: '按顺序从左到右逐词读入，全程只维护一条固定维度的隐藏状态（Hidden State）向量 hₜ；每来一个新词，就把旧记忆 hₜ₋₁ 和新词合并覆盖成新的 hₜ。',
      },
      {
        term: 'Self-Attention（自注意力机制）',
        desc: '2017 年 Transformer 提出的核心替代方案：不把全句挤进一条向量，而是为每个位置保留独立表示，直接计算可见位置之间的相关性权重并加权聚合。',
      },
    ],
    insights: [
      {
        tag: '卡点 ① · 信息瓶颈',
        heading: '无论句子多长，RNN 只靠一条固定维度的向量记前文',
        body: '把一条 512 维的向量想象成固定大小的记事本：每读一个新词，就必须把旧笔记和新内容挤回同一页。句子一旦变长，句首「动物」的信息经过多步反复覆盖后所剩无几（图中以每步保留 0.7 示意衰减趋势）。',
      },
      {
        tag: '卡点 ② · 梯度消失与无法并行',
        heading: '必须等前一步算完才能算下一步，既用不上 GPU 并行，训练纠错也传不远',
        body: '因为 hₜ 必须等 hₜ₋₁ 算完，整句话只能排队串行算，浪费了 GPU 最擅长的并行矩阵算力。训练时从句尾反向追责纠错（BPTT），信号每退一步都要连乘权重矩阵与激活函数导数，句子一长就衰减到几乎为 0（梯度消失），模型很难学会长距离关联。',
      },
      {
        tag: '破局与代价 · 自注意力',
        heading: '任意两词 1 步直连（路径 O(1)）且整句并行，代价是 O(N²) 计算与显存',
        body: 'Transformer 干脆保留所有位置的向量，让每个词一步直接和前文所有可见词算关联——不仅彻底打破串行排队，还能直接跨距离连回「动物」或「马路」。但两两互算带来的新问题也很直接：文本长度 N 翻倍，计算量与显存按 O(N²) 增长，这也正是第 03 章 FlashAttention 与第 07 章上下文工程要解决的难题。',
      },
    ],
    detailsTitle: '展开进阶机制：为什么 LSTM 没能彻底解决？因果视角与双向视角有何区别？',
    details: [
      {
        heading: 'LSTM / GRU 缓解了遗忘，但没打破串行依赖',
        detail:
          'LSTM 引入了遗忘门、输入门、输出门和细胞状态，显著缓解了中短距离梯度消失；但它本质上仍维护固定容量状态，且时间步依然严格串行，无法像 Transformer 一样在大规模语料上高效并行训练。',
      },
      {
        heading: '为什么图里区分「因果掩码 (Decoder)」和「双向 (Encoder)」？',
        detail:
          '在现代生成式大模型（Decoder-only）中，模型不能偷看右侧未来词，因此处理到「它」时看不到后面的「累了/宽了」，而是在读到句尾「累了/宽了」时一步回溯关联前文的「动物/马路」；在 BERT 这类双向 Encoder 中，「它」才能同时看到左右两侧。',
      },
    ],
  },
  {
    id: 'kv-cache-prefill',
    code: '03',
    shortLabel: 'KV Cache 与 Prefill / Decode',
    title: '连续生成为什么不用每步重算全文，输出又为何比输入贵？',
    lead: '1.2 节末尾，模型选出 "␣so" 后会把它拼回句尾，再跑一遍前向猜下一个词。看到这里你一定会问：如果写一段 500 字的回答，岂不是每多生成一个 Token，都要把前面整篇文章从头重算一遍？为了解决这个性能悬崖，现代推理引擎引入了 KV Cache，并把一次回答拆成两个截然不同的阶段：',
    concepts: [
      {
        term: 'KV Cache（键值缓存）',
        desc: '把已经算好的历史 Token 的 Key 和 Value 向量缓存在显存中；生成下一个新 Token 时直接查表复用，只计算这 1 个新 Token 自己的 Q、K、V 与 FFN。',
      },
      {
        term: 'Prefill（预填充）与 Decode（解码）',
        desc: 'Prefill 一次性并行算完所有输入 Token 并建好初始缓存；Decode 只能逐个生成输出 Token，每步查缓存、算新词并追加一条 K/V。',
      },
    ],
    insights: [
      {
        tag: '为什么能缓存 K 和 V，却不能缓存 Q？',
        heading: '因果掩码让历史 K/V 永远不变；Q 是当前新词的查询，每步都不同',
        body: '因为每个历史 Token 只看自己左侧的内容，所以 "it"、"␣was"、"␣tired" 一旦算完，它们的 K 和 V 绝不会因为后面新生成了 "␣so" 而改变，可以放心存进显存反复复用；而 Q 代表最新这一个 Token 发出的查询，每生成新词都会变，必须现算。',
      },
      {
        tag: '为什么 API 输出单价通常是输入的 3～5 倍？',
        heading: 'Prefill 每层读一次权重算一批输入，Decode 每生成 1 个输出都要重读一遍权重',
        body: '处理 1000 个输入 Token 时（Prefill），每层把权重从显存读入计算核心一次就能并行算完一整批，GPU 算力利用率很高；但生成输出时（Decode），必须知道第 1 个 Token 才能猜第 2 个，每生成 1 个新 Token，每层都要重新把整套权重和历史缓存从显存搬一遍。摊到单个 Token 上，输出占用的硬件时间远高于输入。',
      },
      {
        tag: '埋下第 07 章的伏笔 · 为什么 Agent 不能乱改系统提示词开头？',
        heading: '多轮对话可跨轮复用前缀缓存；只要开头改 1 个字，后面缓存全作废',
        body: '只要前后两轮请求的开头（工具定义、系统提示词、历史对话）逐字节一模一样，服务端就能跨轮直接复用已算好的 KV Cache（Prompt Cache），省下大量费用与等待时间。反过来，如果在系统提示词开头塞入每分钟都在变的当前时间，改动点之后的整段缓存都会失效重算——这就是第 07 章上下文工程极度强调前缀稳定的底层原因。',
      },
    ],
    detailsTitle: '展开工程细节：Compute-bound vs Memory-Bandwidth-bound 与 KV 显存增长',
    details: [
      {
        heading: '硬件视角：计算受限 vs 显存带宽受限',
        detail:
          'Prefill 阶段是一次大矩阵乘矩阵（GEMM），算术强度高，瓶颈在 GPU 算力（Compute-bound）；Decode 阶段退化为向量乘矩阵（GEMV），算术强度极低，GPU 计算单元大部分时间在等显存搬运权重与 KV Cache（Memory-Bandwidth-bound）。',
      },
      {
        heading: '计算量变化：从 O(N³) 降至 O(N²)',
        detail:
          '生成长度为 N 的回答时，若关闭 KV Cache，第 t 步要对全部 t 个 Token 重跑 O(t²) 注意力，累计总计算量为 O(N³)；开启 KV Cache 后，第 t 步只需拿新 Token 的 Q 扫描 t 个历史 K/V（单步 O(t)），累计总计算量降至 O(N²)。',
      },
      {
        heading: 'KV Cache 也会引出新瓶颈（衔接第 04 章）',
        detail:
          '缓存省掉了重复算力，但显存占用会随上下文长度和并发人数线性膨胀。为了压缩 KV Cache 显存，现代大模型进一步发展出了 GQA（分组查询注意力）与 DeepSeek 的 MLA（多头潜在注意力），将在第 04 章展开。',
      },
    ],
  },
  {
    id: 'position-rope',
    code: '04',
    shortLabel: '绝对位置编码与 RoPE',
    title: '为什么长文本改用相对旋转编码，它的长度外推边界在哪？',
    lead: '1.2 节阶段 2 留了一个问题：原始 Transformer 在输入端直接把绝对位置向量加到词向量上，为什么现代大模型几乎全改成了 RoPE（旋转位置编码）？根源在于语言规律遵循的是「相对距离」，而不是「全文第几个字」：',
    concepts: [
      {
        term: '绝对位置编码（Absolute PE）',
        desc: '按 Token 从开头数起的绝对编号（pos 0, 1, 2…）查表或算公式，直接加进输入词向量（Emb + PE），让向量数值和绝对座位号绑定。',
      },
      {
        term: '旋转位置编码（RoPE）',
        desc: '不改输入词向量，而是在每层算点积前，把 Q 和 K 按位置编号做二维旋转，使注意力点积自然编码两者的相对距离 (m − n)。',
      },
    ],
    insights: [
      {
        tag: '旧方案的痛点 · 绝对位置绑定',
        heading: '同样是「猫追狗」，放到第 100 位输入数字就全变了；超长更会直接越界',
        body: '把「猫追狗」从开头移到 pos 100，语义关系完全一样（「追」紧跟在「猫」后 1 位），但左侧加上绝对位置向量后，输入数值已经面目全非。如果模型训练上限是 2048，遇到 pos 3500 时，固定大小的可学习位置表会直接越界，正弦/余弦公式版也会因遇到未见过的数值组合而精度下滑。',
      },
      {
        tag: 'RoPE 的核心巧思 · 同步旋转抵消偏移',
        heading: 'K 和 Q 带着各自语义角同步旋转，求夹角时绝对位置自动相减归零',
        body: '观察右图：K(猫) 和 Q(追) 本身各有自己的语义方向（示意为 20° 和 55°，语义角差 35°）。RoPE 在算点积前把它们每 2 维配成一组，按各自位置多转过 pos × θ（V 不旋转，避免破坏语义特征）。无论整句平移到哪儿，两根向量同步转过相同偏移量，最终夹角始终是「语义角差 35° + 相对距离角 30° = 65°」，只取决于语义和相对距离。',
      },
      {
        tag: '破除常见误区 · 原生 RoPE 同样不能免训练直接外推',
        heading: '点到 pos 3500 会看到提醒：当相对距离超出训练窗口时仍会失效',
        body: '不少科普误以为“用了 RoPE 就能直接推理任意长度”，这是不对的。虽然相邻两词（如 pos 3500 与 3501，相对距离仍为 1）的局部关系不变，但在 3500 长度的文档里，后半段 Token 必须回看句首（相对距离 m − n 达到 2500～3500，超出 2048 训练窗），此时低频维度遇到了训练期从未见过的相对旋转角，困惑度依然会崩。工程上把模型从 4K/8K 扩展到 128K 乃至百万上下文，靠的是配合位置插值（PI）、NTK-aware 或 YaRN 调整频率基并做长文本微调。',
      },
    ],
    detailsTitle: '展开数学细节：RoPE 二维旋转公式与长上下文扩展',
    details: [
      {
        heading: '为什么维度要两两分组分配不同频率？',
        detail:
          '类似时钟的秒针、分针和时针：高频维度对相邻几个 Token 的精细相对距离敏感，低频维度负责捕捉跨越几千个 Token 的远距离衰减关系。',
      },
      {
        heading: 'YaRN / PI 做了什么？',
        detail:
          '位置插值（PI）把更长序列的索引线性压缩回训练见过的角度范围；NTK-aware 与 YaRN 则只对低频维度降频拉伸、保留高频维度的局部辨别力，再配少量长文本微调即可平滑扩展窗口。',
      },
    ],
    formula: 'R(mθ)·[x₀, x₁]ᵀ = [x₀·cos(mθ) − x₁·sin(mθ),  x₀·sin(mθ) + x₁·cos(mθ)]ᵀ\n⟨R(mθ)q, R(nθ)k⟩ = qᵀ R((n−m)θ) k  （仅依赖 q, k 与相对距离 m−n）',
  },
  {
    id: 'encoder-decoder-split',
    code: '05',
    shortLabel: '为什么全是 Decoder-only',
    title: '从 BERT、T5 到 GPT，同一套架构为何分出三条路？',
    lead: '到这里，你已经走完了现代大模型一次推理的全部核心环节。最后还有一个全局疑问：2017 年原始 Transformer 明明有 Encoder（编码器）和 Decoder（解码器）两半，早年还有非常火的 BERT 和 T5，为什么今天 GPT、Claude、DeepSeek、Qwen 几乎全变成了 Decoder-only？',
    concepts: [
      {
        term: 'Encoder（编码器，双向理解）',
        desc: '不加因果掩码，每个 Token 都能同时看到左右两侧的全部上下文，擅长把整段文本浓缩成高质量的语义向量。',
      },
      {
        term: 'Decoder（解码器，单向生成）',
        desc: '加上因果掩码，每个 Token 只看左侧历史，擅长按顺序逐 Token 自回归续写生成。',
      },
    ],
    insights: [
      {
        tag: 'Encoder-only（BERT / RoBERTa / BGE）',
        heading: '擅长读懂全文与做向量检索，但不适合开放式续写生成',
        body: 'BERT 用“遮住中间词、结合左右文填空”的方式训练，对文本理解与分类非常强，但没有按单向顺序续写训练过，没法流畅生成长回答。今天它并没有消失，而是以 Embedding 向量模型和重排（Reranker）模型的形态，成为第 10 章知识检索（RAG）的主力。',
      },
      {
        tag: 'Encoder-Decoder（原始 Transformer / T5 / BART）',
        heading: '专为翻译与摘要等“输入→输出”转换设计，但参数拆居两套模块',
        body: '左侧 Encoder 先双向读懂源文，右侧 Decoder 逐词生成译文时，通过交叉注意力（Cross-Attention）回头查询源文。这套结构做翻译摘要很顺手，但在参数冲向千亿级、需要靠单一通用模型包办问答、写代码、推理时，把参数拆在两套模块里的扩展效率不如统一结构。',
      },
      {
        tag: 'Decoder-only（GPT / Claude / DeepSeek / Qwen）',
        heading: '单一结构同时拿下「训练并行」「自回归生成」与「KV Cache 复用」',
        body: '通过上三角因果掩码，Decoder-only 把翻译、问答、摘要、写代码全都统一成了“根据前文预测下一个 Token”。全部参数集中在一个统一堆叠里，训练时整句依然可以一次并行算完，推理时天然适配 KV Cache 复用，最终在规模化竞赛中胜出。',
      },
    ],
    detailsTitle: '展开思考：既然生成时是逐词串行的，为什么 Decoder-only 训练时却能整句并行？',
    details: [
      {
        heading: '训练时整段标准答案已知（Teacher Forcing）',
        detail:
          '假设训练语料是 "The cat is tired"。因为整句话都在手里，只要在注意力矩阵上三角填上 −∞ 防止每个位置偷看右边，第 0 位预测 "cat"、第 1 位预测 "is"、第 2 位预测 "tired" 这三道题就能在同一次矩阵前向里并行算完并同时回传梯度，效率极高。',
      },
    ],
  },
];

export function L01TransformerView() {
  const [rnnStep, setRnnStep] = useState<number>(7);
  const [isPlayingRnn, setIsPlayingRnn] = useState<boolean>(false);
  const [endingMode, setEndingMode] = useState<L01EndingMode>('tired');
  const [attnMode, setAttnMode] = useState<L01AttnMode>('causal');
  const [attnFocusIdx, setAttnFocusIdx] = useState<number>(7);
  const [selectedToken, setSelectedToken] = useState<0 | 1 | 2>(2);
  const [selectedCol, setSelectedCol] = useState<0 | 1 | 2>(0);
  const [temperature, setTemperature] = useState<0 | 0.5 | 1 | 2>(1);
  const [kvStep, setKvStep] = useState<KvCacheStep>(2);
  const [kvCacheEnabled, setKvCacheEnabled] = useState<boolean>(true);
  const [offset, setOffset] = useState<0 | 100 | 3500>(100);
  const [arch, setArch] = useState<ArchRouteId>('decoder');

  const sentenceWords = L01_SENTENCES[endingMode];

  useEffect(() => {
    if (!isPlayingRnn) return;
    const timer = window.setInterval(() => {
      setRnnStep((prev) => {
        if (prev >= sentenceWords.length - 1) {
          setIsPlayingRnn(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlayingRnn, sentenceWords.length]);

  const s1 = ASPECTS[0];
  const s3 = ASPECTS[1];
  const s4 = ASPECTS[2];
  const s5 = ASPECTS[3];

  return (
    <div className="w-full space-y-12">
      {/* Beginner-Friendly Chapter Anchor & Cause-Effect Roadmap */}
      <div
        className="rounded-[20px] px-5 py-4 sm:px-6 sm:py-5"
        style={{ backgroundColor: 'var(--color-bg-surface)' }}
      >
        <p
          className="text-[14.5px] leading-[1.8]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <strong style={{ color: 'var(--color-text-primary)' }}>读前先抓一条主线：</strong>
          大模型看起来能聊天、写代码、调用工具，但在底层，它每一步只做一件事——
          <strong style={{ color: 'var(--color-text-primary)' }}>读懂当前前文，算出词表里下一个最可能的 Token</strong>
          。这一章按「遇到什么卡点 → 引入什么机制 → 又带来什么新问题」的因果顺序展开，遇到偏硬核的公式和推导可以按需点开折叠区，不影响顺畅通读：
        </p>

        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {CHAPTER_ROADMAP.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                const el = document.getElementById(item.id);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="flex flex-col gap-0.5 rounded-2xl px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--color-bg-hover)]"
              style={{ backgroundColor: 'var(--color-bg-nested)' }}
            >
              <div className="flex items-baseline gap-1.5">
                <span
                  className="font-mono-num text-[11px] font-bold"
                  style={{ color: 'var(--color-accent)' }}
                >
                  {item.num}
                </span>
                <span
                  className="text-xs font-bold leading-snug"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {item.label}
                </span>
              </div>
              <span
                className="text-[11px] leading-snug"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {item.note}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 1.1 Why Transformer: From RNN Bottleneck to Self-Attention */}
      <BookSection
        id="sec-rnn-vs-transformer"
        numberLabel="1.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        concepts={s1.concepts}
        isFirst
        controls={
          <div className="flex w-full flex-col gap-2">
            <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingRnn) {
                      setIsPlayingRnn(false);
                    } else {
                      setRnnStep(0);
                      setIsPlayingRnn(true);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--color-accent)',
                    color: '#ffffff',
                  }}
                >
                  {isPlayingRnn ? <Pause size={12} /> : <Play size={12} />}
                  <span>{isPlayingRnn ? '暂停演示' : '逐步演示 RNN'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingRnn(false);
                      setRnnStep((s) => Math.max(0, s - 1));
                    }}
                    disabled={rnnStep === 0}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-surface)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    上一步
                  </button>
                  <span
                    className="font-mono-num px-1.5 text-[11px] font-bold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {rnnStep + 1} / {sentenceWords.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingRnn(false);
                      setRnnStep((s) => Math.min(sentenceWords.length - 1, s + 1));
                    }}
                    disabled={rnnStep === sentenceWords.length - 1}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-surface)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    下一步
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    注意力视角：
                  </span>
                  <div
                    className="inline-flex items-center gap-1 rounded-full p-0.5"
                    style={{ backgroundColor: 'var(--color-tab-track)' }}
                  >
                    {(
                      [
                        { id: 'causal', label: '因果掩码 (Decoder)' },
                        { id: 'bidirectional', label: '双向 (Encoder)' },
                      ] as const
                    ).map((item) => {
                      const active = attnMode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setAttnMode(item.id);
                            setAttnFocusIdx(item.id === 'causal' ? 7 : 5);
                          }}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                            color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                          }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    句尾：
                  </span>
                  <div
                    className="inline-flex items-center gap-1 rounded-full p-0.5"
                    style={{ backgroundColor: 'var(--color-tab-track)' }}
                  >
                    {(
                      [
                        { id: 'tired', label: '…太累了' },
                        { id: 'wide', label: '…太宽了' },
                      ] as const
                    ).map((item) => {
                      const active = endingMode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setEndingMode(item.id);
                            setAttnFocusIdx(attnMode === 'causal' ? 7 : 5);
                          }}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                            color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                          }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            <p className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
              动手试试：切换句尾「…太累了 / …太宽了」，再点击下方「它」或「累了/宽了」，对比两种视角下注意力怎么一步关联回「动物」或「马路」。
            </p>
          </div>
        }
        figure={
          <RnnVsTransformerSvg
            rnnStep={rnnStep}
            attnFocusIdx={attnFocusIdx}
            endingMode={endingMode}
            attnMode={attnMode}
            onSelectRnnStep={(idx) => {
              setIsPlayingRnn(false);
              setRnnStep(idx);
            }}
            onSelectAttnFocus={setAttnFocusIdx}
          />
        }
        insights={s1.insights}
        detailsTitle={s1.detailsTitle}
        details={s1.details}
        formula={s1.formula}
      />

      {/* 1.2 Transformer Complete Forward Pass (4 Coherent Decoder-only Stages) */}
      <section
        id="sec-transformer-8steps"
        data-book-section="1.2 前向计算全流程"
        className="scroll-mt-24 space-y-10 pt-12"
        style={{ borderTop: '1px solid var(--color-border-subtle)' }}
      >
        <div className="w-full space-y-4">
          <div className="space-y-2.5">
            <h2
              className="text-xl font-bold leading-snug tracking-tight md:text-2xl"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <span
                className="font-mono-num mr-2.5 text-lg font-bold md:text-xl"
                style={{ color: 'var(--color-accent)' }}
              >
                1.2
              </span>
              前向计算全流程
            </h2>
            <p
              className="text-[15.5px] font-semibold leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              一句文本 "it was tired" 如何经过 4 个阶段算出下一个 Token？
            </p>
            <p
              className="text-[15px] leading-[1.85]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              知道了自注意力为什么取代 RNN，接下来顺着一次真实的推理过程走一遍：给模型输入 <code className="font-mono-num">"it was tired"</code>，它内部究竟经过哪 <strong>4 个阶段</strong>，才一步步算出下一个最可能的 Token <code className="font-mono-num">"␣so"</code>？（模型读入输入并算出输出概率的整趟计算，称为一次<strong>前向传播 / Forward Pass</strong>。）
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_OVERVIEW_STEPS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  const el = document.getElementById(st.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors hover:bg-[var(--color-bg-hover)]"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <span
                  className="font-mono-num shrink-0 text-[11px] font-bold"
                  style={{ color: 'var(--color-accent)' }}
                >
                  {st.num}
                </span>
                <span className="truncate">{st.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          {TRANSFORMER_PIPELINE_STAGES.map((stage) => {
            const renderStageFigure = () => {
              if (stage.id === 'stage-input') {
                return (
                  <div className="surface-outer p-3 sm:p-5">
                    <div className="book-figure-canvas w-full">
                      <TransformerInputPipelineSvg />
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-pos-qkv') {
                return (
                  <div className="surface-outer p-3 sm:p-5">
                    <div className="book-figure-canvas w-full">
                      <TransformerPosQkvSvg />
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-attn-stack') {
                return (
                  <div className="surface-outer flex flex-col gap-3.5 p-3 sm:p-5">
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <span
                        className="text-xs font-medium"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        动手试试：点一个标着 −∞ 的灰色格子，看模型如何阻止偷看未来词：
                      </span>
                      <div className="flex items-center gap-1">
                        {(['it', '␣was', '␣tired'] as const).map((t, idx) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setSelectedToken(idx as 0 | 1 | 2);
                              setSelectedCol(0);
                            }}
                            className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor:
                                selectedToken === idx
                                  ? 'var(--color-tab-active-bg)'
                                  : 'var(--color-bg-surface)',
                              color:
                                selectedToken === idx
                                  ? 'var(--color-tab-active-text)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            Q:{t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="book-figure-canvas w-full">
                      <TransformerAttnAndStackSvg
                        selectedToken={selectedToken}
                        selectedCol={selectedCol}
                        onSelectCell={(r, c) => {
                          setSelectedToken(r);
                          setSelectedCol(c);
                        }}
                      />
                    </div>
                  </div>
                );
              }
              return (
                <div className="surface-outer flex flex-col gap-3.5 p-3 sm:p-5">
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2"
                    style={{ backgroundColor: 'var(--color-bg-nested)' }}
                  >
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      动手试试：点一下 T = 2.0，看看为什么温度过高时模型会开始胡言乱语：
                    </span>
                    <div
                      className="inline-flex items-center gap-1 rounded-full p-0.5"
                      style={{ backgroundColor: 'var(--color-tab-track)' }}
                    >
                      {([0, 0.5, 1, 2] as const).map((t) => {
                        const active = temperature === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTemperature(t)}
                            className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor: active
                                ? 'var(--color-tab-active-bg)'
                                : 'transparent',
                              color: active
                                ? 'var(--color-tab-active-text)'
                                : 'var(--color-text-secondary)',
                            }}
                          >
                            T={t.toFixed(1)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="book-figure-canvas w-full">
                    <TransformerOutputSamplingSvg temperature={temperature} />
                  </div>
                </div>
              );
            };

            return (
              <div key={stage.id} id={stage.id} className="scroll-mt-24 space-y-5">
                <div className="space-y-1.5">
                  <h3
                    className="flex flex-wrap items-baseline gap-2.5 text-lg font-bold leading-snug tracking-tight md:text-[19px]"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <span
                      className="font-mono-num text-sm font-bold"
                      style={{ color: 'var(--color-accent)' }}
                    >
                      {stage.badge}
                    </span>
                    <span>{stage.heading}</span>
                  </h3>
                  <p
                    className="text-[15px] leading-[1.85]"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={stage.lead} />
                  </p>
                </div>

                {renderStageFigure()}

                <div className="w-full space-y-5 pt-1">
                  {stage.points.map((pt) => (
                    <div key={pt.tag} className="space-y-1.5">
                      <h4
                        className="flex flex-wrap items-baseline gap-2 text-base font-bold leading-snug md:text-[16.5px]"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        <span style={{ color: 'var(--color-accent)' }}>{pt.tag}</span>
                        <span className="font-normal" style={{ color: 'var(--color-text-muted)' }}>
                          ·
                        </span>
                        <span>{pt.heading}</span>
                      </h4>
                      <p
                        className="text-[15px] leading-[1.85]"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pt.body} />
                      </p>
                    </div>
                  ))}
                </div>

                {stage.details && stage.details.length > 0 && (
                  <SourceDetailsFold
                    title={stage.detailsTitle ?? '展开深入公式与工程细节'}
                    accentColor="var(--color-accent)"
                    items={stage.details}
                    codeSnippet={stage.formula}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 1.3 KV Cache & Prefill vs Decode */}
      <BookSection
        id="sec-kv-cache-prefill"
        numberLabel="1.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        concepts={s3.concepts}
        controls={
          <div className="flex w-full flex-col gap-2">
            <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  推理步骤：
                </span>
                <div
                  className="inline-flex flex-wrap items-center gap-1 rounded-full p-0.5"
                  style={{ backgroundColor: 'var(--color-tab-track)' }}
                >
                  {(
                    [
                      { id: 0, label: 'Prefill 输入' },
                      { id: 1, label: 'Decode 第1步' },
                      { id: 2, label: 'Decode 第2步' },
                      { id: 3, label: 'Decode 第3步' },
                    ] as const
                  ).map((item) => {
                    const active = kvStep === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setKvStep(item.id)}
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                          color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  缓存状态：
                </span>
                <div
                  className="inline-flex items-center gap-1 rounded-full p-0.5"
                  style={{ backgroundColor: 'var(--color-tab-track)' }}
                >
                  {(
                    [
                      { val: true, label: '开启 KV Cache' },
                      { val: false, label: '关闭对比' },
                    ] as const
                  ).map((item) => {
                    const active = kvCacheEnabled === item.val;
                    return (
                      <button
                        key={String(item.val)}
                        type="button"
                        onClick={() => setKvCacheEnabled(item.val)}
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: active
                            ? item.val
                              ? 'var(--color-success)'
                              : 'var(--color-danger)'
                            : 'transparent',
                          color: active ? '#ffffff' : 'var(--color-text-secondary)',
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <p className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
              动手试试：切到「Decode 第 3 步」，再把右侧切到「关闭对比」，观察没有 KV Cache 时每生成 1 个新 Token 要多算多少重复工作。
            </p>
          </div>
        }
        figure={<KvCachePrefillDecodeSvg step={kvStep} kvCacheEnabled={kvCacheEnabled} />}
        insights={s3.insights}
        detailsTitle={s3.detailsTitle}
        details={s3.details}
        formula={s3.formula}
      />

      {/* 1.4 Absolute Position Encoding vs RoPE */}
      <BookSection
        id="sec-rope-position"
        numberLabel="1.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        concepts={s4.concepts}
        controls={
          <div className="flex w-full flex-col gap-2">
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                把短语 ["猫", "追", "狗"] 放到文章不同位置（设训练上限 2048 Token）：
              </span>
              <div className="flex items-center gap-1.5">
                {([0, 100, 3500] as const).map((off) => (
                  <button
                    key={off}
                    type="button"
                    onClick={() => setOffset(off)}
                    className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: offset === off ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                      color: offset === off ? '#ffffff' : 'var(--color-text-secondary)',
                    }}
                  >
                    {off === 0 ? 'pos 0（开头）' : off === 100 ? 'pos 100（窗口内）' : 'pos 3500（超限）'}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
              动手试试：依次点 pos 0 → pos 100 → pos 3500（超限），看左侧向量怎么变、右侧夹角为什么稳在 65°，以及超限时原生 RoPE 的真实边界。
            </p>
          </div>
        }
        figure={<PositionRopeSvg offset={offset} />}
        insights={s4.insights}
        detailsTitle={s4.detailsTitle}
        details={s4.details}
        formula={s4.formula}
      />

      {/* 1.5 Encoder vs Decoder Architecture Families */}
      <BookSection
        id="sec-arch-families"
        numberLabel="1.5"
        shortLabel={s5.shortLabel}
        title={s5.title}
        lead={s5.lead}
        concepts={s5.concepts}
        controls={
          <div className="flex w-full flex-col gap-2">
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                切换三条架构路线，观察左侧可见矩阵与右侧信息流向：
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'encoder', label: 'Encoder-only (BERT)' },
                    { id: 'enc-dec', label: 'Encoder-Decoder (T5)' },
                    { id: 'decoder', label: 'Decoder-only (GPT)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setArch(item.id)}
                    className="rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: arch === item.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                      color: arch === item.id ? '#ffffff' : 'var(--color-text-secondary)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
        figure={<ArchitectureSplitSvg arch={arch} />}
        insights={s5.insights}
        detailsTitle={s5.detailsTitle}
        details={s5.details}
        formula={s5.formula}
      />
    </div>
  );
}
