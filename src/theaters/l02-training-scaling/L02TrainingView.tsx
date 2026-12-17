import { useState } from 'react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import {
  Gpt3WallsSvg,
  GptEvolutionSvg,
  ScalingChinchillaSvg,
  TrainingLoopSvg,
  type L02AspectId,
  type TrainStageId,
} from './L02TrainingSvgs';

interface AspectSpec {
  id: L02AspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
}

const ASPECTS: AspectSpec[] = [
  {
    id: 'training-loop',
    code: '01',
    shortLabel: '预训练四步闭环',
    title: '',
    lead: '第 1 章最后看到，模型里的「权重（也叫参数）」其实就是 Embedding、Wq/Wk/Wv/Wo、FFN 与 LM Head 这 4 块数字矩阵。模型刚创建时，这 4 块矩阵里全是毫无意义的随机数。预训练就是把「前向传播 → 计算 Loss → 反向传播 → 梯度下降」这 4 步首尾相连，重复执行数百万轮，把语言规律与世界知识一步步写进这 4 块矩阵：',
    concepts: [
      {
        term: '什么是交叉熵 Loss（损失函数）？',
        desc: '用来衡量“模型猜得有多离谱”的误差分数，公式为 −ln(P)（自然对数，工程中常简写为 −log(P)，其中 P 是模型给标准答案分配的概率）。P 越低，Loss 越大；训练的唯一目标就是不断压低平均 Loss。',
      },
      {
        term: '反向传播与梯度下降为什么拆成两步？',
        desc: '反向传播（Backprop）负责「诊断」——算出每个权重对误差的影响方向与大小（梯度），不改权重；梯度下降（GD）负责「执行」——统一按学习率沿反方向微调所有权重。',
      },
    ],
    insights: [
      {
        tag: '第 1 步 · 前向传播（Forward Pass）',
        heading: '拿当前权重完整跑一遍第 1 章的流程，算出候选词概率',
        body: '把一段无标注文本（例如 "The cat sat on the"）送进模型，用当前的权重矩阵走完第 1 章讲过的前向传播，输出词表里每个词的概率分布。刚初始化时权重全是随机数，模型纯靠瞎猜，可能只给标准答案 "mat" 分配 12% 的概率。更高效的是，训练不需要人工打标签——系统利用因果掩码（只允许每个词看到它前面的词），把一句话的每个位置同时拆成一道「看前文猜下一词」的练习题，直接拿海量互联网文本并行训练。（注意：训练时固定用原始打分 Logits 算概率，不启用推理阶段的 Temperature 采样温度。）',
      },
      {
        tag: '第 2 步 · 计算交叉熵 Loss',
        heading: '对照标准答案打误差分：用 −log(P) 让严重猜错受到急剧放大的惩罚',
        body: '拿到概率分布后，只看标准答案 "mat" 对应的概率 P，代进交叉熵公式 Loss = −ln(P)（常简写为 −log(P)）。之所以不用直观的 1 − P，是因为 −ln(P) 在概率很低时惩罚会急剧放大（不是按比例扣分，而是越离谱扣分暴涨得越快）：切换上方「刚初始化 → 训练中期 → 收敛后期」可以看到，P 从 12% 升到 91%，Loss 从 2.12 降到 0.094（若低至 1% 则飙升到 4.61），倒逼模型早期快速纠偏。',
      },
      {
        tag: '第 3 步 · 反向传播（Backprop）',
        heading: '从模型最后一层倒推回第 1 层，算出每个权重的「梯度」，但先不改权重',
        body: '模型动辄有几十亿个权重，不可能逐个试错去调。反向传播从句尾算出的 Loss 出发，用微积分里的链式求导规则，把总误差从最后一层 Transformer 一层层倒推回第 1 层，一次算出每个权重对误差的影响方向和大小（即梯度 ∇）。以刚初始化阶段为例：正梯度（∇W₁ = +0.184）说明“把 W₁ 调大会让误差变大”，所以下一步应调小 W₁；负梯度（∇W₂ = −0.242）说明“把 W₂ 调大能让误差变小”，所以下一步应调大 W₂。这一步只计算并记录梯度，不修改权重本身。',
      },
      {
        tag: '第 4 步 · 梯度下降（Gradient Descent）',
        heading: '按 W ← W − lr · ∇ 迈出一小步，几百万轮迭代让权重学会语言规律',
        body: '算出模型里所有权重的梯度后，统一按公式「新权重 = 旧权重 − 学习率 × 梯度」更新（减去正梯度使 W₁ 变小，减去负梯度使 W₂ 变大）。学习率 lr 控制单步调整幅度：步子太大容易来回跨过最低点、误差越调越乱（震荡发散），太小又收敛太慢，因此工程上每次会汇总一大批（Batch）样本的平均梯度，并采用前期从小步长慢慢增大的学习率预热（Warmup），中后期再按余弦曲线平滑缩小步长。改完这一步后立即拿下一批文本回到第 1 步——经过数百万轮循环，为了不断压低海量文本的预测 Loss，权重里自然就学会并保留了语法规律、常识与代码逻辑。',
      },
    ],
  },
  {
    id: 'scaling-chinchilla',
    code: '02',
    shortLabel: 'Scaling Laws 与 Chinchilla',
    title: '',
    lead: '有了稳定的训练闭环后，下一个最现实的工程问题是：手里有一笔固定的算力预算，究竟该把模型参数做大，还是多喂训练文本？2020 到 2024 年的三次认知演进给出了清晰答案：',
    concepts: [
      {
        term: '参数量 N（模型容量）与数据量 D（真实语料）',
        desc: '参数量 N 可以直接理解为模型的容量（与前面讲的“权重”基本是同一批数值，单位常用 B = 10 亿，越大越聪明但也越占显存）；数据量 D 是训练喂给它的真实文本总词数（单位常用 T = 1 万亿 Token）。两者必须配套：容量太大、语料太少会浪费容量；容量太小、语料再多也装不下。',
      },
      {
        term: '什么是 Scaling Laws（规模法则）？',
        desc: '一次训练的总算力近似满足 C ≈ 6 × N × D。OpenAI 发现只要同步放大容量 N 和语料 D，模型误差就会稳定下降，投入多少算力能换来多大提升可以提前算出来。',
      },
    ],
    insights: [
      {
        tag: '看懂左图 · 为什么大厂敢砸钱买显卡？',
        heading: '算力每扩大 10 倍，预测误差按固定比例稳定下降（幂律）',
        body: '过去训练小模型往往像“碰运气”，加机器不一定有效。但 OpenAI 在 2020 年发现：把总算力放大 10 倍、100 倍、1000 倍，模型的预测误差 Loss 并不是杂乱波动，而是沿着一条极其平滑的曲线稳定往下掉（数学上称「幂律下降」）。这让大模型研发变成了一门可预测的工程——只要按规律同时堆大参数、语料和显卡，效果就会稳步变好。',
      },
      {
        tag: '看懂中图 · 什么是「能力涌现」？',
        heading: '误差虽然平滑下降，但复杂任务的准确率会跨门槛突然跃升',
        body: '一个常见疑问是：既然左图的 Loss 是一点点平滑下降的，为什么大模型给人的感觉却是“到了某个规模突然开窍”？因为像多步算术、按示例举一反三这类任务，需要连续做对好几步——模型还小时（如 GPT-2 的 1.5B），单步经常出错，只要错一步整题就判错，看起来准确率接近 0%；等规模跨过百亿到千亿参数（如 GPT-3 的 175B），单步准确率高到足以连对多步，整题得分就会像跨过台阶一样突然跳升，这就是常说的「能力涌现（Emergence）」。',
      },
      {
        tag: '看懂右图前两行 · Chinchilla 法则（最省训练算力）',
        heading: 'GPT-3 模型太大、书读太少；最省训练算力的配比约 20 Token / 参数',
        body: '2020 年的 GPT-3 把参数堆到 175B（1750 亿），却只喂了 300B Token（平均每个参数只分到 1.7 个词），就像招了很多人却没发够教材，大量参数根本没训练充分（行业里叫「欠训练」）。2022 年 DeepMind 的 Chinchilla 论文证明：如果预算只管“训出最强模型”，参数和数据必须同步放大，最划算的比例大约是 20 Token / 参数——只用 70B 参数但读满 1.4T Token 的 Chinchilla，直接击败了比它大 2.5 倍的欠训练模型。',
      },
      {
        tag: '看懂右图第三行 · 为什么现代小模型故意喂超量数据？',
        heading: '训练只花一次钱，上线推理天天花钱：拿多训换省显存',
        body: 'Chinchilla 算的是「只训一次，怎么最省训练电费」；但真实产品上线后，模型每天要被调用几十亿次，长期跑推理的显卡租金和响应延迟远超一次性训练费。模型参数越小，上线推理越省显存、速度越快。因此 2024 年以后的小模型（例如 LLaMA-3 8B）干脆故意打破 20:1，只用 8B 参数却喂进去 15T Token（平均每个参数配 1,875 个词，行业里叫「推理过训练」）——训练时多花一次算力，换来上线后极小的体积与极低的推理账单。',
      },
    ],
  },
  {
    id: 'gpt-evolution',
    code: '03',
    shortLabel: 'GPT-1 到 GPT-3 的演进',
    title: '',
    lead: '2018 到 2020 年间，GPT 系列底层的 Decoder-only 架构几乎没有大改，仅仅靠把参数量放大 1,500 倍、喂进更多语料，就彻底改变了人们使用 AI 模型的方式：',
    concepts: [
      {
        term: '预训练（Pre-training）与微调（Fine-tune）的区别',
        desc: '预训练是让模型先通读海量无标注文本，学会通用语言规律；微调是针对某一项具体任务（如判断影评好坏），拿几千条人工标好答案的数据继续训练并修改模型权重。',
      },
      {
        term: '什么是上下文学习（In-Context Learning, ICL）？',
        desc: '完全不改模型权重（不用重新训练），只在输入框（Prompt）里放几个示范例子，模型仅凭一次前向传播就能自己归纳规律、照着完成新题。',
      },
    ],
    insights: [
      {
        tag: 'GPT-1（2018 · 1.17 亿参数）',
        heading: '先通用预训练，再给每个任务单独微调——一个任务一套权重',
        body: 'GPT-1 验证了“只用第 1 章讲的 Decoder 架构先读海量文本做预训练”这条路走得通。但它当时规模太小，只会顺着续写文本，听不懂直接任务要求：想让它判断影评是好评还是差评，就得收集几千条人工标好答案的影评重新训练、修改权重（微调）；想换成做翻译，又得收集翻译数据再训一套新权重。',
      },
      {
        tag: 'GPT-2（2019 · 15 亿参数，放大 13 倍）',
        heading: '首次出现「零样本（Zero-Shot）」：不改权重、不给例子，写提示词就能做',
        body: '架构几乎没变，只把参数放大 13 倍、喂入约 40GB 互联网网页。GPT-2 开始展现出零样本能力——不用标注数据、也不用修改权重，只要在文章后面拼上「摘要：」或「Translate EN→FR: cheese =>」，模型靠预训练时在网页里见过的排版习惯，就能直接往下续写出摘要和译文。虽然当时准确率还不如专门微调的模型，但首次看到了“用一个通用模型做各种任务”的可能。',
      },
      {
        tag: 'GPT-3（2020 · 1750 亿参数，放大 1,500 倍）',
        heading: '涌现「少样本（Few-Shot）」上下文学习：把“改权重”变成“写提示词”',
        body: '参数暴涨到 1750 亿后，GPT-3 涌现出稳定的少样本上下文学习能力：权重完全锁死不动，只在输入里给 1～10 个输入输出示例（例如「苹果→apple，猫→cat，狗→」），模型仅靠一次前向传播就能照着规律补出正确答案，准确率甚至逼近专门微调过的模型。从此，用 AI 的方式彻底改变——从过去“每换一个任务就得重新训模型”，变成了今天“靠写提示词（Prompt）驱动同一个大模型”。',
      },
    ],
  },
  {
    id: 'gpt3-walls',
    code: '04',
    shortLabel: 'GPT-3 暴露的三大局限',
    title: '',
    lead: '虽然 GPT-3 展现了惊人的通用能力，但它本质上还只是一个「纯预训练基座模型」。在真正变成好用的对话助手和自主 Agent 之前，它暴露出了三道根本局限：',
    concepts: [
      {
        term: '什么是纯预训练「基座模型（Base Model）」？',
        desc: '刚跑完 2.1 节海量文本预训练、还没经过对话训练的原始模型。其权重里已经压缩了大量知识，但唯一本能只是「把眼前这段话按互联网常见写法接着往下续写」，还不是能听懂人话的聊天助手。',
      },
    ],
    insights: [
      {
        tag: '局限 ① 只会接着往下续写，听不懂“指令”',
        heading: '你在向它提问，它却以为你在写一份待续写的试卷',
        body: '直接问基座版 GPT-3“法国首都是哪里？”，它往往不会直接回答“巴黎”，而是接着续写出一串“2. 德国首都是哪里？3. 日本首都是哪里？”。因为预训练语料里充满测验题库和网页条目，它从未学过“用户发问、助手作答”的对话规范。要把它从续写机器变成听懂指令的助手，需要第 03 章的监督微调（SFT）。',
      },
      {
        tag: '局限 ② 只追求“说得顺”，容易一本正经地编造事实（幻觉）',
        heading: '不核验真假 + 缺乏规律的冷门事实在统计上必然出现编造',
        body: '除了互联网语料本身混着错误与虚构、交叉熵 Loss 只奖励“像通顺文章”之外，还有一个更本质的统计原因：把海量知识存进神经网络权重不是精确查表，而是概率拟合。高频常识（如“法国首都是巴黎”）被重复见过无数次，权重记得极牢；但遇到没有规律可推、且在语料里极少出现（甚至只出现过一次）的冷门细节（如某人生日、偏门论文年份）时，即便语料完全干净，模型在统计上也必然会按常见学术腔无缝编造出细节（即幻觉 / Hallucination）。这直接催生了第 03 章的后训练对齐与第 10 章的外部知识检索（RAG）。',
      },
      {
        tag: '局限 ③ 知识停在训练截止日，也无法动手操作外部世界',
        heading: '静态权重既是过时的记忆，也没有读写文件与执行命令的能力',
        body: '预训练一结束，模型权重就冻结不动了：它既不知道今天的新闻、也看不到你本地的项目代码，更没办法自己运行一条测试命令来验证自己写的代码有没有 Bug。这三道局限正好串起了整本书接下来的主线：第 03 章让模型听懂人话并学会诚实，第 04 章加上深度推理与工具调用，第 05–12 章则把模型组装成能读文件、改代码、跑测试的现代 Agent 系统。',
      },
    ],
  },
];

export function L02TrainingView() {
  const [trainStage, setTrainStage] = useState<TrainStageId>('init');
  const [s1, s2, s3, s4] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 2.1 Pre-training 4-Step Full Panorama (Single Training Progress Control Only) */}
      <BookSection
        id="sec-training-temp"
        numberLabel="2.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        concepts={s1.concepts}
        isFirst
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              切换训练阶段，同步观察四步闭环中的概率、Loss、梯度与步长如何收敛：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: 'init', label: '刚初始化' },
                  { id: 'mid', label: '训练中期' },
                  { id: 'converged', label: '收敛后期' },
                ] as const
              ).map((st) => {
                const active = trainStage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setTrainStage(st.id)}
                    className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                      color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        figure={<TrainingLoopSvg trainStage={trainStage} />}
        insights={s1.insights}
      />

      {/* 2.2 Scaling Laws & Chinchilla (All 3 Real-World Ratios Displayed Side-by-Side) */}
      <BookSection
        id="sec-scaling-chinchilla"
        numberLabel="2.2"
        shortLabel={s2.shortLabel}
        title={s2.title}
        lead={s2.lead}
        concepts={s2.concepts}
        figure={<ScalingChinchillaSvg />}
        insights={s2.insights}
      />

      {/* 2.3 GPT-1 → GPT-3 Evolution (All 3 Generations Displayed Side-by-Side) */}
      <BookSection
        id="sec-gpt-evolution"
        numberLabel="2.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        concepts={s3.concepts}
        figure={<GptEvolutionSvg />}
        insights={s3.insights}
      />

      {/* 2.4 GPT-3 Three Fundamental Limitations (All 3 Walls & Solutions Displayed Top-to-Bottom) */}
      <BookSection
        id="sec-gpt3-wall"
        numberLabel="2.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        concepts={s4.concepts}
        figure={<Gpt3WallsSvg />}
        insights={s4.insights}
      />
    </div>
  );
}
