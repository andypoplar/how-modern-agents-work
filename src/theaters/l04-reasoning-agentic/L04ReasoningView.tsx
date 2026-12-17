import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BookSection, type BookConcept } from '@/components/book/BookSection';
import {
  AgentHandoffSvg,
  DecadeTimelineSvg,
  FourLayerStackSvg,
  MoeAndMlaSvg,
  ReasoningRlvrSvg,
  type L04AspectId,
  type MoeTokenType,
  type ThinkingBudgetId,
} from './L04ReasoningSvgs';

interface AspectSpec {
  id: L04AspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  concepts?: BookConcept[];
  insights: { tag: string; heading: string; body: string }[];
}

const ASPECTS: AspectSpec[] = [
  {
    id: 'moe-mla',
    code: '01',
    shortLabel: '省算力与省显存：Sparse MoE 与 MLA',
    title: '',
    lead: '前面第 1、2 章留下一对尖锐矛盾：模型容量（参数量 N）越大越聪明，但上线推理时每吐 1 个词都要把全部权重从显存读一遍，长上下文的 KV Cache 也会越滚越大。2024 年起，两项底层架构升级同时破解了「算得太贵」和「KV 缓存太占显存」：',
    concepts: [
      {
        term: '稠密模型（Dense）vs 稀疏混合专家（Sparse MoE）',
        desc: '第 1 章的传统 Transformer 每处理 1 个词都要把全部 FFN 权重算一遍，叫稠密模型；Sparse MoE 把占总参数 2/3 的 FFN 拆成几十上百个小“专家”，每来 1 个词由路由器只挑少数几个专长专家干活，其余直接跳过。',
      },
      {
        term: '为什么长对话时 KV Cache 也会成为显存瓶颈？',
        desc: '第 1 章 1.2 节看到，KV Cache 会随对话长度不断滚动追加。传统多头注意力（MHA）给每个查询头都单独存一套 K 和 V，窗口一拉长、并发用户一多，单是 KV Cache 就会占满整张显卡。',
      },
    ],
    insights: [
      {
        tag: '看懂左图 · Sparse MoE 如何做到“大容量、低算力”？',
        heading: '把「装知识的总容量」和「每吐一个词的计算量」彻底拆开',
        body: '切换上方输入词（代码 / 数学 / 对话）可以看到：每进来一个词，轻量路由器（Router）只唤醒「常驻共享专家（处理基础语法常识）+ 少数几个最匹配的专长专家」，没被选中的专家直接跳过。以 DeepSeek-V3 为例，总参数高达 671B（足以装下海量知识），但处理每个 Token 时实际只激活 37B 参数——单步推理速度与成本接近 30B～40B 的中小模型。为了防止所有词都挤向少数几个热门专家、导致其他专家永远学不到东西，工程上还会微调每个专家的路由偏置来保持负载均衡。',
      },
      {
        tag: '看懂右图 · KV Cache 显存压缩三代演进（MHA → GQA → MLA）',
        heading: '从每头独存，到分组共享，再到浓缩成低维向量（显存省 90%+）',
        body: '右图同屏对比了三代方案：① 原始 MHA（多头注意力，如 GPT-3）让每个查询头 Q 都配独立的一套 K 和 V，显存占用 100%；② GQA（分组查询注意力，LLaMA 3、Qwen 等广泛采用）把多个 Q 头编成一组、合用同一套 K/V，显存立刻缩减 4～8 倍（降至约 12.5%～25%），但头数压得太少会损失精度；③ DeepSeek-V2/V3 提出的 MLA（多头潜在注意力）不直接削减头数，而是先把 K 和 V 联合压缩成一条极短的“浓缩向量”存进缓存，算注意力时再利用矩阵合并技巧直接参与计算——既省掉 90% 以上的 KV Cache 显存，表达能力又不输完整 MHA。',
      },
    ],
  },
  {
    id: 'reasoning-rlvr',
    code: '02',
    shortLabel: '先打草稿再作答：推理模型与 RLVR',
    title: '',
    lead: '把单次推理成本打下来之后，行业很快撞上另一道墙：互联网上高质量的公开文本快被预训练读完了，而且第 3 章也看到，纯靠人类主观打分教不出严谨的多步推理。2024 年底 OpenAI o1 与 2025 年初 DeepSeek-R1 换了一条新赛道——让模型在正式作答前先花时间在内部打草稿、验算和纠错：',
    concepts: [
      {
        term: '什么是「测试时算力缩放（Test-Time Compute）」？',
        desc: '过去提升模型推理能力主要靠「预训练花更多钱买卡堆参数」；测试时算力缩放则是把算力花在回答问题那一刻——给模型更多内部思考草稿预算（Thinking Budget），花几秒钟多推演几步来换取难题准确率跃升。',
      },
      {
        term: '什么是 RLVR（基于可验证奖励的强化学习）？',
        desc: '延续第 3 章 3.2 节的 GRPO 思路：不再靠容易看走眼、容易被套话糊弄的人类主观裁判，而是用客观程序当裁判——代码跑测试通不通过、数学最终答案对不对，直接给 1 分或 0 分。',
      },
    ],
    insights: [
      {
        tag: '看懂左图 · 从“直觉抢答”升级到“打草稿、验算、推翻重来”',
        heading: '思考预算越多，模型越有机会发现隐藏矛盾并自我纠错',
        body: '把上方思考预算从「0 词 · 直接抢答」一路切到「16K · 验算回溯」可以看到：不打草稿时，模型顺着统计直觉脱口而出，极易漏掉边界条件（通过率 34%）；给到充足思考预算后，模型会在内部草稿里先尝试一种解法、代入特例验算、发现矛盾后主动推翻重来，再验证通过才输出最终答案（通过率升至 94%）。当然，思考草稿同样消耗输出 Token 与响应时间——简单问题不需要过度思考，现代 Agent 运行时会按任务难度动态控制思考预算。',
      },
      {
        tag: '看懂右图 · 为什么 RLVR 能练出反思，而旧的 RLHF 做不到？',
        heading: '客观 0/1 硬裁判堵死了“靠套话刷分”的漏洞，逼出真正的推演习惯',
        body: '第 3 章讲过，人类标注员面对复杂算法和数学证明时自己也很难快速判断每一步的对错，奖励模型往往偏爱“写得像模像样”的废话。而 RLVR 用编译器、单元测试和数学标准答案做硬裁判——不管草稿写得多么华丽，只要最终算错或测试没过就是 0 分。模型在数百万次 GRPO 在线试错中无路可走，只能自己摸索出拆解问题、检查边界、出错回溯等真正有用的思考习惯。2025 年初 DeepSeek-R1 公开了完整方法后，深度思考模式迅速成为全行业标配。',
      },
    ],
  },
  {
    id: 'agent-handoff',
    code: '03',
    shortLabel: '从对话到动手：工具调用与 Agent 循环',
    title: '',
    lead: '现在模型已经听懂指令、读得懂几十万字、还能先打草稿验算——但只要它还被关在聊天框里，就依然解决不了第 2 章留下的最后一道局限：看不到你的本地代码，也跑不了测试命令。从“聊天框”到“现代 Agent”走过了三步跃迁：',
    concepts: [
      {
        term: '模型怎么“动手”？——工具调用（Tool Calling）',
        desc: '大模型本身不会直接运行命令，而是输出格式严格的 JSON 指令（如“读取 main.ts”或“执行测试”）；由外部程序真正执行，再把结果塞回下一轮上下文让模型继续判断。',
      },
      {
        term: '为什么有了强推理模型，还需要「Agent Harness（运行时外壳）」？',
        desc: '模型本身只是一次无状态的前向调用（发一段上下文，吐一次回复）。内置文件/终端工具、连续跑几十轮循环、断电恢复、锁死前缀保 KV Cache 省费、隔离高危命令，全靠外面的 Harness 外壳来兜底。',
      },
    ],
    insights: [
      {
        tag: '从阶段 1 → 阶段 2 · 模型第一次长出“调用外部程序”的接口',
        heading: '告别人类手动复制粘贴，通过规范 JSON 触发外部函数',
        body: '2022 年的纯聊天框里，模型与外部世界完全隔离，人类被迫当搬运工——手动复制报错贴给模型，再把模型盲猜的代码贴回编辑器运行。2023 年 Function Calling 出现后，经过专门后训练的模型可以稳定输出格式严格的 JSON 指令去调用搜索、查库等外部函数。但这个阶段还很脆弱：每个系统都要单独写对接代码，而且跑多步时日志很快撑爆上下文窗口，也不敢放权执行真实修改。',
      },
      {
        tag: '怎么保证工具调用 JSON 稳定不崩？——训练与推理两招联手',
        heading: '后训练教“何时调、填什么”，推理期「约束解码」把格式锁死到 100% 合法',
        body: '模型稳定输出工具指令靠两层配合：① 训练期（衔接第 03 章）：词表里预留专用标记（如 <tool_call>），在后训练阶段喂入大量工具调用示范并用真实执行结果做强化学习，教会模型“什么时候该调工具、填什么参数”；② 推理期（衔接第 01 章 1.2 节的 Softmax）：单靠训练仍有小概率漏掉右括号或拼错字段名，于是 API 提供了 strict 约束开关，在推理引擎每次做 Softmax 之前加一道「约束解码（Constrained Decoding）」门卫——提前把工具参数格式定义（JSON Schema）编译成语法状态机，例如已知 path 是字符串字段、模型刚吐出 {"path": 时，状态机知道下一个有效值开头只能是引号 "（允许前导空格），于是在 Softmax 前直接把词表里所有违规候选词（如数字、中文、}）的原始得分强行改写成 −∞。因为 e^(−∞) = 0，违规词的选中概率直接归零，模型只能在合法字符里挑词，物理上杜绝了非法 JSON。',
      },
      {
        tag: '阶段 3 · 模型大脑 × Harness 工程外壳 = 现代 Agent',
        heading: '自主进入“思考 → 调工具 → 看真实报错 → 修正”闭环，正式衔接第二卷',
        body: '2025 至 2026 年，强推理模型在后训练里进一步学会了多轮工具试错（从真实报错中自己修正，而不是靠猜）；包裹在模型外面的运行时外壳（Agent Harness，如 Claude Code 与 DeepSeek Harness）则提供内置的读写文件与终端能力（需要连接数据库、GitHub 等第三方服务时，也可以按需通过 MCP——Model Context Protocol 模型上下文协议——这类开放标准扩展，详见第 08 章），并负责管理长程执行循环、守护 KV Cache 前缀防账单暴涨、调度并发与安全沙箱审批。这正是本书第二卷（第 05–12 章）要对照真实生产源码逐章拆解的核心主题。',
      },
    ],
  },
  {
    id: 'four-layer-stack',
    code: '04',
    shortLabel: '一次请求穿透的四层系统：从 Agent 到 GPU',
    title: '',
    lead: '读到这里，我们已经接触了提示词、Agent 外壳、推理引擎、模型权重与 GPU 硬件。它们之间到底谁管什么、从你发出一条消息到算出一个词一共要穿透几层？把第一卷学过的所有零件装回下面这张 4 层结构图，一切边界立刻清晰：',
    concepts: [
      {
        term: '「模型权重」和「推理引擎」到底是什么关系？',
        desc: '模型权重（第 3 层）只是一堆几十到几百 GB 的静态浮点数文件，自己不会运行；推理引擎（第 2 层）则是把它跑起来的“发动机”，负责加载权重进显存、分词、管 KV Cache、做约束解码与采样。',
      },
      {
        term: '为什么工程上必须分清这 4 层？',
        desc: '因为每一层解决的问题完全不同：知识够不够看权重（第 3 层），格式稳不稳、缓存命不命中看推理引擎（第 2 层），能不能读本地文件、重试防错和省钱控风险看 Agent 外壳（第 1 层）。',
      },
    ],
    insights: [
      {
        tag: '第 1 层 · Agent 外壳 / 业务应用（第二卷核心）',
        heading: '负责拼装上下文、执行真实工具与工程护栏',
        body: '像 Claude Code、DeepSeek Harness 或你自己写的后端服务，都运行在这一层。它负责把系统提示词、工具清单与历史记录拼成 HTTP 请求发给下层，同时守护顶层前缀不乱变（保 KV Cache 跨轮前缀缓存 / Prompt Cache 命中）、真正执行你电脑上的读写文件与终端命令，并在拿到结构化 JSON 后做代码校验与失败重试。',
      },
      {
        tag: '第 2 层 · 推理引擎（把权重跑起来的“发动机”）',
        heading: '管 BPE 分词、KV Cache 显存复用、约束解码与温度采样',
        body: '云端厂商的推理服务或开源的 vLLM、SGLang、llama.cpp 位于这一层。前面学过的 Prefill / Decode 循环、KV Cache 滚动追加与跨轮前缀复用、Temperature 温度缩放，以及刚才讲的「Strict JSON 约束解码（Softmax 前把违规词置为 −∞）」，全都是这一层的代码在执行——它们不改权重，却直接决定速度、格式稳定性与成本。',
      },
      {
        tag: '第 3 层 · 模型权重文件（第 01–04 章的静态主角）',
        heading: '几十到几百 GB 的静态数字矩阵，存着知识与推理习惯',
        body: '你下载的开源模型文件（如 .safetensors）本质上就是第 1 章那 4 块数字矩阵（Embedding、Wq/Wk/Wv/Wo、FFN/MoE、LM Head）。预训练（第 2 章）把语言规律与世界知识写进这些浮点数，后训练与 RLVR（第 3～4 章）把对话礼仪、反思习惯与工具调用意图调进这些浮点数。离开第 2 层推理引擎加载，它只是一堆静止的数据。',
      },
      {
        tag: '第 4 层 · GPU 硬件与底层算子（算力底座）',
        heading: '片上高速缓存 SRAM 与主显存 HBM 协同完成巨型矩阵乘法',
        body: '最底层是 NVIDIA H100/A100 或华为昇腾等 AI 芯片及底层算子内核。第 03 章 3.3 节讲的 FlashAttention 就运行在这一层（由第 2 层推理引擎调用），通过切小块塞进极速片上缓存算完、避免来回搬运大显存，撑起百万级长上下文速度。也正因为 FlashAttention、MoE 路由这类高性能融合算子深度绑死了芯片的物理缓存结构与指令集（例如英伟达 CUDA + SRAM/Tensor Core 架构 vs 华为昇腾 CANN + Cube/Vector 分离架构，分别专管矩阵乘与向量运算），现实中跨芯片迁移往往不能简单改名，而需要按新芯片结构重新设计切块与内存排布、重写底层算子并对齐多卡通信精度。',
      },
    ],
  },
  {
    id: 'decade-timeline',
    code: '05',
    shortLabel: '2017–2026 十年演进全景',
    title: '',
    lead: '把第一卷四章全部合在一起看，大模型过去十年并不是零散的新名词堆砌，而是一条严丝合缝的因果链——每一次突破，都在解决上一代留下的核心痛点：',
    insights: [
      {
        tag: '第一阶段（2017–2020 · 第 01–02 章）',
        heading: '先搭出并行计算引擎，再靠规模化把知识装进权重',
        body: '2017 年 Transformer 用自注意力解放了 GPU 并行计算；随后 GPT-1 → GPT-2 → GPT-3 把参数与语料一路放大 1,500 倍，验证了规模法则并涌现出“写提示词就能驱动任务”的上下文学习。但纯预训练出来的基座模型只会续写网页、不听指令，窗口也很短。',
      },
      {
        tag: '第二阶段（2021–2024 · 第 01–03 章）',
        heading: '把续写机器训成对话助手，并打通超长上下文与多模态',
        body: '2022 年 RLHF 三步对齐催生 ChatGPT，Chinchilla 修正了参数与数据配比，RoPE 与 FlashAttention 联手把上下文窗口从 4K 推向 128K～1M；紧接着 DPO 降低对齐门槛，LLaMA / Qwen 开源追平闭源，原生多模态统一了文字、图片与声音，Function Calling 埋下了工具调用的种子。',
      },
      {
        tag: '第三阶段（2024–2026 · 第 04 章 → 第二卷）',
        heading: '省算力、会深度思考、并真正动手改造真实环境',
        body: '面对公开语料见顶与推理成本高企，Sparse MoE 与 MLA 把大容量模型的推理算力和 KV Cache 显存打下一个量级；o1 与 DeepSeek-R1 用客观程序裁判（RLVR）开辟了“推理期打草稿”的新曲线；最终模型大脑叠加上工具调用与 Agent Harness 运行时外壳，正式进入现代 Agent 时代。',
      },
    ],
  },
];

export function L04ReasoningView() {
  const [tokenType, setTokenType] = useState<MoeTokenType>('code');
  const [budget, setBudget] = useState<ThinkingBudgetId>('16k');

  const [s1, s2, s3, s4, s5] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 4.1 Sparse MoE (Single Token Control) & All-3 KV Cache Compression Comparison */}
      <BookSection
        id="sec-moe-mla"
        numberLabel="4.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        concepts={s1.concepts}
        isFirst
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              切换当前输入词，观察左侧 MoE 路由器如何只激活对应的少数专家：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: 'code', label: '代码 · async fn' },
                  { id: 'math', label: '数学 · ∑ x²' },
                  { id: 'chat', label: '对话 · 你好' },
                ] as const
              ).map((t) => {
                const active = tokenType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTokenType(t.id)}
                    className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                      color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        figure={<MoeAndMlaSvg tokenType={tokenType} />}
        insights={s1.insights}
      />

      {/* 4.2 Test-Time Compute & RLVR Interactive Thinking Budget Experiment */}
      <BookSection
        id="sec-reasoning-rlvr"
        numberLabel="4.2"
        shortLabel={s2.shortLabel}
        title={s2.title}
        lead={s2.lead}
        concepts={s2.concepts}
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              调节思考草稿预算（Thinking Budget），观察复杂题通过率与耗时变化：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: '0', label: '0 词 · 直接抢答' },
                  { id: '2k', label: '2K · 轻量拆解' },
                  { id: '16k', label: '16K · 验算回溯' },
                ] as const
              ).map((b) => {
                const active = budget === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudget(b.id)}
                    className="font-mono-num rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                      color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        figure={<ReasoningRlvrSvg budget={budget} />}
        insights={s2.insights}
      />

      {/* 4.3 From Chatbox to Autonomous Agent (All 3 Stages Visible Simultaneously) */}
      <BookSection
        id="sec-agentic-bridge"
        numberLabel="4.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        concepts={s3.concepts}
        figure={<AgentHandoffSvg />}
        insights={s3.insights}
      />

      {/* 4.4 Full 4-Layer Runtime Stack: From Agent Harness Down To GPU Silicon */}
      <BookSection
        id="sec-four-layer-stack"
        numberLabel="4.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        concepts={s4.concepts}
        figure={<FourLayerStackSvg />}
        insights={s4.insights}
      />

      {/* 4.5 2017–2026 Ten-Year Causal Panorama (All 3 Eras Visible Simultaneously) */}
      <BookSection
        id="sec-decade-timeline"
        numberLabel="4.5"
        shortLabel={s5.shortLabel}
        title={s5.title}
        lead={s5.lead}
        figure={<DecadeTimelineSvg />}
        insights={s5.insights}
        extraFooter={
          <div
            className="rounded-2xl px-4 py-3.5"
            style={{ backgroundColor: 'var(--color-bg-surface)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              继续阅读第二卷 · 现代 Agent 核心架构（真实源码对照）
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                { slug: 'foundation', label: '第 05 章 · 架构哲学' },
                { slug: 'execution-state', label: '第 06 章 · 执行引擎' },
                { slug: 'context-cost', label: '第 07 章 · 上下文工程' },
                { slug: 'tools-orchestration', label: '第 08 章 · 工具编排' },
              ].map((link) => (
                <Link
                  key={link.slug}
                  to={`/pillar/${link.slug}`}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--color-bg-nested)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          </div>
        }
      />
    </div>
  );
}
