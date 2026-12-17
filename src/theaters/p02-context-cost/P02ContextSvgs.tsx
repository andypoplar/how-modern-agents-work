import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   7.1 Context Layout & Prompt Cache Protection (CC vs DSH)
   viewBox: 920 × 396 — Static prefix vs dynamic tail in two aligned tracks
   ========================================================================== */
export function PromptCacheLayoutSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p02-pc-cc-${uid}`;
  const arrDSH = `p02-pc-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 396"
      className="h-auto w-full select-none"
      role="img"
      aria-label="上下文排布与前缀缓存对照图：Claude Code 显式缓存断点与静态动态切分 vs DeepSeek Harness 自动前缀缓存首条锁死与末尾补丁"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Core Principle Banner */}
      <rect x="16" y="10" width="888" height="36" rx="12" fill={okSoft} />
      <text x="460" y="32" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        前缀缓存铁律：服务端从第 0 字节逐字比对，稳定内容必须固定在最左，每轮变化的内容全部追加在最右
      </text>

      {/* ================================================================
          TRACK A: Claude Code (Explicit cache_control ① / ②)
         ================================================================ */}
      <rect x="16" y="58" width="888" height="158" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="70" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="84.5" textAnchor="middle" fill={cc} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="85" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        显式打两处 cache_control 断点，首轮锁死 1 小时缓存时长与请求头，回包哈希排查断裂原因
      </text>

      {/* CC Block 1: tools[] */}
      <rect x="30" y="104" width="144" height="68" rx="11" fill={ccSoft} />
      <text x="102" y="125" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        tools[] 工具定义
      </text>
      <text x="102" y="144" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        内置工具 + MCP 工具
      </text>
      <text x="102" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        会话内尽量不增删
      </text>

      <line x1="174" y1="138" x2="192" y2="138" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 2: system static + Breakpoint 1 */}
      <rect x="198" y="104" width="168" height="68" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.2" />
      <text x="282" y="125" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        system 静态段
      </text>
      <text x="282" y="144" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        核心身份指令与安全规则
      </text>
      <text x="282" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        全用户通用 · 跨会话不变
      </text>
      {/* Breakpoint 1 badge */}
      <rect x="320" y="96" width="54" height="17" rx="8.5" fill={cc} />
      <text x="347" y="107.8" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        断点 ①
      </text>

      {/* Static/Dynamic vertical divider */}
      <line x1="382" y1="102" x2="382" y2="176" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="366" y1="138" x2="394" y2="138" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 3: system dynamic */}
      <rect x="400" y="104" width="174" height="68" rx="11" fill="var(--color-bg-surface)" />
      <text x="487" y="125" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        system 动态段
      </text>
      <text x="487" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        输出风格 · 开场 Git 快照
      </text>
      <text x="487" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        切到边界后，不伤静态缓存
      </text>

      <line x1="574" y1="138" x2="592" y2="138" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 4: messages[] + Breakpoint 2 */}
      <rect x="598" y="104" width="290" height="68" rx="11" fill="var(--color-bg-surface)" stroke={cc} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="743" y="125" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        messages[] 对话与提醒
      </text>
      <text x="743" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        首条放 CLAUDE.md 与日期 · 对话与记忆向后追加
      </text>
      <text x="743" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        断点 ② 每轮跟最新回复后移，下轮只算新增部分
      </text>
      <rect x="838" y="96" width="54" height="17" rx="8.5" fill={cc} />
      <text x="865" y="107.8" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        断点 ②
      </text>

      {/* CC Bottom Span Labels */}
      <rect x="30" y="182" width="336" height="22" rx="8" fill={okSoft} />
      <text x="198" y="196.5" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        稳定静态区（开新会话 / 清空后仍可命中 50K~100K 基础前缀）
      </text>
      <rect x="400" y="182" width="488" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="644" y="196.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        会话增长区（每次只在尾部追加，发前统一清洗格式防止报 400）
      </text>

      {/* ================================================================
          TRACK B: DeepSeek Harness (Auto Prefix Cache + Node 0 Lock)
         ================================================================ */}
      <rect x="16" y="228" width="888" height="158" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="240" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="254.5" textAnchor="middle" fill={dsh} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="255" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        依托服务端自动前缀缓存（免手打断点），第 0 条写死不动，中途变更只追在对话末尾
      </text>

      {/* DSH Block 1: tools[] */}
      <rect x="30" y="274" width="144" height="68" rx="11" fill={dshSoft} />
      <text x="102" y="295" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        tools[] 工具定义
      </text>
      <text x="102" y="314" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        按配置固定排列顺序
      </text>
      <text x="102" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        防插件加载顺序飘移
      </text>

      <line x1="174" y1="308" x2="192" y2="308" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* DSH Block 2: Node 0 System Locked */}
      <rect x="198" y="274" width="174" height="68" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="285" y="295" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        第 0 条 system（锁死）
      </text>
      <text x="285" y="314" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        首轮写定后会话期不回改
      </text>
      <text x="285" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        禁放当前目录/时间等变量
      </text>

      {/* Divider */}
      <line x1="386" y1="272" x2="386" y2="346" stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="372" y1="308" x2="394" y2="308" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* DSH Block 3: Context Plugins & Conversation */}
      <rect x="400" y="274" width="236" height="68" rx="11" fill="var(--color-bg-surface)" />
      <text x="518" y="295" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        独立上下文 + 对话历史
      </text>
      <text x="518" y="314" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        AGENTS.md / 时间 / @file 与多轮消息
      </text>
      <text x="518" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        以持久消息向后追加，不碰第 0 条
      </text>

      <line x1="636" y1="308" x2="654" y2="308" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* DSH Block 4: Tail system patch */}
      <rect x="660" y="274" width="228" height="68" rx="11" fill={warnSoft} stroke={warn} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="774" y="295" textAnchor="middle" fill={warn} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        末尾 system 增量补丁
      </text>
      <text x="774" y="314" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        插件热增删只在末尾发替代通知
      </text>
      <text x="774" y="330" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        等触发压缩时再统一合并回第 0 条
      </text>

      {/* DSH Bottom Span Labels */}
      <rect x="30" y="352" width="342" height="22" rx="8" fill={okSoft} />
      <text x="201" y="366.5" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        首轮锁死前缀（服务端自动从第 0 字节复用 KV Cache）
      </text>
      <rect x="400" y="352" width="488" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="644" y="366.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        只追加增长区（即使第 10 轮热更新插件，前 9 轮缓存依旧一字节未动）
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.2 Progressive Context Compaction: CC 5-Level Pipeline vs DSH 4-Stage Plugins
   viewBox: 920 × 496 — Full explicit L1~L5 ladder alongside DSH 4-stage pipeline
   ========================================================================== */
export function ProgressiveCompactionSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const arrCC = `p02-l-cc-${uid}`;
  const arrDSH = `p02-l-dsh-${uid}`;

  const ccLevels = [
    {
      y: 96,
      h: 64,
      code: 'L1',
      title: '超大工具输出存磁盘（Tool Result Budget）',
      tag: '纯本地 · 0 费用',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '单条输出超 50,000 字符写入本地文件，上下文仅留路径与 2KB 预览',
      line2: '持久化替换决策，确保跨轮次与重启恢复时占位文本字节完全一致',
    },
    {
      y: 174,
      h: 64,
      code: 'L2',
      title: '历史消息剪裁（History Snip）',
      tag: '精准剥离 · 0 费用',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '按模型自主选出的无用探索 ID 或用户 /force-snip 边界移除旧消息',
      line2: '把释放的估算 Token 传给 L5 扣减，避免旧 usage 导致全量摘要过早触发',
    },
    {
      y: 252,
      h: 64,
      code: 'L3',
      title: '旧工具结果微压缩（Microcompact）',
      tag: '冷热双路径',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: '缓存过期（>60分钟）本地清成占位留近 5 条；仍热则发服务端指令就地删',
      line2: '热删指令后续原位重发护缓存；API 端清理设 140K 下限避免重算缓存划不来',
    },
    {
      y: 330,
      h: 64,
      code: 'L4',
      title: '局部区间折叠（Context Collapse）',
      tag: '只读视图 · 不改原文',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: '后台按区间预生成短摘要暂存，~90% 水位渐进提交、~95% 阻塞补做',
      line2: '在 ~93% 主动抑制 L5 防止过早全量摘要；遇 413 超限时一次性全量提交',
    },
    {
      y: 408,
      h: 64,
      code: 'L5',
      title: '自动全量压缩（Autocompact）',
      tag: '最后兜底',
      tagColor: cc,
      tagSoft: ccSoft,
      line1: '5a 优先复用本会话工作笔记 summary.md（免调模型），保留尾部 10K~40K',
      line2: '5b 无笔记再调子代理写 9 段模板摘要（3 次失败熔断）并重新注入近 5 文件',
    },
  ];

  const dshStages = [
    {
      y: 96,
      h: 76,
      code: '第 1 级',
      title: '入日志前存磁盘（头尾截断存盘）',
      tag: '入库前拦截 · 0 缓存损伤',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '工具返回进历史前扣除提示开销，精准留头 50% + 尾 50% 关键线索',
      line2: '完整原文存磁盘供 read / grep 回查（read 豁免防循环存盘，脚本拿原值）',
      arrowLabel: '多轮累积达到容量阈值',
    },
    {
      y: 194,
      h: 70,
      code: '第 2 级',
      title: '统一容量阈值检查（Token 计量）',
      tag: '平时不动保缓存',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '触发线 = min(窗口 × 80%, 窗口 − 输出预留 − 65,536)',
      line2: '未达阈值一字不动；触线、遇超限报错或切小窗口模型时启动压缩',
      arrowLabel: '先跑零模型费用插件',
    },
    {
      y: 286,
      h: 88,
      code: '第 3 级',
      title: '零模型费裁剪（老工具 + 老图片）',
      tag: '达标免调摘要',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: '工具裁剪：只扫发给模型的活跃结果，超 8,192 字剪为前 4,096 + 后 1,024',
      line2: '图片卸载：图片超限时按时间卸载最老 K 张换路径占位，不扣正常重试次数',
      arrowLabel: '剪完重测仍超容量阈值',
    },
    {
      y: 396,
      h: 76,
      code: '第 4 级',
      title: '兜底全量摘要（复用热缓存）',
      tag: '复用热缓存写摘要',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '保留近期约 16% 原文且绝不劈开工具调用配对，先写持久锁防崩溃死锁',
      line2: '原样回放前缀命中热缓存写摘要，只追加替换区间，前端原文一字不丢',
      arrowLabel: '',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 496"
      className="h-auto w-full select-none"
      role="img"
      aria-label="渐进式上下文压缩架构图：左侧 Claude Code L1 到 L5 五级压缩流水线，右侧 DeepSeek Harness 四级分层插件压缩流水线"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Strategy Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        渐进式压缩铁律：每一级都比前一级更重——先免费存盘与局部裁剪，尽量不动前缀缓存，实在装不下才调模型全量摘要
      </text>

      {/* ================================================================
          LEFT: Claude Code 5-Level Progressive Pipeline (L1 -> L5)
         ================================================================ */}
      <rect x="16" y="54" width="436" height="430" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        请求前集中式 5 级压缩流水线（L1 → L5）
      </text>

      {ccLevels.map((lv, i) => (
        <g key={lv.code}>
          <rect
            x="30"
            y={lv.y}
            width="408"
            height={lv.h}
            rx="11"
            fill="var(--color-bg-surface)"
            stroke={i === 2 || i === 3 ? cc : 'none'}
            strokeWidth="1"
            strokeDasharray={i === 3 ? '4 3' : undefined}
          />
          <rect x="40" y={lv.y + 9} width="28" height="17" rx="8.5" fill={ccSoft} />
          <text x="54" y={lv.y + 20.5} textAnchor="middle" fill={cc} fontSize="9" fontWeight="800" fontFamily={MONO}>
            {lv.code}
          </text>
          <text x="75" y={lv.y + 21} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {lv.title}
          </text>
          <rect x="334" y={lv.y + 9} width="94" height="17" rx="8.5" fill={lv.tagSoft} />
          <text x="381" y={lv.y + 20.5} textAnchor="middle" fill={lv.tagColor} fontSize="8.4" fontWeight="700" fontFamily={FONT}>
            {lv.tag}
          </text>
          <text x="42" y={lv.y + 40} fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {lv.line1}
          </text>
          <text x="42" y={lv.y + 55} fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {lv.line2}
          </text>
          {i < ccLevels.length - 1 && (
            <line
              x1="234"
              y1={lv.y + lv.h}
              x2="234"
              y2={ccLevels[i + 1].y - 3}
              stroke={cc}
              strokeWidth="1.5"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* ================================================================
          RIGHT: DeepSeek Harness 4-Stage Pluggable Pipeline
         ================================================================ */}
      <rect x="468" y="54" width="436" height="430" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="64" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="78.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        4 级分层插件压缩流水线
      </text>

      {dshStages.map((st, i) => (
        <g key={st.code}>
          <rect
            x="482"
            y={st.y}
            width="408"
            height={st.h}
            rx="11"
            fill="var(--color-bg-surface)"
            stroke={i === 2 ? dsh : 'none'}
            strokeWidth="1"
          />
          <rect x="492" y={st.y + 10} width="42" height="17" rx="8.5" fill={dshSoft} />
          <text x="513" y={st.y + 21.5} textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {st.code}
          </text>
          <text x="541" y={st.y + 22} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {st.title}
          </text>
          <rect x="774" y={st.y + 10} width="106" height="17" rx="8.5" fill={st.tagSoft} />
          <text x="827" y={st.y + 21.5} textAnchor="middle" fill={st.tagColor} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
            {st.tag}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 45 : 43)} fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {st.line1}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 67 : 60)} fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {st.line2}
          </text>
          {i < dshStages.length - 1 && (
            <>
              <line
                x1="686"
                y1={st.y + st.h}
                x2="686"
                y2={dshStages[i + 1].y - 3}
                stroke={dsh}
                strokeWidth="1.5"
                markerEnd={`url(#${arrDSH})`}
              />
              <text x="696" y={st.y + st.h + 14} fill="var(--color-text-muted)" fontSize="8.6" fontWeight="600" fontFamily={FONT}>
                {st.arrowLabel}
              </text>
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   7.3 Summary Compaction: Saving Cost & Preventing Amnesia (920 × 346)
   ========================================================================== */
export function SummaryMechanicsSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p02-sm-cc-${uid}`;
  const arrDSH = `p02-sm-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 优先免调模型',
      title: '复用会话笔记 summary.md',
      sub1: '读取后台维护的工作笔记',
      sub2: '已有内容直接替代早期历史',
      hi: false,
    },
    {
      x: 248,
      w: 204,
      tag: '步骤 2 · 无笔记再兜底',
      title: '9 段结构化模板写摘要',
      sub1: '禁调工具 · 原字保留关键约束',
      sub2: '连续失败 3 次自动熔断止损',
      hi: false,
    },
    {
      x: 476,
      w: 214,
      tag: '步骤 3 · 防止压后失忆',
      title: '重新注入关键文件与技能',
      sub1: '取回最近 5 个文件（≤5K/个）',
      sub2: '恢复已激活技能与计划状态',
      hi: true,
    },
    {
      x: 714,
      w: 174,
      tag: '步骤 4 · 无缝继续执行',
      title: '保留近期尾部原文',
      sub1: '留尾部 10K~40K 原文',
      sub2: '不劈开工具调用配对',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 切模型保护',
      title: '大窗口切小窗口防溢出',
      sub1: '若新小模型装不下长历史',
      sub2: '先由旧大模型代写摘要再交接',
      hi: false,
    },
    {
      x: 248,
      w: 214,
      tag: '步骤 2 · 复用热缓存省钱',
      title: '原样回放前缀写摘要',
      sub1: '不另起新提示，末尾加一句指令',
      sub2: '直接命中热 KV Cache 省重算费',
      hi: true,
    },
    {
      x: 486,
      w: 204,
      tag: '步骤 3 · 安全提交日志',
      title: '持久锁 + 追加替换标记',
      sub1: '先写锁防并发冲突与崩溃死锁',
      sub2: '只追加摘要范围，不删改旧行',
      hi: false,
    },
    {
      x: 714,
      w: 174,
      tag: '步骤 4 · 上下文与历史分离',
      title: '模型精简 · 用户完整',
      sub1: '模型读摘要 + 近 16% 原文',
      sub2: '界面翻历史原文一字不丢',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 346"
      className="h-auto w-full select-none"
      role="img"
      aria-label="全量摘要压缩机制对照图：Claude Code 优先复用笔记与重新注入最近文件 vs DeepSeek Harness 原样回放前缀命中热缓存与跨模型代写"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Track A: Claude Code */}
      <rect x="16" y="10" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="36.5" textAnchor="middle" fill={cc} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="37" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        先复用后台会话笔记省调用，再按 9 段模板兜底，压缩后重新注入最近读过的文件和技能
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="56"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="76" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="96" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="117" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="134" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="103"
              x2={ccSteps[i + 1].x - 5}
              y2="103"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="180" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="192" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="206.5" textAnchor="middle" fill={dsh} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="207" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        摘要请求原样回放前缀直接命中热缓存，跨模型切小窗时由旧大模型代写，并完整保留历史原文
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="226"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="246" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="266" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="287" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="304" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="273"
              x2={dshSteps[i + 1].x - 5}
              y2="273"
              stroke={dsh}
              strokeWidth="1.6"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   7.4 Budget Caps, Output Throttling & Loop Guards (920 × 356)
   ========================================================================== */
export function CostGuardsSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const arrMuted = `p02-cg-m-${uid}`;

  const rows = [
    {
      y: 102,
      badge: '防线 01',
      title: '零额外调用估算 Token',
      sub: '省去专门的计费接口延迟',
      ccLine1: '以上一条服务端精确 usage 作为基准锚点',
      ccLine2: '仅对新增的几条尾部消息按字符估算（误差 <5%）',
      dshLine1: '统一计量服务回放会话日志算总量与逐条用量',
      dshLine2: '压缩触发、前端进度条与统计共用同一口径',
    },
    {
      y: 186,
      badge: '防线 02',
      title: '预算、轮次与输出上限',
      sub: '兜住单次与整轮总花费',
      ccLine1: '外层实时核对金额（maxBudgetUsd）与轮次上限',
      ccLine2: '压缩时结转已用预算；输出默认 8K，截断才升 64K',
      dshLine1: '统一按 min(窗口 80%, 窗口−输出−64K) 控容量',
      dshLine2: '切小模型前先按新窗口检查容量，失败回退不丢输入',
    },
    {
      y: 270,
      badge: '防线 03',
      title: '慢工具超时与防空转',
      sub: '叫停卡死任务与死循环',
      ccLine1: '靠外层总预算与轮次上限兜住失控循环',
      ccLine2: '自动全量压缩连续失败 3 次直接熔断止损',
      dshLine1: '对声明时限的工具设协作超时，到期报明确错误',
      dshLine2: '连续 3/5/8 次相同参数调用温和提醒换思路',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="成本控制与防空转三道防线对照图：零额外调用估算 Token、预算与输出节流、慢工具超时与防重复空转"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Cost Control Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill={dangerSoft} />
      <text x="460" y="33" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        成本兜底：不花额外接口算 Token、不盲目预留过大输出上限、外层设预算硬上限、内层防慢工具与死循环空转
      </text>

      {/* Column Headers */}
      <rect x="16" y="60" width="222" height="28" rx="10" fill={accentSoft} />
      <text x="127" y="78" textAnchor="middle" fill={accent} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        成本与防空转防线
      </text>

      <rect x="260" y="60" width="308" height="28" rx="10" fill={ccSoft} />
      <text x="414" y="78" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code（外层硬上限 + 输出节流）
      </text>

      <rect x="596" y="60" width="308" height="28" rx="10" fill={dshSoft} />
      <text x="750" y="78" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness（统一计量 + 工具守卫）
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Guard Node */}
          <rect x="16" y={r.y} width="222" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 11} width="48" height="18" rx="9" fill={accentSoft} />
          <text x="52" y={r.y + 23.5} textAnchor="middle" fill={accent} fontSize="9" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="84" y={r.y + 24} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <text x="28" y={r.y + 52} fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
            {r.sub}
          </text>

          {/* Arrow -> Parallel Implementations */}
          <line x1="238" y1={r.y + 36} x2="255" y2={r.y + 36} stroke="var(--color-text-muted)" strokeWidth="1.5" markerEnd={`url(#${arrMuted})`} />

          {/* Claude Code */}
          <rect x="260" y={r.y} width="308" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="260" y={r.y} width="4" height="72" rx="2" fill={cc} />
          <text x="276" y={r.y + 30} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="276" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.ccLine2}
          </text>

          {/* VS */}
          <text x="582" y={r.y + 40} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            vs
          </text>

          {/* DeepSeek Harness */}
          <rect x="596" y={r.y} width="308" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="596" y={r.y} width="4" height="72" rx="2" fill={dsh} />
          <text x="612" y={r.y + 30} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.dshLine1}
          </text>
          <text x="612" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.dshLine2}
          </text>
        </g>
      ))}
    </svg>
  );
}
