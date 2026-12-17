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
    shortLabel: '从基座到对话助手：RLHF 三步对齐',
    title: '',
    lead: '第 02 章最后看到，刚跑完预训练的基座模型虽然装满了知识，但只会把你的提问当成网页接着往下续写，也不懂得什么回答才算有用、诚实、无害。要把它变成听懂人话的对话助手，不需要从头重训，而是做一轮「后训练对齐」——最经典的路线就是 RLHF（人类反馈强化学习），分三步把模型的输出行为调准：',
    concepts: [
      {
        term: '什么是「后训练对齐（Alignment）」？',
        desc: '在海量预训练完成之后，再做的一轮轻量微调与偏好训练。它主要不是往权重里塞新百科知识，而是教模型“该怎么和人对话、什么该答、什么该拒绝”。',
      },
      {
        term: '为什么分三步：SFT → 奖励模型 → 强化学习？',
        desc: '先用少量人工示范把模型教成“问答助手”（SFT），再请人类给多个回答排优劣训出“自动打分裁判”（奖励模型），最后让模型对照裁判的分数反复试错调优（PPO 近端策略优化）。',
      },
    ],
    insights: [
      {
        tag: '第 1 步 · SFT（监督微调）',
        heading: '拿几万条人工写好的标准问答微调，立刻教会“一问一答”的助手格式',
        body: '起点上的基座模型看到“怎么学好英语？”，会顺着续写“怎么学好日语？点击领取免费课……”。第 1 步只需要准备几万条人工写好的“用户问 → 助手答”示范对话，沿用第 2 章同样的交叉熵 Loss 继续微调权重，模型很快就能明白“现在需要回答问题，而不是续写广告网页”。但人工手写满分长答案太贵，而且只靠正面示范很难让模型分清“80 分的普通回答”和“95 分的好回答”差在哪里。',
      },
      {
        tag: '第 2 步 · 训练奖励模型（Reward Model）',
        heading: '让人类做“选择题（排优劣）”而不是“作文题（写满分答案）”',
        body: '自己写一篇满分回答很难，但看 3 个回答排出「A 最好 > B 一般 > C 最差」却非常快，效率高出 10 倍。把大量这种人类排序记录喂给另一个大模型，就能训出一个自动打分裁判——奖励模型（Reward Model）：以后随便丢给它一段“问题 + 回答”，它都能给出一个接近人类喜好的分数（如图中 A 得 +2.4、C 得 −2.1）。',
      },
      {
        tag: '第 3 步 · PPO 强化学习 + KL 安全绳',
        heading: '按裁判分数反复试错更新权重，同时拴一根安全绳防模型“刷分作弊”',
        body: '有了自动打分裁判后，就可以让模型自己回答几十万道题：每答完一题就让裁判打分，拿高分的写法调高概率、拿低分的写法压低概率（即 PPO 强化学习）。但这里有个著名陷阱：裁判模型本身也有漏洞，如果不加限制，模型很快会学会堆砌“非常感谢您精彩的提问、总而言之……”这类讨好裁判的空洞套话甚至乱码来骗高分（行业称「刷分作弊 / Reward Hacking」）。因此必须保留一份锁死不动的原始 SFT 模型作参照，一旦正在训练的模型说话方式偏离原来太远，就按偏差大小（KL 散度）扣分把它拉回来。',
      },
      {
        tag: '后训练对齐的边界 · 它能做什么，做不到什么？',
        heading: '它负责把已有知识“引出来、答得像助手”，但跨不过三道硬边界',
        body: '经过 SFT 与 RLHF 后，基座模型终于能听懂指令、按对话格式作答并拒绝有害请求（这正是 ChatGPT 破圈的关键）。但后训练只改动权重里的一小部分行为习惯，它有三道清晰的边界：① 不能靠它灌入海量新知识——预训练读的是万亿级语料，后训练只有几万到几十万条对话，模型原本不知道的新知识或今天的新闻，没法靠后训练硬塞进去；② 不能彻底消灭幻觉——不仅人类标注员偏爱“分点清晰、语气自信”的回答，全行业主流评测榜也大多只按准确率计分（说“我不知道”稳拿 0 分，瞎猜至少有蒙对的概率，这正是 OpenAI 2025 年论文指出的“刷题考试激励”），结果模型被系统性推向自信猜答案而非诚实拒答（事实核验仍须靠第 10 章的外部检索与工具查证）；③ 主观偏好打分教不出严谨的多步数学与代码推理——这正是第 4 章需要引入客观程序裁判与推理模型的原因。',
      },
    ],
  },
  {
    id: 'ppo-dpo-grpo',
    code: '02',
    shortLabel: '后训练算法演进：PPO、DPO 与 GRPO',
    title: '',
    lead: '3.1 节的经典 PPO 虽然造出了 ChatGPT，但训练时必须在显卡显存里同时塞进 4 个大模型，算力极贵、调参极难。2023 到 2025 年，后训练算法走出了一条持续「做减法」的演进路线：',
    concepts: [
      {
        term: '为什么经典 PPO 要在显存里同时塞 4 个大模型？',
        desc: '① 正在训练更新的主模型（Actor）；② 锁死权重、用来算 KL 安全绳的参考模型（Reference）；③ 锁死权重、负责给回答打分的奖励模型（RM）；④ 同步训练、负责估计每一步大概能拿多少基准分的估分模型（Critic）。',
      },
      {
        term: '离线学习（Offline）vs 在线探索（Online）',
        desc: '离线学习只用提前收集好的静态“好答案 / 差答案”题库训练，简单稳定但上限受限于题库；在线探索让模型一边现场解题、一边拿实时反馈改错，更适合需要多步试错的数学与编程任务。',
      },
    ],
    insights: [
      {
        tag: '第 1 行 · PPO-RLHF（2022 普及 · 4 个模型同驻显存）',
        heading: '在线试错上限高，但 4 模型驻留（约 2 倍于 DPO/GRPO 显存）与复杂调参门槛极高',
        body: '对照上图第 1 行：PPO 算法早在 2017 年提出，2022 年随 ChatGPT 普及到对话对齐中。为了在线做强化学习，PPO 不仅要放正在训练的主模型和锁死的参考模型，还要再放一个奖励模型打分，外加一个和主模型一样大的估分模型（Critic）去预测“这题平均大概能拿多少分，好判断当前回答算超常发挥还是失常”。4 个百亿级大模型同时驻留显存，光显卡租金和训练稳定性调试就让绝大多数开源团队望而却步。',
      },
      {
        tag: '第 2 行 · DPO（2023 · 砍掉 2 个模型，直接离线学偏好对）',
        heading: '通过数学化简去掉奖励模型与 Critic，直接拉高好答案、压低差答案',
        body: '2023 年斯坦福提出的 DPO（直接偏好优化）发现：不需要单独训一个奖励模型，也不需要在线反复生成和 Critic 估分。只要拿着提前整理好的“同一问题的好回答 vs 差回答”数据对，直接按公式调整权重——让主模型相对参考模型更倾向输出好回答、更排斥差回答即可。显存直接砍半（只需 2 个模型），训练像普通微调一样稳定，瞬间引爆了开源对话模型的繁荣。缺点是属于离线学习，容易过拟合固定题库，难以靠自主探索突破数学和写代码的难题上限。',
      },
      {
        tag: '第 3 行 · GRPO（2024–2025 · 砍掉 Critic，用组内平均分重启在线探索）',
        heading: '保留在线试错能力，改用“同题生成一组互相比较”+ 客观规则裁判',
        body: '既然写代码、做数学题有绝对客观的对错标准（代码跑单元测试通不通过、数学题算出的最终答案对不对），根本不需要主观打分的奖励模型——直接用不占显存的程序裁判就行！DeepSeek 于 2024 年（DeepSeekMath）提出、2025 年（DeepSeek-R1）规模化验证的 GRPO（组相对策略优化）更进一步砍掉了占显存的 Critic 模型：对同一道题让主模型一口气生成一组回答（例如 8～16 个），拿这组回答的平均分当作基准线，高于平均分的解法就强化、低于平均分的就抑制。只用 2 个模型显存就跑通了大规模在线强化学习，直接开启了第 04 章的推理模型时代。',
      },
    ],
  },
  {
    id: 'flash-attention',
    code: '03',
    shortLabel: '打破长上下文显存墙：FlashAttention',
    title: '',
    lead: '模型听懂指令之后，下一个拦路虎是「读不了长文章」。还记得第 1 章 1.1 节留下的隐患吗？自注意力要算全句所有词两两之间的关联，中间矩阵大小按 N × N 增长——1.3 节的 RoPE 解决了词序偏移，但句子一拉长到 128K，光中间矩阵就会把显卡显存撑爆。2022 年的 FlashAttention 从显卡硬件结构入手打破了这道墙：',
    concepts: [
      {
        term: '先认清 GPU 里的两层存储：大而慢的 HBM vs 小而快的 SRAM',
        desc: '以经典的 A100 80GB 显卡为例：显卡自带的 80 GB 大显存叫 HBM，容量大但离计算核心远、搬运速度相对慢（约 2 TB/s）；紧贴计算核心有一小块片上高速缓存叫 SRAM，容量只有约 20 MB，但读写速度接近 19 TB/s（快近 10 倍）。',
      },
      {
        term: '标准注意力为什么又慢又爆显存？',
        desc: 'GPU 的乘法计算其实极快，真正拖慢速度的是「在 HBM 和 SRAM 之间反复搬运巨大的 N × N 中间矩阵」——先算完写回 HBM，再读出来算 Softmax 又写回 HBM，窗口一长既堵带宽又把显存占满。',
      },
    ],
    insights: [
      {
        tag: '核心做法 · 切小块塞进 SRAM，全程不落回主显存',
        heading: '分块计算（Tiling）+ 增量 Softmax，把显存占用从 O(N²) 压到 O(N)',
        body: '把上方算法在「标准注意力 O(N²)」与「FlashAttention O(N)」之间切换，再把窗口从 4K 拉到 128K 可以直观看到差距（按单头维度 128、FP16 理论估算）：标准算法在 128K 窗口下，哪怕只算 1 个注意力头的中间矩阵就需要 32 GB 显存，几十个头叠加瞬间撑爆显卡；而 FlashAttention 把 Q、K、V 切成刚好能放进 20 MB 高速缓存 SRAM 的小块，每搬进来一小块就在片内一口气算完点积、用增量公式（Online Softmax）同步更新归一化结果并乘以 V，算完直接丢弃中间块，全程绝不把完整的 N × N 矩阵写回大显存 HBM。128K 窗口下单头显存从 32 GB 骤降到 32 MB。',
      },
      {
        tag: '精确等价 · 不是“丢掉部分词”的近似打折',
        heading: '数学公式与标准注意力严格等价，同时提速 2～4 倍',
        body: '很多人误以为 FlashAttention 是靠“只看附近几个词”来省显存，其实完全不是——它利用 Softmax 可以分段合并的数学性质，在数学公式上与标准注意力严格等价（非近似裁剪，仅存在极微小的浮点舍入差异）。由于省掉了海量缓慢的 HBM 数据搬运，训练和推理反而提速 2～4 倍。在训练反向传播需要用到注意力权重时，它只需临时按小块在极速 SRAM 里瞬间重算一遍（用极便宜的计算换极其昂贵的显存读写）。正是 RoPE（第 01 章）叠加 FlashAttention，让上下文窗口从 2022 年的 4K 一路飙升到 128K 乃至 100 万 Token。',
      },
    ],
  },
  {
    id: 'open-multimodal',
    code: '04',
    shortLabel: '原生多模态与开源生态追平',
    title: '',
    lead: '既能听懂指令，又能一口气读完几十万字之后，2022 到 2024 年间大模型顺势完成了三件铺路大事——走出纯文本聊天框、开源权重追平闭源旗舰，并第一次具备了调用外部程序的能力：',
    concepts: [
      {
        term: '什么是「原生多模态（Native Multimodal）」？',
        desc: '不再用“语音转文字模型 + 文本大模型 + 文字转语音模型”接力拼接，而是把文字、图片切片、声音帧各自编码成同维度的向量，混进同一条 Token 序列交给同一个 Transformer 主干统一处理。',
      },
      {
        term: '什么是「开源权重（Open Weights）」？',
        desc: '模型公司把训练好的那 4 块矩阵数字文件公开发布出来，企业和开发者可以下载到自己的显卡上离线部署或二次微调，不再只能依赖单一厂商的云端 API。',
      },
    ],
    insights: [
      {
        tag: '看懂左图 · 为什么原生多模态比“多模型拼接”强得多？',
        heading: '文字、图像与语音共享同一个注意力空间，延迟骤降且不丢细节',
        body: '早期语音助手靠三个独立模型接力：先语音转文字，再丢给大模型，最后再把回复文字合成语音。这样不仅延迟高达好几秒，而且一旦转成纯文字，说话人的犹豫、讽刺语气以及图片里的排版细节就全丢了。2024 年的 GPT-4o 与 Gemini 1.5 把图片切块、音频切帧后直接投影成和文字一样的向量，全部送进同一个 Transformer——模型可以直接“听出语气、看懂截图”，端到端在几百毫秒内输出文字、语音甚至工具指令。',
      },
      {
        tag: '看懂右图 · 开源追平与通往现代 Agent 的前夜',
        heading: 'LLaMA / Qwen 打破闭源垄断，Function Calling 与编码突破点燃 Agent 时代',
        body: '2023 到 2024 年生态格局发生了三个关键转折：① 开源崛起——从 Meta 开放可商用的 LLaMA 2、Mistral 发布高效开源模型，到 LLaMA 3.1 405B 与 Qwen 追平闭源旗舰，私有部署成为现实；② 2023 年 6 月 OpenAI 推出 Function Calling（函数调用），首次在 API 层面专门微调支持输出规范 JSON 指令去调用外部接口，不再困在聊天框里；③ 2024 年 6 月 Claude 3.5 Sonnet 把真实多文件工程写代码能力拉过实用门槛。但紧接着行业就撞上了新问题：互联网上的优质公开文本快被读完了，模型推理也依然很贵——第 04 章将拆解大模型如何靠架构省算力、靠深度思考突破瓶颈，并正式长成今天的 Agent。',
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
      {/* 3.1 RLHF 3-Step Panorama (All 4 Stages Visible Simultaneously) */}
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

      {/* 3.2 PPO vs DPO vs GRPO GPU Memory Slot Matrix (All 3 Stacked Simultaneously) */}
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

      {/* 3.3 FlashAttention Interactive Experiment (Genuine Causal Toggle + Window Slider) */}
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
                算法开关：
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
                拉长输入窗口：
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

      {/* 3.4 Native Multimodal & Open-Weights Parity (All Visible Simultaneously) */}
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
