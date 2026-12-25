import { PILLARS } from '@/data/pillars';
import { createBlueprintStage } from '@/components/theater/BlueprintPreviewStage';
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

type TheaterLoader = () => Promise<TheaterModule>;

/**
 * Lazy registry of bespoke interactive modules keyed by pillar slug.
 * Each module is split into its own chunk and loaded on demand.
 */
const CUSTOM_THEATER_LOADERS: Partial<Record<string, TheaterLoader>> = {
  'llm-transformer': () =>
    import('@/theaters/l01-transformer').then((m) => m.l01TransformerModule),
  'llm-training-scaling': () =>
    import('@/theaters/l02-training-scaling').then((m) => m.l02TrainingScalingModule),
  'llm-alignment-open': () =>
    import('@/theaters/l03-alignment-open').then((m) => m.l03AlignmentOpenModule),
  'llm-reasoning-agentic': () =>
    import('@/theaters/l04-reasoning-agentic').then((m) => m.l04ReasoningAgenticModule),
  foundation: () => import('@/theaters/p00-foundation').then((m) => m.p00FoundationModule),
  'execution-state': () =>
    import('@/theaters/p01-execution-state').then((m) => m.p01ExecutionStateModule),
  'context-cost': () => import('@/theaters/p02-context-cost').then((m) => m.p02ContextCostModule),
  'tools-orchestration': () =>
    import('@/theaters/p03-tools-orchestration').then((m) => m.p03ToolsOrchestrationModule),
  'safety-hitl': () => import('@/theaters/p04-safety-hitl').then((m) => m.p04SafetyHitlModule),
  'memory-skills': () =>
    import('@/theaters/p05-memory-skills').then((m) => m.p05MemorySkillsModule),
  'rag-chunking': () =>
    import('@/theaters/p05b-rag-chunking').then((m) => m.p05bRagChunkingModule),
  'multi-agent-plan': () =>
    import('@/theaters/p06-multi-agent-plan').then((m) => m.p06MultiAgentPlanModule),
  'observability-eval': () =>
    import('@/theaters/p07-observability-eval').then((m) => m.p07ObservabilityEvalModule),
  'task-lifecycle': () =>
    import('@/theaters/p08-task-lifecycle').then((m) => m.p08TaskLifecycleModule),
};

const loadedTheaters = new Map<string, TheaterModule>();
const pendingTheaters = new Map<string, Promise<TheaterModule | undefined>>();

export function hasPillarSlug(slug: string): boolean {
  return PILLARS.some((p) => p.slug === slug);
}

export function getCachedTheaterBySlug(slug: string): TheaterModule | undefined {
  return loadedTheaters.get(slug);
}

export function loadTheaterBySlug(slug: string): Promise<TheaterModule | undefined> {
  const cached = loadedTheaters.get(slug);
  if (cached) return Promise.resolve(cached);

  const pending = pendingTheaters.get(slug);
  if (pending) return pending;

  const meta = PILLARS.find((p) => p.slug === slug);
  if (!meta) return Promise.resolve(undefined);

  const loader = CUSTOM_THEATER_LOADERS[slug];
  if (!loader) {
    const fallback = buildBlueprintModule(meta);
    loadedTheaters.set(slug, fallback);
    return Promise.resolve(fallback);
  }

  const promise = loader()
    .then((mod) => {
      loadedTheaters.set(slug, mod);
      return mod;
    })
    .finally(() => {
      pendingTheaters.delete(slug);
    });

  pendingTheaters.set(slug, promise);
  return promise;
}

export function prefetchTheaterBySlug(slug: string): void {
  if (!loadedTheaters.has(slug) && !pendingTheaters.has(slug)) {
    void loadTheaterBySlug(slug).catch(() => {});
  }
}
