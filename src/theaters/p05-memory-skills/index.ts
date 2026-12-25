import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P05Stage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'memory-skills')!;

export const p05MemorySkillsModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p05-unified',
      tone: 'mechanism',
      badge: '10 · 记忆、知识检索与技能',
      title: '顺着连续三周支付模块迭代，拆透跨会话记忆、知识检索与技能的六道生产关卡',
      narration: '承接第 7–9 章建立的上下文、工具与安全底座，从记忆、检索与技能的职责边界及三种常见记忆方案出发，依次贯通长期记忆写入与多级作用域、异步语义召回与后台 Fork 提取、四类资料检索与 FTS5 日志护栏、技能编写/预处理/按需加载，以及执行隔离、白名单安全与长会话/热更新稳定。',
    },
  ],
  Stage: P05Stage,
};
