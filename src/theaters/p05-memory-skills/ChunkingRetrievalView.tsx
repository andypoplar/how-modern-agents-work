import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ChunkingRetrievalSvg, type ChunkingStepId } from './ChunkingRetrievalSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DetailBullet {
  label: string;
  text: string;
}

interface ExampleStep {
  label: string;
  payload: string;
  tone?: 'neutral' | 'warn' | 'good';
}

interface StructuredExample {
  tag?: string;
  title: string;
  steps: ExampleStep[];
}

interface StepItemDetail {
  id: string;
  badge: string;
  title: string;
  shortDesc: string;
  lead: string;
  bullets: DetailBullet[];
  example?: string;
  exampleCard?: StructuredExample;
  references?: string[];
}

interface QuickMatrixRow {
  badge: string;
  scene: string;
  pick: string;
  highlight?: boolean;
}

interface StepSpec {
  id: ChunkingStepId;
  code: string;
  tabLabel: string;
  headline: string;
  lead: string;
  items: StepItemDetail[];
  quickMatrixTitle?: string;
  quickMatrix?: QuickMatrixRow[];
}

const STEPS: StepSpec[] = [
  {
    id: 'pipeline',
    code: '01',
    tabLabel: '全链路全景',
    headline: '先看全局：一份文档从入库到回答问题，完整要过 4 道关',
    lead: '切片不是孤立存在的——它紧接在「提取」之后，是「建索引」的第一道工序。先看清整条体系，再深入切片痛点、现代解法与开源工具。',
    items: [
      {
        id: 'stage-parse',
        badge: '阶段 1 · 提取（Parsing）— 决定下限',
        title: '把脏 PDF、双栏论文、合并单元格表格洗成干净结构化文本',
        shortDesc: '离线第一步：先还原阅读顺序与表格框线（MinerU / Docling），防止垃圾进垃圾出。',
        lead: '企业知识库里最常见的是排版复杂的 PDF、扫描件、Word 和 PPT。如果提取阶段就把双栏拼成乱码、把表格读串行，后面建再高级的索引也救不回来。',
        bullets: [
          { label: '做什么', text: '识别版面阅读顺序、还原标题层级、把复杂表格和公式转成干净 Markdown / JSON，同时记下页码与坐标框' },
          { label: '核心作用', text: '提取决定整个系统的下限——先把原料洗干净，下游切片才能看见真实文档结构' },
          { label: '工具边界', text: 'MinerU / Docling 专注做这一步；RAGFlow 的 DeepDoc 则把这一步和下一步的模板切片揉在一起' },
        ],
        references: ['MinerU', 'Docling', 'RAGFlow DeepDoc'],
      },
      {
        id: 'stage-index',
        badge: '阶段 2 · 建索引（Indexing）— 最关键，切片在这里',
        title: '切片 + 补背景 + 写双路索引：80% 的检索上限在这里锁死',
        shortDesc: '离线最核心一关：切出带父子/窗口关系的块、补出处背景头、同时写向量库与 BM25。',
        lead: '不要指望查询时靠调 Prompt 拯救烂索引。检索能不能搜准、回答能不能带齐上下文，几乎都在建索引这一刻定型。',
        bullets: [
          { label: '① 切片（Chunking）', text: '决定块怎么分、有多大、留不留父子/窗口关系——这是传统 RAG 最容易把文档切坏的高发区（见第 02~03 步）' },
          { label: '② 上下文增强', text: '给每块自动补一句出处背景头（公司名/年份/章节路径），避免脱离原文后主语消失' },
          { label: '③ 双路入库 + 存父块', text: '精炼小块算 Embedding 进向量库（抓语义）+ 同步建 BM25 倒排（抓精确编号）+ 完整父块存入 Docstore 备用' },
        ],
        references: ['LlamaIndex NodeParser', 'Contextual Retrieval', 'BM25 + Vector'],
      },
      {
        id: 'stage-retrieve',
        badge: '阶段 3 · 检索与精排（Retrieval & Rerank）— 最后一公里',
        title: '问前拆解 + 双路混召 + 自动合父块/扩窗 + Cross-Encoder 精排',
        shortDesc: '用户发问后实时执行：从百万块里毫秒初筛 Top-50，再精排踢掉噪声只留 Top-5。',
        lead: '索引建得扎实，查询阶段就能用组合拳把精准证据一次捞齐，既不漏精确报错码，也不丢完整上下文。',
        bullets: [
          { label: '问前与混召', text: '复杂问题先拆子问题或路由；同时跑 BM25（精确词）与向量（语义），用 RRF 融合去重取 Top-50' },
          { label: '扩窗与合父块', text: '命中精炼子块后，按建索引时留下的指针换回完整父块或前后 3 句窗口，彻底打破大小块两难' },
          { label: '精排定稿', text: 'Cross-Encoder（如 BGE-Reranker）把「问题 + 候选块」逐对细读打分，筛掉擦边噪声只留最准 Top-5' },
        ],
        references: ['QueryFusion (RRF)', 'AutoMerging', 'BGE-Reranker'],
      },
      {
        id: 'stage-generate',
        badge: '阶段 4 · 组装与生成（Generation）',
        title: '把 Top-5 证据拼进 Prompt，让大模型据实作答并附出处溯源',
        shortDesc: '连带完整父块与页码元数据一起送给模型，超窗时自动归并合成。',
        lead: '前面 3 步把最精准、最完整的证据摆到模型面前后，生成阶段反而最轻量：让模型基于给定证据推理、总结，并把引用页码或原段落带回给用户。',
        bullets: [
          { label: '防幻觉与溯源', text: '在 Prompt 里约束模型只依据召回证据作答，并保留第 1 步记录的文档名、章节和页码坐标用于前端高亮跳转' },
          { label: '超窗兜底合成', text: '若单次召回的证据超出窗口上限，可用紧凑合并（compact）或分层归并（tree_summarize）安全产出答案' },
        ],
      },
      {
        id: 'stage-bypass',
        badge: '旁路分支 · 何时跳过离线切片？',
        title: '不是所有场景都该建向量库：长合同走目录树，代码库走实时搜索',
        shortDesc: '海量静态文档走这套 4 阶段 RAG；单本厚合同走 PageIndex；活代码/日志走零切片。',
        lead: '离线 RAG 最擅长「成百上千份静态文档的大海捞针」，但遇到两类典型场景时，直接跳出离线切片效果反而更好：',
        bullets: [
          { label: '少数超长强引用文档（路线 B）', text: '几百页财报、法律合同里条款互相指代，用 PageIndex 建成层级目录树由 Agent 自主翻阅更准' },
          { label: '高频变动的活数据源（路线 C）', text: '代码库和会话日志随时在改，离线切片必然过时——Claude Code 用 Glob+Grep+Read，DeepSeek 用 SQLite FTS5' },
        ],
        references: ['PageIndex', 'Claude Code Agentic Search', 'DeepSeek SQLite FTS5'],
      },
    ],
    quickMatrixTitle: '三句话记住整条链路的胜负手',
    quickMatrix: [
      {
        badge: '1. 提取决定下限',
        scene: '文档版面复杂、含双栏或合并单元格表格',
        pick: '先用 MinerU / Docling 洗干净，杜绝垃圾进垃圾出',
      },
      {
        badge: '2. 建索引（含切片）决定上限',
        scene: '80% 的召回成败在入库建索引那一刻已定',
        pick: '切出父子/窗口关系 + 补出处背景头 + 同步写向量与 BM25 双路索引',
        highlight: true,
      },
      {
        badge: '3. 检索与精排决定最后一公里',
        scene: '查询时要兼顾精确编号、语义同义与完整上下文',
        pick: 'BM25 + 向量 RRF 融合 → 自动合父块/扩窗 → Cross-Encoder 精排取 Top-5',
      },
    ],
  },
  {
    id: 'traditional',
    code: '02',
    tabLabel: '4 种基础切分',
    headline: '4 种基础切分：并非都被淘汰，第 2、3 种至今仍是现代框架的底层切刀',
    lead: '面向静态文档切块时，一共有 4 种基础切法。真正被淘汰的只有「裸用固定字数硬切」；按段落/句号切和按标题结构切，今天依然在 LlamaIndex 里充当核心底层切刀。',
    items: [
      {
        id: 'fixed',
        badge: '01 · 固定长度 + 重叠（生产已基本淘汰）',
        title: 'Fixed-size + Overlap：到字数直接切，靠重叠区兜底',
        shortDesc: '每 500 字切一块、前后重叠 80~100 字，会劈断句子与结构，现仅用于极简 Demo。',
        lead: '不看文档格式和语义，纯粹按字符数或 Token 数等距切片，只在相邻两块交界处保留 10%~20% 重叠内容。',
        bullets: [
          { label: '核心做法', text: '设好 chunkSize（如 500 Token）和 chunkOverlap（如 80 Token），滑动窗口一路切到底' },
          { label: '为何被淘汰', text: '连完整句子都会从中间劈断，一旦遇到表格、代码或小标题质量立刻雪崩，只适合 10 分钟原型验证' },
        ],
        example: '例：1,000 字文章按 500/80 切 → Chunk 1 取 0~500 字，Chunk 2 取 420~920 字，中间 420~500 字在两块里各出现一次。',
      },
      {
        id: 'recursive',
        badge: '02 · 递归分隔符切分（现代仍在用 · 子块切刀）',
        title: 'Recursive Character：按「段落 → 换行 → 句号 → 空格」逐级找切点',
        shortDesc: '本身没过时！今天依然是 LlamaIndex 切细子块和句子窗口的底层引擎，只是不能单独裸跑。',
        lead: '维护一张由粗到细的分隔符优先级表，尽量在自然停顿处下刀。它对纯文本正文非常有效，只是单靠自己处理不了二维表格和跨段上下文。',
        bullets: [
          { label: '分隔优先级', text: '先按空行（\\n\\n）分段落；某段超上限再按换行（\\n）；还超就按句号/问号分句；最后兜底按空格或单字符硬切' },
          { label: '现代真实角色', text: '它没有被淘汰——LlamaIndex 默认的 SentenceSplitter 与三层切分的叶子层底层用的正是它，只要和「前置解析 + 父子/窗口关系」组合就非常好用' },
          { label: '单独裸跑边界', text: '看不懂双栏 PDF、合并单元格表格与大章节归属；把脏文档直接丢给它且只切一层，就会暴露痛点 01~03' },
        ],
        example: '例：LangChain 的 RecursiveCharacterTextSplitter 与 LlamaIndex 的 SentenceSplitter 均属于这一类。',
      },
      {
        id: 'structure',
        badge: '03 · 文档结构切分（现代仍在用 · 父块切刀）',
        title: 'Structure-aware：利用 Markdown 标题、HTML 标签或代码 AST 天然边界',
        shortDesc: '现代 RAG 切父块的黄金搭档！配合 MinerU/Docling 还原的 Markdown，可 100% 按章节切分。',
        lead: '既然文档本来就有标题层级或语法树，直接顺着结构边界切，同时把祖先标题路径写进元数据。',
        bullets: [
          { label: '核心做法', text: 'Markdown 按 # / ## / ### 切节，HTML 按 <section>/<article> 切，代码用 Tree-sitter 按函数和类 AST 切' },
          { label: '现代真实角色', text: '上游先用 MinerU/Docling 把 PDF 洗成带标题的 Markdown，再用 MarkdownNodeParser 切父块 + 递归切子块，就是工业界最稳组合' },
          { label: '单独裸跑边界', text: '若单节长达 8,000 字仍需配合子块细分；若源 PDF 未经版面解析还原出标题，结构切分器也无从下手' },
        ],
        example: '例：按 Markdown 切技术文档时，每一块都保留 [文档名 > 安装步骤 > macOS 配置] 元数据，大幅减轻歧义。',
      },
      {
        id: 'semantic',
        badge: '04 · 语义切分（特定无结构文档备选）',
        title: 'Semantic Chunking：逐句算向量，在话题相似度陡降处下刀',
        shortDesc: '适合没标题没分段的口语纪要/访谈；在结构化文档上性价比常不如「标题切 + 补背景」。',
        lead: '先把文档拆成单句，给每句（或滑动 3 句窗口）算一次向量，画一条相邻相似度曲线，在分数突然跌穿阈值的谷底切开。',
        bullets: [
          { label: '核心做法', text: '相邻句相似度高（如 0.88）说明还在讲同一话题，合并进同一块；相似度骤降（如 0.31）判定换话题，切开起新块' },
          { label: '适用与权衡', text: '对没有小标题的访谈记录、会议转写、长散文有用；但每句算向量索引慢、阈值难调，结构化文档优先用「结构切 + 上下文补全」' },
        ],
        example: '例：句 1~3 都在讲「数据库连接池」，句 4 突然转到「前端路由缓存」，句 3↔4 相似度从 0.86 跌到 0.31，自动在此切块。',
      },
    ],
    quickMatrixTitle: '先分清：基础切分里谁已淘汰、谁还在用？',
    quickMatrix: [
      {
        badge: '真正该淘汰',
        scene: '固定字数硬切（Fixed-size）直接上生产',
        pick: '会拦腰劈断句子与结构，现在只用于最简 Demo',
      },
      {
        badge: '现代仍在挑大梁（需组合用）',
        scene: '递归按段/句切（02）+ 文档结构切（03）',
        pick: 'LlamaIndex 父子块与句子窗口的底层切刀正是它们！问题不在切刀本身，而在「单层裸跑、不配组合」',
        highlight: true,
      },
    ],
  },
  {
    id: 'problems',
    code: '03',
    tabLabel: '裸跑 5 大痛点',
    headline: '不是「按段/按句切」本身错了，而是「单层裸跑」会撞上这 5 类问题',
    lead: '把痛点按成因拆清，就不会把基础切刀一棍子打死：1 类是缺前置解析，3 类是缺上下游组合，1 类是根本不该离线切。',
    items: [
      {
        id: 'table-cut',
        badge: '痛点 01 · 缺前置解析（非纯文本切刀的锅）',
        title: '表格与代码块被拦腰切碎，下半截丢失表头彻底失效',
        shortDesc: '纯文本切刀本来就看不懂双栏 PDF 与二维表格——缺的是前置版面解析与表格专治方案。',
        lead: '按段落/句号切对纯文字正文没问题，但把未清洗的双栏 PDF 和 30 行财务表直接塞给纯文本切分器，必然切废。',
        bullets: [
          { label: '真实病因', text: '缺「版面解析层」与「表格专门处理」：普通提取器先把双栏拼成乱码，再把表头留在块 A、数据切进块 B' },
          { label: '怎么组合解', text: '正文继续用基础切刀；PDF 先过 MinerU/Docling 还原，表格单独走 Table 模板（拆行自动补表头）或 IndexNode 摘要索引' },
        ],
        example: '例：财报 PDF 的合并单元格表格被普通解析器拉成一串空格分隔数字，再怎么换切分字数也答不对财务指标。',
      },
      {
        id: 'no-subject',
        badge: '痛点 02 · 组合缺失（切完没补背景头）',
        title: '切片脱离上下文后「主语和年份消失」，向量库召不回',
        shortDesc: '正文切完变成孤岛，只剩“该公司 Q3 增长 32%”——基础切刀没错，缺的是入库前补背景。',
        lead: '无论按段落还是按句子切，正文天然依赖前文主语和文档标题；如果切完直接裸算向量，这些代词立刻失去指代对象。',
        bullets: [
          { label: '真实病因', text: '缺「入库上下文补全」：用户搜「XX 科技 2025 营收」，切片里只有「该公司 Q3 增长 32%」，关键词和向量都难匹配' },
          { label: '怎么组合解', text: '基础切法照常切，只需在建索引前叠加一层 Contextual Retrieval（或挂载章节标题路径），把出处和主语拼回开头' },
        ],
        example: '例：Anthropic 实测发现，基础切法不变，仅叠加「补一句上下文背景头」这一步，检索失败率就能直接砍掉 35%。',
      },
      {
        id: 'size-dilemma',
        badge: '痛点 03 · 单层裸跑局限（检索与生成共用一块）',
        title: '「切太小缺背景」vs「切太大向量糊」的根本矛盾',
        shortDesc: '按段/句切本身没错，错在只切一层，逼着同一个块同时满足“越短越好搜”和“越长越好答”。',
        lead: '传统 Naive RAG 用同一份切片同时干两件事（建向量索引 + 塞进 Prompt 回答），但这两件事对长度的要求恰好相反。',
        bullets: [
          { label: '真实病因', text: '单层裸跑：切 200 字容易搜中但喂模型缺前提例外；切 2,000 字背景全但混入 5 个话题，向量被平均化搜不中' },
          { label: '怎么组合解', text: '底层依然用 SentenceSplitter / MarkdownNodeParser，只是在 LlamaIndex 里组合成「父子块 / 句子窗口」两层解耦' },
        ],
      },
      {
        id: 'keyword-cross',
        badge: '痛点 04 · 检索组合缺失（纯向量单打独斗）',
        title: '纯向量漏掉精确编号，且无法追踪跨页条款引用',
        shortDesc: '报错码、型号靠纯向量常匹配歪；合同里“详见第 3.2 条”切散后单靠 Top-K 补不全。',
        lead: '这同样不是基础切分器的错，而是「只建单一向量索引 + 单次 Top-K 盲捞」的检索短板。',
        bullets: [
          { label: '精确词盲区', text: '错误码 ERR_4092、型号 RTX-5090 靠纯向量常搜偏 → 组合叠加 BM25 倒排索引 + RRF 融合 + Rerank 即可解决' },
          { label: '跨页引用断裂', text: '合同写「违约金按第 3.2 条执行」，传统 Top-K 不会顺藤摸瓜追第 3.2 条 → 强跨页厚文档改走 PageIndex 目录树' },
        ],
      },
      {
        id: 'stale-index',
        badge: '痛点 05 · 场景用错（根本不该离线切）',
        title: '离线切片面向静态文件，代码和活文档一改就变脏数据',
        shortDesc: '不是怎么切的问题，而是高频变动的数据源天生不适合建静态离线向量库。',
        lead: '离线建索引适合几个月不变的规章手册，放到每分钟都在改的代码库或持续追加的会话日志里，维护成本和过时风险极高。',
        bullets: [
          { label: '真实病因', text: '函数参数刚重构完，离线向量库还没来得及重跑，召回旧签名导致 Agent 写出编译报错的代码' },
          { label: '正确范式', text: '直接跳过离线切片：Claude Code 用 Glob + Grep + Read 实时查最新源码，DeepSeek 用单文件 SQLite FTS5 查日志' },
        ],
      },
    ],
    quickMatrixTitle: '按病因归类：哪些是真硬伤，哪些是组合问题？',
    quickMatrix: [
      {
        badge: 'A. 缺前置解析（痛点 01）',
        scene: '把双栏 PDF 和合并单元格表格直接丢给纯文本切刀',
        pick: '不是切刀对正文无用，而是需要先过 MinerU/Docling 还原 + 表格单独走模板或 IndexNode',
      },
      {
        badge: 'B. 单层裸跑 / 缺组合（痛点 02 / 03 / 04）',
        scene: '只切一层、不补背景、只靠纯向量单打独斗',
        pick: '基础切刀照旧用，补齐「父子/窗口分层 + 上下文补头 + BM25 混召精排」即成工业级方案',
        highlight: true,
      },
      {
        badge: 'C. 用错了离线范式（痛点 05 & 超长跨页合同）',
        scene: '高频改动的代码库/日志，或几百页强引用合同',
        pick: '不要硬调切块参数，直接切换路线 B（PageIndex 目录树）或路线 C（零切片实时搜索）',
      },
    ],
  },
  {
    id: 'modern',
    code: '04',
    tabLabel: '现代架构选型',
    headline: '现代架构怎么解？针对 5 大痛点演化出 3 条演进路线',
    lead: '不再迷信单一“万能切块公式”：复杂静态知识库走精良 4 步 RAG，超长推理文档走目录树，高频变化的活数据源则干脆零切片。',
    items: [
      {
        id: 'parse-first',
        badge: '路线 A · 第 1 步（治痛点 01）',
        title: '版面解析先行：先还原排版与表格，再按文档类型用模板切',
        shortDesc: 'MinerU / Docling 还原复杂 PDF 为结构化 Markdown；RAGFlow DeepDoc 提供专属模板。',
        lead: '切块之前先把脏文档洗干净——决定企业知识库上限的往往不是向量库，而是 PDF/表格解析器。',
        bullets: [
          { label: '解析还原层', text: '用 MinerU（中文 PDF、公式、复杂表格极强）或 Docling（IBM 开源）把双栏排版、合并单元格表格准确还原成干净 Markdown' },
          { label: '模板化切片', text: '参考 RAGFlow DeepDoc 思路：论文、法律条文、财报表格、Q&A、手册各自采用专属切片规则，保证表格永不拦腰切碎且可高亮溯源' },
        ],
        exampleCard: {
          title: '双栏财报 PDF 第 12 页的真实转换过程',
          steps: [
            {
              label: '① 原始 PDF（普通提取器直接读坏）',
              tone: 'warn',
              payload:
                '营收持续增长 年份 营收 同比 2024 9.7亿 +18%\n核心业务突破 2025Q3 12.8亿 +32% 详见附注',
            },
            {
              label: '② 经 MinerU / Docling 版面还原后（干净 Markdown）',
              payload:
                '## 2.1 核心财务数据\n核心业务突破，营收持续增长。\n| 年份   | 营收    | 同比 |\n| 2024   | 9.7 亿  | +18% |\n| 2025Q3 | 12.8 亿 | +32% |',
            },
            {
              label: '③ 按表格模板切片输出（超行拆块自动补表头 + 坐标）',
              tone: 'good',
              payload:
                'Chunk #12  (page: 12, bbox: [310,120,580,260])\n| 年份   | 营收    | 同比 |  ← 自动补齐表头\n| 2025Q3 | 12.8 亿 | +32% |',
            },
          ],
        },
        references: ['MinerU', 'Docling', 'RAGFlow DeepDoc'],
      },
      {
        id: 'parent-child',
        badge: '路线 A · 第 2 步（治痛点 03）',
        title: '父子块 / 句子窗口（Small-to-Big）：小块检索、大块喂模型',
        shortDesc: '把「用于检索的块」和「喂给模型的块」解耦，彻底打破大小块两难。',
        lead: '既然检索要短、生成要全，那就存两层：用精炼小块算向量建索引，召回后再顺着指针把对应的完整父块拿出来喂给模型。',
        bullets: [
          { label: '父子块（Parent-Child）', text: '先按章节/大段落切成 1,000~1,500 字父块，再把每个父块拆成 200~300 字子块建向量；命中子块后返回父块并去重' },
          { label: '句子窗口（Sentence Window）', text: '单句建索引保最高精度，命中后自动把前后各 2~3 句拼成完整窗口送入模型（LlamaIndex 经典原语）' },
        ],
        exampleCard: {
          title: '《会员退款条款》从切两层到召回喂模型的真实数据',
          steps: [
            {
              label: '① 离线切两层：存完整父块 + 拆短子块建向量',
              payload:
                '父块 P-08 (1200字): 「1. 7天内未用全额退；2. 超7天不退；\n  3. 例外：系统重复扣费凭订单号 48h 内全额退。」\n子块 C-08-2 (建向量, parent_id="P-08"):\n  「2. 个人会员开通超过 7 天不支持原路退。」',
            },
            {
              label: '② 用户问「超 7 天重复扣费能退吗？」→ 子块命中',
              tone: 'warn',
              payload:
                '向量检索 Top-1 命中：C-08-2 (score: 0.91)\n⚠ 若直接把 C-08-2 喂模型，会误答「超过 7 天不能退」',
            },
            {
              label: '③ 按 parent_id 换出父块，真正送进模型的内容',
              tone: 'good',
              payload:
                '送入 Prompt → 父块 P-08（含第 3 条重复扣费例外）\n模型回答：「一般超 7 天不退，但重复扣费 48h 内可全额退。」',
            },
          ],
        },
        references: ['LlamaIndex Parent-Child / Sentence Window'],
      },
      {
        id: 'contextual',
        badge: '路线 A · 第 3 步（治痛点 02）',
        title: '上下文补全（Contextual Retrieval）：建索引前给每块补一句背景头',
        shortDesc: 'Anthropic 经典方案：低价模型 + 前缀缓存给每块生成 50~100 字背景定位，消灭主语消失。',
        lead: '切片本身看不出主语和出处，就在建索引时把整篇文档和当前切片一起喂给轻量模型，生成一小段说明拼在切片开头再建索引。',
        bullets: [
          { label: '低成本批量补全', text: '利用前缀缓存，整篇文档只需缓存写入一次，为篇内几百个切片逐块生成 50~100 字背景头的总成本仅需几分钱' },
          { label: '双索引同步受益', text: '补完背景头后再同时建向量与 BM25 索引；Anthropic 实测仅这一步就能把检索失败率直接降 35%' },
        ],
        exampleCard: {
          title: '《星辰科技 2025 年三季报》第 14 块补全前后对比',
          steps: [
            {
              label: '① 原始切片（无公司名、无年份）',
              tone: 'warn',
              payload:
                'Chunk #14:\n"该公司 Q3 营收达 12.8 亿元，同比增长 32%，\n 毛利率较去年同期提升 4 个百分点。"',
            },
            {
              label: '② 轻量模型对照全文，在开头拼上背景头',
              payload:
                'Chunk #14 (补全后):\n"【背景】本段出自《星辰科技 2025 年三季报》第 2 章\n 财务摘要，说明星辰科技 2025 年 Q3 营收与毛利。\n ---\n 该公司 Q3 营收达 12.8 亿元，同比增长 32%..."',
            },
            {
              label: '③ 问「星辰科技 2025 营收」时的检索对比',
              tone: 'good',
              payload:
                '补全前：BM25 命中 0 词 | 向量排第 #28（掉出 Top-5）\n补全后：BM25 全词命中 | 向量排第 #1 ✓',
            },
          ],
        },
        references: ['Anthropic Contextual Retrieval'],
      },
      {
        id: 'hybrid-rerank',
        badge: '路线 A · 第 4 步（治痛点 04）',
        title: '双路混合召回 + 精排（BM25 + 向量 → Rerank）',
        shortDesc: '向量抓语义 + BM25 抓精确编号，RRF 融合粗排后再过 Cross-Encoder 精排取 Top-5。',
        lead: '放弃“纯向量一条路走到黑”，让关键词倒排索引和语义向量互补，最后用更强的精排模型做二次把关。',
        bullets: [
          { label: '双路互补 + RRF', text: 'BM25 保证报错码、型号、专有名词 100% 精准召回；向量模型保证同义表达不漏；用 RRF（倒数排名融合）合并 Top-50' },
          { label: 'Cross-Encoder 精排', text: '将「问题 + 候选切片」逐对送入 Reranker（如 BGE-Reranker / Cohere）精细打分，只把最准的 Top-5 塞进上下文（叠加前一步失败率降 67%）' },
        ],
        exampleCard: {
          title: '查询「升级 v2.4 报 ERR_4092 连接超时怎么修」真实流水',
          steps: [
            {
              label: '① 两路各自召回候选集',
              payload:
                '[BM25 精确路] #1 doc-A "ERR_4092 排查"\n              #2 doc-C "v2.4 发版日志（无关）"\n[向量语义路]  #1 doc-B "升级后连接池耗尽超时复盘"\n              #2 doc-A "ERR_4092 排查"',
            },
            {
              label: '② RRF 倒数排名融合（取 Top-50 粗排）',
              payload:
                'score = 1/(60+rank_bm25) + 1/(60+rank_vec)\n#1 doc-A (0.0325 两路均前二)  #2 doc-B  #3 doc-C',
            },
            {
              label: '③ Cross-Encoder 逐对精排打分（只留 Top-5）',
              tone: 'good',
              payload:
                '(问题, doc-A) → 0.96 ✓ 保留\n(问题, doc-B) → 0.89 ✓ 保留\n(问题, doc-C 仅提了一嘴 v2.4) → 0.14 ✗ 淘汰',
            },
          ],
        },
        references: ['BM25 + Vector (RRF)', 'BGE-Reranker / Cohere'],
      },
      {
        id: 'tree-index',
        badge: '路线 B · 无向量目录树（解长文档跨页推理）',
        title: '目录树 + Agentic 检索（PageIndex 范式）：像专家翻书查目录一样找原文',
        shortDesc: '不做盲目向量切块，把几百页财报/合同生成层级目录树，由 Agent 自主逐层展开。',
        lead: '面对强逻辑、多跨页引用的专业长文档（年报、招股书、法律合同），传统切片召回极易漏掉关键前提，新一代方案选择保留整本结构。',
        bullets: [
          { label: '核心做法', text: '离线把长 PDF 解析成带章节摘要和页码范围的 JSON 层级目录树；提问时模型先看目录选定最可能章节，再按需读正文，遇到「详见第 3.2 条」继续自主跳转' },
          { label: '取舍边界', text: '推理准确率远超传统切片，但每次查询要多跑几轮模型推理（延迟和 Token 略高），适合高价值长文档精查而非毫秒级海量 FAQ' },
        ],
        exampleCard: {
          title: '300 页并购合同查「违约金上限」的真实翻阅过程',
          steps: [
            {
              label: '① 先读整本 JSON 目录树（不碰其余 280 页）',
              payload:
                '{ "ch3": "第3章 交易对价 (p.42-50) 基准对价5亿",\n  "ch8": "第8章 违约责任 (p.142-158) 违约金上限" }\n→ Agent 决定先打开 ch8 (p.142-158)',
            },
            {
              label: '② 读到跨页引用，自主跳转第 3 章',
              payload:
                'p.146 原文：「8.2 违约金上限为第 3.2 条对价的 20%」\n→ Agent 翻回目录读 p.45 3.2 条：「交易对价 5 亿元」',
            },
            {
              label: '③ 两处完整条款合并得出答案',
              tone: 'good',
              payload: '计算：5 亿元 × 20% = 1 亿元（零漏条款、可溯源至页码）',
            },
          ],
        },
        references: ['PageIndex (VectifyAI)'],
      },
      {
        id: 'live-zero-chunk',
        badge: '路线 C · 活数据源零切片（治痛点 05）',
        title: '放弃离线向量切片：代码用 Agentic Search，历史日志用 SQLite FTS5',
        shortDesc: 'Claude Code 与 DeepSeek Harness 的共同选择——数据源高频变动时，实时查比切片更准。',
        lead: '对本地代码库和持续追加的会话日志，离线切块不仅维护重、还必然过时；直接把精准检索工具交给模型，把「离线切片」变成「运行时按需读取」。',
        bullets: [
          { label: 'Claude Code 做法', text: '不建向量库：靠 Glob 找文件 + Grep 搜精确符号 + Read(offset, limit) 按行号动态读取最新代码，绝不切碎函数、零过时' },
          { label: 'DeepSeek Harness 做法', text: '对永不删改的原始会话日志建单文件 SQLite FTS5 全文倒排索引，零外部库依赖即可一字不差回溯历史报错与命令输出' },
        ],
        exampleCard: {
          title: '排查刚改完 auth.ts 单测报 TokenExpired 的真实调用',
          steps: [
            {
              label: '① Claude Code（工具链直读硬盘最新源码）',
              tone: 'good',
              payload:
                'Grep("verifyToken") → 命中 src/auth.ts:84\nRead("src/auth.ts", offset=75, limit=30)\n→ 直读刚保存的完整 30 行函数，零过时、不切碎',
            },
            {
              label: '② DeepSeek Harness（查本地 SQLite FTS5）',
              tone: 'good',
              payload:
                "SELECT content FROM log_fts\n WHERE log_fts MATCH 'TokenExpired'\n→ 毫秒级精确捞回上轮 pnpm test 原始报错堆栈",
            },
          ],
        },
        references: ['Claude Code Agentic Search', 'DeepSeek SQLite FTS5'],
      },
    ],
    quickMatrixTitle: '场景选型速查（A vs B 分界与组合）',
    quickMatrix: [
      {
        badge: '路线 A · 海量文档大海捞针',
        scene: '几百~百万份手册/FAQ/工单 · 局部查事实或报错 · 要求秒级低成本',
        pick: 'MinerU/Docling + 父子块 + 上下文补全 + BM25/向量混合召回与 Rerank',
      },
      {
        badge: '路线 B · 少数厚书跨页精读',
        scene: '1~几份几百页年报/合同/规范 · 章节清晰 · 需追跨页引用、愿多等几秒换高准',
        pick: 'PageIndex 层级目录树 + Agent 自主翻章节与追踪「详见第 X 条」',
      },
      {
        badge: '路线 C · 活数据源实时检索',
        scene: '高频改动的代码库 / 本地工作区 / 持续追加的会话日志',
        pick: '零离线切片，直接用 Agentic Search（Grep+Read）或本地 SQLite FTS5',
      },
      {
        badge: '实战组合 · A + B 串联',
        scene: '企业库里有上万份合同/财报，同时又需要跨页精读算条款',
        pick: '先用路线 A 毫秒级大海捞针锁定 1~2 份目标 PDF，再切入路线 B 翻目录树精读追引用',
        highlight: true,
      },
    ],
  },
  {
    id: 'deep-chunking',
    code: '05',
    tabLabel: 'LlamaIndex 切分方案',
    headline: 'LlamaIndex 切分方案：用一份 10,000 字真实制度文档把 4 种方案讲透',
    lead: '直接看生产规模的真实切法：点击左侧顶部切换 4 套大图，逐一拆解有几个顶层块、靠什么切、切完存哪、查的时候怎么合并。',
    items: [
      {
        id: 'deep-hierarchical',
        badge: '方案 01 · 三层父子切分（HierarchicalNodeParser）',
        title: '10,000 字制度怎么切 3 层？会切出 5 个顶层大块，不是只有 1 个 root',
        shortDesc: '切法：先转 Markdown，按 [2048, 512, 128] 切出 5 大块 → 20 中块 → 80 叶子块；仅叶子算向量，查时按命中密度动态向上合并。',
        lead: '新手最容易误会“整篇文档就 1 个 root”——其实按默认上限 [2048, 512, 128] 切一份 10,000 字文档，会切出 5 个独立顶层大块（形成多棵树的“森林”），每棵树再各自往下拆中块与叶子。',
        bullets: [
          {
            label: '到底有几个大块？',
            text: '10,000 字 ÷ 2,048 字 ≈ 5 个第 1 层大块（L1_01~L1_05）；每个大块再拆 ~4 个第 2 层中块（共 ~20 个）；每个中块再拆 ~4 个第 3 层叶子（共 ~80 个）',
          },
          {
            label: '每层靠什么规则切？',
            text: '默认每层都跑 SentenceSplitter（先空行 \\n\\n → 换行 \\n → 句号），不懂语义；生产中先由 MinerU/Docling 转 Markdown，父层换成 MarkdownNodeParser 按 #/## 标题切才 100% 不串章',
          },
          {
            label: '落库分工与 3 级合并',
            text: '105 个节点全存便宜的 Docstore（不算向量），仅 80 个叶子算向量入库；查询命中某父块 ≥50% 子块自动合到中块（512 字），命中某章 ≥50% 中块继续冒泡合到整章（2048 字）！',
          },
        ],
        exampleCard: {
          tag: '生产实录',
          title: '10,000 字《企业差旅制度》从切块到 3 种查询效果',
          steps: [
            {
              label: '① 切出 5 棵树（共 105 个 Node，绝不是只有 1 个 root）',
              payload:
                '第1层 大块 (≤2048字, 共5个): L1_01交通 ~ L1_05审批\n第2层 中块 (≤512字, 共20个): 例 L1_03 拆出 3.1标准 / 3.2发票 / 3.3审批 / 3.4时限\n第3层 叶子 (≤128字, 共80个): 例 3.2发票 拆出 抬头/遗失/电子票/税率 4块',
            },
            {
              label: '② 分别落库：省钱且保精度',
              payload:
                'Docstore（按 ID 查原文，零向量费）: 存全部 5 + 20 + 80 = 105 块\nVectorStore（向量库）             : 仅存最细的 80 个叶子块',
            },
            {
              label: '③ 3 种提问如何触发不同层级（这就是切 3 层的意义！）',
              tone: 'good',
              payload:
                '• 窄问「北京住宿上限」→ 仅中 1 叶子(25%<50%) → 直接喂 128 字叶子\n• 跨句「遗失发票+电子票」→ 中 3/4 叶子(75%) → 合回 512 字中块 L2_10\n• 跨节「梳理全部住宿规定」→ 中 3/4 中块(75%) → 冒泡合回 2048 字整章 L1_03',
            },
          ],
        },
        references: ['HierarchicalNodeParser', 'MarkdownNodeParser', 'AutoMergingRetriever'],
      },
      {
        id: 'deep-window',
        badge: '方案 02 · 单句窗口切分（SentenceWindowNodeParser）',
        title: '10,000 字按句号切成 ~300 个单句 Node，命中后一键展开前后各 3 句',
        shortDesc: '切法：直接按句号/问号/感叹号逐句切开，每句建 1 个 Node 算向量，前后各 3 句藏进 window（屏蔽算向量不加费）。',
        lead: '如果觉得三层父子块还要调合并阈值太复杂，单句窗口是生产里最省心的替代方案：只有 1 层结构，每一句话都建独立 Node 算向量，命中后再把前后各 3 句一起喂给模型。',
        bullets: [
          {
            label: '切分依据',
            text: '直接按句末标点（。/ ！ / ？ / .）把整篇 10,000 字切成 ~300 个单句 Node；切分时顺手把当前句的「前 3 句 + 本句 + 后 3 句（共 7 句）」存进 metadata["window"]',
          },
          {
            label: 'Embedding 费用几乎不涨',
            text: 'Node 用 excluded_embed_metadata_keys=["window"] 屏蔽了窗口算向量。Embedding 按总字数计费不按条数——1 万字切 20 块和切 300 句总字数一模一样！',
          },
          {
            label: '和三层父子块怎么选',
            text: '常规手册/FAQ 追求简单好调参选单句窗口（window_size=3 即可上线）；长制度/多章文档需要动态跨节聚合大块时选三层父子块',
          },
        ],
        exampleCard: {
          tag: '生产实录',
          title: '《3.2 发票要求》9 句话切出的真实 Node 与展窗过程',
          steps: [
            {
              label: '① 每句建 1 个 Node（算向量只算 1 句，window 存 7 句）',
              payload:
                'Node #4 | 算向量: 句4(专票须开公司全称税号)   | window: 句1~句7\nNode #5 | 算向量: 句5(网约车行程单可作凭证) ★ | window: 句2~句8\nNode #6 | 算向量: 句6(行程单须附电子普通发票) | window: 句3~句9',
            },
            {
              label: '② 用户问「能拿滴滴电子行程单直接报销吗？」→ 命中并展窗',
              tone: 'good',
              payload:
                '单句命中：Node #5（主题极纯，排第 #1；但单看这 1 句会漏掉句 6 附加条件！）\nMetadataReplacement → 替换为 metadata.window（句 2 ~ 句 8 完整 7 句）\n模型准确答出：「行程单可作凭证，但必须附带对应电子普通发票且税号一致。」',
            },
          ],
        },
        references: ['SentenceWindowNodeParser', 'MetadataReplacementPostProcessor'],
      },
      {
        id: 'deep-indexnode',
        badge: '方案 03 · 表格摘要索引（IndexNode）',
        title: '混合文档分流：正文走文本切分，36 行大表整张存库、拿摘要算向量',
        shortDesc: '切法：整张 Markdown 表单独抽出来绝不切碎，只给整表写自然语言摘要做 IndexNode 算向量，命中后按指针捞整表。',
        lead: '一份真实制度文档里既有正文段落、又有 36 行全国城市住宿标准表。生产里不能一锅端塞进文本切分器，而要把表格单独分流走 IndexNode 轨道。',
        bullets: [
          {
            label: '为什么不能直接切表或算表向量？',
            text: '直接按字数切会切丢表头；直接整表算向量满屏是「|」「600」「900」，问「旺季去深圳普通员工住多少」语义匹配极差',
          },
          {
            label: 'IndexNode 双体设计',
            text: '用轻量模型给整张 36 行表写一段清晰自然语言摘要做成 IndexNode 进向量库（挂 index_id="raw_tbl_03"）；完整原表存 Docstore 不算向量',
          },
          {
            label: '查询自动捞整表',
            text: '用户提问高分命中自然语言摘要 → RecursiveRetriever 自动按 index_id 从 Docstore 换出完整 36 行 Markdown 原表喂给模型精准算账',
          },
        ],
        exampleCard: {
          tag: '生产实录',
          title: '36 行《全国重点城市住宿标准表》双体入库与查询',
          steps: [
            {
              label: '① 分流入库：摘要进向量库，完整 36 行原表进 Docstore',
              payload:
                '[VectorStore · IndexNode]\n  text: "全国 36 个一/二/三线城市普通员工与总监级每晚住宿\n         报销上限、旺季上浮比例与特殊城市备注"\n  index_id: "raw_tbl_03"\n\n[Docstore · 完整原表 (不算向量)]\n  | 城市 | 员工上限 | 总监上限 | 旺季上浮 |  ... 共 36 行完整保留',
            },
            {
              label: '② 问「7 月旺季去深圳普通员工住宿上限多少？」',
              tone: 'good',
              payload:
                '命中 IndexNode 摘要 → 按 index_id 取出完整 36 行表喂模型\n模型对照表头查出深圳行：600 × (1 + 20%) = 720 元/晚 ✓',
            },
          ],
        },
        references: ['LlamaIndex IndexNode', 'RecursiveRetriever'],
      },
      {
        id: 'deep-template',
        badge: '方案 04 · 按文档体裁模板切分（RAGFlow 模板 vs 自建规则）',
        title: '先厘清边界：「按模板」是提取后的切分规则，不是再做一次提取',
        shortDesc: '切法：法律按编>章>条正则切、超长表格按整行拆块自动补表头、客服问答锁死 Q+A、论文滤杂音且图表绑说明。',
        lead: '当企业知识库同时混有法律合同、200 行 Excel 报价表、500 组客服 Q&A 和双栏学术论文时，单一通用切分器无法通吃，必须按体裁套用专属切分模板。',
        bullets: [
          {
            label: '和「提取」的分界',
            text: '提取（Parsing）负责把 PDF/Word/图片还原成程序可读的文本与表格；模板切分则是在这之后，按体裁决定每一刀切在哪里',
          },
          {
            label: 'RAGFlow vs 自建路线',
            text: 'RAGFlow（DeepDoc）把这 4 类做成网页下拉模板开箱即用；自建路线则是在 MinerU/Docling 提取出 Markdown 后，在代码里按文档类型路由到对应切分器',
          },
        ],
        exampleCard: {
          tag: '4 类规则',
          title: '不同生产文档体裁的下刀边界速查',
          steps: [
            {
              label: '① Laws（法律/制度） & Q&A（客服问答库）',
              payload:
                'Laws：按「第X编 → 第X章 → 第X条」正则切，每块强绑章节路径头，\n      绝不把半条法规切到下一块。\nQ&A ：锁死「完整问题 Q + 完整回答 A」在同一块，并给 Q 单独加权。',
            },
            {
              label: '② Table（超长 200 行表） & Paper（双栏学术论文）',
              tone: 'good',
              payload:
                'Table：整表太大塞不下时，按整行拆块并在每块顶部自动复制补齐表头\n       （或将每行展开成「字段: 值」键值对）。\nPaper：剔除页眉页脚与参考文献噪声，按章节切且将图表与 Caption 绑死。',
            },
          ],
        },
        references: ['RAGFlow DeepDoc Templates', 'Custom Domain Splitters'],
      },
    ],
  },
  {
    id: 'ecosystem',
    code: '06',
    tabLabel: '开源生态定位',
    headline: '主流工具分属 6 个层级：不是互相替代，而是上下游配合',
    lead: '把常见开源库与产品放回一条链路里看清各自专治什么问题，才能一眼分清什么时候自己拼装、什么时候拎包上平台。',
    items: [
      {
        id: 'layer-parse',
        badge: '第 1 层 · 文档解析层（治痛点 01）',
        title: 'MinerU vs Docling：只管把脏文档洗成干净结构，不管后续检索',
        shortDesc: 'MinerU 专攻中文复杂 PDF/公式/扫描表；Docling 主打 Word/PPT/PDF 多办公格式统一离线解析。',
        lead: '传统 RAG 效果差，多半在 PDF 解析阶段就把双栏和表格读废了。这一层专门做“入库前洗数据”，产出干净 Markdown/JSON 交给下游。',
        bullets: [
          {
            label: 'MinerU（上海 AI Lab）',
            text: '专攻复杂 PDF → Markdown/JSON，对中文双栏论文、LaTeX 公式、复杂合并单元格表格与扫描件 OCR 的还原精度极高',
          },
          {
            label: 'Docling（IBM 开源）',
            text: '统一解析 PDF / DOCX / PPTX / XLSX / HTML 多办公格式为结构化文档，纯本地离线可跑、工程封装规范，与 LlamaIndex / LangChain 衔接顺手',
          },
          {
            label: '同层怎么二选一',
            text: '重中文复杂 PDF / 学术论文 / 扫描件优先 MinerU；重企业多办公格式统一入库与规范工程集成优先 Docling',
          },
        ],
        references: ['MinerU', 'Docling'],
      },
      {
        id: 'layer-orchestrate',
        badge: '第 2 层 · 编排框架层（治痛点 03）',
        title: 'LlamaIndex vs LangChain：开发者自己写代码拼装检索流水线',
        shortDesc: 'LlamaIndex 高级检索原语最深（父子块/句子窗口）；LangChain 偏通用应用胶水与轻量切分。',
        lead: '接在第 1 层解析产物后面，负责决定怎么切块、建什么索引结构、怎么把多路召回结果拼装进上下文。',
        bullets: [
          {
            label: 'LlamaIndex',
            text: '专注数据索引与高级检索优化：它不是黑盒成品，而是把「带关系指针的 Node + 4 阶段检索流水线」抽象成可组合的代码积木',
          },
          {
            label: 'LangChain',
            text: '定位偏通用 LLM 应用编排胶水层，RecursiveCharacterTextSplitter 是最常见的入门切分器，适合快速跑通 MVP 或轻量文本切分',
          },
          {
            label: '同层怎么选',
            text: '要深度优化复杂 RAG 检索质量首选 LlamaIndex；已有 LangChain 生态、只需常规切分和模型粘合时直接用 LangChain',
          },
        ],
        exampleCard: {
          tag: '核心拆解',
          title: 'LlamaIndex 如何做到「索引更准、召回更全」',
          steps: [
            {
              label: '① 核心数据结构：一个 Node 真实长什么样（区别于纯文本块）',
              payload:
                'Node {\n  id: "c_08_2",\n  // 只拿精炼正文算向量，主题纯、最好搜\n  text: "2. 个人会员超 7 天不支持原路退。",\n  metadata: {\n    doc: "售后服务条款",\n    window: "1. 7天全额退… 2. 超7天不退… 3. 重复扣费48h退"\n  },\n  // 算向量时屏蔽大窗口，防语义被稀释\n  excluded_embed_metadata_keys: ["window"],\n  // 原生关系指针：随时顺藤摸瓜捞完整父块或相邻块\n  relationships: {\n    PARENT: "p_08", PREVIOUS: "c_08_1", NEXT: "c_08_3"\n  }\n}',
            },
            {
              label: '② 三种建索引策略：把不同内容存到最适合检索的形态',
              payload:
                '[A. HierarchicalNodeParser（父子层级）]\n一篇文档同时切 3 层：2048字(祖父) → 512字(父) → 128字(叶子)\n→ 仅 128 字叶子块算向量入库；父/祖父块存便宜的 Docstore\n\n[B. SentenceWindowNodeParser（句子窗口）]\n按单句切 Node 算向量，切分时把前后各 3 句提前存进 metadata.window\n\n[C. IndexNode（专治复杂表格 / 图表）]\n40 行营收表不直接算向量 → 写文字摘要做 IndexNode 建向量，\n挂 index_id 指向完整原表（搜中摘要自动捞整表）',
            },
            {
              label: '③ 问前改写与路由：先把模糊/复杂问题变成好搜的查询',
              payload:
                '• SubQuestionQueryEngine：\n  问「对比星辰和银河 2025 营收」→ 自动拆成 2 个子查询分别检索再汇总\n• HyDE（假设答案检索）：\n  先让模型写一段接近正文措辞的草稿答案，拿草稿算向量去搜\n• RouterQueryEngine：\n  查具体条款走 VectorStoreIndex；要全篇总结自动路由走 SummaryIndex',
            },
            {
              label: '④ 多路召回融合（QueryFusionRetriever）',
              payload:
                '同一问题并行跑两路：\n• BM25Retriever 抓精确编号 / 报错码 / 专有名词\n• VectorIndexRetriever 抓同义表达与语义相近段落\n→ 框架内部自动按 RRF 倒数排名融合去重，产出粗排 Top-50',
            },
            {
              label: '⑤ 召回后加工链（NodePostprocessor）：合父块 + 扩窗 + 精排',
              tone: 'good',
              payload:
                '• AutoMergingRetriever（核心亮点）：\n  父块 p_08 下有 4 个子块，若本次召回命中 ≥2 个（≥50%），\n  自动丢弃零碎子块，直接从 Docstore 换出完整父块 p_08！\n• MetadataReplacementPostProcessor：\n  将命中的单句 Node 一键替换成 metadata.window（前后 3 句）\n• Rerank + ResponseSynthesizer：\n  Cross-Encoder 精排筛出 Top-5；若证据超窗，自动 tree_summarize 归并',
            },
          ],
        },
        references: ['LlamaIndex', 'LangChain'],
      },
      {
        id: 'layer-platform',
        badge: '第 3 层 · 一体化开箱平台',
        title: 'RAGFlow（DeepDoc）：把解析 + 模板切 + 混召精排 + 溯源打包成产品',
        shortDesc: '不想从零写代码拼第 1+2 层，直接给业务上线带原 PDF 页码高亮的企业知识库。',
        lead: '很多团队不需要自己从零维护解析器、向量库和重排服务，一体化开源引擎直接把全链路封装成可管理平台。',
        bullets: [
          {
            label: '核心护城河 DeepDoc',
            text: '将版面理解与切片融合，针对论文、法律条文、财报表格、书籍、简历、Q&A、手册提供专属切片模板，保证表格不拦腰切碎',
          },
          {
            label: '开箱溯源体验',
            text: '自带 BM25 + 向量混合检索、Rerank 接入与可视化管理后台，回答里的引用能直接高亮跳回原 PDF 具体页码与坐标框',
          },
          {
            label: '与第 1+2 层关系',
            text: '要“拎包入住”交付企业知识库平台选 RAGFlow；要完全掌控代码逻辑、深度嵌入自研 Agent 选 MinerU/Docling + LlamaIndex 自建',
          },
        ],
        references: ['RAGFlow', 'DeepDoc'],
      },
      {
        id: 'layer-enhance',
        badge: '第 4 层 · 语义增强与精排外挂（治痛点 02 & 04）',
        title: 'Contextual Retrieval & Reranker：不替代框架，挂在召回前后直接提准',
        shortDesc: '一个在索引前补出处背景消灭主语消失，一个在粗排后逐对精读筛出 Top-5。',
        lead: '无论底层用 LlamaIndex 自建还是用平台，这两类组件都是性价比极高的提准外挂。',
        bullets: [
          {
            label: 'Anthropic Contextual Retrieval',
            text: '一套索引前预处理方法论（非独立软件）：借助前缀缓存低成本让轻量模型给每块补 50~100 字背景头，同时增强向量与 BM25，专治主语消失',
          },
          {
            label: 'BGE-Reranker / Cohere Rerank',
            text: 'Cross-Encoder 精排模型：不负责从百万块里初筛（太慢），专接在「BM25 + 向量融合 Top-50」之后逐对细打分，把噪声踢掉只留 Top-5',
          },
        ],
        references: ['Contextual Retrieval', 'BGE-Reranker', 'Cohere Rerank'],
      },
      {
        id: 'layer-tree',
        badge: '第 5 层 · 无向量长文档目录树（路线 B）',
        title: 'PageIndex：跳出向量切片范式，专治几百页合同/年报的跨页推理',
        shortDesc: '把长文档解析成带摘要与页码的层级目录树，由 Agent 自主翻章节、追引用。',
        lead: '当问题需要串联相隔几十页的条款和定义时，再好的切片向量检索也很难一次凑齐全部前提，因此直接保留整本结构。',
        bullets: [
          {
            label: '解决的核心痛点',
            text: '专治「违约金按第 3.2 条执行、且适用附表 B 例外」这类多跳跨页引用，彻底绕开余弦相似度盲猜',
          },
          {
            label: '配合方式',
            text: '单份或几份长文档直接用 PageIndex；若企业库有上万份厚文档，可先用第 1~4 层 RAG 筛出目标 PDF，再交由 PageIndex 精读',
          },
        ],
        references: ['PageIndex (VectifyAI)'],
      },
      {
        id: 'layer-live',
        badge: '第 6 层 · 活数据源零切片（路线 C · 治痛点 05）',
        title: 'Agentic Search & SQLite FTS5：高频变动数据源直接放弃离线向量库',
        shortDesc: 'Claude Code 靠运行时工具链直读源码；DeepSeek Harness 靠本地单文件 FTS5 查日志。',
        lead: '离线建索引适合几个月不变的静态文档；一旦数据源每分钟都在改动，最稳的工程方案反而是“零切片、实时精准查”。',
        bullets: [
          {
            label: 'Claude Code · Agentic Search',
            text: '面向活跃代码库：不建向量库，靠 Glob + Grep + Read(offset, limit) 运行时按行号直读硬盘最新代码，零过时、绝不切碎函数作用域',
          },
          {
            label: 'DeepSeek Harness · SQLite FTS5',
            text: '面向只追加的会话日志：零外部向量库依赖，用嵌入式单文件 SQLite FTS5 建全文倒排索引，毫秒级一字不差回溯历史报错与命令输出',
          },
        ],
        references: ['Claude Code Agentic Search', 'DeepSeek SQLite FTS5'],
      },
    ],
    quickMatrixTitle: '常见搭配套餐速记（上下游怎么连）',
    quickMatrix: [
      {
        badge: '套餐 1 · 自建工业级企业 RAG',
        scene: '需要代码级掌控检索质量与定制 Agent 流程',
        pick: 'MinerU / Docling（解析）→ LlamaIndex（父子块）→ Contextual Retrieval（补头）→ BM25/向量 + BGE-Reranker',
      },
      {
        badge: '套餐 2 · 拎包上线企业知识库',
        scene: '想快速交付可视化后台与原 PDF 高亮溯源',
        pick: 'RAGFlow（内置 DeepDoc 解析模板 + 混合召回 + Rerank 全家桶）',
      },
      {
        badge: '套餐 3 · 超长财报 / 合同精读',
        scene: '几百页强引用文档，追求高准确与页码溯源',
        pick: 'PageIndex 目录树（海量库时前面接一层 RAG 先定位目标 PDF）',
      },
      {
        badge: '套餐 4 · 代码库与会话历史',
        scene: '高频改动的本地文件或只追加日志',
        pick: '零离线切片：Agentic Search（Glob + Grep + Read）或单文件 SQLite FTS5',
        highlight: true,
      },
    ],
  },
];

const DEEP_SCHEME_TABS: Array<{ id: string; code: string; label: string }> = [
  { id: 'deep-hierarchical', code: '01', label: '三层父子切分' },
  { id: 'deep-window', code: '02', label: '单句窗口切分' },
  { id: 'deep-indexnode', code: '03', label: '表格摘要索引' },
  { id: 'deep-template', code: '04', label: '体裁模板切分' },
];

export function ChunkingRetrievalView() {
  const [stepIndex, setStepIndex] = useState(0);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const currentStep = STEPS[stepIndex] ?? STEPS[0];
  const isDeepStep = currentStep.id === 'deep-chunking';
  const effectiveActiveId = isDeepStep
    ? activeItemId ?? currentStep.items[0]?.id ?? null
    : activeItemId;
  const activeItem = effectiveActiveId
    ? currentStep.items.find((it) => it.id === effectiveActiveId) ?? null
    : null;

  const handleChangeStep = (nextIdx: number) => {
    setStepIndex(nextIdx);
    const nextStep = STEPS[nextIdx];
    setActiveItemId(nextStep?.id === 'deep-chunking' ? nextStep.items[0]?.id ?? null : null);
  };

  const handleToggleItem = (id: string) => {
    if (isDeepStep) {
      setActiveItemId(id);
      return;
    }
    setActiveItemId((prev) => (prev === id ? null : id));
  };

  const stepToneColor =
    currentStep.id === 'problems' ? 'var(--color-danger)' : 'var(--color-accent)';
  const stepToneSoft =
    currentStep.id === 'problems' ? 'var(--color-danger-soft)' : 'var(--color-accent-soft)';

  return (
    <div className="w-full space-y-5">
      {/* Top 3-Step Pill Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {STEPS.map((step, idx) => {
            const selected = idx === stepIndex;
            const activeBg =
              step.id === 'problems' ? 'var(--color-danger)' : 'var(--color-accent)';
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleChangeStep(idx)}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? activeBg : 'var(--color-bg-surface)',
                  color: selected ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-80">{step.code}</span>
                <span>{step.tabLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={stepIndex <= 0}
            onClick={() => handleChangeStep(stepIndex - 1)}
            aria-label="上一步"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-primary)',
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span
            className="font-mono-num px-1.5 text-xs font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {stepIndex + 1} / {STEPS.length}
          </span>
          <button
            type="button"
            disabled={stepIndex >= STEPS.length - 1}
            onClick={() => handleChangeStep(stepIndex + 1)}
            aria-label="下一步"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-primary)',
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 gap-6 lg:h-[700px] lg:grid-cols-12">
        {/* LEFT: Bespoke Visual Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-6 lg:col-span-7 lg:h-full lg:min-h-0">
          {isDeepStep && (
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-center gap-1.5">
              {DEEP_SCHEME_TABS.map((tab) => {
                const selected = effectiveActiveId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveItemId(tab.id)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--color-accent)' : 'var(--color-bg-nested)',
                      color: selected ? '#FFFFFF' : 'var(--color-text-secondary)',
                    }}
                  >
                    <span className="font-mono-num opacity-80">{tab.code}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <ChunkingRetrievalSvg
              stepId={currentStep.id}
              activeItemId={effectiveActiveId}
              onSelectItem={handleToggleItem}
            />
          </div>
        </div>

        {/* RIGHT: Step Overview OR Selected Item Details */}
        <div className="flex min-w-0 flex-col px-6 py-4 lg:col-span-5 lg:h-full lg:min-h-0">
          {activeItem ? (
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-2.5 overflow-y-auto pb-1 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: stepToneSoft, color: stepToneColor }}
                  >
                    {activeItem.badge}
                  </span>
                  {!isDeepStep && (
                    <button
                      type="button"
                      onClick={() => setActiveItemId(null)}
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      返回本页总览
                    </button>
                  )}
                </div>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={activeItem.title} />
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={activeItem.lead} />
                  </p>
                </div>

                <ul className="space-y-1.5">
                  {activeItem.bullets.map((b) => (
                    <li
                      key={b.label}
                      className="rounded-xl px-3.5 py-2 text-[12.5px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <span
                        className="mr-2 inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: stepToneSoft, color: stepToneColor }}
                      >
                        {b.label}
                      </span>
                      <span style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={b.text} />
                      </span>
                    </li>
                  ))}
                </ul>

                {activeItem.exampleCard && (
                  <div
                    className="rounded-xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-nested)' }}
                  >
                    <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold">
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[10.5px]"
                        style={{ backgroundColor: stepToneSoft, color: stepToneColor }}
                      >
                        {activeItem.exampleCard.tag ?? '真实示例'}
                      </span>
                      <span style={{ color: 'var(--color-text-primary)' }}>
                        {activeItem.exampleCard.title}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {activeItem.exampleCard.steps.map((s) => {
                        const labelColor =
                          s.tone === 'warn'
                            ? 'var(--color-danger)'
                            : s.tone === 'good'
                              ? 'var(--color-success)'
                              : stepToneColor;
                        const boxBg =
                          s.tone === 'warn'
                            ? 'var(--color-danger-soft)'
                            : s.tone === 'good'
                              ? 'var(--color-success-soft)'
                              : 'var(--color-bg-surface)';
                        return (
                          <div key={s.label} className="space-y-1">
                            <div
                              className="text-[11px] font-semibold"
                              style={{ color: labelColor }}
                            >
                              {s.label}
                            </div>
                            <pre
                              className="font-mono-num overflow-x-auto whitespace-pre-wrap break-words rounded-lg px-2.5 py-2 text-[11px] leading-[1.55]"
                              style={{
                                backgroundColor: boxBg,
                                color: 'var(--color-text-primary)',
                              }}
                            >
                              {s.payload}
                            </pre>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeItem.example && !activeItem.exampleCard && (
                  <div
                    className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <GlossaryText text={activeItem.example} />
                  </div>
                )}

                {activeItem.references && activeItem.references.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      代表方案：
                    </span>
                    {activeItem.references.map((ref) => (
                      <span
                        key={ref}
                        className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Item Switcher */}
              <div className="mt-2.5 flex shrink-0 items-center justify-between pt-2">
                <div className="flex items-center gap-1.5">
                  {currentStep.items.map((it) => {
                    const active = it.id === activeItem.id;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => setActiveItemId(it.id)}
                        title={it.badge}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: active ? '20px' : '6px',
                          backgroundColor: active ? stepToneColor : 'var(--color-bg-subtle)',
                        }}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  {(() => {
                    const idx = currentStep.items.findIndex((it) => it.id === activeItem.id);
                    return (
                      <>
                        <button
                          type="button"
                          disabled={idx <= 0}
                          onClick={() => setActiveItemId(currentStep.items[idx - 1].id)}
                          aria-label="上一项"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                          style={{
                            backgroundColor: 'var(--color-bg-subtle)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx >= currentStep.items.length - 1}
                          onClick={() => setActiveItemId(currentStep.items[idx + 1].id)}
                          aria-label="下一项"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                          style={{
                            backgroundColor: 'var(--color-bg-subtle)',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
                <span
                  className="font-mono-num inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: stepToneSoft, color: stepToneColor }}
                >
                  第 {currentStep.code} 步 · {currentStep.tabLabel}
                </span>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {currentStep.headline}
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {currentStep.lead}
                  </p>
                </div>

                {/* Clickable Compact List of Items */}
                <div className="space-y-2">
                  {currentStep.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveItemId(item.id)}
                      className="w-full rounded-xl px-3.5 py-2.5 text-left transition-colors"
                      style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[12.5px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {item.badge}
                        </span>
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--color-text-muted)' }}
                        />
                      </div>
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {item.shortDesc}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Quick Selection Matrix on Step 03 */}
                {currentStep.quickMatrix && (
                  <div
                    className="rounded-xl p-3"
                    style={{ backgroundColor: 'var(--color-bg-nested)' }}
                  >
                    <div
                      className="mb-2 text-[11px] font-semibold"
                      style={{ color: 'var(--color-accent)' }}
                    >
                      {currentStep.quickMatrixTitle ?? '场景选型速查'}
                    </div>
                    <div className="space-y-2">
                      {currentStep.quickMatrix.map((row) => (
                        <div
                          key={row.badge}
                          className="rounded-lg px-2.5 py-2 text-xs leading-relaxed"
                          style={{
                            backgroundColor: row.highlight
                              ? 'var(--color-accent-soft)'
                              : 'var(--color-bg-subtle)',
                          }}
                        >
                          <div
                            className="font-semibold"
                            style={{
                              color: row.highlight
                                ? 'var(--color-accent)'
                                : 'var(--color-text-primary)',
                            }}
                          >
                            {row.badge}
                          </div>
                          <div
                            className="mt-0.5 text-[11.5px]"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            适用：{row.scene}
                          </div>
                          <div
                            className="mt-0.5 text-[11.5px] font-medium"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            选型：{row.pick}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 flex shrink-0 items-center justify-between pt-3">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧图示或上方条目看细节与实例
                </span>
                {stepIndex < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => handleChangeStep(stepIndex + 1)}
                    className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span>下一步：{STEPS[stepIndex + 1].tabLabel}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveItemId(currentStep.items[0].id)}
                    className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span>逐项拆解</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
