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
  type ReasoningStageId,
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
    shortLabel: '降低推理算力与显存：Sparse MoE 与 MLA',
    title: '',
    lead: '第 01、02 章留下了一对很现实的矛盾：模型参数越多，能记住的知识和规律通常越丰富，但真正上线服务时立刻撞上两道成本墙——一是算得太贵（每生成一个 Token 都要把全部权重算一遍），二是显存太满（对话一长，KV Cache 越滚越大）。2024 年起，两项底层架构改进分别正面拆掉了这两道墙：',
    concepts: [
      {
        term: '看图前先懂 ①：为什么传统大模型每吐一个 Token 都那么费算力？',
        desc: '前面学过的标准 Transformer 叫稠密模型（Dense）：哪怕只是回复一句简单问候，每生成一个 Token 也必须把全网权重读出来算一遍；在常规序列长度下，约 2/3 的非词表参数与主要计算量都花在每一层的前馈网络（FFN）上。',
      },
      {
        term: '看图前先懂 ②：为什么对话一长，KV Cache 会先撑爆显存？',
        desc: '第 01 章讲过，为了避免重复计算历史内容，推理时会把前面每个 Token 算出的 K 和 V 向量留在显存里（即 KV Cache）。传统多头注意力（MHA）要求每个注意力头各存一套独立 K/V，上下文拉到 128K 再加上多用户并发，显存往往先于权重被塞满。',
      },
    ],
    insights: [
      {
        tag: '左图 · 怎么省计算量',
        heading: '把一整块 FFN 拆成很多小网络，每次只挑少数几个干活（Sparse MoE）',
        body: '既然大部分算力花在 FFN 上，工程师的思路很直接：把原来的一整块大 FFN 拆成几十上百个并行小网络（称为路由专家，Routed Experts），再在前面加一个轻量门控网络（Router）。每进来 1 个 Token，门控网络先打分，只激活「共享专家（Shared Experts，所有 Token 都会经过，承载共性特征）+ 得分最高的 Top-K 个路由专家」，其余专家直接跳过不算。以 DeepSeek-V3 为例，全网共 61 层、总参数 671B，除前 3 层保持稠密 FFN 外，其余 58 个 MoE 层每层含 1 个共享专家和 256 个路由专家；处理每个 Token 只激活 1 个共享专家 + 8 个路由专家，总激活参数仅约 37B——既保留了超大规模容量，又把单步计算量压到了 30B–40B 级中小模型的水平。',
      },
      {
        tag: '新手避坑与代价',
        heading: 'MoE 不是按“学科”分专家，而且它省算力、并不省总显存',
        body: '理解 Sparse MoE 有两个常见误区：第一，门控路由是按单个 Token 独立决策的，学术界对 Mixtral、DeepSeekMoE 等模型的实证分析表明，路由专家更多捕获的是局部词法、句法与上下文模式，并不是按“代码专家 / 数学专家”这样的人类学科划分；第二，虽然每步只算 37B，但全部 671B 权重仍必须完整装在多卡显存里随时待命，同时要处理多卡通信与负载均衡（DeepSeek-V3 通过动态微调路由偏置来防止热门专家过载、冷门专家闲置，即无辅助损失负载均衡）。',
      },
      {
        tag: '右图 · 怎么省 KV 显存',
        heading: '直觉做法是“多头合用”（GQA），更进一步是“打包压缩”（MLA）',
        body: '面对不断膨胀的 KV Cache，最容易想到的办法是“别每个头各存一份了，让几个头共用同一份 K/V 吧”——这就是 Llama 3、Qwen2.5 等广泛采用的分组查询注意力（GQA）。以 Llama 3 70B 为例，64 个 Query 头共用 8 组 KV 头，KV Cache 显存直接降为传统 MHA 的 12.5%（1/8）。但如果把 KV 头数砍得太少，模型精度会下降。为了继续压显存又不丢精度，DeepSeek-V2/V3 提出了多头潜在注意力（MLA）：先把 K 和 V 联合压缩成一条 512 维的紧凑特征向量（行业称低秩潜在向量）存进缓存。',
      },
      {
        tag: 'MLA 踩到的坑与破局',
        heading: '直接打包会和 RoPE 位置编码打架，所以拆出解耦 RoPE 并配合矩阵吸收',
        body: '刚把 K/V 压进缓存，工程师立刻撞上一个麻烦：第 01 章讲的 RoPE 位置编码与每个 Token 的位置绑死，如果直接混进压缩向量里，算注意力时就必须把历史所有 Token 逐个解压展开，反而拖慢推理。DeepSeek 的解法很巧妙：把“语义内容”和“位置信息”分开存——内容压成 512 维潜在向量，位置单独留一条 64 维的解耦 RoPE Key（Decoupled RoPE），每层每 Token 合计只存 576 维（仅相当于 2.25 组 KV 头的 GQA，不到同等 128 头 MHA 所需 32,768 维的 2%；DeepSeek-V2 论文报告整网相比上代稠密模型 DeepSeek 67B 减少 93.3% 的 KV Cache 占用）。计算时，再把原本要“展开还原 K/V”的那步乘法提前并入 Query 与输出权重里一起算（行业称矩阵吸收，Matrix Absorption），既省显存又不损失速度。',
      },
    ],
  },
  {
    id: 'reasoning-rlvr',
    code: '02',
    shortLabel: '测试时扩展与强化学习：推理模型与 RLVR',
    title: '',
    lead: '4.1 节把单步推理成本打下来之后，行业很快撞上第二道墙：互联网上高质量的公开文本快被预训练读完了，而且第 03 章也看到，单靠人类主观给回答排优劣，很难拉高复杂数学和算法的推理上限。2024 年底 OpenAI o1 与 2025 年初 DeepSeek-R1 换了一条路——既然训练阶段堆语料快到头了，那就允许模型在作答前多花一点推理算力，在内部展开长步骤推演与自我检查：',
    concepts: [
      {
        term: '看图前先懂 ①：什么是「测试时计算扩展（Test-Time Compute Scaling）」？',
        desc: '过去让模型变强主要靠训练期堆参数和数据；测试时扩展则把一部分算力花在答题那一刻——遇到难题时给模型更多思考 Token 预算（Thinking Budget），让它先生成内部思维链逐步拆解、验证并修正，再给出最终结论。',
      },
      {
        term: '看图前先懂 ②：什么是「RLVR（基于可验证奖励的强化学习）」？',
        desc: '在数学、编程这类有明确对错标准的领域，不再靠容易看走眼的主观打分模型，而是直接用确定性验证器（Verifier）——比如数学最终答案比对、代码编译与单元测试——答对给 1 分、答错给 0 分。',
      },
    ],
    insights: [
      {
        tag: '为什么旧路线卡住了',
        heading: '主观偏好打分教得出礼貌对话，却容易在复杂推理里被“漂亮废话”骗分',
        body: '第 03 章介绍的 RLHF 非常适合教模型礼貌、清晰、守规矩。但一旦遇到几十步的数学证明或复杂代码，连人工标注员都很难快速判断每一步的对错，训出来的神经网络奖励模型就更容易偏爱“分点工整、语气自信、实际算错”的回答。模型在强化学习中一旦钻了这个漏洞（行业称奖励黑客，Reward Hacking），就会越练越会迎合评分口味，而不是真正学会严谨推导。',
      },
      {
        tag: '左图 · 纯 RL 实验（R1-Zero）',
        heading: '换上客观验证器后，模型自己摸索出了拉长思维链、验算与回溯',
        body: '切换上方三个标签，可以看到 DeepSeek-R1 技术报告（arXiv:2501.12948）在高难度数学竞赛 AIME 2024（Pass@1）上的公开实测对比：常规对话模型 DeepSeek-V3 的成绩为 39.2%。随后团队做了一项关键实验——DeepSeek-R1-Zero 直接跳过人工示范微调（SFT），在基座模型上只用 GRPO 算法配合规则验证器跑纯强化学习。结果模型为了拿到 1 分，自发把思考长度拉长到数千乃至上万 Token，自己涌现出“代入检验 → 发现矛盾 → 推翻重算”的习惯，AIME 2024 Pass@1 从起步的 15.6% 一路升至 71.0%（64 次采样多数投票达 86.7%）。',
      },
      {
        tag: '从实验品到正式版（DeepSeek-R1）',
        heading: '纯 RL 的输出难以阅读，所以正式版用四阶段补齐可读性与通用能力',
        body: 'R1-Zero 证明了纯规则 RL 能激发出强大推理，但它有个明显缺点：没人教过它怎么清晰表达，思考过程常常中英文混杂、格式凌乱。因此正式版 DeepSeek-R1 采用了四阶段训练：① 先用少量人工整理的清晰长思维链做冷启动 SFT，立住输出格式；② 再跑大规模推理强化学习（同时加入语言一致性奖励），把解题能力推到高位；③ 用阶段 2 模型批量生成解答，只挑验算通过的样本（行业称拒绝采样）并混入写作、问答等通用数据，重新对基座模型（DeepSeek-V3-Base）做一轮 SFT；④ 最后做一轮全场景 RL——数学代码继续用规则验证器，开放式写作、对话与安全则重新结合人类偏好奖励模型。最终 AIME 2024 Pass@1 达到 79.8%（与 OpenAI o1-1217 的 79.2% 持平），同时恢复了流畅的可读性。',
      },
      {
        tag: '事实边界与引出下一节',
        heading: 'RLVR 与 RLHF 是分工互补；而且会推理的模型依然“摸不到真实环境”',
        body: '这里有两个容易被传偏的事实：第一，OpenAI o1 率先验证了大规模推理强化学习与测试时扩展，但 OpenAI 从未公开 o1 使用的具体算法，GRPO 是 DeepSeek 在 DeepSeekMath 与 DeepSeek-R1 中提出并公开的方案；第二，RLVR 并未淘汰 RLHF，无标准答案的任务仍依赖偏好对齐。更重要的是，推理模型虽然会自己验算了，但思考 Token 同样消耗延迟与费用，而且只要它还被关在对话框里，依然读不到你的本地代码、也跑不了测试命令——这就自然引出了下一节。',
      },
    ],
  },
  {
    id: 'agent-handoff',
    code: '03',
    shortLabel: '从对话到行动：工具调用与 Agent 循环',
    title: '',
    lead: '到这里，模型已经听懂指令、读得懂长上下文、还能做复杂推演。但当你让它修复一个真实代码仓库里的 Bug 时，它依然只能隔着聊天框盲猜——因为它既看不到本地文件，也不能运行测试看真实报错。从“聊天机器人”进化到“现代 Agent”，工程界走过了三个台阶：',
    concepts: [
      {
        term: '看图前先懂 ①：模型自己真的能“运行命令”吗？——工具调用（Tool Calling）',
        desc: '不能。大模型本质上永远只输出文本；所谓工具调用，是让模型按约定好的 JSON 格式输出一条结构化请求（例如“请读取 main.ts”），由外面的宿主程序真正去执行，再把结果作为下一轮输入贴回给模型。',
      },
      {
        term: '看图前先懂 ②：为什么光有模型不行，必须配一层「Agent 运行时」？',
        desc: '大模型 API 每次调用都是无状态的“一问一答”。把工具接进来连续跑几十轮循环、维护前缀缓存省费用、超长时分级压缩历史、拦住高危删除命令，全靠外面的 Agent 运行时（Agent Runtime / Harness）来负责。',
      },
    ],
    insights: [
      {
        tag: '阶段 1 → 阶段 2',
        heading: '告别人工复制粘贴，用结构化 JSON 把模型连上外部程序',
        body: '2022 年的纯文本对话阶段，模型与你的开发机完全隔绝，开发者只能充当搬运工——复制报错贴进对话框，再把模型猜的代码贴回编辑器验证。2023 年 Function Calling（函数调用）推出后，经专门后训练的模型可以按预定义的 JSON Schema 输出工具名和参数，由宿主程序执行查询或 API 调用并回填结果。但早期方案很快在多步复杂任务上露怯：工具一多就占满上下文、几轮日志就能把窗口撑爆，也缺乏权限审批与安全沙箱。',
      },
      {
        tag: '关键机制 · JSON 怎么保证不写错',
        heading: '后训练教“何时调、填什么”，约束解码在采样前把违规字符概率清零',
        body: '如果模型在输出工具参数时漏了一个右括号或拼错字段名，程序解析就会报错。稳定输出靠训练与推理两层配合：① 训练期（衔接第 03 章）：在词表里预留工具调用专用标记（如开源模型常见的 <tool_call>），在后训练阶段喂入大量工具交互轨迹与执行结果，让模型学会何时调用工具、填入什么语义参数；② 推理期（衔接第 01 章 Softmax）：当 API 显式开启严格模式（如 strict: true）时，推理引擎会启用约束解码（Constrained Decoding）——提前把 JSON Schema 编译成语法解析器（简单结构用状态机，支持任意嵌套需用上下文无关文法 CFG）。每次 Softmax 采样前，引擎通过 Logits Masking 把所有违反当前语法位置的候选 Token 的 Logit 置为 −∞（经 e^(−∞) = 0 后选中概率归零），在未因 max_tokens 中途截断的前提下，从算法层面保证输出严格合法。需要注意的是，并非所有工具调用都默认开启严格模式，且约束解码只保证格式不出错，不保证填入的内容符合事实。',
      },
      {
        tag: '阶段 3 · 衔接第二卷',
        heading: '强推理模型 × Agent 运行时 = 自主查错与验证的现代 Agent',
        body: '2025 至 2026 年，强推理模型在后训练中进一步融入多轮工具试错（根据真实编译或测试报错自行定位并修正）；外层的 Agent 运行时（如 Claude Code 与 DeepSeek Harness）则提供内置读写文件与终端工具（需要连接数据库、GitHub 等第三方系统时，可按需通过开放协议 MCP——Model Context Protocol 模型上下文协议——扩展，详见第 08 章），并统管执行循环、前缀缓存保护、多级压缩与权限沙箱。这套运行时底座内部如何运转，正是本书第二卷（第 05–13 章）对照生产源码逐章拆解与串联的主题。',
      },
    ],
  },
  {
    id: 'four-layer-stack',
    code: '04',
    shortLabel: '一次请求经过的系统分层：从 Agent 运行时到 GPU',
    title: '',
    lead: '第一卷读到这里，已经出现了提示词、Agent 运行时、推理引擎、FlashAttention 算子、模型权重和 GPU 显卡等一连串概念。新手最容易把它们混为一谈——你发出一条消息到屏幕上蹦出一个新 Token，到底经过了哪几层、每一层各自管什么？把所有零件装回下面这张 4 层执行架构图，边界就彻底清楚了：',
    concepts: [
      {
        term: '看图前先懂 ①：模型权重（.safetensors）算哪一层？',
        desc: '权重文件只是几十到几百 GB 的静态数字矩阵（就像一本写满知识的辞典），本身不是会运行的代码层。服务启动时由第 2 层推理引擎把它加载进第 4 层 GPU 显存，推理时由第 3 层算子读取参与计算。',
      },
      {
        term: '看图前先懂 ②：为什么日常用模型或排障，一定要分清这 4 层？',
        desc: '因为每层管的事情互不重叠：懂不懂知识看权重，Token 怎么计费、前缀缓存命不命中看推理引擎，算得快不快看算子与硬件，能不能读本地文件、压上下文和防误删看 Agent 运行时。',
      },
    ],
    insights: [
      {
        tag: '第 1 层 · Agent 运行时 / 业务应用',
        heading: '离用户最近，负责多轮循环、上下文组织与真实工具执行（第二卷核心）',
        body: 'Claude Code、DeepSeek Harness 或各类业务 Agent 服务运行在这一层。它把系统提示词、工具定义与对话历史组装成标准 API 请求发往下层，保持开头字节不变以维持跨轮前缀缓存（Prompt Cache）命中，并在收到工具调用指令后，在本地或沙箱里真正执行读写文件、运行命令、结果校验与权限审批。',
      },
      {
        tag: '第 2 层 · 推理服务引擎（Inference Engine）',
        heading: '负责分词与计费统计、并发批调度、KV Cache 复用与解码采样',
        body: '云端模型服务后端以及开源的 vLLM、SGLang、llama.cpp 位于这一层。启动时它把磁盘上的静态权重切分加载进显存；运行时则依次完成 Tokenizer 分词、多请求连续批处理（Continuous Batching）、Prefill / Decode 步进、KV Cache 与跨轮前缀缓存复用、约束解码（Logits Masking）及温度采样。日常 API 账单中的 Token 消耗也在此精确统计：input_tokens 是第 1 层拼过来的整段上下文经分词后的总长度（命中前缀缓存的部分单独按低折扣计费）；output_tokens 则是解码阶段逐个生成的全部 Token 总数，包含推理模型折叠显示的思考 Token 与工具调用 JSON。',
      },
      {
        tag: '第 3 层 · 算子内核与多卡通信（Kernels & Comm）',
        heading: '紧贴芯片结构编写的软件内核，把矩阵运算与跨卡通信压到极限',
        body: '第 03 章讲的 FlashAttention 并不是物理硬件，而是运行在这一层的软件算子内核（连同 GEMM 矩阵乘、MoE 路由重排以及多卡 NCCL / HCCL 通信库）。因为这类高性能算子深度依赖目标芯片的缓存层级与指令集——例如 NVIDIA CUDA 的 SRAM / Tensor Core 与华为昇腾 CANN 的 Cube / Vector 架构差异明显——跨芯片平台迁移通常不能简单重编译，而需要按目标硬件重新设计分块（Tiling）与内存排布，并严格对齐数值精度。',
      },
      {
        tag: '第 4 层 · 物理硬件与常驻显存的静态权重',
        heading: '大容量 HBM 存权重与缓存，高速片上 SRAM 与计算阵列执行乘法',
        body: '最底层是 NVIDIA H100/B200、华为昇腾等 AI 加速卡。第一卷（第 01–04 章）经预训练、对话对齐与强化学习沉淀下来的静态模型权重，就常驻在大容量主显存（HBM）里；推理执行时，第 3 层算子把权重分块和 KV Cache 搬进贴近计算核心的片上高速缓存（SRAM）完成巨型矩阵乘法，结果逐层返回，最终变成屏幕上的一个新 Token。',
      },
    ],
  },
  {
    id: 'decade-timeline',
    code: '05',
    shortLabel: '2017–2026 十年演进全景',
    title: '',
    lead: '把第一卷四章合在一起回头看，过去十年的大模型发展并不是一连串互不相关的热词，而是一条清晰的因果接力——每一阶段的重大突破，都在正面解决上一阶段留下的核心瓶颈：',
    insights: [
      {
        tag: '第一阶段（2017–2020 · 第 01–02 章）',
        heading: '先搭出可并行训练的架构，再靠规模扩展把知识装进权重',
        body: '2017 年 Transformer 用自注意力取代 RNN 的串行结构，释放了 GPU 大规模并行训练能力；随后 GPT-1 → GPT-2 → GPT-3 将参数与语料持续放大，验证了规模法则（Scaling Laws）并涌现出上下文学习（ICL）。但纯预训练基座只会顺着网页续写、不听人类指令，可用窗口也很短。',
      },
      {
        tag: '第二阶段（2021–2024 · 第 01–03 章）',
        heading: '把续写基座对齐成对话助手，并打通超长上下文与多模态',
        body: '2022 年 Chinchilla 修正了参数与训练数据配比，RLHF 三步对齐催生了 ChatGPT；RoPE 与 FlashAttention 联手将上下文窗口从 4K 推向 128K 及以上；紧接着 DPO 降低了对齐门槛，Llama / Qwen 等开源模型快速追平，原生多模态统一了文本、图像与音频，Function Calling 则埋下了连接外部工具的接口基础。',
      },
      {
        tag: '第三阶段（2024–2026 · 第 04 章 → 第二卷）',
        heading: '压缩推理成本、开启测试时推理扩展，并与 Agent 运行时合流',
        body: '面对高质量公开语料趋紧与长上下文成本高企，Sparse MoE 与 MLA 大幅降低了单步计算量与 KV Cache 显存；OpenAI o1 与 DeepSeek-R1 借助可验证奖励强化学习（RLVR）开辟了测试时计算扩展；最终强推理模型叠加工具调用与 Agent 运行时底座，正式迈入能够多轮自主执行的现代 Agent 时代。',
      },
    ],
  },
];

export function L04ReasoningView() {
  const [tokenType, setTokenType] = useState<MoeTokenType>('code');
  const [stage, setStage] = useState<ReasoningStageId>('r1');

  const [s1, s2, s3, s4, s5] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 4.1 Sparse MoE (Interactive Token Sample) & All-3 KV Cache Compression Comparison */}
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
              切换输入 Token，观察左侧门控网络如何只激活共享专家与少数路由专家：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: 'code', label: 'Token · async' },
                  { id: 'math', label: 'Token · ∑' },
                  { id: 'chat', label: 'Token · 的' },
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

      {/* 4.2 Test-Time Compute & RLVR Verified Benchmark Progression */}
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
              切换 DeepSeek-R1 技术报告中的三个训练阶段，查看 AIME 2024 实测变化：
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-full p-0.5"
              style={{ backgroundColor: 'var(--color-tab-track)' }}
            >
              {(
                [
                  { id: 'v3', label: 'DeepSeek-V3 · 常规模型' },
                  { id: 'r1-zero', label: 'R1-Zero · 纯 RL' },
                  { id: 'r1', label: 'DeepSeek-R1 · 四阶段' },
                ] as const
              ).map((b) => {
                const active = stage === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setStage(b.id)}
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
        figure={<ReasoningRlvrSvg stage={stage} />}
        insights={s2.insights}
      />

      {/* 4.3 From Chatbox to Autonomous Agent */}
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

      {/* 4.4 Full 4-Layer Execution Stack + Side-Loaded Static Model Weights */}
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

      {/* 4.5 2017–2026 Ten-Year Causal Panorama */}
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
