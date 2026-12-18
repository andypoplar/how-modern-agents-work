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
      aria-label="上下文排布与前缀缓存对照图：Claude Code 显式缓存断点与静态动态切分 vs DeepSeek Harness 自动前缀缓存固定第 0 条与末尾追加"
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
        前缀缓存基本原则：服务端从第 0 字节逐字比对，稳定内容固定在最左，每轮变化的内容全部追加在最右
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
        system 与 messages 各设一处 cache_control 断点，首轮锁定缓存有效期与关键请求头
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
        放在边界后，不影响静态缓存
      </text>

      <line x1="574" y1="138" x2="592" y2="138" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* CC Block 4: messages[] + Breakpoint 2 */}
      <rect x="598" y="104" width="290" height="68" rx="11" fill="var(--color-bg-surface)" stroke={cc} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="743" y="125" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        messages[] 对话与提醒
      </text>
      <text x="743" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        开头放 CLAUDE.md 与日期 · 对话与记忆向后追加
      </text>
      <text x="743" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        断点 ② 每轮随最新消息后移，下轮只算新增部分
      </text>
      <rect x="838" y="96" width="54" height="17" rx="8.5" fill={cc} />
      <text x="865" y="107.8" textAnchor="middle" fill="var(--color-bg-canvas)" fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        断点 ②
      </text>

      {/* CC Bottom Span Labels */}
      <rect x="30" y="182" width="336" height="22" rx="8" fill={okSoft} />
      <text x="198" y="196.5" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        稳定静态区（无自定义 MCP 可全局共享，接入后降为组织内共享）
      </text>
      <rect x="400" y="182" width="488" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="644" y="196.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        会话增长区（每次只在尾部追加，发送前统一规范化防止格式报错）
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
        依托服务端自动前缀缓存（无需手动设置断点），第 0 条固定不变，中途变更追加在末尾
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
        防插件加载顺序漂移
      </text>

      <line x1="174" y1="308" x2="192" y2="308" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* DSH Block 2: Node 0 System Locked */}
      <rect x="198" y="274" width="174" height="68" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="285" y="295" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        第 0 条 system（固定）
      </text>
      <text x="285" y="314" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        首轮写定后会话期内不修改
      </text>
      <text x="285" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        不放当前目录或时间等变量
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
        工作区文档 / 时间 / 引用文件与多轮消息
      </text>
      <text x="518" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        以独立消息向后追加，不改动第 0 条
      </text>

      <line x1="636" y1="308" x2="654" y2="308" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* DSH Block 4: Tail system patch */}
      <rect x="660" y="274" width="228" height="68" rx="11" fill={warnSoft} stroke={warn} strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="774" y="295" textAnchor="middle" fill={warn} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        末尾 system 补充消息
      </text>
      <text x="774" y="314" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        插件热增删只在末尾追加替代声明
      </text>
      <text x="774" y="330" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        等触发压缩时再统一合并回第 0 条
      </text>

      {/* DSH Bottom Span Labels */}
      <rect x="30" y="352" width="342" height="22" rx="8" fill={okSoft} />
      <text x="201" y="366.5" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        首轮固定前缀（服务端自动从第 0 字节复用 KV Cache）
      </text>
      <rect x="400" y="352" width="488" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="644" y="366.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        只追加增长区（即使第 10 轮热更新插件，前 9 轮缓存依旧完全命中）
      </text>
    </svg>
  );
}

/* ==========================================================================
   7.2 Progressive Context Compaction: CC 5-Level Pipeline vs DSH 4-Stage Plugins
   viewBox: 920 × 552 — Full L1~L5 + PTL recovery alongside DSH 4-stage pipeline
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
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const arrCC = `p02-l-cc-${uid}`;
  const arrDSH = `p02-l-dsh-${uid}`;

  const ccLevels = [
    {
      y: 96,
      h: 64,
      code: 'L1',
      title: '超大工具结果存文件（Tool Result Budget）',
      tag: '公开发布 · 0 费用',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '超 50,000 字符写入本地文件，上下文仅留路径与 2,000 字节预览',
      line2: '需要时用 Read 读取原文；持久化替换决策，恢复会话不破坏缓存',
    },
    {
      y: 174,
      h: 64,
      code: 'L2',
      title: '历史消息剪裁（History Snip）',
      tag: '仅内部版 · 0 费用',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '唯一配套独立工具、由模型决定裁剪旧历史的一级，隐藏发送视图',
      line2: '将释放量传入 L5 阈值公式扣减，避免旧 usage 虚高过早触发压缩',
    },
    {
      y: 252,
      h: 64,
      code: 'L3',
      title: '旧工具结果微压缩（Microcompact）',
      tag: '公开发布 · 分冷热',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: '冷缓存（超时失效）：直接改占位符留近 5 条；热缓存：发 cache_edits 删',
      line2: 'API 原生清理：工具清理至少 140K 才抵消重写费；闲置超 1h 清思考块',
    },
    {
      y: 330,
      h: 64,
      code: 'L4',
      title: '上下文局部折叠（Context Collapse）',
      tag: '仅内部版 · 可逆',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: '只读投影不改底层数组；后台算好暂存，约 90% 渐进提交、95% 阻塞',
      line2: '活跃时在约 93% 主动抑制 L5，避免全量摘要提前覆盖细粒度上下文',
    },
    {
      y: 408,
      h: 64,
      code: 'L5',
      title: '自动全量压缩（Autocompact）',
      tag: '公开发布 · 最后级',
      tagColor: cc,
      tagSoft: ccSoft,
      line1: '达有效窗口 − 13K 触发：优先复用本会话 summary.md，留末尾 10K~40K',
      line2: '无可用笔记再派生禁工具子代理写 9 段摘要；连续失败 3 次熔断停止',
    },
  ];

  const dshStages = [
    {
      y: 96,
      h: 76,
      code: '第 1 级',
      title: '写入前大结果存盘（spill-policy）',
      tag: '不破坏缓存',
      tagColor: ok,
      tagSoft: okSoft,
      line1: '写入历史前先扣提示预算，剩余预算头尾各留一半，完整原文存本地文件',
      line2: '支持 read / grep 按需读取；read 本身豁免，PTC 脚本仍拿完整原值',
      arrowLabel: '多轮累积达到容量阈值',
    },
    {
      y: 194,
      h: 70,
      code: '第 2 级',
      title: '容量阈值检查',
      tag: '未达阈值不改历史',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '触发阈值 = min(总窗口 × 80%, 总窗口 − 输出预留 − 65,536)',
      line2: '未达阈值不做修改；达到阈值、遇超限报错或切小窗口模型时启动压缩',
      arrowLabel: '先执行无模型费用插件',
    },
    {
      y: 286,
      h: 88,
      code: '第 3 级',
      title: '旧结果裁剪与旧图片替换',
      tag: '达标后跳过摘要',
      tagColor: warn,
      tagSoft: warnSoft,
      line1: 'tool-result-pruner：超 8,192 字符剪成前 4,096 + 后 1,024',
      line2: 'image-offload：图片超限时按时间替换最早旧图，不消耗正常重试配额',
      arrowLabel: '裁剪重测仍超容量阈值',
    },
    {
      y: 396,
      h: 76,
      code: '第 4 级',
      title: '全量摘要压缩（compaction-basic）',
      tag: '复用热缓存前缀',
      tagColor: dsh,
      tagSoft: dshSoft,
      line1: '默认留近 16% 原文且不拆工具对；发摘要前先写持久化锁防并发冲突',
      line2: '原样回放前缀写摘要命中热缓存，确认有效后写入摘要并释放锁',
      arrowLabel: '',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 552"
      className="h-auto w-full select-none"
      role="img"
      aria-label="渐进式上下文压缩架构图：左侧 Claude Code L1 到 L5 五级压缩流程与 PTL 应急恢复，右侧 DeepSeek Harness 四级分层插件压缩流水线"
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
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        渐进式压缩原则：L1～L3 零模型费用高频清理，L4～L5 优先可逆投影、最后不可逆全量替换，并全程保护前缀缓存
      </text>

      {/* ================================================================
          LEFT: Claude Code 5-Level Progressive Pipeline (L1 -> L5) + PTL
         ================================================================ */}
      <rect x="16" y="54" width="436" height="486" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="79" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        每次发请求前按顺序执行（L1 → L5）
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
            strokeDasharray={i === 1 || i === 3 ? '4 3' : undefined}
          />
          <rect x="40" y={lv.y + 9} width="28" height="17" rx="8.5" fill={ccSoft} />
          <text x="54" y={lv.y + 20.5} textAnchor="middle" fill={cc} fontSize="9" fontWeight="800" fontFamily={MONO}>
            {lv.code}
          </text>
          <text x="75" y={lv.y + 21} fill="var(--color-text-primary)" fontSize="10.1" fontWeight="800" fontFamily={FONT}>
            {lv.title}
          </text>
          <rect x="328" y={lv.y + 9} width="100" height="17" rx="8.5" fill={lv.tagSoft} />
          <text x="378" y={lv.y + 20.5} textAnchor="middle" fill={lv.tagColor} fontSize="8.3" fontWeight="700" fontFamily={FONT}>
            {lv.tag}
          </text>
          <text x="42" y={lv.y + 40} fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {lv.line1}
          </text>
          <text x="42" y={lv.y + 55} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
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

      {/* CC Bottom PTL Fallback Strip */}
      <rect x="30" y="484" width="408" height="44" rx="10" fill={dangerSoft} />
      <text x="42" y="502" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        五级之外 · API 返回 PTL（提示词超长）应急恢复（仅内部版 · 静默重试）
      </text>
      <text x="42" y="518" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        阶段 1 一次性提交 L4 剩余暂存折叠 → 空间仍不够再执行阶段 2 应急全量压缩
      </text>

      {/* ================================================================
          RIGHT: DeepSeek Harness 4-Stage Pluggable Pipeline
         ================================================================ */}
      <rect x="468" y="54" width="436" height="486" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="64" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="78.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="79" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        存盘 → 阈值 → 裁剪 → 摘要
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
          <text x="541" y={st.y + 22} fill="var(--color-text-primary)" fontSize="10.1" fontWeight="800" fontFamily={FONT}>
            {st.title}
          </text>
          <rect x="774" y={st.y + 10} width="106" height="17" rx="8.5" fill={st.tagSoft} />
          <text x="827" y={st.y + 21.5} textAnchor="middle" fill={st.tagColor} fontSize="8.2" fontWeight="700" fontFamily={FONT}>
            {st.tag}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 45 : 43)} fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {st.line1}
          </text>
          <text x="494" y={st.y + (st.h > 80 ? 67 : 60)} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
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

      {/* DSH Bottom Persistence Guarantee Strip */}
      <rect x="482" y="484" width="408" height="44" rx="10" fill={dshSoft} />
      <text x="494" y="502" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        底层日志与模型视图分离（追加式事件日志 + 活跃序号视图）
      </text>
      <text x="494" y="518" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        压缩仅更新模型发送视图，不删改历史日志；用户界面仍可完整回看全部原文
      </text>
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
      title: '复用本会话 summary.md',
      sub1: '开启会话笔记且内容非空时',
      sub2: '直接替代早期历史省去调用',
      hi: false,
    },
    {
      x: 248,
      w: 204,
      tag: '步骤 2 · 无笔记再调模型',
      title: '9 段模板两阶段摘要',
      sub1: '禁止调工具 · 先写分析草稿',
      sub2: '剥离草稿留结论 · 3 次熔断',
      hi: false,
    },
    {
      x: 476,
      w: 214,
      tag: '步骤 3 · 恢复上下文并清理',
      title: '重新注入关键文件与技能',
      sub1: '补回最近 5 文件与已激活技能',
      sub2: '再重置折叠与提示词分段缓存',
      hi: true,
    },
    {
      x: 714,
      w: 174,
      tag: '步骤 4 · 无缝继续执行',
      title: '保留近期末尾原文',
      sub1: '保留末尾 10K~40K 原文',
      sub2: '自动修正边界不拆工具对',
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
      sub2: '先请旧大模型代写摘要交接',
      hi: false,
    },
    {
      x: 248,
      w: 214,
      tag: '步骤 2 · 复用热缓存降成本',
      title: '原样回放前缀写摘要',
      sub1: '不另起新提示，末尾加一句指令',
      sub2: '直接命中热 KV Cache 省重算费',
      hi: true,
    },
    {
      x: 486,
      w: 204,
      tag: '步骤 3 · 安全提交日志',
      title: '持久化锁 + 追加替换标记',
      sub1: '先写锁防并发冲突与崩溃死锁',
      sub2: '只追加摘要范围，不删改旧行',
      hi: false,
    },
    {
      x: 714,
      w: 174,
      tag: '步骤 4 · 视图与日志分离',
      title: '模型精简 · 用户完整',
      sub1: '模型读摘要 + 近 16% 原文',
      sub2: '界面翻历史原文完整保留',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 346"
      className="h-auto w-full select-none"
      role="img"
      aria-label="全量摘要压缩机制对照图：Claude Code 优先复用会话笔记与重新注入最近文件 vs DeepSeek Harness 原样回放前缀命中热缓存与跨模型代写"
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
        优先复用后台会话笔记省调用，否则走两阶段 9 段模板，压缩后重新注入关键文件并重置旧缓存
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
        摘要请求原样回放前缀直接命中热缓存，切小窗口时由旧大模型代写，并完整保留历史原文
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
      badge: '问题 01',
      title: '怎么算清当前用量？',
      sub: '不额外调计数接口，省时间',
      ccLine1: '拿上次服务端返回的精确用量当底数',
      ccLine2: '只估算新加消息（约 4 字符算 1 Token）',
      dshLine1: '由 token-meter 统一测量当前占用',
      dshLine2: '前缀未变则沿用上次精确值，账单分开记',
    },
    {
      y: 186,
      badge: '问题 02',
      title: '怎么防止花超预算？',
      sub: '管住单次输出与整场总费用',
      ccLine1: '外层设总费用与轮次上限，压缩后扣已用',
      ccLine2: '开启限流默认申请 8K 输出，截断再升 64K',
      dshLine1: '提前触发压缩留余量，减少撞上限重发',
      dshLine2: '切小窗口模型时先请旧大模型压缩交接',
    },
    {
      y: 270,
      badge: '问题 03',
      title: '卡死或死循环怎么办？',
      sub: '及时中断超时工具与重复调用',
      ccLine1: '到总金额或轮次上限直接强制停止',
      ccLine2: '自动全量压缩连续失败 3 次即停止重试',
      dshLine1: '按工具声明限时取消（如抓网页 30 秒）',
      dshLine2: '相同参数连调第 3/5/8 次插入温和提醒',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="成本与异常处理对照图：怎么算清当前用量、怎么防止花超预算、卡死或死循环怎么办"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Cost Control Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill={dangerSoft} />
      <text x="460" y="33" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        除了省缓存和压缩，还要解决三件事：快速算清当前用量、限住单次与总花费、拦住超时卡死与重复死循环
      </text>

      {/* Column Headers */}
      <rect x="16" y="60" width="222" height="28" rx="10" fill={accentSoft} />
      <text x="127" y="78" textAnchor="middle" fill={accent} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        实际运行中的 3 个常见难题
      </text>

      <rect x="260" y="60" width="308" height="28" rx="10" fill={ccSoft} />
      <text x="414" y="78" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code 的做法
      </text>

      <rect x="596" y="60" width="308" height="28" rx="10" fill={dshSoft} />
      <text x="750" y="78" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness 的做法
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
