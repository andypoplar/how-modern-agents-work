import type { SourceArchitectureSpec } from './sourceArchTypes';

/**
 * DeepSeek Harness — Two-Level Source-Level Execution Architecture
 * All files, line numbers, symbols, event types and recovery codes are verified
 * directly against the local deepseek-harness TypeScript monorepo.
 */
export const DEEPSEEK_HARNESS_ARCH: SourceArchitectureSpec = {
  id: 'deepseek-harness',
  name: 'DeepSeek Harness',
  repoHint:
    'agent-loop/src/agent.ts · tools/src/pipeline.ts · tools/src/batch.ts · session/src/surface.ts · session/src/repair.ts',
  viewBoxWidth: 1120,
  viewBoxHeight: 896,
  divider: { x: 556, y1: 504, y2: 738 },
  legendLabels: {
    spine: '主流程 / 下一步',
    ok: '正常落盘 / 结束本轮',
    warn: '报错重试 / 追加指令继续',
    danger: '拒绝 / 取消 / 补齐结果',
    muted: '下一轮衔接 / 崩溃恢复',
  },

  /* ========================================================================
     LAYER 1: MODULE SCOPE CONTAINERS
     ======================================================================== */
  scopes: [
    {
      id: 'dsh-scope-entry',
      label: '外层队列与状态控制',
      sublabel: '持久化双队列 · 空闲/运行/维护状态控制',
      x: 48,
      y: 12,
      w: 1024,
      h: 142,
      variant: 'outer',
    },
    {
      id: 'dsh-scope-loop',
      label: '单轮核心循环 while (true) · 任意退出均经 finally 写 09 turn/end',
      x: 56,
      y: 170,
      w: 1008,
      h: 584,
      variant: 'loop',
    },
    {
      id: 'dsh-scope-tools',
      label: '三段工具流水线',
      x: 82,
      y: 500,
      w: 456,
      h: 242,
      variant: 'sub',
    },
  ],

  /* ========================================================================
     LAYER 1: FIXED HEXAGONAL DECISION GATES
     ======================================================================== */
  diamonds: [
    {
      id: 'dsh-d-idle',
      label: '当前是否空闲？',
      sublabel: '检查运行状态',
      cx: 560,
      cy: 128,
      rx: 96,
      ry: 21,
      tone: 'brand',
    },
    {
      id: 'dsh-d-tools',
      label: '有工具调用？',
      sublabel: '未截断且有工具调用',
      cx: 560,
      cy: 470,
      rx: 96,
      ry: 22,
      tone: 'brand',
    },
  ],

  /* ========================================================================
     LAYER 1: FIXED TERMINAL / EARLY-RETURN CHIPS
     ======================================================================== */
  terminals: [
    {
      id: 'dsh-t-latch',
      label: '先排队，稍后自动唤醒',
      sublabel: '记录待唤醒标记',
      x: 842,
      y: 108,
      w: 214,
      h: 40,
      tone: 'warn',
    },
    {
      id: 'dsh-t-reject',
      label: '停止本轮（被拦截）',
      sublabel: '拒绝 · 仍经 09 写 turn/end',
      x: 868,
      y: 221,
      w: 186,
      h: 40,
      tone: 'danger',
    },
    {
      id: 'dsh-t-abort',
      label: '中止：用户取消',
      sublabel: '丢弃未落盘 · 经 09 写 turn/end',
      x: 74,
      y: 382,
      w: 174,
      h: 40,
      tone: 'danger',
    },
    {
      id: 'dsh-t-recovery',
      label: '中断或出错：补齐缺失结果',
      sublabel: 'ToolCallRecovery 补写 tool/result',
      x: 168,
      y: 784,
      w: 232,
      h: 40,
      tone: 'danger',
    },
  ],

  /* ========================================================================
     LAYER 1: FIXED CONTROL & LIFECYCLE EDGES
     ======================================================================== */
  edges: [
    {
      id: 'dsh-e-01-d1',
      d: 'M 560 92 L 560 105',
      tone: 'brand',
    },
    {
      id: 'dsh-e-d1-latch',
      d: 'M 656 128 L 838 128',
      tone: 'warn',
      dashed: true,
      label: '否 · 运行中或维护中',
      labelX: 747,
      labelY: 120,
      labelBg: true,
    },
    {
      id: 'dsh-e-d1-02',
      d: 'M 560 149 L 560 208',
      tone: 'brand',
      label: '是 · 启动主循环',
      labelX: 616,
      labelY: 164,
      labelBg: true,
    },
    {
      id: 'dsh-e-02-reject',
      d: 'M 810 241 L 864 241',
      tone: 'danger',
      dashed: true,
      label: '拒绝',
      labelX: 837,
      labelY: 233,
      labelBg: true,
    },
    {
      id: 'dsh-e-02-03',
      d: 'M 560 270 L 560 288',
      tone: 'brand',
    },
    {
      id: 'dsh-e-03-04',
      d: 'M 560 350 L 560 368',
      tone: 'brand',
    },
    {
      id: 'dsh-e-04-abort',
      d: 'M 310 402 L 252 402',
      tone: 'danger',
      dashed: true,
      label: '取消',
      labelX: 281,
      labelY: 394,
      labelBg: true,
    },
    {
      id: 'dsh-e-04-retry',
      d: 'M 810 402 L 866 402 Q 874 402 874 394 L 874 329 Q 874 321 866 321 L 814 321',
      tone: 'warn',
      dashed: true,
      label: '429/413 记录失败并重试',
      labelX: 882,
      labelY: 365,
      labelAnchor: 'start',
    },
    {
      id: 'dsh-e-04-d2',
      d: 'M 560 432 L 560 446',
      tone: 'brand',
    },
    {
      id: 'dsh-e-d2-05',
      d: 'M 464 470 L 318 470 Q 310 470 310 478 L 310 528',
      tone: 'brand',
      label: '是 · 有工具调用',
      labelX: 388,
      labelY: 462,
      labelBg: true,
    },
    {
      id: 'dsh-e-d2-08',
      d: 'M 656 470 L 782 470 Q 790 470 790 478 L 790 528',
      tone: 'ok',
      label: '否 · 无工具或输出截断',
      labelX: 734,
      labelY: 462,
      labelBg: true,
    },
    {
      id: 'dsh-e-05-06',
      d: 'M 310 588 L 310 600',
      tone: 'brand',
    },
    {
      id: 'dsh-e-06-07',
      d: 'M 310 660 L 310 672',
      tone: 'brand',
    },
    {
      id: 'dsh-e-07-loop',
      d: 'M 100 704 L 42 704 Q 34 704 34 696 L 34 249 Q 34 241 42 241 L 306 241',
      tone: 'brand',
      label: '进入下一步（next-step）',
      labelX: 168,
      labelY: 233,
      labelBg: true,
    },
    {
      id: 'dsh-e-07-08',
      d: 'M 520 704 L 632 704 Q 640 704 640 696 L 640 602',
      tone: 'ok',
      dashed: true,
      label: '工具主动结轮',
      labelX: 640,
      labelY: 660,
      labelBg: true,
    },
    {
      id: 'dsh-e-07-recovery',
      d: 'M 284 732 L 284 780',
      tone: 'danger',
      dashed: true,
      label: '取消 / 出错',
      labelX: 332,
      labelY: 766,
      labelBg: true,
    },
    {
      id: 'dsh-e-rec-09',
      d: 'M 400 804 L 488 804',
      tone: 'danger',
      dashed: true,
      label: '写 turn/end',
      labelX: 444,
      labelY: 796,
      labelBg: true,
    },
    {
      id: 'dsh-e-08-steer',
      d: 'M 1000 565 L 1086 565 Q 1094 565 1094 557 L 1094 198 Q 1094 190 1086 190 L 760 190 Q 752 190 752 198 L 752 208',
      tone: 'warn',
      dashed: true,
      label: '队列有新指令（steer）→ 继续下一步',
      labelX: 924,
      labelY: 183,
      labelBg: true,
    },
    {
      id: 'dsh-e-08-09',
      d: 'M 790 598 L 790 776',
      tone: 'ok',
      label: '队列为空 · 退出循环写 turn/end',
      labelX: 800,
      labelY: 696,
      labelAnchor: 'start',
      labelBg: true,
    },
    {
      id: 'dsh-e-09-01',
      d: 'M 767 840 L 767 866 Q 767 874 759 874 L 20 874 Q 12 874 12 866 L 12 71 Q 12 63 20 63 L 306 63',
      tone: 'muted',
      dashed: true,
      label: '崩溃重启：恢复日志并退回队列',
      labelX: 162,
      labelY: 56,
      labelBg: true,
    },
  ],

  /* ========================================================================
     LAYER 1 KEY NODES + LAYER 2 DRILL-IN SUB-FLOWCHARTS
     ======================================================================== */
  nodes: [
    /* ----------------------------------------------------------------------
       NODE 01: Persistent Inbox & Concurrency State Control
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n01',
      order: '01',
      moduleScope: 'packages/core/agent-loop/src/agent.ts',
      title: '消息入队与并发状态控制',
      symbol: 'send() → inbox.splice() → wakeDriver()',
      brief: '新提问与插队指令先写入持久化队列 · 用空闲/运行/维护三态防止并发冲突',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:154-254',
      kind: 'entry',
      x: 310,
      y: 34,
      w: 500,
      h: 58,
      overview:
        '所有外部输入都先写入持久化事件日志（agent/inbox/spliced），再由内部的三种状态（idle 空闲 / running 运行中 / maintenance 维护中）统一把关，确保同一会话不会同时跑两个主循环，也不会在取消或压缩收尾时漏掉新消息。',
      subflow: {
        viewBoxHeight: 294,
        portals: [
          {
            id: 'dp-1-in',
            direction: 'in',
            label: '外部发消息入口',
            sublabel: 'Web / CLI / SDK / 子 Agent',
            tone: 'brand',
            x: 16,
            y: 38,
            w: 158,
            h: 54,
          },
          {
            id: 'dp-1-maint',
            direction: 'in',
            label: '外部维护入口',
            sublabel: '/compact 或重启修复',
            tone: 'warn',
            x: 16,
            y: 174,
            w: 158,
            h: 54,
          },
          {
            id: 'dp-1-out-latch',
            direction: 'out',
            label: '先排队，稍后自动唤醒',
            sublabel: '运行中或维护中',
            tone: 'warn',
            x: 840,
            y: 26,
            w: 184,
            h: 52,
          },
          {
            id: 'dp-1-out-kick',
            direction: 'out',
            label: '空闲 → 进入 02 步前准备 →',
            sublabel: '启动 kick() 写 turn/start',
            targetNodeId: 'dsh-n02',
            tone: 'brand',
            x: 840,
            y: 104,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds1-1',
            seq: '1.1',
            title: '区分消息优先级防竞态',
            symbol: '正常排队 / 中途插队 / 静默注入',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:168-187',
            kind: 'step',
            x: 206,
            y: 32,
            w: 184,
            h: 66,
            why:
              '用户和插件发来的消息意图完全不同：正常追问应该等当前这轮干完再说；中途纠偏则希望下一步立刻生效；后台补充信息不需要把空闲的 Agent 吵醒。更棘手的是，如果用户刚点“停止”，0.2 秒后马上又发了一句新话，旧任务还没彻底收尾，新消息如果插进旧任务里就会被取消逻辑一起吞掉。',
            detail:
              '提供三种入队方式：followup() 排到下一轮（next-turn）并唤醒；steer() 排到下一步（next-step）并唤醒；inject() 排到下一步但不主动唤醒。如果在取消收尾窗口收到新消息，wakingAfterAbort 会自动把它改放到 next-turn，确保等旧任务彻底收尾后开启全新一轮。',
            reads: ['target (next-turn | next-step)', 'wakeup', 'this.phase.abort.signal.aborted'],
            writes: ['resolvedTarget'],
            codeSnippet: `const wakingAfterAbort = wakeup && this.phase.kind !== 'idle' && this.phase.abort.signal.aborted
const resolvedTarget = wakingAfterAbort ? 'next-turn' : target
this.inbox.splice(resolvedTarget, Infinity, 0, [message])
if (wakeup) this.wakeDriver(wakingAfterAbort)`,
          },
          {
            id: 'ds1-2',
            seq: '1.2',
            title: '队列变动写入持久化日志',
            symbol: '入队/出队写日志，断电不丢消息',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:173',
            kind: 'step',
            x: 414,
            y: 32,
            w: 184,
            h: 66,
            why:
              '多端（Web、CLI、子 Agent）场景下，用户可能一口气连发三条任务，或者后台定时任务往队列里塞了待办。如果待办队列只放在进程内存里，服务一重启或崩溃，还没来得及处理的排队消息就会全部蒸发。',
            detail:
              '不把队列当成临时内存数组，而是把每次入队和出队都写成只追加日志里的 agent/inbox/spliced 事件；服务重启时按顺序重放这些事件，就能原样还原崩溃前的所有排队任务。',
            reads: ['resolvedTarget', 'message'],
            writes: ['日志事件：agent/inbox/spliced'],
            codeSnippet: `// 队列内容通过只追加日志事件持久化
this.inbox.splice(resolvedTarget, Infinity, 0, [message])`,
          },
          {
            id: 'ds1-4',
            seq: '1.4',
            title: '检查状态防止并发跑重',
            symbol: '空闲才启动，忙时记待唤醒标记',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:232-254',
            kind: 'decision',
            x: 622,
            y: 32,
            w: 184,
            h: 66,
            why:
              'Web 页面、SDK 和子 Agent 可能同时往同一个会话发消息。如果不做串行状态控制，同一毫秒发来两条消息就会同时启动两个主循环，把同一个会话的日志和上下文写乱。',
            detail:
              '消息入队后直接调用 wakeDriver()：如果当前不是空闲态（正在运行或维护中），就不重复启动，只顺手记下 wakeRequested = true；只有处于空闲态（idle）时，才切换到运行态（running）并启动唯一的 kick() 主循环。',
            reads: ['this.phase.kind', 'this.lifetimeSignal.aborted'],
            writes: ['this.phase = { kind: "running", ... }', 'this.kick()'],
            codeSnippet: `if (this.phase.kind !== 'idle') {
  if (reason?.kind !== 'disposed' && (this.phase.kind === 'maintenance' || wakeAfterAbort))
    this.phase.wakeRequested = true
  return
}
this.setPhase({ kind: 'running', abort: new AbortController(), turn: lastTurn, step: 0, wakeRequested: false })
this.loopCtx.agents.withInitiator(this, () => this.kick())`,
            branches: [
              {
                condition: '当前处于空闲状态（idle）',
                outcome: '切换到运行中（running），启动 kick() 并记录 turn/start。',
                tone: 'accent',
              },
              {
                condition: '当前正在运行或维护（running / maintenance）',
                outcome: '消息留在队列等待，维护或取消收尾时记录待唤醒标记。',
                tone: 'warn',
              },
            ],
          },
          {
            id: 'ds1-3',
            seq: '1.3',
            title: '独立维护状态（维护期对外显示空闲）',
            symbol: '压缩/修复时锁住写入，结束自动唤醒',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:154-166, 201-222',
            kind: 'guard',
            tone: 'warn',
            x: 206,
            y: 168,
            w: 392,
            h: 66,
            why:
              '执行手动 /compact 压缩或崩溃修复时，必须独占会话日志防止一边压缩一边跑新任务；但如果对外状态显示成“运行中”，外部界面或自动续行插件就会误以为 Agent 还在干活而报错或跳过。同时，维护期间用户新发的消息也不能丢。',
            detail:
              '由 /compact 或修复任务独立调用 runMaintenance()：内部切入 maintenance 状态锁住会话，但对外 agent.status 仍显示 idle；维护期间新到达的消息会先入队并打上 wakeRequested 标记，等维护一结束在 finally 里自动唤醒主循环处理。',
            reads: ['this.phase.kind', 'maintenance.wakeRequested'],
            writes: ['phase = maintenance', '维护结束后自动调用 wakeDriver()'],
            codeSnippet: `get status(): AgentStatus {
  return this.phase.kind === 'idle' || this.phase.kind === 'maintenance' ? 'idle' : 'running'
}
// maintenance finally:
if (cause?.kind !== 'disposed' && maintenance.wakeRequested && this.inbox.hasPending)
  this.wakeDriver()`,
          },
        ],
        edges: [
          { id: 'de1-in-1', d: 'M 174 65 L 202 65', tone: 'brand' },
          { id: 'de1-1-2', d: 'M 390 65 L 410 65', tone: 'brand' },
          { id: 'de1-2-4', d: 'M 598 65 L 618 65', tone: 'brand' },
          { id: 'de1-maint-3', d: 'M 174 201 L 202 201', tone: 'warn', dashed: true },
          {
            id: 'de1-3-4',
            d: 'M 598 201 L 708 201 Q 714 201 714 195 L 714 102',
            tone: 'warn',
            dashed: true,
            label: '维护结束补唤醒',
            labelX: 656,
            labelY: 220,
            labelBg: true,
          },
          { id: 'de1-4-latch', d: 'M 806 52 L 836 52', tone: 'warn', dashed: true },
          {
            id: 'de1-4-kick',
            d: 'M 806 82 L 820 82 Q 824 82 824 88 L 824 125 Q 824 131 830 131 L 836 131',
            tone: 'brand',
          },
        ],
        defaultStepId: 'ds1-4',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 02: preStep() — Claim, ToolStep.capture() & Pre-Step Plugins
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n02',
      order: '02',
      moduleScope: 'packages/core/agent-loop/src/agent.ts:286-346',
      title: '步前准备：取消息、固定工具版本与压缩',
      symbol: 'inbox.claim() → ToolStep.capture() → pre-step',
      brief: '取出待办消息暂存防丢失 · 固定本步可用工具版本防热更新错配 · 达阈值再压缩',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:286-346',
      kind: 'process',
      x: 310,
      y: 212,
      w: 500,
      h: 58,
      overview:
        '每一步发给模型前，preStep() 依次完成 4 件事：从收件箱暂存认领消息、固定当下可用工具的版本清单（防止模型思考中途插件热更新导致参数错配）、拼装系统提示词，以及运行步前插件链检查上下文是否需要压缩。',
      subflow: {
        viewBoxHeight: 344,
        portals: [
          {
            id: 'dp-2-in',
            direction: 'in',
            label: '← 来自 01 / 07 / 08',
            sublabel: '取 next-turn 或 next-step',
            targetNodeId: 'dsh-n01',
            tone: 'brand',
            x: 14,
            y: 52,
            w: 162,
            h: 54,
          },
          {
            id: 'dp-2-out-empty',
            direction: 'out',
            label: '空消息直接结束',
            sublabel: '0 Token → 写 turn/end',
            targetNodeId: 'dsh-n09',
            tone: 'ok',
            x: 842,
            y: 50,
            w: 182,
            h: 52,
          },
          {
            id: 'dp-2-out-reject',
            direction: 'out',
            label: '停止本轮（被拦截）',
            sublabel: '插件拒绝 → 写 turn/end',
            targetNodeId: 'dsh-n09',
            tone: 'danger',
            x: 842,
            y: 180,
            w: 182,
            h: 52,
          },
          {
            id: 'dp-2-out-next',
            direction: 'out',
            label: '进入 03 · 组装请求 →',
            sublabel: '携带提示词与工具快照',
            targetNodeId: 'dsh-n03',
            tone: 'brand',
            x: 842,
            y: 256,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds2-1',
            seq: '2.1',
            title: '暂存取出待办消息（出错可退回）',
            symbol: '先标记暂存，未落盘前异常可退回',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:290',
            kind: 'step',
            x: 210,
            y: 46,
            w: 274,
            h: 64,
            why:
              '从队列里取出消息后，还要经过组装提示词、检查权限、连接模型等多个步骤。如果刚一取出就直接从队列彻底删掉，万一还没来得及发给模型就网络报错或被取消，用户的这条提问就会彻底丢失。',
            detail:
              '本轮第 1 步从 next-turn 取消息，后续步从 next-step 取消息，取出后先放入暂存认领区（claim）；只要在正式写入 step/start 之前发生异常或取消，异常处理会自动调 inbox.returnClaims() 把消息原样退回队头。',
            reads: ['target', 'position.turn'],
            writes: ['claimed 消息列表', '暂存认领状态'],
            codeSnippet: `const claimed = this.inbox.claim(target, position.turn)
// 异常退出时自动退回未落盘消息：this.inbox.returnClaims()`,
          },
          {
            id: 'ds2-2',
            seq: '2.2',
            title: '固定本步可用工具版本',
            symbol: '记下本步工具清单，防热更新错配',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:295',
            kind: 'guard',
            tone: 'brand',
            x: 518,
            y: 46,
            w: 284,
            h: 64,
            why:
              '插件系统允许对话中途随时热更新或卸载工具。如果模型刚按旧版参数格式（例如 { keyword }）决定调用某工具，思考那几秒里插件刚好升级成新版（参数改成 { query }），执行时直接按名字去查就会把旧参数硬塞给新版代码，轻则报错、重则行为错乱。',
            detail:
              '在发给模型前，用 ToolStep.capture() 把当下这一批可用工具的引用固定下来。等模型返回工具调用时，执行阶段会拿这份清单核对：如果某个工具中途被热替换或卸载，这一步直接安全报错，新版本工具留到下一步再交给模型使用。',
            reads: ['this.loopCtx.tools（动态工具注册表）'],
            writes: ['本步固定的 toolStep 快照'],
            codeSnippet: `const toolStep = ToolStep.capture(this.loopCtx.tools, this)
// 传给 systemPrompt.assemble() 以及后续的 tools.execute({ toolStep })`,
          },
          {
            id: 'ds2-3',
            seq: '2.3',
            title: '拼装系统提示词与工具说明',
            symbol: '工具说明随工具绑定，保前缀稳定',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:296',
            kind: 'step',
            x: 210,
            y: 174,
            w: 274,
            h: 66,
            why:
              '如果把几十个工具的使用说明硬编码写死在全局系统提示词里，一旦某个工具被禁用或卸载，模型仍然能看见它的说明，就会不断尝试调用不存在的工具；同时，系统提示词如果每轮变动开头内容，还会破坏服务端前缀缓存。',
            detail:
              '按当前模型和刚刚固定的本步工具清单拼装系统提示词：只有本步确实可用的工具，它的使用说明才会被拼进来；同时保持第 0 条系统消息稳定不变，插件热更新只在对话末尾追加声明，最大化命中自动前缀缓存。',
            reads: ['modelSelection', 'toolStep'],
            writes: ['assembly（系统提示词与增量更新）'],
            codeSnippet: `const assembly = await this.loopCtx.systemPrompt.assemble({
  ...assembleContextFor(this, signal),
  modelSelection: selection,
  toolStep,
})`,
          },
          {
            id: 'ds2-4',
            seq: '2.4',
            title: '步前插件、空消息早退与拦截',
            symbol: '按需压缩 · 空消息零消耗直接结束',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:298-311, 336-346',
            kind: 'decision',
            x: 518,
            y: 174,
            w: 284,
            h: 66,
            why:
              '平时不动历史才能保住前缀缓存，超阈值再集中压缩；同时如果插件拦截（reject）或第 0 步经过处理后待发消息为空，没必要白花钱调一次模型，应直接跳过模型调用、走统一收尾结束本轮。',
            detail:
              '顺序运行 agent/pre-step 插件（达阈值写入压缩替换事件）：① 若插件返回 reject，标记 blocked 直接结束；② 若放行后发现本轮第 0 步消息列表为空（或已标记结束且无新消息），直接零消耗跳到 finally 写 turn/end；③ 有有效消息时才进入步骤 03。',
            reads: ['claimed', 'assembly', 'decision.messages.length', '步前压缩/风控插件'],
            writes: ['PreStepDecision (enter | reject)', '压缩替换事件（达阈值时）'],
            codeSnippet: `const decision = await this.dispatch.waterfall('agent/pre-step', ..., defaultEnter)
if (decision.kind === 'reject') { turnEnds = { kind: 'blocked' }; return false }
if (phase.step === 0 && decision.messages.length === 0) {
  turnEnds = { kind: 'completed' }; return false // 0 Token 早退
}`,
            branches: [
              {
                condition: '插件返回 reject',
                outcome: '标记 blocked 退回队列，跳过模型调用，走 09 写 turn/end。',
                tone: 'danger',
              },
              {
                condition: '放行但消息为空（step === 0 且 messages.length === 0）',
                outcome: '不调模型、消耗 0 Token，直接走 09 写 turn/end 结束。',
                tone: 'ok',
              },
              {
                condition: '放行且有待发消息',
                outcome: '带着系统提示词与固定工具清单进入步骤 03。',
                tone: 'accent',
              },
            ],
          },
        ],
        edges: [
          { id: 'de2-in-1', d: 'M 176 78 L 206 78', tone: 'brand' },
          { id: 'de2-1-2', d: 'M 484 78 L 514 78', tone: 'brand' },
          {
            id: 'de2-2-3',
            d: 'M 660 110 L 660 138 Q 660 144 654 144 L 353 144 Q 347 144 347 150 L 347 170',
            tone: 'brand',
          },
          { id: 'de2-3-4', d: 'M 484 207 L 514 207', tone: 'brand' },
          {
            id: 'de2-4-empty',
            d: 'M 802 186 L 816 186 Q 822 186 822 180 L 822 82 Q 822 76 828 76 L 838 76',
            tone: 'ok',
            dashed: true,
          },
          { id: 'de2-4-rej', d: 'M 802 206 L 838 206', tone: 'danger', dashed: true },
          {
            id: 'de2-4-next',
            d: 'M 660 240 L 660 277 Q 660 283 666 283 L 838 283',
            tone: 'brand',
            label: '放行',
            labelX: 748,
            labelY: 275,
            labelBg: true,
          },
        ],
        defaultStepId: 'ds2-2',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 03: step/start, prepareRequest(), firstAttempt & deriveMessages()
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n03',
      order: '03',
      moduleScope: 'packages/core/agent-loop/src/agent.ts · session/src/surface.ts',
      title: '组装请求：记录起点并生成模型上下文',
      symbol: 'prepareRequest() → deriveMessages()',
      brief: '挂载工具恢复器 · 仅首次尝试落盘用户提问防重复 · 从日志生成只读模型上下文',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:348-354, 430-461 · surface.ts:74-105',
      kind: 'process',
      x: 310,
      y: 292,
      w: 500,
      h: 58,
      overview:
        '本步把日志写入顺序理清：先记录 step/start 并挂载实时恢复器，绑定好模型适配器后才仅在首次尝试写入 user/message（避免出错重试时把用户提问记两遍），最后从只追加日志生成发给模型的只读消息列表。',
      subflow: {
        viewBoxHeight: 334,
        portals: [
          {
            id: 'dp-3-in',
            direction: 'in',
            label: '← 来自 02 · 步前准备',
            sublabel: '首次尝试（firstAttempt=true）',
            targetNodeId: 'dsh-n02',
            tone: 'brand',
            x: 14,
            y: 44,
            w: 162,
            h: 54,
          },
          {
            id: 'dp-3-retry',
            direction: 'in',
            label: '↩ 来自 04 · 出错重试',
            sublabel: 'firstAttempt === false',
            targetNodeId: 'dsh-n04',
            tone: 'warn',
            x: 14,
            y: 120,
            w: 162,
            h: 54,
          },
          {
            id: 'dp-3-out',
            direction: 'out',
            label: '进入 04 · 流式调用 →',
            sublabel: '携带冻结的模型上下文',
            targetNodeId: 'dsh-n04',
            tone: 'brand',
            x: 842,
            y: 196,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds3-1',
            seq: '3.1',
            title: '标记本步起点并开启工具配对追踪',
            symbol: '写 step/start，实时追踪未完成工具',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:348-354',
            kind: 'step',
            x: 210,
            y: 38,
            w: 274,
            h: 64,
            why:
              '模型发出工具调用后，只要工具跑了一半出错或被用户取消，日志里就会留下“有调用、没结果”的残缺记录，下一次请求大模型会直接报 400 协议错误。必须在每一步开始时就做好追踪准备。',
            detail:
              '写入 step/start 明确这一步的日志边界，并立刻订阅会话事件流开启 ToolCallRecovery：实时记下本步哪些 tool_call 已经发出、哪些拿到了 tool/result，一旦后续中途异常就能精准补齐缺失项。',
            reads: ['turn', 'step'],
            writes: ['日志事件：step/start', 'ToolCallRecovery 监听'],
            codeSnippet: `this.session.append('step/start', { turn, step })
const toolRecovery = new ToolCallRecovery()
const stopRecovery = this.ctx.on('session/event', (session, event) => {
  if (session === this.session) toolRecovery.observe(event)
})`,
          },
          {
            id: 'ds3-2',
            seq: '3.2',
            title: '先准备好模型连接与鉴权',
            symbol: '鉴权失败或取消不污染会话日志',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:432',
            kind: 'step',
            x: 518,
            y: 38,
            w: 284,
            h: 64,
            why:
              '发请求前需要解析模型路由、拉取最新鉴权凭据和重试策略，这期间可能因为没配 Key 失败或被用户立刻取消。如果在此之前就把用户提问写进对话日志，日志里就会多出一条根本没发出去的悬空提问。',
            detail:
              '先异步执行 prepareRequest() 绑定底层模型适配器并校验取消信号；确认一切就绪可以真正发出请求后，才进入下一步把用户消息正式写入日志。',
            reads: ['decision.selection', 'signal'],
            writes: ['{ config, preparedCall }'],
            codeSnippet: `let firstAttempt = true
const { config, preparedCall } = await this.prepareRequest(
  turn, step, decision.selection, signal,
)`,
          },
          {
            id: 'ds3-3',
            seq: '3.3',
            title: '仅首次尝试把用户提问写入日志',
            symbol: '429/413 重试时跳过，绝不重复记提问',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:442-455',
            kind: 'guard',
            tone: 'warn',
            x: 210,
            y: 190,
            w: 274,
            h: 66,
            why:
              '如果这一步发给大模型时碰到 429 限流或 413 报错，系统会跳回步骤 03 重新发送。如果不做区分每次都写一遍 user/message，重试 3 次后对话历史里就会出现 3 条一模一样的用户提问，把模型彻底绕晕。',
            detail:
              '用 firstAttempt 标志区分首次发送和重试：只有首次尝试才把用户消息写入日志，并在系统提示词真正变化时补写 system/message；随后立刻将 firstAttempt 置为 false，后续无论重试几次都不会重复记录提问。',
            reads: ['firstAttempt', 'decision.messages', 'assembly.systemUpdates(!firstAttempt)'],
            writes: ['user/message（仅首次）', 'firstAttempt = false'],
            codeSnippet: `for (const { message, intent } of assembly.systemUpdates(!firstAttempt)) { ... }
if (firstAttempt) {
  for (const msg of decision.messages)
    this.session.append('user/message', msg, { surfaceOp: 'append' })
}
firstAttempt = false`,
          },
          {
            id: 'ds3-4',
            seq: '3.4',
            title: '从日志生成模型上下文并设为只读',
            symbol: '过滤审计行 · 模型看压缩版 / 人看全文',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:461, 710-716 · surface.ts:89',
            kind: 'step',
            x: 518,
            y: 190,
            w: 284,
            h: 66,
            why:
              '只追加日志里既有人和模型的对话，也混着 step/start、失败尝试、内部审计等控制记录，不能原样全发给大模型；而且压缩后如果直接删掉旧原文，用户刷新页面就看不到之前聊过什么了。另外如果插件不小心改了发给模型的消息对象，还会破坏缓存与一致性。',
            detail:
              'buildRequest() 调用 session.deriveMessages() 只提取带 surfaceOp 标记的 5 类模型可见事件，并用 WeakSet 按对象增量深层冻结为只读；压缩后模型只读替换后的精简视图，而前端界面读原始追加流，重启后历史全文依然 100% 可见。',
            reads: ['会话只追加日志', 'surfaceOp (append | replace)', 'this.frozenMessages'],
            writes: ['只读冻结的 boundaryMessages'],
            codeSnippet: `const boundaryMessages = session.deriveMessages()
for (const message of boundaryMessages) {
  if (this.frozenMessages.has(message)) continue
  deepFreeze(message)
  this.frozenMessages.add(message)
}
Object.freeze(boundaryMessages)`,
            branches: [
              {
                condition: '历史做过压缩（存在 surfaceOp: replace）',
                outcome: '模型只接收压缩后的精简历史，界面依然完整显示全部原对话。',
                tone: 'accent',
              },
            ],
          },
        ],
        edges: [
          { id: 'de3-in-1', d: 'M 176 70 L 206 70', tone: 'brand' },
          {
            id: 'de3-ret-2',
            d: 'M 176 147 L 498 147 Q 504 147 504 141 L 504 82 Q 504 76 510 76 L 514 76',
            tone: 'warn',
            dashed: true,
          },
          { id: 'de3-1-2', d: 'M 484 70 L 514 70', tone: 'brand' },
          {
            id: 'de3-2-3',
            d: 'M 660 102 L 660 156 Q 660 162 654 162 L 353 162 Q 347 162 347 168 L 347 186',
            tone: 'brand',
          },
          { id: 'de3-3-4', d: 'M 484 223 L 514 223', tone: 'brand' },
          { id: 'de3-4-out', d: 'M 802 223 L 838 223', tone: 'brand' },
        ],
        defaultStepId: 'ds3-4',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 04: Streaming Push Only -> live.settle() Commit Boundary
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n04',
      order: '04',
      moduleScope: 'packages/core/agent-loop/src/agent.ts:462-569',
      title: '流式输出到界面，完整落盘后再分流',
      symbol: 'AssistantStreamAttempt → live.settle()',
      brief: '流式阶段不提前跑工具 · 回复完整后先落盘拿到序号 seq · 报错记失败尝试并重试',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:481-569',
      kind: 'process',
      x: 310,
      y: 372,
      w: 500,
      h: 60,
      overview:
        '与 Claude Code 边流式边跑只读工具不同，DeepSeek Harness 坚持「先完整落盘，再执行工具」：流式输出期间只把文字推给前端界面，绝不提前触发外部操作；回复结束后先通过 live.settle() 写入不可改日志拿到递增序号（seq），再决定走工具还是结束。',
      subflow: {
        viewBoxHeight: 374,
        portals: [
          {
            id: 'dp-4-in',
            direction: 'in',
            label: '← 来自 03 · 上下文就绪',
            sublabel: 'boundaryMessages',
            targetNodeId: 'dsh-n03',
            tone: 'brand',
            x: 14,
            y: 52,
            w: 162,
            h: 54,
          },
          {
            id: 'dp-4-out-retry',
            direction: 'out',
            label: '↩ 重试 → 回到 03',
            sublabel: 'firstAttempt = false',
            targetNodeId: 'dsh-n03',
            tone: 'warn',
            x: 842,
            y: 44,
            w: 182,
            h: 54,
          },
          {
            id: 'dp-4-out-abort',
            direction: 'out',
            label: '中止：流式取消',
            sublabel: '没有提前跑任何工具',
            tone: 'danger',
            x: 842,
            y: 126,
            w: 182,
            h: 52,
          },
          {
            id: 'dp-4-out-tools',
            direction: 'out',
            label: '有工具 → 05 准备阶段',
            sublabel: 'toolCalls.length > 0',
            targetNodeId: 'dsh-n05',
            tone: 'brand',
            x: 842,
            y: 210,
            w: 182,
            h: 52,
          },
          {
            id: 'dp-4-out-stop',
            direction: 'out',
            label: '无工具 → 08 结束检查',
            sublabel: 'completed 或 max-tokens',
            targetNodeId: 'dsh-n08',
            tone: 'ok',
            x: 842,
            y: 292,
            w: 182,
            h: 52,
          },
        ],
        steps: [
          {
            id: 'ds4-1',
            seq: '4.1',
            title: '流式输出只推界面，不提前跑工具',
            symbol: '用极小等待换取流式取消零副作用',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:474-480',
            kind: 'step',
            x: 210,
            y: 46,
            w: 274,
            h: 66,
            why:
              '如果在模型一边吐字时就提前去改文件或跑命令，一旦用户看着回复不对劲中途点取消，外部世界已经被改动了一半，很难干净撤回。',
            detail:
              '逐块接收模型流式输出并实时推送到前端渲染，期间严格不执行任何外部工具；确保在回复彻底完成并落盘前，磁盘和外部环境保持零副作用。',
            reads: ['模型异步流', 'signal'],
            writes: ['流式缓冲', '前端展示帧'],
            codeSnippet: `// 流式期间只推界面，不提前触发任何外部工具
for await (const chunk of stream) {
  signal.throwIfAborted()
  live.push(chunk)
}`,
          },
          {
            id: 'ds4-2',
            seq: '4.2',
            title: '请求报错时记审计记录并决定重试',
            symbol: '写 assistant/attempt（模型不可见）',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:524-546',
            kind: 'decision',
            tone: 'warn',
            x: 518,
            y: 46,
            w: 284,
            h: 66,
            why:
              '遇到 429 限流、临时断网或 413 提示词过长时，一方面要保留失败现场方便排障，另一方面不能把失败的半截废话写进模型上下文，否则下次重试模型会看见一堆报错垃圾。',
            detail:
              '失败时写入一条模型不可见的 assistant/attempt 审计事件，再把错误交给 agent/request-error 插件链（如退避重试插件、超长压缩插件）；只要插件返回 retry，就跳回步骤 03 重新发送。',
            reads: ['live.finish.kind', 'preparedCall?.retryPolicy'],
            writes: ['assistant/attempt（仅审计）', 'continue 重试或抛出 LlmError'],
            codeSnippet: `if (finish.kind === 'error' || finish.kind === 'aborted') {
  live.settle('assistant/attempt', () => this.session.append('assistant/attempt', { turn, step, stream: live.stream }).seq)
  const action = await this.dispatch.waterfall('agent/request-error', { turn, step, failure: finish.failure, ... }, defaultNone)
  if (action?.kind !== 'retry') throw LlmError.fromFailure(finish.failure)
  continue // 跳回步骤 03（firstAttempt 已为 false，不重复记提问）
}`,
          },
          {
            id: 'ds4-3',
            seq: '4.3',
            title: '流式取消时丢弃未落盘的工具调用',
            symbol: '只保留已输出文字，不留孤立工具',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:484-507',
            kind: 'guard',
            tone: 'danger',
            x: 210,
            y: 164,
            w: 274,
            h: 66,
            why:
              '用户在模型生成到一半时点取消，此时模型可能已经输出了一段解释文字，末尾还跟着一个写了一半的 tool_call。如果把半截 tool_call 留进历史，下一轮提问 API 就会因为缺少对应 tool_result 而直接报错。',
            detail:
              '捕获取消信号后，调用 live.interruptedBlocks() 只保留已经生成的非空文字落盘（标记 interrupted: true），直接丢弃所有未落盘的 tool_call；如果连文字都没生成出来，则只记一条审计记录，保证历史完全干净。',
            reads: ['signal.aborted', 'live.interruptedBlocks()'],
            writes: ['assistant/message (interrupted: true) 或 assistant/attempt'],
            codeSnippet: `if (signal.aborted) {
  const content = live.interruptedBlocks() // 只保留已输出文字，丢弃未落盘 tool_call
  if (content.length > 0) {
    live.settle('assistant/message', () =>
      this.session.append('assistant/message', { turn, step, message, interrupted: true }, { surfaceOp: 'append' }).seq)
  }
}`,
          },
          {
            id: 'ds4-4',
            seq: '4.4',
            title: '整条回复先落盘拿序号，再决定分流',
            symbol: 'live.settle() 确立不可逆边界',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:548-570',
            kind: 'decision',
            tone: 'ok',
            x: 518,
            y: 230,
            w: 284,
            h: 72,
            why:
              '只追加日志要求所有后续事件（比如工具调用结果、中断补齐）都能准确关联到哪一条模型回复；同时如果模型已经因为输出上限被截断（max-tokens），末尾可能挂着残缺内容，绝对不能拿残缺结果继续跑工具。',
            detail:
              '回复完整闭合后，先调用 live.settle() 把整条 assistant/message 写入只追加日志拿到永久递增序号 seq；随后先判断是不是 max-tokens（是就直接返回截断状态跳过工具），再看有没有 toolCalls 决定走工具执行还是结束检查。',
            reads: ['live.blocks()', 'live.finish.kind'],
            writes: ['assistant/message（永久 seq）', '决定走工具分支或结束检查'],
            codeSnippet: `live.settle('assistant/message', () =>
  this.session.append('assistant/message', { turn, step, message, stream: live.stream }, { surfaceOp: 'append' }).seq,
)
if (finish.kind === 'max-tokens') return { kind: 'max-tokens' }
const toolCalls = message.content.filter(b => b.type === 'tool-call')
if (toolCalls.length === 0) return { kind: 'completed' }`,
            branches: [
              {
                condition: '触发输出上限（max-tokens）',
                outcome: '返回并锁定 max-tokens 结束原因，防止后续长任务插件空转。',
                tone: 'warn',
              },
              {
                condition: '存在工具调用（toolCalls > 0）',
                outcome: '带着本步工具快照进入步骤 05 工具流水线。',
                tone: 'accent',
              },
              {
                condition: '没有工具调用（toolCalls === 0）',
                outcome: '返回 completed 进入步骤 08 结束前检查。',
                tone: 'ok',
              },
            ],
          },
        ],
        edges: [
          { id: 'de4-in-1', d: 'M 176 79 L 206 79', tone: 'brand' },
          { id: 'de4-1-2', d: 'M 484 79 L 514 79', tone: 'warn', dashed: true },
          { id: 'de4-1-3', d: 'M 347 112 L 347 160', tone: 'danger', dashed: true },
          {
            id: 'de4-1-4',
            d: 'M 484 96 L 498 96 Q 504 96 504 102 L 504 260 Q 504 266 510 266 L 514 266',
            tone: 'ok',
          },
          { id: 'de4-2-retry', d: 'M 802 71 L 838 71', tone: 'warn', dashed: true },
          {
            id: 'de4-3-abort',
            d: 'M 484 197 L 818 197 Q 824 197 824 191 L 824 158 Q 824 152 830 152 L 838 152',
            tone: 'danger',
            dashed: true,
          },
          {
            id: 'de4-4-tools',
            d: 'M 802 250 L 820 250 Q 824 250 824 244 L 824 242 Q 824 236 830 236 L 838 236',
            tone: 'brand',
          },
          {
            id: 'de4-4-stop',
            d: 'M 802 284 L 820 284 Q 824 284 824 290 L 824 312 Q 824 318 830 318 L 838 318',
            tone: 'ok',
          },
        ],
        defaultStepId: 'ds4-4',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 05: Tool Pipeline Stage ① prepare (with pre-start tool/call log)
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n05',
      order: '05',
      moduleScope: 'packages/core/tools/src/batch.ts · pipeline.ts',
      title: '准备阶段：先记启动事件、冻参数与安全检查',
      symbol: 'tool/call → deepFreeze → pre-execute → guard',
      brief: '先落盘 tool/call 记启动序号 · 核对步骤 02 工具版本 · 冻结参数 · 审批叠加不可绕过守卫',
      sourceRef: 'packages/core/tools/src/batch.ts:154-160 · pipeline.ts:198-344',
      kind: 'gate',
      x: 100,
      y: 532,
      w: 420,
      h: 56,
      overview:
        '每个工具进入准备阶段前先写一条 tool/call 启动审计记录并记下序号（崩溃恢复据此区分工具“是否已开始执行”），随后核对步骤 02 固定的工具版本、深层冻结参数禁止插件改写，再依次过审批与不可绕过的同步安全守卫。',
      subflow: {
        viewBoxHeight: 334,
        portals: [
          {
            id: 'dp-5-in',
            direction: 'in',
            label: '← 来自 04 · toolCalls',
            sublabel: '携带本步工具快照',
            targetNodeId: 'dsh-n04',
            tone: 'brand',
            x: 14,
            y: 50,
            w: 158,
            h: 54,
          },
          {
            id: 'dp-5-out-deny',
            direction: 'out',
            label: '↩ 拒绝 / 拦截 → 07',
            sublabel: '跳过执行，直接记报错',
            targetNodeId: 'dsh-n07',
            tone: 'warn',
            x: 842,
            y: 244,
            w: 182,
            h: 54,
          },
          {
            id: 'dp-5-out-disp',
            direction: 'out',
            label: '通过 → 06 执行阶段',
            sublabel: '进入并发/串行调度',
            targetNodeId: 'dsh-n06',
            tone: 'ok',
            x: 842,
            y: 162,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds5-0',
            seq: '5.1',
            title: '先落盘工具启动记录',
            symbol: '写 tool/call 拿序号，供崩溃区分',
            sourceRef: 'packages/core/tools/src/batch.ts:154-160',
            kind: 'step',
            tone: 'brand',
            x: 206,
            y: 44,
            w: 186,
            h: 64,
            why:
              '如果在工具跑完后才一起写“启动”和“结果”两条日志，进程一旦在执行中途断电，硬盘上将分不清这个工具是“压根没开始跑”还是“已经发出了副作用但没来得及写结果”。先落盘启动事件，正是步骤 09 精准区分 TOOL_OUTCOME_UNKNOWN 与 TOOL_NOT_STARTED 的前提。',
            detail:
              '在调用 pipeline.prepare() 之前，batch 调度器先通过 settlement.start() 立即写入一条仅用于审计的 tool/call 事件并记下它的日志序号 callSeq；后续步骤 07 写入 tool/result 时会引用这个序号配对。',
            reads: ['call.block', 'settlement.start'],
            writes: ['日志事件：tool/call', 'callSeqs[index]'],
            codeSnippet: `// 在进入 prepare() 和 dispatch() 之前先落盘 tool/call
callSeqs[index] = settlement.start(call.block)
const prepared = await pipeline.prepare(call.exec)`,
          },
          {
            id: 'ds5-1',
            seq: '5.2',
            title: '核对本步工具版本',
            symbol: '按步骤 02 固定清单查找',
            sourceRef: 'packages/core/tools/src/pipeline.ts:198-232',
            kind: 'step',
            x: 410,
            y: 44,
            w: 186,
            h: 64,
            why:
              '模型刚决定调用某个工具时，插件可能正好在后台热升级或被卸载。如果不拿步骤 02 记下的清单核对一遍，就直接按名字去调最新版工具，很容易把旧格式参数传给新代码引发误操作。',
            detail:
              '严格按步骤 02 传下来的 toolStep 查找当时对应的工具定义和目标运行环境（本机、容器或远端 SSH）；如果该工具中途被替换、卸载或被策略拒认，立即拒绝执行，不触发后续任何回调。',
            reads: ['exec.toolStep', 'call.name'],
            writes: ['工具定义对象', '目标执行环境'],
            codeSnippet: `visible = this.lookup(call, () => this.source.get(name, agent, exec.toolStep))
const rejection = this.lookup(call, () => this.source.reject?.(exec))
if (rejection !== undefined) refusal = { error: rejection }`,
          },
          {
            id: 'ds5-2',
            seq: '5.3',
            title: '冻结参数禁插件改写',
            symbol: '日志与实际执行逐字节一致',
            sourceRef: 'packages/core/tools/src/pipeline.ts:210-215',
            kind: 'guard',
            tone: 'brand',
            x: 614,
            y: 44,
            w: 188,
            h: 64,
            why:
              '如果允许前置插件偷偷修改模型传进来的工具参数，审计日志里记着模型“要读 A 文件”，实际执行的却变成了“改 B 文件”，事后出安全事故根本查不清到底是谁改的、模型本来想干什么。',
            detail:
              '先校验参数可以无损 JSON 序列化，再用 deepFreeze() 把整个参数对象彻底冻结为只读；与 Claude Code 允许前置钩子改参的设计不同，这里强制保证“模型说执行什么，日志就记什么，实际就跑什么”。',
            reads: ['exec.arguments'],
            writes: ['args = { value: deepFreeze(detached) }'],
            codeSnippet: `const detached = snapshotJsonValue(exec.arguments)
if (detached === undefined)
  throw new TypeError('tool execution arguments must be losslessly JSON-serializable')
args = { value: deepFreeze(detached) }`,
          },
          {
            id: 'ds5-3',
            seq: '5.4',
            title: '权限策略判断与人工审批',
            symbol: '按策略自动放行、拒绝或弹窗确认',
            sourceRef: 'packages/core/tools/src/pipeline.ts:314-327',
            kind: 'decision',
            x: 206,
            y: 174,
            w: 278,
            h: 66,
            why:
              '不同工具风险差异巨大：读项目源码可以自动放行，但执行删文件、改配置或调用外部接口需要按企业策略拦截或请人工把关。',
            detail:
              '顺序运行 tools/pre-execute 权限插件链，得出允许（allow）、询问（ask）、拒绝（deny）或取消（cancel）；命中 ask 时挂起当前工具调用，等用户点击确认或拒绝后再继续。',
            reads: ['exec（只读参数）', '权限策略插件'],
            writes: ['decision: PreToolDecision'],
            codeSnippet: `const gate = await this.ctx.waterfall(carrier, 'tools/pre-execute', exec, defaultAllow)
const { decision } = gate.kind === 'ask'
  ? await this.serviceAsk(exec, gate)
  : { decision: gate, approvalCancelled: false }`,
          },
          {
            id: 'ds5-4',
            seq: '5.5',
            title: '不可绕过的同步安全守卫',
            symbol: '全自动免审模式也绝不能越过红线',
            sourceRef: 'packages/core/tools/src/pipeline.ts:328-344',
            kind: 'guard',
            tone: 'danger',
            x: 518,
            y: 174,
            w: 284,
            h: 66,
            why:
              '用户经常为了图省事开启“全自动免审模式”，或者某个自定义权限插件写错了逻辑误放行了高危命令（比如清空系统目录、读取密钥文件）。系统必须有一道无论什么模式都绕不过的硬安全底线。',
            detail:
              '即使前面审批返回 allow，也必须同步跑完所有注册的 guard() 安全守卫；守卫只有“否决”或“弃权”两种结果（没有放行权），只要任一守卫否决，立刻跳过执行阶段、磁盘零改动，直接返回报错给模型。',
            reads: ['decision.kind === "allow"', '同步安全守卫列表'],
            writes: ['放行 dispatch 或直接生成报错结果'],
            codeSnippet: `const denial = decision.kind === 'allow' ? this.tools.checkGuards(exec) : decision
if (denial !== undefined) {
  return { kind: 'post-result', exec, result: materializeError(denial.reason) }
}
return { kind: 'dispatch', exec }`,
            branches: [
              {
                condition: '审批允许且所有安全守卫通过',
                outcome: '返回 dispatch，进入步骤 06 实际执行。',
                tone: 'ok',
              },
              {
                condition: '被拒绝或命中安全守卫拦截',
                outcome: '跳过执行阶段直接去步骤 07 记录 isError: true，磁盘零改动。',
                tone: 'warn',
              },
            ],
          },
        ],
        edges: [
          { id: 'de5-in-0', d: 'M 172 76 L 202 76', tone: 'brand' },
          { id: 'de5-0-1', d: 'M 392 76 L 406 76', tone: 'brand' },
          { id: 'de5-1-2', d: 'M 596 76 L 610 76', tone: 'brand' },
          {
            id: 'de5-2-3',
            d: 'M 708 108 L 708 138 Q 708 144 702 144 L 351 144 Q 345 144 345 150 L 345 170',
            tone: 'brand',
          },
          { id: 'de5-3-4', d: 'M 484 207 L 514 207', tone: 'brand' },
          { id: 'de5-4-disp', d: 'M 802 189 L 838 189', tone: 'ok' },
          {
            id: 'de5-4-deny',
            d: 'M 660 240 L 660 265 Q 660 271 666 271 L 838 271',
            tone: 'warn',
            dashed: true,
            label: '拒绝 / 守卫拦截',
            labelX: 748,
            labelY: 263,
            labelBg: true,
          },
        ],
        defaultStepId: 'ds5-0',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 06: Tool Pipeline Stage ② dispatch
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n06',
      order: '06',
      moduleScope: 'packages/core/tools/src/batch.ts',
      title: '执行阶段：只读并发池与写操作串行',
      symbol: 'executeToolBatch(MAX=10) · ctx.fs / subprocess',
      brief: '只读最多 10 并发 · 写操作串行防冲突 · 通过抽象执行接口适配本机/容器/SSH',
      sourceRef: 'packages/core/tools/src/batch.ts:24, 54-85',
      kind: 'process',
      x: 100,
      y: 604,
      w: 420,
      h: 56,
      overview:
        '工具流水线第 2 阶段根据是否修改状态自动调度：只读调用进入最多 10 并发的池子，写文件和命令串行执行；所有底层 I/O 都通过抽象接口（ctx.fs / ctx.subprocess）解耦，同时产出结构化数据和文本结果。',
      subflow: {
        viewBoxHeight: 300,
        portals: [
          {
            id: 'dp-6-in',
            direction: 'in',
            label: '← 来自 05 · 准备通过',
            sublabel: '已过冻结、审批与守卫',
            targetNodeId: 'dsh-n05',
            tone: 'ok',
            x: 14,
            y: 94,
            w: 158,
            h: 54,
          },
          {
            id: 'dp-6-out-ok',
            direction: 'out',
            label: '进入 07 · 完成阶段 →',
            sublabel: '携带 value 与 content',
            targetNodeId: 'dsh-n07',
            tone: 'brand',
            x: 842,
            y: 54,
            w: 182,
            h: 54,
          },
          {
            id: 'dp-6-out-rec',
            direction: 'out',
            label: '中断 → 补齐缺失结果',
            sublabel: 'ToolCallRecovery 防 400',
            tone: 'danger',
            x: 842,
            y: 148,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds6-1',
            seq: '6.1',
            title: '只读并发提速，写操作串行防冲突',
            symbol: '只读最多 10 并发 · 写操作排队执行',
            sourceRef: 'packages/core/tools/src/batch.ts:24, 83',
            kind: 'step',
            x: 206,
            y: 88,
            w: 274,
            h: 66,
            why:
              '模型一轮经常要查十几个文件，如果逐个串行太慢；但如果不管并发上限一口气开 100 个子进程，会把机器 IO 打满。而且多个修改文件或命令操作如果并发执行，会互相覆盖把代码改坏。',
            detail:
              'executeToolBatch() 把只读工具放进默认上限为 10 的并发池滚动执行，把写文件和命令行工具放入串行队列逐个执行，在速度和文件安全之间取得平衡。',
            reads: ['maxParallelToolCalls ?? 10', '工具并发安全标记'],
            writes: ['并发/串行任务调度'],
            codeSnippet: `export const DEFAULT_MAX_PARALLEL_TOOL_CALLS = 10
await executeToolBatch(pipeline, settlement,
  maxParallelToolCalls ?? DEFAULT_MAX_PARALLEL_TOOL_CALLS, group, mode, signal)`,
          },
          {
            id: 'ds6-2',
            seq: '6.2',
            title: '通过抽象执行接口适配多运行环境',
            symbol: '切本机 / 容器 / SSH 工具代码零改动',
            sourceRef: 'packages/core/tools/src/pipeline.ts:218-232',
            kind: 'step',
            x: 518,
            y: 48,
            w: 284,
            h: 66,
            why:
              '现代 Agent 不仅跑在开发者本机，还要跑在云端 Docker 容器、受限沙箱甚至远端 SSH 测试机里。如果每个工具都直接写死调用本机 Node 的 fs 和 child_process，换一个运行环境就得把所有工具重写一遍。',
            detail:
              '工具只依赖统一的抽象能力接口（ctx.fs、ctx.subprocess），底层后端可透明切换为本机、容器或远端环境；执行后同时返回结构化数据 value（供编程式工具脚本直接使用）和文本 content（给模型阅读）。',
            reads: ['目标环境配置', 'ctx.fs / ctx.subprocess'],
            writes: ['结构化结果 value', '模型可读文本 content'],
            codeSnippet: `// 接口、后端与工具三层解耦：
// 工具只调 ctx.fs / ctx.subprocess，底层可切换 Local / Container / SSH
// 同时返回结构化 value（给 PTC 脚本用）和模型文本 content`,
          },
          {
            id: 'ds6-3',
            seq: '6.3',
            title: '执行中断时自动补齐缺失的工具结果',
            symbol: '保证日志成对闭合，下次请求不报 400',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:361-372',
            kind: 'guard',
            tone: 'danger',
            x: 518,
            y: 142,
            w: 284,
            h: 66,
            why:
              '步骤 04 已经把包含 tool_call 的模型回复永久写入了只追加日志（不能回头删掉旧行）。如果工具跑到一半用户点停止或抛出异常，就会缺几条 tool/result，下轮再问大模型接口就会直接报 400 拒绝服务。',
            detail:
              'catch 块立即读取步骤 03 开启的 ToolCallRecovery 追踪清单，把所有已发出但没拿到结果的工具自动补写一条带错误原因的 tool/result 写入日志，保证对话历史始终合法。',
            reads: ['toolRecovery.results()'],
            writes: ['补写的 tool/result 事件（surfaceOp: append）'],
            codeSnippet: `} catch (error: unknown) {
  for (const event of toolRecovery.results()) {
    this.session.append('tool/result', event.data, { surfaceOp: 'append' })
  }
  throw error
}`,
          },
        ],
        edges: [
          { id: 'de6-in-1', d: 'M 172 121 L 202 121', tone: 'ok' },
          {
            id: 'de6-1-2',
            d: 'M 480 105 L 496 105 Q 502 105 502 99 L 502 87 Q 502 81 508 81 L 514 81',
            tone: 'brand',
          },
          {
            id: 'de6-1-3',
            d: 'M 480 137 L 496 137 Q 502 137 502 143 L 502 169 Q 502 175 508 175 L 514 175',
            tone: 'danger',
            dashed: true,
          },
          { id: 'de6-2-ok', d: 'M 802 81 L 838 81', tone: 'brand' },
          { id: 'de6-3-rec', d: 'M 802 175 L 838 175', tone: 'danger', dashed: true },
        ],
        defaultStepId: 'ds6-1',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 07: Tool Pipeline Stage ③ complete -> step/end
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n07',
      order: '07',
      moduleScope: 'packages/core/tools/src/pipeline.ts:612 · agent.ts:576',
      title: '完成阶段：大输出存文件并结束本步',
      symbol: 'post-execute → tool/result → step/end',
      brief: '超大输出先存外部文件 · 按原序写 tool/result（关联步骤 05 启动序号）· 继续下一步或主动结轮',
      sourceRef: 'packages/core/tools/src/pipeline.ts:612-648 · batch.ts:144-147 · agent.ts:375, 576-585',
      kind: 'process',
      x: 100,
      y: 676,
      w: 420,
      h: 56,
      overview:
        '工具流水线第 3 阶段按原始调用顺序收尾：先通过后置插件把超大输出转存外部文件，再按序写入配对的 tool/result（引用步骤 05 已落盘的 tool/call 序号）并把额外上下文放入 next-step，最后写 step/end——若工具主动调用 concludeTurn() 则直奔步骤 08 验收，否则回步骤 02 继续。',
      subflow: {
        viewBoxHeight: 296,
        portals: [
          {
            id: 'dp-7-in',
            direction: 'in',
            label: '← 来自 05 / 06',
            sublabel: '工具结果或拒绝信息',
            targetNodeId: 'dsh-n06',
            tone: 'brand',
            x: 14,
            y: 94,
            w: 158,
            h: 54,
          },
          {
            id: 'dp-7-out-loop',
            direction: 'out',
            label: '↩ 回到 02 · 下一步',
            sublabel: '默认继续推理（next-step）',
            targetNodeId: 'dsh-n02',
            tone: 'brand',
            x: 842,
            y: 54,
            w: 182,
            h: 54,
          },
          {
            id: 'dp-7-out-conclude',
            direction: 'out',
            label: '工具主动结轮 → 08',
            sublabel: 'concludeTurn() 进验收',
            targetNodeId: 'dsh-n08',
            tone: 'ok',
            x: 842,
            y: 156,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds7-1',
            seq: '7.1',
            title: '超大输出先存外部文件',
            symbol: '防单次大日志撑爆上下文',
            sourceRef: 'packages/core/tools/src/pipeline.ts:612-648',
            kind: 'guard',
            tone: 'warn',
            x: 206,
            y: 88,
            w: 186,
            h: 66,
            why:
              '一次测试报错或全仓搜索很容易输出几百 KB 文本。如果直接塞进会话上下文，不仅下一轮发请求瞬间花掉巨额 Token，还会立刻触发压缩、把前面真正重要的对话细节全挤掉。',
            detail:
              '在结果落盘进模型上下文之前，运行 tools/post-execute 插件链：超长输出自动转存为外部文件，上下文里只留简短摘要和文件路径，模型需要看某几行时再去按行读取；同时框架强校验插件不能同时乱改 value 和 content。',
            reads: ['工具原始输出', 'post-execute 插件链'],
            writes: ['外部临时文件', '精简后的模型可见文本'],
            codeSnippet: `await this.ctx.waterfall(carrier, 'tools/post-execute', exec, result, defaultAccept)
// 约束：不能同时替换 value 和 content，不能修改失败结果的 value`,
          },
          {
            id: 'ds7-2',
            seq: '7.2',
            title: '按原序落盘工具结果',
            symbol: '写 tool/result 关联步骤 05 序号',
            sourceRef: 'packages/core/tools/src/batch.ts:144-146 · agent.ts:572-585',
            kind: 'step',
            x: 414,
            y: 88,
            w: 186,
            h: 66,
            why:
              '工具启动事件（tool/call）已在步骤 05 执行前提前落盘并拿到序号；这里只需按模型发出的原始调用顺序把对应的结果事件（tool/result）补齐闭合，同时把工具附带的额外提示可靠传递给下一步。',
            detail:
              '通过 settlement.commit() 按原序写入模型可见的 tool/result（引用步骤 05 保存的 callSeq 完成配对）；如果工具附带了 additionalContexts，无论成功还是部分报错都会按序写进 next-step 队列供下一步读取。',
            reads: ['按序排列的工具结果', '步骤 05 的 callSeqs', 'result.additionalContexts'],
            writes: ['日志事件：tool/result', 'inbox.splice("next-step", ...)'],
            codeSnippet: `// 引用步骤 05 先写好的 callSeq，按调用原序落盘 tool/result
settlement.commit(call.block, result, callSeqs[committed])
for (const context of result.additionalContexts) {
  this.inbox.splice('next-step', this.inbox.nextStep.length, 0, [context])
}`,
          },
          {
            id: 'ds7-3',
            seq: '7.3',
            title: '写 step/end 并决定去向',
            symbol: '默认回 02 · 主动结轮去 08',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:374-383, 579',
            kind: 'decision',
            x: 622,
            y: 88,
            w: 186,
            h: 66,
            why:
              '大多数工具跑完后都需要把结果交给模型继续下一轮推理；但某些收尾型工具（例如最终交付/提交工具）执行完就已经完成整个任务，调用 concludeTurn() 可以直接进入结束验收，不必再白调一次模型。',
            detail:
              '在 finally 里解除本步配对追踪并写入 step/end；若工具未要求结轮（result.concluded 为 false），切到 next-step 回步骤 02 继续；若工具调用了 concludeTurn()，直接返回 completed 跳转步骤 08 走结束前验收。',
            reads: ['result.concluded', 'turnEnds'],
            writes: ['日志事件：step/end', '回 02（next-step）或去 08（completed）'],
            codeSnippet: `finally {
  stopRecovery()
  this.session.append('step/end', { turn, step })
}
// 若工具调用了 concludeTurn()，返回 completed 直接进入步骤 08 结束验收
return result.concluded ? { kind: 'completed' } : null`,
            branches: [
              {
                condition: '常规工具完成（result.concluded === false）',
                outcome: '写 step/end 后回到步骤 02，由模型根据结果继续推进。',
                tone: 'accent',
              },
              {
                condition: '工具显式调用 concludeTurn()（result.concluded === true）',
                outcome: '写 step/end 后直接进入步骤 08（turn-stopping）验收结束。',
                tone: 'ok',
              },
            ],
          },
        ],
        edges: [
          { id: 'de7-in-1', d: 'M 172 121 L 202 121', tone: 'brand' },
          { id: 'de7-1-2', d: 'M 392 121 L 410 121', tone: 'brand' },
          { id: 'de7-2-3', d: 'M 600 121 L 618 121', tone: 'brand' },
          {
            id: 'de7-3-loop',
            d: 'M 808 106 L 822 106 Q 826 106 826 100 L 826 87 Q 826 81 832 81 L 838 81',
            tone: 'brand',
          },
          {
            id: 'de7-3-conclude',
            d: 'M 808 138 L 822 138 Q 826 138 826 144 L 826 177 Q 826 183 832 183 L 838 183',
            tone: 'ok',
            dashed: true,
          },
        ],
        defaultStepId: 'ds7-2',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 08: step/end -> agent/turn-stopping (Queue Empty to Exit)
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n08',
      order: '08',
      moduleScope: 'packages/core/agent-loop/src/agent.ts:355-384',
      title: '结束前检查：跑验收插件，队列空才结束',
      symbol: 'step/end → agent/turn-stopping',
      brief: '先查中途插队队列 · 顺序跑验收插件 · 插件用 steer() 塞报错即继续，队列为空才退出',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:355-384',
      kind: 'gate',
      x: 580,
      y: 532,
      w: 420,
      h: 66,
      overview:
        '与 Claude Code 在主循环内置 6 项固定条件不同，DeepSeek Harness 用统一规则控制停机：先检查 next-step 队列是否为空，再把结束前检查交给外部验收插件；插件发现问题只需调 agent.steer(报错) 写入队列，队列非空就会自动继续，队列空才真正结束。',
      subflow: {
        viewBoxHeight: 350,
        portals: [
          {
            id: 'dp-8-in',
            direction: 'in',
            label: '← 来自 04 / 07',
            sublabel: '无工具或工具主动结轮',
            targetNodeId: 'dsh-n04',
            tone: 'ok',
            x: 14,
            y: 52,
            w: 162,
            h: 54,
          },
          {
            id: 'dp-8-out-steer',
            direction: 'out',
            label: '↩ 队列非空 → 回到 02',
            sublabel: '带着新指令或报错继续修',
            targetNodeId: 'dsh-n02',
            tone: 'warn',
            x: 842,
            y: 52,
            w: 182,
            h: 54,
          },
          {
            id: 'dp-8-out-break',
            direction: 'out',
            label: '队列空 → 09 结束落盘',
            sublabel: '跳出循环，写 turn/end',
            targetNodeId: 'dsh-n09',
            tone: 'ok',
            x: 842,
            y: 230,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 'ds8-1',
            seq: '8.1',
            title: '锁定输出截断状态并记录 step/end',
            symbol: '触发 max-tokens 后后续步不可覆盖',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:358-376',
            kind: 'guard',
            tone: 'warn',
            x: 210,
            y: 46,
            w: 274,
            h: 66,
            why:
              '在长任务自动续行模式下，如果某一步模型因为超过输出上限（max-tokens）被强行截断，说明模型已经写不完了。如果后面又补跑了一小步把本轮结果改写成“正常完成（completed）”，外层自动续行插件就会误以为一切顺利而继续空转。',
            detail:
              '只要本轮有任意一步返回过 max-tokens，就把 turnEnds 锁定为 max-tokens，后续步骤即使正常结束也不允许降级覆盖；随后落盘 step/end 闭合当前步。',
            reads: ['stepEnd', 'turnEnds'],
            writes: ['锁定后的 turnEnds', '日志事件：step/end'],
            codeSnippet: `// 一旦触发 max-tokens，后续步骤不能再覆盖为 completed
if (turnEnds === null || turnEnds.kind !== 'max-tokens') turnEnds = stepEnd
this.session.append('step/end', { turn, step })`,
          },
          {
            id: 'ds8-2',
            seq: '8.2',
            title: '先检查中途有没有新插队指令',
            symbol: '有用户纠偏或工具提醒就直接继续',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:378',
            kind: 'decision',
            x: 518,
            y: 46,
            w: 284,
            h: 66,
            why:
              '模型刚才思考或跑工具的那几秒里，用户可能已经发来一句“别用方案 A，改用方案 B”（steer），或者工具附带了额外上下文。如果这时候直接进入结束收尾，用户的新指示就会被晾到下一轮甚至被忽略。',
            detail:
              '准备结束前先检查 this.inbox.nextStep 队列是否为空：只要队列里还有未处理的插队消息，立刻跳过结束验收，回到步骤 02 马上响应。',
            reads: ['turnEnds', 'this.inbox.nextStep.length'],
            writes: ['队列非空则直接继续下一步'],
            codeSnippet: `if (turnEnds && this.inbox.nextStep.length === 0) {
  await this.dispatch.serial('agent/turn-stopping', { turn, signal })
}`,
          },
          {
            id: 'ds8-3',
            seq: '8.3',
            title: '顺序运行结束前验收插件',
            symbol: '插件发现遗漏直接往队列塞报错继续修',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:379-380',
            kind: 'step',
            x: 210,
            y: 224,
            w: 274,
            h: 66,
            why:
              '模型停止调用工具往往只是它“自己觉得改完了”，实际上类型检查、单元测试或长任务目标可能还没达成。如果把所有验收逻辑硬编码写进主循环，内核会越来越臃肿、难以扩展。',
            detail:
              '队列为空准备停机时，按顺序派发 agent/turn-stopping 事件给外部验收插件（如编译检查、单测门禁、Goal 目标续行插件）；插件发现没过时不需要返回复杂的控制指令，只需调 agent.steer(报错) 把问题写进持久化队列即可。',
            reads: ['turn', 'signal', '验收与续行插件'],
            writes: ['插件可调 agent.steer() 写入队列事件'],
            codeSnippet: `// 插件不需要返回特殊状态码，直接往队列里写一条新指令即可：
// agent.steer(createUserMessage('pnpm typecheck failed: ...'))`,
          },
          {
            id: 'ds8-4',
            seq: '8.4',
            title: '用统一规则决定去留：队列空才结束',
            symbol: '队列非空自动继续 · 事后全程可追溯',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:382-383',
            kind: 'decision',
            tone: 'ok',
            x: 518,
            y: 224,
            w: 284,
            h: 66,
            why:
              '如果不同插件各自返回一堆控制码让主循环跳转，事后翻会话日志根本看不出“为什么 Agent 突然又多跑了一轮”。统一用队列里有没有待办数据来决定去留，既简单又完全透明。',
            detail:
              '验收插件全部跑完后，再检查一次 nextStep.length === 0：为空才真正 break 跳出循环去写 turn/end；只要非空，就自动带着刚写入队列的报错或新指令回到步骤 02 继续干活，日志里清清楚楚记录着触发续跑的原因。',
            reads: ['this.inbox.nextStep.length'],
            writes: ['break 结束 或 target = "next-step"'],
            codeSnippet: `if (turnEnds && this.inbox.nextStep.length === 0) break
target = 'next-step' // 队列非空 → 回到步骤 02 继续`,
            branches: [
              {
                condition: 'nextStep 队列非空（用户插队或插件打回）',
                outcome: '不写 turn/end，带着具体报错或指令回到步骤 02 继续处理。',
                tone: 'warn',
              },
              {
                condition: 'nextStep 队列为空',
                outcome: '跳出循环，进入步骤 09 写 turn/end 正式结束本轮。',
                tone: 'ok',
              },
            ],
          },
        ],
        edges: [
          { id: 'de8-in-1', d: 'M 176 79 L 206 79', tone: 'ok' },
          { id: 'de8-1-2', d: 'M 484 79 L 514 79', tone: 'brand' },
          { id: 'de8-2-steer', d: 'M 802 79 L 838 79', tone: 'warn', dashed: true },
          {
            id: 'de8-2-3',
            d: 'M 660 112 L 660 164 Q 660 170 654 170 L 353 170 Q 347 170 347 176 L 347 220',
            tone: 'brand',
            label: '队列空 · 运行验收插件',
            labelX: 504,
            labelY: 162,
            labelBg: true,
          },
          { id: 'de8-3-4', d: 'M 484 257 L 514 257', tone: 'brand' },
          {
            id: 'de8-4-steer',
            d: 'M 660 224 L 660 202 Q 660 196 666 196 L 820 196 Q 826 196 826 190 L 826 92 Q 826 86 832 86 L 838 86',
            tone: 'warn',
            dashed: true,
          },
          { id: 'de8-4-break', d: 'M 802 257 L 838 257', tone: 'ok' },
        ],
        defaultStepId: 'ds8-4',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 09: turn/end Flush, Cache Snapshot & Two-Phase Crash Recovery
       ---------------------------------------------------------------------- */
    {
      id: 'dsh-n09',
      order: '09',
      moduleScope: 'agent.ts:410 · session/src/repair.ts:15-95',
      title: '本轮结束落盘与崩溃重启恢复',
      symbol: 'turn/end → openTurnClosers() + maintenance',
      brief: '先刷日志再写缓存 · 有排队任务开下一轮 · 崩溃重启两阶段修复并退回未处理消息',
      sourceRef: 'packages/core/agent-loop/src/agent.ts:410-420 · session/src/repair.ts:15-95',
      kind: 'exit',
      x: 492,
      y: 780,
      w: 572,
      h: 60,
      overview:
        '无论本轮是正常结束、空消息早退、被拦截、用户取消还是抛错，都会经由 catch（退回未入步消息）和 finally 统一落盘 turn/end，按「先刷日志、再更新缓存快照」保证一致；进程崩溃重启后，再依靠步骤 05 提前写下的 tool/call 记录做两阶段精准修复。',
      subflow: {
        viewBoxHeight: 374,
        lanes: [
          {
            id: 'lane-9-normal',
            label: '统一收尾流程（finally）：任意退出皆写 turn/end 刷盘，衔接下一轮或回空闲',
            x: 204,
            y: 16,
            w: 604,
            h: 150,
            tone: 'ok',
          },
          {
            id: 'lane-9-crash',
            label: '崩溃重启恢复流程：两阶段修复未闭合日志并退回排队消息',
            x: 204,
            y: 186,
            w: 604,
            h: 168,
            tone: 'danger',
          },
        ],
        portals: [
          {
            id: 'dp-9-in',
            direction: 'in',
            label: '← 08 或任意提前终止',
            sublabel: 'finally 统一写 turn/end',
            targetNodeId: 'dsh-n08',
            tone: 'ok',
            x: 14,
            y: 66,
            w: 160,
            h: 54,
          },
          {
            id: 'dp-9-crash-in',
            direction: 'in',
            label: '崩溃重启 .jsonl.zstd',
            sublabel: '发现未结束的 Turn',
            tone: 'danger',
            x: 14,
            y: 244,
            w: 160,
            h: 54,
          },
          {
            id: 'dp-9-out-idle',
            direction: 'out',
            label: '✓ 回到空闲状态（idle）',
            sublabel: '等待后续外部输入',
            tone: 'ok',
            x: 842,
            y: 36,
            w: 182,
            h: 50,
          },
          {
            id: 'dp-9-out-turn2',
            direction: 'out',
            label: '↩ 有排队 → 02 开下一轮',
            sublabel: 'kick() while (await turn())',
            targetNodeId: 'dsh-n02',
            tone: 'brand',
            x: 842,
            y: 112,
            w: 182,
            h: 52,
          },
          {
            id: 'dp-9-out-recover',
            direction: 'out',
            label: '↩ 恢复完成 → 01 队列',
            sublabel: '等待人工确认再继续',
            targetNodeId: 'dsh-n01',
            tone: 'muted',
            x: 842,
            y: 246,
            w: 182,
            h: 52,
          },
        ],
        steps: [
          {
            id: 'ds9-1',
            seq: '9.1',
            title: '先刷日志再更新缓存，保证一致',
            symbol: '写 turn/end 并彻底刷盘 .jsonl.zstd',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:410',
            kind: 'step',
            tone: 'ok',
            x: 222,
            y: 58,
            w: 274,
            h: 68,
            why:
              '为了加快下次打开会话的速度，系统会维护一份投影缓存（projection-cache）。如果先写缓存后刷日志，恰好在中间断电，缓存里就会出现日志里根本不存在的“幽灵记录”，导致状态永久错乱。',
            detail:
              '无论本轮正常结束还是报错退出，finally 块必定写入带明确原因的 turn/end 并先彻底刷盘 .jsonl.zstd 真源日志，之后再更新缓存快照和脱敏监控指标，彻底守住持久化一致性。',
            reads: ['turn', 'turnEnds!'],
            writes: ['日志事件：turn/end', '.jsonl.zstd 刷盘', '缓存快照'],
            codeSnippet: `finally {
  this.session.append('turn/end', { turn, reason: turnEnds! })
}`,
          },
          {
            id: 'ds9-2',
            seq: '9.2',
            title: '有排队开下一轮，无排队回空闲',
            symbol: '无缝衔接排队任务，全部做完释放锁',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:415-420',
            kind: 'decision',
            tone: 'ok',
            x: 520,
            y: 58,
            w: 270,
            h: 68,
            why:
              '用户可能在这轮干活期间又发来下一条任务（排在 next-turn 队列里）。如果每轮结束都先切回空闲再等外部重新触发，既容易产生竞态又多绕一圈；而全部做完后又必须及时释放运行状态，避免会话一直卡在忙碌态。',
            detail:
              '检查收件箱是否还有待办：如果有，重置新的 AbortController 并返回 true，由外层 kick() 直接开启下一轮；如果队列全空则返回 false，把状态安全切回 idle 等待后续输入。',
            reads: ['this.inbox.hasPending'],
            writes: ['返回 true（开下一轮）或 false（回空闲）'],
            codeSnippet: `if (!this.inbox.hasPending) return false
phase.abort = new AbortController()
phase.wakeRequested = false
phase.step = 0
return true // 队列还有待办，直接开始下一轮`,
          },
          {
            id: 'ds9-3',
            seq: 'R1',
            title: '阶段 A · 区分工具是否已开始执行',
            symbol: '已开始结果未知禁盲试 · 未开始可重试',
            sourceRef: 'packages/core/session/src/repair.ts:15-95',
            kind: 'guard',
            tone: 'danger',
            x: 222,
            y: 236,
            w: 274,
            h: 72,
            why:
              '进程意外断电时，有些工具还没来得及开始跑，重跑一次完全安全；但有些工具（比如发邮件、调扣款接口、改数据库）已经发出了请求却没来得及写回结果，如果恢复后盲目重试，就会造成重复扣款或数据破坏。正因为步骤 05 在执行前提前落盘了 tool/call，重启才能精准分辨这两种情况。',
            detail:
              '重启打开日志时先截断断电写坏的尾字节；若发现上一轮没闭合，openTurnClosers() 对照日志里是否已有 tool/call，精确区分「已开始执行但结果未知（TOOL_OUTCOME_UNKNOWN，提醒模型先核实状态再决定是否重试）」与「尚未开始（TOOL_NOT_STARTED，可直接重试）」，再补齐 step/end 与 turn/end。',
            reads: ['已落盘事件流', 'ToolCallRecovery(cause: interrupted)'],
            writes: ['补写的 tool/result', '补写的 step/end 与 turn/end'],
            codeSnippet: `export const TOOL_NOT_STARTED = 'TOOL_NOT_STARTED'
export const TOOL_OUTCOME_UNKNOWN = 'TOOL_OUTCOME_UNKNOWN'
// openTurnClosers() 复用最后一条真实事件的时间戳，生成可重复的修复事件`,
          },
          {
            id: 'ds9-4',
            seq: 'R2',
            title: '阶段 B · 退回未入步消息且不自动续跑',
            symbol: '崩溃前排队的任务不丢，但等人工确认',
            sourceRef: 'packages/core/agent-loop/src/agent.ts:201-220',
            kind: 'step',
            tone: 'danger',
            x: 520,
            y: 236,
            w: 270,
            h: 72,
            why:
              '崩溃前刚从队列取出、还没进入步骤 03 的用户消息如果直接扔掉，用户就得重打一遍；但如果程序重启后不问用户就擅自继续执行崩溃前中断的写操作，在无人值守环境下极易造成意外副作用。',
            detail:
              '在 maintenance 维护状态下刷盘修复结果，调用 inbox.restoreInterrupted() 把未入步的暂存消息安全退回队头，且默认关闭重启后自动续跑，交由用户确认后再继续；界面上历史原文依然完整可见。',
            reads: ['未进入 step/start 的暂存消息'],
            writes: ['退回队头的收件箱队列', '回到空闲等待人工确认'],
            codeSnippet: `// 两阶段崩溃恢复原则：
// 1. 先刷日志再写缓存；2. 区分“已开始结果未知”与“未开始”；
// 3. 退回未入步队列，且重启后默认不自动续跑`,
          },
        ],
        edges: [
          { id: 'de9-in-1', d: 'M 174 93 L 218 93', tone: 'ok' },
          { id: 'de9-1-2', d: 'M 496 93 L 516 93', tone: 'ok' },
          {
            id: 'de9-2-idle',
            d: 'M 790 78 L 816 78 Q 822 78 822 72 L 822 67 Q 822 61 828 61 L 838 61',
            tone: 'ok',
          },
          {
            id: 'de9-2-t2',
            d: 'M 790 110 L 814 110 Q 820 110 820 116 L 820 132 Q 820 138 826 138 L 838 138',
            tone: 'brand',
            dashed: true,
          },
          { id: 'de9-cin-3', d: 'M 174 272 L 218 272', tone: 'danger', dashed: true },
          { id: 'de9-3-4', d: 'M 496 272 L 516 272', tone: 'danger', dashed: true },
          {
            id: 'de9-4-rec',
            d: 'M 790 272 L 838 272',
            tone: 'muted',
            dashed: true,
          },
        ],
        defaultStepId: 'ds9-3',
      },
    },
  ],

  /* ========================================================================
     OPTIONAL TRACE HIGHLIGHT PRESETS (Default OFF = All Fixed Branches Clear)
     ======================================================================== */
  traces: [
    {
      id: 'dsh-tool-loop',
      label: '工具多轮调用主线',
      tone: 'accent',
      description:
        '高亮有工具调用时的核心闭环：消息入队 → 固定本步工具版本 → 回复先落盘拿序号 → 冻结参数与安全检查 → 10 并发执行 → 大输出存文件并进入下一步。',
      nodeIds: ['dsh-n01', 'dsh-n02', 'dsh-n03', 'dsh-n04', 'dsh-n05', 'dsh-n06', 'dsh-n07'],
      diamondIds: ['dsh-d-idle', 'dsh-d-tools'],
      terminalIds: [],
      edgeIds: [
        'dsh-e-01-d1',
        'dsh-e-d1-02',
        'dsh-e-02-03',
        'dsh-e-03-04',
        'dsh-e-04-d2',
        'dsh-e-d2-05',
        'dsh-e-05-06',
        'dsh-e-06-07',
        'dsh-e-07-loop',
      ],
    },
    {
      id: 'dsh-error-retry',
      label: '429 / 413 报错重试',
      tone: 'warn',
      description:
        '高亮请求失败后的重试路径：记录模型不可见的失败尝试（assistant/attempt）→ 插件决定重试 → 跳回步骤 03 重发（不重复记用户提问）。',
      nodeIds: ['dsh-n03', 'dsh-n04'],
      diamondIds: [],
      terminalIds: [],
      edgeIds: ['dsh-e-03-04', 'dsh-e-04-retry'],
    },
    {
      id: 'dsh-steer-accept',
      label: '验收插件打回继续修',
      tone: 'warn',
      description:
        '高亮结束前验收路径：无工具调用 → 运行 turn-stopping 验收插件 → 插件调用 steer() 往队列塞入报错 → 回到步骤 02 自动修复。',
      nodeIds: ['dsh-n02', 'dsh-n03', 'dsh-n04', 'dsh-n08'],
      diamondIds: ['dsh-d-tools'],
      terminalIds: [],
      edgeIds: ['dsh-e-02-03', 'dsh-e-03-04', 'dsh-e-04-d2', 'dsh-e-d2-08', 'dsh-e-08-steer'],
    },
    {
      id: 'dsh-finish-recover',
      label: '正常落盘与崩溃恢复',
      tone: 'ok',
      description:
        '高亮收尾与崩溃恢复路径：队列为空退出循环 → 写 turn/end 先刷日志再写缓存 → 有排队开下一轮，断电重启由两阶段修复恢复。',
      nodeIds: ['dsh-n08', 'dsh-n09', 'dsh-n01'],
      diamondIds: ['dsh-d-idle'],
      terminalIds: ['dsh-t-recovery'],
      edgeIds: ['dsh-e-08-09', 'dsh-e-09-01', 'dsh-e-01-d1'],
    },
  ],
};
