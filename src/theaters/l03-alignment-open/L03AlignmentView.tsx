import { useState } from 'react';
import { BookSection } from '@/components/book/BookSection';
import type { SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  AlignAlgoAblationSvg,
  FlashAttentionSvg,
  OpenMultimodalSvg,
  RlhfPipelineSvg,
  type AlignAlgoId,
  type ContextLenId,
  type L03AspectId,
  type Milestone2224Id,
  type RlhfStageId,
} from './L03AlignmentSvgs';

interface AspectSpec {
  id: L03AspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  insights: { tag: string; heading: string; body: string }[];
  details: SourceDetailItem[];
  formula: string;
}

const ASPECTS: AspectSpec[] = [
  {
    id: 'rlhf-pipeline',
    code: '01',
    shortLabel: 'RLHF 三步对齐',
    title: '从续写模型到 ChatGPT：如何让预训练基座遵循人类指令？',
    lead: 'RLHF（人类反馈强化学习）不负责灌输新世界知识，而是用 SFT → 奖励模型 → PPO 三步把基座模型的行为对齐到人类意图。',
    insights: [
      {
        tag: 'Step 1 · SFT 监督微调',
        heading: '先用几万条高质量对话教会“助手格式”',
        body: '人工写出理想的一问一答样本微调基座，模型立刻不再盲目续写网页，而是按用户要求作答。',
      },
      {
        tag: 'Step 2 · 奖励模型 (RM)',
        heading: '让人类做“排序题”而非“作文题”',
        body: '对同一问题生成多个回答，人工排 A > B > C 的成本远低于手写满分答案；用排序数据训出自动打分的裁判模型。',
      },
      {
        tag: 'Step 3 · PPO + KL 约束',
        heading: '边拿高分奖励，边靠 KL 惩罚防作弊',
        body: '用裁判分数持续强化高分回答、抑制低分回答，同时用冻结的参考模型约束分布，避免模型用套话钻裁判空子（Reward Hacking）。',
      },
    ],
    details: [
      {
        heading: '为什么说 RLHF 没有彻底消灭幻觉？',
        detail: '奖励模型偏爱“流畅、自信、格式工整”的回答。若人类标注员自己都难辨真伪，RLHF 甚至可能把模型训得更善于自信地编造；事实校验仍需 RAG 与外部工具介入。',
      },
    ],
    formula: 'Base GPT-3  →  SFT (示范格式)  →  Reward Model (排序打分)  →  PPO − β·KL(π || π_ref)',
  },
  {
    id: 'ppo-dpo-grpo',
    code: '02',
    shortLabel: 'PPO vs DPO vs GRPO',
    title: '后训练轻量化演进：一步步砍掉显存怪兽',
    lead: '经典 PPO 需要在显存中同时驻留 4 个大模型；2023 年 DPO 与 2025 年 GRPO 分别从数学消去与组内相对估计两条路线大幅压降训练显存。',
    insights: [
      {
        tag: 'PPO 的工程痛点',
        heading: '4 模型同驻显存，调参极难稳定',
        body: 'Actor、Reference、Reward Model、Critic 四个巨型模型协同训练，工程门槛和算力消耗把绝大多数开源团队挡在门外。',
      },
      {
        tag: 'DPO 革命（2023）',
        heading: '数学推导消掉奖励模型，离线偏好对直接训',
        body: '直接提高偏好回答 y_w 的相对概率、压低 y_l 的概率，只需 2 个模型且无需在线采样，瞬间引爆开源对话模型繁荣。',
      },
      {
        tag: 'GRPO 破局（2025）',
        heading: '用组内均值替代 Critic，释放大规模推理 RL',
        body: 'DeepSeek 提出的 GRPO 对同一题采样 G 条回答、用组内相对分当基准砍掉 Critic，配合代码/数学规则裁判开启推理缩放时代。',
      },
    ],
    details: [
      {
        heading: 'DPO 的局限在哪里？',
        detail: 'DPO 是离线（Off-policy）优化，容易过拟合静态偏好数据集，在需要长链自主试错的数学与代码推理任务上，在线探索的 RL（PPO/GRPO）依然上限更高。',
      },
    ],
    formula: 'PPO (4 models)  →  DPO (2 models, offline)  →  GRPO (2 models + group relative + rule verifier)',
  },
  {
    id: 'flash-attention',
    code: '03',
    shortLabel: 'FlashAttention 破壁',
    title: '打破 O(N²) 显存墙：为什么长上下文突然从 4K 飙到 1M？',
    lead: '2022 年 Tri Dao 提出的 FlashAttention 指出：标准注意力的瓶颈不在算力，而在 GPU 慢速 HBM 与片上 SRAM 之间反复搬运 N×N 大矩阵。',
    insights: [
      {
        tag: '硬件真相',
        heading: 'GPU 算得极快，但等 HBM 读写慢了 10 倍',
        body: '标准实现先算出完整的 N×N 分数矩阵写回 HBM，再读出算 Softmax 写回 HBM，128K 长度下光中间矩阵就撑爆整张显卡。',
      },
      {
        tag: '分块融合（Tiling）',
        heading: '切小块塞进片上 SRAM，在线一次算完',
        body: '把 Q/K/V 切成小块搬进极速 SRAM，用 Online Softmax 增量维护最大值与归一化因子，永远不把 N×N 矩阵写回 HBM。',
      },
      {
        tag: '零精度损失',
        heading: '数学结果与标准 Attention 严格等价',
        body: '它不是稀疏近似，而是精确的 IO 感知算法：显存从 O(N²) 降为 O(N)，训练推理提速 2~4×，成为所有现代框架默认内核。',
      },
    ],
    details: [
      {
        heading: '反向传播时没有存 N×N 矩阵怎么办？',
        detail: 'FlashAttention 在反向传播时直接从 HBM 读取 Q/K/V 与每行保存的 Softmax 统计量，在片上 SRAM 中瞬间重算注意力块——多花极少计算，省下海量显存 IO（Recomputation）。',
      },
    ],
    formula: 'Memory: O(N²) HBM materialization  →  O(N) SRAM Tiling + Online Softmax (Exact)',
  },
  {
    id: 'open-multimodal',
    code: '04',
    shortLabel: '开源追平与原生多模态',
    title: '2022–2024 生态重塑：多模态统一、开源崛起与工具调用萌芽',
    lead: '两年间大模型走出纯文本聊天框：一方面图像与音频统一进同一 Token 流，另一方面开源权重迅速缩小与闭源旗舰的代差。',
    insights: [
      {
        tag: '从级联到原生多模态',
        heading: '文字、图像、语音共享一套 Attention 空间',
        body: '早期系统靠 ASR+LLM+TTS 拼接，丢失语气且延迟高；GPT-4o 与 Gemini 1.5 将所有模态编码进统一 Transformer 端到端交互。',
      },
      {
        tag: '开源权重追平闭源',
        heading: 'LLaMA 2/3、Mistral、Qwen 奠定开放生态',
        body: '从 LLaMA 2 商业可用、Mixtral 开源 MoE 到 LLaMA 3.1 405B 逼近旗舰，企业不再被单一闭源 API 锁死。',
      },
      {
        tag: '通往 Agent 的前夜',
        heading: 'Function Calling 与 Claude 3.5 编码爆发',
        body: '2023 年 Function Calling 让模型能调用外部 API，2024 年 Claude 3.5 Sonnet 把工程代码能力拉过实用门槛，Agent 时代一触即发。',
      },
    ],
    details: [
      {
        heading: '2024 年底的隐性转折',
        detail: '就在行业担忧互联网高质量公开文本即将耗尽（Pre-training Data Wall）时，两个新方向同时破土而出：架构极致降本（MoE/MLA）与测试时推理缩放（o1/R1）——详见 L4。',
      },
    ],
    formula: 'Text + Vision Patches + Audio Frames  →  Unified Transformer  →  Text / Audio / Tool Calls',
  },
];

export function L03AlignmentView() {
  const [rlhfStage, setRlhfStage] = useState<RlhfStageId>('rm');
  const [algo, setAlgo] = useState<AlignAlgoId>('dpo');
  const [flashOn, setFlashOn] = useState<boolean>(true);
  const [ctxLen, setCtxLen] = useState<ContextLenId>(128);
  const [milestone, setMilestone] = useState<Milestone2224Id>('claude35');

  const [s1, s2, s3, s4] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 3.1 RLHF 3-Step Pipeline */}
      <BookSection
        id="sec-rlhf-3steps"
        numberLabel="3.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        isFirst
        controls={
          <>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              逐阶段查看对齐过程：
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'base', label: '0.基座' },
                  { id: 'sft', label: '1.SFT' },
                  { id: 'rm', label: '2.奖励模型' },
                  { id: 'ppo', label: '3.PPO强化' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setRlhfStage(s.id)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: rlhfStage === s.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                    color: rlhfStage === s.id ? '#ffffff' : 'var(--color-text-secondary)',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </>
        }
        figure={<RlhfPipelineSvg stage={rlhfStage} />}
        insights={s1.insights}
        detailsTitle="展开核心机制与工程依据"
        details={s1.details}
        formula={s1.formula}
      />

      {/* 3.2 PPO / DPO / GRPO */}
      <BookSection
        id="sec-ppo-dpo-grpo"
        numberLabel="3.2"
        shortLabel={s2.shortLabel}
        title={s2.title}
        lead={s2.lead}
        controls={
          <>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              切换对齐算法（观察显存槽位消融）：
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ppo', label: 'PPO (4模型)' },
                  { id: 'dpo', label: 'DPO (2模型)' },
                  { id: 'grpo', label: 'GRPO (去Critic)' },
                ] as const
              ).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAlgo(a.id)}
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: algo === a.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                    color: algo === a.id ? '#ffffff' : 'var(--color-text-secondary)',
                  }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </>
        }
        figure={<AlignAlgoAblationSvg algo={algo} />}
        insights={s2.insights}
        detailsTitle="展开核心机制与工程依据"
        details={s2.details}
        formula={s2.formula}
      />

      {/* 3.3 FlashAttention & Long Context */}
      <BookSection
        id="sec-flash-attention"
        numberLabel="3.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        controls={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setFlashOn((v) => !v)}
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: flashOn ? 'var(--color-success)' : 'var(--color-danger)',
                color: flashOn ? 'var(--color-bg-canvas)' : '#ffffff',
              }}
            >
              FlashAttention：{flashOn ? '已开启（O(N)）' : '已关闭（O(N²)）'}
            </button>
            <div className="flex items-center gap-1">
              <span className="mr-1 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                窗口：
              </span>
              {([4, 32, 128] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setCtxLen(len)}
                  className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: ctxLen === len ? 'var(--color-signal)' : 'var(--color-bg-surface)',
                    color: ctxLen === len ? '#ffffff' : 'var(--color-text-secondary)',
                  }}
                >
                  {len}K
                </button>
              ))}
            </div>
          </div>
        }
        figure={<FlashAttentionSvg flashOn={flashOn} ctxLen={ctxLen} />}
        insights={s3.insights}
        detailsTitle="展开核心机制与工程依据"
        details={s3.details}
        formula={s3.formula}
      />

      {/* 3.4 Open Weights & Native Multimodal */}
      <BookSection
        id="sec-open-multimodal"
        numberLabel="3.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        controls={
          <div className="flex w-full flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'chatgpt', label: '22.11 ChatGPT' },
                { id: 'gpt4', label: '23.03 GPT-4' },
                { id: 'llama2', label: '23.07 LLaMA 2' },
                { id: 'multimodal', label: '24.05 4o/Gemini' },
                { id: 'claude35', label: '24.06 Claude 3.5' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMilestone(m.id)}
                className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: milestone === m.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                  color: milestone === m.id ? '#ffffff' : 'var(--color-text-secondary)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
        figure={<OpenMultimodalSvg milestone={milestone} />}
        insights={s4.insights}
        detailsTitle="展开核心机制与工程依据"
        details={s4.details}
        formula={s4.formula}
      />
    </div>
  );
}
