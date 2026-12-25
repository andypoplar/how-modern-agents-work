import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L04_ACTS: TheaterAct[] = [
  {
    id: 'l04-efficiency-reasoning-agentic',
    tone: 'mechanism',
    badge: '第 04 章 · 提效与推理',
    title: 'Sparse MoE / MLA、推理模型（o1 / DeepSeek-R1）与现代 Agent 衔接',
    narration:
      '2024 至 2026 年，大模型沿着三条主线演进：Sparse MoE 与 MLA 降低推理算力与 KV Cache 显存；o1 与 DeepSeek-R1 通过可验证奖励强化学习开启测试时扩展；工具调用与 Agent 运行时共同构成了现代 Agent 的工程闭环。',
  },
];

export const L04_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '2024–2026 年大模型演进集中在三条主线：① 架构提效——Sparse MoE（如 DeepSeek-V3 总参 671B、每 Token 激活 37B）与 KV Cache 压缩（GQA → MLA）大幅降低单步计算量与长上下文显存；② 测试时扩展——OpenAI o1 与 DeepSeek-R1（公开采用 GRPO + 可验证规则奖励及四阶段训练）将算力延伸到推理期的长思维链推演与自我验证；③ 行动闭环——工具调用、约束解码与 Agent 运行时底座把无状态模型接入真实执行环境，直接衔接第二卷（第 05–14 章）。',
  elevatorPoints: [
    {
      label: '架构提效 · MoE + MLA',
      tone: 'accent',
      text: 'Sparse MoE 解耦总参数容量与单步计算量；MLA 通过低秩潜在向量加解耦 RoPE 与矩阵吸收，单层仅存 576 维（等价 2.25 组 GQA），DeepSeek-V2 整网相对上代 67B 减少 93.3% KV Cache 显存。',
    },
    {
      label: '测试时扩展 · RLVR',
      tone: 'success',
      text: '用数学校验与代码测试等确定性验证器提供奖励，在 DeepSeek-R1 上配合 GRPO 与四阶段训练将 AIME 2024 Pass@1 推至 79.8%。',
    },
    {
      label: '衔接 Agent 运行时',
      tone: 'neutral',
      text: '模型 API 本身是无状态前向推理；长程循环、前缀缓存维护、上下文压缩与安全沙箱由外层 Agent 运行时承担。',
    },
  ],
  tradeoffs: [
    {
      question: '1. Sparse MoE 为什么能降低推理成本？它的主要工程代价是什么？',
      summary: 'Sparse MoE 将总参数容量与单 Token 计算量解耦，降低单步 FLOPs；但全部专家权重仍需常驻显存，且引入了负载均衡与多卡专家并行通信开销。',
      columns: [
        {
          label: '核心收益',
          tone: 'success',
          points: [
            {
              title: '单步计算量只取决于激活参数',
              detail: '以 DeepSeek-V3 为例，全网 61 层总参 671B（前 3 层稠密、其余 58 层为 MoE），每 Token 在 MoE 层仅激活 1 个共享专家 + 8 个路由专家，总激活参数约 37B，计算量接近 30B–40B 级稠密模型。',
            },
            {
              title: '共享专家与路由专家协同表示',
              detail: '共享专家处理所有 Token 的共性特征，细粒度路由专家按 Token 级别动态组合，提升单位计算量的模型表达能力。',
            },
          ],
        },
        {
          label: '工程代价',
          tone: 'warning',
          points: [
            {
              title: '总显存占用并未减少',
              detail: '虽然每步仅计算部分专家，但全部 671B 参数仍必须加载在多卡 HBM 中待命，对集群总显存容量与卡间高速互联（All-to-All 通信）要求很高。',
            },
            {
              title: '路由负载均衡复杂度增加',
              detail: '若大量 Token 集中落入少数热门专家，会造成计算热点与负载不均；DeepSeek-V3 采用无辅助损失的动态偏置调整来维持负载均衡。',
            },
          ],
        },
      ],
    },
    {
      question: '2. MHA、GQA 和 DeepSeek 的 MLA 在压缩 KV Cache 上有何区别？',
      summary: 'MHA 每头独立缓存，GQA 通过多头分组共享减少 KV 头数，MLA 则缓存低秩潜在向量与解耦 RoPE，并在推理期借助矩阵吸收避免显式展开。',
      answer:
        '传统 MHA 为每个 Query 头保存独立的 K、V 向量，显存开销最大；GQA（Llama 3、Qwen2.5 等常用）让多个 Query 头共享同一组 K、V（如 Llama 3 70B 的 64Q/8KV 将 KV Cache 降至同等 MHA 的 12.5%），但 KV 头数过少会影响模型质量；DeepSeek-V2/V3 提出的 MLA 将 K 和 V 联合下投影为 512 维低秩潜在向量存入缓存，同时为兼容旋转位置编码额外缓存 64 维解耦 RoPE Key（Decoupled RoPE），单层仅存 576 维（等价约 2.25 组 KV 头的 GQA，不到同等 128 头 MHA 所需 32,768 维的 2%），推理时通过矩阵吸收（Matrix Absorption）把上投影矩阵合并入 Query 与输出权重中；DeepSeek-V2 论文报告整网相比上代稠密模型 DeepSeek 67B 减少 93.3% 的 KV Cache 占用，且性能优于标准 MHA。',
    },
    {
      question: '3. 推理模型（o1 / DeepSeek-R1）和普通模型“在提示词里加一步步思考”有何本质区别？',
      summary: '提示词 CoT 只是在推理期引导格式；推理模型则经大规模可验证奖励强化学习训练，内化了长思维链分解、自我验证与错误回溯策略。',
      answer:
        '在常规对话模型中加“请一步步思考”虽有增益，但模型并未在长链条试错中受过针对性强化训练，一旦中间步骤出错往往沿错误前提继续推导。推理模型通过在数学、编程等可验证任务上开展大规模在线强化学习，学会在内部长思维链中提出假设、代入验证并在发现矛盾时回溯修正。以 DeepSeek-R1 技术报告公布的 AIME 2024（Pass@1）为例：常规模型 DeepSeek-V3 为 39.2%；纯 RL 的 DeepSeek-R1-Zero 从 15.6% 升至 71.0%；经冷启动 SFT、推理 RL、拒绝采样 SFT 与全场景 RL 四阶段训练后的 DeepSeek-R1 达到 79.8%。',
    },
    {
      question: '4. 既然模型已具备深度推理与原生工具调用能力，为什么仍需要 Claude Code / DeepSeek Harness 这类 Agent 运行时？',
      summary: '大模型 API 本质上是无状态的单次前向推理；跨数十轮的软件工程任务离不开外层运行时的循环调度、缓存管理、上下文压缩与安全隔离。',
      answer:
        '单次模型调用只负责“接收当前上下文、输出下一次回复或工具调用请求”，既不持有持久化会话状态，也不能直接操作本地文件系统或终端。真实多轮任务需要运行时承担大量工程职责：维护前缀稳定以保证 Prompt Cache 命中（第 07 章）、按阈值分级压缩历史防止窗口溢出、并发调度只读工具并持久化会话状态（第 06、08 章），以及通过权限审批与操作系统沙箱拦截高危命令（第 09 章）。强模型与可靠运行时的配合，共同决定了现代 Agent 的可用性。',
    },
    {
      question: '5. 模型如何稳定输出 Tool Calling 与严格 JSON？为什么单次输出复杂深层嵌套 JSON 时质量容易下降？',
      summary: '格式稳定性靠“后训练学习调用语义 + 推理期约束解码锁定语法”；但过深的单次嵌套结构会限制推理展开并分散注意力，拆解任务往往更稳。',
      columns: [
        {
          label: '稳定输出机制（后训练 + 约束解码）',
          tone: 'signal',
          points: [
            {
              title: '后训练学习调用时机与参数语义',
              detail: '通过词表预留标记（如 <tool_call>）、工具轨迹监督微调与交互强化学习，教会模型何时调用工具以及各字段应填入什么内容。',
            },
            {
              title: '推理期约束解码（Logits Masking）保证语法合法',
              detail: '启用严格结构化输出时，服务端将 JSON Schema 编译为状态机或上下文无关文法解析器，在每步 Softmax 前将违规候选 Token 的 Logit 置为 −∞（概率归零），从算法层面消除括号缺失或非法字段。',
            },
          ],
        },
        {
          label: '深层嵌套 JSON 质量下降的原因',
          tone: 'warning',
          points: [
            {
              title: '前置结构约束挤占推理空间',
              detail: '自回归从左到右逐 Token 生成时，若一开始就被迫直接填写多层结论字段，模型缺少前置分析空间，且维护复杂嵌套会分散语义判断的注意力。',
            },
            {
              title: '缺少空值出口容易诱发幻觉填充',
              detail: '当输入未提供某些字段信息时，强行要求填满非空嵌套结构会迫使模型编造值；拆分为“先判别相关性，再定向抽取”并允许字段返回 null，可显著降低幻觉。',
            },
          ],
        },
      ],
    },
    {
      question: '6. 生产环境中要让结构化输出既合法又准确，只把温度设为 0 够不够？工程上该怎么做？',
      summary: '低温（0–0.2）只能降低采样随机性，不能提升判断正确率；生产落地需要结合任务拆解、Schema 字段排序、约束解码、外层校验重试与回归评测。',
      columns: [
        {
          label: 'Temperature = 0 的能力边界',
          tone: 'warning',
          points: [
            {
              title: '只抑制随机波动，不提高准确率',
              detail: '温度为 0 倾向于贪心选择最高概率 Token；若模型本身判断有误，只会更稳定地输出错误结果（部分深度推理模型在长思维链下也并不推荐强制设 T = 0）。',
            },
            {
              title: '语法合法不等于内容正确',
              detail: '约束解码加低温只能确保 JSON 可解析且字段类型匹配，字段值是否符合业务事实仍取决于提示设计与任务粒度。',
            },
          ],
        },
        {
          label: '生产级工程实践',
          tone: 'success',
          points: [
            {
              title: '合理拆分粒度 + 依据字段前置 + 允许 null',
              detail: '将复杂抽取拆分为小任务，或在 Schema 中将 reasoning / evidence 置于 verdict 字段之前（先输出依据再给结论），对缺失信息明确允许 null；共享相同前缀的并发子任务还可复用 Prompt Cache。',
            },
            {
              title: '严格模式 + 边界示例 + 外层校验重试 + 回归集评测',
              detail: '启用 strict 结构化输出并在提示中给出 2–3 个典型边界反例；外层用 Pydantic / Zod 执行业务规则校验，失败时将具体错误反馈给模型重试，并以固定真实样本集持续回归评测。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '两代扩展范式核心对照',
  comparisonHeaders: ['维度', '训练期扩展（2020–2024）', '测试时与 Agent 扩展（2024–2026）'],
  comparison: [
    {
      dimension: '主要算力投入阶段',
      claudeCode: '训练期扩大参数量 N 与预训练语料规模 D（前期一次性投入）',
      deepseekHarness: '推理期按任务难度动态分配思考 Token 预算与多轮工具交互步数',
    },
    {
      dimension: '核心监督与奖励信号',
      claudeCode: '海量文本 Next-Token 预测 + 人类偏好排序（RLHF / DPO）',
      deepseekHarness: '可验证规则奖励（数学校验、编译与单元测试、环境执行反馈）+ 通用偏好对齐',
    },
    {
      dimension: '主要工程瓶颈',
      claudeCode: '高质量公开文本增速放缓、稠密模型推理计算与显存成本高',
      deepseekHarness: '端到端延迟增加、简单任务过度思考、长程状态管理与安全隔离',
    },
    {
      dimension: '代表架构与模型',
      claudeCode: 'Dense Transformer · GPT-3/4 · Llama 2/3',
      deepseekHarness: 'Sparse MoE + MLA · OpenAI o1/o3 · DeepSeek-R1 · 现代 Agent 运行时',
    },
    {
      dimension: '与第二卷的衔接',
      claudeCode: '决定模型的上下文容量与 KV Cache 底层特性',
      deepseekHarness: '直接驱动第 05–14 章的执行循环、缓存维护、工具编排与安全审批设计',
    },
  ],
};
