import { Link } from 'react-router-dom';
import {
  CodeExampleFold,
  MarkdownCodeBlock,
} from '@/components/book/MarkdownCodeBlock';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  RagChunkingSvg,
  RagIndexingSvg,
  RagOverviewSvg,
  RagParsingSvg,
  RagRetrievalSvg,
  RagSelectionSvg,
} from './P05bRagChunkingSvgs';

/* ==========================================================================
   11.1 End-to-End Pipeline Overview
   ========================================================================== */
const OVERVIEW_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '主线与契约',
    tone: 'accent',
    heading: '四个阶段环环相扣：前一步交付的产物，就是后一步的输入前提',
    summary:
      '搭建静态文档检索系统时，最常见的误区是把全部精力花在最后一步调提示词。实际上，==四步之间存在严格的上下游依赖==——前一步如果只用最简做法丢掉了结构或关联信息，后一步无论怎么补救都会受限：',
    points: [
      {
        label: '第 1 步 · 文档解析',
        text: '接手原始 PDF、Word 与表格，还原阅读顺序、标题层级、完整表格和页码坐标框，交付干净的结构化文本给第 2 步。',
      },
      {
        label: '第 2 步 · 文本分块',
        text: '接手结构化文本，利用上一步还原的标题与表格边界进行分块，通过父子或窗口指针解耦检索与生成粒度，并把表格单独分流，交付给第 3 步。',
      },
      {
        label: '第 3 步 · 索引构建与增强',
        text: '接手分块与原表，针对孤立分块补全出处前缀、针对表格生成自然语言摘要，落盘为向量库、BM25 与 Docstore 三个存储库，交付给第 4 步。',
      },
      {
        label: '第 4 步 · 检索、重排与生成',
        text: '接手用户提问，并行查询双路索引、按第 2 步留下的指针还原完整上下文、经精排过滤噪声，最后结合第 1 步记录的坐标输出可溯源的回答。',
      },
    ],
  },
];

/* ==========================================================================
   11.2 Step 1: Document Parsing
   ========================================================================== */
const PARSING_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 接手原始文档',
    tone: 'accent',
    heading: '普通纯文本提取会破坏双栏顺序与表格结构，下游所有环节都会受此拖累',
    points: [
      {
        label: '为什么不能直接用纯文本提取器',
        text: '企业文档常见双栏财报、扫描 PDF 与合并单元格表格。普通提取器按行扫描会把左右两栏拼在同一行，标题层级与表格列关系同时消失。上游结构一旦损坏，第 2 步就无法按章节分块，第 4 步也无法在原文里标出页码。',
        example: (
          <CodeExampleFold
            badge="输出对比"
            badgeTone="neutral"
            label="双栏财报 PDF 第 12 页：普通纯文本提取 vs MinerU / Docling 版面解析"
          >
            <MarkdownCodeBlock
              title="PDF 版面解析前后对比（page: 12）"
              language="text"
              showLineNumbers={false}
              code={`[普通纯文本提取：跨栏混排、标题与表头丢失]
营收持续增长 年份 营收 同比 2024 9.7亿 +18%
核心业务突破 2025Q3 12.8亿 +32% 详见附注

[MinerU / Docling 版面解析后：结构与坐标完整保留]
## 2.1 核心财务数据   <!-- page: 12, bbox: [310,120,580,260] -->
核心业务突破，营收持续增长。

| 年份   | 营收    | 同比 |
| 2024   | 9.7 亿  | +18% |
| 2025Q3 | 12.8 亿 | +32% |`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '解析工具的分工边界',
        text: 'MinerU 擅长中文复杂 PDF、双栏学术论文、数学公式与扫描表格还原；Docling（IBM 开源）擅长将 PDF / DOCX / PPTX / XLSX 等多类办公文档在本地离线统一转为结构化格式；RAGFlow 的 DeepDoc 则将版面理解与后续按体裁分块集成在同一平台中。',
      },
    ],
  },
  {
    tag: '启下 · 交付给第 2 步',
    tone: 'neutral',
    heading: '本步产出的三份结构锚点，会贯穿后续全部三个阶段',
    summary:
      '版面解析完成后，我们拿到干净的结构化 Markdown，其中包含三类关键信息：==标题层级（# / ##）交给第 2 步切分章节父块；完整 Markdown 表格交给第 2–3 步单独分流索引；页码与坐标框（bbox）随元数据保留到第 4 步做原页高亮溯源==。但此时整份文档动辄上万字，无法整体送入嵌入模型——接下来进入第 2 步文本分块。',
  },
];

/* ==========================================================================
   11.3 Step 2: Text Chunking
   ========================================================================== */
const CHUNKING_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 从基础切分出发',
    tone: 'accent',
    heading: '接过第 1 步还原的 Markdown，先明确四种基础分块方法各自的角色',
    points: [
      {
        label: '固定长度分块（Fixed-size + Overlap）',
        text: '按固定 Token 数（如 500 Token）与重叠区（如 80 Token）滑动切分。会在句子、代码块与表格中间机械截断，通常仅用于快速原型验证。',
      },
      {
        label: '递归字符分块（Recursive Character Splitting）',
        text: '按「空行 \\n\\n → 换行 \\n → 句末标点 → 空格」优先级寻找自然停顿点。LangChain 的 RecursiveCharacterTextSplitter 与 LlamaIndex 的 SentenceSplitter 均基于此实现，至今仍是细分子块的核心底层组件。',
      },
      {
        label: '结构感知分块（Structure-aware Chunking）',
        text: '直接利用第 1 步还原出的 Markdown 标题（# / ## / ###）、HTML 标签或代码 AST 天然边界切分，并将祖先标题路径写入元数据，是切分章节级父块的常用方案。',
      },
      {
        label: '语义分块（Semantic Chunking）',
        text: '逐句计算向量并在相邻相似度骤降处切分，适合缺少标题与分段的会议转写或口语访谈；在结构清晰的文档上索引成本偏高，性价比通常不如“结构分块 + 下一步上下文补全”。',
      },
    ],
  },
  {
    tag: '遇到矛盾 · Small-to-Big 解耦',
    tone: 'neutral',
    heading: '单层切分无法兼顾检索精度与语境完整，因此把“检索块”与“生成块”拆开',
    summary:
      '即便用上了标题和递归分块，只切一层仍会撞上粒度两难：切小了（200 字）向量语义集中，但会把“超 7 天不退”和紧邻的“重复扣费 48h 内全额退”拆散；切大了（1,500 字）条款完整，但多主题混杂导致向量被稀释排不进前排。现代方案通过 ==Small-to-Big（小块检索、大块生成）== 化解这对矛盾：',
    points: [
      {
        label: '方式 A · 父子分块与多级分层（HierarchicalNodeParser）',
        text: 'LlamaIndex 的 HierarchicalNodeParser 默认按 [2048, 512, 128] Token（含少量重叠）逐级细分。以一份约 10,000 Token（约万字）的《企业差旅制度》为例，会切出约 5 个顶层大块（非单一根节点）、20 个中块与 80 个叶子块（共 105 个节点），每个子节点记录 parent_id 指向父块。生产中建议顶层用 MarkdownNodeParser 按第 1 步还原的标题切分以防跨章，下层用递归分块细分。',
        example: (
          <CodeExampleFold
            badge="粒度示例"
            badgeTone="success"
            label="《会员退款条款》：为什么子块必须挂载 parent_id 指向完整父块"
          >
            <MarkdownCodeBlock
              title="父子分块结构与例外条款保护"
              language="text"
              showLineNumbers={false}
              code={`父块 P-08 (1,200 字，交第 3 步存 Docstore):
  "1. 7天内未用全额退；2. 超7天不退；
   3. 例外：系统重复扣费凭订单号 48h 内全额退。"

子块 C-08-2 (200 字，交第 3 步建向量，parent_id="P-08"):
  "2. 个人会员开通超过 7 天不支持原路退。"

→ 第 4 步查询「超 7 天重复扣费可以退吗？」高分命中 C-08-2；
  按 parent_id 换回父块 P-08 后，模型即可看见第 3 条例外并准确作答。`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '方式 B · 句子窗口分块（SentenceWindowNodeParser）',
        text: '将同一份万字制度文档按句末标点切分为约 300 个单句节点，并在 metadata["window"] 中预存前后各 3 句（共 7 句）。相比三层父子块无需配置合并阈值，更适合操作手册与 FAQ 文档。',
        example: (
          <CodeExampleFold
            badge="节点结构"
            badgeTone="neutral"
            label="LlamaIndex Node 结构：text、metadata.window、排除嵌入键与关系指针"
          >
            <MarkdownCodeBlock
              title="LlamaIndex Node 数据结构示例"
              language="ts"
              code={`const node = {
  id: 'c_08_2',
  // 仅使用单句正文交给第 3 步计算向量，保持主题聚焦
  text: '网约车电子行程单可作为报销凭证。',
  metadata: {
    doc: '企业差旅制度 · 3.2 发票要求',
    // 预存前后各 3 句，供第 4 步命中后替换送入大模型
    window: '…专票须开公司全称税号。网约车电子行程单可作为报销凭证。行程单须附带对应电子普通发票…',
  },
  // 第 3 步算向量时排除窗口字段，既防语义稀释又不增加 Token 费用
  excluded_embed_metadata_keys: ['window'],
  // 关系指针，供第 4 步父子回溯或相邻块扩展
  relationships: { PARENT: 'p_08', PREVIOUS: 'c_08_1', NEXT: 'c_08_3' },
};`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '非正文分流：表格与特殊体裁单独定界',
        text: '第 1 步还原出的复杂表格不能混入纯文本分块器：中等表格（如 36 行《全国城市住宿标准表》）整张摘出交给第 3 步建摘要索引；超长 200 行大表按整行拆分并在每块顶部重复表头。法律按「编→章→条」切分，客服 Q&A 绑定问答同块，论文剔除页眉与参考文献并绑定图表图注。',
      },
    ],
  },
  {
    tag: '启下 · 交付给第 3 步',
    tone: 'neutral',
    heading: '切分产出了三类节点，但直接建向量索引仍会暴露两个缺口',
    summary:
      '本步向第 3 步交付了三类产物：细粒度文本子块/单句、完整父块、以及独立保留的原表格。但如果现在直接把它们写入单一向量库，会立刻遇到两个新问题：==① 细粒度子块脱离全文后缺失主语与出处（如“该公司 Q3 营收…”）；② 满是分隔符与数字的原表算向量极易失真，且纯向量对错误码不敏感==。这正是第 3 步索引构建与增强要解决的问题。',
  },
];

/* ==========================================================================
   11.4 Step 3: Indexing & Contextual Enrichment
   ========================================================================== */
const INDEXING_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 入库前修补两个缺口',
    tone: 'accent',
    heading: '针对第 2 步产出的孤立子块与独立原表，在入库前分别做上下文补全与摘要索引',
    points: [
      {
        label: '针对孤立文本子块缺主语 → 上下文补全（Contextual Retrieval）',
        text: '写入索引前，利用第 07 章的前缀缓存（Prompt Cache）将整篇原文缓存一次，让轻量模型为每个子块生成 50–100 字的出处前缀（文档名、年份、章节主题）拼在开头。Anthropic 公开评测显示（Top-20 检索失败率）：仅上下文向量即可降低 35%，结合上下文 BM25 双路混合检索降低 49%，再叠加第 4 步重排累计降低 67%。',
        example: (
          <CodeExampleFold
            badge="补全对比"
            badgeTone="success"
            label="《星辰科技 2025 年三季报》第 14 块：补充上下文前缀前后检索排名变化"
          >
            <MarkdownCodeBlock
              title="Contextual Retrieval 补全前后对比"
              language="text"
              showLineNumbers={false}
              code={`[补全前：缺少公司名与年份]
Chunk #14: "该公司 Q3 营收达 12.8 亿元，同比增长 32%，毛利率提升 4 个百分点。"
→ 查询「星辰科技 2025 营收」：BM25 命中 0 词 | 向量排名 #28

[补全后：拼接定位前缀再同步写入向量与 BM25]
Chunk #14:
"【上下文】本段出自《星辰科技 2025 年三季报》第 2 章财务摘要，说明星辰科技 2025 Q3 营收与毛利。
---
该公司 Q3 营收达 12.8 亿元，同比增长 32%，毛利率提升 4 个百分点。"
→ 查询「星辰科技 2025 营收」：BM25 全词命中 | 向量排名 #1`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '针对独立原表难算向量 → 表格摘要索引（IndexNode）',
        text: '直接对包含大量竖线分隔符与数字的 Markdown 表格算向量，语义匹配效果很差。做法是保持 36 行原表完整存入 Docstore，只让轻量模型生成一段自然语言摘要（概括城市、职级与旺季规则）作为 IndexNode 写入向量库，并挂载 index_id 指向原表。',
      },
    ],
  },
  {
    tag: '落盘与启下 · 交付三类存储库给第 4 步',
    tone: 'neutral',
    heading: '双路索引负责找得准，Docstore 负责低成本存完整原文',
    points: [
      {
        label: 'VectorStore + BM25 双路同步写入',
        text: '将补全前缀后的细粒度子块、单句节点与表格摘要同步写入 Dense 向量库（覆盖语义同义表述）与 BM25 倒排索引（弥补纯向量对错误码、型号与专有名词的盲区）。纯单句窗口因排除了 metadata.window 且 Embedding 按总 Token 计费，嵌入 Token 总量基本不变（主要增加向量条数与内存索引占用）；但若叠加 Contextual Retrieval，前缀 Token 会随分块条数线性增长，因此做上下文补全时通常选 200–400 Token 的子块而非单句。',
      },
      {
        label: 'Docstore 承接完整父块与原表',
        text: '第 2 步切出的所有完整父块、层级中/大块以及完整 36 行原表全部存入普通键值存储 Docstore，零向量开销。至此入库链路全部完成，三类存储库正式就绪，等待第 4 步响应真实查询。',
      },
    ],
  },
];

/* ==========================================================================
   11.5 Step 4: Online Retrieval, Rerank & Generation
   ========================================================================== */
const RETRIEVAL_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '首尾闭环 · 依次回收前三步的设计',
    tone: 'accent',
    heading: '用户发问后，一次查询会按顺序消费前三个阶段埋下的索引、指针与坐标',
    points: [
      {
        label: '1. 双路混合召回 + RRF 融合（消费第 3 步双索引）',
        text: '并行查询 BM25（精准命中 ERR_4092 等报错码）与 Dense 向量库（召回“连接池耗尽超时”等同义复盘）。由于两路打分尺度不同，采用 RRF（Reciprocal Rank Fusion，公式 Σ 1/(60 + rank)）按排序位次合并去重，粗排筛出 Top-50 候选块。',
      },
      {
        label: '2. 上下文还原（消费第 2 步指针与第 3 步 Docstore）',
        text: '细粒度命中需要还原为完整语境：层级分块由 AutoMergingRetriever 按命中密度（同一父块命中 ≥50% 子块时向上合并）回填中块或整章；句子窗口由 MetadataReplacementPostProcessor 替换为前后各 3 句；表格摘要由 RecursiveRetriever 按 index_id 取出完整 36 行原表。',
      },
      {
        label: '3. Cross-Encoder 交叉编码器重排（从 Top-50 精筛 Top-5）',
        text: '粗排阶段仍会混入仅含版本号等局部关键词的低相关噪声。将「用户问题 + 候选文本」成对送入 Cross-Encoder（如 BGE-Reranker、Cohere Rerank）做深度交互打分，只留最相关的 Top-5 送入大模型。==叠加第 3 步的上下文补全与双路 BM25 后，Anthropic 实测检索失败率累计降低 67%==。工程上需结合重排模型的长度上限安排还原顺序：较短的 7 句窗口通常先还原窗口再重排以利用邻句前提；而 2,048 Token 大父块或完整大表则常先对子块/摘要重排筛出 Top-5，再按指针换出原文（或选用长上下文重排模型如 bge-reranker-v2-m3 / Cohere Rerank）。',
      },
      {
        label: '4. 基于证据生成与页码溯源（消费第 1 步记录的坐标）',
        text: '将 Top-5 证据拼入 Prompt 并约束模型仅依据召回证据作答，回答中附带第 1 步解析阶段记录的文档名、页码与 bbox 坐标供前端高亮回跳；若单次召回证据超出上下文窗口，则采用 compact（紧凑合并）或 tree_summarize（分层递归归并）安全产出结论。',
      },
    ],
  },
];

/* ==========================================================================
   11.6 Boundaries & Open-Source Tool Selection
   ========================================================================== */
const SELECTION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '从机制反推边界',
    tone: 'accent',
    heading: '走完四步流水线后就能看清它的两道天然边界：跨页多跳引用与高频变更数据',
    summary:
      '上述四步向量 RAG 非常擅长==海量静态文档的局部事实定位==，但在两类场景下，强行调分块参数不如直接切换检索路线：',
    points: [
      {
        label: '路线 B · 数百页强跨页引用合同/财报 → PageIndex 无向量目录树',
        text: '并购合同与年报中常见“违约金上限按第 3.2 条交易对价的 20% 计算”这类跨数十页的引用，单次 Top-K 召回难以顺着条款自主追查。PageIndex 离线把整本 PDF 转为带章节摘要与页码范围的 JSON 目录树，由 Agent 先读目录选章、遇到引用自主跳转精读。文档规模上万时，可先用路线 A 定位 1–2 份目标 PDF，再切入路线 B 精读。',
        example: (
          <CodeExampleFold
            badge="跨页示例"
            badgeTone="success"
            label="300 页并购合同查询「违约金上限」：通过 JSON 目录树自主跨章追踪第 3.2 条"
          >
            <MarkdownCodeBlock
              title="PageIndex 目录树多跳检索过程"
              language="text"
              showLineNumbers={false}
              code={`1. 读取整本 JSON 目录树（跳过无关的 280 页）：
   { "ch3": "第3章 交易对价 (p.42-50) 基准对价 5 亿元",
     "ch8": "第8章 违约责任 (p.142-158) 违约金上限条款" }
   → Agent 先读取 ch8 (p.142-158)

2. 在 p.146 读到跨页引用，自主跳转第 3 章：
   原文：「8.2 违约金上限为第 3.2 条交易对价的 20%」
   → Agent 查阅目录读取 p.45 3.2 条：「基准交易对价 5 亿元」

3. 合并两处原文条款计算得出结果：
   5 亿元 × 20% = 1 亿元（条款完整，可精确溯源至页码）`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '路线 C · 高频变更的代码库与会话日志 → 零离线向量索引（呼应第 10 章）',
        text: '第 1–3 步的离线解析、分块与建索引链路只适合低频变更的静态文件；放到每分钟都在改动的代码库上会立刻过期。呼应第 10 章，Claude Code 直接使用 Glob / Grep / Read 实时读取磁盘源码，DeepSeek Harness 对只追加会话日志使用本地单文件 SQLite FTS5 全文倒排索引。',
      },
    ],
  },
  {
    tag: '开源工具回落与组合',
    tone: 'neutral',
    heading: '把本章涉及的开源工具放回对应阶段，按业务目标直接组合',
    points: [
      {
        label: '场景 1 · 自建高可控企业级 RAG 系统',
        text: 'MinerU / Docling（第 1 步解析）→ LlamaIndex（第 2 步父子/窗口分块与表格分流）→ Contextual Retrieval + IndexNode（第 3 步增强入库）→ BM25 + 向量 RRF 混合检索 + BGE-Reranker（第 4 步精排生成）。',
      },
      {
        label: '场景 2 · 快速交付可视化企业知识库平台',
        text: '直接选用 RAGFlow（内置 DeepDoc 版面解析、体裁分块模板、混合重排与原 PDF 页码坐标高亮溯源），省去从零拼接各阶段的研发与运维成本。',
      },
      {
        label: '场景 3 · 数百页合同与财报跨页精读',
        text: '采用 PageIndex 构建层级 JSON 目录树并由 Agent 自主翻阅；当文档规模达到数千份以上时，前置一层路线 A 混合检索先定位目标文件。',
      },
      {
        label: '场景 4 · 编程工作区与会话历史回溯',
        text: '跳过整条离线向量链路，分别采用运行时工具检索（Glob / Grep / Read）与嵌入式全文倒排索引（SQLite FTS5）。',
      },
    ],
  },
];

export function P05bRagChunkingView() {
  return (
    <div className="w-full space-y-12">
      {/* Chapter Bridge Banner */}
      <div
        className="surface-outer px-5 py-4 text-[13.5px] leading-[1.8]"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <span
          className="mr-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-bold"
          style={{
            backgroundColor: 'var(--color-accent-soft)',
            color: 'var(--color-accent)',
          }}
        >
          承接 10.2 节
        </span>
        上一章{' '}
        <Link
          to="/pillar/memory-skills"
          className="font-semibold underline underline-offset-4 transition-opacity hover:opacity-80"
          style={{ color: 'var(--color-accent)' }}
        >
          第 10 章 · 记忆、知识检索与技能
        </Link>{' '}
        划清了四类资料的检索边界：活跃代码库由工具实时查询，历史会话用 SQLite FTS5 全文检索，而
        <strong style={{ color: 'var(--color-text-primary)' }}>
          海量静态文档（制度手册、财报 PDF、长合同）
        </strong>
        交由业务侧外接 RAG 服务。本章先用一张全景图定清四步流水线的输入输出契约，再顺着数据流逐环拆解——每一步都会接住上一步的产物、解决新暴露的问题，并把关键锚点交付给下一步。
      </div>

      <VolumeTwoSection
        id="sec-rag-overview"
        numberLabel="11.1"
        shortLabel="RAG 检索全链路总览"
        title="一份静态文档从原始文件到生成可溯源的回答，依次经过哪四个阶段？"
        lead="先看清整体主干：文档解析、文本分块、索引构建与检索生成按顺序首尾衔接，每一步都向下游交付明确的结构产物。下文顺着这条数据流逐步展开。"
        isFirst
        figure={<RagOverviewSvg />}
        insights={OVERVIEW_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-rag-parsing"
        numberLabel="11.2"
        shortLabel="第一步：文档解析（Document Parsing）"
        title="接手原始双栏 PDF 与表格时，为什么必须先做版面解析才能交给下游？"
        lead="解析阶段决定输入数据的结构下限：它一次性还原出标题层级、完整表格与页码坐标，分别作为后续分块、索引与溯源的基础锚点。"
        figure={<RagParsingSvg />}
        insights={PARSING_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-rag-chunking"
        numberLabel="11.3"
        shortLabel="第二步：文本分块（Text Chunking）"
        title="拿到第 1 步还原的 Markdown 后，如何切分才能兼顾检索精度、语境完整与复杂表格？"
        lead="从四种基础切分方法出发，直面单层切分的粒度矛盾，通过父子分块与句子窗口将“检索块”和“生成块”解耦，并将表格与特殊体裁单独分流。"
        figure={<RagChunkingSvg />}
        insights={CHUNKING_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-rag-indexing"
        numberLabel="11.4"
        shortLabel="第三步：索引构建与上下文补全（Indexing & Enrichment）"
        title="接过第 2 步切出的孤立子块、完整父块与独立表格，入库前如何修补检索失真并分离存储？"
        lead="通过 Contextual Retrieval 消除子块脱离原文后的主语缺失，通过 IndexNode 为原表建自然语言摘要，最终落入向量库、BM25 与低成本 Docstore 三个存储库。"
        figure={<RagIndexingSvg />}
        insights={INDEXING_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-rag-retrieval"
        numberLabel="11.5"
        shortLabel="第四步：混合检索、重排与生成溯源（Retrieval & Generation）"
        title="用户发问后，在线查询如何依次回收前三步留下的双路索引、关系指针与页码坐标？"
        lead="沿着一次在线查询的真实顺序完成全链路闭环：双路召回与 RRF 融合 → 还原完整父块/窗口/原表 → Cross-Encoder 精排 → 基于证据生成并高亮回跳原页。"
        figure={<RagRetrievalSvg />}
        insights={RETRIEVAL_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-rag-selection"
        numberLabel="11.6"
        shortLabel="架构边界与开源工具选型"
        title="看透四步向量流水线后，什么场景根本不该用它？主流开源工具又该如何按阶段组合？"
        lead="从机制反推边界：明确超长强引用合同（PageIndex）与高频变更数据（实时工具检索 / FTS5）两条替代路线，并将开源工具映射回各自阶段给出选型组合。"
        figure={<RagSelectionSvg />}
        insights={SELECTION_INSIGHTS}
      />
    </div>
  );
}
