import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import {
  ArchitectureSplitSvg,
  KvCachePrefillDecodeSvg,
  L01_FORWARD_TRACE,
  L01_SENTENCES,
  PositionRopeSvg,
  RnnVsTransformerSvg,
  Step2PositionAddSvg,
  Step3QkvMatmulSvg,
  Step4CausalAttentionSvg,
  Step5BlendVSvg,
  Step6MultiHeadResidualSvg,
  Step7FfnAndStackSvg,
  TransformerInputPipelineSvg,
  TransformerOutputSamplingSvg,
  type ArchRouteId,
  type KvCacheStep,
  type L01AspectId,
  type L01EndingMode,
  type QkvMatrixKind,
} from './L01TransformerSvgs';

interface PanelContent {
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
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

const CHAPTER_ROADMAP = [
  { id: 'sec-rnn-vs-transformer', num: '1.1', label: '为什么抛弃 RNN', note: '传话失真 → 直接查原话融合' },
  { id: 'sec-transformer-8steps', num: '1.2', label: '前向计算 8 步', note: '从文字到下一个 Token' },
  { id: 'sec-kv-cache-prefill', num: '1.3', label: 'KV Cache 与定价', note: '免重算与为何输出更贵' },
  { id: 'sec-rope-position', num: '1.4', label: '位置编码与 RoPE', note: '长文如何记住相对顺序' },
  { id: 'sec-arch-families', num: '1.5', label: 'Decoder-only 胜出', note: 'BERT / T5 / GPT 三路分叉' },
] as const;

const TRANSFORMER_PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'stage-1-embed',
    badge: '步骤 1/8',
    heading: '把文字变成数字向量：Byte-level BPE 分词与 Embedding 查表',
    lead: '第一道门槛很直接：神经网络只能做数字运算，不认识字母和汉字。模型先把 "it was tired" 切分成标准单元（Token），编上词表行号，再按行号查表换成一串数字（向量）：',
    points: [
      {
        tag: '为什么用子词 BPE，而不是按字母或按整词切？',
        heading: '在“词表别太大”和“句子别太长”之间找平衡，再用 256 个字节兜底',
        body: '如果按单个字母切，一句短话就会拆成几十段，后面自注意力的计算量会暴涨；如果按整词切，词表动辄上百万，遇到没见过的新词还会报错。Byte-level BPE 按语料频率合并常见片段：高频词保留整词，低频词或新词拆成常见子词，并把空格 ␣ 随子词保留以便解码时无损还原原文；遇到极生僻字（如「龘」）也能直接回退为 UTF-8 字节序列。模型真正输入的是切分后的 Token 列表，因此 API 计费和上下文窗口上限都按 Token 数统计，而不是字数或单词数。',
      },
      {
        tag: '文字、ID 和向量究竟是怎么对应起来的？',
        heading: 'ID 只是固定行号（数组下标），对应行里的数字最初是随机值、靠预训练反复微调才长出语义',
        body: '可以把最前端想成“词典目录 + 一张大表格”：训练开始前，BPE 先把词表目录写死（比如假设「你」固定编为 ID 1、「it」固定编为 ID 270）；而 Embedding 矩阵就是一张「词表大小 × 隐藏维度」（如 50,000 行 × 4,096 列）的数字表。输入「你」时，模型先查目录得到 ID 1，再机械地按行号取出表格第 1 行（embedding[1]）——ID 本身没有任何语义，只是固定门牌号，当初编成 1 还是 38912 效果完全一样。那凭什么第 1 行这串数字能代表「你」？其实刚初始化时整张表全是随机小数，第 1 行和「你」毫无关系；但在预训练阶段，每当句子里出现「你」（如「你好吗」「你吃饭了吗」），模型就取出第 1 行参与计算并猜下一个词，猜错后反向传播会把修正梯度一路传回第 1 行微调里面的 4,096 个数字。同样地，常出现在相似语境里的「您」（哪怕编在 ID 882）会在第 882 行收到几乎同方向的修正。经过几万亿字反复微调后，每行数字就成了该词的语义坐标，意思相近的词在几何空间里自然靠拢（为了方便手算，后面 8 步统一简化为 4 维，此时 3 条向量彼此孤立，还不知道上下文）。',
      },
    ],
  },
  {
    id: 'stage-2-pos',
    badge: '步骤 2/8',
    heading: '补上词序标记：逐维加上位置编码（Emb + PE = X）',
    lead: '自注意力把句子里所有词同时摆在桌面上两两计算，不像 RNN 那样天然按顺序一个一个读——如果不主动告诉模型每个词排在第几位，在它眼里「猫追狗」和「狗追猫」的输入向量完全一样。所以在进入计算前，必须给每个词打上位置印记：',
    points: [
      {
        tag: '怎么打位置印记？',
        heading: '把位置编号编码成同维度的 PE 向量，与词向量逐维直接相加',
        body: '看图左侧的逐行加法：第 0 位的 "it" 词向量 [0.2, -0.5, 0.8, 0.1] 逐维加上 pos 0 的位置编码 [0.00, 1.00, 0.00, 1.00]，得到带顺序的新输入 X("it") = [0.20, 0.50, 0.80, 1.10]；第 1 位的 "␣was" 加上 pos 1 的 [0.84, 0.54, 0.01, 1.00] 得到 [1.44, 0.44, 0.31, 1.80]；第 2 位的 "␣tired" 加上 pos 2 的 [0.91, -0.42, 0.02, 1.00] 得到 [0.61, 0.28, 0.22, 0.60]。',
      },
      {
        tag: '为什么不直接加整数 0、1、2，而要用正弦 / 余弦公式？',
        heading: '防止大位置号淹没语义向量；现代大模型进一步演进为 RoPE',
        body: '词向量里的数字大多落在 -1 到 1 附近，如果直接把句子第 500 个词的每个数加上 500，原本的词义信息会被彻底淹没。2017 年原始 Transformer 用不同频率的正弦（sin）和余弦（cos）生成位置向量，既把数值稳在 [-1, 1] 之间，又让每个位置拥有独一无二的编码。这里先用这种输入端加法方便看清每一步数字，而现代主流大模型（LLaMA、DeepSeek、Qwen）改在算出 Q、K 之后再做旋转位置编码（RoPE），具体演进原因将在 1.4 节专门拆解。',
      },
    ],
  },
  {
    id: 'stage-3-qkv',
    badge: '步骤 3/8',
    heading: '矩阵乘法投影：把每个词的 X 变成 Q、K、V 三份向量',
    lead: '接下来就要算「词与词之间谁该重点参考谁」了。但在正式打分前，模型不会直接拿刚才的 X 互相比较，而是让每个词的向量 X 分别乘以三张 4×4 的权重矩阵（Wq、Wk、Wv），派生出三份各司其职的新向量。下面把矩阵乘法彻底拆开，点表格里任意一列都能看到这 4 次相乘相加是怎么算出来的：',
    points: [
      {
        tag: '矩阵乘法到底怎么算？—— 记住一句口诀：横着取一行，竖着取一列，对应相乘再相加',
        heading: '以 X("it") × Wq 第 0 列为例，4 次乘法 + 3 次加法算出输出第 0 维',
        body: '看图中的默认状态：输入向量 X("it") 有 4 个数 [0.20, 0.50, 0.80, 1.10]，权重矩阵 Wq 的第 0 列也有 4 个数 [+0.5, +0.3, -0.1, +0.4]。按位置两两相乘再求和：0.20×0.5 + 0.50×0.3 + 0.80×(-0.1) + 1.10×0.4 = 0.100 + 0.150 - 0.080 + 0.440 = 0.61，这就是输出向量 Q("it") 的第 0 个数字。你可以点击矩阵里的第 1、2、3 列，同样的规则重复 4 次，就算出完整的 Q("it") = [0.61, 0.80, 0.27, 0.79]。整句话 3 个词同时一起乘，就是 GPU 最擅长的矩阵乘法（(3×4) × (4×4) = (3×4)）。',
      },
      {
        tag: '为什么要大费周章算出 Q、K、V 三份，而不是直接用 X 自己算？',
        heading: '让每个词同时扮演「提问者（Q）」「被检索标签（K）」「信息提供者（V）」三种角色',
        body: '类比去图书馆查资料：Q（Query）是你手里写的检索需求（「我是形容词 tired，我要找谁累了」），K（Key）是每本书封面上的索引标签（「我是主语代词 it」），V（Value）才是翻开书后真正要抄走的内容。把 Wq 和 Wk 分开训练至关重要：自然语言的依赖关系天然是非对称的——"tired" 强烈需要查找主语 "it"，但反过来 "it" 并不需要以同样强度依赖 "tired"。如果只用同一张权重表，打分矩阵会被迫对称，极大限制模型的语言理解能力。',
      },
    ],
  },
  {
    id: 'stage-4-attn',
    badge: '步骤 4/8',
    heading: '因果自注意力打分：点积匹配 → 缩放 → 因果掩码 → Softmax',
    lead: '有了步骤 3 算出的 Q 和 K，现在终于可以精确算出每个词该给前文分配多少参考比重（百分比）。这里还要守一条硬规矩：生成模型是从左往右写字的，处理前面的词时不能提前偷看还没写出来的右侧词（因果掩码）。点击左侧 3×3 矩阵里的任意格子（包括灰色屏蔽格），右边会实时展开完整四则运算：',
    points: [
      {
        tag: '完整验算一遍：第 3 词 "␣tired" 为什么给 "it" 分配 43.2%？',
        heading: '先用点积算匹配分，再除以 √d_k 稳住尺度，最后用 Softmax 转成总和 100% 的占比',
        body: '拿步骤 3 算出的 Q("␣tired") = [0.61, 0.25, 0.24, 0.58]，分别和三个词的 K 做点积（对应位相乘再相加）：与 K("it") = [1.13, 0.79, 0.30, 1.13] 点积得 1.61，与 K("␣was") 得 0.98，与自己 K("␣tired") 得 0.54。接着全部除以 √d_k（本例单头维度 d_k = 4，除以 √4 = 2，得到 [0.806, 0.492, 0.270]）。最后对可见分数取指数 e^x 得 [2.238, 1.635, 1.310]（总和 5.184），各自除以总和即得精确权重：43.2%、31.5%、25.3%。',
      },
      {
        tag: '为什么必须多一步「除以 √d_k」？',
        heading: '向量越长，点积波动越大；不除以 √d_k 会把 Softmax 推向 99.8% / 0%，导致模型学不动',
        body: '点积是把 d_k 个乘积加在一起：4 维向量加 4 项，结果一般在 ±2 附近；真实大模型单头常有 d_k = 64 或 128 维，加 128 项后方差会放大 d_k 倍、数值波动（标准差）会放大 √d_k 倍（例如 √128 ≈ 11.3 倍）。正因如此，必须除以 √d_k 而不是直接除以 d_k，才能把不同维度下的点积波动刚好拉回同一尺度。如果不除会发生什么？看一组具体对比：本例缩放后的 [0.806, 0.492, 0.270] 经 Softmax 是健康的 [43.2%, 31.5%, 25.3%]；若高维下分数被放大到 [16.1, 9.8, 5.4]，取指数 e^16.1 ≈ 982 万、e^9.8 ≈ 1.8 万、e^5.4 ≈ 221，占比立刻坍缩成 [99.8%, 0.2%, 0.0%]！这会带来两个灾难：① 注意力变成“非黑即白”只盯 1 个词，没法兼顾多个前文线索；② 训练反向传播时，Softmax 在 99.8% / 0% 这种极端饱和区的导数（梯度）几乎归零，参数根本更新不动。',
      },
      {
        tag: '为什么要做 Softmax，而不是直接拿得分除以总和？',
        heading: '把可能含负数的原始得分变成全正且总和 100% 的权重，同时让 −∞ 精确归零、全程可导',
        body: '新手常问：算完缩放分数 [0.806, 0.492, 0.270]，直接各自除以总和不也能凑出 100% 吗，为什么非要多算一步指数 e^x？有三个硬原因：① 点积结果经常是负数（甚至整行加起来等于 0），数学上不能说“参考某个词 -20%”，而先取指数 e^x 可以把任何正负实数都变成严格大于 0 的正数；② 因果掩码填进来的 −∞ 在取指数后刚好变成 e^(−∞) = 0，不需要额外写特殊判断就能把未来词权重清零；③ 所有正数再除以总和 Σe^x，保证一行权重严格相加等于 100%（确保第 5 步混合 V 时数值尺度不失控），同时平滑拉开高分与低分的差距且处处可求导，方便训练阶段反向传回梯度。',
      },
      {
        tag: '右上角的灰色 −∞ 格子是怎么回事？',
        heading: '因果掩码（Causal Mask）把未来词权重彻底清零，兼顾推理不泄题与训练能并行',
        body: '点击第 0 行 "it" 右边的灰色格可以看到：处理第 1 词 "it" 时，"␣was" 和 "␣tired" 在右侧尚未出现，模型在 Softmax 之前直接把它们的得分改写为 −∞；因为数学上 e^(−∞) = 0，经 Softmax 后未来词的参考比重严格归零，"it" 只能 100% 看自己，"␣was" 只能看前 2 词（69.5% / 30.5%），只有最后一行 "␣tired" 看过了整句全部前文。',
      },
    ],
  },
  {
    id: 'stage-5-blend',
    badge: '步骤 5/8',
    heading: '按权重逐维混合 V：把前文语义真正写进当前词的向量里',
    lead: '1.1 节说过“按比重把前文的语义混合进当前词”，现在终于到了把这句话落成加减乘除的时刻！方法非常直白——把步骤 4 算出的百分比当成调色比例，去乘以步骤 3 算出的每个词的 V 向量，然后每个维度各自相加：',
    points: [
      {
        tag: '逐维看懂“语义融合”：就像按比例调颜料',
        heading: '4 个维度各自按 43.2% / 31.5% / 25.3% 加权求和，旧词特征直接改变当前词坐标',
        body: '看图中央对 "␣tired" 的 4 维逐项展开：三个词原本的 V 向量分别是 V("it") = [0.86, -0.04, 0.33, 1.00]、V("␣was") = [0.27, 0.75, -0.16, 0.90]、V("␣tired") = [0.20, 0.24, 0.05, 0.45]。把第 0 维按比重混合：0.432×0.86 + 0.315×0.27 + 0.253×0.20 = 0.51；同理算出第 1 维 0.28、第 2 维 0.10、第 3 维 0.83。对照右侧“混合前后对比”：孤立的 V("␣tired") 在 d0 和 d3 上原本只有 0.20 和 0.45，因为以高达 43.2% 的比重吸收了主语 "it"（d0=0.86, d3=1.00），混合后 d0 跃升到 0.51、d3 跃升到 0.83！它依然是一条 4 维向量，但坐标里已经实打实写入了「主语 it + 过去时 was」的语境信息。',
      },
      {
        tag: '切换顶部 Token 观察差异',
        heading: '第 1 词原封不动保留自己，越往后的词融合的前文信息越丰富',
        body: '试着点上方切换到第 1 词 "it"：因为左侧没有前文，它 100% 只混合自己，输出就是原本的 V("it") = [0.86, -0.04, 0.33, 1.00]；切到第 2 词 "␣was" 时，它以 69.5% 吸收 "it"、30.5% 保留自己，d0 立刻从 0.27 拉升到 0.68。写回数学公式，步骤 4 和步骤 5 合起来就是著名的 Scaled Dot-Product Attention：softmax(QKᵀ / √d_k + Mask) · V。',
      },
    ],
  },
  {
    id: 'stage-6-resnorm',
    badge: '步骤 6/8',
    heading: '多头并行、残差相加与 RMSNorm：看得更全，且叠几十层不算崩',
    lead: '单靠一组 Q/K/V 只能抓一种关系，而且如果把刚才算出的结果直接扔进几十层网络里连乘连加，数字很快就会越算越大或彻底失真。因此注意力输出之后，立刻衔接三项关键工程设计——多头融合、残差连接与归一化：',
    points: [
      {
        tag: '① 为什么需要多头注意力（Multi-Head Attention）？',
        heading: '把维度切分成多组独立头并行查不同线索，拼回后再乘 W_O 综合',
        body: '理解一句话往往同时需要多条线索：既要找主谓指代（谁累了），又要看动作时态（过去还是现在），还要抓固定搭配。如果只有 1 组注意力权重，很难兼顾。多头注意力把总维度（例如 4096 维）切分成 32 个或 64 个独立的头（每头 128 维），每个头拥有各自的小号 Wq、Wk、Wv 并行跑完步骤 3～5，最后把所有头的输出横向拼回 4096 维，再乘以输出融合矩阵 W_O，让不同头抓到的线索充分交叉汇总。',
      },
      {
        tag: '② 用真实数字看残差连接与 RMSNorm 怎么防止算崩',
        heading: '残差相加留住原稿，RMSNorm 除以均方根把膨胀的数值立刻拉回稳定刻度',
        body: '看图下半部分，我们默认选中了第 2 词 "␣was" 来演示：先把步骤 2 的原稿 X = [1.44, 0.44, 0.31, 1.80] 与步骤 5 的注意力输出 [0.68, 0.20, 0.18, 0.97] 逐维相加（残差连接 x + Attn(x)），得到 h′ = [2.12, 0.64, 0.49, 2.77]——就像改作文时保留原文只写批注，防止深层网络把词原本的意思洗丢。但你立刻能发现隐患：才叠 1 次，d3 就已经膨胀到 2.77，连叠 80 层数值肯定爆炸！于是归一化（现代大模型普遍用更轻量的 RMSNorm）出手：算出 4 个数的均方根 RMS = 1.79，把每个数同除以 1.79（再乘可学习缩放系数 γ），2.77 立刻被稳回 1.55（[1.18, 0.36, 0.27, 1.55]）。现代主流 Pre-LN 架构会在进入注意力和进入 FFN 之前各做一次归一化，既稳前向数值又让反向传播梯度畅通无阻。',
      },
    ],
  },
  {
    id: 'stage-7-ffn',
    badge: '步骤 7/8',
    heading: '前馈神经网络 FFN 与多层堆叠：逐词深加工，再像积木叠 N 层',
    lead: '经过步骤 3～6，词与词之间已经完成了信息交换。接下来进入单层 Transformer Block 的后半段：每个 Token 关起门来独立经过前馈神经网络（FFN）消化刚收集的线索；跑完这完整一层后，输入输出尺寸一模一样（仍是 3 Token × 4 维），于是整套结构可以一层接一层堆叠 32～96 层：',
    points: [
      {
        tag: 'FFN 里到底做了什么？',
        heading: '先升维展开匹配知识特征，经非线性激活筛选，再压回原维度并加上残差原稿',
        body: '如果说自注意力是“开会交换情报”，那 FFN 就是“散会后每个词回工位独立整理笔记”。它对每个 Token 分别做三步变换：先乘宽矩阵把维度大幅拉宽（经典 Transformer 升维 4 倍，如 4 → 16 维；现代 LLaMA / DeepSeek / Qwen 改用包含 Gate / Up / Down 三组矩阵的 SwiGLU，中间宽度约 8/3 倍即 ~2.67d，总参数与传统 4d 持平但效果更强）；再经非线性激活函数（GELU 或 SiLU 门控）保留命中的强特征、抑制无关信号；最后乘降维矩阵 W_down 压回原本的 4 维，同样加上残差原稿。FFN 的宽矩阵通常占了整网主体参数量，也被普遍认为存储了大量预训练学到的事实与语言模式——第 04 章的 Sparse MoE 正是把这块稠密 FFN 拆成多个专家按需激活。',
      },
      {
        tag: '为什么一定要叠几十层？浅层和深层各干什么？',
        heading: '尺寸 T × d 始终不变，逐层把字面词义提炼为深层语义与推理意图',
        body: '只跑 1 层，每个词只能做一次浅层关联。因为每一层进出张量形状完全相同（本例始终是 3 × 4），模型可以把相同的 Transformer Block 叠上 32、64 甚至 96 层：前几层通常优先捕捉词性、局部搭配与基础句法；中层逐步建立长距离指代与逻辑因果；最顶层则把整句意图提炼成直接服务于「预测下一个词」的高级语义表示。穿过全部 N 层后，还会过一道最终归一化（Final RMSNorm），再交给最后一步选词。',
      },
    ],
  },
  {
    id: 'stage-8-output',
    badge: '步骤 8/8',
    heading: '把向量变回文字：LM Head 全词表打分与 Temperature / Top-p 采样',
    lead: '穿过几十层网络后，模型手里依然是一张 3 Token × 4 维的数字表。现在到了最后一棒——怎么从这串数字里吐出人类能读懂的下一个词 "␣so"？调节下方采样温度试试，尤其点一下最后的 T = 2.0 看看为什么高温会胡言乱语：',
    points: [
      {
        tag: '为什么只取最后一行，而不是把 3 行合在一起？',
        heading: '因果掩码下只有末位 Token 看过了全部前文，经 LM Head 一次给 50,000 个候选词打分',
        body: '回顾步骤 4 的因果掩码矩阵：第 0 行只看过 "it"，第 1 行只看过 "it was"，只有最后一行 h_N("␣tired") 吸收了整句全部前文。模型取出这一条末位向量，经末层归一化后乘以输出投影矩阵 LM Head（形状 d × 词表大小，本例 4 × 50,000），相当于拿当前语义同时去和词表里 50,000 个候选词做点积打分，一次性算出全部候选词的原始得分（Logits）。',
      },
      {
        tag: '这里为什么又要做一次 Softmax？（整套 Transformer 里第 2 次出现）',
        heading: '把有正有负的 50,000 个原始分数（Logits）转成总和 100% 的选词概率分布',
        body: '留意一下：Softmax 在前向传播里一共出现了两次，每次解决的都是“把任意实数得分转成总和 100% 的正数分配”——第 4 步用来把词与词的匹配分变成混合 V 的参考比重；而这里第 8 步，LM Head 算出的 50,000 个 Logits 既有正数（"␣so" = +4.20）也有大量负数（"␣banana" = -1.90、长尾词平均 -10.0），既不能直接当成概率去抽签，也无法在训练时算交叉熵损失 −ln(P)。经过 Softmax（先算 e^z 全部变正，再除以全词表总和 Σe^z）后，50,000 个候选词才变成严格大于 0 且加起来等于 100% 的概率分布，让模型既能按概率采样选词，也能在训练期和标准答案对比算误差。',
      },
      {
        tag: '怎么从 50,000 个候选概率里选出下一个词？',
        heading: 'Temperature 在 Softmax 前调节分差，合理温度配 Top-p / Top-k 截断长尾防乱码',
        body: '在送进 Softmax 之前，可以先用采样温度 T 缩放得分（Logit ÷ T）：T = 0 是贪心解码，直接取 Logit 第 1 名，输出稳定可复现，但不会增加模型知识，也不能消除事实错误（幻觉）；T 过高（比如图中的 T = 2.0）会把分差压平，让数万个原本得分极低的长尾词在 Softmax 后累计占到 95.0%，极易抽出乱码或无关内容。因此工程上通常把 Temperature 放在合理区间（如 0.6～1.0），并配合 Top-p（核采样，只保留累计概率前 p 的头部候选）或 Top-k 截断长尾。选出 "␣so" 后拼回句尾变成 "it was tired so"，再循环生成下一个词。',
      },
      {
        tag: '衔接第 02 章 · 走完这 8 步，模型里究竟哪些数字是训练学出来的？',
        heading: '五类可学习参数矩阵共同构成大模型的“权重文件”',
        body: '回头盘点这 8 步里所有固定参与计算的参数表，正好归为五类：① 词嵌入表（步骤 1 的 Embedding）；② 各层注意力投影矩阵（步骤 3 的 Wq、Wk、Wv 与步骤 6 的 W_O）；③ 各层及末层归一化缩放参数（步骤 6、8 的 RMSNorm / LayerNorm 系数 γ）；④ 各层前馈网络矩阵（步骤 7 的 FFN，通常占总参数量主体）；⑤ 输出打分矩阵（步骤 8 的 LM Head，部分模型与 Embedding 共享权重）。模型刚建好时这些数字全是随机数，第 02 章将拆解它们如何通过预训练一步步学出语言与世界知识。',
      },
    ],
  },
];

const PIPELINE_OVERVIEW_STEPS = [
  { id: 'stage-1-embed', num: '01', label: 'BPE 分词与词嵌入' },
  { id: 'stage-2-pos', num: '02', label: '逐维加位置编码' },
  { id: 'stage-3-qkv', num: '03', label: '矩阵乘出 Q / K / V' },
  { id: 'stage-4-attn', num: '04', label: '因果注意力打分' },
  { id: 'stage-5-blend', num: '05', label: '按权重混合 V' },
  { id: 'stage-6-resnorm', num: '06', label: '多头、残差与归一化' },
  { id: 'stage-7-ffn', num: '07', label: 'FFN 与 N 层堆叠' },
  { id: 'stage-8-output', num: '08', label: 'LM Head 与采样选词' },
] as const;

const ASPECTS: AspectSpec[] = [
  {
    id: 'rnn-vs-transformer',
    code: '01',
    shortLabel: '为什么会有 Transformer',
    title: '从 RNN 传话失真，到自注意力直接查原话',
    lead: '想让电脑读懂一句话，最早的做法像“传话游戏”：从左到右一次读一个词，把读过的全塞进一条记忆往后传（这就是 RNN），结果传到句尾早就把句首忘得差不多了。Transformer 换了种思路——把前面每个词的原话都原封不动摆在桌面上，读到后面的词时，直接按比重参考相关前文的原话并混合进当前理解里（这就是自注意力）：',
    concepts: [
      {
        term: 'RNN（循环神经网络）—— 像传话游戏',
        desc: '从左到右一次只读一个词，全程只靠一条固定大小的记忆（隐藏状态 hₜ）一层层往后转述，句子一长早期信息就被覆盖衰减。',
      },
      {
        term: 'Self-Attention（自注意力）—— 像直接翻前文原话并按比例融合',
        desc: '单看「苹果」不知道是水果还是手机：在「咬了一口苹果」里重点参考「咬」（→ 水果），在「买了一台苹果」里重点参考「台」（→ 手机）。图里的弧线和百分比并不是真有一根绳子，而是表示两步动作：① 给前文每个词分配参考比重（如「动物」38%、「它」32%）；② 按这个比例把它们的含义混合进当前词里。',
      },
    ],
    insights: [
      {
        tag: '卡点 ① · 信息瓶颈',
        heading: '无论句子多长，RNN 只靠一条固定维度的向量记前文',
        body: '把一条 512 维的向量想象成固定大小的记事本：每读一个新词，就必须把旧笔记和新内容挤回同一页。句子一旦变长，句首「动物」的信息经过多步反复覆盖后所剩无几（图中颜色条直观示意了首词残留随步数衰减的趋势）。',
      },
      {
        tag: '卡点 ② · 梯度消失与无法并行',
        heading: '必须排队等前一步算完，训练纠错传不远，LSTM 也未消除根因',
        body: '因为 hₜ 必须等 hₜ₋₁ 算完，整句话只能排队串行算，浪费了 GPU 最擅长的并行矩阵算力。训练时从句尾反向追责纠错（BPTT），信号每退一步都要连乘权重矩阵与激活函数导数，句子一长就衰减到几乎为 0（梯度消失）。后来的 LSTM 和 GRU 引入门控机制显著缓解了中短距离遗忘，但仍受限于固定状态容量与串行时间步，无法大规模并行训练。',
      },
      {
        tag: '破局与代价 · 自注意力',
        heading: '直接按比重融合前文原话，不用转手且可并行；代价是长文开销按平方涨',
        body: '自注意力不再把整句话压成一条笔记，而是保留每个词的原始向量。读到「累了」时，直接把前面每个词翻出来算参考比重（给「动物」38%、「它」32%、无关词只给 4%），再按这个比例把它们的语义混合进来，模型立刻明白是「动物太累了」（点中「它」时右边显示「还未读到」，因为聊天模型是从左往右写的，写到「它」时还看不到句尾）。这种做法既打破排队又消除转述衰减，唯一的新代价是每个词都要和前面所有词两两算比重，序列长度 N 变长时计算量与显存按 O(N²) 增长——这正是第 03 章 FlashAttention 要解决的问题。',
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
        heading: '因果掩码让历史 K/V 永远不变；开启缓存后总计算量从 O(N³) 降至 O(N²)',
        body: '因为每个历史 Token 只看自己左侧的内容，所以 "it"、"␣was"、"␣tired" 一旦算完，它们的 K 和 V 绝不会因为后面新生成了 "␣so" 而改变，可以放心存进显存反复复用；而 Q 代表最新这一个 Token 发出的查询，每生成新词都会变，必须现算。没有缓存时，生成 N 个词需要逐轮重算全量注意力，总计算量高达 O(N³)；开启 KV Cache 后每步只需拿新 Q 扫描历史缓存，总计算量降至 O(N²)。当然，缓存的显存会随上下文变长线性膨胀——第 04 章的 GQA 与 MLA 正是为了压缩这部分显存。',
      },
      {
        tag: '为什么 API 输出单价通常是输入的 3～5 倍？',
        heading: 'Prefill 属于计算受限（一次算一批），Decode 属于显存带宽受限（每步只算 1 个）',
        body: '处理 1000 个输入 Token 时（Prefill），每层把权重从显存读入计算核心一次，就能用大矩阵乘法并行算完一整批，GPU 算力利用率极高（Compute-bound）；但生成输出时（Decode），必须知道第 1 个 Token 才能猜第 2 个，每生成 1 个新 Token，每层都要重新把整套权重和历史缓存从显存搬一遍，计算单元大部分时间在等数据搬运（Memory-Bandwidth-bound）。摊到单个 Token 上，输出占用的硬件时间远高于输入。',
      },
      {
        tag: '埋下第 07 章的伏笔 · 为什么 Agent 不能乱改系统提示词开头？',
        heading: '多轮对话可跨轮复用前缀缓存；只要开头改 1 个字，后面缓存全作废',
        body: '只要前后两轮请求的开头（工具定义、系统提示词、历史对话）逐字节一模一样，服务端就能跨轮直接复用已算好的 KV Cache（Prompt Cache），省下大量费用与等待时间。反过来，如果在系统提示词开头塞入每分钟都在变的当前时间，改动点之后的整段缓存都会失效重算——这就是第 07 章上下文工程极度强调前缀稳定的底层原因。',
      },
    ],
  },
  {
    id: 'position-rope',
    code: '04',
    shortLabel: '绝对位置编码与 RoPE',
    title: '为什么长文本改用相对旋转编码，它的长度外推边界在哪？',
    lead: '1.2 节步骤 2 留了一个问题：原始 Transformer 在输入端直接把绝对位置编号加到词向量上，为什么现代大模型几乎全换成了 RoPE？想象你在读长文：「猫追狗」出现在第 1 行还是第 100 行，意思一模一样——重点是「追」在「猫」后面 1 位（相对距离），而不是在全文第几个字。RoPE 就像拨钟表指针，让两个词按位置同步旋转——只要一起转过相同角度，它们之间的夹角就永远不变：',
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
        tag: 'RoPE 的核心巧思 · 像时钟指针一样多频率同步旋转',
        heading: 'K 和 Q 带着各自语义角同步旋转，求夹角时绝对位置自动相减归零',
        body: '观察右图：K(猫) 和 Q(追) 本身各有自己的语义方向（示意为 20° 和 55°，语义角差 35°）。RoPE 把向量每 2 维配成一组，像时钟的秒针、分针和时针一样分配快慢不同的旋转频率（高频分辨相邻几个词的精细距离，低频捕捉几千词之外的远距离关系），在算点积前按位置旋转 Q 和 K（V 不旋转，避免破坏语义特征）。无论整句平移到哪儿，两根指针同步转过相同偏移量，最终夹角始终是「语义角差 35° + 相对距离角 30° = 65°」，绝对位置相减抵消（数学上满足 ⟨R(mθ)q, R(nθ)k⟩ = qᵀ R((n−m)θ) k）。',
      },
      {
        tag: '破除常见误区 · 原生 RoPE 同样不能免训练直接外推',
        heading: '点到第 3500 位会看到提醒：当相对距离超出训练窗口时仍会失效',
        body: '不少科普误以为“用了 RoPE 就能直接推理任意长度”，这是不对的。虽然相邻两词（如第 3500 位与第 3501 位，相对距离仍为 1）的局部关系不变，但在 3500 长度的文档里，后半段 Token 必须回看句首（相对距离 m − n 达到 2500～3500，超出 2048 训练窗），此时低频维度遇到了训练期从未见过的相对旋转角，困惑度依然会崩。工程上把模型从 4K/8K 扩展到 128K 乃至百万上下文，靠的是位置插值（PI，把索引压缩回训练区间）或 NTK-aware / YaRN（只拉伸低频、保住高频局部精度）再配合长文本微调。',
      },
    ],
  },
  {
    id: 'encoder-decoder-split',
    code: '05',
    shortLabel: '为什么全是 Decoder-only',
    title: '从 BERT、T5 到 GPT，同一套架构为何分出三条路？',
    lead: '学到这里，你已经知道大模型写字时「只能看左边、不能偷看右边」（因果掩码）。其实早年 Transformer 衍生出的 BERT、T5 和今天的 GPT / DeepSeek，最核心的区别特别生活化——就是「做完形填空（左右都能看 = 双向）」和「从左到右写作文（只能看左边 = 单向）」的区别：',
    concepts: [
      {
        term: '什么是「双向」（Encoder 编码器）？—— 像做完形填空',
        desc: '比如试卷上已经印好完整一句「他去银行 [___] 了一笔钱」。要猜空格里填什么，你既看左边的「去银行」，也看右边的「了一笔钱」——左边和右边的线索同时用，就叫双向。这种结构特别擅长读懂全文意思，但不适合从头写长文。',
      },
      {
        term: '什么是「单向」（Decoder 解码器）？—— 像从左到右写作文',
        desc: '比如你正在写「他去银行 ___」，右边的字根本还没写出来！每写一个新词，只能看左边已经写好的前文（右边全部屏蔽，即因果掩码），这就叫单向。这种结构天生适合一路往下接龙生成回答。',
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
        body: '通过上三角因果掩码，Decoder-only 把翻译、问答、摘要、写代码全都统一成了“根据前文预测下一个 Token”。顺带解开一个常见疑问：既然生成时只能逐词串行，为什么训练时却能整句并行？因为训练时整段标准答案已知（Teacher Forcing），只要在注意力矩阵上三角填上 −∞ 防止每个位置偷看右边，第 0 位猜 "cat"、第 1 位猜 "is"、第 2 位猜 "tired" 就能在同一次矩阵前向里并行算完。全部参数集中在一套结构里，又天然适配推理期 KV Cache 复用，最终在规模化竞赛中胜出。',
      },
    ],
  },
];

export function L01TransformerView() {
  const [rnnStep, setRnnStep] = useState<number>(7);
  const [isPlayingRnn, setIsPlayingRnn] = useState<boolean>(false);
  const [endingMode, setEndingMode] = useState<L01EndingMode>('tired');
  const [attnFocusIdx, setAttnFocusIdx] = useState<number>(7);
  const [qkvToken, setQkvToken] = useState<0 | 1 | 2>(0);
  const [qkvMatrix, setQkvMatrix] = useState<QkvMatrixKind>('Q');
  const [qkvCol, setQkvCol] = useState<0 | 1 | 2 | 3>(0);
  const [selectedToken, setSelectedToken] = useState<0 | 1 | 2>(2);
  const [selectedCol, setSelectedCol] = useState<0 | 1 | 2>(0);
  const [resNormToken, setResNormToken] = useState<0 | 1 | 2>(1);
  const [temperature, setTemperature] = useState<0 | 0.5 | 1 | 2>(1);
  const [kvStep, setKvStep] = useState<KvCacheStep>(2);
  const [kvCacheEnabled, setKvCacheEnabled] = useState<boolean>(true);
  const [offset, setOffset] = useState<0 | 100 | 3500>(100);
  const [arch, setArch] = useState<ArchRouteId>('decoder');

  const formatVec = (vec: readonly number[], digits = 2) =>
    `[${vec.map((v) => v.toFixed(digits)).join(', ')}]`;

  const inspectInStep3 = (tok: 0 | 1 | 2, kind: QkvMatrixKind) => {
    setQkvToken(tok);
    setQkvMatrix(kind);
    setQkvCol(0);
    const el = document.getElementById('stage-3-qkv');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToStage = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
          。这一章按「遇到什么卡点 → 引入什么机制 → 又带来什么新问题」的因果顺序展开，从上到下一口气读通：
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
                  <span>{isPlayingRnn ? '暂停演示' : '演示 RNN 逐词传话'}</span>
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

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  换一个句尾试试：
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
                          setAttnFocusIdx(7);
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
            <p className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
              怎么看这张图：下方每个词上面的柱子和百分比，代表模型理解当前词时“参考了对方多少原话”。点右边切换句尾，看理解「累了」时主要参考「动物」(38%)，换成「宽了」立刻改为参考「马路」(40%)。
            </p>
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
      />

      {/* 1.2 Transformer Complete Forward Pass (8 Granular End-to-End Steps) */}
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
              前向计算全流程（8 步拆解）
            </h2>
            <p
              className="text-[15.5px] font-semibold leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              一句文本 "it was tired" 如何一步步算出下一个 Token？
            </p>
            <p
              className="text-[15px] leading-[1.85]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              知道了自注意力为什么取代 RNN，接下来我们把整趟推理过程拆成 <strong>8 个独立步骤</strong>，用同一组可手算核验的数字从头贯通到底：给模型输入 <code className="font-mono-num">"it was tired"</code>，看它如何一步不跳地算出矩阵乘法、注意力百分比、语义混合与归一化，最终吐出下一个 Token <code className="font-mono-num">"␣so"</code>。（模型读入输入并算出输出概率的整趟计算，称为一次<strong>前向传播 / Forward Pass</strong>。）
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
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
                <span className="leading-snug">{st.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          {TRANSFORMER_PIPELINE_STAGES.map((stage) => {
            const renderStageFigure = () => {
              if (stage.id === 'stage-1-embed') {
                return (
                  <div className="surface-outer p-3 sm:p-5">
                    <div className="book-figure-canvas w-full">
                      <TransformerInputPipelineSvg />
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-2-pos') {
                return (
                  <div className="surface-outer p-3 sm:p-5">
                    <div className="book-figure-canvas w-full">
                      <Step2PositionAddSvg />
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-3-qkv') {
                return (
                  <div className="surface-outer flex flex-col gap-3.5 p-3 sm:p-5">
                    <div
                      className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-xs font-medium"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          选择词：
                        </span>
                        {(
                          [
                            { idx: 0, label: '第 1 词 "it"' },
                            { idx: 1, label: '第 2 词 "was"' },
                            { idx: 2, label: '第 3 词 "tired"' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.idx}
                            type="button"
                            onClick={() => setQkvToken(item.idx)}
                            className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor:
                                qkvToken === item.idx
                                  ? 'var(--color-tab-active-bg)'
                                  : 'var(--color-bg-surface)',
                              color:
                                qkvToken === item.idx
                                  ? 'var(--color-tab-active-text)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-xs font-medium"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          乘哪张权重表：
                        </span>
                        <div
                          className="inline-flex flex-wrap items-center gap-1 rounded-full p-0.5"
                          style={{ backgroundColor: 'var(--color-tab-track)' }}
                        >
                          {(
                            [
                              { kind: 'Q', label: '× Wq（算查询 Q）' },
                              { kind: 'K', label: '× Wk（算索引 K）' },
                              { kind: 'V', label: '× Wv（算内容 V）' },
                            ] as const
                          ).map((item) => {
                            const active = qkvMatrix === item.kind;
                            return (
                              <button
                                key={item.kind}
                                type="button"
                                onClick={() => setQkvMatrix(item.kind)}
                                className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                                style={{
                                  backgroundColor: active
                                    ? 'var(--color-tab-active-bg)'
                                    : 'transparent',
                                  color: active
                                    ? 'var(--color-tab-active-text)'
                                    : 'var(--color-text-secondary)',
                                }}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="book-figure-canvas w-full">
                      <Step3QkvMatmulSvg
                        tokenIdx={qkvToken}
                        matrixKind={qkvMatrix}
                        colIdx={qkvCol}
                        onSelectCol={setQkvCol}
                      />
                    </div>
                    {/* Complete 3×3 Q/K/V Ledger — Click any row to verify its multiplication above */}
                    <div
                      className="rounded-2xl px-4 py-3"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className="text-xs font-bold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          第 3 步汇总账本：3 个词算出的全部 Q / K / V 数值（第 4、5 步直接引用下表）
                        </span>
                        <span
                          className="text-[11px]"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          点击任意一行，立即加载到上方展开乘法过程
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                        {(
                          [
                            {
                              kind: 'Q' as const,
                              title: 'Q 矩阵（X × Wq · 查询）',
                              rows: L01_FORWARD_TRACE.q,
                              tone: 'var(--color-accent)',
                              soft: 'var(--color-accent-soft)',
                            },
                            {
                              kind: 'K' as const,
                              title: 'K 矩阵（X × Wk · 索引）',
                              rows: L01_FORWARD_TRACE.k,
                              tone: 'var(--color-signal)',
                              soft: 'var(--color-signal-soft)',
                            },
                            {
                              kind: 'V' as const,
                              title: 'V 矩阵（X × Wv · 内容）',
                              rows: L01_FORWARD_TRACE.v,
                              tone: 'var(--color-success)',
                              soft: 'var(--color-success-soft)',
                            },
                          ] as const
                        ).map((group) => (
                          <div
                            key={group.kind}
                            className="space-y-1 rounded-xl p-2.5"
                            style={{ backgroundColor: 'var(--color-bg-surface)' }}
                          >
                            <div
                              className="px-1.5 text-[11px] font-bold"
                              style={{ color: group.tone }}
                            >
                              {group.title}
                            </div>
                            {L01_FORWARD_TRACE.tokens.map((tok, ti) => {
                              const active = qkvMatrix === group.kind && qkvToken === ti;
                              return (
                                <button
                                  key={`${group.kind}-${tok}`}
                                  type="button"
                                  onClick={() => {
                                    setQkvMatrix(group.kind);
                                    setQkvToken(ti as 0 | 1 | 2);
                                  }}
                                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[var(--color-bg-hover)]"
                                  style={{
                                    backgroundColor: active ? group.soft : 'transparent',
                                  }}
                                >
                                  <span
                                    className="font-mono-num text-[11px] font-bold"
                                    style={{
                                      color: active ? group.tone : 'var(--color-text-secondary)',
                                    }}
                                  >
                                    {group.kind}("{tok}")
                                  </span>
                                  <span
                                    className="font-mono-num text-[11px] font-semibold"
                                    style={{
                                      color: active ? group.tone : 'var(--color-text-primary)',
                                    }}
                                  >
                                    {formatVec(group.rows[ti])}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-4-attn') {
                const rowTok = L01_FORWARD_TRACE.tokens[selectedToken];
                const colTok = L01_FORWARD_TRACE.tokens[selectedCol];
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
                        选一个当前正在处理的词（也可直接点下方 3×3 矩阵里的任意格子）：
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(
                          [
                            { idx: 0, label: '第 1 词 "it"（只看自己）' },
                            { idx: 1, label: '第 2 词 "was"（看前 2 词）' },
                            { idx: 2, label: '第 3 词 "tired"（看全句）' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.idx}
                            type="button"
                            onClick={() => {
                              setSelectedToken(item.idx);
                              setSelectedCol(0);
                            }}
                            className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor:
                                selectedToken === item.idx
                                  ? 'var(--color-tab-active-bg)'
                                  : 'var(--color-bg-surface)',
                              color:
                                selectedToken === item.idx
                                  ? 'var(--color-tab-active-text)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="book-figure-canvas w-full">
                      <Step4CausalAttentionSvg
                        selectedToken={selectedToken}
                        selectedCol={selectedCol}
                        onSelectCell={(r, c) => {
                          setSelectedToken(r);
                          setSelectedCol(c);
                        }}
                      />
                    </div>
                    {/* Provenance bar for Step 4 Q & K */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <span
                        className="text-[11.5px]"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <strong style={{ color: 'var(--color-text-primary)' }}>数字来源：</strong>
                        上方点积所用的 <code className="font-mono-num">Q("{rowTok}")</code> 与{' '}
                        <code className="font-mono-num">K("{colTok}")</code> 均来自第 3 步矩阵乘法结果。
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => inspectInStep3(selectedToken, 'Q')}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{
                            backgroundColor: 'var(--color-accent-soft)',
                            color: 'var(--color-accent)',
                          }}
                        >
                          回第 3 步验算 Q("{rowTok}") ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => inspectInStep3(selectedCol, 'K')}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{
                            backgroundColor: 'var(--color-signal-soft)',
                            color: 'var(--color-signal)',
                          }}
                        >
                          回第 3 步验算 K("{colTok}") ↑
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-5-blend') {
                const tok = L01_FORWARD_TRACE.tokens[selectedToken];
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
                        切换查看哪个词的语义混合结果（权重直接承接第 4 步）：
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(
                          [
                            { idx: 0, label: '第 1 词 "it"（100% 自己）' },
                            { idx: 1, label: '第 2 词 "was"（混前 2 词）' },
                            { idx: 2, label: '第 3 词 "tired"（混全句）' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.idx}
                            type="button"
                            onClick={() => setSelectedToken(item.idx)}
                            className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor:
                                selectedToken === item.idx
                                  ? 'var(--color-tab-active-bg)'
                                  : 'var(--color-bg-surface)',
                              color:
                                selectedToken === item.idx
                                  ? 'var(--color-tab-active-text)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="book-figure-canvas w-full">
                      <Step5BlendVSvg selectedToken={selectedToken} />
                    </div>
                    {/* Provenance bar for Step 5 Weights & V */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <span
                        className="text-[11.5px]"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <strong style={{ color: 'var(--color-text-primary)' }}>数字来源：</strong>
                        左侧百分比取自第 4 步矩阵第 {selectedToken + 1} 行，3 条 <code className="font-mono-num">V</code> 向量均来自第 3 步 <code className="font-mono-num">X × Wv</code>。
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => scrollToStage('stage-4-attn')}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{
                            backgroundColor: 'var(--color-accent-soft)',
                            color: 'var(--color-accent)',
                          }}
                        >
                          看第 4 步权重 ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => inspectInStep3(selectedToken, 'V')}
                          className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{
                            backgroundColor: 'var(--color-success-soft)',
                            color: 'var(--color-success)',
                          }}
                        >
                          回第 3 步验算 V("{tok}") ↑
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-6-resnorm') {
                const tok = L01_FORWARD_TRACE.tokens[resNormToken];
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
                        用哪个词的真实数字演示「残差相加 + RMSNorm 刻度校准」：
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(
                          [
                            { idx: 0, label: '第 1 词 "it"' },
                            { idx: 1, label: '第 2 词 "was"（2.77→1.55）' },
                            { idx: 2, label: '第 3 词 "tired"' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.idx}
                            type="button"
                            onClick={() => setResNormToken(item.idx)}
                            className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor:
                                resNormToken === item.idx
                                  ? 'var(--color-tab-active-bg)'
                                  : 'var(--color-bg-surface)',
                              color:
                                resNormToken === item.idx
                                  ? 'var(--color-tab-active-text)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {/* Full Step 1 → Step 6 Numeric Relay Strip for Selected Word */}
                    <div
                      className="rounded-2xl px-3.5 py-2.5"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className="text-[11.5px] font-bold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          "{tok}" 从第 1 步到第 6 步的数字接力账本（点击任意来源卡可跳回核对）：
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                        <button
                          type="button"
                          onClick={() => scrollToStage('stage-1-embed')}
                          className="flex flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{ backgroundColor: 'var(--color-bg-surface)' }}
                        >
                          <span className="text-[10.5px] font-bold" style={{ color: 'var(--color-text-muted)' }}>
                            第 1 步 · 词向量 Emb ↑
                          </span>
                          <span className="font-mono-num text-[11px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            {formatVec(L01_FORWARD_TRACE.emb[resNormToken], 1)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToStage('stage-2-pos')}
                          className="flex flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{ backgroundColor: 'var(--color-signal-soft)' }}
                        >
                          <span className="text-[10.5px] font-bold" style={{ color: 'var(--color-signal)' }}>
                            第 2 步 · 原稿 X (Emb+PE) ↑
                          </span>
                          <span className="font-mono-num text-[11px] font-bold" style={{ color: 'var(--color-signal)' }}>
                            {formatVec(L01_FORWARD_TRACE.x[resNormToken])}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedToken(resNormToken);
                            scrollToStage('stage-5-blend');
                          }}
                          className="flex flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--color-bg-hover)]"
                          style={{ backgroundColor: 'var(--color-accent-soft)' }}
                        >
                          <span className="text-[10.5px] font-bold" style={{ color: 'var(--color-accent)' }}>
                            第 5 步 · 注意力输出 Attn ↑
                          </span>
                          <span className="font-mono-num text-[11px] font-bold" style={{ color: 'var(--color-accent)' }}>
                            {formatVec(L01_FORWARD_TRACE.attnOut[resNormToken])}
                          </span>
                        </button>
                        <div
                          className="flex flex-col gap-0.5 rounded-xl px-3 py-2 text-left"
                          style={{ backgroundColor: 'var(--color-success-soft)' }}
                        >
                          <span className="text-[10.5px] font-bold" style={{ color: 'var(--color-success)' }}>
                            第 6 步 · 残差相加 → RMSNorm
                          </span>
                          <span className="font-mono-num text-[11px] font-bold" style={{ color: 'var(--color-success)' }}>
                            {formatVec(L01_FORWARD_TRACE.rmsNorm[resNormToken])}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="book-figure-canvas w-full">
                      <Step6MultiHeadResidualSvg selectedToken={resNormToken} />
                    </div>
                  </div>
                );
              }
              if (stage.id === 'stage-7-ffn') {
                return (
                  <div className="surface-outer p-3 sm:p-5">
                    <div className="book-figure-canvas w-full">
                      <Step7FfnAndStackSvg />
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
                      试试不同采样温度（点最后一个看看为什么高温会出乱码）：
                    </span>
                    <div
                      className="inline-flex flex-wrap items-center gap-1 rounded-full p-0.5"
                      style={{ backgroundColor: 'var(--color-tab-track)' }}
                    >
                      {(
                        [
                          { t: 0, label: 'T=0.0 · 永远选第1名' },
                          { t: 0.5, label: 'T=0.5 · 偏稳重' },
                          { t: 1, label: 'T=1.0 · 标准' },
                          { t: 2, label: 'T=2.0 · 过高看乱码' },
                        ] as const
                      ).map((item) => {
                        const active = temperature === item.t;
                        return (
                          <button
                            key={item.t}
                            type="button"
                            onClick={() => setTemperature(item.t)}
                            className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor: active
                                ? 'var(--color-tab-active-bg)'
                                : 'transparent',
                              color: active
                                ? 'var(--color-tab-active-text)'
                                : 'var(--color-text-secondary)',
                            }}
                          >
                            {item.label}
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
                      { id: 0, label: '读入输入 (Prefill)' },
                      { id: 1, label: '写出第1词 "so"' },
                      { id: 2, label: '写出第2词 "it"' },
                      { id: 3, label: '写出第3词 "slept"' },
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
                      { val: true, label: '开启缓存（真实做法）' },
                      { val: false, label: '关掉缓存（看看多慢）' },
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
              怎么看这张图：先切到「写出第 3 词」，再把右侧切到「关掉缓存」，对比开启缓存只算 1 个新 Token 和关闭缓存全量重算 6 个 Token 的区别。
            </p>
          </div>
        }
        figure={<KvCachePrefillDecodeSvg step={kvStep} kvCacheEnabled={kvCacheEnabled} />}
        insights={s3.insights}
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
              <div className="flex flex-wrap items-center gap-1.5">
                {([0, 100, 3500] as const).map((off) => (
                  <button
                    key={off}
                    type="button"
                    onClick={() => setOffset(off)}
                    className="rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: offset === off ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                      color: offset === off ? '#ffffff' : 'var(--color-text-secondary)',
                    }}
                  >
                    {off === 0 ? '放在开头（第 0 位）' : off === 100 ? '放在文中（第 100 位）' : '超出训练上限（第 3500 位）'}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
              怎么看这张图：依次点第 0 位 → 第 100 位 → 第 3500 位，看左侧绝对编码数字全变，右侧两根指针同步旋转夹角仍稳在 65°，以及超限时的真实边界。
            </p>
          </div>
        }
        figure={<PositionRopeSvg offset={offset} />}
        insights={s4.insights}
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
                切换三条架构路线，看左侧可见矩阵与右侧信息流向：
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'encoder', label: '只读懂全文 (BERT · 检索/分类)' },
                    { id: 'enc-dec', label: '先读再翻译 (T5 · 翻译/摘要)' },
                    { id: 'decoder', label: '看前文逐词续写 (GPT / DeepSeek)' },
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
      />
    </div>
  );
}
