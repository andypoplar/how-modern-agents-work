import { useState } from 'react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import {
  AlignAlgoAblationSvg,
  FlashAttentionSvg,
  OpenMultimodalSvg,
  RlhfPipelineSvg,
  type ContextLenId,
  type L03AspectId,
} from './L03AlignmentSvgs';

interface AspectSpec {
  id: L03AspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
}

const ASPECTS: AspectSpec[] = [
  {
    id: 'rlhf-pipeline',
    code: '01',
    shortLabel: '从基座模型到对话助手：RLHF 三步对齐',
    title: '',
    lead: '第 02 章我们看到，刚跑完预训练的基座模型虽然读遍海量文本，但它的目标始终只是“接着往下猜下一个词”。你问它“怎么学好英语？”，它很可能顺着网页常见套路续写“怎么学好日语？点击领取免费课程……”。怎么把它变成真正听懂指令、知道自己该回答问题的对话助手？2022 年 InstructGPT 与 ChatGPT 跑通了一条经典路线——RLHF（基于人类反馈的强化学习），按因果一步步拆成三阶段：',
    concepts: [
      {
        term: '什么是后训练对齐（Alignment）？',
        desc: '在海量预训练完成之后，再做的一轮轻量训练。它的主要目的不是往模型里硬塞新百科知识，而是调整输出行为——让模型听懂人类指令、按对话方式作答，并学会拒绝有害请求。',
      },
      {
        term: '为什么拆成三步：SFT → 奖励模型 → 强化学习？',
        desc: '先用示范问答教会模型“一问一答”的格式（SFT），再靠人类对候选回答排优劣训出自动打分的奖励模型（Reward Model），最后让模型对照分数在线试错调优（PPO）。',
      },
    ],
    insights: [
      {
        tag: '第 1 步 · SFT（监督微调）',
        heading: '先解决“只会续写、不会回答”：拿高质量示范问答教会对话格式',
        body: '起点上的基座模型并没有“助手”这个概念。SFT 阶段的做法很直接：准备数万条高质量的“用户提问 → 理想回答”示范（例如 InstructGPT 论文使用了约 1.3 万条示范），沿用第 02 章同样的交叉熵损失继续微调（通常只对回答部分计算误差）。模型很快就能明白“现在需要回答问题，而不是接着续写网页”。但紧接着会撞上两个现实瓶颈：一是让人类专家从零撰写大量满分长回答成本很高、很难规模化；二是只给正面示范，模型很难分清“80 分的普通回答”和“95 分的好回答”差在哪里，也缺少对糟糕回答的明确惩罚。',
      },
      {
        tag: '第 2 步 · 奖励模型（Reward Model）',
        heading: '手写满分答案太贵，不如请人类给候选回答排优劣',
        body: '让人从零写一篇满分回答很难，但把模型针对同一问题生成的几个回答摆在眼前，排出「A 最好 > B 一般 > C 最差」要轻松得多，也更容易覆盖有帮助、诚实、安全等细致偏好（InstructGPT 论文采集了约 3.3 万条这类人类排序题）。利用这些排序记录，就可以训练一个专门负责打分的奖励模型（通常从 SFT 模型初始化，把输出词表的最后一层换成输出单个分数的打分层；工程上奖励模型也可以小于主模型，例如 InstructGPT 用 6B 奖励模型为最高 175B 的策略模型打分）：以后给它任意一段“问题 + 回答”，它都能给出一个反映人类偏好高低的分数（如示意图中 A 得 +2.4、C 得 −2.1）。',
      },
      {
        tag: '第 3 步 · PPO 强化学习 + KL 散度惩罚',
        heading: '对照分数在线试错调优，但为什么直接追高分会翻车？',
        body: '有了自动打分的奖励模型后，就可以让模型自己回答大量问题：得分高的写法调高概率、得分低的写法压低概率（即 PPO 近端策略优化）。但这里很快会冒出一个棘手问题：奖励模型本身也是神经网络，不可能完美无缺；如果不加约束地一味追求高分，模型很快会学会钻空子——堆砌“非常感谢您精彩的提问”这类空洞讨好的套话，甚至输出莫名其妙的重复文本来骗高分，业内称为奖励劫持（Reward Hacking）。解决办法很直接：保留一份参数冻结的初始 SFT 模型作为参考模型，一旦正在训练的模型说话分布偏离它太远，就在总奖励里按偏离程度扣分把它拉回来——这就是 KL 散度惩罚（KL Penalty）。',
      },
      {
        tag: '这一步解决了什么，还留下哪些边界？',
        heading: '模型终于听懂了人话，但后训练跨不过三道边界，也留下了成本难题',
        body: '走完这三步，模型终于从文本续写器变成了可用、安全的对话助手。但后训练的数据量远小于预训练，有三道清晰边界需要提前认清：① 难以靠它灌注大量新知识——预训练读的是万亿级语料，后训练只有几万到几十万条对话，模型原本不知道的新知识或实时信息没法靠后训练补齐；② 无法根除幻觉——标注员通常更偏爱流畅自信的完整回答，而且很多传统评测榜按“答对 +1、承认不知道和答错同为 0 分”计分（OpenAI 2025 年论文《Why Language Models Hallucinate》指出了这种激励），导致模型在不确定时更倾向去猜而非诚实拒答，事实核验仍须依赖第 10 章的外部检索与工具；③ 主观偏好打分很难教出严密的多步数学和代码推理（这是第 04 章要解决的问题）。而眼下最先卡住整个行业的，是一个更直接的工程痛点——PPO 训练太吃显存，普通团队根本训不起。',
      },
    ],
  },
  {
    id: 'ppo-dpo-grpo',
    code: '02',
    shortLabel: '后训练算法演进：PPO、DPO 与 GRPO',
    title: '',
    lead: '3.1 节的经典 PPO 虽然造出了 ChatGPT，但在很长一段时间里几乎只有大厂训得起——因为训练时必须在显存里同时塞进 4 个大模型，显存开销和调参难度都极高。2023 到 2025 年，后训练算法沿着「怎么少养几个模型、又尽量保住探索能力」的思路，连续做了两轮关键减法：',
    concepts: [
      {
        term: '经典 PPO 为什么要在显存里放 4 个模型？',
        desc: '① 正在更新的策略模型（Actor）；② 冻结的参考模型（Reference），用来算 KL 散度惩罚；③ 冻结的奖励模型（RM），负责打分；④ 同步训练的价值模型（Critic），用来预判“这道题平均大概能拿几分”，帮主模型判断这次回答算超常发挥还是失常。Actor 和 Critic 都要存权重、梯度和优化器状态，是真正的显存大头。',
      },
      {
        term: '离线优化（Offline）vs 在线强化学习（Online）',
        desc: '离线优化只用提前收集好的静态“好回答 / 差回答”数据对训练，简单稳定，但很难超越题库里已有的解法；在线强化学习让模型一边现场做题、一边拿实时反馈改错，更适合需要多步探索的数学和编程难题。',
      },
    ],
    insights: [
      {
        tag: '起点 · PPO-RLHF（2022 普及）',
        heading: '在线试错上限高，但多养一个可训练的价值模型（Critic）门槛极高',
        body: '对照上图第 1 行：2017 年提出的 PPO 在 2022 年成为大模型对齐的标配。它支持在线探索，但为了稳住训练过程，除了主模型 Actor，还必须同步训练一个价值模型（Critic，常见实现中往往与主模型或奖励模型同量级）——否则模型拿到 +2.4 分时，根本不知道这算发挥超常还是这题本来就容易拿分。两个可训练模型叠加上冻结的参考模型和奖励模型，显存成本和调参难度让绝大多数开源团队望而却步。于是大家自然问出第一个问题：能不能干脆绕开复杂的在线强化学习，把奖励模型和价值模型都省掉？',
      },
      {
        tag: '第一轮减法 · DPO（2023）',
        heading: '直接用静态偏好对微调，显存大减、训练极稳，引爆开源对话模型',
        body: '2023 年斯坦福提出的 DPO（直接偏好优化）给出了一个巧妙的数学化简：不需要单独训奖励模型，也不需要在线采样和价值模型。只要拿着提前整理好的“同一问题的好回答 vs 差回答”数据对，直接对照冻结的参考模型调整权重——让主模型更倾向输出好回答、更排斥差回答即可。显存里只剩 1 个可训练模型 + 1 个冻结参考模型，训练稳定性接近普通微调，迅速推动了 2023–2024 年开源对话模型的繁荣。但它也留下了新痛点：原始 DPO 属于离线学习，只能照着固定题库学对话风格，很难靠自己反复试错去突破数学和写代码的难题上限（社区后续虽提出迭代式在线 DPO，但在复杂推理上仍需要更彻底的在线强化学习）。',
      },
      {
        tag: '第二轮减法 · GRPO（2024–2025）',
        heading: '用“同题多答取平均分”替代价值模型，重新跑通大规模在线 RL',
        body: '既然价值模型（Critic）存在的目的只是帮主模型估一个“基准分”，DeepSeek 在 2024 年的 DeepSeekMath 中提出、并在 2025 年 DeepSeek-R1 中规模化验证了更直接的办法——GRPO（组相对策略优化）：对同一道题让主模型一口气生成一组回答（如 DeepSeek-R1-Zero 采样 16 条、DeepSeekMath 采样 64 条），直接拿这组回答的平均分当基准线，再按组内分数差距做标准化——高于平均的加强、低于平均的削弱，彻底砍掉了最吃显存的价值模型！这里要分清一件常被混淆的事：GRPO 本身只负责“省掉价值模型”，并不绑定某一种打分方式——它既可以接神经网络奖励模型（如 DeepSeekMath，以及 DeepSeek-R1 正式版的通用对话阶段），也可以在数学和编程这类有绝对对错标准的任务上，把奖励模型进一步换成零显存占用的规则验证器（代码单元测试通不通过、数学最终答案对不对，如 DeepSeek-R1-Zero，也是第 04 章 RLVR 的核心）。当然，省掉价值模型不代表没有新代价：每题要在线生成多条长回答，采样吞吐与 KV Cache 显存管理随即成了新的工程重点。',
      },
    ],
  },
  {
    id: 'flash-attention',
    code: '03',
    shortLabel: '打破长上下文显存墙：FlashAttention',
    title: '',
    lead: '模型能正常对话、对齐成本也降下来之后，真正用起来马上会撞上第二道墙——读不了长文章和大型代码库。还记得第 01 章讲过的自注意力吗？标准实现要把句中所有词两两之间的相关性写成一张 N × N 的大表，序列一拉长到 128K，光这张中间表就能把显卡显存撑爆。2022 年提出的 FlashAttention 从 GPU 硬件结构下手，打破了这道显存墙：',
    concepts: [
      {
        term: '先看懂 GPU 里的两级存储：大仓库（HBM）vs 工作台（SRAM）',
        desc: '以论文基准卡 A100 80GB 为例：显卡标称的 80 GB 主显存叫 HBM，容量大但离计算核心远、搬运速度相对慢（约 2.0 TB/s）；紧贴计算核心还有一块片上高速缓存叫 SRAM，容量只有约 20 MB，但读写速度接近 19 TB/s（快了近 10 倍）。',
      },
      {
        term: '标准注意力为什么又慢又爆显存？',
        desc: '现代 GPU 做乘法极快，真正拖后腿的往往不是算不动，而是来回搬运数据太慢（内存带宽受限）：标准注意力每算一步都要把庞大的 N × N 中间矩阵写回慢速 HBM，再读回 SRAM 算 Softmax 又写回 HBM。句子越长，既堵死带宽，又把主显存按 N² 迅速占满。',
      },
    ],
    insights: [
      {
        tag: '核心做法 · 分块搬进工作台，一口气算完再写回',
        heading: '分块计算（Tiling）+ 在线 Softmax，把额外中间显存从 O(N²) 压到 O(N)',
        body: '既然 20 MB 的片上高速缓存 SRAM 装不下整张 N × N 大表，FlashAttention 就把 Q、K、V 切成刚好能放进 SRAM 的小块：每搬进来一小块，就在高速片内一口气完成点积、通过在线 Softmax（Online Softmax）动态修正归一化系数并乘以 V，算完直接把最终结果写回主显存 HBM，全程绝不把完整的 N × N 中间矩阵落进 HBM。你可以切换上方开关和序列长度（4K / 32K / 128K），看同一口径下“单头额外注意力中间显存（不含两边都必须存的 Q、K、V、O）”的差距：128K 长度下，标准注意力仅单头 FP16 的 N × N 矩阵就要吃掉 32 GB（几十个头叠加瞬间溢出）；而以 FlashAttention-2（2023）为例，只需在 HBM 额外保存一条长度 N 的 FP32 归一化统计量（logsumexp 向量），128K 下仅占 512 KB（初代 FlashAttention 需存最大值与求和两条向量，也仅约 1 MB），直接把额外中间显存从 O(N²) 压到 O(N)。',
      },
      {
        tag: '没有精度损失，但也别误会它解决了全部长上下文难题',
        heading: '数学结果与标准注意力严格等价（训练与长文预填充提速 2～4 倍），但计算量仍是 O(N²)',
        body: '很多人初听以为 FlashAttention 是靠“只看附近几个词”来省显存，其实完全不是——它利用 Softmax 可以分段合并的数学性质，计算结果与标准注意力严格等价（仅存在正常浮点舍入差异）。因为省掉了大量缓慢的 HBM 来回搬运，在训练与长序列预填充（Prefill）阶段通常可提速 2～4 倍（单 Token 逐词解码阶段的并行优化则由后续的 FlashDecoding 接力解决）；训练反向传播需要注意力权重时，只需用前向留下的小统计量在高速 SRAM 里按块临时重算（反向重计算，用极便宜的算力换昂贵的显存空间与带宽）。同时也要看清它的边界：FlashAttention 解决的是显存占用与带宽瓶颈，并没有减少注意力本身 O(N²) 的计算量；现代模型能从 4K 真正扩展到 128K 乃至 100 万 Token，还叠加了 RoPE 长度外推（NTK / YaRN）、KV Cache 压缩（GQA / MLA，见第 04 章）以及多卡序列并行（Ring Attention 等）一整套系统工程。',
      },
    ],
  },
  {
    id: 'open-multimodal',
    code: '04',
    shortLabel: '原生多模态与开源生态演进',
    title: '',
    lead: '既能听懂人话，又能一口气读完几十万字之后，2022 到 2024 年间大模型顺理成章迈出了走出纯文本聊天框的三步——看图听声不再靠多个模型生硬拼接、开源权重迅速缩小与闭源的差距，并且第一次具备了调用外部程序的能力：',
    concepts: [
      {
        term: '什么是原生多模态（Native Multimodal）？',
        desc: '不再用“语音转文字模型 + 文本大模型 + 文字转语音模型”接力拼接，而是把文本 Token、图像切块（Patch）与音频帧统一编码成同维度向量，放进同一个 Transformer 主干一起做注意力计算。',
      },
      {
        term: '什么是开源权重（Open Weights）？',
        desc: '模型发布方公开训练完成后的完整模型参数文件（如 .safetensors）与推理架构定义，使企业和开发者能够在自有显卡上私有化部署或二次微调（注意：开源权重通常不等于公开全部预训练语料与训练脚本）。',
      },
    ],
    insights: [
      {
        tag: '看懂左图 · 为什么原生多模态比“多模型拼接”强得多？',
        heading: '跨模态共享同一个注意力空间，大幅压低延迟并保住原始细节',
        body: '早期语音助手靠三个独立模型接力：先语音识别（ASR）转成文字，再交给文本大模型生成回复，最后经语音合成（TTS）读出来。这样不仅端到端延迟动辄好几秒，更致命的是信息在“转成纯文字”的那一刻就丢光了——说话人的犹豫、反讽语气，以及图片里的精细排版都没了。2024 年起，Gemini 1.5 将原生多模态输入（文本、图像、音频、视频）扩展到了百万级上下文；GPT-4o 进一步打通了文本、视觉与音频的端到端原生输入和实时语音输出，把交互延迟压进数百毫秒，同时保留语气与视觉细节。',
      },
      {
        tag: '看懂右图 · 开源生态追近与工具调用的起点',
        heading: '开源权重打破垄断，Function Calling 与编码突破把接力棒交到 Agent 时代',
        body: '同一时期还有两个决定后续格局的转折：① 开源权重走向成熟——从 Meta 推出可商用的 Llama 2 与 Llama 3.1（含 405B），到 Mistral、Qwen2 等系列密集迭代，私有化部署和领域微调从概念变成常态；② 模型第一次学会“伸手调工具”——2023 年 6 月 OpenAI 在 API 中引入 Function Calling（函数调用），专门微调使模型能够稳定输出结构化 JSON 去调用外部接口；2024 年 6 月 Claude 3.5 Sonnet 又把跨文件理解和修改代码的能力拉过实用门槛。但到这里行业马上又面临新挑战：互联网上高质量的公开预训练语料增速放缓，大模型推理依然昂贵，复杂难题靠直觉抢答也容易翻车——下一章（第 04 章）我们接着看，大模型如何用新架构降算力、用推理模型先打草稿再作答，最终长成今天能自主执行任务的 Agent。',
      },
    ],
  },
];

export function L03AlignmentView() {
  const [flashOn, setFlashOn] = useState<boolean>(true);
  const [ctxLen, setCtxLen] = useState<ContextLenId>(128);

  const [s1, s2, s3, s4] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 3.1 RLHF 3-Step Panorama */}
      <BookSection
        id="sec-rlhf-3steps"
        numberLabel="3.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        concepts={s1.concepts}
        isFirst
        figure={<RlhfPipelineSvg />}
        insights={s1.insights}
      />

      {/* 3.2 PPO vs DPO vs GRPO Training Component Matrix */}
      <BookSection
        id="sec-ppo-dpo-grpo"
        numberLabel="3.2"
        shortLabel={s2.shortLabel}
        title={s2.title}
        lead={s2.lead}
        concepts={s2.concepts}
        figure={<AlignAlgoAblationSvg />}
        insights={s2.insights}
      />

      {/* 3.3 FlashAttention Interactive Experiment */}
      <BookSection
        id="sec-flash-attention"
        numberLabel="3.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        concepts={s3.concepts}
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                注意力实现：
              </span>
              <div
                className="inline-flex items-center gap-1 rounded-full p-0.5"
                style={{ backgroundColor: 'var(--color-tab-track)' }}
              >
                <button
                  type="button"
                  onClick={() => setFlashOn(false)}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: !flashOn ? 'var(--color-danger)' : 'transparent',
                    color: !flashOn ? '#ffffff' : 'var(--color-text-secondary)',
                  }}
                >
                  标准注意力 O(N²)
                </button>
                <button
                  type="button"
                  onClick={() => setFlashOn(true)}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: flashOn ? 'var(--color-success)' : 'transparent',
                    color: flashOn ? '#ffffff' : 'var(--color-text-secondary)',
                  }}
                >
                  FlashAttention O(N)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                序列长度 N：
              </span>
              <div
                className="inline-flex items-center gap-1 rounded-full p-0.5"
                style={{ backgroundColor: 'var(--color-tab-track)' }}
              >
                {([4, 32, 128] as const).map((len) => {
                  const active = ctxLen === len;
                  return (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setCtxLen(len)}
                      className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                        color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                      }}
                    >
                      {len}K
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        }
        figure={<FlashAttentionSvg flashOn={flashOn} ctxLen={ctxLen} />}
        insights={s3.insights}
      />

      {/* 3.4 Native Multimodal & Open-Weights Evolution */}
      <BookSection
        id="sec-open-multimodal"
        numberLabel="3.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        concepts={s4.concepts}
        figure={<OpenMultimodalSvg />}
        insights={s4.insights}
      />
    </div>
  );
}
