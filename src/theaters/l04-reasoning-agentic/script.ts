import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L04_ACTS: TheaterAct[] = [
  {
    id: 'l04-efficiency-reasoning-agentic',
    tone: 'mechanism',
    badge: '第 04 章 · 提效与推理',
    title: 'Sparse MoE / MLA、推理缩放（o1/R1）与通往现代 Agent',
    narration:
      '2024 至 2026 年，大模型沿着三条主线跃迁：Sparse MoE 与 MLA 打破算力和 KV 显存墙；o1 与 DeepSeek-R1 用 RLVR 开启测试时推理缩放；Native Tool Calling 与 MCP 最终交棒给现代 Agent 运行时。',
  },
];

export const L04_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '2024–2026 年大模型进入三条并行跃迁：① 架构提效——Sparse MoE（如 DeepSeek-V3 总参 671B 仅激活 37B）与 KV 压缩（GQA → MLA）把千亿级智能的推理成本打下一个量级；② 第二条缩放曲线——OpenAI o1 与 DeepSeek-R1 通过 GRPO + 可验证奖励（RLVR）开启 Test-Time Compute，模型学会拆解、反思与自我验算；③ 行动闭环——Native Tool Calling、MCP 标准化与 Agentic RL 让模型跨出聊天框，直接交棒给第二卷（第 05–12 章）的现代 Agent 运行时工程。',
  elevatorPoints: [
    {
      label: '架构提效 · MoE + MLA',
      tone: 'accent',
      text: 'Sparse MoE 让每个 Token 只激活少量专家解耦“知识容量与计算量”；MLA 将 KV Cache 压缩进低秩潜在空间，显存较 MHA 降超 90%。',
    },
    {
      label: '推理缩放 · Test-Time Compute',
      tone: 'success',
      text: '预训练数据见顶后，改用 GRPO + RLVR（单测/数学硬裁判）训练内部思维链，靠推理期多花思考 Token 换取复杂题跃升。',
    },
    {
      label: '直通 Agent 工程',
      tone: 'neutral',
      text: '强模型本质仍是无状态前向函数；只有加上 MCP 工具协议与 Agent Harness（并发、前缀缓存、沙箱、持久化），才能可靠完成长程任务。',
    },
  ],
  tradeoffs: [
    {
      question: '1. Sparse MoE 为什么能大幅降本？它的最大工程代价是什么？',
      summary: 'MoE 用“大总容量存知识、小激活量省算力”换来极高推理速度，但代价是显卡总显存仍得装下全部专家，且跨卡通信与负载均衡更复杂。',
      columns: [
        {
          label: '核心收益',
          tone: 'success',
          points: [
            {
              title: '单步计算量只跟激活参数挂钩',
              detail: '671B 总参模型每处理 1 个词只激活 37B 参数，推理计算量与速度接近 30B～40B 的中小模型。',
            },
            {
              title: '共享专家 + 专长专家分工更稳',
              detail: '常驻共享专家负责所有词共用的基础语法常识，路由专家各自专攻代码、数学或特定领域知识。',
            },
          ],
        },
        {
          label: '工程代价',
          tone: 'warning',
          points: [
            {
              title: '总显存占用并没有变小',
              detail: '虽然每次只算一小部分专家，但全部 671B 权重依然必须全部装在多卡显存里随时待命，对部署集群显存容量和卡间高速互联要求极高。',
            },
            {
              title: '容易出现“热门专家过载、冷门专家闲置”',
              detail: '如果所有词都挤向少数几个热门专家，会拖慢整体并行速度；需要动态微调路由偏置来维持各专家负载均衡。',
            },
          ],
        },
      ],
    },
    {
      question: '2. MHA、GQA 和 DeepSeek 的 MLA 在省 KV Cache 显存上有什么区别？',
      summary: '长对话推理的主要显存压力来自 KV Cache：MHA 每头独存、GQA 分组共用、MLA 压成浓缩向量后再参与计算。',
      answer:
        '传统 MHA 里每个查询头（Q）都要配一套独立的 K 和 V 存进缓存，显存开销最大；GQA（LLaMA 3、Qwen 常用）让好几个 Q 头共用同一套 K/V，显存立刻缩减 4～8 倍，但头数压得太少会损失表达精度；DeepSeek 提出的 MLA 不直接砍头数，而是把 K 和 V 联合压缩成一条很短的低维浓缩向量存入缓存，计算注意力时再靠矩阵合并直接参与运算，显存省下 90% 以上，同时保持不输完整 MHA 的精度。',
    },
    {
      question: '3. 推理模型（o1 / DeepSeek-R1）和普通模型“提示词里加一句一步步思考”有什么本质不同？',
      summary: '提示词只是让模型照着模仿分步格式；o1 / R1 经过大规模客观裁判强化学习（RLVR），真正练出了“先尝试、再验算、发现错了推翻重来”的习惯。',
      answer:
        '给普通对话模型加一句“请一步步思考”虽然有一定帮助，但一旦中间算错一步，它往往会顺着错误前提一路圆到底。而 o1 与 DeepSeek-R1 在后训练阶段借助客观程序裁判（代码测试、数学标准答案）跑了海量在线强化学习，模型自发摸索出“提出假设 → 代入边界验算 → 发现矛盾就回溯换思路”的自我纠错能力，且思考草稿预算越充足，高难题通过率越稳步上升。',
    },
    {
      question: '4. 既然模型已经会深度推理、也原生支持工具调用了，为什么还要造 Claude Code / DeepSeek Harness 这类 Agent 运行时外壳？',
      summary: '再强的模型本质上也只是“无状态的单次前向调用”；真正完成几十轮复杂工程任务，离不开外面的状态管理、缓存保护、并发调度与安全隔离。',
      answer:
        '大模型本身不会替你记状态，也没办法直接操作你的操作系统：每次都是收到一段上下文、吐出一次回复就结束。真实软件工程往往要连续调用几十轮工具——没有前缀锁死与分级压缩（第 07 章），KV Cache 失效会让费用暴涨 10 倍；没有只读并发调度与日志持久化（第 06 章），进程中断或工具报错会让任务半途而废；没有操作系统沙箱与高危审批（第 09 章），一条误操作命令就可能删掉重要文件。只有「强推理模型 × 可靠的 Harness 外壳」合在一起，才是真正可用的现代 Agent。',
    },
    {
      question: '5. 模型是如何稳定输出 Tool Calling / 严格 JSON 的？为什么一口气输出多个深层嵌套字段时效果会变差？',
      summary: '底层靠「后训练学意图 + 推理期约束解码锁格式」联手；但一口气吐多层嵌套 JSON 会剥夺思考草稿空间、分散注意力并逼出硬编，拆成“先判是/否、是再抽取”效果远好于单轮巨型嵌套。',
      columns: [
        {
          label: '稳定输出机制（训练 + 约束解码）',
          tone: 'signal',
          points: [
            {
              title: '后训练教会“何时调、填什么参”',
              detail: '词表预留专用标记（如 <tool_call>），在后训练阶段喂大量工具调用示范并结合真实执行结果做强化学习，把调用意图与填参规则写进权重。',
            },
            {
              title: '推理期约束解码把格式锁死到 100% 合法',
              detail: '服务端把目标 JSON Schema 编译成语法状态机，每步 Softmax 前将所有违反当前语法的候选词得分强行置为 −∞（e^(−∞)=0 概率归零），物理上杜绝缺括号或非法 JSON。',
            },
          ],
        },
        {
          label: '为何深层嵌套 JSON 效果下滑',
          tone: 'warning',
          points: [
            {
              title: '剥夺草稿空间 + 注意力被复杂结构摊薄',
              detail: '从左到右逐词生成时，一上来就被锁进嵌套结构被迫抢答（相当于 0 词草稿），同时维护 5 个字段与多层嵌套会挤占原本用于语义判断的注意力。',
            },
            {
              title: '为填满空壳强行硬编，先判“是/否”能止损',
              detail: '对话未提及时，硬吐嵌套壳子极易顺着自回归惯性编造内容；拆成先做单一的「是/否」门控判断，答否直接跳过、答是再单独抽取，注意力聚焦且显著降低幻觉。',
            },
          ],
        },
      ],
    },
    {
      question: '6. 生产环境里要让结构化输出（JSON / 工具调用）又稳又准，只把温度调成 0 够不够？该怎么做？',
      summary: '低温（0～0.2）只能压掉采样随机抖动，保不了“理解正确”；真实生产需要靠任务拆解、字段顺序设计、约束解码、代码校验重试与回归评测打组合拳。',
      columns: [
        {
          label: '温度 T=0 的真实边界',
          tone: 'warning',
          points: [
            {
              title: '只压随机抖动，不提高正确率',
              detail: '温度为 0 只保证尽量选概率第 1 名；若模型原本就判断错了，只会更稳定地犯错（且深度推理模型在长草稿下通常不宜强设 T=0，易陷入重复循环）。',
            },
            {
              title: '格式 100% 合法 ≠ 语义内容正确',
              detail: '约束解码配低温只能保 JSON 不报错，字段值填得准不准、有没有漏判或脑补，仍取决于任务拆解与提示设计。',
            },
          ],
        },
        {
          label: '生产级稳态组合拳',
          tone: 'success',
          points: [
            {
              title: '拆小任务 + 先依据后结论 + 留 null 逃生口',
              detail: '采用“先判是/否再精抽”或把 evidence / reason 排在结论字段前面（从左到右先写依据再落笔），未提及明确填 null；同前缀并发拆解还能共享 Prompt Cache 省费。',
            },
            {
              title: '约束解码 + 边界反例 + 代码校验重试 + 回归评测',
              detail: '开启 strict 结构化输出、Prompt 里放 2～3 个易错反例；外层代码用 Pydantic / Zod 硬校验，失败时把具体报错拼回让模型自修一次，并用 50～200 条真题集持续回归评测。',
            },
          ],
        },
      ],
    },
  ],
  comparisonTitle: '两代缩放范式核心对照',
  comparisonHeaders: ['维度', 'Pre-training Scaling（2020–2024）', 'Test-Time & Agentic Scaling（2024–2026）'],
  comparison: [
    {
      dimension: '算力花在哪里',
      claudeCode: '训练期堆参数量 N、预训练语料 D（一次性巨额投入）',
      deepseekHarness: '推理期动态分配思考 Token 预算与多轮环境交互步数',
    },
    {
      dimension: '训练信号来源',
      claudeCode: '互联网海量文本 Next-Token 预测 + 人类主观排序 RLHF',
      deepseekHarness: 'RLVR 客观可验证裁判（编译器、单元测试、数学验算、沙箱结果）',
    },
    {
      dimension: '典型瓶颈',
      claudeCode: '高质量公开文本趋近见顶、稠密模型推理显存昂贵',
      deepseekHarness: '延迟升高、过度思考浪费 Token、长程环境状态与安全治理',
    },
    {
      dimension: '核心架构代表',
      claudeCode: 'Dense Transformer · GPT-3/4 · LLaMA 2/3',
      deepseekHarness: 'Sparse MoE + MLA · o1/o3 · DeepSeek-R1 · Claude + MCP Agent',
    },
    {
      dimension: '与第二卷衔接',
      claudeCode: '决定模型底层上下文窗口与 KV Cache 物理特性',
      deepseekHarness: '直接驱动第 05–12 章的循环调度、缓存保护、工具编排与安全审批',
    },
  ],
};
