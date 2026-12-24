import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   6.1 Claude Code Main Loop: Minimal Two-Tone (Warm Neutral + Claude Terracotta)
   viewBox: 920 × 456 — Clear 2-layer architecture + single uncluttered loop ring
   ========================================================================== */
export function ClaudeCodeLoopSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const bgNested = 'var(--color-bg-nested)';
  const bgSurface = 'var(--color-bg-surface)';
  const bgSubtle = 'var(--color-bg-subtle)';
  const ink = 'var(--color-text-primary)';
  const ink2 = 'var(--color-text-secondary)';
  const muted = 'var(--color-text-muted)';
  const border = 'var(--color-border-strong)';

  const arrCC = `p01-cc-m-${uid}`;
  const arrInk = `p01-cc-i-${uid}`;
  const arrMuted = `p01-cc-u-${uid}`;

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Claude Code 主循环架构图：外层 QueryEngine 或直接调用内层 query() 异步生成器，经准备上下文、流式调模型与并发执行工具、有工具继续与无工具结束前检查两分支，最终退出返回"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrInk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ink} />
        </marker>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
      </defs>

      {/* ================================================================
          TOP LAYER: Outer Shell (QueryEngine) vs Direct Callers (REPL / Subagents)
         ================================================================ */}
      {/* Left: QueryEngine Outer Shell */}
      <rect x="16" y="8" width="574" height="84" rx="14" fill={bgNested} />
      <rect x="28" y="16" width="136" height="20" rx="10" fill={bgSubtle} />
      <text x="96" y="29.5" textAnchor="middle" fill={ink} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        外层 · QueryEngine.ts
      </text>
      <text x="174" y="29.5" fill={ink2} fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        SDK / 批处理脚本模式使用 · 负责保存跨轮历史与会话日志
      </text>

      {/* 3 Compact Steps inside QueryEngine */}
      <rect x="28" y="44" width="164" height="38" rx="8" fill={bgSurface} />
      <text x="110" y="59.5" textAnchor="middle" fill={ink} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        1. 解析输入与本地命令
      </text>
      <text x="110" y="73.5" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        本地命令直接返回，不调模型
      </text>

      <line x1="192" y1="63" x2="206" y2="63" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />

      <rect x="212" y="44" width="156" height="38" rx="8" fill={bgSurface} />
      <text x="290" y="59.5" textAnchor="middle" fill={ink} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        2. 先保存用户输入
      </text>
      <text x="290" y="73.5" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        调模型前写 JSONL 防丢失
      </text>

      <line x1="368" y1="63" x2="382" y2="63" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />

      <rect x="388" y="44" width="190" height="38" rx="8" fill={ccSoft} />
      <text x="483" y="59.5" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        3. 接收事件流与超限停止
      </text>
      <text x="483" y="73.5" textAnchor="middle" fill={ink2} fontSize="8.8" fontFamily={FONT}>
        超预算或取消时 return 停止内层
      </text>

      {/* Right: Direct Callers */}
      <rect x="606" y="8" width="298" height="84" rx="14" fill={bgNested} stroke={border} strokeWidth="1" strokeDasharray="4 3" />
      <rect x="618" y="16" width="76" height="20" rx="10" fill={bgSubtle} />
      <text x="656" y="29.5" textAnchor="middle" fill={ink} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        直接调用
      </text>
      <text x="704" y="29.5" fill={muted} fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        不经外层 QueryEngine
      </text>

      <rect x="618" y="44" width="274" height="38" rx="8" fill={bgSurface} />
      <text x="755" y="59.5" textAnchor="middle" fill={ink} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        命令行交互界面 · 子 Agent
      </text>
      <text x="755" y="73.5" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        直接用 for await 读取内层 query() 输出
      </text>

      {/* Connectors from Top Layer into Inner Engine */}
      <line x1="483" y1="92" x2="483" y2="118" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <text x="493" y="110" fill={cc} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        yield 逐条传出事件 ⇅ return 同步结束
      </text>

      <line x1="755" y1="92" x2="755" y2="118" stroke={muted} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrMuted})`} />
      <text x="765" y="110" fill={ink2} fontSize="9.2" fontWeight="600" fontFamily={FONT}>
        直接调用 query()
      </text>

      {/* ================================================================
          CORE CONTAINER: query.ts (Unified AsyncGenerator Main Loop)
         ================================================================ */}
      <rect x="16" y="124" width="888" height="322" rx="16" fill={bgNested} />

      {/* Header Row of query.ts */}
      <rect x="32" y="136" width="116" height="22" rx="11" fill={ccSoft} />
      <text x="90" y="150.5" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={MONO}>
        内层 · query.ts
      </text>
      <text x="158" y="151" fill={ink} fontSize="10.6" fontWeight="700" fontFamily={FONT}>
        async function* while (true) · 用统一 State 保存跨轮状态
      </text>

      {/* Loop-External Once-Per-Turn Memory Prefetch Pill */}
      <rect x="642" y="136" width="246" height="22" rx="11" fill={bgSurface} />
      <text x="765" y="150.5" textAnchor="middle" fill={ink2} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        进循环前查 1 次：后台找相关记忆（不等待）
      </text>

      {/* ================================================================
          INNER LOOP RING: while (true)
         ================================================================ */}
      <rect x="32" y="168" width="724" height="264" rx="14" fill={bgSurface} stroke={cc} strokeWidth="1.2" strokeDasharray="5 4" />

      {/* STEP 01: Context Projection & Compaction */}
      <rect x="46" y="216" width="156" height="154" rx="12" fill={bgNested} />
      <text x="124" y="236" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        STEP 01
      </text>
      <text x="124" y="255" textAnchor="middle" fill={ink} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        准备本轮上下文
      </text>
      <line x1="62" y1="266" x2="186" y2="266" stroke={border} strokeWidth="0.8" />
      <text x="124" y="287" textAnchor="middle" fill={ink2} fontSize="9.5" fontFamily={FONT}>
        只取上次压缩后的历史
      </text>
      <text x="124" y="308" textAnchor="middle" fill={ink2} fontSize="9.5" fontFamily={FONT}>
        5 级压缩 + 长度上限检查
      </text>
      <text x="124" y="329" textAnchor="middle" fill={ink2} fontSize="9.5" fontFamily={FONT}>
        并行查找相关技能与工具
      </text>
      <text x="124" y="352" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        释放旧工具大结果省内存
      </text>

      {/* Arrow: Step 01 -> Step 02 */}
      <line x1="202" y1="293" x2="224" y2="293" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />

      {/* STEP 02: Streaming Model Call + StreamingToolExecutor (Hero Card) */}
      <rect x="230" y="208" width="208" height="170" rx="12" fill={bgNested} stroke={cc} strokeWidth="1.5" />
      <text x="334" y="228" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        STEP 02 · 流式调模型
      </text>
      <text x="334" y="247" textAnchor="middle" fill={ink} fontSize="11.4" fontWeight="800" fontFamily={FONT}>
        边吐字边并发跑安全工具
      </text>

      <rect x="242" y="259" width="184" height="48" rx="8" fill={ccSoft} />
      <text x="334" y="277" textAnchor="middle" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        StreamingToolExecutor
      </text>
      <text x="334" y="295" textAnchor="middle" fill={ink2} fontSize="9.1" fontFamily={FONT}>
        只读工具并行 · 写操作单独排队
      </text>

      <rect x="242" y="315" width="184" height="50" rx="8" fill={bgSurface} />
      <text x="334" y="334" textAnchor="middle" fill={ink} fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        可恢复错误先留住，不立刻报错
      </text>
      <text x="334" y="352" textAnchor="middle" fill={muted} fontSize="8.9" fontFamily={FONT}>
        高负载切备用模型，先撤回半截输出
      </text>

      {/* Split from Step 02 -> Branch A (Has tool_use) */}
      <path d="M 438 252 L 468 252 L 468 242 L 496 242" fill="none" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <text x="468" y="232" textAnchor="middle" fill={cc} fontSize="9" fontWeight="800" fontFamily={FONT}>
        有 tool_use
      </text>

      {/* STEP 03A: Tool Branch -> Next Turn */}
      <rect x="502" y="204" width="238" height="80" rx="12" fill={bgNested} />
      <text x="621" y="222" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        STEP 03A · 工具分支（next_turn）
      </text>
      <text x="621" y="241" textAnchor="middle" fill={ink} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        按原序收齐全部 tool_result
      </text>
      <text x="621" y="258" textAnchor="middle" fill={ink2} fontSize="9.2" fontFamily={FONT}>
        再注入中途排队消息、记忆与附件
      </text>
      <text x="621" y="274" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        刷新工具 · 未超 maxTurns 则推进轮次
      </text>

      {/* Primary Loop-Back Rail (Top): 03A -> 01 */}
      <path d="M 621 204 L 621 186 L 124 186 L 124 210" fill="none" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <rect x="278" y="177" width="194" height="18" rx="9" fill={bgNested} />
      <text x="375" y="189.5" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        有工具继续下一轮 · 更新 State
      </text>

      {/* Split from Step 02 -> Branch B (No tool_use) */}
      <path d="M 438 334 L 468 334 L 468 344 L 496 344" fill="none" stroke={ink2} strokeWidth="1.5" markerEnd={`url(#${arrInk})`} />
      <text x="468" y="361" textAnchor="middle" fill={ink2} fontSize="9" fontWeight="700" fontFamily={FONT}>
        无 tool_use
      </text>

      {/* STEP 03B: No-Tool Gate (6 Continue Sites) */}
      <rect x="502" y="298" width="238" height="88" rx="12" fill={bgNested} />
      <text x="621" y="316" textAnchor="middle" fill={ink2} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        STEP 03B · 结束前检查（其余 6 种继续条件）
      </text>
      <text x="621" y="335" textAnchor="middle" fill={ink} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        ① 自动恢复：超长压缩 / 截断续写
      </text>
      <text x="621" y="353" textAnchor="middle" fill={ink2} fontSize="9.4" fontFamily={FONT}>
        ② 结束验收：Stop Hook / 按预算继续
      </text>
      <text x="621" y="372" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        API 报错直接跳过 Hook，防死循环
      </text>

      {/* Secondary Loop-Back Rail (Bottom): 03B -> 01 */}
      <path d="M 621 386 L 621 412 L 124 412 L 124 376" fill="none" stroke={cc} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrCC})`} />
      <rect x="255" y="403" width="240" height="18" rx="9" fill={bgNested} />
      <text x="375" y="415.5" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        命中任一恢复或验收条件 → 回到 01 继续
      </text>

      {/* ================================================================
          EXIT OUTSIDE while (true): Terminal Return & Cleanup
         ================================================================ */}
      <line x1="740" y1="342" x2="782" y2="342" stroke={ink} strokeWidth="1.7" markerEnd={`url(#${arrInk})`} />
      <rect x="744" y="320" width="38" height="16" rx="8" fill={bgNested} />
      <text x="763" y="331" textAnchor="middle" fill={ink2} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        全通过
      </text>

      <rect x="788" y="280" width="100" height="124" rx="12" fill={bgSurface} />
      <text x="838" y="302" textAnchor="middle" fill={ink} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        STEP 04
      </text>
      <text x="838" y="321" textAnchor="middle" fill={ink} fontSize="11" fontWeight="800" fontFamily={FONT}>
        结束退出
      </text>
      <line x1="802" y1="331" x2="874" y2="331" stroke={border} strokeWidth="0.8" />
      <text x="838" y="350" textAnchor="middle" fill={ink2} fontSize="9.1" fontFamily={FONT}>
        10 类退出原因
      </text>
      <text x="838" y="368" textAnchor="middle" fill={ink2} fontSize="9" fontFamily={FONT}>
        finally 清理资源
      </text>
      <text x="838" y="386" textAnchor="middle" fill={muted} fontSize="8.8" fontFamily={FONT}>
        外层保存并返回
      </text>
    </svg>
  );
}

/* ==========================================================================
   6.2 DeepSeek Harness Main Loop: Minimal Two-Tone (Warm Neutral + DSH Slate Blue)
   viewBox: 920 × 474 — Twin visual grammar of 6.1, zero Z-backtracking, in-step retry shown
   ========================================================================== */
export function DeepSeekLoopSvg() {
  const uid = useId().replace(/:/g, '');
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const bgNested = 'var(--color-bg-nested)';
  const bgSurface = 'var(--color-bg-surface)';
  const bgSubtle = 'var(--color-bg-subtle)';
  const ink = 'var(--color-text-primary)';
  const ink2 = 'var(--color-text-secondary)';
  const muted = 'var(--color-text-muted)';
  const border = 'var(--color-border-strong)';

  const arrDSH = `p01-d-m-${uid}`;
  const arrInk = `p01-d-i-${uid}`;
  const arrMuted = `p01-d-u-${uid}`;

  return (
    <svg
      viewBox="0 0 920 474"
      className="h-auto w-full select-none"
      role="img"
      aria-label="DeepSeek Harness 主循环架构图：顶层三层解耦后接入 ReactLoopAgent，经持久化收件箱与三状态防并发冲突，进入每步前准备、写日志调模型与本步重试、有工具批量执行与无工具结束前检查两分支，退出必写 turn/end"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrInk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ink} />
        </marker>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
      </defs>

      {/* ================================================================
          TOP LAYER: 3-Layer Decoupling (Callers -> AgentRegistry -> AgentLoop)
         ================================================================ */}
      <rect x="16" y="8" width="888" height="80" rx="14" fill={bgNested} />
      <rect x="28" y="15" width="76" height="20" rx="10" fill={bgSubtle} />
      <text x="66" y="28.5" textAnchor="middle" fill={ink} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        三层解耦
      </text>
      <text x="114" y="28.5" fill={ink2} fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        把调用入口、会话管理与实际循环拆成三层，换掉循环实现无需改动外部调用方
      </text>

      {/* Top Box 1: External Callers */}
      <rect x="28" y="42" width="236" height="38" rx="8" fill={bgSurface} />
      <text x="146" y="57.5" textAnchor="middle" fill={ink} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        调用入口 · Web / CLI / SDK / 子 Agent
      </text>
      <text x="146" y="71.5" textAnchor="middle" fill={muted} fontSize="8.6" fontFamily={FONT}>
        统一调 create() / resume() 与收件箱接口
      </text>

      <line x1="264" y1="61" x2="286" y2="61" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />

      {/* Top Box 2: Layer 1 AgentRegistry */}
      <rect x="292" y="42" width="278" height="38" rx="8" fill={bgSurface} />
      <text x="431" y="57.5" textAnchor="middle" fill={ink} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        第 1 层 · AgentRegistry（统一管理入口）
      </text>
      <text x="431" y="71.5" textAnchor="middle" fill={muted} fontSize="8.6" fontFamily={FONT}>
        把调用与关闭权限分开 · 自动记录调用发起方
      </text>

      <line x1="570" y1="61" x2="592" y2="61" stroke={muted} strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />

      {/* Top Box 3: Layer 2 AgentLoop */}
      <rect x="598" y="42" width="294" height="38" rx="8" fill={dshSoft} stroke={dsh} strokeWidth="1" strokeDasharray="4 3" />
      <text x="745" y="57.5" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        第 2 层 · AgentLoop（可替换的会话管理）
      </text>
      <text x="745" y="71.5" textAnchor="middle" fill={ink2} fontSize="8.6" fontFamily={FONT}>
        管存储初始化、崩溃恢复与清理，创建下方主循环
      </text>

      {/* Clean Direct Vertical Connectors (Eliminates Z-backtracking) */}
      <line x1="107" y1="88" x2="107" y2="114" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
      <text x="117" y="106" fill={dsh} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        发消息入队（追问 / 中途插话 / 补充信息）
      </text>

      <line x1="745" y1="88" x2="745" y2="114" stroke={muted} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrMuted})`} />
      <text x="755" y="106" fill={ink2} fontSize="9.2" fontWeight="600" fontFamily={FONT}>
        创建并管理下方循环
      </text>

      {/* ================================================================
          CORE CONTAINER: Layer 3 ReactLoopAgent
         ================================================================ */}
      <rect x="16" y="120" width="888" height="346" rx="16" fill={bgNested} />

      {/* Header Row */}
      <rect x="32" y="132" width="166" height="22" rx="11" fill={dshSoft} />
      <text x="115" y="146.5" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={MONO}>
        第 3 层 · ReactLoopAgent
      </text>
      <text x="208" y="147" fill={ink} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        凡发给模型看的内容必先写入日志 · 压缩、重试与验收全靠事件交给插件处理
      </text>

      {/* ================================================================
          LEFT ENTRY GATE: Persistent Inbox + 3-Phase Serial Gate
         ================================================================ */}
      <rect x="32" y="170" width="150" height="98" rx="12" fill={bgSurface} />
      <text x="107" y="189" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        持久化收件箱 Inbox
      </text>
      <line x1="46" y1="198" x2="168" y2="198" stroke={border} strokeWidth="0.8" />
      <text x="107" y="215" textAnchor="middle" fill={ink} fontSize="9.1" fontWeight="700" fontFamily={FONT}>
        正常追问 → next-turn
      </text>
      <text x="107" y="232" textAnchor="middle" fill={ink2} fontSize="9.1" fontFamily={FONT}>
        中途插话 → next-step
      </text>
      <text x="107" y="248" textAnchor="middle" fill={ink2} fontSize="8.9" fontFamily={FONT}>
        补充信息 → 不主动唤醒
      </text>
      <text x="107" y="262" textAnchor="middle" fill={muted} fontSize="8.3" fontFamily={FONT}>
        队列变更写日志，重启不丢
      </text>

      <line x1="107" y1="268" x2="107" y2="290" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="32" y="296" width="150" height="96" rx="12" fill={dshSoft} />
      <text x="107" y="315" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        三状态防并发冲突
      </text>
      <text x="107" y="334" textAnchor="middle" fill={ink} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        空闲 / 维护中 / 运行中
      </text>
      <text x="107" y="352" textAnchor="middle" fill={ink2} fontSize="8.7" fontFamily={FONT}>
        对外隐藏维护态防插件误判
      </text>
      <text x="107" y="368" textAnchor="middle" fill={ink2} fontSize="8.7" fontFamily={FONT}>
        维护期记下新消息，结束即跑
      </text>
      <text x="107" y="384" textAnchor="middle" fill={muted} fontSize="8.4" fontFamily={FONT}>
        单会话不会同时跑两个循环
      </text>

      {/* Straight horizontal arrow from 3-Phase Gate into Step 01 */}
      <line x1="182" y1="330" x2="206" y2="330" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

      {/* ================================================================
          INNER LOOP RING: Single Turn / Multi-Step (kick -> turn -> step)
         ================================================================ */}
      <rect x="200" y="164" width="578" height="258" rx="14" fill={bgSurface} stroke={dsh} strokeWidth="1.2" strokeDasharray="5 4" />

      {/* STEP 01: Capture Snapshots & Pre-Step Plugin */}
      <rect x="212" y="206" width="128" height="154" rx="12" fill={bgNested} />
      <text x="276" y="225" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        STEP 01
      </text>
      <text x="276" y="243" textAnchor="middle" fill={ink} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        每步前准备与检查
      </text>
      <line x1="226" y1="253" x2="326" y2="253" stroke={border} strokeWidth="0.8" />
      <text x="276" y="272" textAnchor="middle" fill={ink2} fontSize="9.1" fontFamily={FONT}>
        取出收件箱待办消息
      </text>
      <text x="276" y="291" textAnchor="middle" fill={ink2} fontSize="9.1" fontFamily={FONT}>
        固定本步工具与模型
      </text>
      <text x="276" y="310" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        agent/pre-step
      </text>
      <text x="276" y="328" textAnchor="middle" fill={muted} fontSize="8.6" fontFamily={FONT}>
        插件压缩 / 提醒 / 拒绝
      </text>
      <text x="276" y="347" textAnchor="middle" fill={muted} fontSize="8.5" fontFamily={FONT}>
        通过则写 step/start
      </text>

      <line x1="340" y1="283" x2="360" y2="283" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

      {/* STEP 02: Log-First, Freeze Request, Stream & In-Step Retry (Hero Card) */}
      <rect x="366" y="198" width="166" height="170" rx="12" fill={bgNested} stroke={dsh} strokeWidth="1.5" />
      <text x="449" y="217" textAnchor="middle" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        STEP 02 · 写日志再调模型
      </text>
      <text x="449" y="235" textAnchor="middle" fill={ink} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        先写日志生成请求再流式调用
      </text>

      <rect x="376" y="246" width="146" height="48" rx="8" fill={dshSoft} />
      <text x="449" y="264" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>
        写输入日志 → 生成只读请求
      </text>
      <text x="449" y="281" textAnchor="middle" fill={ink2} fontSize="8.7" fontFamily={FONT}>
        流式只推界面 · 绝不提前跑工具
      </text>

      <rect x="376" y="301" width="146" height="58" rx="8" fill={bgSurface} />
      <text x="449" y="318" textAnchor="middle" fill={ink} fontSize="9" fontWeight="700" fontFamily={FONT}>
        成功：完整回复先写日志拿编号
      </text>
      <text x="449" y="335" textAnchor="middle" fill={muted} fontSize="8.5" fontFamily={FONT}>
        失败：记审计日志，模型不可见
      </text>
      <text x="449" y="351" textAnchor="middle" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        ↺ request-error 本步直接重试
      </text>

      {/* Split from Step 02 -> Branch A (Has Tool Calls) */}
      <path d="M 532 246 L 558 246 L 558 238 L 582 238" fill="none" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
      <text x="558" y="228" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>
        有工具
      </text>

      {/* STEP 03A: Tool Execution Batch */}
      <rect x="588" y="200" width="178" height="78" rx="12" fill={bgNested} />
      <text x="677" y="218" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="800" fontFamily={MONO}>
        STEP 03A · 批量执行工具
      </text>
      <text x="677" y="237" textAnchor="middle" fill={ink} fontSize="10" fontWeight="700" fontFamily={FONT}>
        按固定工具清单过权限并执行
      </text>
      <text x="677" y="254" textAnchor="middle" fill={ink2} fontSize="8.9" fontFamily={FONT}>
        写 tool/result · 可附带补充信息
      </text>
      <text x="677" y="269" textAnchor="middle" fill={muted} fontSize="8.4" fontFamily={FONT}>
        或由工具直接标记本轮完成
      </text>

      {/* Primary Loop-Back Rail (Top): 03A -> 01 */}
      <path d="M 677 200 L 677 182 L 276 182 L 276 200" fill="none" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
      <rect x="382" y="173" width="190" height="18" rx="9" fill={bgNested} />
      <text x="477" y="185.5" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="800" fontFamily={FONT}>
        工具结果落盘 → 进入下一步
      </text>

      {/* Split from Step 02 -> Branch B (No Tool Calls) */}
      <path d="M 532 326 L 558 326 L 558 334 L 582 334" fill="none" stroke={ink2} strokeWidth="1.5" markerEnd={`url(#${arrInk})`} />
      <text x="558" y="351" textAnchor="middle" fill={ink2} fontSize="9" fontWeight="700" fontFamily={FONT}>
        无工具
      </text>

      {/* STEP 03B: Turn-Stopping Gate */}
      <rect x="588" y="292" width="178" height="84" rx="12" fill={bgNested} />
      <text x="677" y="310" textAnchor="middle" fill={ink2} fontSize="9" fontWeight="800" fontFamily={MONO}>
        STEP 03B · 结束前检查
      </text>
      <text x="677" y="328" textAnchor="middle" fill={dsh} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        agent/turn-stopping
      </text>
      <text x="677" y="346" textAnchor="middle" fill={ink} fontSize="9.2" fontWeight="600" fontFamily={FONT}>
        外部插件验收，需继续调 steer()
      </text>
      <text x="677" y="364" textAnchor="middle" fill={muted} fontSize="8.6" fontFamily={FONT}>
        next-step 队列空才真正结束
      </text>

      {/* Secondary Loop-Back Rail (Bottom): 03B -> 01 */}
      <path d="M 677 376 L 677 404 L 276 404 L 276 366" fill="none" stroke={dsh} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrDSH})`} />
      <rect x="366" y="395" width="222" height="18" rx="9" fill={bgNested} />
      <text x="477" y="407.5" textAnchor="middle" fill={dsh} fontSize="9" fontWeight="700" fontFamily={FONT}>
        插件写入 next-step 队列 → 回到 01 继续
      </text>

      {/* ================================================================
          EXIT OUTSIDE turn/step LOOP: Mandatory turn/end
         ================================================================ */}
      <line x1="766" y1="334" x2="798" y2="334" stroke={ink} strokeWidth="1.7" markerEnd={`url(#${arrInk})`} />
      <rect x="765" y="313" width="34" height="16" rx="8" fill={bgNested} />
      <text x="782" y="324" textAnchor="middle" fill={ink2} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        队列空
      </text>

      <rect x="804" y="268" width="88" height="132" rx="12" fill={bgSurface} />
      <text x="848" y="289" textAnchor="middle" fill={ink} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        STEP 04
      </text>
      <text x="848" y="307" textAnchor="middle" fill={ink} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        必写 turn/end
      </text>
      <line x1="816" y1="317" x2="880" y2="317" stroke={border} strokeWidth="0.8" />
      <text x="848" y="336" textAnchor="middle" fill={ink2} fontSize="9" fontFamily={FONT}>
        记 5 类原因
      </text>
      <text x="848" y="354" textAnchor="middle" fill={ink2} fontSize="8.8" fontFamily={FONT}>
        未开始退回队列
      </text>
      <text x="848" y="372" textAnchor="middle" fill={ink2} fontSize="8.8" fontFamily={FONT}>
        有待办开下轮
      </text>
      <text x="848" y="390" textAnchor="middle" fill={muted} fontSize="8.5" fontFamily={FONT}>
        为空切回空闲
      </text>

      {/* Outer Wake Rail: After turn/end, check Inbox for next turn */}
      <path d="M 848 400 L 848 446 L 107 446 L 107 398" fill="none" stroke={muted} strokeWidth="1.3" strokeDasharray="4 3" markerEnd={`url(#${arrMuted})`} />
      <rect x="350" y="437" width="256" height="18" rx="9" fill={bgNested} />
      <text x="478" y="449.5" textAnchor="middle" fill={ink2} fontSize="9" fontFamily={FONT}>
        本轮退出自动检查收件箱，有排队消息立刻续跑
      </text>
    </svg>
  );
}

/* ==========================================================================
   6.3 Session Storage & History Persistence (920 × 432)
   Claude Code keeps originals and the summary in one JSONL; each reader takes a slice.
   ========================================================================== */
export function StatePersistenceSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const arrCC = `p01-sp-cc-${uid}`;
  const arrDSH = `p01-sp-dsh-${uid}`;

  const ccLog = [
    { x: 48, w: 64, seq: '#2', txt: '修 Bug', hi: false },
    { x: 118, w: 78, seq: '#3', txt: '50KB', hi: false },
    { x: 202, w: 56, seq: '边界', txt: '从此切', hi: true },
    { x: 264, w: 56, seq: '摘要', txt: '前文', hi: true },
    { x: 326, w: 70, seq: '#4', txt: '加单测', hi: false },
  ];
  const dshLog = [
    { x: 512, w: 58, seq: '#0', txt: '系统词', hi: false },
    { x: 576, w: 62, seq: '#2', txt: '修 Bug', hi: false },
    { x: 644, w: 78, seq: '#3', txt: '50KB', hi: false },
    { x: 728, w: 58, seq: '#4', txt: '加单测', hi: false },
    { x: 792, w: 78, seq: '#7', txt: '替换 2~3', hi: true },
  ];

  return (
    <svg
      viewBox="0 0 920 432"
      className="h-auto w-full select-none"
      role="img"
      aria-label="会话存储对照图。Claude Code 同一次运行界面还能翻原文，关掉再打开后已摘要的消息不再出现。DeepSeek Harness 重启后界面仍能翻到原文，模型套用替换。"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Left: one chain, two readers, same contents */}
      <rect x="16" y="10" width="436" height="412" rx="18" fill="var(--color-bg-nested)" />
      <rect x="32" y="24" width="100" height="24" rx="12" fill={ccSoft} />
      <text x="82" y="40" textAnchor="middle" fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="144" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        一份 JSONL，两处各读一段
      </text>

      <rect x="32" y="60" width="404" height="348" rx="14" fill="var(--color-bg-surface)" />
      <text x="48" y="84" fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
        1. 原文和摘要都追加在这份文件里
      </text>
      {ccLog.map((ev) => (
        <g key={ev.seq}>
          <rect x={ev.x} y="96" width={ev.w} height="44" rx="8" fill={ev.hi ? ccSoft : 'var(--color-bg-nested)'} />
          <text x={ev.x + ev.w / 2} y="114" textAnchor="middle" fill={ev.hi ? cc : 'var(--color-text-muted)'} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
            {ev.seq}
          </text>
          <text x={ev.x + ev.w / 2} y="130" textAnchor="middle" fill={ev.hi ? cc : 'var(--color-text-primary)'} fontSize="10" fontWeight="600" fontFamily={FONT}>
            {ev.txt}
          </text>
        </g>
      ))}

      <line x1="136" y1="150" x2="136" y2="196" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <line x1="332" y1="150" x2="332" y2="196" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <text x="148" y="176" fill="var(--color-text-secondary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        界面翻原文
      </text>
      <text x="344" y="176" fill={cc} fontSize="10" fontWeight="700" fontFamily={FONT}>
        模型读摘要
      </text>

      <rect x="48" y="210" width="176" height="112" rx="11" fill="var(--color-bg-nested)" />
      <text x="62" y="232" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        界面 · 本次运行
      </text>
      <text x="62" y="258" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        #2 · #3 · #4
      </text>
      <text x="62" y="280" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        50KB 原文还在屏幕上
      </text>
      <text x="62" y="302" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        摘要正文默认收起
      </text>

      <rect x="244" y="210" width="176" height="112" rx="11" fill={ccSoft} />
      <text x="258" y="232" fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
        发给模型
      </text>
      <text x="258" y="258" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        摘要 · #4
      </text>
      <text x="258" y="280" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        不含 50KB 旧输出
      </text>
      <text x="258" y="302" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        从边界往后只发这一段
      </text>

      <rect x="48" y="336" width="372" height="56" rx="11" fill={ccSoft} />
      <text x="64" y="358" fill={cc} fontSize="11.5" fontWeight="800" fontFamily={FONT}>
        关掉再打开，会话停在这条边界
      </text>
      <text x="64" y="378" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        已摘要的消息不再出现，只留在文件里
      </text>

      {/* Right: one log, two different reads */}
      <rect x="468" y="10" width="436" height="412" rx="18" fill="var(--color-bg-nested)" />
      <rect x="484" y="24" width="132" height="24" rx="12" fill={dshSoft} />
      <text x="550" y="40" textAnchor="middle" fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="628" y="40" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        一份日志，两种读法
      </text>

      <rect x="484" y="60" width="404" height="348" rx="14" fill="var(--color-bg-surface)" />
      <text x="500" y="84" fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
        1. 旧行保留，末尾追加一条替换
      </text>
      {dshLog.map((ev) => (
        <g key={ev.seq}>
          <rect x={ev.x} y="96" width={ev.w} height="44" rx="8" fill={ev.hi ? dshSoft : 'var(--color-bg-nested)'} />
          <text x={ev.x + ev.w / 2} y="114" textAnchor="middle" fill={ev.hi ? dsh : 'var(--color-text-muted)'} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
            {ev.seq}
          </text>
          <text x={ev.x + ev.w / 2} y="130" textAnchor="middle" fill={ev.hi ? dsh : 'var(--color-text-primary)'} fontSize="10" fontWeight="600" fontFamily={FONT}>
            {ev.txt}
          </text>
        </g>
      ))}

      <line x1="590" y1="150" x2="590" y2="196" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
      <line x1="790" y1="150" x2="790" y2="196" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />
      <text x="602" y="176" fill={dsh} fontSize="10" fontWeight="700" fontFamily={FONT}>
        套用替换
      </text>
      <text x="800" y="176" fill="var(--color-text-secondary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        不套用
      </text>

      <rect x="500" y="210" width="176" height="112" rx="11" fill={dshSoft} />
      <text x="514" y="232" fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
        模型读法
      </text>
      <text x="514" y="258" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        #0 · #7 · #4
      </text>
      <text x="514" y="280" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        跳过 50KB 旧输出
      </text>
      <text x="514" y="302" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        设为只读，防插件改写
      </text>

      <rect x="696" y="210" width="176" height="112" rx="11" fill="var(--color-bg-nested)" />
      <text x="710" y="232" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        界面读法
      </text>
      <text x="710" y="258" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        #2 · #3 · #4
      </text>
      <text x="710" y="280" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        50KB 原文仍在
      </text>
      <text x="710" y="302" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        重开后原文仍能翻到
      </text>

      <rect x="500" y="336" width="372" height="56" rx="11" fill={dshSoft} />
      <text x="516" y="358" fill={dsh} fontSize="11.5" fontWeight="800" fontFamily={FONT}>
        关掉再打开，界面仍能翻到原文
      </text>
      <text x="516" y="378" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        替换指令不把旧行移出会话
      </text>
    </svg>
  );
}

/* ==========================================================================
   6.4 Exception Handling & Interrupt Recovery: 3 Universal Scenarios (CC vs DSH)
   viewBox: 920 × 356 — Restrained neutral + CC/DSH dual-brand comparison
   ========================================================================== */
export function RecoveryComparisonSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const arrMuted = `p01-r-m-${uid}`;

  const rows = [
    {
      y: 102,
      badge: '场景 01',
      scene: '这次请求没完成',
      trigger: '限流、上下文超长或输出被截断',
      ccLine1: '半截回复先留住，不进下一轮',
      ccLine2: '再按原因换模型、压缩或续写',
      dshLine1: '失败记审计日志，模型不可见',
      dshLine2: '由插件决定等待重试，或先压缩',
    },
    {
      y: 186,
      badge: '场景 02',
      scene: '工具跑到一半被打断',
      trigger: '缺结果时，下一次请求会报 400',
      ccLine1: '中止当前请求和正在跑的命令',
      ccLine2: '给缺少结果的调用补一条错误结果',
      dshLine1: '还在吐字时，丢掉未执行的调用',
      dshLine2: '已写入日志的补结果，未开始的退回',
    },
    {
      y: 270,
      badge: '场景 03',
      scene: '关掉再打开',
      trigger: '只接已经落盘的进度',
      ccLine1: '沿 JSONL 的会话链接上已保存进度',
      ccLine2: '未完成的权限确认重新弹出一次',
      dshLine1: '先进入维护态，补写未落盘日志',
      dshLine2: '补记中断结束，未开始消息退回队头',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="异常处理对照图。请求没完成时半截结果不进下一轮；工具被打断时补上缺少的结果；进程重启时只接已经落盘的进度。"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Universal Engineering Rule Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill="var(--color-bg-nested)" />
      <text x="460" y="33" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        三类中断分开处理：请求没完成、工具被打断、进程重启，不能混成同一种重试。
      </text>

      {/* 3 Column Headers */}
      <rect x="16" y="60" width="222" height="28" rx="10" fill="var(--color-bg-subtle)" />
      <text x="127" y="78" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        常见异常 / 中断场景
      </text>

      <rect x="260" y="60" width="308" height="28" rx="10" fill={ccSoft} />
      <text x="414" y="78" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code · 按原因在循环里处理
      </text>

      <rect x="596" y="60" width="308" height="28" rx="10" fill={dshSoft} />
      <text x="750" y="78" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek · 失败先写日志，再交插件
      </text>

      {/* 3 Universal Scenarios × Parallel CC / DSH Comparison */}
      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left: Universal Scenario */}
          <rect x="16" y={r.y} width="222" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 11} width="48" height="18" rx="9" fill="var(--color-bg-subtle)" />
          <text x="52" y={r.y + 23.5} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="84" y={r.y + 24} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
            {r.scene}
          </text>
          <text x="28" y={r.y + 52} fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
            {r.trigger}
          </text>

          {/* Arrow -> Parallel Implementations */}
          <line x1="238" y1={r.y + 36} x2="255" y2={r.y + 36} stroke="var(--color-text-muted)" strokeWidth="1.5" markerEnd={`url(#${arrMuted})`} />

          {/* Middle: Claude Code */}
          <rect x="260" y={r.y} width="308" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="260" y={r.y} width="4" height="72" rx="2" fill={cc} />
          <text x="276" y={r.y + 30} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="276" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.ccLine2}
          </text>

          {/* Subtle VS Divider */}
          <text x="582" y={r.y + 40} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            vs
          </text>

          {/* Right: DeepSeek Harness */}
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
