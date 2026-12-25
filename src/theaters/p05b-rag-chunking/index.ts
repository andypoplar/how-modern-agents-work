import { PILLARS } from '@/data/pillars';
import type { TheaterModule } from '@/types/theater';
import { P05bStage } from './Stage';

const meta = PILLARS.find((p) => p.slug === 'rag-chunking')!;

export const p05bRagChunkingModule: TheaterModule = {
  meta: {
    ...meta,
    supportedVariants: ['all'],
  },
  acts: [
    {
      id: 'p05b-unified',
      tone: 'mechanism',
      badge: '11 · 文档分块与 RAG 检索流水线',
      title: '从版面解析、基础与多级分块到混合检索重排与开源工具选型',
      narration:
        '承接第 10 章四类资料检索路线，系统拆解静态长文档的版面解析、基础分块策略、父子分块与句子窗口、上下文补全、混合检索重排与 PageIndex 目录树选型。',
    },
  ],
  Stage: P05bStage,
};
