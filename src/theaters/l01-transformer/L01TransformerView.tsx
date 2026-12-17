import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import type { SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  ArchitectureSplitSvg,
  L01_SENTENCES,
  PositionRopeSvg,
  RnnVsTransformerSvg,
  TransformerAttnAndStackSvg,
  TransformerInputPipelineSvg,
  TransformerOutputSamplingSvg,
  TransformerPosQkvSvg,
  type ArchRouteId,
  type L01AspectId,
  type L01EndingMode,
} from './L01TransformerSvgs';

interface PanelContent {
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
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
}

const TRANSFORMER_PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'stage-input',
    badge: '阶段 1/4',
    heading: '输入数字化：BPE 分词 → 词表查 ID → 查 Embedding 表',
    lead: '神经网络只能处理浮点数矩阵。我们先看 "it was tired" 如何变成一张 3 词 × 4 维的词向量表：',
    points: [
      {
        tag: '为什么用子词 BPE',
        heading: '在词表规模与序列长度之间取平衡，并靠 256 个原始字节兜底',
        body: '词表大小直接决定输入 Embedding 表与输出打分矩阵的规模。按单字符切会把句子拉长数倍（导致注意力 O(N²) 暴涨），按整词切则会把词表撑破百万行且无法处理新词。BPE（Byte Pair Encoding，字节对编码）按语料词频反复合并高频字节对，将词表控制在 5 万～20 万行：高频词保留整词、低频词拆为词根，切分出的每个子词单元就称为一个 Token；空格 ␣ 随词保留保证解码无损，底层预置全部 256 个字节确保任何生僻字（如「龘」）都能退化为 UTF-8 字节序列而不报错。',
      },
      {
        tag: 'ID 只是行号，Embedding 才是向量',
        heading: '查 Embedding 表把离散编号转为高维语义向量（3 词 × 4 维）',
        body: '词表 ID（如 1234、892、4401）不包含大小关系，仅用于按行索引 Embedding 参数矩阵。矩阵里的数值全部由预训练梯度下降学出（详见第 02 章），使语义相近的词在向量空间里彼此靠近（图中简化为 4 维，真实大模型通常为 4096～12288 维）。不过此时 3 条向量彼此孤立，既还没有词序，也不知道上下文关系。',
      },
    ],
  },
  {
    id: 'stage-pos-qkv',
    badge: '阶段 2/4',
    heading: '注入词序与 Q / K / V 线性投影',
    lead: '要让这 3 条词向量互相交流，先得补齐两件事：写进词序，再把每条向量投影成负责发问、被匹配与交付内容的三组角色：',
    points: [
      {
        tag: '注入位置编码（PE）',
        heading: '用多频率 sin/cos 区分词序，避免直接加整数淹没词义',
        body: '若不加位置信息，「猫追狗」与「狗追猫」在自注意力眼里完全相同。直接加上整数 0、1、2 会在长句中用巨大数值淹没 [-1, 1] 量级的词义向量；原始 Transformer 用不同频率的 sin/cos 生成同维度位置向量相加（现代大模型则改为在投影出 Q、K 后施加 RoPE 旋转编码，详见 1.3 节）。',
      },
      {
        tag: '三组独立矩阵 Wq ≠ Wk ≠ Wv',
        heading: '把「查询意图」「被检索标签」与「交付内容」彻底解耦',
        body: '同一条词向量乘以 Wq 得到 Q（Query，我在找什么信息）、乘以 Wk 得到 K（Key，我能被什么特征匹配）、乘以 Wv 得到 V（Value，被选中后实际交出的语义内容）。Wq 与 Wk 必须分开训练：如果共用同一矩阵，每个词与自身的点积（两向量对应位相乘再相加）Q·Q 往往最大且矩阵被迫对称，注意力权重容易塌缩到自己身上，难以关联其他词。',
      },
    ],
  },
  {
    id: 'stage-attn-stack',
    badge: '阶段 3/4',
    heading: '注意力权重计算与加权融合 V',
    lead: '有了 Q、K、V，自注意力就能算出每个词对其他词的关注比例，并按权重把各词的 V 融合进新的词向量（本图先以完整双向注意力展示矩阵乘法，生成模型屏蔽右侧未来词的因果掩码见 1.4 节）：',
    points: [
      {
        tag: '为什么要除以 √d 再做 Softmax',
        heading: '防止高维点积差值过大导致 Softmax 饱和、梯度归零',
        body: 'Softmax 先计算指数 e^x 再归一化，决定权重悬殊程度的是两词得分的差值。真实模型会把总维度拆给多个注意力头，当单头维度 d（总维度 ÷ 头数）达到 64 或 128 时，点积方差会按 d 倍放大，原始分差很容易把权重推向极端的 [99.97%, 0.03%]，使反向传播梯度趋近于 0。除以 √d 把方差稳回 1 左右，再经整行 Softmax 压成总和 100% 的权重。',
      },
      {
        tag: '多头并行与层数堆叠',
        heading: '多组注意力并行捕捉不同视角，堆叠 N 层仍保持 3 词 × 4 维',
        body: '单个注意力头一次只擅长捕捉一种关联（例如只看主谓指代，或只看时间顺序）；实际模型每层会并行运行多组注意力（Multi-Head）再拼接融合。把「多头注意力 + FFN（前馈神经网络）」这一完整单元堆叠 N 层（如 32～96 层）后，浅层提取基础语法、深层汇总复杂语义，且每层输出的矩阵形状始终保持 3 词 × 4 维，方便一路向后传递。',
      },
      {
        tag: 'FFN（前馈神经网络）究竟在干什么？',
        heading: '注意力负责“词间交换信息”，FFN 负责“每词独立加工并调取知识”',
        body: '自注意力让每个词从别的词那里收集完上下文后，紧接着就会把每个词向量单独送进 FFN（前馈神经网络）做三步处理：① 先乘一块宽矩阵，把向量维度放大约 4 倍（相当于同时用上万个特征检测器扫描当前语境、激活对应的世界知识）；② 过非线性激活函数，滤掉没命中的弱信号；③ 再乘一块矩阵把维度压回原尺寸。正因为这一升一降两块矩阵非常宽，FFN 占据了主体 Transformer 层约 2/3 的参数量——后面第 04 章的 Sparse MoE，拆成几十个“专家”的正是这一块。',
      },
    ],
  },
  {
    id: 'stage-output',
    badge: '阶段 4/4',
    heading: '全词表打分、温度采样与自回归输出',
    lead: '走出最后一层，模型手里依然是一张 3 词 × 4 维的向量矩阵。最后一步把它翻译回人类文字——算出全词表候选词的概率，并选出下一个词：',
    points: [
      {
        tag: '为什么只取矩阵最后一行',
        heading: '在因果掩码下，只有最后一行融合了整句前文信息',
        body: '生成模型中每个位置只能看到自身及左侧历史词（因果掩码，详见 1.4 节）：第 1 行只看过 "it"，第 2 行只看过 "it was"，只有最后一行 h_N(␣tired) 经过第 1 → N 层汇集了全句语境。将这 1 条向量乘以输出矩阵 LM Head（维度 × 词表大小），即可一次算出词表全部 50,000 个候选词的原始得分（Logits）。',
      },
      {
        tag: '全词表 Softmax 与 Temperature 误区',
        heading: 'T 越小越确定（T=0 即贪心解码），但更确定不等于更准确',
        body: '全词表 Softmax 先计算 e^(Logit/T) 将任意正负原始分平滑转为正数，再除以全词表总和 Σe^z 得到 100% 概率分布。T=0 时跳过除法直接 100% 选最高分，输出稳定可复现，但并不能消除模型幻觉（若最高分本身记错事实，则会稳定犯错），长文本生成也更容易重复循环。',
      },
      {
        tag: 'Prefill 与 Decode：为何输出比输入贵 3～5 倍',
        heading: '输入打包并行只跑 1 遍，输出必须串行逐词跑 N 遍',
        body: '选出 "␣so" 后，模型会把它拼回句尾变成 "it was tired so"，循环往后吐词直到结束符。这让一次问答分成两个阶段：① Prefill（预填充，处理输入）：整段输入（例如 1000 个 Token）打包成一个大矩阵，一次性只跑 1 遍前向传播就全部算完并吐出第 1 个词，GPU 只需把几百 GB 的模型权重从显存读取 1 遍；② Decode（解码，生成输出）：必须知道第 1 个词才能猜第 2 个词，吐 100 个输出词就必须串行跑 100 遍前向传播，每吐 1 个词都要把整套模型权重与缓存从显存完整读取 1 遍。摊到单个 Token 上，输出占用的显存带宽与 GPU 时间远高于输入，因此 API 输出定价通常是输入的 3～5 倍。',
      },
      {
        tag: 'KV Cache：滚动追加与“顶层提示词不能乱改”',
        heading: 'Prefill 存下第一批底库，Decode 每吐 1 词都边查边追加',
        body: '如果没有 KV Cache，Decode 吐第 100 个词时必须把前面「1000 个输入词 + 99 个已生成词」从头重算一遍。有了 KV Cache 后，Prefill 会先把全部输入词的 K、V 存入显存；之后 Decode 每吐出 1 个新词，只需计算这 1 个新词的 Q/K/V，拿它的 Q 去查缓存里的历史 K/V，再把新词的 K/V 追加进缓存。多轮对话时，只要前几轮内容一字未改，服务端还能跨轮复用整段历史的 KV Cache，只对最新一句做 Prefill。但也正因为单向注意力下后面每个词的计算都依赖前面全部词，一旦最顶层的系统提示词被改动哪怕几个字（例如写入实时变化的时间戳），从改动点往后的整段 KV Cache 都会全部失效、被迫从头重算——这也是第 7 章上下文工程极度强调「锁死前缀」的底层物理原因。',
      },
      {
        tag: '衔接第 2 章 · 模型「权重 / 参数」究竟是什么？',
        heading: '就是前面这 4 块数字矩阵——第 2 章拆解里面的数字怎么学出来',
        body: '回头看这 4 个阶段，全程参与计算的其实只有 4 块数字矩阵：① 词向量表（Embedding，决定每个词的基础语义）；② 每层的注意力矩阵（Wq、Wk、Wv 与输出拼接矩阵 Wo，决定谁该关注谁，约占主体 Transformer 层参数的 1/3）；③ 每层的前馈网络矩阵（FFN，存放世界知识与语言规律，约占主体 Transformer 层参数的 2/3）；④ 最后的词表打分矩阵（LM Head）。这 4 块矩阵合起来，就是后面全书要反复提到的「模型权重（也叫参数）」。这一节我们先假设里面的数字都已填好——它们最初如何从随机数变成聪明模型，正是第 02 章的主题。',
      },
    ],
  },
];

const PIPELINE_OVERVIEW_STEPS = [
  { id: 'stage-input', num: '01', label: '输入数字化（BPE → ID → Emb）' },
  { id: 'stage-pos-qkv', num: '02', label: '位置编码与 Q/K/V 投影' },
  { id: 'stage-attn-stack', num: '03', label: '注意力计算与融合 V' },
  { id: 'stage-output', num: '04', label: '全词表打分与温度采样' },
] as const;

const ASPECTS: AspectSpec[] = [
  {
    id: 'rnn-vs-transformer',
    code: '01',
    shortLabel: 'RNN 瓶颈 vs 自注意力',
    title: '',
    lead: '自然语言是有先后顺序的序列：要判断「动物没有穿过马路，因为它太累了」里的「它」指代谁，模型必须把前文信息有效传递到当前词。2017 年前后，深度学习采用过两种不同的序列建模机制：',
    concepts: [
      {
        term: '什么是 RNN（循环神经网络）？',
        desc: '2017 年前的主流序列模型。按词序从左到右逐词处理，全程只维护一条固定维度的隐藏状态（Hidden State）向量 hₜ；每读入一个新词，都将上一时刻的隐藏状态与当前词向量合并计算，覆盖更新为新的隐藏状态。',
      },
      {
        term: '什么是 Self-Attention（自注意力）？',
        desc: '2017 年 Transformer 提出的核心机制。不再将整句历史压缩进单一向量，而是同时保留全句每个词的独立向量，直接计算任意两词的相关权重，并按权重聚合上下文信息。',
      },
    ],
    insights: [
      {
        tag: '信息瓶颈 · 固定容量限制',
        heading: '无论句子多长，RNN 只维护一条固定维度的隐藏状态 hₜ',
        body: '观察上图上半区：隐藏状态 hₜ（例如固定 512 维）不会随句长增加而扩容，而是每读入一个新词就将旧状态与当前词合并计算并覆盖更新。经过 8 个词后，句首「动物」的信息从 100% 逐步衰减至 4%，长句中的远距离主语容易丢失。',
      },
      {
        tag: '梯度消失与串行依赖',
        heading: '反向传播逐层衰减 + 无法并行计算，LSTM 虽有改善但未消除根因',
        body: '训练时，模型靠梯度（告诉权重该往哪调、调多少的修正信号）更新参数。由于 RNN 每一步共享同一组权重，误差沿时间反向传播（BPTT）从句尾 h₈ 倒推回句首 h₁ 时，每退一步都会连乘权重与激活函数导数；当该系数小于 1 时，连乘多步后来自早期词的修正信号几乎归零（梯度消失；若大于 1 则会触发梯度爆炸）——最终权重更新几乎完全由句尾附近几个词主导，模型只能学会短距离规律，学不会把句首信息保留到句尾。同时 hₜ 严格依赖 hₜ₋₁ 的计算结果，无法发挥大规模 GPU 的并行算力。后来的 LSTM 引入遗忘门、输入门、输出门与细胞状态缓解了中短距离遗忘，但仍受限于固定维度容量与串行计算依赖。',
      },
      {
        tag: '核心权衡 · O(1) 路径长度 vs O(N²) 复杂度',
        heading: '自注意力实现了全句并行与直接关联，代价是平方级计算与显存开销',
        body: '把上图句尾从「太累了」切换到「太宽了」，「它」会结合句尾语境，将最高注意力权重从「动物 (64%)」切换到「马路 (66%)」（此处以完整双向自注意力演示，现代生成模型在 1.4 节会加因果掩码屏蔽右侧未来词）——任意两词间的信息传递路径长度恒为 O(1)（1 步直达），且整句可合并为一次矩阵乘法，充分利用 GPU 并行算力。但代价是每个词都要与全句所有词两两计算相关性，计算量与显存随序列长度按 O(N²) 增长，这也直接引出了第 03 章的 FlashAttention 与第 07 章的上下文工程。',
      },
    ],
  },
  {
    id: 'position-rope',
    code: '03',
    shortLabel: '绝对位置 vs RoPE 旋转',
    title: '',
    lead: '同样一句「猫追狗」，出现在文章开头和出现在长文第 3500 个词之后，语义关系一模一样——都是「追」紧跟在「猫」后面 1 格。但在模型眼里，怎么表达词序却有两种截然不同的思路：',
    concepts: [
      {
        term: '「绝对位置」的绝对是指什么？',
        desc: '指每个词从整段输入开头数起的位置编号（全文第 0 词、第 1 词……第 3500 词）。绝对位置编码把该编号对应的向量直接加进词向量，使输入向量与它在全文中的绝对位置编号强绑定。',
      },
      {
        term: '「相对位置（RoPE）」的相对是指什么？',
        desc: '指两个词之间相隔的距离（例如「追」永远在「猫」后 1 格）。RoPE 不往词向量里加位置编号，而是通过旋转 Q、K，让注意力点积只取决于两词相隔几格，与出现在全文的哪个位置无关。',
      },
    ],
    insights: [
      {
        tag: '绝对位置拉长后为什么会出问题',
        heading: '两层原因：可学习位置表会直接越界，公式版则会产出训练时从未见过的数字组合',
        body: '把上图从「原位 (0)」切到「+100 位」再切到「+3500 位」，留意左侧「猫」加完后的数字：在第 0 词是 [0.20, 0.50]，挪到第 100 词就变成了 [-0.31, 0.36]。如果模型训练时最大长度是 1024 或 2048 词，挪到第 3500 词时会遇到两类故障：① 对 GPT-2（1024 行）或 GPT-3（2048 行）这类预先建好固定行数「可学习位置表」的模型，第 3500 行物理上根本不存在，直接越界；② 对 2017 原论文的 sin/cos 公式版，虽然能算出 PE(3500)，但训练时模型从未见过「词向量 + PE(3500)」这种陌生数值分布，权重无法把它和第 0 位的「猫追狗」认作同一种关系，精度迅速下滑。',
      },
      {
        tag: 'RoPE 怎么做到只看相对距离',
        heading: '取消输入端相加，在每层算出 Q/K 后、点积前按全文编号旋转',
        body: '使用 RoPE 时，词向量不加位置编码直接投影出 Q、K、V；在算 Q·K 点积之前，把 Q 和 K 每 2 个维度配成 1 组二维坐标，按全文位置 m 逆时针旋转 m×θ（图中以 30° 示意，真实高维会配成多组快慢转速）。因为只有 Q 和 K 参与点积决定“谁该关注谁”，所以只转 Q 和 K；V 负责交付语义内容，保持不旋转避免词义失真。',
      },
      {
        tag: '偏移量自动抵消 → 支撑长上下文',
        heading: '点积取决于两根向量的夹角，整句平移多少位夹角始终保持不变',
        body: '向量点积 Q·K = |Q||K|·cos(夹角)。无论「猫追狗」在全文第 0～2 词（0° 与 30°），还是在长文第 3500～3502 词（105000° 与 105030°），两根向量同步转过了相同的偏移角度，算夹角时绝对位置相减归零，位置旋转角差恒为 30°（两向量的总夹角只取决于原本的语义夹角与相对距离）。模型学到的“主语在动词前 1 格”规律在长文任意位置都能直接复用，再配合频率缩放（如 YaRN），即可平滑扩展到 128K 乃至百万级上下文。',
      },
    ],
  },
  {
    id: 'encoder-decoder-split',
    code: '04',
    shortLabel: 'Encoder vs Decoder 分叉',
    title: '',
    lead: '2017 年原始 Transformer 为机器翻译设计了「Encoder + Decoder」双模块结构；随后研究界拆出三条架构路线，最终由 Decoder-only 统一了今天的通用大模型：',
    concepts: [
      {
        term: 'Encoder（编码器，负责读懂全文）',
        desc: '采用双向注意力，句子里每个词都能同时看到左右两侧的全部上下文，擅长把整段输入压缩为高信息密度的语义向量。',
      },
      {
        term: 'Decoder（解码器，负责逐词生成）',
        desc: '在注意力矩阵上施加单向因果掩码，每个词只能看到自身及左侧历史词、屏蔽右侧未来词，从而按顺序逐词向后预测生成。',
      },
    ],
    insights: [
      {
        tag: 'Encoder-only（BERT 路线）',
        heading: '双向语义理解强，但不适合自回归逐词生成',
        body: '由于训练时依赖左右双向完整上下文做填空式预测，而不是按“根据前文预测下一词”的单向因果链训练，BERT 路线无法直接流畅续写长文。今天它依然广泛活跃，但主要以 Embedding 句向量模型的形态服务于分类、匹配与外部知识检索（RAG）。',
      },
      {
        tag: 'Encoder-Decoder（T5 / 原始 Transformer 路线）',
        heading: '专为翻译摘要设计，但参数拆居两侧、规模化效率偏低',
        body: '左侧 Encoder 双向读懂原文后产出 K 和 V，右侧 Decoder 逐词写译文时通过 Cross-Attention 不断回头检索原文。这种双塔结构在翻译与摘要任务上表现优秀，但参数分散在两套模块且多了跨注意力层，在千亿参数规模下的扩展效率不如单一架构。',
      },
      {
        tag: 'Decoder-only（GPT / Claude / DeepSeek 路线）',
        heading: '在 Softmax 前将 Q·Kᵀ 右上角设为 -∞，兼得训练并行与单向生成',
        body: '训练时整句标准答案已知，把注意力分数矩阵的右上角设为 -∞（经 Softmax 后 e^(-∞)=0）后，位置 i 只能看到第 1～i 个词，因此整句所有位置的“预测下一词”仍可在一次矩阵乘法中同步并行算完。同时全部参数集中在单一结构中、天然适配前缀 KV Cache 复用，成为现代大模型的共同底座。',
      },
    ],
  },
];

export function L01TransformerView() {
  const [rnnStep, setRnnStep] = useState<number>(7);
  const [isPlayingRnn, setIsPlayingRnn] = useState<boolean>(false);
  const [endingMode, setEndingMode] = useState<L01EndingMode>('tired');
  const [attnFocusIdx, setAttnFocusIdx] = useState<number>(5);
  const [selectedToken, setSelectedToken] = useState<0 | 1 | 2>(0);
  const [selectedCol, setSelectedCol] = useState<0 | 1 | 2>(0);
  const [temperature, setTemperature] = useState<0 | 0.5 | 1 | 2>(1);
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

  return (
    <div className="w-full space-y-12">
      {/* 1.1 RNN Bottleneck vs Self-Attention */}
      <BookSection
        id="sec-rnn-vs-transformer"
        numberLabel="1.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        concepts={s1.concepts}
        isFirst
        controls={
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
                <span>{isPlayingRnn ? '暂停演示' : '从第 1 词逐步演示'}</span>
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
                  上一词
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
                  下一词
                </button>
              </div>
            </div>

            {/* Context ending switch: flips "它" between 动物 and 马路 */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                切换句尾：
              </span>
              <div
                className="inline-flex items-center gap-1 rounded-full p-0.5"
                style={{ backgroundColor: 'var(--color-tab-track)' }}
              >
                {(
                  [
                    { id: 'tired', label: '…因为它太累了' },
                    { id: 'wide', label: '…因为它太宽了' },
                  ] as const
                ).map((item) => {
                  const active = endingMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setEndingMode(item.id);
                        setAttnFocusIdx(5);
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
        }
        figure={
          <RnnVsTransformerSvg
            rnnStep={rnnStep}
            attnFocusIdx={attnFocusIdx}
            endingMode={endingMode}
            onSelectRnnStep={(idx) => {
              setIsPlayingRnn(false);
              setRnnStep(idx);
            }}
            onSelectAttnFocus={setAttnFocusIdx}
          />
        }
        insights={s1.insights}
        detailsTitle="展开核心公式与机制补充"
        details={s1.details}
        formula={s1.formula}
      />

      {/* 1.2 Transformer Complete Forward Calculation Flow (4 Sequential Wide-Format Book Stages) */}
      <section
        id="sec-transformer-8steps"
        data-book-section="1.2 Transformer 完整计算流程"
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
              Transformer 完整计算流程
            </h2>
            <p
              className="text-[15px] leading-[1.85]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              模型读入文本并算出下一个词的整个单向计算过程，在深度学习里叫一次<strong>前向传播（Forward Pass）</strong>。下面从上一节的例句中取出 <code className="font-mono-num">"it was tired"</code>，按顺序拆成 <strong>4 个阶段</strong>逐一展开：
            </p>
          </div>

          {/* 4-Stage Overview Strip (Click to Jump) */}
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
                        快速切换查询行（或直接点击下方 3×3 矩阵格子）：
                      </span>
                      <div className="flex items-center gap-1">
                        {(['it', 'was', 'tired'] as const).map((t, idx) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setSelectedToken(idx as 0 | 1 | 2);
                              setSelectedCol(idx as 0 | 1 | 2);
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
                      调节采样温度 Temperature，观察全词表概率分布变化：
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
              </div>
            );
          })}
        </div>
      </section>

      {/* 1.3 Absolute Position vs RoPE */}
      <BookSection
        id="sec-rope-position"
        numberLabel="1.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        concepts={s3.concepts}
        controls={
          <>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              把「猫追狗」整句往后平移：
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
                  {off === 0 ? '原位 (0)' : `+${off} 位`}
                </button>
              ))}
            </div>
          </>
        }
        figure={<PositionRopeSvg offset={offset} />}
        insights={s3.insights}
        detailsTitle="展开核心公式与机制补充"
        details={s3.details}
        formula={s3.formula}
      />

      {/* 1.4 Encoder vs Decoder Split */}
      <BookSection
        id="sec-arch-families"
        numberLabel="1.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        concepts={s4.concepts}
        controls={
          <>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              切换架构变体：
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
          </>
        }
        figure={<ArchitectureSplitSvg arch={arch} />}
        insights={s4.insights}
        detailsTitle="展开核心公式与机制补充"
        details={s4.details}
        formula={s4.formula}
      />
    </div>
  );
}
