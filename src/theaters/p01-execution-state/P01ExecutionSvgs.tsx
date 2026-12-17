import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   6.1 Claude Code Main Loop: QueryEngine + query() Two-Layer Async Generator
   viewBox: 920 × 404 — Every box connected by explicit flow arrows
   ========================================================================== */
export function ClaudeCodeLoopSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p01-cc-m-${uid}`;
  const arrOk = `p01-cc-ok-${uid}`;
  const arrWarn = `p01-cc-w-${uid}`;
  const arrDanger = `p01-cc-d-${uid}`;

  return (
    <svg
      viewBox="0 0 920 438"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Claude Code 主循环架构流程图：外部用户输入进入外层 QueryEngine 会话与预算控制，再进入内层 query() while(true) 异步生成器循环"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
      </defs>

      {/* External Caller (OUTSIDE QueryEngine.ts) */}
      <rect x="30" y="8" width="124" height="48" rx="12" fill="var(--color-bg-surface)" stroke={cc} strokeWidth="1.2" />
      <text x="92" y="29" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="800" fontFamily={FONT}>
        用户输入
      </text>
      <text x="92" y="46" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        提问 / 命令 / 附件
      </text>
      <text x="170" y="36" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        外部调用入口（CLI / IDE / Web / SDK，交互终端 REPL 也可跳过外层直连内层 query()）
      </text>

      {/* Outer Container: QueryEngine.ts (Session Layer) */}
      <rect x="16" y="74" width="888" height="354" rx="18" fill="var(--color-bg-nested)" />
      <rect x="194" y="84" width="166" height="24" rx="12" fill={ccSoft} />
      <text x="277" y="99.5" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={MONO}>
        外层 · QueryEngine.ts
      </text>
      <text x="372" y="100" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        管理跨轮会话历史、实时累计费用（maxBudgetUsd）与结束保存
      </text>

      {/* Incoming Arrow from External User Input crossing into QueryEngine.ts */}
      <line x1="92" y1="56" x2="92" y2="188" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      <rect x="64" y="114" width="56" height="18" rx="9" fill="var(--color-bg-nested)" />
      <text x="92" y="126.5" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        传入请求
      </text>

      {/* Left Column inside QueryEngine: Preprocess -> Local Short-circuit + Budget Brake */}
      <rect x="30" y="194" width="124" height="62" rx="12" fill="var(--color-bg-surface)" />
      <text x="92" y="217" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        1. 输入预处理
      </text>
      <text x="92" y="235" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        processUserInput()
      </text>
      <text x="92" y="248" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        斜杠命令与附件
      </text>

      {/* Short-circuit arrow down for local commands */}
      <line x1="92" y1="256" x2="92" y2="288" stroke={ok} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrOk})`} />
      <text x="99" y="276" fill={ok} fontSize="9" fontWeight="700" fontFamily={FONT}>
        纯本地命令
      </text>

      <rect x="30" y="294" width="124" height="48" rx="11" fill={okSoft} />
      <text x="92" y="314" textAnchor="middle" fill={ok} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        直接短路返回
      </text>
      <text x="92" y="331" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        /clear 不调模型
      </text>

      {/* Budget Hard-Stop Guard box at bottom-left */}
      <rect x="30" y="356" width="124" height="56" rx="11" fill={dangerSoft} />
      <text x="92" y="379" textAnchor="middle" fill={danger} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        预算 / Ctrl+C 刹车
      </text>
      <text x="92" y="397" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        外层 return 级联中止
      </text>

      {/* Arrow from Preprocess -> Inner Loop */}
      <line x1="154" y1="225" x2="188" y2="225" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />
      {/* Arrow from Budget Guard -> Inner Loop */}
      <line x1="154" y1="384" x2="188" y2="384" stroke={danger} strokeWidth="1.4" strokeDasharray="3 2" markerEnd={`url(#${arrDanger})`} />

      {/* ================================================================
          INNER CONTAINER: query.ts while(true) AsyncGenerator
         ================================================================ */}
      <rect x="194" y="118" width="578" height="298" rx="16" fill={ccSoft} stroke={cc} strokeWidth="1.4" strokeDasharray="6 4" />
      <text x="210" y="137" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={MONO}>
        内层 · query.ts  async function*  while (true)（边 yield 流式事件边按需背压）
      </text>

      {/* Step 2: Compact */}
      <rect x="210" y="180" width="118" height="90" rx="12" fill="var(--color-bg-nested)" />
      <text x="269" y="204" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={MONO}>
        STEP 2
      </text>
      <text x="269" y="224" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        请求前压缩
      </text>
      <text x="269" y="243" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        检查窗口水位
      </text>
      <text x="269" y="258" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        按需触发压缩
      </text>

      <line x1="328" y1="225" x2="350" y2="225" stroke={cc} strokeWidth="1.8" markerEnd={`url(#${arrCC})`} />

      {/* Step 3: Model Stream + StreamingToolExecutor */}
      <rect x="356" y="156" width="166" height="162" rx="12" fill="var(--color-bg-nested)" stroke={cc} strokeWidth="1.3" />
      <text x="439" y="178" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={MONO}>
        STEP 3 · 流式调用模型
      </text>
      <rect x="368" y="188" width="142" height="34" rx="8" fill="var(--color-bg-surface)" />
      <text x="439" y="209" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        后台并行预取相关记忆
      </text>
      <rect x="368" y="228" width="142" height="40" rx="8" fill={ccSoft} />
      <text x="439" y="245" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        StreamingToolExecutor
      </text>
      <text x="439" y="260" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        安全块即并发 · 写独占
      </text>
      <rect x="368" y="274" width="142" height="34" rx="8" fill={warnSoft} />
      <text x="439" y="295" textAnchor="middle" fill={warn} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        PTL / 截断先扣留
      </text>

      {/* Split from Step 3 to Two Branches */}
      {/* Upper branch: Has tool calls (needsFollowUp) */}
      <path d="M 522 198 L 548 198 L 548 186 L 568 186" fill="none" stroke={cc} strokeWidth="1.7" markerEnd={`url(#${arrCC})`} />
      <text x="548" y="174" textAnchor="middle" fill={cc} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        有工具调用
      </text>

      <rect x="574" y="152" width="182" height="84" rx="12" fill="var(--color-bg-nested)" />
      <text x="665" y="172" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        STEP 4A · 工具收尾
      </text>
      <text x="665" y="191" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        收齐尾部工具 + 注入新附件
      </text>
      <text x="665" y="209" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        按原序交付 · 合并记忆/文件变更
      </text>
      <text x="665" y="225" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={MONO}>
        未超 maxTurns → next_turn
      </text>

      {/* Loop-back arrow from 4A over top to Step 2 */}
      <path d="M 665 152 L 665 144 L 269 144 L 269 174" fill="none" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* Lower branch: No tool calls (!needsFollowUp) */}
      <path d="M 522 276 L 548 276 L 548 292 L 568 292" fill="none" stroke={warn} strokeWidth="1.7" markerEnd={`url(#${arrWarn})`} />
      <text x="548" y="313" textAnchor="middle" fill={warn} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        无工具调用
      </text>

      <rect x="574" y="250" width="182" height="96" rx="12" fill="var(--color-bg-nested)" />
      <text x="665" y="270" textAnchor="middle" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        STEP 4B · 恢复与停止检查
      </text>
      <text x="665" y="290" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
        其余 6 个继续点
      </text>
      <text x="665" y="308" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        PTL 两级 / 截断可升 64K
      </text>
      <text x="665" y="325" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        Stop Hook 验收 · 预算续跑
      </text>

      {/* Loop-back arrow from 4B along bottom to Step 2 */}
      <path d="M 665 346 L 665 390 L 269 390 L 269 276" fill="none" stroke={warn} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrWarn})`} />
      <rect x="378" y="380" width="194" height="18" rx="9" fill="var(--color-bg-nested)" />
      <text x="475" y="392.5" textAnchor="middle" fill={warn} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        命中任一自愈或拦截 → 跳回步骤 2 重试
      </text>

      {/* Exit from 4B -> Step 5 Save & Return */}
      <line x1="756" y1="298" x2="788" y2="298" stroke={ok} strokeWidth="1.8" markerEnd={`url(#${arrOk})`} />
      <rect x="794" y="246" width="96" height="104" rx="12" fill={okSoft} />
      <text x="842" y="272" textAnchor="middle" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        STEP 5
      </text>
      <text x="842" y="294" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        保存并返回
      </text>
      <text x="842" y="314" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        全部检查放行
      </text>
      <text x="842" y="330" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        写入本地 JSONL
      </text>
    </svg>
  );
}

/* ==========================================================================
   6.2 DeepSeek Harness Main Loop: 3-Layer Decoupling + Inbox + Event Plugins
   viewBox: 920 × 428 — Explicitly shows AgentRegistry -> AgentLoop -> ReactLoopAgent
   ========================================================================== */
export function DeepSeekLoopSvg() {
  const uid = useId().replace(/:/g, '');
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';

  const arrDSH = `p01-d-m-${uid}`;
  const arrOk = `p01-d-ok-${uid}`;
  const arrWarn = `p01-d-w-${uid}`;

  return (
    <svg
      viewBox="0 0 920 428"
      className="h-auto w-full select-none"
      role="img"
      aria-label="DeepSeek Harness 主循环架构流程图：AgentRegistry、AgentLoop 与 ReactLoopAgent 三层解耦 + 双队列收件箱与事件插件"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
      </defs>

      {/* Top Strip: 3-Layer Decoupled Architecture */}
      <rect x="16" y="10" width="888" height="90" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="30" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        三层解耦：把外部入口、生命周期管理与具体主循环拆开，替换循环插件无需改动外部调用方
      </text>

      {[
        { x: 32, w: 184, tag: '调用入口', name: 'Web / CLI / SDK / 子代理', sub: '统一调 create() / resume()' },
        { x: 244, w: 204, tag: '第 1 层 · 对外接口', name: 'AgentRegistry', sub: '返回 { agent, dispose } 隔离销毁权' },
        { x: 476, w: 204, tag: '第 2 层 · 生命周期工厂', name: 'AgentLoop（可替换插件）', sub: '建存储 · 崩溃恢复 · 按序关闭清理' },
        { x: 708, w: 180, tag: '第 3 层 · 执行体', name: 'ReactLoopAgent', sub: '实际运行下方主循环' },
      ].map((box, i) => (
        <g key={box.name}>
          <rect
            x={box.x}
            y="40"
            width={box.w}
            height="50"
            rx="10"
            fill={i === 3 ? dshSoft : 'var(--color-bg-surface)'}
            stroke={i === 2 ? dsh : 'none'}
            strokeWidth="1.2"
            strokeDasharray={i === 2 ? '4 3' : undefined}
          />
          <text x={box.x + 10} y="55" fill={i === 0 ? 'var(--color-text-muted)' : dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            {box.tag}
          </text>
          <text x={box.x + 10} y="70" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={i === 1 || i === 3 ? MONO : FONT}>
            {box.name}
          </text>
          <text x={box.x + 10} y="83" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {box.sub}
          </text>
          {i < 3 && (
            <line x1={box.x + box.w} y1="65" x2={box.x + box.w + 22} y2="65" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
          )}
        </g>
      ))}

      {/* Down arrow from Layer 3 (ReactLoopAgent) into Main Loop Box */}
      <line x1="798" y1="90" x2="798" y2="112" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

      {/* ================================================================
          MAIN RUNTIME CONTAINER: ReactLoopAgent
         ================================================================ */}
      <rect x="16" y="116" width="888" height="302" rx="18" fill="var(--color-bg-nested)" />
      <rect x="30" y="128" width="150" height="22" rx="11" fill={dshSoft} />
      <text x="105" y="142.5" textAnchor="middle" fill={dsh} fontSize="10.6" fontWeight="800" fontFamily={MONO}>
        ReactLoopAgent 内部
      </text>
      <text x="192" y="143" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        压缩、重试与停止检查全部通过事件插件接入，主循环本体保持精简
      </text>

      {/* Left Column: Inbox Dual Queue -> Phase Check */}
      <rect x="30" y="164" width="154" height="86" rx="12" fill="var(--color-bg-surface)" />
      <text x="107" y="184" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        持久化消息队列 Inbox
      </text>
      <text x="40" y="204" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        next-turn:
      </text>
      <text x="98" y="204" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        正常追问排下轮
      </text>
      <text x="40" y="222" fill={dsh} fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        next-step:
      </text>
      <text x="98" y="222" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        steer() 本轮插队
      </text>
      <text x="107" y="241" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        队列变更写入日志，重启不丢
      </text>

      <line x1="107" y1="250" x2="107" y2="276" stroke={dsh} strokeWidth="1.7" markerEnd={`url(#${arrDSH})`} />

      <rect x="30" y="282" width="154" height="80" rx="12" fill={dshSoft} />
      <text x="107" y="302" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        三种状态协调冲突
      </text>
      <text x="107" y="321" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        idle / maintenance / running
      </text>
      <text x="107" y="339" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        维护压缩或取消收尾期加锁
      </text>
      <text x="107" y="353" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        记唤醒标记，退出即启动新轮
      </text>

      {/* Arrow into Step Loop */}
      <line x1="184" y1="322" x2="206" y2="322" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrDSH})`} />

      {/* Inner Step Loop Box */}
      <rect x="212" y="160" width="554" height="222" rx="15" fill={dshSoft} stroke={dsh} strokeWidth="1.3" strokeDasharray="5 3" />
      <text x="228" y="179" fill={dsh} fontSize="10" fontWeight="700" fontFamily={MONO}>
        单轮多步循环（kick → turn → step）
      </text>

      {/* Step 1: Pre-step */}
      <rect x="228" y="218" width="114" height="106" rx="11" fill="var(--color-bg-nested)" />
      <text x="285" y="238" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        STEP 1
      </text>
      <text x="285" y="258" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        固定快照与检查
      </text>
      <text x="285" y="276" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        锁定本步工具清单
      </text>
      <text x="285" y="292" textAnchor="middle" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={MONO}>
        agent/pre-step
      </text>
      <text x="285" y="308" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        插件可压缩/提醒/拦截
      </text>

      <line x1="342" y1="271" x2="362" y2="271" stroke={dsh} strokeWidth="1.7" markerEnd={`url(#${arrDSH})`} />

      {/* Step 2: Log Input + Stream Model + live.settle */}
      <rect x="368" y="206" width="166" height="130" rx="11" fill="var(--color-bg-nested)" stroke={dsh} strokeWidth="1.3" />
      <text x="451" y="226" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        STEP 2 · 调模型与写日志
      </text>
      <rect x="380" y="236" width="142" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="451" y="254" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        写输入日志 → 拼装上下文
      </text>
      <rect x="380" y="270" width="142" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="451" y="288" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        流式只推前端显示，不跑工具
      </text>
      <rect x="376" y="304" width="150" height="24" rx="7" fill={dshSoft} />
      <text x="451" y="320" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        live.settle() 完整回复拿 seq
      </text>

      {/* Branch 3A: Has Tools */}
      <path d="M 534 244 L 558 244 L 558 228 L 574 228" fill="none" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
      <rect x="580" y="194" width="172" height="72" rx="11" fill="var(--color-bg-nested)" />
      <text x="666" y="213" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        有工具 · 批量执行
      </text>
      <text x="666" y="232" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        按步前快照过权限并执行
      </text>
      <text x="666" y="250" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        写入 tool/result 日志 → 回步骤 1
      </text>

      {/* Loop back 3A -> Step 1 */}
      <path d="M 666 194 L 666 184 L 285 184 L 285 212" fill="none" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Branch 3B: No Tools -> turn-stopping */}
      <path d="M 534 298 L 558 298 L 558 312 L 574 312" fill="none" stroke={warn} strokeWidth="1.6" markerEnd={`url(#${arrWarn})`} />
      <rect x="580" y="280" width="172" height="74" rx="11" fill="var(--color-bg-nested)" />
      <text x="666" y="299" textAnchor="middle" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        无工具 · agent/turn-stopping
      </text>
      <text x="666" y="318" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        外部插件最后检查能否结束
      </text>
      <text x="666" y="336" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        若需续跑则往 next-step 发指令
      </text>

      {/* Loop back 3B (steer) -> Step 1 */}
      <path d="M 666 354 L 666 372 L 285 372 L 285 330" fill="none" stroke={warn} strokeWidth="1.4" strokeDasharray="4 3" markerEnd={`url(#${arrWarn})`} />
      <rect x="390" y="362" width="178" height="18" rx="9" fill="var(--color-bg-nested)" />
      <text x="479" y="374.5" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        队列非空（插件续跑）→ 回步骤 1
      </text>

      {/* Right Column: turn/end */}
      <line x1="752" y1="317" x2="782" y2="317" stroke={ok} strokeWidth="1.8" markerEnd={`url(#${arrOk})`} />
      <rect x="788" y="250" width="102" height="128" rx="12" fill={okSoft} />
      <text x="839" y="274" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        turn/end
      </text>
      <text x="839" y="295" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        必写结束记录
      </text>
      <text x="839" y="314" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        记 5 类结束原因
      </text>
      <text x="839" y="332" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        队列有消息开下轮
      </text>
      <text x="839" y="348" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        为空则切回 idle
      </text>

      {/* Bottom wake arrow from turn/end back to Inbox */}
      <path d="M 839 378 L 839 404 L 107 404 L 107 368" fill="none" stroke={dsh} strokeWidth="1.3" strokeDasharray="4 3" markerEnd={`url(#${arrDSH})`} />
      <rect x="348" y="394" width="234" height="18" rx="9" fill="var(--color-bg-nested)" />
      <text x="465" y="406.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        退出本轮后自动检查收件箱，有排队消息立刻续跑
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
        只读冻结，防插件改写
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
   viewBox: 920 × 356 — Plain universal terms + side-by-side CC / DSH contrast
   ========================================================================== */
export function RecoveryComparisonSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const arrMuted = `p01-r-m-${uid}`;

  const rows = [
    {
      y: 102,
      badge: '场景 01',
      scene: '请求失败或输出截断',
      trigger: '限流 429 / 超时 / 输出触顶',
      ccLine1: '主循环内直接压缩重试、提上限或自动续写',
      ccLine2: '切换备用模型时作废旧输出，并丢弃旧工具',
      dshLine1: '记成 assistant/attempt，不进模型上下文',
      dshLine2: '交给外部重试插件决定等待退避或压缩重发',
    },
    {
      y: 186,
      badge: '场景 02',
      scene: '工具执行中途按 Ctrl+C',
      trigger: '调用跑一半被打断（防报 400）',
      ccLine1: '沿异步生成器中止当前请求与运行中的命令',
      ccLine2: '在内存中为未跑完的工具补写「已取消」结果',
      dshLine1: '流式期尚未跑工具，直接丢弃未发出的调用',
      dshLine2: '工具期往日志补写取消结果，未开始消息退回队头',
    },
    {
      y: 270,
      badge: '场景 03',
      scene: '进程崩溃或退出后重启',
      trigger: '终端关闭 / 断电 / 异常退出',
      ccLine1: '重启时直接从本地 JSONL 文件重新加载历史',
      ccLine2: '首次 submitMessage() 重放 orphanedPermission',
      dshLine1: '启动先进入维护状态，暂停接收外部新消息',
      dshLine2: '自动截断残缺日志尾部，补写中断结果后再开放',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="异常处理与中断恢复对照图：在请求失败、中途取消和进程重启三类通用场景下，对比 Claude Code 与 DeepSeek Harness 的处理方式"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Universal Engineering Rule Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill={dangerSoft} />
      <text x="460" y="33" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        两条通用底线：失败重试绝不污染正常上下文；每条 tool_call 后必须紧跟配对 tool_result（否则下轮 API 报 400）
      </text>

      {/* 3 Column Headers */}
      <rect x="16" y="60" width="222" height="28" rx="10" fill={accentSoft} />
      <text x="127" y="78" textAnchor="middle" fill={accent} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        常见异常 / 中断场景
      </text>

      <rect x="260" y="60" width="308" height="28" rx="10" fill={ccSoft} />
      <text x="414" y="78" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code（主循环内直接处理）
      </text>

      <rect x="596" y="60" width="308" height="28" rx="10" fill={dshSoft} />
      <text x="750" y="78" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness（日志隔离 + 恢复插件）
      </text>

      {/* 3 Universal Scenarios × Parallel CC / DSH Comparison */}
      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left: Universal Scenario */}
          <rect x="16" y={r.y} width="222" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 11} width="48" height="18" rx="9" fill={accentSoft} />
          <text x="52" y={r.y + 23.5} textAnchor="middle" fill={accent} fontSize="9" fontWeight="800" fontFamily={FONT}>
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
