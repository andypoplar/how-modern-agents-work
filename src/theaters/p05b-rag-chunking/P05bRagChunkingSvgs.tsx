import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   11.1 End-to-End RAG Pipeline Overview (920 × 214)
   Clean macro contract: no premature jargon dump, only stage inputs & outputs
   ========================================================================== */
export function RagOverviewSvg() {
  const uid = useId().replace(/:/g, '');
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const signal = 'var(--color-signal)';
  const signalSoft = 'var(--color-signal-soft)';

  const arrMuted = `p05b-ov-m-${uid}`;

  return (
    <svg
      viewBox="0 0 920 214"
      className="h-auto w-full select-none"
      role="img"
      aria-label="RAG 检索全链路四步总览：文档解析、文本分块、索引构建与检索生成，展示每一步的输入、核心职责与向下游交付的产物"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {[
        {
          x: 16,
          step: '第 1 步',
          title: '文档解析',
          en: 'Document Parsing',
          tone: signal,
          soft: signalSoft,
          input: '接手：原始 PDF / Office',
          work: '还原阅读顺序、标题与表格',
          output: '交付：结构化文本 + 坐标',
        },
        {
          x: 242,
          step: '第 2 步',
          title: '文本分块',
          en: 'Text Chunking',
          tone: accent,
          soft: accentSoft,
          input: '接手：结构化 Markdown',
          work: '切分检索块，保留完整语境',
          output: '交付：带关系指针的块与表',
        },
        {
          x: 468,
          step: '第 3 步',
          title: '索引构建与增强',
          en: 'Indexing & Enrichment',
          tone: warn,
          soft: warnSoft,
          input: '接手：分块文本与独立原表',
          work: '补全出处、摘要表格并落库',
          output: '交付：双路索引 + 原文库',
        },
        {
          x: 694,
          step: '第 4 步',
          title: '检索、重排与生成',
          en: 'Retrieval & Generation',
          tone: ok,
          soft: okSoft,
          input: '接手：用户提问 + 三类库',
          work: '混合召回、还原上下文与精排',
          output: '交付：带出处溯源的回答',
        },
      ].map((s, idx) => (
        <g key={s.title}>
          <rect x={s.x} y="12" width="210" height="190" rx="14" fill="var(--color-bg-nested)" />
          <rect x={s.x + 12} y="22" width="186" height="22" rx="9" fill={s.soft} />
          <text x={s.x + 105} y="36.5" textAnchor="middle" fill={s.tone} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
            {s.step}
          </text>
          <text x={s.x + 105} y="64" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 105} y="80" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
            {s.en}
          </text>

          <rect x={s.x + 12} y="92" width="186" height="98" rx="10" fill="var(--color-bg-surface)" />
          <text x={s.x + 22} y="113" fill="var(--color-text-muted)" fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            {s.input}
          </text>
          <text x={s.x + 22} y="140" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
            {s.work}
          </text>
          <text x={s.x + 22} y="170" fill={s.tone} fontSize="9" fontWeight="800" fontFamily={FONT}>
            → {s.output}
          </text>

          {idx < 3 && (
            <line
              x1={s.x + 212}
              y1="107"
              x2={s.x + 224}
              y2="107"
              stroke="var(--color-text-muted)"
              strokeWidth="1.8"
              markerEnd={`url(#${arrMuted})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   11.2 Step 1: Document Parsing & Downstream Artifacts (920 × 324)
   ========================================================================== */
export function RagParsingSvg() {
  const uid = useId().replace(/:/g, '');
  const accent = 'var(--color-accent)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const signal = 'var(--color-signal)';
  const warn = 'var(--color-warning)';

  const arrOk = `p05b-ps-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 324"
      className="h-auto w-full select-none"
      role="img"
      aria-label="第一步文档解析对比：普通纯文本提取会破坏双栏排版与表格，版面解析还原出标题层级、完整表格与页码坐标，分别供下游分块、索引与溯源使用"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Left: Naive Extractor */}
      <rect x="16" y="14" width="424" height="214" rx="14" fill="var(--color-bg-nested)" />
      <rect x="30" y="26" width="184" height="22" rx="10" fill={dangerSoft} />
      <text x="122" y="40.5" textAnchor="middle" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        普通纯文本提取（排版丢失）
      </text>

      <rect x="30" y="58" width="396" height="90" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="78" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        // 按行扫描原始双栏财报 PDF（第 12 页）
      </text>
      <text x="42" y="100" fill={danger} fontSize="9.4" fontWeight="700" fontFamily={MONO}>
        营收持续增长  年份 营收 同比 2024 9.7亿 +18%
      </text>
      <text x="42" y="121" fill={danger} fontSize="9.4" fontWeight="700" fontFamily={MONO}>
        核心业务突破  2025Q3 12.8亿 +32% 详见附注
      </text>
      <text x="42" y="139" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        左右双栏混排在同一行，标题层级、表格边框与页码坐标全部丢失
      </text>

      <rect x="30" y="158" width="396" height="56" rx="10" fill={dangerSoft} />
      <text x="42" y="179" fill={danger} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        为何卡死下游：
      </text>
      <text x="42" y="199" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
        第 2 步分块器看不到章节与表格边界，第 4 步生成回答也无法定位原页
      </text>

      {/* Center Arrow */}
      <line x1="445" y1="121" x2="474" y2="121" stroke={ok} strokeWidth="2.2" markerEnd={`url(#${arrOk})`} />

      {/* Right: Layout-Aware Parsing */}
      <rect x="480" y="14" width="424" height="214" rx="14" fill="var(--color-bg-nested)" stroke={ok} strokeWidth="1.2" />
      <rect x="494" y="26" width="214" height="22" rx="10" fill={okSoft} />
      <text x="601" y="40.5" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        版面解析还原（MinerU / Docling）
      </text>

      <rect x="494" y="58" width="396" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="506" y="78" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        ## 2.1 核心财务数据  (page: 12, bbox: [310,120,580,260])
      </text>
      <text x="506" y="99" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
        核心业务突破，营收持续增长。
      </text>
      <text x="506" y="121" fill={ok} fontSize="9.1" fontWeight="700" fontFamily={MONO}>
        | 年份   | 营收    | 同比 |
      </text>
      <text x="506" y="140" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={MONO}>
        | 2024   | 9.7 亿  | +18% |  ·  | 2025Q3 | 12.8 亿 | +32% |
      </text>
      <text x="506" y="156" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        MinerU 专攻中文复杂 PDF/公式/扫描表 · Docling 专攻多办公格式统一离线解析
      </text>

      <rect x="494" y="174" width="396" height="40" rx="10" fill={okSoft} />
      <text x="506" y="198" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        本步一次性产出三份结构锚点，分别服务后续三个阶段 ↓
      </text>

      {/* Bottom Downstream Handoff Strip */}
      <rect x="16" y="242" width="888" height="68" rx="12" fill="var(--color-bg-nested)" />
      <rect x="28" y="252" width="280" height="48" rx="9" fill="var(--color-bg-surface)" />
      <text x="40" y="271" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ① 标题层级（# / ##）→ 交给第 2 步
      </text>
      <text x="40" y="290" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        让结构感知分块按真实章节切分父块
      </text>

      <rect x="320" y="252" width="280" height="48" rx="9" fill="var(--color-bg-surface)" />
      <text x="332" y="271" fill={warn} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ② 完整 Markdown 表 → 交给第 2~3 步
      </text>
      <text x="332" y="290" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        独立分流保留原表，避免被文本分块切碎
      </text>

      <rect x="612" y="252" width="280" height="48" rx="9" fill="var(--color-bg-surface)" />
      <text x="624" y="271" fill={signal} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ③ 页码与坐标（bbox）→ 交给第 4 步
      </text>
      <text x="624" y="290" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        写入元数据，在生成回答时支持原页高亮溯源
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.3 Step 2: Text Chunking — From Basic to Small-to-Big + Table Split (920 × 446)
   ========================================================================== */
export function RagChunkingSvg() {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const signal = 'var(--color-signal)';
  const signalSoft = 'var(--color-signal-soft)';

  return (
    <svg
      viewBox="0 0 920 446"
      className="h-auto w-full select-none"
      role="img"
      aria-label="第二步文本分块：承接解析后的 Markdown，对比四种基础切分策略，再用父子分块或句子窗口解耦检索与生成粒度，并分流表格与特殊体裁"
    >
      {/* Part 1: 4 Basic Strategies */}
      <text x="16" y="22" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        1. 承接第 1 步的结构化 Markdown：先选对底层切分方法（第 2、3 种至今是核心组件）
      </text>

      {[
        {
          x: 16,
          badge: '固定长度（仅原型）',
          title: 'Fixed-size + Overlap',
          tone: danger,
          soft: dangerSoft,
          l1: '按固定 Token 数滑动切分',
          l2: '易在句子与表格中间截断',
        },
        {
          x: 241,
          badge: '递归字符（细分子块）',
          title: 'Recursive Character',
          tone: ok,
          soft: okSoft,
          l1: '按 \\n\\n → \\n → 句号 → 空格',
          l2: '尽量停在完整段落或句末',
        },
        {
          x: 466,
          badge: '结构感知（切分父块）',
          title: 'Structure-aware',
          tone: accent,
          soft: accentSoft,
          l1: '直接用第 1 步还原的 # / ##',
          l2: '保留章节路径层级元数据',
        },
        {
          x: 691,
          badge: '语义分块（无标题备选）',
          title: 'Semantic Chunking',
          tone: warn,
          soft: warnSoft,
          l1: '按相邻句向量相似度谷底切',
          l2: '适合无标题会议转写/访谈',
        },
      ].map((m) => (
        <g key={m.title}>
          <rect x={m.x} y="34" width="213" height="114" rx="12" fill="var(--color-bg-nested)" />
          <rect x={m.x + 12} y="44" width="189" height="20" rx="8" fill={m.soft} />
          <text x={m.x + 106.5} y="57.5" textAnchor="middle" fill={m.tone} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
            {m.badge}
          </text>
          <text x={m.x + 106.5} y="82" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={MONO}>
            {m.title}
          </text>
          <text x={m.x + 18} y="106" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
            • {m.l1}
          </text>
          <text x={m.x + 18} y="128" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • {m.l2}
          </text>
        </g>
      ))}

      {/* Part 2: Small-to-Big Production Chunking */}
      <text x="16" y="174" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        2. 单层切分陷入“切小漏前提、切大稀释向量”两难 → Small-to-Big 解耦检索粒度与生成粒度
      </text>

      {/* Left: Parent-Child / Hierarchical */}
      <rect x="16" y="186" width="438" height="134" rx="14" fill="var(--color-bg-nested)" />
      <rect x="30" y="198" width="246" height="21" rx="9" fill={accentSoft} />
      <text x="153" y="212" textAnchor="middle" fill={accent} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        父子分块 / 多级分层（HierarchicalNodeParser）
      </text>
      <rect x="30" y="227" width="410" height="82" rx="9" fill="var(--color-bg-surface)" />
      <text x="42" y="246" fill={accent} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        例：~10,000 Token《差旅制度》按 [2048, 512, 128] 切 3 层
      </text>
      <text x="42" y="266" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
        • 生成 5 个顶层大块 → 20 个中块 → 80 个叶子（共 105 个节点）
      </text>
      <text x="42" y="285" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 仅 80 个叶子交第 3 步算向量，父/中块存 Docstore 并绑定 parent_id
      </text>
      <text x="42" y="302" fill={ok} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        → 第 4 步命中叶子后按指针换回完整父块，避免漏掉相邻例外条款
      </text>

      {/* Right: Sentence Window */}
      <rect x="466" y="186" width="438" height="134" rx="14" fill="var(--color-bg-nested)" />
      <rect x="480" y="198" width="248" height="21" rx="9" fill={signalSoft} />
      <text x="604" y="212" textAnchor="middle" fill={signal} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        句子窗口分块（SentenceWindowNodeParser）
      </text>
      <rect x="480" y="227" width="410" height="82" rx="9" fill="var(--color-bg-surface)" />
      <text x="492" y="246" fill={signal} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        例：同一份万字制度按句末标点切 ~300 个单句节点
      </text>
      <text x="492" y="266" fill="var(--color-text-primary)" fontSize="9.1" fontFamily={FONT}>
        • 单句正文交第 3 步算向量，metadata.window 预存前后各 3 句（共 7 句）
      </text>
      <text x="492" y="285" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 屏蔽 window 算向量，仅增加向量条数与内存索引占用
      </text>
      <text x="492" y="302" fill={ok} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        → 结构更简，第 4 步命中单句后直接替换为 7 句上下文窗口
      </text>

      {/* Part 3: Heterogeneous Content & Document-Type Templates */}
      <text x="16" y="346" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        3. 非正文内容分流：表格不进纯文本分块器，特殊体裁按专属模板定界（全部交付第 3 步入库）
      </text>

      <rect x="16" y="358" width="888" height="72" rx="12" fill="var(--color-bg-nested)" />
      {[
        { x: 28, title: '复杂 / 超长表格', desc: '36 行表整张留给第 3 步建摘要；200 行拆行补表头', tone: warn },
        { x: 264, title: '法律 / 规章制度', desc: '按「编→章→条」正则切分并绑定路径头', tone: accent },
        { x: 484, title: '客服 Q&A', desc: '完整 Q+A 绑定同块，可对 Q 单独加权', tone: ok },
        { x: 696, title: '学术论文', desc: '滤页眉参考文献，图表与图注绑定', tone: signal },
      ].map((t, idx) => {
        const w = idx === 0 ? 224 : idx === 1 ? 208 : idx === 2 ? 200 : 196;
        return (
          <g key={t.title}>
            <rect x={t.x} y="368" width={w} height="52" rx="9" fill="var(--color-bg-surface)" />
            <text x={t.x + 11} y="388" fill={t.tone} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
              {t.title}
            </text>
            <text x={t.x + 11} y="408" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
              {t.desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ==========================================================================
   11.4 Step 3: Indexing & Enrichment — Consuming Step 2's 3 Artifacts (920 × 356)
   ========================================================================== */
export function RagIndexingSvg() {
  const uid = useId().replace(/:/g, '');
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const danger = 'var(--color-danger)';
  const signal = 'var(--color-signal)';
  const signalSoft = 'var(--color-signal-soft)';

  const arrAcc = `p05b-ix-a-${uid}`;
  const arrOk = `p05b-ix-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="第三步索引构建与增强：承接第二步的细粒度子块、完整父块与独立表格，经上下文前缀补全与表格摘要后写入向量库、BM25 与 Docstore"
    >
      <defs>
        <marker id={arrAcc} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Column 1: Step 2 Outputs */}
      <rect x="16" y="16" width="236" height="324" rx="14" fill="var(--color-bg-nested)" />
      <rect x="28" y="28" width="154" height="22" rx="9" fill={signalSoft} />
      <text x="105" y="42.5" textAnchor="middle" fill={signal} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        承接第 2 步的三类产物
      </text>

      <rect x="28" y="62" width="212" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="38" y="81" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        ① 细粒度子块（脱离原文缺主语）
      </text>
      <text x="38" y="102" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
        &quot;该公司 Q3 营收 12.8 亿元，
      </text>
      <text x="38" y="120" fill="var(--color-text-primary)" fontSize="8.9" fontFamily={FONT}>
        同比增长 32%…&quot;
      </text>
      <text x="38" y="144" fill={danger} fontSize="8.5" fontFamily={FONT}>
        直接建索引无法匹配公司与年份
      </text>

      <rect x="28" y="174" width="212" height="72" rx="10" fill="var(--color-bg-surface)" />
      <text x="38" y="194" fill={accent} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        ② 完整父块 / 窗口原文
      </text>
      <text x="38" y="214" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        1,000~2,048 字完整章节与条款
      </text>
      <text x="38" y="232" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={MONO}>
        供第 4 步按 parent_id 回填
      </text>

      <rect x="28" y="258" width="212" height="70" rx="10" fill="var(--color-bg-surface)" />
      <text x="38" y="278" fill={warn} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        ③ 分流保留的复杂表格
      </text>
      <text x="38" y="298" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        例：36 行全国城市住宿标准表
      </text>
      <text x="38" y="316" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        直接算向量易失真，需先写摘要
      </text>

      <line x1="254" y1="112" x2="280" y2="112" stroke={accent} strokeWidth="2" markerEnd={`url(#${arrAcc})`} />
      <line x1="254" y1="292" x2="280" y2="292" stroke={accent} strokeWidth="2" markerEnd={`url(#${arrAcc})`} />

      {/* Column 2: Enrichment */}
      <rect x="284" y="16" width="292" height="324" rx="14" fill="var(--color-bg-nested)" stroke={accent} strokeWidth="1.2" />
      <rect x="298" y="28" width="194" height="22" rx="9" fill={accentSoft} />
      <text x="395" y="42.5" textAnchor="middle" fill={accent} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        入库前增强（Enrichment）
      </text>

      <rect x="298" y="62" width="264" height="162" rx="10" fill="var(--color-bg-surface)" />
      <text x="310" y="82" fill={accent} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        ① 上下文补全（Contextual Retrieval）
      </text>
      <text x="310" y="102" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        借 Prompt Cache 缓存整篇原文一次，
      </text>
      <text x="310" y="120" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        轻量模型逐块补 50~100 字出处前缀：
      </text>
      <rect x="310" y="132" width="240" height="50" rx="8" fill={okSoft} />
      <text x="318" y="151" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        【上下文】《星辰科技 2025 年三季报》
      </text>
      <text x="318" y="170" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        第 2 章财务摘要，说明 2025 Q3 营收毛利
      </text>
      <text x="310" y="206" fill={accent} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        Anthropic 实测：单向量降 35% · 叠 BM25 降 49%
      </text>

      <rect x="298" y="236" width="264" height="92" rx="10" fill="var(--color-bg-surface)" />
      <text x="310" y="256" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        ② 表格摘要索引（IndexNode）
      </text>
      <text x="310" y="276" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        为 36 行原表生成自然语言描述作为索引文本
      </text>
      <text x="310" y="296" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        （含城市、职级、旺季上浮关键词），
      </text>
      <text x="310" y="316" fill={warn} fontSize="8.9" fontWeight="700" fontFamily={MONO}>
        绑定指针 index_id = &quot;raw_tbl_03&quot;
      </text>

      <line x1="578" y1="90" x2="604" y2="76" stroke={ok} strokeWidth="2" markerEnd={`url(#${arrOk})`} />
      <line x1="578" y1="176" x2="604" y2="176" stroke={ok} strokeWidth="2" markerEnd={`url(#${arrOk})`} />
      <line x1="578" y1="278" x2="604" y2="278" stroke={ok} strokeWidth="2" markerEnd={`url(#${arrOk})`} />

      {/* Column 3: 3 Stores Ready for Step 4 */}
      <rect x="608" y="16" width="296" height="324" rx="14" fill="var(--color-bg-nested)" stroke={ok} strokeWidth="1.2" />
      <rect x="622" y="28" width="214" height="22" rx="9" fill={okSoft} />
      <text x="729" y="42.5" textAnchor="middle" fill={ok} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        三库分离落盘（交付第 4 步查询）
      </text>

      <rect x="622" y="62" width="268" height="78" rx="10" fill="var(--color-bg-surface)" />
      <text x="634" y="82" fill={accent} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        1. VectorStore（Dense 向量库）
      </text>
      <text x="634" y="103" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        仅存补全后的细粒度子块 / 单句 / 表格摘要
      </text>
      <text x="634" y="123" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
        负责语义相似度召回，覆盖同义表述
      </text>

      <rect x="622" y="152" width="268" height="78" rx="10" fill="var(--color-bg-surface)" />
      <text x="634" y="172" fill={warn} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        2. BM25 倒排索引（关键词）
      </text>
      <text x="634" y="193" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        与向量库同步写入同一份补全后的文本
      </text>
      <text x="634" y="213" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
        保证错误码、型号与专有名词精确召回
      </text>

      <rect x="622" y="242" width="268" height="86" rx="10" fill={okSoft} />
      <text x="634" y="262" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        3. Docstore（原文 KV 库 · 零向量费）
      </text>
      <text x="634" y="283" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        保存全部完整父块、层级大块与完整原表
      </text>
      <text x="634" y="303" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        第 4 步命中后，按 parent_id / index_id 还原
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.5 Step 4: Online Retrieval, Context Restore, Rerank & Generation (920 × 356)
   Closes the loop by consuming artifacts from Step 1, Step 2, and Step 3
   ========================================================================== */
export function RagRetrievalSvg() {
  const uid = useId().replace(/:/g, '');
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const signal = 'var(--color-signal)';
  const signalSoft = 'var(--color-signal-soft)';

  const arrAcc = `p05b-rt-a-${uid}`;
  const arrOk = `p05b-rt-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="第四步在线检索、上下文还原、重排与溯源生成：依次消费前三步留下的双路索引、父子与表格指针以及页码坐标框"
    >
      <defs>
        <marker id={arrAcc} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* Col 1: Dual Recall (Consumes Step 3's BM25 + Vector) */}
      <rect x="16" y="16" width="236" height="260" rx="14" fill="var(--color-bg-nested)" />
      <rect x="28" y="28" width="166" height="21" rx="9" fill={signalSoft} />
      <text x="111" y="42" textAnchor="middle" fill={signal} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ① 双路召回（查第 3 步双索引）
      </text>
      <rect x="28" y="58" width="212" height="44" rx="9" fill="var(--color-bg-surface)" />
      <text x="38" y="76" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        查询示例：
      </text>
      <text x="38" y="93" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="700" fontFamily={FONT}>
        升级 v2.4 报 <tspan fill={danger} fontFamily={MONO}>ERR_4092</tspan> 超时
      </text>

      <rect x="28" y="112" width="212" height="72" rx="9" fill={warnSoft} />
      <text x="38" y="131" fill={warn} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        BM25 关键词检索
      </text>
      <text x="38" y="150" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={MONO}>
        #1 doc-A &quot;ERR_4092 排查&quot;
      </text>
      <text x="38" y="168" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
        #2 doc-C &quot;v2.4 发版说明&quot;
      </text>

      <rect x="28" y="194" width="212" height="72" rx="9" fill={accentSoft} />
      <text x="38" y="213" fill={accent} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        Dense 语义向量检索
      </text>
      <text x="38" y="232" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={MONO}>
        #1 doc-B &quot;连接池耗尽复盘&quot;
      </text>
      <text x="38" y="250" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
        #2 doc-A &quot;ERR_4092 排查&quot;
      </text>

      <line x1="254" y1="146" x2="274" y2="146" stroke={accent} strokeWidth="1.8" markerEnd={`url(#${arrAcc})`} />

      {/* Col 2: RRF + Restore Context (Consumes Step 2 & 3's Pointers + Docstore) */}
      <rect x="278" y="16" width="208" height="260" rx="14" fill="var(--color-bg-nested)" />
      <rect x="290" y="28" width="184" height="21" rx="9" fill={accentSoft} />
      <text x="382" y="42" textAnchor="middle" fill={accent} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        ② RRF 融合 + 还原第 2 步语境
      </text>

      <rect x="290" y="58" width="184" height="84" rx="9" fill="var(--color-bg-surface)" />
      <text x="300" y="77" fill={accent} fontSize="9" fontWeight="800" fontFamily={MONO}>
        RRF = Σ 1 / (60 + rank)
      </text>
      <text x="300" y="98" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        按排序位次合并两路结果，
      </text>
      <text x="300" y="116" fill="var(--color-text-primary)" fontSize="9" fontFamily={FONT}>
        无需统一打分尺度，去重取
      </text>
      <text x="300" y="133" fill={accent} fontSize="9" fontWeight="800" fontFamily={MONO}>
        Top-50 候选集合
      </text>

      <rect x="290" y="152" width="184" height="114" rx="9" fill="var(--color-bg-surface)" />
      <text x="300" y="172" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        按指针从 Docstore 还原：
      </text>
      <text x="300" y="193" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 子块 → 完整父块 / 自动合并
      </text>
      <text x="300" y="213" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 单句 → 前后各 3 句窗口
      </text>
      <text x="300" y="233" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 摘要 → 完整 36 行原表
      </text>
      <text x="300" y="253" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        （超大父块/原表常在重排后换回）
      </text>

      <line x1="488" y1="146" x2="508" y2="146" stroke={ok} strokeWidth="1.8" markerEnd={`url(#${arrOk})`} />

      {/* Col 3: Cross-Encoder Rerank */}
      <rect x="512" y="16" width="194" height="260" rx="14" fill="var(--color-bg-nested)" stroke={ok} strokeWidth="1.2" />
      <rect x="524" y="28" width="170" height="21" rx="9" fill={okSoft} />
      <text x="609" y="42" textAnchor="middle" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ③ Cross-Encoder 重排
      </text>

      <text x="524" y="69" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        「问题 + 候选块」逐对细打分：
      </text>

      <rect x="524" y="82" width="170" height="44" rx="8" fill={okSoft} />
      <text x="534" y="100" fill={ok} fontSize="8.9" fontWeight="800" fontFamily={MONO}>
        (Q, doc-A) → 0.96 保留
      </text>
      <text x="534" y="117" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        精准匹配 ERR_4092 根因
      </text>

      <rect x="524" y="134" width="170" height="44" rx="8" fill={okSoft} />
      <text x="534" y="152" fill={ok} fontSize="8.9" fontWeight="800" fontFamily={MONO}>
        (Q, doc-B) → 0.89 保留
      </text>
      <text x="534" y="169" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        补充连接池超时排查方案
      </text>

      <rect x="524" y="186" width="170" height="44" rx="8" fill={dangerSoft} />
      <text x="534" y="204" fill={danger} fontSize="8.9" fontWeight="800" fontFamily={MONO}>
        (Q, doc-C) → 0.14 过滤
      </text>
      <text x="534" y="221" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        仅含版本号的低相关噪声
      </text>

      <text x="524" y="254" fill={ok} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        补全 + BM25 + 重排累计降 67%
      </text>

      <line x1="708" y1="146" x2="726" y2="146" stroke={ok} strokeWidth="1.8" markerEnd={`url(#${arrOk})`} />

      {/* Col 4: Cited Generation (Consumes Step 1's page/bbox) */}
      <rect x="730" y="16" width="174" height="260" rx="14" fill="var(--color-bg-nested)" />
      <rect x="742" y="28" width="150" height="21" rx="9" fill={okSoft} />
      <text x="817" y="42" textAnchor="middle" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        ④ 生成与第 1 步坐标溯源
      </text>

      <rect x="742" y="60" width="150" height="92" rx="9" fill="var(--color-bg-surface)" />
      <text x="752" y="80" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        Top-5 证据拼入 Prompt
      </text>
      <text x="752" y="102" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        约束模型仅据实作答，
      </text>
      <text x="752" y="120" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        附带第 1 步解析记录的
      </text>
      <text x="752" y="138" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        文档名、页码与 bbox 高亮
      </text>

      <rect x="742" y="164" width="150" height="102" rx="9" fill="var(--color-bg-surface)" />
      <text x="752" y="184" fill={accent} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        证据超窗兜底合成：
      </text>
      <text x="752" y="206" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        • compact：紧凑合并拟合
      </text>
      <text x="752" y="226" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        • tree_summarize：分层
      </text>
      <text x="752" y="244" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        递归归并输出完整答案
      </text>

      {/* Bottom Closure Note */}
      <rect x="16" y="290" width="888" height="50" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="319" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        全链路闭环：第 1 步记录的坐标用于此处溯源，第 2 步埋下的指针用于此处还原父块，第 3 步建好的双路索引用于此处混合召回。
      </text>
    </svg>
  );
}

/* ==========================================================================
   11.6 Architecture Boundaries & Open-Source Tool Mapping (920 × 418)
   ========================================================================== */
export function RagSelectionSvg() {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const signal = 'var(--color-signal)';
  const signalSoft = 'var(--color-signal-soft)';
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';

  return (
    <svg
      viewBox="0 0 920 418"
      className="h-auto w-full select-none"
      role="img"
      aria-label="三条检索路线选型边界与开源工具按四步阶段的对应关系图"
    >
      {/* Part 1: 3 Retrieval Routes */}
      <text x="16" y="22" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        1. 跳出向量分块的边界：按文档规模、跨页引用与变更频率选路（支持 A + B 两阶段组合）
      </text>

      {[
        {
          x: 16,
          badge: '路线 A · 混合检索 RAG',
          title: '海量静态文档',
          tone: accent,
          soft: accentSoft,
          l1: '数百~百万份手册、制度、FAQ',
          l2: '走完上述四步：解析→分块→索引→重排',
          l3: '低延迟低成本，跨页多跳推理偏弱',
        },
        {
          x: 316,
          badge: '路线 B · 无向量目录树',
          title: '超长强引用合同 / 财报',
          tone: warn,
          soft: warnSoft,
          l1: '数百页并购合同、招股书与年报',
          l2: 'PageIndex：JSON 目录树自主翻阅',
          l3: '多轮调用略慢，跨页引用准确率高',
        },
        {
          x: 616,
          badge: '路线 C · 零离线向量索引',
          title: '高频变更代码与日志（呼应第 10 章）',
          tone: cc,
          soft: ccSoft,
          l1: '活跃源码仓库与只追加会话日志',
          l2: 'Glob/Grep/Read · SQLite FTS5',
          l3: '零同步过期风险，始终读最新原文',
        },
      ].map((r) => (
        <g key={r.badge}>
          <rect x={r.x} y="34" width="288" height="148" rx="14" fill="var(--color-bg-nested)" />
          <rect x={r.x + 12} y="44" width="166" height="21" rx="9" fill={r.soft} />
          <text x={r.x + 95} y="58" textAnchor="middle" fill={r.tone} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x={r.x + 12} y="85" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <rect x={r.x + 12} y="95" width="264" height="76" rx="9" fill="var(--color-bg-surface)" />
          <text x={r.x + 22} y="114" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • 适用：{r.l1}
          </text>
          <text x={r.x + 22} y="135" fill={r.tone} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            • 方案：{r.l2}
          </text>
          <text x={r.x + 22} y="156" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            • 权衡：{r.l3}
          </text>
        </g>
      ))}

      {/* Part 2: Stage-to-Tool Mapping */}
      <text x="16" y="210" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        2. 主流开源工具回落到四步阶段中的职责分工（上下游协同，而非互相替代）
      </text>

      {[
        {
          y: 222,
          stage: '第 1 步 · 文档解析',
          tools: 'MinerU / Docling',
          desc: '复杂 PDF、扫描件与多办公格式还原为结构化 Markdown + 页码坐标',
          tone: signal,
          soft: signalSoft,
        },
        {
          y: 260,
          stage: '第 2~3 步 · 分块与编排',
          tools: 'LlamaIndex / LangChain',
          desc: '代码级组合父子分块、句子窗口、表格 IndexNode 与检索后处理流水线',
          tone: accent,
          soft: accentSoft,
        },
        {
          y: 298,
          stage: '全流程一体化平台',
          tools: 'RAGFlow（DeepDoc）',
          desc: '封装版面解析、体裁分块模板、混合重排与原 PDF 高亮溯源后台',
          tone: ok,
          soft: okSoft,
        },
        {
          y: 336,
          stage: '第 3~4 步 · 增强与精排',
          tools: 'Contextual Retrieval / BGE-Reranker',
          desc: '分别用于入库前上下文前缀补全与粗排 Top-50 之后的逐对精排',
          tone: warn,
          soft: warnSoft,
        },
        {
          y: 374,
          stage: '路线 B/C · 非向量方案',
          tools: 'PageIndex / Agentic Search / FTS5',
          desc: '分别覆盖超长强引用合同精读、活跃代码库实时检索与本地日志回溯',
          tone: cc,
          soft: ccSoft,
        },
      ].map((row) => (
        <g key={row.stage}>
          <rect x="16" y={row.y} width="888" height="32" rx="9" fill="var(--color-bg-nested)" />
          <rect x="24" y={row.y + 6} width="144" height="20" rx="7" fill={row.soft} />
          <text x="96" y={row.y + 19.5} textAnchor="middle" fill={row.tone} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
            {row.stage}
          </text>
          <text x="180" y={row.y + 20} fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={MONO}>
            {row.tools}
          </text>
          <text x="418" y={row.y + 20} fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {row.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}
