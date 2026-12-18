const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L04AspectId =
  | 'moe-mla'
  | 'reasoning-rlvr'
  | 'agent-handoff'
  | 'four-layer-stack'
  | 'decade-timeline';
export type MoeTokenType = 'code' | 'math' | 'chat';
export type ReasoningStageId = 'v3' | 'r1-zero' | 'r1';

/* ==========================================================================
   01. Sparse MoE Routing (Interactive Token Sample) + KV Cache Compression (All 3 Side-by-Side)
   Wide Format 920×286
   ========================================================================== */
const MOE_ROUTES: Record<MoeTokenType, { token: string; active: number[]; label: string }> = {
  code: { token: 'async', active: [1, 5], label: '当前 Token：共享专家 + 路由专家 #2、#6（示意 8 选 2）' },
  math: { token: '∑', active: [2, 6], label: '当前 Token：共享专家 + 路由专家 #3、#7（示意 8 选 2）' },
  chat: { token: '的', active: [0, 3], label: '当前 Token：共享专家 + 路由专家 #1、#4（示意 8 选 2）' },
};

export function MoeAndMlaSvg({ tokenType }: { tokenType: MoeTokenType }) {
  const route = MOE_ROUTES[tokenType];

  const kvRows = [
    {
      y: 66,
      name: 'MHA（多头注意力 · 如 GPT-3）',
      ratio: '100% 基准',
      barW: 328,
      desc: '每个 Query 头独配一组 K、V 向量写入缓存，显存开销最大',
      tone: 'var(--color-danger)',
      soft: 'var(--color-danger-soft)',
    },
    {
      y: 134,
      name: 'GQA（分组查询 · Llama 3 70B 等）',
      ratio: '12.5%（1/8 显存）',
      barW: 41,
      desc: '64 个 Query 头共用 8 组 K/V，显存直接降为 MHA 的 1/8',
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
    },
    {
      y: 202,
      name: 'MLA（多头潜在 · DeepSeek-V2/V3）',
      ratio: '约 1.8%（等价 2.25 组）',
      barW: 8,
      desc: '单层存 512+64 维；整网比上代 67B 省 93.3% KV 显存',
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="Sparse MoE 稀疏专家路由示意与 MHA、GQA、MLA 三代 KV Cache 显存压缩对照图"
    >
      <defs>
        <marker
          id="l04-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Left Panel: Sparse MoE Interactive Router */}
      <rect x="8" y="8" width="508" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="33" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① Sparse MoE 稀疏路由（DeepSeek-V3：总参 671B，每 Token 激活 37B）
      </text>
      <text x="24" y="52" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {route.label}
      </text>

      {/* Token -> Router */}
      <rect x="22" y="124" width="76" height="46" rx="10" fill="var(--color-accent)" />
      <text x="60" y="142" textAnchor="middle" fill="rgba(255,255,255,0.84)" fontSize="9.2" fontFamily={FONT}>
        输入 Token
      </text>
      <text x="60" y="159" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        {route.token}
      </text>

      <line x1="100" y1="147" x2="118" y2="147" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l04-arr)" />

      <rect x="122" y="116" width="72" height="62" rx="11" fill="var(--color-accent-soft)" />
      <text x="158" y="141" textAnchor="middle" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        门控路由
      </text>
      <text x="158" y="159" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={MONO}>
        Router
      </text>

      {/* Shared Expert + Auxiliary-Loss-Free Balance */}
      <line x1="194" y1="130" x2="212" y2="92" stroke="var(--color-success)" strokeWidth="1.8" />
      <rect x="214" y="70" width="138" height="42" rx="10" fill="var(--color-success-soft)" />
      <text x="283" y="88" textAnchor="middle" fill="var(--color-success)" fontSize="10.3" fontWeight="700" fontFamily={FONT}>
        共享专家（1 个）
      </text>
      <text x="283" y="103" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        所有 Token 均激活
      </text>

      <rect x="362" y="70" width="138" height="42" rx="10" fill="var(--color-bg-surface)" />
      <text x="431" y="88" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        动态偏置负载均衡
      </text>
      <text x="431" y="103" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        无辅助损失防路由坍缩
      </text>

      {/* Active Routing Bus Paths */}
      {route.active.map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const exCenter = 214 + col * 73 + 33;
        const targetY = row === 0 ? 168 : 178;
        return (
          <path
            key={`route-${i}`}
            d={`M 194 150 L 204 150 L 204 173 L ${exCenter} 173 L ${exCenter} ${targetY}`}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.85"
          />
        );
      })}

      {/* 8 Routed Experts Grid (2×4 schematic for 256 routed experts) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const ex = 214 + col * 73;
        const ey = 124 + row * 54;
        const isHit = route.active.includes(i);
        return (
          <g key={i}>
            <rect
              x={ex}
              y={ey}
              width="66"
              height="44"
              rx="10"
              fill={isHit ? 'var(--color-accent)' : 'var(--color-bg-surface)'}
            />
            <text
              x={ex + 33}
              y={ey + 19}
              textAnchor="middle"
              fill={isHit ? '#ffffff' : 'var(--color-text-muted)'}
              fontSize="10"
              fontWeight="700"
              fontFamily={MONO}
            >
              路由 #{i + 1}
            </text>
            <text
              x={ex + 33}
              y={ey + 35}
              textAnchor="middle"
              fill={isHit ? 'rgba(255,255,255,0.88)' : 'var(--color-text-muted)'}
              fontSize="8.8"
              fontFamily={FONT}
            >
              {isHit ? 'Top-K 激活' : '未激活'}
            </text>
          </g>
        );
      })}

      <text x="24" y="246" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        DeepSeek-V3 全网 61 层：前 3 层稠密，其余 58 个 MoE 层为 256 选 8；
      </text>
      <text x="24" y="263" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        路由按单 Token 词法与上下文特征独立决策，并非按人类学科静态划分。
      </text>

      {/* Right Panel: All 3 KV Cache Compression Schemes Side-by-Side */}
      <rect x="528" y="8" width="384" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="544" y="33" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ② KV Cache 显存压缩：三代注意力结构对照
      </text>
      <text x="544" y="52" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        按同等宽度 MHA 为 100% 基准的单层 KV Cache 占比对照
      </text>

      {kvRows.map((r) => (
        <g key={r.name}>
          <rect x="544" y={r.y} width="352" height="60" rx="11" fill={r.soft} />
          <text x="556" y={r.y + 19} fill={r.tone} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.name}
          </text>
          <text x="884" y={r.y + 19} textAnchor="end" fill={r.tone} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
            {r.ratio}
          </text>
          <rect x="556" y={r.y + 28} width="328" height="9" rx="4.5" fill="var(--color-bg-nested)" />
          <rect x="556" y={r.y + 28} width={r.barW} height="9" rx="4.5" fill={r.tone} />
          <text x="556" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {r.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   02. Test-Time Scaling & RLVR (Verified DeepSeek-R1 Technical Report AIME 2024 Data)
   Wide Format 920×286
   ========================================================================== */
const REASONING_STAGES: Record<
  ReasoningStageId,
  {
    scoreLabel: string;
    scoreTone: string;
    pipelineLabel: string;
    steps: { tag: string; text: string; tone: string }[];
  }
> = {
  v3: {
    scoreLabel: '39.2%',
    scoreTone: 'var(--color-warning)',
    pipelineLabel: '预训练 + 常规 SFT / RLHF',
    steps: [
      {
        tag: '常规对话模式',
        text: '直接输出常规长度解答，不展开多步内部验证与回溯',
        tone: 'var(--color-signal)',
      },
      {
        tag: '实测表现',
        text: 'AIME 2024 Pass@1 为 39.2%，常规工程与问答表现强但高难推理受限',
        tone: 'var(--color-accent)',
      },
      {
        tag: '能力边界',
        text: '缺少长思维链自我检验机制，竞赛级难题一步推错容易全盘失分',
        tone: 'var(--color-warning)',
      },
    ],
  },
  'r1-zero': {
    scoreLabel: '15.6% → 71.0%',
    scoreTone: 'var(--color-signal)',
    pipelineLabel: '跳过 SFT · 纯 GRPO + 规则奖励',
    steps: [
      {
        tag: '自发延长思维链',
        text: '随 RL 步数推进，平均响应长度自然增至数千至上万 Token，出现反思与复核',
        tone: 'var(--color-signal)',
      },
      {
        tag: '纯 RL 成绩',
        text: 'AIME 2024 Pass@1 从 15.6% 升至 71.0%（64 次投票达 86.7%）',
        tone: 'var(--color-success)',
      },
      {
        tag: '暴露缺陷',
        text: '缺少人类可读性对齐，出现语言混杂、格式不稳定与可读性差的问题',
        tone: 'var(--color-danger)',
      },
    ],
  },
  r1: {
    scoreLabel: '79.8%',
    scoreTone: 'var(--color-success)',
    pipelineLabel: '冷启动 SFT → 推理 RL → 通用 SFT → 全场景 RL',
    steps: [
      {
        tag: '阶段 1–2',
        text: '少量高质量长思维链冷启动 SFT，再以 GRPO + 可验证规则奖励强化推理',
        tone: 'var(--color-signal)',
      },
      {
        tag: '阶段 3–4',
        text: '挑出验算通过样本（拒绝采样）混入通用数据微调，再做全场景 RL',
        tone: 'var(--color-accent)',
      },
      {
        tag: '最终表现',
        text: 'AIME 2024 Pass@1 达 79.8%（对标 OpenAI o1-1217 的 79.2%），同时恢复清晰可读性',
        tone: 'var(--color-success)',
      },
    ],
  },
};

export function ReasoningRlvrSvg({ stage }: { stage: ReasoningStageId }) {
  const data = REASONING_STAGES[stage];

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="基于 DeepSeek-R1 技术报告 AIME 2024 实测数据的推理演进对比与 RLHF、RLVR 机制对照图"
    >
      {/* Left Panel: Verified AIME 2024 Progression */}
      <rect x="8" y="8" width="532" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① DeepSeek-R1 技术报告实测对比（AIME 2024 · Pass@1）
      </text>

      {/* Metrics Row */}
      <rect x="24" y="48" width="214" height="42" rx="10" fill="var(--color-bg-surface)" />
      <text x="36" y="64" fill="var(--color-text-muted)" fontSize="9" fontWeight="600" fontFamily={FONT}>
        AIME 2024（Pass@1 公开实测）
      </text>
      <text
        x="36"
        y="82"
        fill={data.scoreTone}
        fontSize="13.5"
        fontWeight="800"
        fontFamily={MONO}
      >
        {data.scoreLabel}
      </text>

      <rect x="248" y="48" width="276" height="42" rx="10" fill="var(--color-bg-surface)" />
      <text x="260" y="64" fill="var(--color-text-muted)" fontSize="9" fontWeight="600" fontFamily={FONT}>
        训练路径
      </text>
      <text x="260" y="81" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        {data.pipelineLabel}
      </text>

      {/* Stage Trace Rows */}
      {data.steps.map((s, idx) => {
        const y = 104 + idx * 54;
        return (
          <g key={s.tag}>
            <rect x="24" y={y} width="500" height="44" rx="10" fill="var(--color-bg-surface)" />
            <rect x="34" y={y + 11} width="86" height="22" rx="11" fill={s.tone} />
            <text
              x="77"
              y={y + 25.5}
              textAnchor="middle"
              fill={
                s.tone === 'var(--color-success)' || s.tone === 'var(--color-warning)'
                  ? 'var(--color-bg-canvas)'
                  : '#ffffff'
              }
              fontSize="9.4"
              fontWeight="700"
              fontFamily={FONT}
            >
              {s.tag}
            </text>
            <text x="130" y={y + 26} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="500" fontFamily={FONT}>
              {s.text}
            </text>
          </g>
        );
      })}

      {/* Right Panel: RLHF vs RLVR Role Division */}
      <rect x="554" y="8" width="358" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="570" y="34" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ② RLHF 与 RLVR：并非替代，而是分工互补
      </text>

      <rect x="570" y="48" width="326" height="100" rx="12" fill="var(--color-bg-surface)" />
      <text x="584" y="70" fill="var(--color-text-muted)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        RLHF（神经网络奖励模型 · 通用偏好对齐）
      </text>
      <text x="584" y="92" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        • 面向开放式写作、对话风格、安全性等无唯一解任务
      </text>
      <text x="584" y="112" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        • 复杂推理下易受奖励黑客（Reward Hacking）干扰
      </text>
      <text x="584" y="134" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        → 在 DeepSeek-R1 第 4 阶段仍用于通用能力与安全对齐
      </text>

      <rect x="570" y="160" width="326" height="104" rx="12" fill="var(--color-success-soft)" />
      <text x="584" y="182" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        RLVR（可验证规则奖励 · 推理能力突破）
      </text>
      <text x="584" y="204" fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        • 用数学答案比对、单元测试与编译结果作为确定性验证器
      </text>
      <text x="584" y="224" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        • 奖励信号客观可靠，支持大规模在线 RL 探索长思维链
      </text>
      <text x="584" y="246" fill="var(--color-success)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        → OpenAI o1 与 DeepSeek-R1（采用 GRPO）的代表性突破
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. From Chatbox -> Function Calling -> Modern Agent (All 3 Side-by-Side, 920×286)
   ========================================================================== */
export function AgentHandoffSvg() {
  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="大模型从 2022 纯文本对话、2023 函数调用演进到 2025 至 2026 现代 Agent 运行时闭环的三阶段演进图"
    >
      <defs>
        <marker
          id="l04-ag-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="270" rx="16" fill="var(--color-bg-nested)" />

      {/* Stage 1: 2022 Chatbox */}
      <rect x="22" y="22" width="278" height="242" rx="14" fill="var(--color-bg-surface)" />
      <text x="36" y="45" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 1 · 2022
      </text>
      <text x="36" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        纯文本对话模式
      </text>
      <text x="36" y="84" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        模型仅输出文本建议，人工充当信息中转
      </text>

      <rect x="36" y="98" width="250" height="86" rx="10" fill="var(--color-bg-nested)" />
      <text x="48" y="119" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        1. 人工复制代码片段贴入对话框
      </text>
      <text x="48" y="143" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        2. 模型基于有限上下文给出修改建议
      </text>
      <text x="48" y="167" fill="var(--color-danger)" fontSize="10.4" fontFamily={FONT}>
        3. 人工执行测试，报错后再手动回贴
      </text>

      <rect x="36" y="196" width="250" height="54" rx="10" fill="var(--color-danger-soft)" />
      <text x="48" y="216" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        瓶颈：与执行环境完全隔离
      </text>
      <text x="48" y="236" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        无法直接读取本地代码，也不能运行测试验证假设
      </text>

      <line x1="302" y1="142" x2="316" y2="142" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

      {/* Stage 2: 2023-2024 Function Calling */}
      <rect x="321" y="22" width="278" height="242" rx="14" fill="var(--color-bg-surface)" />
      <text x="335" y="45" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 2 · 2023–2024
      </text>
      <text x="335" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        函数调用（Function Calling）
      </text>
      <text x="335" y="84" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        按 Schema 输出结构化参数，触发外部接口
      </text>

      <rect x="335" y="98" width="250" height="86" rx="10" fill="var(--color-signal-soft)" />
      <text x="347" y="119" fill="var(--color-signal)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        1. 输出符合 JSON Schema 的调用参数
      </text>
      <text x="347" y="143" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        2. 宿主程序执行对应函数并回填返回结果
      </text>
      <text x="347" y="167" fill="var(--color-text-primary)" fontSize="10.4" fontFamily={FONT}>
        3. 模型结合真实返回值生成下一轮回复
      </text>

      <rect x="335" y="196" width="250" height="54" rx="10" fill="var(--color-warning-soft)" />
      <text x="347" y="216" fill="var(--color-warning)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        瓶颈：多步工程治理缺失
      </text>
      <text x="347" y="236" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        缺少前缀缓存保护、上下文压缩、权限隔离与恢复
      </text>

      <line x1="601" y1="142" x2="615" y2="142" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

      {/* Stage 3: 2025-2026 Modern Agent */}
      <rect x="620" y="22" width="278" height="242" rx="14" fill="var(--color-accent-soft)" />
      <text x="634" y="45" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 3 · 2025–2026
      </text>
      <text x="634" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        现代 Agent（模型 + 运行时）
      </text>
      <text x="634" y="84" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        推理与工具调用模型 + Agent 运行时底座
      </text>

      <rect x="634" y="98" width="250" height="86" rx="10" fill="var(--color-bg-nested)" />
      <text x="646" y="119" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        多轮闭环：推理 → 调工具 → 看反馈 → 修正
      </text>
      <text x="646" y="143" fill="var(--color-text-secondary)" fontSize="10.1" fontFamily={FONT}>
        • 内置文件与终端工具，按需经 MCP 扩展外部服务
      </text>
      <text x="646" y="167" fill="var(--color-text-secondary)" fontSize="10.1" fontFamily={FONT}>
        • 持续运行测试与命令，依据真实报错迭代修复
      </text>

      <rect x="634" y="196" width="250" height="54" rx="10" fill="var(--color-success-soft)" />
      <text x="646" y="216" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        自然衔接第二卷（第 05–12 章）
      </text>
      <text x="646" y="236" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        深入主循环、前缀缓存、上下文压缩与安全沙箱
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Full 4-Layer Runtime Execution Stack + Side-Loaded Static Model Weights (920×328)
   Architecturally Accurate: Application -> Inference Engine -> Kernels/Comm -> Accelerator HW
   With Static Weights (.safetensors) loaded into GPU HBM as data rather than a runtime layer
   ========================================================================== */
export function FourLayerStackSvg() {
  const layers = [
    {
      y: 20,
      badge: '第 1 层 · Agent 运行时',
      subBadge: '第二卷核心（05–12 章）',
      name: 'Agent 运行时 / 业务应用',
      examples: 'Claude Code · DeepSeek Harness · 业务服务',
      duties: '拼装上下文 · 维护前缀缓存 · 执行工具与安全审批',
      tone: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      arrowText: '发送模型 API 请求（系统提示词 + 历史消息 + 工具 Schema + 采样/约束参数）',
    },
    {
      y: 96,
      badge: '第 2 层 · 推理引擎',
      subBadge: '服务调度与解码控制',
      name: '大模型推理服务引擎',
      examples: '云端推理服务 · vLLM · SGLang · llama.cpp',
      duties: '分词计费 · 批调度 · KV Cache 复用 · 约束解码采样',
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      arrowText: '下发前向计算图、页式 KV Cache 索引与算子调用指令',
    },
    {
      y: 172,
      badge: '第 3 层 · 算子与通信',
      subBadge: '软件内核层（第 03 章 3.3）',
      name: '高性能算子内核与多卡通信',
      examples: 'FlashAttention · GEMM · CUDA / CANN / NCCL',
      duties: '片上分块（Tiling）· 算子融合 · 张量/专家并行通信',
      tone: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      arrowText: '编译为芯片底层指令，读写 HBM 中的权重/KV 并调度计算阵列',
    },
    {
      y: 248,
      badge: '第 4 层 · 物理硬件',
      subBadge: '算力与显存底座',
      name: 'AI 加速芯片与存储层级',
      examples: 'NVIDIA H100 / B200 · 华为昇腾等加速卡',
      duties: '片上高速缓存 SRAM + 矩阵计算单元 + HBM 主显存',
      tone: 'var(--color-text-primary)',
      soft: 'var(--color-bg-surface)',
      arrowText: '',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 328"
      className="h-full w-full"
      role="img"
      aria-label="一次大模型请求经过的四层执行架构：Agent 运行时、推理服务引擎、算子与通信库、物理 AI 硬件，以及侧边加载进 HBM 显存的静态模型权重文件"
    >
      <defs>
        <marker
          id="l04-st-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker
          id="l04-wt-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="312" rx="16" fill="var(--color-bg-nested)" />

      {/* Left 4 Stacked Execution Layers */}
      {layers.map((l, idx) => (
        <g key={l.badge}>
          <rect x="22" y={l.y} width="672" height="54" rx="12" fill={l.soft} />

          {/* Layer Index Badge */}
          <text x="36" y={l.y + 23} fill={l.tone} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
            {l.badge}
          </text>
          <text x="36" y={l.y + 41} fill="var(--color-text-muted)" fontSize="9.2" fontWeight="600" fontFamily={FONT}>
            {l.subBadge}
          </text>

          {/* Divider */}
          <line x1="176" y1={l.y + 10} x2="176" y2={l.y + 44} stroke="var(--color-border-subtle)" strokeWidth="1" />

          {/* Middle: Role & Examples */}
          <text x="190" y={l.y + 23} fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {l.name}
          </text>
          <text x="190" y={l.y + 41} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {l.examples}
          </text>

          {/* Divider */}
          <line x1="444" y1={l.y + 10} x2="444" y2={l.y + 44} stroke="var(--color-border-subtle)" strokeWidth="1" />

          {/* Right: Core Responsibilities */}
          <text x="458" y={l.y + 22} fill="var(--color-text-muted)" fontSize="9.1" fontWeight="700" fontFamily={FONT}>
            核心职责
          </text>
          <text x="458" y={l.y + 40} fill="var(--color-text-primary)" fontSize="9.7" fontWeight="600" fontFamily={FONT}>
            {l.duties}
          </text>

          {/* Downward Arrow & Label Between Layers */}
          {idx < 3 && (
            <g>
              <line
                x1="96"
                y1={l.y + 55}
                x2="96"
                y2={l.y + 73}
                stroke="var(--color-accent)"
                strokeWidth="1.8"
                markerEnd="url(#l04-st-arr)"
              />
              <text x="112" y={l.y + 68} fill="var(--color-text-muted)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
                {l.arrowText}
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Right Column: Static Model Weights (Data Asset Loaded Into HBM, Not A Runtime Layer) */}
      <rect x="716" y="20" width="182" height="54" rx="12" fill="var(--color-accent-soft)" />
      <text x="730" y="42" fill="var(--color-accent)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        第二卷范围（05–12 章）
      </text>
      <text x="730" y="60" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        循环 · 缓存 · 工具 · 安全
      </text>

      <rect x="716" y="96" width="182" height="206" rx="12" fill="var(--color-success-soft)" />
      <text x="730" y="120" fill="var(--color-success)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        模型权重（静态数据资产）
      </text>
      <text x="730" y="138" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        不是执行层，而是被加载的参数
      </text>

      <rect x="728" y="148" width="158" height="40" rx="8" fill="var(--color-bg-nested)" />
      <text x="738" y="164" fill="var(--color-signal)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        ① 启动时由第 2 层加载
      </text>
      <text x="738" y="179" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        .safetensors 切分装入显存
      </text>

      <rect x="728" y="196" width="158" height="44" rx="8" fill="var(--color-bg-nested)" />
      <text x="738" y="212" fill="var(--color-warning)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        ② 推理时由第 3 层读取
      </text>
      <text x="738" y="228" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        词向量 · 注意力 · MoE · 输出头
      </text>

      <rect x="728" y="248" width="158" height="44" rx="8" fill="var(--color-bg-nested)" />
      <text x="738" y="264" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        ③ 常驻第 4 层 HBM 显存
      </text>
      <text x="738" y="280" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        第 01–04 章训练成果落在此处
      </text>

      {/* Connector arrows aligned 1-to-1 with Layer 2 (load), Layer 3 (read), and Layer 4 (resident in HBM) */}
      <line
        x1="716"
        y1="123"
        x2="698"
        y2="123"
        stroke="var(--color-signal)"
        strokeWidth="1.6"
        strokeDasharray="3 2"
        markerEnd="url(#l04-wt-arr)"
      />
      <line
        x1="716"
        y1="199"
        x2="698"
        y2="199"
        stroke="var(--color-success)"
        strokeWidth="1.6"
        markerEnd="url(#l04-wt-arr)"
      />
      <line
        x1="716"
        y1="275"
        x2="698"
        y2="275"
        stroke="var(--color-success)"
        strokeWidth="1.6"
        markerEnd="url(#l04-wt-arr)"
      />
    </svg>
  );
}

/* ==========================================================================
   05. 2017–2026 Ten-Year Causal Panorama (All 3 Eras Visible Simultaneously, 920×278)
   ========================================================================== */
export function DecadeTimelineSvg() {
  const eras = [
    {
      x: 22,
      period: '2017–2020 · 第 01–02 章',
      title: '架构奠基与规模扩展',
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
      items: [
        { year: '2017', name: 'Transformer', desc: '自注意力取代 RNN，释放并行训练能力' },
        { year: '2018–19', name: 'GPT-1 / GPT-2', desc: 'Decoder-only 预训练走向零样本提示' },
        { year: '2020', name: 'GPT-3 & Scaling', desc: '175B 参数涌现上下文学习（ICL）能力' },
      ],
      baton: '遗留瓶颈：只会续写、不遵循指令、窗口短',
      batonTone: 'var(--color-warning)',
    },
    {
      x: 321,
      period: '2021–2024 · 第 01–03 章',
      title: '对齐、长上下文与多模态',
      tone: 'var(--color-accent)',
      soft: 'var(--color-bg-surface)',
      items: [
        { year: '2021–22', name: 'RoPE & FlashAttn', desc: '解决长距位置衰减与 O(N²) 显存瓶颈' },
        { year: '2022', name: 'Chinchilla & ChatGPT', desc: '修正数据参数配比，RLHF 训出对话助手' },
        { year: '2023–24', name: 'DPO / 开源 / 多模态', desc: '轻量化对齐、开源追平与原生多模态' },
      ],
      baton: '遗留瓶颈：公开语料趋紧、推理算力显存昂贵',
      batonTone: 'var(--color-warning)',
    },
    {
      x: 620,
      period: '2024–2026 · 第 04 & 05–12 章',
      title: '稀疏化、推理扩展与 Agent',
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      items: [
        { year: '2024', name: 'Sparse MoE & MLA', desc: '稀疏激活降计算量，低秩潜空间压缩 KV' },
        { year: '2024–25', name: 'o1 / DeepSeek-R1', desc: 'RLVR 推动测试时扩展与长思维链推理' },
        { year: '2025–26', name: 'Tool Use & Runtime', desc: '结合 Agent 运行时进入多轮环境闭环' },
      ],
      baton: '下一步：进入第二卷拆解 Agent 生产架构',
      batonTone: 'var(--color-success)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="2017 至 2026 年大模型十年演进三阶段全景图"
    >
      <defs>
        <marker
          id="l04-tl-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="262" rx="16" fill="var(--color-bg-nested)" />

      {eras.map((era, idx) => (
        <g key={era.title}>
          <rect x={era.x} y="22" width="278" height="234" rx="14" fill={era.soft} />
          <text x={era.x + 14} y="43" fill={era.tone} fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            {era.period}
          </text>
          <text x={era.x + 14} y="64" fill="var(--color-text-primary)" fontSize="13.2" fontWeight="700" fontFamily={FONT}>
            {era.title}
          </text>

          {era.items.map((item, ii) => {
            const iy = 76 + ii * 46;
            return (
              <g key={item.name}>
                <rect x={era.x + 12} y={iy} width="254" height="39" rx="9" fill="var(--color-bg-nested)" />
                <text x={era.x + 22} y={iy + 16} fill={era.tone} fontSize="9.5" fontWeight="700" fontFamily={MONO}>
                  {item.year}
                </text>
                <text x={era.x + 76} y={iy + 16} fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
                  {item.name}
                </text>
                <text x={era.x + 22} y={iy + 32} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
                  {item.desc}
                </text>
              </g>
            );
          })}

          <rect x={era.x + 12} y="218" width="254" height="28" rx="8" fill="var(--color-bg-nested)" />
          <text x={era.x + 22} y="236" fill={era.batonTone} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
            {era.baton}
          </text>

          {idx < 2 && (
            <line
              x1={era.x + 280}
              y1="138"
              x2={era.x + 294}
              y2="138"
              stroke="var(--color-accent)"
              strokeWidth="2"
              markerEnd="url(#l04-tl-arr)"
            />
          )}
        </g>
      ))}
    </svg>
  );
}
