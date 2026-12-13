export type DeepChunkingSchemeId =
  | 'deep-hierarchical'
  | 'deep-window'
  | 'deep-indexnode'
  | 'deep-template';

export interface LlamaIndexDeepSvgProps {
  schemeId: DeepChunkingSchemeId;
}

export function LlamaIndexDeepSvg({ schemeId }: LlamaIndexDeepSvgProps) {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const success = 'var(--color-success)';
  const successSoft = 'var(--color-success-soft)';

  if (schemeId === 'deep-hierarchical') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="三层父子切分生产级 10,000 字多章节演练图"
      >
        {/* Band 1: Real Production Document */}
        <rect x={16} y={12} width={608} height={64} rx={16} fill="var(--color-bg-nested)" />
        <rect x={30} y={24} width={72} height={20} rx={8} fill={accentSoft} />
        <text x={66} y={37.5} textAnchor="middle" fontSize="9.8" fontWeight={700} fill={accent}>
          生产级原文
        </text>
        <text x={110} y={38} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          《企业差旅与报销制度.pdf》（约 10,000 字 · 共 5 章 20 节）
        </text>
        <text x={30} y={61} fontSize="10" fill="var(--color-text-secondary)">
          第 0 步先经 MinerU / Docling 转成带 # / ## 标题的 Markdown，再交给 HierarchicalNodeParser 切 3 层
        </text>

        {/* Band 2: Multi-Root Forest (5 Roots -> 20 Parents -> 80 Leaves) */}
        <rect x={16} y={88} width={608} height={284} rx={20} fill={accentSoft} fillOpacity={0.42} />
        <text x={30} y={110} fontSize="11.5" fontWeight={700} fill={accent}>
          切出来不是 1 个 root，而是「多棵树（森林）」：10,000 字 ÷ 2,000 字 = 5 个顶层大块
        </text>

        {/* Tier 1: 5 Top-level blocks */}
        <rect x={30} y={122} width={580} height={62} rx={12} fill="var(--color-bg-nested)" />
        <text x={42} y={139} fontSize="10" fontWeight={700} fill="var(--color-text-primary)">
          第 1 层 · 顶层大块（共 5 个 · ≤2048 字）
        </text>
        <text x={598} y={139} textAnchor="end" fontSize="9.5" fill="var(--color-text-secondary)">
          靠 # 章标题或空行切 · 存 Docstore
        </text>
        {[
          { x: 42, label: 'L1_01 交通', active: false },
          { x: 154, label: 'L1_02 餐饮', active: false },
          { x: 266, label: 'L1_03 住宿 ★', active: true },
          { x: 378, label: 'L1_04 补贴', active: false },
          { x: 490, label: 'L1_05 审批', active: false },
        ].map((b) => (
          <g key={b.label}>
            <rect
              x={b.x}
              y={148}
              width={104}
              height={26}
              rx={8}
              fill={b.active ? accent : 'var(--color-bg-surface)'}
            />
            <text
              x={b.x + 52}
              y={164.5}
              textAnchor="middle"
              fontSize="9.8"
              fontWeight={700}
              fill={b.active ? '#FFFFFF' : 'var(--color-text-secondary)'}
            >
              {b.label}
            </text>
          </g>
        ))}

        {/* Tier 2: 20 Mid-level blocks (showing L1_03's 4 children) */}
        <rect x={30} y={194} width={580} height={66} rx={12} fill="var(--color-bg-nested)" />
        <text x={42} y={211} fontSize="10" fontWeight={700} fill="var(--color-text-primary)">
          第 2 层 · 中块（5 章共 ~20 个 · ≤512 字，下图展开 L1_03「住宿」的 4 节）
        </text>
        <text x={598} y={211} textAnchor="end" fontSize="9.5" fill="var(--color-text-secondary)">
          靠 ## 节标题 / \n\n 空行切
        </text>
        {[
          { x: 42, label: 'L2_09 3.1 城市标准', active: false },
          { x: 182, label: 'L2_10 3.2 发票要求 ★', active: true },
          { x: 322, label: 'L2_11 3.3 超标审批', active: false },
          { x: 462, label: 'L2_12 3.4 报销时限', active: false },
        ].map((b) => (
          <g key={b.label}>
            <rect
              x={b.x}
              y={221}
              width={132}
              height={29}
              rx={8}
              fill={b.active ? accentSoft : 'var(--color-bg-surface)'}
              stroke={b.active ? accent : 'transparent'}
              strokeWidth={1.3}
            />
            <text
              x={b.x + 66}
              y={239}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={b.active ? 700 : 600}
              fill={b.active ? accent : 'var(--color-text-primary)'}
            >
              {b.label}
            </text>
          </g>
        ))}

        {/* Tier 3: 80 Leaf blocks (showing L2_10's 4 leaves) */}
        <rect x={30} y={270} width={580} height={60} rx={12} fill="var(--color-bg-nested)" />
        <text x={42} y={287} fontSize="10" fontWeight={700} fill={accent}>
          第 3 层 · 叶子块（20 节共 ~80 个 · ≤128 字，展开 L2_10 的 4 个叶子）
        </text>
        <text x={598} y={287} textAnchor="end" fontSize="9.5" fontWeight={700} fill={accent}>
          靠句号 。 切 · 仅此层算向量！
        </text>
        {[
          { x: 42, label: 'L3_37 专票抬头', hit: false },
          { x: 182, label: 'L3_38 遗失补办 ✓', hit: true },
          { x: 322, label: 'L3_39 电子发票 ✓', hit: true },
          { x: 462, label: 'L3_40 税率校验 ✓', hit: true },
        ].map((b) => (
          <g key={b.label}>
            <rect
              x={b.x}
              y={296}
              width={132}
              height={25}
              rx={7}
              fill={b.hit ? accentSoft : 'var(--color-bg-surface)'}
              stroke={b.hit ? accent : 'transparent'}
              strokeWidth={1.2}
            />
            <text
              x={b.x + 66}
              y={312}
              textAnchor="middle"
              fontSize="9.4"
              fontWeight={700}
              fill={b.hit ? accent : 'var(--color-text-secondary)'}
            >
              {b.label}
            </text>
          </g>
        ))}

        {/* Storage split bar */}
        <rect x={30} y={338} width={284} height={24} rx={8} fill="var(--color-bg-surface)" />
        <text x={172} y={353.5} textAnchor="middle" fontSize="9.5" fontWeight={600} fill="var(--color-text-primary)">
          Docstore（按 ID 查原文）：存全部 5+20+80 = 105 块
        </text>
        <rect x={326} y={338} width={284} height={24} rx={8} fill={accentSoft} />
        <text x={468} y={353.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
          VectorStore（向量库）：仅存 80 个叶子块
        </text>

        {/* Band 3: Why 3 Layers? 3 Real Query Merging Outcomes */}
        <rect x={16} y={384} width={608} height={264} rx={20} fill="var(--color-bg-nested)" />
        <text x={30} y={407} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          为什么非要切 3 层？看 3 种真实提问如何动态触发 AutoMerging（合并阈值 50%）
        </text>

        {/* Case A */}
        <rect x={30} y={420} width={580} height={68} rx={12} fill="var(--color-bg-surface)" />
        <rect x={42} y={431} width={66} height={19} rx={8} fill="var(--color-bg-nested)" />
        <text x={75} y={444} textAnchor="middle" fontSize="9.5" fontWeight={700} fill="var(--color-text-secondary)">
          场景 A · 窄问
        </text>
        <text x={116} y={444} fontSize="10.8" fontWeight={700} fill="var(--color-text-primary)">
          问：「北京每晚住宿报销上限是多少？」
        </text>
        <text x={42} y={464} fontSize="9.8" fill="var(--color-text-secondary)">
          仅命中 1 个叶子 L3_33（占 L2_09 的 1/4 = 25% &lt; 50%）
        </text>
        <rect x={410} y={451} width={188} height={24} rx={8} fill="var(--color-bg-nested)" />
        <text x={504} y={466.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill="var(--color-text-primary)">
          不合并 → 直接喂 128 字叶子（省 Token）
        </text>

        {/* Case B */}
        <rect x={30} y={496} width={580} height={68} rx={12} fill="var(--color-bg-surface)" />
        <rect x={42} y={507} width={66} height={19} rx={8} fill={accentSoft} />
        <text x={75} y={520} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
          场景 B · 跨句
        </text>
        <text x={116} y={520} fontSize="10.8" fontWeight={700} fill="var(--color-text-primary)">
          问：「住宿发票遗失怎么补办？电子发票和税率有什么要求？」
        </text>
        <text x={42} y={540} fontSize="9.8" fill="var(--color-text-secondary)">
          命中 L2_10 下 4 个叶子中的 3 个（75% ≥ 50%）
        </text>
        <rect x={386} y={527} width={212} height={24} rx={8} fill={accentSoft} />
        <text x={492} y={542.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
          合并 1 级 → 换出 512 字中块 L2_10 整节
        </text>

        {/* Case C */}
        <rect x={30} y={572} width={580} height={64} rx={12} fill="var(--color-bg-surface)" />
        <rect x={42} y={583} width={66} height={19} rx={8} fill={successSoft} />
        <text x={75} y={596} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          场景 C · 跨节
        </text>
        <text x={116} y={596} fontSize="10.8" fontWeight={700} fill="var(--color-text-primary)">
          问：「梳理一下住宿报销的标准、发票、超标审批全部规定」
        </text>
        <text x={42} y={616} fontSize="9.8" fill="var(--color-text-secondary)">
          L1_03 下 4 个中块命中 3 个（75% ≥ 50%）
        </text>
        <rect x={372} y={603} width={226} height={24} rx={8} fill={successSoft} />
        <text x={485} y={618.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          继续冒泡 → 换出 2048 字整章 L1_03！
        </text>
      </svg>
    );
  }

  if (schemeId === 'deep-window') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="单句窗口切分生产级演练图"
      >
        {/* Band 1: Splitting a multi-sentence section by punctuation */}
        <rect x={16} y={14} width={608} height={154} rx={20} fill="var(--color-bg-nested)" />
        <rect x={30} y={26} width={96} height={20} rx={8} fill={accentSoft} />
        <text x={78} y={39.5} textAnchor="middle" fontSize="9.8" fontWeight={700} fill={accent}>
          切法 · 按句号切
        </text>
        <text x={134} y={40} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          整篇 10,000 字按 。/！/？ 逐句切开（约 300 句 → 300 个 Node）
        </text>
        <text x={30} y={61} fontSize="10" fill="var(--color-text-secondary)">
          下图以《3.2 发票要求》里连续 9 句话、设 window_size = 3（前后各留 3 句）为例：
        </text>

        {/* Window highlight band behind S2..S8 */}
        <rect
          x={96}
          y={74}
          width={446}
          height={64}
          rx={12}
          fill={successSoft}
          stroke={success}
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        <text x={319} y={90} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
          Node #5 的 metadata.window（前 3 句 + 本句 + 后 3 句 = 共 7 句，屏蔽算向量）
        </text>

        {/* 9 sentence boxes S1..S9 */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, idx) => {
          const x = 32 + idx * 64;
          const isCenter = n === 5;
          const inWin = n >= 2 && n <= 8;
          return (
            <g key={n}>
              <rect
                x={x}
                y={99}
                width={56}
                height={30}
                rx={7}
                fill={isCenter ? accent : inWin ? 'var(--color-bg-surface)' : 'var(--color-bg-subtle)'}
              />
              <text
                x={x + 28}
                y={117.5}
                textAnchor="middle"
                fontSize="9.8"
                fontWeight={isCenter ? 700 : 600}
                fill={isCenter ? '#FFFFFF' : inWin ? 'var(--color-text-primary)' : 'var(--color-text-muted)'}
              >
                句 {n}
              </text>
              {idx < 8 && (
                <text x={x + 60} y={118} textAnchor="middle" fontSize="10" fontWeight={700} fill={danger}>
                  /
                </text>
              )}
            </g>
          );
        })}
        <text x={30} y={156} fontSize="9.6" fill="var(--color-text-secondary)">
          红色 / 表示按句号/问号/感叹号切开；每一句都独立建 1 个 Node，并提前把自己的前后各 3 句存进 metadata.window
        </text>

        {/* Band 2: Node Table + Cost Truth */}
        <rect x={16} y={180} width={608} height={224} rx={20} fill={accentSoft} fillOpacity={0.42} />
        <text x={30} y={203} fontSize="11.5" fontWeight={700} fill={accent}>
          入库数据结构：每个 Node 带「算向量的单句」与「喂模型的 7 句窗口」两张脸
        </text>

        {[
          {
            y: 215,
            id: 'Node #4',
            text: '专票须开具公司全称与税号。',
            win: '句1 + 句2 + 句3 + [句4] + 句5 + 句6 + 句7',
            hl: false,
          },
          {
            y: 253,
            id: 'Node #5 ★',
            text: '网约车电子行程单可作报销凭证。',
            win: '句2 + 句3 + 句4 + [句5] + 句6 + 句7 + 句8',
            hl: true,
          },
          {
            y: 291,
            id: 'Node #6',
            text: '行程单须附带对应电子普通发票。',
            win: '句3 + 句4 + 句5 + [句6] + 句7 + 句8 + 句9',
            hl: false,
          },
        ].map((row) => (
          <g key={row.id}>
            <rect
              x={30}
              y={row.y}
              width={580}
              height={32}
              rx={9}
              fill={row.hl ? 'var(--color-bg-nested)' : 'var(--color-bg-surface)'}
              stroke={row.hl ? accent : 'transparent'}
              strokeWidth={1.3}
            />
            <text x={42} y={row.y + 19.5} fontSize="10" fontWeight={700} fill={row.hl ? accent : 'var(--color-text-primary)'}>
              {row.id}
            </text>
            <text x={112} y={row.y + 19.5} fontSize="9.6" fill="var(--color-text-primary)">
              算向量: {row.text}
            </text>
            <text x={598} y={row.y + 19.5} textAnchor="end" fontSize="9.3" fill={row.hl ? success : 'var(--color-text-secondary)'}>
              window: {row.win}
            </text>
          </g>
        ))}

        {/* Cost Truth 2-col */}
        <rect x={30} y={334} width={284} height={58} rx={12} fill="var(--color-bg-nested)" />
        <text x={44} y={354} fontSize="10.2" fontWeight={700} fill={success}>
          问：每句都算向量，Embedding 费会涨 10 倍吗？
        </text>
        <text x={44} y={372} fontSize="9.4" fill="var(--color-text-secondary)">
          不会！Embedding 按总字数算：1 万字切 20 块或 300 句
        </text>
        <text x={44} y={385} fontSize="9.4" fill="var(--color-text-secondary)">
          总字数完全一样（window 被屏蔽不算向量）
        </text>

        <rect x={326} y={334} width={284} height={58} rx={12} fill="var(--color-bg-nested)" />
        <text x={340} y={354} fontSize="10.2" fontWeight={700} fill="var(--color-text-primary)">
          真正多花的是什么代价？
        </text>
        <text x={340} y={372} fontSize="9.4" fill="var(--color-text-secondary)">
          向量库里条目数变多（如 20 条 → 300 条，略增内存）
        </text>
        <text x={340} y={385} fontSize="9.4" fill="var(--color-text-secondary)">
          + 硬盘多存了重叠的 window 文本（存储极便宜）
        </text>

        {/* Band 3: Online Query Flow */}
        <rect x={16} y={416} width={608} height={230} rx={20} fill="var(--color-bg-nested)" />
        <text x={30} y={439} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          在线查询实录：单句精准命中 → MetadataReplacement 一键展开 7 句上下文
        </text>

        <rect x={30} y={452} width={580} height={42} rx={10} fill="var(--color-bg-surface)" />
        <text x={44} y={477} fontSize="10.5" fontWeight={700} fill="var(--color-text-primary)">
          ① 用户问：「打车没拿到纸质票，能直接拿滴滴电子行程单报销吗？」
        </text>

        <rect x={30} y={502} width={580} height={52} rx={10} fill={accentSoft} />
        <text x={44} y={522} fontSize="10.2" fontWeight={700} fill={accent}>
          ② 向量检索 300 个单句 → 精准命中 Node #5（score: 0.94，排第 #1）
        </text>
        <text x={44} y={541} fontSize="9.6" fill="var(--color-text-primary)">
          若只把 Node #5 的 1 句话喂给模型，会漏掉紧邻第 6 句的「必须附带电子普通发票」条件！
        </text>

        <rect x={30} y={562} width={580} height={70} rx={10} fill={successSoft} />
        <text x={44} y={582} fontSize="10.2" fontWeight={700} fill={success}>
          ③ MetadataReplacementPostProcessor 一键替换成 metadata.window（句 2 ~ 句 8）
        </text>
        <text x={44} y={601} fontSize="9.6" fill="var(--color-text-primary)">
          把连续 7 句完整送进 Prompt → 模型答出：「行程单可作凭证，但必须附带对应电子普通发票，且抬头税号须一致。」
        </text>
        <text x={44} y={619} fontSize="9.3" fill="var(--color-text-secondary)">
          对比三层父子块：只有 1 层结构、无需设合并阈值、调参极简（生产一般设 window_size = 3）
        </text>
      </svg>
    );
  }

  if (schemeId === 'deep-indexnode') {
    return (
      <svg
        viewBox="0 0 640 660"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="表格摘要索引 IndexNode 生产级分流演练图"
      >
        {/* Band 1: Mixed Document Two-Track Routing */}
        <rect x={16} y={14} width={608} height={152} rx={20} fill="var(--color-bg-nested)" />
        <text x={30} y={37} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          第 1 步 · 生产文档分流：正文走普通切分器，整张表格单独抽出来不切碎
        </text>
        <text x={30} y={56} fontSize="9.8" fill="var(--color-text-secondary)">
          MinerU / Docling 把 10,000 字《差旅制度.pdf》还原成 Markdown 后，先按元素类型分成两条轨道：
        </text>

        <rect x={30} y={70} width={276} height={82} rx={12} fill="var(--color-bg-surface)" />
        <text x={44} y={91} fontSize="10.8" fontWeight={700} fill="var(--color-text-primary)">
          轨道 A · 正文段落（占 85%）
        </text>
        <text x={44} y={110} fontSize="9.8" fill="var(--color-text-secondary)">
          规则条文、审批说明、报销流程等文字
        </text>
        <text x={44} y={131} fontSize="9.8" fontWeight={600} fill={accent}>
          → 送入「方案 01 父子切分」或「方案 02 单句窗口」
        </text>

        <rect x={322} y={70} width={288} height={82} rx={12} fill={accentSoft} stroke={accent} strokeWidth={1.2} />
        <text x={336} y={91} fontSize="10.8" fontWeight={700} fill={accent}>
          轨道 B · 复杂大表（占 15% · 如 36 行城市住宿表）
        </text>
        <text x={336} y={110} fontSize="9.8" fill="var(--color-text-primary)">
          绝不按字数/句号切碎，也不直接把表格拿去算向量
        </text>
        <text x={336} y={131} fontSize="9.8" fontWeight={700} fill={accent}>
          → 走 IndexNode：摘要建向量 + 原表整张存 Docstore
        </text>

        {/* Band 2: Dual-Body Storage */}
        <rect x={16} y={178} width={608} height={224} rx={20} fill={accentSoft} fillOpacity={0.42} />
        <text x={30} y={201} fontSize="11.5" fontWeight={700} fill={accent}>
          第 2 步 · 双体入库：自然语言摘要进向量库，完整 36 行原表进 Docstore
        </text>

        <rect x={30} y={214} width={262} height={172} rx={14} fill="var(--color-bg-nested)" />
        <rect x={44} y={226} width={156} height={20} rx={8} fill={accentSoft} />
        <text x={122} y={239.5} textAnchor="middle" fontSize="9.6" fontWeight={700} fill={accent}>
          VectorStore · IndexNode（算向量）
        </text>
        <text x={44} y={264} fontSize="9.8" fontWeight={700} fill="var(--color-text-primary)">
          轻量模型生成的自然语言摘要：
        </text>
        <text x={44} y={283} fontSize="9.6" fill="var(--color-text-secondary)">
          “本表列出全国 36 个重点城市（一/二/
        </text>
        <text x={44} y={299} fontSize="9.6" fill="var(--color-text-secondary)">
          三线）普通员工与总监级出差每晚住宿
        </text>
        <text x={44} y={315} fontSize="9.6" fill="var(--color-text-secondary)">
          报销上限、旺季上浮比例与特殊说明。”
        </text>
        <rect x={44} y={338} width={234} height={34} rx={8} fill={accentSoft} />
        <text x={161} y={359} textAnchor="middle" fontSize="10" fontWeight={700} fill={accent}>
          指针：index_id = "raw_tbl_03"
        </text>

        <text x={319} y={296} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={accent}>
          指针关联
        </text>
        <text x={319} y={312} textAnchor="middle" fontSize="14" fontWeight={700} fill={accent}>
          →
        </text>

        <rect x={346} y={214} width={264} height={172} rx={14} fill="var(--color-bg-surface)" />
        <rect x={360} y={226} width={166} height={20} rx={8} fill={successSoft} />
        <text x={443} y={239.5} textAnchor="middle" fontSize="9.6" fontWeight={700} fill={success}>
          Docstore · 完整原表（不算向量）
        </text>
        <text x={360} y={264} fontSize="9.5" fontWeight={700} fill="var(--color-text-primary)">
          id: "raw_tbl_03"
        </text>
        <text x={360} y={284} fontSize="9.2" fill="var(--color-text-secondary)">
          | 城市 | 员工上限 | 总监上限 | 旺季上浮 |
        </text>
        <text x={360} y={301} fontSize="9.2" fill="var(--color-text-secondary)">
          | 北京 | 650 元   | 950 元   | +20%     |
        </text>
        <text x={360} y={318} fontSize="9.2" fill="var(--color-text-secondary)">
          | 深圳 | 600 元   | 900 元   | +20%     |
        </text>
        <text x={360} y={335} fontSize="9.2" fill="var(--color-text-muted)">
          | ...  | 共 36 行完整保留，绝不切丢表头 |
        </text>
        <rect x={360} y={348} width={236} height={24} rx={7} fill={successSoft} />
        <text x={478} y={363.5} textAnchor="middle" fontSize="9.3" fontWeight={700} fill={success}>
          零表头丢失 · 零数字串列
        </text>

        {/* Band 3: Why It Beats Raw Table Chunking */}
        <rect x={16} y={414} width={608} height={232} rx={20} fill="var(--color-bg-nested)" />
        <text x={30} y={437} fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
          第 3 步 · 查询对比：用户问「7 月旺季去深圳出差，普通员工住宿上限多少？」
        </text>

        <rect x={30} y={450} width={580} height={74} rx={12} fill={dangerSoft} />
        <text x={44} y={471} fontSize="10.2" fontWeight={700} fill={danger}>
          ✗ 传统做法（把 36 行表直接切 3 块算向量）
        </text>
        <text x={44} y={491} fontSize="9.6" fill="var(--color-text-primary)">
          第 2 块里只有「| 深圳 | 600 | 900 | +20% |」——没有表头，既搜不到「住宿/旺季」语义，
        </text>
        <text x={44} y={508} fontSize="9.6" fill="var(--color-text-secondary)">
          即使侥幸召回，模型也不知道 600 和 900 哪一列是普通员工！
        </text>

        <rect x={30} y={534} width={580} height={96} rx={12} fill={successSoft} />
        <text x={44} y={555} fontSize="10.2" fontWeight={700} fill={success}>
          ✓ IndexNode + RecursiveRetriever（先搜摘要，再顺指针捞整表）
        </text>
        <text x={44} y={575} fontSize="9.6" fill="var(--color-text-primary)">
          1. 提问精准命中 IndexNode 自然语言摘要（同时包含「重点城市」「普通员工」「住宿上限」「旺季上浮」）
        </text>
        <text x={44} y={594} fontSize="9.6" fill="var(--color-text-primary)">
          2. RecursiveRetriever 自动按 index_id="raw_tbl_03" 从 Docstore 取出完整 36 行原表送进 Prompt
        </text>
        <text x={44} y={613} fontSize="9.6" fontWeight={700} fill={success}>
          3. 模型对照完整表头精确算出：600 × (1 + 20%) = 720 元/晚 ✓
        </text>
      </svg>
    );
  }

  /* deep-template */
  return (
    <svg
      viewBox="0 0 640 660"
      className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
      role="img"
      aria-label="4 类文档体裁模板切分输入与输出对照图"
    >
      {/* Top Banner */}
      <rect x={16} y={14} width={608} height={48} rx={14} fill={accentSoft} />
      <text x={30} y={34} fontSize="11.2" fontWeight={700} fill={accent}>
        先厘清边界：提取（Parsing）是把文档还原成可读结构；模板切分是按体裁决定下刀规则
      </text>
      <text x={30} y={52} fontSize="9.6" fill="var(--color-text-secondary)">
        RAGFlow 把这 4 类做成网页下拉模板（DeepDoc）；自建路线则是在 MinerU/Docling 提取后按体裁路由对应切分器
      </text>

      {[
        {
          y: 74,
          badge: '模板 01 · Laws 法律/制度',
          rule: '按 编 > 章 > 条 正则切',
          rawTitle: '原始长规章 / 合同文本',
          rawLine1: '第三章 违约责任 … 第十二条 若乙方逾期',
          rawLine2: '交付超 15 日，每日按总额千分之三支付…',
          outTitle: '模板切分产物（每块完整法条 + 路径头）',
          outLine1: '[第三章 违约责任 > 第十二条] 若乙方逾期',
          outLine2: '交付超 15 日…（绝不把单条法条拦腰劈断）',
        },
        {
          y: 218,
          badge: '模板 02 · Table 财务/Excel 表',
          rule: '按整行拆块 + 每块补表头',
          rawTitle: '超长 200 行财务报表 / 报价单',
          rawLine1: '| 型号 | 单价 | 质保 | … 第 1 行 ~ 第 200 行',
          rawLine2: '单块塞不下整张 200 行表，必须拆分入库',
          outTitle: '模板切分产物（每块自动复制表头或转键值对）',
          outLine1: 'Chunk #4：| 型号 | 单价 | 质保 | ← 自动补表头',
          outLine2: '| X-90 | 4800 | 3年 | …（或展开为 字段:值）',
        },
        {
          y: 362,
          badge: '模板 03 · Q&A 客服问答库',
          rule: '按问答对锁死不拆散',
          rawTitle: 'Excel / Word 里的 500 组标准问答',
          rawLine1: 'Q：企业账号如何开具增值税专用发票？',
          rawLine2: 'A：步骤 1 登录后台… 步骤 2~5（共 700 字）',
          outTitle: '模板切分产物（Q + 完整 A 绑死在同一块）',
          outLine1: '强制锁死一整组 Q + A 不切开，避免丢后半截步骤',
          outLine2: '建索引时重点给 Q 加权，优先命中用户标准问法',
        },
        {
          y: 506,
          badge: '模板 04 · Paper 学术论文',
          rule: '去双栏杂音 + 图表绑说明',
          rawTitle: '双栏 PDF 论文（含页眉页脚、公式、Fig.3）',
          rawLine1: '左栏 Method 与右栏 Fig.3 穿插，文末附 80 条',
          rawLine2: 'References，普通切法会切进大量无关引用',
          outTitle: '模板切分产物（按论文章节 + 图表绑 Caption）',
          outLine1: '剔除页眉页脚与参考文献噪声，按标准章节边界切',
          outLine2: '把图片 / 表格与它的 Caption 说明强制绑在同一块',
        },
      ].map((t) => (
        <g key={t.badge}>
          <rect x={16} y={t.y} width={608} height={134} rx={18} fill="var(--color-bg-nested)" />
          <rect x={30} y={t.y + 12} width={174} height={20} rx={8} fill={accentSoft} />
          <text x={117} y={t.y + 25.5} textAnchor="middle" fontSize="9.8" fontWeight={700} fill={accent}>
            {t.badge}
          </text>
          <rect x={464} y={t.y + 12} width={146} height={20} rx={10} fill={successSoft} />
          <text x={537} y={t.y + 25.5} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={success}>
            {t.rule}
          </text>

          <rect x={30} y={t.y + 42} width={270} height={78} rx={11} fill="var(--color-bg-surface)" />
          <text x={42} y={t.y + 61} fontSize="10" fontWeight={700} fill="var(--color-text-primary)">
            {t.rawTitle}
          </text>
          <text x={42} y={t.y + 81} fontSize="9.4" fill="var(--color-text-secondary)">
            {t.rawLine1}
          </text>
          <text x={42} y={t.y + 99} fontSize="9.4" fill="var(--color-text-secondary)">
            {t.rawLine2}
          </text>

          <text x={315} y={t.y + 85} textAnchor="middle" fontSize="12" fontWeight={700} fill={accent}>
            →
          </text>

          <rect x={330} y={t.y + 42} width={280} height={78} rx={11} fill={successSoft} />
          <text x={342} y={t.y + 61} fontSize="10" fontWeight={700} fill={success}>
            {t.outTitle}
          </text>
          <text x={342} y={t.y + 81} fontSize="9.4" fill="var(--color-text-primary)">
            {t.outLine1}
          </text>
          <text x={342} y={t.y + 99} fontSize="9.4" fill="var(--color-text-secondary)">
            {t.outLine2}
          </text>
        </g>
      ))}
    </svg>
  );
}
