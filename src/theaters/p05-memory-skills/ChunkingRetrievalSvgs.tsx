import { LlamaIndexDeepSvg, type DeepChunkingSchemeId } from './LlamaIndexDeepSvgs';

export type ChunkingStepId =
  | 'pipeline'
  | 'traditional'
  | 'problems'
  | 'modern'
  | 'deep-chunking'
  | 'ecosystem';

export interface ChunkingRetrievalSvgProps {
  stepId: ChunkingStepId;
  activeItemId: string | null;
  onSelectItem?: (id: string) => void;
}

export function ChunkingRetrievalSvg({
  stepId,
  activeItemId,
  onSelectItem,
}: ChunkingRetrievalSvgProps) {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const success = 'var(--color-success)';
  const successSoft = 'var(--color-success-soft)';
  const claude = 'var(--color-brand-claude)';
  const claudeSoft = 'var(--color-brand-claude-soft)';
  const deepseek = 'var(--color-brand-deepseek)';
  const deepseekSoft = 'var(--color-brand-deepseek-soft)';

  const clickable = Boolean(onSelectItem);
  const cardStyle = { cursor: clickable ? 'pointer' : 'default' } as const;

  const isSelected = (id: string) => activeItemId === id;

  if (stepId === 'pipeline') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="RAG 知识检索全链路全景图：提取、建索引、检索与生成"
      >
        {/* Band 1: Offline Ingestion (Parsing + Indexing) */}
        <g>
          <rect
            x={16}
            y={14}
            width={608}
            height={354}
            rx={22}
            fill={accentSoft}
            fillOpacity={0.45}
          />
          <text x={32} y={36} fontSize="12" fontWeight={700} fill={accent}>
            离线准备阶段（把原始文档建成可精准检索的知识库）
          </text>
          <text x={608} y={36} textAnchor="end" fontSize="10" fontWeight={600} fill={accent}>
            决定下限与上限
          </text>

          {/* Stage 1: Parsing */}
          <g style={cardStyle} onClick={() => onSelectItem?.('stage-parse')}>
            <rect
              x={30}
              y={50}
              width={580}
              height={92}
              rx={14}
              fill={isSelected('stage-parse') ? accentSoft : 'var(--color-bg-nested)'}
              stroke={isSelected('stage-parse') ? accent : 'transparent'}
              strokeWidth={2}
            />
            <rect x={44} y={60} width={44} height={19} rx={7} fill={accentSoft} />
            <text x={66} y={73} textAnchor="middle" fontSize="10" fontWeight={700} fill={accent}>
              阶段 1
            </text>
            <text x={96} y={73.5} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
              提取（Parsing）· 决定系统下限
            </text>
            <rect x={486} y={60} width={110} height={19} rx={9.5} fill="var(--color-bg-surface)" />
            <text
              x={541}
              y={73}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={600}
              fill="var(--color-text-secondary)"
            >
              MinerU / Docling
            </text>

            <g style={{ pointerEvents: 'none' }}>
              <rect x={44} y={86} width={164} height={46} rx={10} fill="var(--color-bg-surface)" />
              <text x={126} y={105} textAnchor="middle" fontSize="10.8" fontWeight={700} fill="var(--color-text-primary)">
                原始脏文档
              </text>
              <text x={126} y={122} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
                双栏 PDF / Word / 扫描表
              </text>

              <text x={215} y={113} textAnchor="middle" fontSize="11" fill="var(--color-text-muted)">
                →
              </text>

              <rect x={222} y={86} width={186} height={46} rx={10} fill="var(--color-bg-surface)" />
              <text x={315} y={105} textAnchor="middle" fontSize="10.8" fontWeight={700} fill={accent}>
                版面识别与结构还原
              </text>
              <text x={315} y={122} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
                识别阅读顺序 · 还原表格框线
              </text>

              <text x={415} y={113} textAnchor="middle" fontSize="11" fill="var(--color-text-muted)">
                →
              </text>

              <rect x={422} y={86} width={174} height={46} rx={10} fill="var(--color-bg-surface)" />
              <text x={509} y={105} textAnchor="middle" fontSize="10.8" fontWeight={700} fill={success}>
                干净结构化文本
              </text>
              <text x={509} y={122} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
                带标题与表格的 Markdown
              </text>
            </g>
          </g>

          {/* Stage 2: Indexing (Highlighting Chunking!) */}
          <g style={cardStyle} onClick={() => onSelectItem?.('stage-index')}>
            <rect
              x={30}
              y={154}
              width={580}
              height={198}
              rx={14}
              fill={isSelected('stage-index') ? accentSoft : 'var(--color-bg-nested)'}
              stroke={isSelected('stage-index') ? accent : 'transparent'}
              strokeWidth={2}
            />
            <rect x={44} y={164} width={44} height={19} rx={7} fill={accent} />
            <text x={66} y={177} textAnchor="middle" fontSize="10" fontWeight={700} fill="#FFFFFF">
              阶段 2
            </text>
            <text x={96} y={177.5} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
              建索引（Indexing）· 最关键，决定检索上限
            </text>
            <rect x={486} y={164} width={110} height={19} rx={9.5} fill={accentSoft} />
            <text x={541} y={177} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
              切片就在这里！
            </text>

            <g style={{ pointerEvents: 'none' }}>
              {/* Sub 2.1: Chunking (Highlighted) */}
              <rect
                x={44}
                y={190}
                width={552}
                height={46}
                rx={10}
                fill={accentSoft}
                stroke={accent}
                strokeWidth={1.2}
                strokeDasharray="4 3"
              />
              <text x={56} y={208} fontSize="11" fontWeight={700} fill={accent}>
                ① 切片（Chunking）◀ 传统 RAG 痛点最高发的一步
              </text>
              <rect x={474} y={197} width={112} height={18} rx={9} fill="var(--color-bg-surface)" />
              <text x={530} y={209} textAnchor="middle" fontSize="9.2" fontWeight={700} fill={accent}>
                第 02~03 步重点拆解
              </text>
              <text x={56} y={226} fontSize="10" fill="var(--color-text-secondary)">
                把长文档切块并建立父子块 / 句子窗口关系（LlamaIndex NodeParser；RAGFlow 顺手按模板切）
              </text>

              {/* Sub 2.2: Contextual Enrichment */}
              <rect x={44} y={244} width={552} height={44} rx={10} fill="var(--color-bg-surface)" />
              <text x={56} y={262} fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
                ② 上下文增强（Contextual Enrichment）
              </text>
              <text x={56} y={279} fontSize="10" fill="var(--color-text-secondary)">
                入库前给每块补一句出处背景头（公司名 / 年份 / 章节），防止切片孤立后主语消失
              </text>

              {/* Sub 2.3: Dual Indexing + Storage */}
              <rect x={44} y={296} width={552} height={44} rx={10} fill="var(--color-bg-surface)" />
              <text x={56} y={314} fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
                ③ 写入双路索引 + 原文父块存储
              </text>
              <text x={56} y={331} fontSize="10" fill="var(--color-text-secondary)">
                子块算 Embedding 写向量库（抓语义）+ 同步写 BM25 倒排（抓精确词）+ 完整父块存 Docstore
              </text>
            </g>
          </g>
        </g>

        {/* Band 2: Online Query (Retrieval + Generation) */}
        <g>
          <rect
            x={16}
            y={382}
            width={608}
            height={194}
            rx={22}
            fill="var(--color-bg-nested)"
          />
          <text x={32} y={404} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            在线查询阶段（用户发问 → 召回精准证据 → 模型生成回答）
          </text>
          <text x={608} y={404} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-secondary)">
            决定最后一公里
          </text>

          {/* Stage 3: Retrieval & Rerank */}
          <g style={cardStyle} onClick={() => onSelectItem?.('stage-retrieve')}>
            <rect
              x={30}
              y={416}
              width={580}
              height={74}
              rx={14}
              fill={isSelected('stage-retrieve') ? accentSoft : 'var(--color-bg-surface)'}
              stroke={isSelected('stage-retrieve') ? accent : 'transparent'}
              strokeWidth={2}
            />
            <rect x={44} y={426} width={44} height={19} rx={7} fill={accentSoft} />
            <text x={66} y={439} textAnchor="middle" fontSize="10" fontWeight={700} fill={accent}>
              阶段 3
            </text>
            <text x={96} y={439.5} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
              检索与精排（Retrieval & Rerank）
            </text>
            <rect x={464} y={426} width={132} height={19} rx={9.5} fill="var(--color-bg-nested)" />
            <text
              x={530}
              y={439}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={600}
              fill="var(--color-text-secondary)"
            >
              LlamaIndex / Reranker
            </text>

            <g style={{ pointerEvents: 'none' }}>
              <rect x={44} y={452} width={170} height={28} rx={8} fill="var(--color-bg-nested)" />
              <text x={129} y={470} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
                ① 问前改写 / 拆子问题
              </text>

              <rect x={226} y={452} width={180} height={28} rx={8} fill="var(--color-bg-nested)" />
              <text x={316} y={470} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
                ② BM25+向量 RRF 融合
              </text>

              <rect x={418} y={452} width={178} height={28} rx={8} fill={successSoft} />
              <text x={507} y={470} textAnchor="middle" fontSize="10" fontWeight={700} fill={success}>
                ③ 合父块/扩窗 + 精排 Top-5
              </text>
            </g>
          </g>

          {/* Stage 4: Generation */}
          <g style={cardStyle} onClick={() => onSelectItem?.('stage-generate')}>
            <rect
              x={30}
              y={500}
              width={580}
              height={62}
              rx={14}
              fill={isSelected('stage-generate') ? accentSoft : 'var(--color-bg-surface)'}
              stroke={isSelected('stage-generate') ? accent : 'transparent'}
              strokeWidth={2}
            />
            <rect x={44} y={510} width={44} height={19} rx={7} fill={successSoft} />
            <text x={66} y={523} textAnchor="middle" fontSize="10" fontWeight={700} fill={success}>
              阶段 4
            </text>
            <text x={96} y={523.5} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
              组装上下文与生成（Generation）
            </text>
            <rect x={486} y={510} width={110} height={19} rx={9.5} fill={successSoft} />
            <text x={541} y={523} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
              据实作答 + 溯源
            </text>
            <text x={44} y={548} fontSize="10" fill="var(--color-text-secondary)">
              把精排 Top-5 证据（完整父块 + 页码出处）拼进 Prompt → 大模型基于事实回答并附原文引用
            </text>
          </g>
        </g>

        {/* Band 3: When to Bypass Offline Chunking */}
        <g style={cardStyle} onClick={() => onSelectItem?.('stage-bypass')}>
          <rect
            x={16}
            y={588}
            width={608}
            height={60}
            rx={16}
            fill={isSelected('stage-bypass') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('stage-bypass') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <text x={32} y={611} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            旁路分支 · 什么时候干脆跳过「离线切片与向量库」？
          </text>
          <rect x={496} y={598} width={112} height={19} rx={9.5} fill={accentSoft} />
          <text x={552} y={611} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
            路线 B & 路线 C
          </text>
          <text x={32} y={634} fontSize="10" fill="var(--color-text-secondary)">
            几百页强引用合同/年报 → PageIndex 目录树翻阅；高频变动代码库 / 日志 → Agentic Search / SQLite FTS5
          </text>
        </g>
      </svg>
    );
  }

  if (stepId === 'traditional') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="传统文档切片 4 种方式示意图"
      >
        {/* 1. Fixed-size + Overlap */}
        <g style={cardStyle} onClick={() => onSelectItem?.('fixed')}>
          <rect
            x={16}
            y={14}
            width={608}
            height={146}
            rx={20}
            fill={isSelected('fixed') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('fixed') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={28} width={30} height={22} rx={8} fill={accentSoft} />
          <text x={47} y={42.5} textAnchor="middle" fontSize="11" fontWeight={700} fill={accent}>
            01
          </text>
          <text x={72} y={43} fontSize="13.5" fontWeight={700} fill="var(--color-text-primary)">
            固定长度 + 重叠窗口（Fixed-size + Overlap）
          </text>
          <rect x={520} y={28} width={88} height={22} rx={11} fill="var(--color-bg-surface)" />
          <text
            x={564}
            y={42.5}
            textAnchor="middle"
            fontSize="10"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            最简单 · 硬切
          </text>

          {/* Visual: Overlapping chunks */}
          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={66} width={280} height={42} rx={10} fill="var(--color-bg-surface)" />
            <text
              x={140}
              y={91}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight={600}
              fill="var(--color-text-primary)"
            >
              Chunk 1（0 ~ 500 字）
            </text>

            <rect x={312} y={66} width={296} height={42} rx={10} fill="var(--color-bg-surface)" />
            <text
              x={486}
              y={91}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight={600}
              fill="var(--color-text-primary)"
            >
              Chunk 2（420 ~ 920 字）
            </text>

            {/* Overlap band straddling boundary */}
            <rect x={266} y={62} width={96} height={50} rx={10} fill={accentSoft} stroke={accent} strokeWidth={1.4} strokeDasharray="4 3" />
            <text x={314} y={84} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={accent}>
              重叠区
            </text>
            <text x={314} y={100} textAnchor="middle" fontSize="9.8" fontWeight={600} fill={accent}>
              80~100 字
            </text>

            <text x={32} y={140} fontSize="10.8" fill="var(--color-text-secondary)">
              到字数就直接切一刀，靠前后重叠一小段避免句子被切得完全断掉
            </text>
          </g>
        </g>

        {/* 2. Recursive Character */}
        <g style={cardStyle} onClick={() => onSelectItem?.('recursive')}>
          <rect
            x={16}
            y={174}
            width={608}
            height={146}
            rx={20}
            fill={isSelected('recursive') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('recursive') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={188} width={30} height={22} rx={8} fill={accentSoft} />
          <text x={47} y={202.5} textAnchor="middle" fontSize="11" fontWeight={700} fill={accent}>
            02
          </text>
          <text x={72} y={203} fontSize="13.5" fontWeight={700} fill="var(--color-text-primary)">
            递归分隔符切分（Recursive Character）
          </text>
          <rect x={490} y={188} width={118} height={22} rx={11} fill={successSoft} />
          <text
            x={549}
            y={202.5}
            textAnchor="middle"
            fontSize="9.8"
            fontWeight={700}
            fill={success}
          >
            现代仍在用 · 子块切刀
          </text>

          {/* Visual: Separator priority cascade */}
          <g style={{ pointerEvents: 'none' }}>
            {[
              { x: 32, w: 132, badge: '优先 1', title: '空行 \\n\\n', sub: '保完整段落' },
              { x: 176, w: 132, badge: '超长再切 2', title: '换行 \\n', sub: '按行拆分' },
              { x: 320, w: 132, badge: '超长再切 3', title: '句号 。/ .', sub: '保完整句子' },
              { x: 464, w: 144, badge: '最后兜底 4', title: '空格 / 字符', sub: '硬切到上限' },
            ].map((s) => (
              <g key={s.badge}>
                <rect x={s.x} y={224} width={s.w} height={54} rx={12} fill="var(--color-bg-surface)" />
                <text
                  x={s.x + s.w / 2}
                  y={241}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={700}
                  fill={accent}
                >
                  {s.badge}
                </text>
                <text
                  x={s.x + s.w / 2}
                  y={258}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight={700}
                  fill="var(--color-text-primary)"
                >
                  {s.title}
                </text>
                <text
                  x={s.x + s.w / 2}
                  y={271}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--color-text-muted)"
                >
                  {s.sub}
                </text>
              </g>
            ))}

            <text x={32} y={302} fontSize="10.8" fill="var(--color-text-secondary)">
              优先在自然段落处停刀，单段超过上限才逐级往细处切（LangChain / LlamaIndex 常见默认）
            </text>
          </g>
        </g>

        {/* 3. Document Structure-aware */}
        <g style={cardStyle} onClick={() => onSelectItem?.('structure')}>
          <rect
            x={16}
            y={334}
            width={608}
            height={146}
            rx={20}
            fill={isSelected('structure') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('structure') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={348} width={30} height={22} rx={8} fill={accentSoft} />
          <text x={47} y={362.5} textAnchor="middle" fontSize="11" fontWeight={700} fill={accent}>
            03
          </text>
          <text x={72} y={363} fontSize="13.5" fontWeight={700} fill="var(--color-text-primary)">
            文档结构切分（Markdown / HTML / AST）
          </text>
          <rect x={490} y={348} width={118} height={22} rx={11} fill={successSoft} />
          <text
            x={549}
            y={362.5}
            textAnchor="middle"
            fontSize="9.8"
            fontWeight={700}
            fill={success}
          >
            现代仍在用 · 父块切刀
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={384} width={182} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={46} y={405} fontSize="11.5" fontWeight={700} fill={accent}>
              # 章节标题
            </text>
            <text x={46} y={425} fontSize="10" fill="var(--color-text-secondary)">
              绑定本节导语与元数据
            </text>

            <rect x={226} y={384} width={184} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={240} y={405} fontSize="11.5" fontWeight={700} fill={accent}>
              ## 子标题 + 列表
            </text>
            <text x={240} y={425} fontSize="10" fill="var(--color-text-secondary)">
              整节作为一个独立语义块
            </text>

            <rect x={422} y={384} width={186} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={436} y={405} fontSize="11.5" fontWeight={700} fill={accent}>
              def / class AST 节点
            </text>
            <text x={436} y={425} fontSize="10" fill="var(--color-text-secondary)">
              代码按函数与类边界切分
            </text>

            <text x={32} y={462} fontSize="10.8" fill="var(--color-text-secondary)">
              利用文档自带的标题层级或代码语法树作为切点，保留天然结构边界
            </text>
          </g>
        </g>

        {/* 4. Semantic Chunking */}
        <g style={cardStyle} onClick={() => onSelectItem?.('semantic')}>
          <rect
            x={16}
            y={494}
            width={608}
            height={148}
            rx={20}
            fill={isSelected('semantic') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('semantic') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={508} width={30} height={22} rx={8} fill={accentSoft} />
          <text x={47} y={522.5} textAnchor="middle" fontSize="11" fontWeight={700} fill={accent}>
            04
          </text>
          <text x={72} y={523} fontSize="13.5" fontWeight={700} fill="var(--color-text-primary)">
            语义切分（Semantic Chunking）
          </text>
          <rect x={516} y={508} width={92} height={22} rx={11} fill="var(--color-bg-surface)" />
          <text
            x={562}
            y={522.5}
            textAnchor="middle"
            fontSize="10"
            fontWeight={600}
            fill="var(--color-text-secondary)"
          >
            按向量跳变切
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={544} width={120} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={92} y={566} textAnchor="middle" fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
              句 1 ↔ 句 2
            </text>
            <text x={92} y={584} textAnchor="middle" fontSize="10" fill={success}>
              相似度 0.89
            </text>

            <rect x={162} y={544} width={120} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={222} y={566} textAnchor="middle" fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
              句 2 ↔ 句 3
            </text>
            <text x={222} y={584} textAnchor="middle" fontSize="10" fill={success}>
              相似度 0.86
            </text>

            {/* Drop cut marker */}
            <rect x={294} y={544} width={144} height={54} rx={12} fill={accentSoft} stroke={accent} strokeWidth={1.4} strokeDasharray="4 3" />
            <text x={366} y={566} textAnchor="middle" fontSize="11" fontWeight={700} fill={accent}>
              相似度骤降 0.31
            </text>
            <text x={366} y={584} textAnchor="middle" fontSize="10" fontWeight={600} fill={accent}>
              判定换话题 · 在此切开
            </text>

            <rect x={450} y={544} width={158} height={54} rx={12} fill="var(--color-bg-surface)" />
            <text x={529} y={566} textAnchor="middle" fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
              句 4 ↔ 句 5（新块）
            </text>
            <text x={529} y={584} textAnchor="middle" fontSize="10" fill={success}>
              相似度 0.88
            </text>

            <text x={32} y={624} fontSize="10.8" fill="var(--color-text-secondary)">
              每句先算 Embedding，在相邻句子语义相似度陡降处切分——不靠排版但索引开销高
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (stepId === 'problems') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="传统切片五大痛点解剖图"
      >
        {/* Pain 1: Broken Table / Code */}
        <g style={cardStyle} onClick={() => onSelectItem?.('table-cut')}>
          <rect
            x={16}
            y={14}
            width={608}
            height={118}
            rx={18}
            fill={isSelected('table-cut') ? dangerSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('table-cut') ? danger : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={26} width={54} height={20} rx={10} fill={dangerSoft} />
          <text x={59} y={39.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
            痛点 01
          </text>
          <rect x={526} y={26} width={82} height={20} rx={10} fill="var(--color-bg-surface)" />
          <text x={567} y={39.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill="var(--color-text-secondary)">
            缺前置解析
          </text>
          <text x={96} y={40} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            表格与代码块被拦腰切碎，下半截丢失表头与语义
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={56} width={250} height={60} rx={12} fill="var(--color-bg-surface)" />
            <text x={46} y={76} fontSize="10.5" fontWeight={700} fill="var(--color-text-primary)">
              块 A：表头 + 第 1 行
            </text>
            <text x={46} y={96} fontSize="10" fill="var(--color-text-secondary)">
              | 年份 | 营收 | 同比 | → 2024 | 9.7 亿 | +18%
            </text>

            <line x1={300} y1={56} x2={300} y2={116} stroke={danger} strokeWidth={2} strokeDasharray="4 3" />
            <rect x={286} y={76} width={28} height={20} rx={10} fill={danger} />
            <text x={300} y={89.5} textAnchor="middle" fontSize="10" fontWeight={700} fill="#FFFFFF">
              切
            </text>

            <rect x={318} y={56} width={290} height={60} rx={12} fill="var(--color-bg-surface)" />
            <text x={332} y={76} fontSize="10.5" fontWeight={700} fill={danger}>
              块 B：丢失表头的残缺行
            </text>
            <text x={332} y={96} fontSize="10" fill="var(--color-text-secondary)">
              | 2025 | 12.8 亿 | +32% | （不知道哪列是营收！）
            </text>
          </g>
        </g>

        {/* Pain 2: Lost Subject / Context */}
        <g style={cardStyle} onClick={() => onSelectItem?.('no-subject')}>
          <rect
            x={16}
            y={144}
            width={608}
            height={116}
            rx={18}
            fill={isSelected('no-subject') ? dangerSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('no-subject') ? danger : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={156} width={54} height={20} rx={10} fill={dangerSoft} />
          <text x={59} y={169.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
            痛点 02
          </text>
          <rect x={526} y={156} width={82} height={20} rx={10} fill={accentSoft} />
          <text x={567} y={169.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
            缺组合补头
          </text>
          <text x={96} y={170} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            切片脱离上下文导致「主语消失」，向量库召不回
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={186} width={304} height={58} rx={12} fill="var(--color-bg-surface)" />
            <text x={46} y={207} fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">
              “该公司 Q3 营收同比增长 32%，毛利率提升 4 个点。”
            </text>
            <text x={46} y={228} fontSize="10" fill="var(--color-text-muted)">
              原文标题《XX 科技 2025 年三季报》留在了上一块里…
            </text>

            <rect x={348} y={186} width={260} height={58} rx={12} fill={dangerSoft} />
            <text x={362} y={207} fontSize="10.5" fontWeight={700} fill={danger}>
              用户问：「XX 科技 2025 营收多少？」
            </text>
            <text x={362} y={228} fontSize="10" fill="var(--color-text-secondary)">
              切片里缺「XX 科技」与「2025」，召回失败
            </text>
          </g>
        </g>

        {/* Pain 3: Small vs Large Dilemma */}
        <g style={cardStyle} onClick={() => onSelectItem?.('size-dilemma')}>
          <rect
            x={16}
            y={272}
            width={608}
            height={122}
            rx={18}
            fill={isSelected('size-dilemma') ? dangerSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('size-dilemma') ? danger : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={284} width={54} height={20} rx={10} fill={dangerSoft} />
          <text x={59} y={297.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
            痛点 03
          </text>
          <rect x={526} y={284} width={82} height={20} rx={10} fill={accentSoft} />
          <text x={567} y={297.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
            单层裸跑局限
          </text>
          <text x={96} y={298} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            「切太小缺背景」vs「切太大向量糊」的两难死结
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={314} width={282} height={64} rx={12} fill="var(--color-bg-surface)" />
            <text x={46} y={336} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
              切太小（如 150~200 字）
            </text>
            <text x={46} y={356} fontSize="10.2" fill="var(--color-text-secondary)">
              向量主题纯净、容易搜准 → 但喂给模型缺前后文答不全
            </text>

            <rect x={326} y={314} width={282} height={64} rx={12} fill="var(--color-bg-surface)" />
            <text x={340} y={336} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
              切太大（如 1,500~2,000 字）
            </text>
            <text x={340} y={356} fontSize="10.2" fill="var(--color-text-secondary)">
              背景完整 → 但一段混入 5 个话题，向量被平均化搜不中
            </text>
          </g>
        </g>

        {/* Pain 4: Exact Keyword & Cross-page Reference */}
        <g style={cardStyle} onClick={() => onSelectItem?.('keyword-cross')}>
          <rect
            x={16}
            y={406}
            width={608}
            height={116}
            rx={18}
            fill={isSelected('keyword-cross') ? dangerSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('keyword-cross') ? danger : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={418} width={54} height={20} rx={10} fill={dangerSoft} />
          <text x={59} y={431.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
            痛点 04
          </text>
          <rect x={526} y={418} width={82} height={20} rx={10} fill={accentSoft} />
          <text x={567} y={431.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
            缺检索组合
          </text>
          <text x={96} y={432} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            纯向量漏精确词 & 跨页引用逻辑被切散
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={448} width={282} height={58} rx={12} fill="var(--color-bg-surface)" />
            <text x={46} y={469} fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
              专有名词 / 报错码匹配失灵
            </text>
            <text x={46} y={489} fontSize="10" fill="var(--color-text-secondary)">
              搜 ERR_4092 等精确编号，纯向量常匹配歪
            </text>

            <rect x={326} y={448} width={282} height={58} rx={12} fill="var(--color-bg-surface)" />
            <text x={340} y={469} fontSize="11" fontWeight={700} fill="var(--color-text-primary)">
              合同 / 财报跨页引用断裂
            </text>
            <text x={340} y={489} fontSize="10" fill="var(--color-text-secondary)">
              条款写「按第 3.2 条执行」，但 3.2 条未一并召回
            </text>
          </g>
        </g>

        {/* Pain 5: Stale Static Index */}
        <g style={cardStyle} onClick={() => onSelectItem?.('stale-index')}>
          <rect
            x={16}
            y={534}
            width={608}
            height={108}
            rx={18}
            fill={isSelected('stale-index') ? dangerSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('stale-index') ? danger : 'transparent'}
            strokeWidth={2}
          />
          <rect x={32} y={546} width={54} height={20} rx={10} fill={dangerSoft} />
          <text x={59} y={559.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
            痛点 05
          </text>
          <rect x={526} y={546} width={82} height={20} rx={10} fill={dangerSoft} />
          <text x={567} y={559.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={danger}>
            用错离线范式
          </text>
          <text x={96} y={560} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            离线切片静态僵化：代码与活文档一改就变脏数据
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={32} y={576} width={174} height={48} rx={12} fill="var(--color-bg-surface)" />
            <text x={119} y={604} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">
              源码 / 接口刚重构
            </text>

            <rect x={220} y={576} width={186} height={48} rx={12} fill="var(--color-bg-surface)" />
            <text x={313} y={604} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-secondary)">
              离线向量库尚未重切同步
            </text>

            <rect x={420} y={576} width={188} height={48} rx={12} fill={dangerSoft} />
            <text x={514} y={604} textAnchor="middle" fontSize="11" fontWeight={700} fill={danger}>
              召回旧签名误导模型改错
            </text>
          </g>
        </g>
      </svg>
    );
  }

  if (stepId === 'modern') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="现代文档切片与知识检索演进路线图"
      >
      {/* Route A: Industrial Modern RAG Pipeline */}
      <g>
        <rect
          x={16}
          y={14}
          width={608}
          height={338}
          rx={22}
          fill={accentSoft}
          fillOpacity={0.5}
        />
        <text x={32} y={38} fontSize="12" fontWeight={700} fill={accent}>
          路线 A · 工业级精良切片与检索流水线（复杂 PDF / 企业知识库）
        </text>
        <text x={608} y={38} textAnchor="end" fontSize="10" fontWeight={600} fill={accent}>
          逐个击破痛点 01 ~ 04
        </text>

        {/* A1: Layout Parsing */}
        <g style={cardStyle} onClick={() => onSelectItem?.('parse-first')}>
          <rect
            x={30}
            y={52}
            width={580}
            height={64}
            rx={14}
            fill={isSelected('parse-first') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('parse-first') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={44} y={66} width={44} height={22} rx={8} fill={accentSoft} />
          <text x={66} y={80.5} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={accent}>
            第 1 步
          </text>
          <text x={98} y={77} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            版面解析先行 · 还原结构再按模板切
          </text>
          <text x={98} y={98} fontSize="10.5" fill="var(--color-text-secondary)">
            MinerU / Docling 还原双栏与表格为 Markdown；RAGFlow DeepDoc 按论文/法律/表格专属模板切
          </text>
          <rect x={534} y={66} width={64} height={20} rx={10} fill={successSoft} />
          <text x={566} y={79.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            治痛点 01
          </text>
        </g>

        {/* A2: Small-to-Big Parent-Child */}
        <g style={cardStyle} onClick={() => onSelectItem?.('parent-child')}>
          <rect
            x={30}
            y={124}
            width={580}
            height={64}
            rx={14}
            fill={isSelected('parent-child') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('parent-child') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={44} y={138} width={44} height={22} rx={8} fill={accentSoft} />
          <text x={66} y={152.5} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={accent}>
            第 2 步
          </text>
          <text x={98} y={149} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            父子块 / 句子窗口（Small-to-Big）
          </text>
          <text x={98} y={170} fontSize="10.5" fill="var(--color-text-secondary)">
            切小块（200 字）建索引保检索精度 → 命中后把完整父段落 + 标题路径一并喂给模型
          </text>
          <rect x={534} y={138} width={64} height={20} rx={10} fill={successSoft} />
          <text x={566} y={151.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            治痛点 03
          </text>
        </g>

        {/* A3: Contextual Retrieval */}
        <g style={cardStyle} onClick={() => onSelectItem?.('contextual')}>
          <rect
            x={30}
            y={196}
            width={580}
            height={64}
            rx={14}
            fill={isSelected('contextual') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('contextual') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={44} y={210} width={44} height={22} rx={8} fill={accentSoft} />
          <text x={66} y={224.5} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={accent}>
            第 3 步
          </text>
          <text x={98} y={221} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            上下文补全（Anthropic Contextual Retrieval）
          </text>
          <text x={98} y={242} fontSize="10.5" fill="var(--color-text-secondary)">
            建索引前给每块补一句背景头（「本段出自《XX 2025 财报》第 3 章…」），彻底消灭主语消失
          </text>
          <rect x={534} y={210} width={64} height={20} rx={10} fill={successSoft} />
          <text x={566} y={223.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            治痛点 02
          </text>
        </g>

        {/* A4: Hybrid + Rerank */}
        <g style={cardStyle} onClick={() => onSelectItem?.('hybrid-rerank')}>
          <rect
            x={30}
            y={268}
            width={580}
            height={68}
            rx={14}
            fill={isSelected('hybrid-rerank') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('hybrid-rerank') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <rect x={44} y={284} width={44} height={22} rx={8} fill={accentSoft} />
          <text x={66} y={298.5} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={accent}>
            第 4 步
          </text>
          <text x={98} y={295} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            双路混合召回 + 精排（BM25 + 向量 → Rerank）
          </text>
          <text x={98} y={316} fontSize="10.5" fill="var(--color-text-secondary)">
            BM25 抓精确词 + 向量抓语义 → RRF 融合粗排 → Cross-Encoder 精排（失败率降 67%）
          </text>
          <rect x={534} y={284} width={64} height={20} rx={10} fill={successSoft} />
          <text x={566} y={297.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            治痛点 04
          </text>
        </g>
      </g>

      {/* Route B: Vectorless Tree Index (PageIndex) */}
      <g style={cardStyle} onClick={() => onSelectItem?.('tree-index')}>
        <rect
          x={16}
          y={366}
          width={608}
          height={132}
          rx={22}
          fill={isSelected('tree-index') ? accentSoft : 'var(--color-bg-nested)'}
          stroke={isSelected('tree-index') ? accent : 'transparent'}
          strokeWidth={2}
        />
        <text x={32} y={390} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
          路线 B · 无向量目录树检索（PageIndex 范式 · 几百页财报 / 法律合同）
        </text>
        <rect x={534} y={376} width={74} height={20} rx={10} fill={successSoft} />
        <text x={571} y={389.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          解跨页推理
        </text>

        <g style={{ pointerEvents: 'none' }}>
          <rect x={32} y={406} width={174} height={54} rx={12} fill="var(--color-bg-surface)" />
          <text x={119} y={428} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={accent}>
            1. 整本层级目录树
          </text>
          <text x={119} y={447} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            每章附节点摘要，不切碎
          </text>

          <rect x={222} y={406} width={186} height={54} rx={12} fill="var(--color-bg-surface)" />
          <text x={315} y={428} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            2. Agent 自主翻目录
          </text>
          <text x={315} y={447} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            按推理决定点进哪一节
          </text>

          <rect x={424} y={406} width={184} height={54} rx={12} fill="var(--color-bg-surface)" />
          <text x={516} y={428} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            3. 精准读完整条款
          </text>
          <text x={516} y={447} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            顺藤摸瓜查「第 3.2 条」
          </text>

          <text x={32} y={484} fontSize="10.5" fill="var(--color-text-secondary)">
            抛弃余弦相似度盲猜：把长文档建成可导航树，像专家翻书查目录一样追踪跨页引用
          </text>
        </g>
      </g>

      {/* Route C: Zero-Chunk Live Data (Claude Code & DeepSeek Harness) */}
      <g style={cardStyle} onClick={() => onSelectItem?.('live-zero-chunk')}>
        <rect
          x={16}
          y={512}
          width={608}
          height={134}
          rx={22}
          fill={isSelected('live-zero-chunk') ? accentSoft : 'var(--color-bg-nested)'}
          stroke={isSelected('live-zero-chunk') ? accent : 'transparent'}
          strokeWidth={2}
        />
        <text x={32} y={536} fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
          路线 C · 活数据源零切片（Claude Code & DeepSeek Harness 做法）
        </text>
        <rect x={534} y={522} width={74} height={20} rx={10} fill={successSoft} />
        <text x={571} y={535.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          治痛点 05
        </text>

        <g style={{ pointerEvents: 'none' }}>
          <rect x={32} y={552} width={282} height={76} rx={14} fill={claudeSoft} />
          <text x={46} y={574} fontSize="11.5" fontWeight={700} fill={claude}>
            Claude Code · Agentic Search
          </text>
          <text x={46} y={594} fontSize="10.2" fill="var(--color-text-primary)">
            不建向量库 · Glob + Grep + Read(offset, limit)
          </text>
          <text x={46} y={613} fontSize="9.8" fill="var(--color-text-secondary)">
            运行时按行号精准读最新源码，零过时、不切碎函数
          </text>

          <rect x={326} y={552} width={282} height={76} rx={14} fill={deepseekSoft} />
          <text x={340} y={574} fontSize="11.5" fontWeight={700} fill={deepseek}>
            DeepSeek Harness · SQLite FTS5
          </text>
          <text x={340} y={594} fontSize="10.2" fill="var(--color-text-primary)">
            只追加原始日志 + 本地全文倒排索引
          </text>
          <text x={340} y={613} fontSize="9.8" fill="var(--color-text-secondary)">
            零外部向量库依赖，精准回溯历史报错与命令输出
          </text>
        </g>
      </g>
    </svg>
    );
  }

  /* stepId === 'deep-chunking' */
  if (stepId === 'deep-chunking') {
    const schemeId: DeepChunkingSchemeId =
      activeItemId === 'deep-window' ||
      activeItemId === 'deep-indexnode' ||
      activeItemId === 'deep-template'
        ? activeItemId
        : 'deep-hierarchical';
    return <LlamaIndexDeepSvg schemeId={schemeId} />;
  }

  /* stepId === 'ecosystem' */
  return (
    <svg
      viewBox="0 0 640 660"
      className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
      role="img"
      aria-label="文档切片与检索开源工具六层全景图"
    >
      {/* Offline RAG Ecosystem Container (Layers 1 ~ 4) */}
      <g>
        <rect
          x={16}
          y={14}
          width={608}
          height={430}
          rx={22}
          fill={accentSoft}
          fillOpacity={0.45}
        />
        <text x={32} y={36} fontSize="12" fontWeight={700} fill={accent}>
          离线知识库生态（上下游拼装 vs 拎包开箱平台）
        </text>
        <text x={608} y={36} textAnchor="end" fontSize="10" fontWeight={600} fill={accent}>
          路线 A 工具层
        </text>

        {/* Layer 1: Document Parsing */}
        <g style={cardStyle} onClick={() => onSelectItem?.('layer-parse')}>
          <rect
            x={30}
            y={50}
            width={580}
            height={86}
            rx={14}
            fill={isSelected('layer-parse') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('layer-parse') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <text x={44} y={70} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            第 1 层 · 文档解析层（把脏 PDF / 办公文档洗成干净结构）
          </text>
          <rect x={486} y={57} width={110} height={19} rx={9.5} fill={successSoft} />
          <text x={541} y={70} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            只解析 · 不管检索
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={44} y={82} width={270} height={44} rx={10} fill="var(--color-bg-surface)" />
            <text x={56} y={100} fontSize="11" fontWeight={700} fill={accent}>
              MinerU（上海 AI Lab）
            </text>
            <text x={56} y={117} fontSize="10" fill="var(--color-text-secondary)">
              中文复杂 PDF / 公式 / 扫描件表格极强
            </text>

            <rect x={326} y={82} width={270} height={44} rx={10} fill="var(--color-bg-surface)" />
            <text x={338} y={100} fontSize="11" fontWeight={700} fill={accent}>
              Docling（IBM 开源）
            </text>
            <text x={338} y={117} fontSize="10" fill="var(--color-text-secondary)">
              PDF / Word / PPT / Excel 多格式离线统一
            </text>
          </g>
        </g>

        {/* Layer 2: Orchestration Frameworks */}
        <g style={cardStyle} onClick={() => onSelectItem?.('layer-orchestrate')}>
          <rect
            x={30}
            y={146}
            width={580}
            height={86}
            rx={14}
            fill={isSelected('layer-orchestrate') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('layer-orchestrate') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <text x={44} y={166} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            第 2 层 · 切片与检索编排框架（代码级定制检索策略）
          </text>
          <rect x={486} y={153} width={110} height={19} rx={9.5} fill={successSoft} />
          <text x={541} y={166} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            自建流水线用
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={44} y={178} width={270} height={44} rx={10} fill="var(--color-bg-surface)" />
            <text x={56} y={196} fontSize="11" fontWeight={700} fill={accent}>
              LlamaIndex
            </text>
            <text x={56} y={213} fontSize="10" fill="var(--color-text-secondary)">
              父子块 / 句子窗口等高级检索原语最全
            </text>

            <rect x={326} y={178} width={270} height={44} rx={10} fill="var(--color-bg-surface)" />
            <text x={338} y={196} fontSize="11" fontWeight={700} fill={accent}>
              LangChain
            </text>
            <text x={338} y={213} fontSize="10" fill="var(--color-text-secondary)">
              通用应用胶水框架 + 轻量入门切分器
            </text>
          </g>
        </g>

        {/* Layer 3: Turnkey RAG Platform */}
        <g style={cardStyle} onClick={() => onSelectItem?.('layer-platform')}>
          <rect
            x={30}
            y={242}
            width={580}
            height={86}
            rx={14}
            fill={isSelected('layer-platform') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('layer-platform') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <text x={44} y={262} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            第 3 层 · 一体化开箱 RAG 平台（解析 + 切片 + 检索全打包）
          </text>
          <rect x={464} y={249} width={132} height={19} rx={9.5} fill={accentSoft} />
          <text x={530} y={262} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
            拎包替代第 1+2 层自建
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={44} y={274} width={552} height={44} rx={10} fill="var(--color-bg-surface)" />
            <text x={56} y={292} fontSize="11" fontWeight={700} fill={accent}>
              RAGFlow（核心引擎 DeepDoc）
            </text>
            <text x={56} y={309} fontSize="10" fill="var(--color-text-secondary)">
              内置论文 / 法律 / 财报表格 / Q&A 专属模板，开箱带混合召回、精排与原 PDF 页码高亮溯源
            </text>
          </g>
        </g>

        {/* Layer 4: Enhancement & Reranking */}
        <g style={cardStyle} onClick={() => onSelectItem?.('layer-enhance')}>
          <rect
            x={30}
            y={338}
            width={580}
            height={92}
            rx={14}
            fill={isSelected('layer-enhance') ? accentSoft : 'var(--color-bg-nested)'}
            stroke={isSelected('layer-enhance') ? accent : 'transparent'}
            strokeWidth={2}
          />
          <text x={44} y={358} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            第 4 层 · 语义增强与精排外挂（插进任意链路直接提准）
          </text>
          <rect x={486} y={345} width={110} height={19} rx={9.5} fill={successSoft} />
          <text x={541} y={358} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            治痛点 02 & 04
          </text>

          <g style={{ pointerEvents: 'none' }}>
            <rect x={44} y={370} width={270} height={48} rx={10} fill="var(--color-bg-surface)" />
            <text x={56} y={389} fontSize="11" fontWeight={700} fill={accent}>
              Contextual Retrieval（方法论）
            </text>
            <text x={56} y={407} fontSize="10" fill="var(--color-text-secondary)">
              索引前补 50~100 字背景头，治主语消失
            </text>

            <rect x={326} y={370} width={270} height={48} rx={10} fill="var(--color-bg-surface)" />
            <text x={338} y={389} fontSize="11" fontWeight={700} fill={accent}>
              BGE-Reranker / Cohere Rerank
            </text>
            <text x={338} y={407} fontSize="10" fill="var(--color-text-secondary)">
              Cross-Encoder 精排 Top-50 → Top-5
            </text>
          </g>
        </g>
      </g>

      {/* Layer 5: Vectorless Tree Index */}
      <g style={cardStyle} onClick={() => onSelectItem?.('layer-tree')}>
        <rect
          x={16}
          y={458}
          width={608}
          height={90}
          rx={18}
          fill={isSelected('layer-tree') ? accentSoft : 'var(--color-bg-nested)'}
          stroke={isSelected('layer-tree') ? accent : 'transparent'}
          strokeWidth={2}
        />
        <text x={32} y={480} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          第 5 层 · 无向量长文档目录树（跳出传统切片范式）
        </text>
        <rect x={496} y={467} width={112} height={19} rx={9.5} fill={successSoft} />
        <text x={552} y={480} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          路线 B · 跨页精读
        </text>

        <g style={{ pointerEvents: 'none' }}>
          <rect x={32} y={492} width={576} height={44} rx={10} fill="var(--color-bg-surface)" />
          <text x={44} y={510} fontSize="11" fontWeight={700} fill={accent}>
            PageIndex（VectifyAI 开源）
          </text>
          <text x={44} y={527} fontSize="10" fill="var(--color-text-secondary)">
            几百页财报 / 法律合同转成带摘要与页码的层级目录树，由 Agent 自主翻阅追踪跨页引用
          </text>
        </g>
      </g>

      {/* Layer 6: Zero-Chunk Live Data */}
      <g style={cardStyle} onClick={() => onSelectItem?.('layer-live')}>
        <rect
          x={16}
          y={560}
          width={608}
          height={90}
          rx={18}
          fill={isSelected('layer-live') ? accentSoft : 'var(--color-bg-nested)'}
          stroke={isSelected('layer-live') ? accent : 'transparent'}
          strokeWidth={2}
        />
        <text x={32} y={582} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          第 6 层 · 活数据源零切片（彻底放弃离线向量库）
        </text>
        <rect x={496} y={569} width={112} height={19} rx={9.5} fill={successSoft} />
        <text x={552} y={582} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          路线 C · 治痛点 05
        </text>

        <g style={{ pointerEvents: 'none' }}>
          <rect x={32} y={594} width={282} height={44} rx={10} fill={claudeSoft} />
          <text x={44} y={612} fontSize="11" fontWeight={700} fill={claude}>
            Claude Code · Agentic Search
          </text>
          <text x={44} y={629} fontSize="10" fill="var(--color-text-secondary)">
            Glob + Grep + Read 直读硬盘最新源码
          </text>

          <rect x={326} y={594} width={282} height={44} rx={10} fill={deepseekSoft} />
          <text x={338} y={612} fontSize="11" fontWeight={700} fill={deepseek}>
            DeepSeek Harness · SQLite FTS5
          </text>
          <text x={338} y={629} fontSize="10" fill="var(--color-text-secondary)">
            单文件本地全文索引，精准回溯日志报错
          </text>
        </g>
      </g>
    </svg>
  );
}
