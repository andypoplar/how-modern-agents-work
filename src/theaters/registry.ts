import { PILLARS } from '@/data/pillars';
import { createBlueprintStage } from '@/components/theater/BlueprintPreviewStage';
import { l01TransformerModule } from '@/theaters/l01-transformer';
import { l02TrainingScalingModule } from '@/theaters/l02-training-scaling';
import { l03AlignmentOpenModule } from '@/theaters/l03-alignment-open';
import { l04ReasoningAgenticModule } from '@/theaters/l04-reasoning-agentic';
import { p00FoundationModule } from '@/theaters/p00-foundation';
import { p01ExecutionStateModule } from '@/theaters/p01-execution-state';
import { p02ContextCostModule } from '@/theaters/p02-context-cost';
import { p03ToolsOrchestrationModule } from '@/theaters/p03-tools-orchestration';
import { p04SafetyHitlModule } from '@/theaters/p04-safety-hitl';
import { p05MemorySkillsModule } from '@/theaters/p05-memory-skills';
import { p06MultiAgentPlanModule } from '@/theaters/p06-multi-agent-plan';
import { p07ObservabilityEvalModule } from '@/theaters/p07-observability-eval';
import type { PillarMeta, TheaterAct, TheaterModule } from '@/types/theater';

function buildDefaultActs(meta: PillarMeta): TheaterAct[] {
  if (meta.narrativeMode === 'walkthrough') {
    return [
      {
        id: `${meta.id}-step-1`,
        tone: 'flow',
        badge: 'Step 01 · 启动与输入',
        title: `真实任务进入：${meta.title}开始运转`,
        narration: `不绕弯子，直接用一条真实请求启动系统，观察「${meta.mechanismName}」的第一阶段状态变化。`,
      },
      {
        id: `${meta.id}-step-2`,
        tone: 'mechanism',
        badge: 'Step 02 · 核心机制执行',
        title: '关键机制落盘与状态跃迁',
        narration: '逐帧拆解核心数据结构、版本/事件记录或控制流如何精确推进。',
      },
      {
        id: `${meta.id}-step-3`,
        tone: 'experiment',
        badge: 'Step 03 · 破坏与故障注入',
        title: '如果改错一行代码或中途崩溃会发生什么？',
        narration: '通过交互开关注入真实生产故障或反模式写法，直观看清为什么源码必须这样守住边界。',
      },
    ];
  }

  if (meta.narrativeMode === 'comparison') {
    return [
      {
        id: `${meta.id}-step-1`,
        tone: 'compare',
        badge: '同题设定',
        title: `同一个真实任务：${meta.question}`,
        narration: '不预设谁更高级，直接给不同架构路线输入同一个工程任务，对比它们的起点与假设。',
      },
      {
        id: `${meta.id}-step-2`,
        tone: 'flow',
        badge: '同屏运行',
        title: `${meta.mechanismName}：实时过程对照`,
        narration: '同步观察不同架构在调用次数、延迟、Token 消耗或状态结构上的真实运行过程。',
      },
      {
        id: `${meta.id}-step-3`,
        tone: 'experiment',
        badge: '场景权衡',
        title: '拨动约束条件，验证架构选型边界',
        narration: '切换任务复杂度、环境约束或团队需求，直观验证各条路线的 Trade-off。',
      },
    ];
  }

  // escalation
  return [
    {
      id: `${meta.id}-step-1`,
      tone: 'flow',
      badge: '常规负载',
      title: `任务初期：${meta.title}平稳运行`,
      narration: '从真实会话与常规任务负载出发，观察资源水位与上下文在健康区间内的运行状态。',
    },
    {
      id: `${meta.id}-step-2`,
      tone: 'stress',
      badge: '逼近红线',
      title: '规模与复杂度上升：系统撞上资源瓶颈',
      narration: '随着对话轮次拉长、工具输出暴涨或并发升高，亲眼看到失控指标如何触发预警。',
    },
    {
      id: `${meta.id}-step-3`,
      tone: 'mechanism',
      badge: '防线激活',
      title: `${meta.mechanismName}逐级介入`,
      narration: '按真实阈值顺序观察系统如何通过压缩、溢写、索引或分治隔离把状态拉回可控区。',
    },
    {
      id: `${meta.id}-step-4`,
      tone: 'experiment',
      badge: '压力调节',
      title: '自由注入负载，验证阈值与代价',
      narration: '手动调节压力参数或关闭关键保护开关，即时观察指标变化。',
    },
  ];
}

function buildBlueprintModule(meta: PillarMeta): TheaterModule {
  return {
    meta,
    acts: buildDefaultActs(meta),
    interviewBrief: {
      elevatorPitch: `本模块聚焦「${meta.title}」，核心回答：${meta.question}（待接入专属交互演示后同步补全源码级口述提纲。）`,
      tradeoffs: [
        {
          question: `「${meta.title}」在真实生产中有哪些关键机制与权衡？`,
          answer: meta.highlights.join('；') + '。',
        },
      ],
    },
    Stage: createBlueprintStage(meta),
  };
}

/**
 * Registry of bespoke interactive modules keyed by pillar slug.
 * As each pillar is built inside `src/theaters/pXX-slug/`, register it here.
 */
const CUSTOM_THEATERS: Partial<Record<string, TheaterModule>> = {
  'llm-transformer': l01TransformerModule,
  'llm-training-scaling': l02TrainingScalingModule,
  'llm-alignment-open': l03AlignmentOpenModule,
  'llm-reasoning-agentic': l04ReasoningAgenticModule,
  foundation: p00FoundationModule,
  'execution-state': p01ExecutionStateModule,
  'context-cost': p02ContextCostModule,
  'tools-orchestration': p03ToolsOrchestrationModule,
  'safety-hitl': p04SafetyHitlModule,
  'memory-skills': p05MemorySkillsModule,
  'multi-agent-plan': p06MultiAgentPlanModule,
  'observability-eval': p07ObservabilityEvalModule,
};

export function getTheaterBySlug(slug: string): TheaterModule | undefined {
  const meta = PILLARS.find((p) => p.slug === slug);
  if (!meta) return undefined;
  return CUSTOM_THEATERS[slug] ?? buildBlueprintModule(meta);
}
