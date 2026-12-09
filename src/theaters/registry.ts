import { PILLARS } from '@/data/pillars';
import { createBlueprintStage } from '@/components/theater/BlueprintPreviewStage';
import type { PillarMeta, TheaterModule } from '@/types/theater';

/**
 * Generates a compliant four-beat blueprint module for pillars not yet wired
 * with their bespoke interactive stage. Replace entries in CUSTOM_THEATERS as
 * each pillar theater is built.
 */
function buildBlueprintModule(meta: PillarMeta): TheaterModule {
  return {
    meta,
    acts: [
      {
        id: `${meta.id}-baseline`,
        beat: 'baseline',
        title: `第 1 幕 · 朴素起点：${meta.title}的最简做法`,
        narration: `围绕核心命题「${meta.question}」，从最直觉的最小原型出发，先跑通 Happy Path。`,
      },
      {
        id: `${meta.id}-wall`,
        beat: 'wall',
        title: '第 2 幕 · 撞墙现场：生产压力下的系统崩溃',
        narration: '引入真实工程负载、异常中断或资源瓶颈，亲眼观察朴素方案如何在边界条件下翻车。',
      },
      {
        id: `${meta.id}-evolution`,
        beat: 'evolution',
        title: `第 3 幕 · 架构生长：${meta.mechanismName}登场`,
        narration: `逐层拆解核心设计如何化解撞墙问题，并支持在顶部切换三方工业级源码视角进行横向对照。`,
      },
      {
        id: `${meta.id}-sandbox`,
        beat: 'sandbox',
        title: '第 4 幕 · 自由拨弄：What-If 故障与开关实验室',
        narration: '亲手切换关键机制开关或注入异常，验证架构 Trade-off；按 I 键可随时呼出面试速答抽屉。',
      },
    ],
    interviewBrief: {
      elevatorPitch: `本剧场聚焦「${meta.title}」，核心回答：${meta.question}（待接入本柱专属交互剧场后同步补全源码级口述提纲。）`,
      tradeoffs: [
        {
          question: `为什么「${meta.title}」不能停留在朴素实现？`,
          answer: meta.highlights.join('；') + '。',
        },
      ],
    },
    Stage: createBlueprintStage(meta),
  };
}

/**
 * Registry of bespoke interactive theaters keyed by pillar slug.
 * As each pillar is built inside `src/theaters/pXX-slug/`, register it here.
 */
const CUSTOM_THEATERS: Partial<Record<string, TheaterModule>> = {};

export function getTheaterBySlug(slug: string): TheaterModule | undefined {
  const meta = PILLARS.find((p) => p.slug === slug);
  if (!meta) return undefined;
  return CUSTOM_THEATERS[slug] ?? buildBlueprintModule(meta);
}
