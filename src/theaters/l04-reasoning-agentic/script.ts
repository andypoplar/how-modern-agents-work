import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const L04_ACTS: TheaterAct[] = [
  {
    id: 'l04-efficiency-reasoning-agentic',
    tone: 'mechanism',
    badge: 'L4 · 提效与推理',
    title: 'Sparse MoE / MLA、推理缩放（o1/R1）与通往现代 Agent',
    narration:
      '2024 至 2026 年，大模型沿着三条主线跃迁：Sparse MoE 与 MLA 打破算力和 KV 显存墙；o1 与 DeepSeek-R1 用 RLVR 开启测试时推理缩放；Native Tool Calling 与 MCP 最终交棒给现代 Agent 运行时。',
  },
];

export const L04_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '2024–2026 年大模型进入三条并行跃迁：① 架构提效——Sparse MoE（如 DeepSeek-V3 总参 671B 仅激活 37B）与 KV 压缩（GQA → MLA）把千亿级智能的推理成本打下一个量级；② 第二条缩放曲线——OpenAI o1 与 DeepSeek-R1 通过 GRPO + 可验证奖励（RLVR）开启 Test-Time Compute，模型学会拆解、反思与自我验算；③ 行动闭环——Native Tool Calling、MCP 标准化与 Agentic RL 让模型跨出聊天框，直接交棒给下篇 00–07 的现代 Agent 运行时工程。',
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
      question: '1. Sparse MoE 为什么能大幅降本？它的最大工程代价和风险是什么？',
      summary: 'MoE 用“大总参存知识、小激活省算力”换来极高推理吞吐，但代价是显存仍需装下全部专家、且跨卡通信与负载均衡复杂度陡增。',
      columns: [
        {
          label: '核心收益',
          tone: 'success',
          points: [
            {
              title: '计算量只跟激活参数挂钩',
              detail: '671B 总参模型每步只跑 37B 激活参数，单 Token 浮点计算量与延迟接近 30B~40B 稠密模型。',
            },
            {
              title: '细粒度 + 共享专家分工更稳',
              detail: '共享专家承载所有词共用的基础语法常识，细粒度路由专家专攻代码、数学或特定领域。',
            },
          ],
        },
        {
          label: '工程代价',
          tone: 'warning',
          points: [
            {
              title: '总显存占用并未减少',
              detail: '所有专家权重仍须驻留多卡显存（需 EP 专家并行），对部署集群总显存与高速互联（NVLink/RDMA）要求高。',
            },
            {
              title: '路由塌缩（Load Imbalance）风险',
              detail: '若所有 Token 挤向少数热门专家，会引发卡间木桶效应；需要无辅助损失动态偏置等机制维持均衡。',
            },
          ],
        },
      ],
    },
    {
      question: '2. MHA、GQA 和 DeepSeek 的 MLA 在 KV Cache 优化上本质区别是什么？',
      summary: '长上下文推理瓶颈是 KV Cache 显存占用与带宽：MHA 全量存储、GQA 减少头数共享、MLA 做低秩压缩后再动态还原。',
      answer:
        'MHA 中每个 Query 头配一套独立 K/V 头，显存消耗最大；GQA（LLaMA 3 / Qwen 常用）让多组 Q 头共享同一组 K/V 头，线性减少显存但头数压得太低会损精度；MLA（DeepSeek-V2/V3 提出）不直接削头，而是把 K 和 V 联合压缩成一个极低维潜在向量 c_KV 存入缓存，并在矩阵乘法中利用权重吸收避免展开巨型矩阵，在比 GQA 更省显存的同时保持甚至超过 MHA 的建模效果。',
    },
    {
      question: '3. Test-Time Compute（o1 / DeepSeek-R1）和传统“提示词写一步步思考（CoT Prompting）”有什么本质不同？',
      summary: '提示词 CoT 只是浅层模仿人类写步骤的格式；o1 / R1 是经大规模 RLVR 强化学习内化了“搜索、验算、发现错误就回溯”的推理策略。',
      answer:
        '普通对话模型加一句“Let’s think step by step”虽然有帮助，但一旦中间算错，它往往顺着错误前提一路编到底。o1 和 DeepSeek-R1 在后训练阶段借助可验证奖励（代码单测、数学标准答案）跑了海量在线强化学习，模型自发演化出“假设 → 验证 → 发现矛盾 → 推翻重来”的树状探索能力，并且思考预算越多，解决高难问题的准确率越稳步上升。',
    },
    {
      question: '4. 模型已经能深度推理且原生支持 Tool Calling 了，为什么还要花大力气造 Claude Code / DeepSeek Harness 这样的 Agent 运行时？',
      summary: '模型是“单次无状态决策大脑”，生产落地还缺状态机、前缀缓存成本防线、并发调度、安全隔离与离线回归测试。',
      answer:
        '再强的推理模型，本质上依然是“收一份上下文、吐一次输出”的无状态函数。真实软件工程要连续跑几十轮工具：没有前缀锁定与分级压缩（见模块 02），KV Cache 断裂会让费用暴涨 10 倍；没有流式只读并发与只追加日志（见模块 01），进程崩溃或工具报错会直接把任务打断；没有 OS 沙箱与高危审批（见模块 04），一条误操作命令就可能删库。这正是“模型能力 × Harness 工程”缺一不可的原因。',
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
      dimension: '与本站点下篇衔接',
      claudeCode: '决定模型底层上下文窗口与 KV Cache 物理特性',
      deepseekHarness: '直接驱动 00–07 的循环调度、缓存保护、工具编排与安全审批',
    },
  ],
};
