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
    lead: '读完第 01 章，你可能马上会冒出一个问题：Transformer 的结构确实很巧妙，但刚建好的模型里，几十亿个参数（权重）全都是随机填进去的乱码数字——它到底是怎么一步步学会语法、常识和写代码的？答案并不神秘：把互联网上的普通文本直接变成“看前文猜下一词”的练习题，再反复执行下面这四步闭环。',
    concepts: [
      {
        term: '为什么不需要人工给海量文本打标签？',
        desc: '一段普通的句子本身就是现成的题目：把第 2 个词遮住，用第 1 个词去猜它；把第 3 个词遮住，用前 2 个词去猜它……靠第 01 章讲过的因果掩码，模型一次就能把整句话拆成一排“看前文猜下一词”的自监督练习题，直接拿海量公开文本训练。',
      },
      {
        term: '为什么“找方向”和“改参数”要拆成两步？',
        desc: '几十亿个参数牵一发而动全身，不能边算边改。所以先把所有参数该调大还是调小一次性算齐（反向传播，Backpropagation），再按统一的小步长一起往前迈一步（参数更新）。',
      },
    ],
    insights: [
      {
        tag: '第 1 步 · 前向传播（先做一遍题）',
        heading: '拿当前参数跑完前向计算，给每个候选词打一个概率',
        body: '给模型输入前文 "The cat sat on the"，用当前的权重跑完第 01 章讲过的前向传播，输出词表里每个候选词的概率（训练阶段直接拿原始得分做 Softmax，不启用推理时的 Temperature 采样温度）。刚初始化时参数全是随机数，模型对每个词几乎一视同仁。为了方便看清过程，上图把词表简化成了 4 个词；真实大模型的词表通常在 5 万到 15 万以上，刚起步时每个词分到的概率只有大约 0.002%。',
      },
      {
        tag: '第 2 步 · 交叉熵损失（算算错得多离谱）',
        heading: '用 −ln(P) 给预测打分：越把正确答案排在后面，惩罚涨得越猛',
        body: '拿到概率分布后，只看真实目标词（如图中的 "mat"）分到的概率 P，代入交叉熵损失公式 −ln(P)（自然对数，文献里常简写为 −log(P)）。之所以不用简单的 1 − P，是因为对数曲线在 P 很小时惩罚会急剧飙升：P = 0.50 时损失只有 0.69，一旦跌到 0.01，损失立刻跳到 4.61（真实 5 万词表随机初始化的初始损失约为 ln(50000) ≈ 10.8），从而在早期倒逼模型快速纠偏。还要注意一个新手常踩的误区：训练收敛后损失并不会降到 0——因为 "The cat sat on the ___" 后面接 mat、floor、sofa 都说得通，自然语言本身存在多义性（即不可约熵），真实预训练收敛后的平均损失通常停在 1.5～2.0 左右。',
      },
      {
        tag: '第 3 步 · 反向传播（查清每个参数该怎么调）',
        heading: '从结果倒推回每一层，一次算出所有参数的调整方向（梯度）',
        body: '参数分布在词嵌入、各层注意力投影（Wq/Wk/Wv/Wo）、前馈网络（FFN）、归一化层（RMSNorm / LayerNorm）与输出层里，动辄几十亿个，不可能逐个试错。反向传播（Backpropagation）从句尾算出的损失出发，利用微积分的链式法则从最后一层逐层反推回输入层，一次算出每个参数对损失的影响方向和大小——这就是梯度（∇）。以上图“初期 · 预热”阶段为例：正梯度（∇W₁ = +0.420）意味着把 W₁ 调大会让损失变大，所以下一步应该减小 W₁；负梯度（∇W₂ = −0.510）意味着把 W₂ 调大能让损失变小，所以下一步应该增大 W₂。这一步只计算并记录梯度，不修改参数。',
      },
      {
        tag: '第 4 步 · 参数更新（统一迈出一小步）',
        heading: '学习率先升后降、每次汇总大批量样本，经数万至上百万步迭代收敛',
        body: '有了梯度，优化器就沿负梯度方向统一微调所有参数（原理上即梯度下降 W ← W − lr · ∇；实际大模型训练普遍采用带自适应步长与权重衰减的 AdamW 优化器，每次汇总数百万 Token 的大批量平均梯度，整场预训练通常经历数万至上百万步迭代，如 GPT-3 约 9.4 万步、Llama 3 15T 语料则接近百万步量级）。你可以切换上方的三个阶段，观察学习率（lr）为什么不是固定不变的：刚初始化时权重是乱的，步子太大容易直接震荡跑飞，所以要先从小步长起步慢慢抬高——这叫学习率预热（Warmup）；等方向稳定后以峰值学习率高效推进；到了后期快接近谷底时，再按余弦曲线平滑缩小步长（Cosine Decay），避免来回跨过最优点。',
      },
    ],
  },
  {
    id: 'scaling-chinchilla',
    code: '02',
    shortLabel: 'Scaling Laws 与 Chinchilla',
    title: '',
    lead: '训练闭环跑通了，紧接着就撞上了一个极其现实的问题：训练一次大模型动辄花费数百万美元，手里有一笔固定算力预算时，怎么知道“加倍投入”就一定有回报？这笔算力又该花在“把模型做大”，还是“喂进更多数据”？2020 到 2024 年的三次认知反转，给出了清晰答案。',
    concepts: [
      {
        term: '三个核心变量：参数量 N、Token 量 D 与总计算量 C',
        desc: '参数量 N（常用单位 B = 10 亿）代表模型容量，越大越能装知识但也越占显存；数据量 D（常用单位 T = 1 万亿）代表预训练读过的 Token 总数（注意 Token 数不等同于自然语言词数）；两者相乘直接决定训练总计算量，稠密 Transformer 近似满足 C ≈ 6 × N × D。',
      },
      {
        term: '核心矛盾：只算“训练省钱”，还是算“上线推理省钱”？',
        desc: '把预算全押在大参数上，模型学不充分；把模型做小、拼命多喂数据，训练会多花算力，但上线后每次回答都更便宜、更快。下面三代模型的配比变化，本质上就是围绕这对矛盾做出的工程取舍。',
      },
    ],
    insights: [
      {
        tag: '第一重认知 · Scaling Laws（2020）',
        heading: '大模型不再像碰运气：算力、参数与数据同步放大，损失就会按规律稳定下降',
        body: '过去训练神经网络经常像“玄学调参”，加了机器未必更好。2020 年 OpenAI（Kaplan et al.）在大量实验中发现了规模法则（Scaling Laws）：在对数坐标下（看左图），只要把参数量 N、数据量 D 和总算力 C 按合适比例同步扩大，模型的交叉熵损失就会沿着一条极其平滑的幂律曲线稳定往下掉，逐步逼近语言本身的误差下限。这让大厂第一次敢于提前算账：还没开训，就能大致预估投入 10 倍算力能换来多大提升。',
      },
      {
        tag: '顺带解开一个高频疑惑 · 能力涌现（Emergence）',
        heading: '损失明明是平滑下降的，为什么复杂任务看起来像“突然跨台阶”？',
        body: '新手常会纳闷：左图里的误差明明是一点点降的，怎么多步算术、按示例推理这类任务看起来像到了某个规模突然跃升？看中图就能直观理解——这在很大程度上和“怎么打分”有关（Schaeffer et al., 2023）。做一道需要连续走对 5 步的题，按“全对才给 1 分”的精确匹配来算：单步准确率 70% 时，连对 5 步的概率只有 0.7⁵ ≈ 17%；等单步准确率平滑提升到 95% 时，连对 5 步的概率会猛涨到 0.95⁵ ≈ 77%。单步能力其实一直在平滑进步，只是严格的离散打分把它放大成了“跨门槛跃升”。也正因如此，这并不是死守在“100B 参数”的绝对红线——如今经过高质量数据充分训练的 7B/8B 小模型，早就全面超越了早期的 GPT-3 175B。',
      },
      {
        tag: '第二重反转 · Chinchilla 法则（2022）',
        heading: '早期超大模型配偏了：同等训练算力下，大约 20 Tokens / 参数最划算',
        body: '有了 Scaling Laws 的信心后，业界一开始以为“只要把参数堆大就行”。结果 2020–2021 年的 GPT-3（175B）和 DeepMind 自家的 Gopher（280B）都只训练了约 300B Token——平均每个参数只分到 1.1～1.7 个 Token，属于严重的欠训练（右图前两行，落在左图最优前沿的上方）。2022 年 DeepMind 的 Chinchilla 研究（Hoffmann et al.）重新核算后证明：如果目标是固定训练算力下把损失压到最低，参数量和数据量必须同比例放大，最优配比大约是 20 Tokens / 参数。结果仅 70B 参数但读满 1.4T Token 的 Chinchilla，直接击败了参数量是它 4 倍的 Gopher（280B）和 2.5 倍的 GPT-3（175B）。',
      },
      {
        tag: '第三重反转 · 推理时代再调整（2024+）',
        heading: '训练只花一次钱，上线推理天天花钱：小模型主动多喂数据换低成本',
        body: 'Chinchilla 算的是“单次训练最省算力”，但真实产品上线后，账本立刻变了：训练只是一次性投入，模型每天被全球用户调用几十亿次，长期推理的显存占用和响应延迟才是真正的大头，而推理开销直接跟着参数量走。于是 2024 年以后的中小尺寸模型（如右图第四行的 Llama 3 8B）主动打破 20:1，以仅 8B 的参数规模训练高达 15T Token（约 1,875 Tokens / 参数）——行业称为“面向推理成本优化的过训练”。训练时多花一次算力，换来上线后极低的显存与延迟账单。',
      },
    ],
  },
  {
    id: 'gpt-evolution',
    code: '03',
    shortLabel: 'GPT-1 到 GPT-3 的演进',
    title: '',
    lead: '知道了规模扩张的规律后，一个更吸引人的问题来了：把第 01 章里同一个 Decoder-only 结构不断放大 1,500 倍，模型只是“预测得更准了一点”，还是连人类使用 AI 的方式都被彻底改写了？顺着 GPT-1 → GPT-2 → GPT-3 三代看下来，答案一目了然。',
    concepts: [
      {
        term: '任务微调（Fine-tuning）为什么曾经很麻烦？',
        desc: '在 2018 年的旧范式里，预训练只是打底；每做一个具体功能（影评分类、翻译、问答），都得先人工收集几千上万条标注数据，再重新训练并修改模型权重。做 10 个业务，就得维护 10 套独立权重。',
      },
      {
        term: '上下文学习（In-Context Learning, ICL）改变了什么？',
        desc: '完全冻结模型权重不做任何再训练，只在输入框（Prompt）里给出几个示范例子，模型仅凭一次前向传播就能自己归纳规律、照着完成新题目——从“改权重适配任务”变成了“写提示词适配任务”。',
      },
    ],
    insights: [
      {
        tag: 'GPT-1（2018 · 1.17 亿参数）',
        heading: '起点：验证了通用预训练可行，但换个任务仍要重新微调权重',
        body: 'GPT-1 用约 8 亿词的书籍语料（BooksCorpus）证明了一件事：先用“预测下一词”把通用语言规律学进 Decoder-only 架构，再针对具体任务微调，效果远胜从零训练。不过它当时的容量还太小，听不懂直接的文字要求——想做影评情感判断，就得拿标注好的影评继续微调权重；想换成做翻译，又得另找翻译语料重训一套权重。',
      },
      {
        tag: 'GPT-2（2019 · 15 亿参数，放大 13 倍）',
        heading: '转折：不改权重、不给例子，靠网页里的自然标记也能直接完成任务',
        body: '主体结构几乎没动，只是把参数放大 13 倍、换成 40GB 的网页语料（WebText）。令人意外的现象出现了：冻结权重不动，不给示范样例，只要在英文报道末尾加上互联网上常见的总结标记（论文原实验用的是 "TL;DR:"），模型就能直接续写出文章摘要；在阅读理解与开放问答上也表现出不依赖微调的初步能力。虽然这时零样本（Zero-Shot）的准确率还比不上专门微调的模型，但行业第一次看到了“一个通用模型处理多类任务”的可能。',
      },
      {
        tag: 'GPT-3（2020 · 1,750 亿参数，放大 1,500 倍）',
        heading: '质变：给几个示例就能举一反三，开启“Prompt 驱动模型”的时代',
        body: '参数扩展到 1,750 亿、语料扩至约 3,000 亿 Token 后，质变真正发生：完全冻结参数不重训，只需在输入里摆上几个示范样例（例如论文里的英法翻译提示 "sea otter => loutre de mer | cheese =>"），模型仅凭一次前向计算就能照规律补出 "fromage"，在多项基准测试上直接逼近专门微调的模型。这种少样本上下文学习（Few-Shot ICL）彻底改写了 AI 应用开发方式——从此不再是“一个任务训一个模型”，而是围绕同一个大模型设计提示词与上下文。',
      },
    ],
  },
  {
    id: 'gpt3-walls',
    code: '04',
    shortLabel: 'GPT-3 暴露的三大局限',
    title: '',
    lead: '读到这里，你可能会产生一个很自然的新疑问：既然 2020 年的 GPT-3 就已经这么强了，为什么直到两年后的 ChatGPT 才真正走进大众视野，而今天大家又在搭建能读代码、跑测试的 Agent？答案其实早就埋在 2.1 节的训练目标里——因为预训练只教了它一件事：“接着把这段文字续写下去”。',
    concepts: [
      {
        term: '为什么称 GPT-3 为「纯预训练基座模型（Base Model）」？',
        desc: '基座模型刚跑完 2.1 节的海量文本预测，还没有经过“如何与人类对话”的后训练。它的参数里已经压缩了大量知识，但默认工作模式仍然是“续写互联网文本”，而不是一个遵循指令作答的对话助手。',
      },
    ],
    insights: [
      {
        tag: '局限 ① 只会按格式续写，还不懂得“回答你的指令”',
        heading: '你把它当助手提问，它却以为你在写一份待补全的试卷',
        body: '直接对基座版 GPT-3 输入“法国首都是哪里？”，它往往不会直接给出“巴黎”，而是顺着网页测验题库的常见排版往下续写“2. 德国首都是哪里？3. 日本首都是哪里？”。这不是因为它不知道巴黎，而是因为在 2.1 节的预训练目标里，它从未被教过“用户发问、助手作答”的对话分工。要解决这个问题，必须进入第 03 章的监督微调（SFT）。',
      },
      {
        tag: '局限 ② 概率拟合机制决定它容易一本正经地编造事实（幻觉）',
        heading: '权重不是精确数据库：高频常识记得牢，冷门孤立事实容易编造',
        body: '模型产生事实幻觉（Hallucination），不只是因为互联网语料里混着错误信息，更源于神经网络的存储方式——它把海量知识压缩成了概率分布，而不是像数据库那样精确查表。高频常识（比如“法国首都是巴黎”）在训练语料里出现过无数次，参数记得很牢；但遇到没有规律可推、在语料里只出现过一两次的冷门细节（比如某位学者的博士论文年份）时，模型无法凭空查证，只能顺着常见传记文风补出看似合理、实则虚构的年份与校名。这直接催生了第 03 章的拒答校准与第 10 章的外部知识检索（RAG）。',
      },
      {
        tag: '局限 ③ 预训练结束即冻结，看不见当下也操作不了外部世界',
        heading: '既不知道训练截止日后的新变化，也不能读本地文件或跑测试验证',
        body: '2.1 节的训练一旦结束，整套参数就冻结不动了：它不知道今天发生的新闻（知识截止日期，Knowledge Cutoff），看不到你电脑里的项目代码，也没办法执行一条测试命令来验证自己写的代码有没有 Bug。这三项局限正好串起了整本书接下来的脉络：第 03 章通过后训练对齐教会模型遵循指令与诚实作答；第 04 章加上深度推理与工具调用；第 05–14 章则拆解如何用外围运行时（Harness）把大模型组装成能查资料、改代码、跑测试的现代 Agent，并用真实任务串通全链路。',
      },
    ],
  },
];

export function L02TrainingView() {
  const [trainStage, setTrainStage] = useState<TrainStageId>('warmup');
  const [s1, s2, s3, s4] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 2.1 Pre-training 4-Step Loop (Warmup -> Peak -> Cosine Decay) */}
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
              切换训练阶段，观察预测概率、交叉熵损失、梯度与学习率（先预热、再峰值、后衰减）如何联动变化：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: 'warmup', label: '初期 · 预热' },
                  { id: 'mid', label: '中期 · 峰值' },
                  { id: 'converged', label: '后期 · 衰减' },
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

      {/* 2.2 Scaling Laws & Chinchilla */}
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

      {/* 2.3 GPT-1 → GPT-3 Evolution */}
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

      {/* 2.4 Base Model Three Fundamental Limitations */}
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
