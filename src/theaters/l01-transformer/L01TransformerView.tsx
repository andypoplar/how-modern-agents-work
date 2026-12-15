import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  ArchitectureSplitSvg,
  Attention7StepsSvg,
  L01_EXAMPLE_WORDS,
  PositionRopeSvg,
  RnnVsTransformerSvg,
  type ArchRouteId,
  type L01AspectId,
  type Step7Mode,
} from './L01TransformerSvgs';

interface PanelContent {
  title: string;
  lead: string;
  insights: { tag: string; heading: string; body: string }[];
  details: SourceDetailItem[];
  formula: string;
}

interface AspectSpec extends PanelContent {
  id: L01AspectId;
  code: string;
  shortLabel: string;
}

/** Per-step synchronized right-panel content for Tab 02 (Steps 1..7) */
const ATTENTION_STEP_PANELS: Record<number, PanelContent> = {
  1: {
    title: 'Step 1 · 文本切分（子词 BPE）：把原句切成 Token',
    lead: 'BPE 全称 Byte Pair Encoding（字节对编码），最初是 1994 年的数据压缩算法：按语料频率反复合并最常相邻的字符/字节对，自动产出「高频保整词、低频拆词根」的子词词表。',
    insights: [
      {
        tag: '什么是子词 BPE',
        heading: '兼顾词表大小与序列长度：为什么既不按字符切也不按整词切？',
        body: '词表条目直接决定「入口 Embedding 表行数」与「出口预测打分的候选数」。按字符切会把序列拉长数倍（Attention 计算量按平方暴涨）；按整词切（run / runs / running、代码变量名与多语言各占一行）会把词表撑破百万行、拖垮两张矩阵并无法处理新词。子词 BPE 靠词频合并把词表控在 5 万～15 万行，高频保整词、低频拆词根。',
      },
      {
        tag: '无损还原与字节兜底',
        heading: '空格随词保留确保可逆，256 字节保证永不报未知词错',
        body: 'Byte-level BPE 把空格合并到后一词开头（如 "␣was"），解码还原文本零损失；底层同时预置全部 256 个原始字节，生僻字（如「龘」）最多退化为 UTF-8 字节序列 [0xE9, 0xBE, 0x98]。',
      },
      {
        tag: '切分 vs 理解与成本',
        heading: '能不能切分看算法，能不能理解看训练语料覆盖',
        body: '「龘」退化为 3 字节、「AIGC」拆成 ["AI", "GC"]，都能正常切分，但模型未必掌握其专有语义。英文语料占比高的模型处理中文常拆出更多 Token，直接增加上下文占用与 API 费用。',
      },
    ],
    details: [
      {
        heading: '合并规则表是怎么训练出来的？',
        detail: '先将语料拆为单字节，统计所有相邻字节对频次，把最高频一对合并成新符号并记入规则表；不断重复直至达到目标词表大小。推理分词时严格按训练得出的优先级顺序依次合并。',
      },
      {
        heading: '主流大模型的词表规模参考',
        detail: 'GPT-2 约 50K、GPT-4（cl100k）约 100K、GPT-4o / DeepSeek-V3 / Qwen 约 128K～200K。词表更大可减少中文与代码的 Token 数（压缩率更高），但 Embedding 表与输出层参数也会同步增大。',
      },
    ],
    formula: 'Raw Text  →  Byte-level BPE (256 base bytes + learned merges)  →  Subword Tokens',
  },
  2: {
    title: 'Step 2 · 词表查号：把每个 Token 映射为整数 ID',
    lead: '训练完成后词表固定为一张只读字典，每个 Token 对应唯一整数编号，将文本正式转成神经网络可索引的数字序列。',
    insights: [
      {
        tag: 'ID 的本质',
        heading: 'ID 只是行号，不能直接当数值送进网络计算',
        body: '1234（"it"）与 1235 在语义上毫无关联；若直接拿 4401 和 892 做运算，模型会误以为 "␣tired" 是 "␣was" 的 5 倍大。ID 唯一的作用是在下一步去 Embedding 表里按行号取出对应向量。',
      },
      {
        tag: '固定词表边界',
        heading: '词表与模型权重强绑定，训练后不可随意改动',
        body: '每个 ID 绑定了 Embedding 矩阵中的固定一行与输出层中的固定一列，因此换模型必须同步切换对应的 Tokenizer。',
      },
      {
        tag: '特殊控制 Token',
        heading: '词表同时预留系统边界与工具调用控制符',
        body: '除了普通文字，词表还内置如对话起始/结束符、思考链标记（<think>）与原生工具调用特殊 Token，供后训练协议使用。',
      },
    ],
    details: [
      {
        heading: '为什么词表大小会影响推理速度与显存？',
        detail: '最后一层预测下一个词时，需要把隐藏向量乘以「维度 × 词表大小」的输出矩阵再做 Softmax；词表越大，最后一步线性投影计算量也越大。',
      },
    ],
    formula: 'vocab["it"] = 1234,  vocab["␣was"] = 892,  vocab["␣tired"] = 4401  →  [1234, 892, 4401]',
  },
  3: {
    title: 'Step 3 · 查 Embedding 表：整数 ID 变成稠密词向量',
    lead: '用 Token ID 按行查询 Embedding 参数矩阵，把离散编号转化为高维连续向量，让语义相似的词在向量空间里彼此靠近。',
    insights: [
      {
        tag: '查表即取行',
        heading: 'Embedding 表里的数值不是人工设定的，全由训练学出',
        body: '矩阵形状为「词表大小 × 隐藏维度」（图中简化为 4 维，真实大模型常为 4096～12288 维）。没有人工规定 d0、d1 分别代表什么含义——训练前全是随机数，靠海量语料梯度下降自动把语义相近的词推向相近向量方向。',
      },
      {
        tag: '此时的局限',
        heading: '每个词向量目前仍是孤立且静态的',
        body: '刚查出来的 "it" 向量在任何句子里都完全相同，还不知道当前上下文里它指代的是 "animal" 还是 "car"，也还不知道词序先后。',
      },
      {
        tag: '张量形状',
        heading: '整句话变成「词数 × 维度」二维矩阵',
        body: '3 个 Token 经查表后变成 3×4 矩阵，后续所有 Transformer 层都会保持这个形状向前传递并逐层注入上下文语义。',
      },
    ],
    details: [
      {
        heading: 'Embedding 参数占比有多大？',
        detail: '以 128K 词表 × 4096 维为例，仅输入 Embedding 矩阵就有约 5.2 亿参数（FP16 约 1GB）；小模型常让输入 Embedding 与输出 LM Head 共享权重（Weight Tying）以省参数。',
      },
    ],
    formula: 'X = EmbeddingMatrix[token_ids]   // shape: [seq_len, d_model]',
  },
  4: {
    title: 'Step 4 · 注入位置信息：让无序集合分清词序',
    lead: 'Self-Attention 本身对输入顺序不敏感，「猫追狗」与「狗追猫」在未加位置信号前点积完全相同，必须显式写入位置编码。',
    insights: [
      {
        tag: '为什么不直接加 0, 1, 2',
        heading: '直接加整数会失效且淹没词义向量',
        body: '座位 0 加 0 等于没写位置；句子到几百上千词时，巨大整数值会把 0.2、−0.5 量级的词义彻底淹没。用不同频率的 sin/cos 可把任意位置唯一映射到 [-1, 1]。',
      },
      {
        tag: '混在一起怎么分辨',
        heading: '模型不会把位置拆回独立向量，而是靠一致性在训练中自动利用',
        body: '词义与位置相加后会一起乘以 Wq / Wk。我们不需要人为设计“如何解析位置”，只要同一位置始终产生一致编码，训练为了区分「猫追狗」与「狗追猫」压低 Loss，Wq / Wk 自然会学会在点积方向中利用这份位置差异。',
      },
      {
        tag: '现代演进：RoPE',
        heading: '现代大模型改在 Step 5 旋转 Q/K 编码相对距离',
        body: '直接相加把经验绑死了绝对编号，超长文本外推易失配；LLaMA、DeepSeek 等现代模型改为在投影出 Q、K 后做 RoPE 旋转（详见 Tab 03）。',
      },
    ],
    details: [
      {
        heading: '多频率成对 sin/cos 公式（快频 + 慢频）',
        detail: 'PE(pos, 2i) = sin(pos / 10000^(2i/d))，PE(pos, 2i+1) = cos(pos / 10000^(2i/d))。d=4 时前两维快频每步转 1 rad、后两维慢频每步转 0.01 rad，多频率组合保证任意位置编码唯一且不会周期撞车。',
      },
    ],
    formula: 'X_pos = Embedding(token) + PE(pos)   // 原始绝对位置方案；现代改用 RoPE',
  },
  5: {
    title: 'Step 5 · 生成 Q、K、V：同一词向量投影出三种角色',
    lead: '一条词向量无法同时承担“发问、被检索、交内容”三项职责，因此分别乘以三组训练权重矩阵 Wq、Wk、Wv 投影出 Q、K、V。',
    insights: [
      {
        tag: '三副滤镜而非拆分',
        heading: '同一词向量经 Wq / Wk / Wv 投影出三个独立视角',
        body: '结合本例：Q（"it"）表达“我在找什么状态”；K（"␣tired"）亮出检索标签“我是一种状态词”；V（"␣tired"）则是在被选中后实际交付的语义内容「疲惫」。K 负责匹配，V 负责传值，两者解耦。',
      },
      {
        tag: '为什么 Wq ≠ Wk',
        heading: '共用矩阵会让每个词永远最关注自己',
        body: '若 Wq = Wk，则 Q = K，任何词与自身的点积 Q·Q 永远占优，注意力权重会塌缩在对角线上，无法有效关联其他词。',
      },
      {
        tag: '参数主体所在',
        heading: '大模型的百亿参数主要就存放在这类权重矩阵里',
        body: 'Wq、Wk、Wv 与 FFN 矩阵在预训练中经百万次梯度更新，逐渐学会把语法、指代和语义角色投影到不同子空间。',
      },
    ],
    details: [
      {
        heading: '现代大模型中 RoPE 是在这一步之后介入的',
        detail: '在 LLaMA、DeepSeek、Qwen 等现代架构中，词向量不再在 Step 4 做位置加法，而是在 Step 5 线性投影出 Q、K、V 之后，直接对 Q 和 K 按位置执行 RoPE 二维旋转，V 保持不旋转以保留纯净语义。',
      },
      {
        heading: 'K 和 V 为什么要拆开？',
        detail: '“用来被搜到的标签”（例如「tired 是一种状态」）与“被选中后要融合进目标词的内容”（「疲惫的具体语义」）并不是同一份信息，拆开能让匹配与传递解耦。',
      },
    ],
    formula: 'Q = X · Wq,   K = X · Wk,   V = X · Wv   (Wq ≠ Wk ≠ Wv)',
  },
  6: {
    title: 'Step 6 · 计算注意力权重：3 步算出 31.8% 怎么来的',
    lead: '每一个注意力权重（例如 Q:it 对 K:it 的 31.8%），都不是凭空来的，而是严格经过「① 向量点积 → ② 除以 √d 缩放 → ③ 整行 Softmax 归一化」三步算出的。',
    insights: [
      {
        tag: '第 1 步 · 向量点积 (Q · K)',
        heading: '把两个向量对应位相乘再相加，衡量方向有多一致',
        body: '以 (Q:it, K:it) 为例：0.8×0.3 + 0.6×0.9 + 0.1×(−0.1) + (−0.2)×0.5 = 0.67；同理算出 it 对 was 得 0.44、对 tired 得 1.12。GPU 会用一次矩阵乘法 Q·Kᵀ 把 9 个格子同时算完。',
      },
      {
        tag: '第 2 步 · 除以 √d 缩放',
        heading: '同除一个数为何会改结果？因为 Softmax 看的是「差值」而非比值',
        body: '普通求比例同除 8 确实不变，但 Softmax 先算 e^x，两词倍数是 e^(a−b)。例：d=64 时得分 [24, 16, 8]，24 与 16 差值达 8 → e^8 ≈ 2981 倍，直接过饱和成 [99.97%, 0.03%, 0%]（梯度归零学不动）；同除 √64(8) 变 [3, 2, 1] 后差值缩到 1 → e^1 ≈ 2.72 倍，权重回到 [66.5%, 24.5%, 9.0%]。',
      },
      {
        tag: '第 3 步 · 整行 Softmax',
        heading: '对整行取 e^x 再除以总和，压成和为 100% 的权重',
        body: '先算指数 e^0.335 = 1.398、e^0.220 = 1.246、e^0.560 = 1.751，总和 4.395；再用 1.398 ÷ 4.395 = 31.8%。因为依赖整行总和，所以 31.8% 既取决于自己，也取决于同句其他词的得分。',
      },
    ],
    details: [
      {
        heading: '双向注意力 vs 生成模型的因果掩码',
        detail: '本步演示的是双向注意力（Encoder 视角，所以 "it" 能关注到后面的 "tired"）；在 GPT / Claude / DeepSeek 等 Decoder-only 生成模型中，会在第 3 步 Softmax 之前把矩阵右上角未来位置设为 −∞（e^(−∞)=0），只允许关注左侧历史词（详见 Tab 04）。',
      },
    ],
    formula: '① score = Q·Kᵀ   →   ② scaled = score / √d   →   ③ weight = e^scaled / Σe^scaled',
  },
  7: {
    title: 'Step 7 · 加权融合 V、多头多层堆叠与最终输出',
    lead: '用第 6 步算出的注意力权重对所有词的 V 加权求和，得到融合上下文的新词向量；再通过多头并行与 FFN 堆叠 N 层，按任务分叉为「预测下词」或「Pooling 句向量」。',
    insights: [
      {
        tag: '加权求和 V（不是取最大值）',
        heading: '权重(3词×3词) × V(3词×4维) = 新向量(3词×4维)',
        body: '第 6 步输出的是「混合配方表」，绝不是只挑每行最大词。以 "it" 为例：① 用 3 个权重分别乘进 3 条 4 维 V 进行缩放；② 再按 d0～d3 逐列纵向相加，合并成 "it" 的 1 条新 4 维向量 [0.314, 0.126, 0.110, 0.300]。was 与 tired 同理各算 1 行，输出仍是 3词×4维，可无缝堆叠下一层。',
      },
      {
        tag: 'Multi-Head + FFN × N 层',
        heading: '多头负责词间交互，FFN 负责单词非线性加工与知识提取',
        body: '多头并行跑 H 组 Q/K/V 再拼接乘 Wo，自动分化出句法、指代等视角；紧接着 FFN 对每个词独立执行「升维 4 倍（条件匹配）→ 非线性激活（阈值开关）→ 降维（写回知识特征）」，占一层约 2/3 参数量。两者合成 1 层 Block 堆叠 N 层，逐层提炼语义。',
      },
      {
        tag: '推理循环与两种出口',
        heading: '每吐 1 词都完整走 1→N 层；出口分「生成」与「Pooling」',
        body: '发消息时（推理，参数冻结）：先让输入词并行穿过 1→N 层吐出第 1 词，之后每生成 1 个新词都要再完整走一遍 1→N 层——这就是回复逐字输出且越长越慢、越贵的原因。训练时同样走完 1→N 层，只是末尾会算误差（Loss）并反向传播改写参数。检索/RAG 则在末层加一步 Pooling 聚合成句向量。',
      },
    ],
    details: [
      {
        heading: '"it" 按列纵向相加的完整展开（3 行 4 维 → 1 行 4 维）',
        detail: 'd0：+0.223 − 0.028 + 0.119 = 0.314；d1：−0.095 + 0.142 + 0.080 ≈ 0.126；d2：+0.127 − 0.057 + 0.040 = 0.110；d3：+0.254 + 0.085 − 0.040 ≈ 0.300（中间项展示为 3 位小数，求和保留完整精度后四舍五入）。was 与 tired 分别用权重表的第 2、3 行重复同样运算，3 行合回 3词×4维。',
      },
      {
        heading: 'FFN 三步到底在算什么？（以「法国的首都是」为例）',
        detail: 'Self-Attention 先把「法国」与「首都」的特征汇总进当前词向量；进入 FFN 后：① 升维矩阵（如 4096→16384 维）相当于并行用 16384 个条件检测器扫描当前语境；② 非线性激活函数（ReLU / GELU / SwiGLU）充当开关，把未命中的负分项归零，仅放行命中「法国 + 首都」的神经元；③ 降维矩阵（16384→4096 维）把亮灯神经元对应的「巴黎」特征写回原向量。',
      },
      {
        heading: '发消息（推理）vs 训练：都走 1→N 层，区别在哪？',
        detail: '① 发消息推理：所有权重只读冻结；输入段（Prefill）整句并行穿过 1→N 层，回答段（Decode）每吐 1 词串行再跑 1 遍 1→N 层（配合 KV Cache 避免重算历史词的 K/V）。② 模型训练：因整句标准答案已知，可借助因果掩码一次并行穿过 1→N 层算出全部位置的预测，再对比答案算 Loss 并从第 N 层反向传播回第 1 层更新参数。',
      },
      {
        heading: '为什么专门的句向量模型（如 Sentence-BERT）检索更准？',
        detail: '底座同样是 Transformer + Pooling（多用 Mean Pooling + L2 归一化），关键差别不在架构而在训练目标：句向量模型专门用对比学习直接优化“语义相近的句子向量距离更近”。',
      },
    ],
    formula: 'Output = Weights · V   →   Multi-Head (Concat × Wo)   →   FFN  (× N layers)   →   Next Token / Pooling',
  },
  8: {
    title: 'Step 8 · 末位向量 → 全词表打分 → ÷ 温度 T → 全词表 Softmax 吐字',
    lead: '走完第 N 层出来的依然是「3词×4维」向量矩阵，人还看不懂。最后这一步把它变成词表里所有候选词的概率，并抽签吐出下一个字。',
    insights: [
      {
        tag: '为什么只取矩阵最后一行',
        heading: '只有最后一行看过全句，且每一行在训练时就专职预测“紧跟自己的下一词”',
        body: '生成模型有因果掩码（只能看左侧前文）：out(it) 只看过 "it"（专职猜第 2 词），out(was) 只看过 "it was"（专职猜第 3 词），只有最后一行 out(tired) 经过 1→N 层融合了全句信息。输出矩阵 LM Head 每次只能接收 1 条固定维度（如 4 维）的向量，没法把不定长多行拼在一起送进去，也不能混着取平均稀释语境，所以预测第 4 词只取最后 1 行。',
      },
      {
        tag: 'LM Head 与全词表 Softmax（为何取 e^z）',
        heading: '乘输出矩阵给全词表打分，再用「算 e^z → 除 Σe^z」转成 100% 概率',
        body: '把末位向量乘「4维×50,000词」输出矩阵，给全词表每个词打原始分（Logits）。之所以先算 e^z 而不直接删负分，是因为原始分有时全是负数、真正有意义的是相对分差：e^z 能把任意正负数平滑映射成正数（低负分压近 0、高分指数拉开优势且可导），再除以全词表总和 Σe^z，两步合一即是全词表 Softmax。',
      },
      {
        tag: 'Temperature 温度与 T=0 误区',
        heading: 'T 越小越绝对（T=0 即贪心解码），但「更绝对」≠ 一定「更准确」',
        body: '点击上方切换 T=0.0 / 0.5 / 1.0 / 2.0：T=0 时跳过 ÷0 直接 100% 选最高分（贪心解码），保证结果稳定可复现；但它不消除幻觉（最高分错了就稳定犯错），长推理与写作时还容易陷入局部死循环。工程参考：代码/JSON/工具调用 0~0.2，常规对话与推理模型 0.5~0.7，创意写作 0.8~1.0。',
      },
    ],
    details: [
      {
        heading: '为什么把 T 设成 0 不一定更准确？',
        detail: '① 若模型本身记错事实，T=0 只会 100% 稳定输出同一个错误；② 局部最优不等于全局最优，每步死选第 1 名在长文本中易触发句式僵硬或复读循环；③ 推理模型（如 DeepSeek-R1 推荐 T≈0.6）需要适度随机性跳出错误思路或配合多次采样投票。',
      },
      {
        heading: '为什么 Softmax 要先算 e^z，而不是直接把负分删掉？',
        detail: '① 算 Softmax 前并未排除负分：Logits 的正负号本身没有绝对阈值意义（有时所有词的原始分都是负数，例如 [-0.5, -1.2, -3.0]，真正有意义的是分差），若把负数全删就会无词可选；② 取 e^z 既把所有数平滑映射为正数、把极低负分压到接近 0，又让“领先 1 分 = 权重乘 2.72 倍”且处处可导便于训练；③ 再把每个 e^z 除以总和 Σe^z（③a 与 ③b 合起来就是 1 次 Softmax），才得到总和 100% 的概率。',
      },
      {
        heading: '为什么叫「全词表 Softmax」？它和第 6 步 Softmax 有啥区别？',
        detail: '数学公式完全一样（都是 e^x ÷ Σe^x），只是作用对象不同：① 第 6 步 Softmax 作用在「当前句子的 3 个词」上，算出的是词与词之间的注意力权重；② 第 8 步 Softmax 作用在「整张词表的 50,000 个候选词」上，算出的是下一个字应该选谁的概率分布。',
      },
      {
        heading: '输出矩阵 LM Head 里的参数是从哪来的？',
        detail: 'LM Head 的形状（维度 × 词表大小）正好是第 3 步 Embedding 表（词表大小 × 维度）的转置。许多经典模型（如 GPT-2、Gemma、Qwen 部分尺寸）甚至直接共享同一块参数矩阵（Weight Tying）：查向量和打分复用同一份语义空间，既省显存又让输入输出语义对齐。',
      },
      {
        heading: '真实采样除了 Temperature，还有 Top-K / Top-P',
        detail: '哪怕经过全词表 Softmax，50,000 个无关词每人沾上 0.0001% 叠起来仍可能被偶尔抽中导致胡言乱语。工程上通常会在除以 T 之后再配合 Top-K（只保留前 K 个高分词）或 Top-P（只保留累计概率前 P% 的词，如 0.9）截断长尾，详见 L2。',
      },
    ],
    formula: 'h_last (1×d) × LM_Head (d×V) = Logits (1×V)  →  P = softmax(Logits / T)  →  Sample Token ID',
  },
};

const ASPECTS: AspectSpec[] = [
  {
    id: 'rnn-vs-transformer',
    code: '01',
    shortLabel: 'RNN 瓶颈 vs 自注意力',
    title: '以「猫追狗」为例：RNN 为何会遗忘早期信息且难以并行？',
    lead: '以「猫追狗，穿过花园三条街，因为它饿了」为例，对比 RNN 的固定容量顺序递推与 Transformer 自注意力的并行关联机制。',
    insights: [
      {
        tag: '什么是隐状态向量',
        heading: 'RNN 仅维护一个固定维度的历史摘要向量（隐状态）',
        body: '隐状态向量是一组长度固定的数值（如 512 维），用来汇总“到当前位置为止读过的全部信息”。每读入一个新词，模型都会把旧向量与当前词向量混合后重新写回这同一个向量，容量不会随句长扩展。',
      },
      {
        tag: '局限与 LSTM 的尝试',
        heading: '覆盖衰减与串行阻塞：即使升级 LSTM 也未彻底解决',
        body: '经过「花园」「三条街」再到「它」，句首「猫」的信号已被反复覆盖衰减（反向传播误差逐层变小，称作梯度消失）；且第 t 步必须等第 t−1 步算完，无法发挥 GPU 并行。后来的 LSTM 虽引入遗忘门、输入门、输出门改善了中短距离记忆，但既没换掉固定维度向量，也没打破串行链。',
      },
      {
        tag: 'Transformer 的解法',
        heading: '保留每个词的独立表示，通过自注意力并行计算词间关联',
        body: 'Transformer 不再把全部历史压缩进单一向量，而是同时保留全句各词向量，通过自注意力并行计算任意两词的相关权重：「它」可直接匹配句首「猫 (68%)」，且整句同步完成矩阵运算。',
      },
    ],
    details: [
      {
        heading: 'RNN 状态更新方程与 LSTM 三门控的天然限制',
        detail: 'hₜ = tanh(W·hₜ₋₁ + U·xₜ) 决定了第 t 步严格依赖第 t−1 步，且 tanh 导数最大值不超过 1，长序列反向传播必然指数级衰减。LSTM 虽引入遗忘门、输入门与输出门缓解短中期遗忘，但仍未改变固定隐状态容量与串行计算链。',
      },
      {
        heading: '为什么这一步决定了后来百亿参数的可能',
        detail: '因为整句可以并行训练，实验室第一次能把上万块 GPU 喂给万亿级语料——没有并行化，就不存在后来的 GPT-3 与 Scaling Laws。',
      },
    ],
    formula: 'RNN: O(N) serial hops  →  Transformer Self-Attention: O(1) direct hop, GPU parallel',
  },
  {
    id: 'attention-7-steps',
    code: '02',
    shortLabel: 'Transformer 8 步推演',
    title: '以 "it was tired" 为例，拆解从输入文本到吐出下一词的 8 步',
    lead: '从文本切分、上下文融合到全词表概率采样，完整走完一次前向预测的 8 个核心步骤。',
    insights: [
      {
        tag: 'BPE 与 Embedding',
        heading: '任何生僻字都不会报错，语料覆盖决定理解深度',
        body: 'Byte-level BPE 预先放入全部 256 个字节兜底，常见词合为整 Token，罕见字退化为 UTF-8 字节序列；Token ID 只是查 Embedding 表的行号。',
      },
      {
        tag: 'Q · K · V 分工',
        heading: '同一词向量经三副滤镜投影出三种角色',
        body: 'Q 表示“我在找什么”，K 表示“我能被什么搜到”，V 表示“选中后交出什么内容”。Wq 与 Wk 必须分开，否则每个词只会最关注自己。',
      },
      {
        tag: 'Multi-Head 与 KV Cache',
        heading: '多头并行学不同关系，推理时缓存历史 K/V',
        body: '多头注意力并行跑 H 组 QKV 自动分化出语法、指代等视角；生成第 100 词时复用前 99 词的 KV Cache，只给新词算 Q、K、V。',
      },
    ],
    details: [
      {
        heading: '为什么不直接把整数索引 0、1、2 加进词向量？',
        detail: '直接加整数有两个问题：座位 0 加上去仍是 0，等于未写入位置信号；当句子拉长到几百或几千词时，巨大整数值会彻底淹没 0.2、−0.5 量级的词义向量。用不同频率的成对 sin/cos 可把任意位置唯一映射到 [-1, 1] 区间。',
      },
      {
        heading: '单层 Block 与 N 层堆叠分工',
        detail: '每一层 Transformer Block 都包含 Self-Attention（提取词间关系）+ FFN（逐词非线性加工）。堆叠 96 层后，浅层自动学相邻语法、中层学指代、深层学语义与逻辑。',
      },
      {
        heading: '词级向量与整句向量（Pooling）的区别',
        detail: 'N 层跑完仍是「词数 × 维度」。生成模型取末位向量预测下词；检索/RAG 场景需再经 [CLS] / Mean Pooling 压缩成单个句向量再算余弦相似度。',
      },
    ],
    formula: 'Attention(Q, K, V) = softmax(Q · Kᵀ / √d) · V',
  },
  {
    id: 'position-rope',
    code: '03',
    shortLabel: '绝对位置 vs RoPE 旋转',
    title: '长上下文的基石：从“固定座位表”到“Q/K 旋转角度差”',
    lead: '对比两种把词序写进模型的方式：老方案在 Step 4 给每个座位加固定向量；现代 RoPE 则取消 Step 4，改为在 Step 5→6 之间旋转 Q 与 K。',
    insights: [
      {
        tag: '绝对位置的「固定」指什么',
        heading: '在 Step 4 进第 1 层前，给每个座位号加一条写死的位置向量',
        body: '所谓“固定/绝对”，是指提前给第 0、1、2…号座位各自配好一条专属向量（2017 用 sin/cos 公式算死，GPT-2 则是建一张固定 1024/2048 行的座位表学出来），在 Step 4 一次性加到词向量上。同一句「猫追狗」挪到第 3500 位，加进去的数字彻底变样，超出训练座位上限直接越界失配。',
      },
      {
        tag: 'RoPE 出现在哪一步？怎么转？',
        heading: '取消 Step 4，在每层 Step 5 算出 Q/K 后、Step 6 点积前做旋转',
        body: '使用 RoPE 时，词向量不加位置编码直接进 Step 5 算出 Q、K、V；就在 Step 6 算 Q·K 点积之前（每一层都会做），把 Q、K 每 2 个维度配成 1 根 2D 指针，位置 m 就逆时针旋转 m×θ（图用 30° 演示，真实高维配成多组快慢指针），V 保持不动。',
      },
      {
        tag: '角度差如何变成注意力分数',
        heading: 'Step 6 点积 Q·K 取决于两根指针的夹角，平移偏移量自动相消',
        body: '向量点积 Q·K = |Q||K|·cos(夹角)。无论「猫追狗」在 0 位（0° 与 30°）还是 +3500 位（105000° 与 105030°），所有指针同步多转相同角度，算夹角时偏移量被减掉，夹角恒为 30°。点积只看相对距离 m − n，这是 128K / 1M 长窗口的底层前提。',
      },
    ],
    details: [
      {
        heading: 'RoPE 二维旋转展开公式（4 维拆成 2 对平面指针）',
        detail: '把 4 维向量拆成 (q0, q1) 和 (q2, q3) 两对坐标（4096 维拆成 2048 对，转速一快一慢）。对每一对在位置 m 旋转角度 mθ：q0′ = q0·cos(mθ) − q1·sin(mθ)，q1′ = q0·sin(mθ) + q1·cos(mθ)。两向量做内积时，三角恒等式 cos(mθ−nθ) 自动消去绝对位置，只剩相对距离 m − n。',
      },
      {
        heading: '为什么只旋转 Q 和 K，不旋转 V？',
        detail: 'Step 6 里只有 Q 和 K 负责做点积决定“谁该关注谁”（需要知道两词隔了多远）；Step 7 里的 V 负责被选中后交付的语义内容，不旋转可保持词义特征不被位置角度扭曲。',
      },
    ],
    formula: 'Step 5 产出 Q/K  →  按位置旋转 mθ / nθ  →  Step 6 点积 Q·K 仅剩夹角 (m − n)θ',
  },
  {
    id: 'encoder-decoder-split',
    code: '04',
    shortLabel: 'Encoder vs Decoder 分叉',
    title: '三条路线分道扬镳：为什么 Decoder-only 赢下大模型时代？',
    lead: '2017 年原始 Transformer 为翻译设计了 Encoder + Decoder 两半；随后社区拆出三条路线，最终 Decoder-only 统一了现代对话与推理模型。',
    insights: [
      {
        tag: 'Encoder-only (BERT)',
        heading: '双向读懂全文，但不能自回归生成',
        body: '擅长分类、匹配与抽取；今天 BERT 路线依然活跃，但主要退守为 RAG 流水线里的 Embedding 句向量模型。',
      },
      {
        tag: 'Encoder-Decoder (T5)',
        heading: '参数分居两侧，规模扩展效率偏低',
        body: '靠 Cross-Attention 连接编解码两侧，在翻译摘要上很强，但结构更复杂，同等算力下不如单一架构容易扩展到千亿级。',
      },
      {
        tag: 'Decoder-only (GPT 家族)',
        heading: '直接在 Step 6 的 Q·Kᵀ 矩阵盖 -∞ 掩码，兼得并行与单向生成',
        body: '矩阵正是 Step 6 并行算出的 Q·Kᵀ 分数表：在 Softmax 前把右上角填成 -∞（e^-∞=0），硬件上依然 1 次大矩阵吃满 GPU 并行，逻辑上又严格屏蔽未来词；全部参数集中在一套结构里，天然适配 KV Cache，成为现代大模型共同底座。',
      },
    ],
    details: [
      {
        heading: 'GPT-1 的关键豪赌（2018）',
        detail: '当 Google 押注双向 BERT 刷爆理解榜单时，OpenAI 砍掉 Encoder 只保留 Decoder 做自回归预训练——这一选择让他们在规模化路线上抢先起跑。',
      },
      {
        heading: '因果掩码如何保证训练并行？',
        detail: '训练时整句一次性喂入，通过下三角掩码让位置 i 只能看到 ≤ i 的词，因此一句话 5 个预测位置仍可在一次前向中全部并行算完。',
      },
    ],
    formula: 'Mask[i, j] = -∞ (if j > i)  →  softmax(-∞) = 0  // 严格屏蔽后续 Token',
  },
];

export function L01TransformerView() {
  const [activeId, setActiveId] = useState<L01AspectId>('rnn-vs-transformer');
  const [rnnStep, setRnnStep] = useState<number>(7);
  const [isPlayingRnn, setIsPlayingRnn] = useState<boolean>(false);
  const [attnFocusIdx, setAttnFocusIdx] = useState<number>(7);
  const [step, setStep] = useState<number>(1);
  const [selectedToken, setSelectedToken] = useState<0 | 1 | 2>(0);
  const [selectedCol, setSelectedCol] = useState<0 | 1 | 2>(0);
  const [step7Mode, setStep7Mode] = useState<Step7Mode>('weighted-v');
  const [temperature, setTemperature] = useState<0 | 0.5 | 1 | 2>(1);
  const [offset, setOffset] = useState<0 | 100 | 3500>(100);
  const [arch, setArch] = useState<ArchRouteId>('decoder');

  useEffect(() => {
    if (!isPlayingRnn || activeId !== 'rnn-vs-transformer') return;
    const timer = window.setInterval(() => {
      setRnnStep((prev) => {
        if (prev >= L01_EXAMPLE_WORDS.length - 1) {
          setIsPlayingRnn(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlayingRnn, activeId]);

  const activeIdx = ASPECTS.findIndex((a) => a.id === activeId);
  const spec = ASPECTS[activeIdx] ?? ASPECTS[0];
  const panel: PanelContent =
    activeId === 'attention-7-steps' ? (ATTENTION_STEP_PANELS[step] ?? spec) : spec;

  const handleStep = useCallback(
    (delta: number) => {
      const nextIdx = (activeIdx + delta + ASPECTS.length) % ASPECTS.length;
      setActiveId(ASPECTS[nextIdx].id);
    },
    [activeIdx],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStep]);

  return (
    <div className="w-full space-y-4">
      {/* Top Aspect Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="L1 图解维度切换" className="flex flex-wrap items-center gap-2">
          {ASPECTS.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                  color: selected ? '#ffffff' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-80">{item.code}</span>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="上一个图解"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-num px-1.5 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {ASPECTS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一个图解"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Interactive Canvas */}
        <div className="surface-outer flex flex-col gap-3 p-4 sm:p-5 lg:col-span-7">
          {/* Interactive Controls Bar tailored to each aspect */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {activeId === 'rnn-vs-transformer' && (
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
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
                  <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    或直接点击图中的词
                  </span>
                </div>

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
                  <span className="font-mono-num px-1.5 text-[11px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {rnnStep + 1} / {L01_EXAMPLE_WORDS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingRnn(false);
                      setRnnStep((s) => Math.min(L01_EXAMPLE_WORDS.length - 1, s + 1));
                    }}
                    disabled={rnnStep === L01_EXAMPLE_WORDS.length - 1}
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
            )}

            {activeId === 'attention-7-steps' && (
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { s: 1, label: '1. BPE' },
                      { s: 2, label: '2. ID' },
                      { s: 3, label: '3. Emb' },
                      { s: 4, label: '4. Pos' },
                      { s: 5, label: '5. QKV' },
                      { s: 6, label: '6. Attn' },
                      { s: 7, label: '7. 融合V' },
                      { s: 8, label: '8. 吐字' },
                    ] as const
                  ).map(({ s, label }) => {
                    const active = step === s;
                    const done = s < step;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStep(s)}
                        className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--color-accent)'
                            : done
                              ? 'var(--color-accent-soft)'
                              : 'var(--color-bg-surface)',
                          color: active
                            ? '#ffffff'
                            : done
                              ? 'var(--color-accent)'
                              : 'var(--color-text-secondary)',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {step === 6 && (
                  <div className="flex items-center gap-1">
                    {(['it', 'was', 'tired'] as const).map((t, idx) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setSelectedToken(idx as 0 | 1 | 2);
                          setSelectedCol(idx as 0 | 1 | 2);
                        }}
                        className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor:
                            selectedToken === idx ? 'var(--color-signal)' : 'var(--color-bg-surface)',
                          color: selectedToken === idx ? '#ffffff' : 'var(--color-text-secondary)',
                        }}
                      >
                        Q:{t}
                      </button>
                    ))}
                  </div>
                )}
                {step === 7 && (
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'weighted-v', label: '① 单头融合 V' },
                        { id: 'scale-stack', label: '② 多头 · FFN · 堆叠 N 层' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setStep7Mode(m.id)}
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: step7Mode === m.id ? 'var(--color-signal)' : 'var(--color-bg-surface)',
                          color: step7Mode === m.id ? '#ffffff' : 'var(--color-text-secondary)',
                        }}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}
                {step === 8 && (
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                      温度:
                    </span>
                    {([0, 0.5, 1, 2] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTemperature(t)}
                        className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: temperature === t ? 'var(--color-signal)' : 'var(--color-bg-surface)',
                          color: temperature === t ? '#ffffff' : 'var(--color-text-secondary)',
                        }}
                      >
                        T={t.toFixed(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeId === 'position-rope' && (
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
            )}

            {activeId === 'encoder-decoder-split' && (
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
            )}
          </div>

          <motion.div
            key={`${activeId}-${step}-${step7Mode}-${temperature}-${offset}-${arch}-${selectedToken}-${selectedCol}`}
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="flex min-h-[380px] flex-1 items-center justify-center sm:min-h-[460px]"
          >
            {activeId === 'rnn-vs-transformer' && (
              <RnnVsTransformerSvg
                rnnStep={rnnStep}
                attnFocusIdx={attnFocusIdx}
                onSelectRnnStep={(idx) => {
                  setIsPlayingRnn(false);
                  setRnnStep(idx);
                }}
                onSelectAttnFocus={setAttnFocusIdx}
              />
            )}
            {activeId === 'attention-7-steps' && (
              <Attention7StepsSvg
                step={step}
                selectedToken={selectedToken}
                selectedCol={selectedCol}
                onSelectCell={(r, c) => {
                  setSelectedToken(r);
                  setSelectedCol(c);
                }}
                step7Mode={step7Mode}
                temperature={temperature}
              />
            )}
            {activeId === 'position-rope' && <PositionRopeSvg offset={offset} />}
            {activeId === 'encoder-decoder-split' && <ArchitectureSplitSvg arch={arch} />}
          </motion.div>
        </div>

        {/* Right Explanation Panel (dynamically syncs with Step 1..7 on Tab 02) */}
        <motion.div
          key={activeId === 'attention-7-steps' ? `${spec.id}-step-${step}` : spec.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col px-2 py-1 lg:col-span-5 lg:px-3"
        >
          <h3 className="text-lg font-bold leading-snug tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {panel.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <GlossaryText text={panel.lead} />
          </p>

          <div className="mt-4 space-y-2.5">
            {panel.insights.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl px-4 py-3"
                style={{ backgroundColor: 'var(--color-bg-surface)' }}
              >
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-accent)',
                  }}
                >
                  {item.tag}
                </span>
                <h4 className="mt-1.5 text-[13px] font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                  {item.heading}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={item.body} />
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-1">
            <SourceDetailsFold
              title="展开核心公式与机制补充"
              accentColor="var(--color-accent)"
              items={panel.details}
              codeSnippet={panel.formula}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
