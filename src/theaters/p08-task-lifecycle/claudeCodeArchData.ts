import type { SourceArchitectureSpec } from './sourceArchTypes';

/**
 * Claude Code — Two-Level Source-Level Execution Architecture
 * All files, line numbers, symbols, transition reasons and limits are verified
 * directly against the local Claude Code TypeScript repository.
 */
export const CLAUDE_CODE_ARCH: SourceArchitectureSpec = {
  id: 'claude-code',
  name: 'Claude Code',
  repoHint:
    'src/QueryEngine.ts · src/query.ts · StreamingToolExecutor.ts · toolExecution.ts · sessionStorage.ts',
  viewBoxWidth: 1120,
  viewBoxHeight: 866,
  divider: { x: 556, y1: 426, y2: 660 },
  legendLabels: {
    spine: '主流程 / 下一轮',
    ok: '正常通过 / 直接返回',
    warn: '重试 / 触发继续执行',
    danger: '达上限 / 异常退出',
    muted: '日志保存 / 崩溃恢复',
  },

  /* ========================================================================
     LAYER 1: MODULE SCOPE CONTAINERS
     ======================================================================== */
  scopes: [
    {
      id: 'scope-entry',
      label: '外层会话管理（QueryEngine）',
      sublabel: '管理会话历史、斜杠命令分流、提前保存日志',
      x: 48,
      y: 12,
      w: 1024,
      h: 142,
      variant: 'outer',
    },
    {
      id: 'scope-loop',
      label: '核心执行循环 while (true) · 外层 08 全程实时消费与预算监控',
      x: 56,
      y: 170,
      w: 1008,
      h: 508,
      variant: 'loop',
    },
    {
      id: 'scope-tools',
      label: '工具执行阶段',
      x: 82,
      y: 424,
      w: 456,
      h: 240,
      variant: 'sub',
    },
  ],

  /* ========================================================================
     LAYER 1: FIXED HEXAGONAL DECISION GATES
     ======================================================================== */
  diamonds: [
    {
      id: 'd-should-query',
      label: '需要调用模型？',
      sublabel: '本地命令 / 模型提问',
      cx: 560,
      cy: 128,
      rx: 94,
      ry: 21,
      tone: 'brand',
    },
    {
      id: 'd-needs-followup',
      label: '有工具调用？',
      sublabel: '模型是否调用工具',
      cx: 560,
      cy: 394,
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
      id: 't-local-short',
      label: '直接返回（不调模型）',
      sublabel: '/clear 等本地命令 · 0 Token',
      x: 842,
      y: 108,
      w: 212,
      h: 40,
      tone: 'ok',
    },
    {
      id: 't-blocking-limit',
      label: '停止：超上下文上限',
      sublabel: '压缩后仍超出窗口限制',
      x: 874,
      y: 222,
      w: 176,
      h: 40,
      tone: 'danger',
    },
    {
      id: 't-abort-stream',
      label: '中止：用户取消',
      sublabel: '补齐缺失的工具结果',
      x: 78,
      y: 307,
      w: 162,
      h: 40,
      tone: 'danger',
    },
    {
      id: 't-max-turns',
      label: '停止：超轮次 / 中止 / 叫停',
      sublabel: 'max_turns · aborted_tools · hook_stopped',
      x: 180,
      y: 704,
      w: 260,
      h: 40,
      tone: 'warn',
    },
    {
      id: 't-no-tool-err',
      label: '异常或被钩子终止退出',
      sublabel: '超长失败 · 模型报错 · 钩子禁止继续',
      x: 742,
      y: 572,
      w: 304,
      h: 44,
      tone: 'danger',
    },
  ],

  /* ========================================================================
     LAYER 1: FIXED CONTROL & LIFECYCLE EDGES
     ======================================================================== */
  edges: [
    {
      id: 'e-n01-d1',
      d: 'M 560 92 L 560 105',
      tone: 'brand',
    },
    {
      id: 'e-d1-short',
      d: 'M 654 128 L 838 128',
      tone: 'ok',
      dashed: true,
      label: '否 · 本地命令',
      labelX: 746,
      labelY: 120,
      labelBg: true,
    },
    {
      id: 'e-d1-n02',
      d: 'M 560 149 L 560 208',
      tone: 'brand',
      label: '是 · 进 query() 启记忆预取',
      labelX: 644,
      labelY: 164,
      labelBg: true,
    },
    {
      id: 'e-n02-block',
      d: 'M 810 242 L 870 242',
      tone: 'danger',
      dashed: true,
      label: '仍超限',
      labelX: 840,
      labelY: 234,
      labelBg: true,
    },
    {
      id: 'e-n02-n03',
      d: 'M 560 272 L 560 292',
      tone: 'brand',
    },
    {
      id: 'e-n03-abort',
      d: 'M 310 327 L 244 327',
      tone: 'danger',
      dashed: true,
      label: 'Esc',
      labelX: 277,
      labelY: 319,
      labelBg: true,
    },
    {
      id: 'e-n03-fallback',
      d: 'M 810 313 L 860 313 Q 868 313 868 321 L 868 333 Q 868 341 860 341 L 814 341',
      tone: 'warn',
      dashed: true,
      label: '3×529 切换备用模型',
      labelX: 876,
      labelY: 330,
      labelAnchor: 'start',
    },
    {
      id: 'e-n03-d2',
      d: 'M 560 358 L 560 370',
      tone: 'brand',
    },
    {
      id: 'e-n03-stream-tools',
      d: 'M 336 358 L 336 370 Q 336 376 330 376 L 236 376 Q 230 376 230 382 L 230 452',
      tone: 'ok',
      dashed: true,
      label: '只读工具流式并行执行',
      labelX: 214,
      labelY: 398,
      labelBg: true,
    },
    {
      id: 'e-d2-n04',
      d: 'M 464 394 L 318 394 Q 310 394 310 402 L 310 452',
      tone: 'brand',
      label: '是 · 写工具与收尾',
      labelX: 388,
      labelY: 386,
      labelBg: true,
    },
    {
      id: 'e-d2-n07',
      d: 'M 656 394 L 782 394 Q 790 394 790 402 L 790 452',
      tone: 'ok',
      label: '否 · 无工具调用',
      labelX: 722,
      labelY: 386,
      labelBg: true,
    },
    {
      id: 'e-n04-n05',
      d: 'M 310 512 L 310 524',
      tone: 'brand',
    },
    {
      id: 'e-n05-n06',
      d: 'M 310 584 L 310 596',
      tone: 'brand',
    },
    {
      id: 'e-n06-loop',
      d: 'M 100 628 L 42 628 Q 34 628 34 620 L 34 250 Q 34 242 42 242 L 306 242',
      tone: 'brand',
      label: '进入下一轮（next_turn）',
      labelX: 168,
      labelY: 234,
      labelBg: true,
    },
    {
      id: 'e-n06-maxturns',
      d: 'M 310 656 L 310 700',
      tone: 'warn',
      dashed: true,
      label: '超轮次 / 中止 / 叫停',
      labelX: 374,
      labelY: 688,
      labelBg: true,
    },
    {
      id: 'e-max-n08',
      d: 'M 440 724 L 516 724',
      tone: 'muted',
      dashed: true,
      label: '统一结算',
      labelX: 478,
      labelY: 716,
      labelBg: true,
    },
    {
      id: 'e-n07-continue',
      d: 'M 1000 489 L 1086 489 Q 1094 489 1094 481 L 1094 198 Q 1094 190 1086 190 L 760 190 Q 752 190 752 198 L 752 208',
      tone: 'warn',
      dashed: true,
      label: '命中 6 项条件之一 → 回到循环继续执行',
      labelX: 924,
      labelY: 183,
      labelBg: true,
    },
    {
      id: 'e-n07-err',
      d: 'M 894 522 L 894 568',
      tone: 'danger',
      dashed: true,
      label: '无法恢复 / 终止',
      labelX: 904,
      labelY: 548,
      labelAnchor: 'start',
    },
    {
      id: 'e-err-n08',
      d: 'M 894 616 L 894 700',
      tone: 'muted',
      dashed: true,
      label: '异常仍统一结算',
      labelX: 904,
      labelY: 660,
      labelAnchor: 'start',
    },
    {
      id: 'e-n07-n08',
      d: 'M 684 522 L 684 700',
      tone: 'ok',
      label: '全部通过 · completed',
      labelX: 694,
      labelY: 644,
      labelAnchor: 'start',
      labelBg: true,
    },
    {
      id: 'e-n08-n09',
      d: 'M 744 762 L 744 790',
      tone: 'muted',
      dashed: true,
      label: '保存 JSONL 日志',
      labelX: 754,
      labelY: 780,
      labelAnchor: 'start',
    },
    {
      id: 'e-n09-n01',
      d: 'M 250 822 L 20 822 Q 12 822 12 814 L 12 71 Q 12 63 20 63 L 306 63',
      tone: 'muted',
      dashed: true,
      label: '--resume 恢复历史会话',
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
       NODE 01: Entry & Input Preprocessing
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n01',
      order: '01',
      moduleScope: 'src/QueryEngine.ts',
      title: '接收输入、解析命令与提前写日志',
      symbol: 'submitMessage() → processUserInput() → shouldQuery',
      brief: '补处理遗留权限 · 解析斜杠命令与附件 · 提前写日志 · 确认调模型后才在循环外启记忆预取',
      sourceRef: 'src/QueryEngine.ts:217, 408-473, 567 · query.ts:454',
      kind: 'entry',
      x: 310,
      y: 34,
      w: 500,
      h: 58,
      overview:
        '外层 QueryEngine 先完成入口准备并判断 shouldQuery：补处理遗留权限、解析斜杠命令和附件、提前写 JSONL；/clear 等本地命令在此直接返回（既不调模型也不查记忆）；只有确认需要调模型进入 query() 后，才在 while (true) 启动前触发一次后台记忆预取。',
      subflow: {
        viewBoxHeight: 374,
        lanes: [
          {
            id: 'lane-1-qe',
            label: '外层 QueryEngine：前置处理与分流（本地命令到此直接返回）',
            x: 196,
            y: 12,
            w: 614,
            h: 230,
            tone: 'brand',
          },
          {
            id: 'lane-1-preloop',
            label: '仅 shouldQuery = true 进入 query() 后、while (true) 之前执行一次',
            x: 196,
            y: 254,
            w: 614,
            h: 104,
            tone: 'ok',
          },
        ],
        portals: [
          {
            id: 'p-1-in',
            direction: 'in',
            label: '外部用户输入',
            sublabel: 'CLI / IDE / SDK / Web',
            tone: 'brand',
            x: 16,
            y: 44,
            w: 158,
            h: 52,
          },
          {
            id: 'p-1-resume',
            direction: 'in',
            label: '← 来自 09 · 崩溃恢复',
            sublabel: '携带遗留权限信息',
            targetNodeId: 'cc-n09',
            tone: 'muted',
            x: 16,
            y: 120,
            w: 158,
            h: 52,
          },
          {
            id: 'p-1-out-short',
            direction: 'out',
            label: '本地命令直接返回',
            sublabel: '不查记忆 · 0 Token',
            tone: 'ok',
            x: 840,
            y: 168,
            w: 184,
            h: 54,
          },
          {
            id: 'p-1-out-loop',
            direction: 'out',
            label: '进入 02 · 上下文压缩 →',
            sublabel: '进入 while (true) 主循环',
            targetNodeId: 'cc-n02',
            tone: 'brand',
            x: 840,
            y: 282,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's1-1',
            seq: '1.1',
            title: '补处理上次遗留的权限审批',
            symbol: 'handleOrphanedPermission()',
            sourceRef: 'src/QueryEngine.ts:408-418',
            kind: 'guard',
            x: 214,
            y: 40,
            w: 256,
            h: 60,
            why:
              '如果上次进程崩溃前用户刚好点了“允许执行某个操作”，但授权结果还没来得及写入硬盘，重启后用户会发现刚才点过的审批凭空失效、或者工具卡在半路。同时，这笔遗留审批只能补办一次，不能每发一条新消息都重复触发。',
            detail:
              '引擎启动后第一次调用 submitMessage() 时，检查是否有上次遗留的 orphanedPermission；如果有，就先把它对应的处理补完，同时立刻把实例标记 hasHandledOrphanedPermission 设为 true，确保整个会话后续绝不重复执行。',
            reads: ['orphanedPermission', 'this.hasHandledOrphanedPermission'],
            writes: ['this.hasHandledOrphanedPermission = true', 'this.mutableMessages'],
            codeSnippet: `if (orphanedPermission && !this.hasHandledOrphanedPermission) {
  this.hasHandledOrphanedPermission = true
  for await (const message of handleOrphanedPermission(
    orphanedPermission, tools, this.mutableMessages, processUserInputContext,
  )) {
    yield message
  }
}`,
            branches: [
              {
                condition: '存在遗留权限且是首次发消息',
                outcome: '补做对应处理，并将标记设为 true 防止重复执行。',
                tone: 'accent',
              },
              {
                condition: '后续轮次再次调用 submitMessage()',
                outcome: '直接跳过这一步。',
                tone: 'ok',
              },
            ],
          },
          {
            id: 's1-2',
            seq: '1.2',
            title: '解析指令、斜杠命令与附件',
            symbol: 'processUserInput()',
            sourceRef: 'src/QueryEngine.ts:426-444',
            kind: 'step',
            x: 512,
            y: 40,
            w: 280,
            h: 60,
            why:
              '用户在输入框里敲的并不总是普通问题，还可能是 /clear、/compact 这类斜杠命令，或者夹带了 @文件引用、图片附件。必须先统一解析成标准消息格式，并分清楚这条输入到底需不需要发给大模型。',
            detail:
              '调用 processUserInput() 拆解斜杠命令和附件，产出标准化的消息数组和布尔开关 shouldQuery，随后把这批新消息追加进跨轮共享的内存列表 mutableMessages，作为本轮会话的最新上下文。',
            reads: ['prompt', 'this.mutableMessages', 'processUserInputContext'],
            writes: ['this.mutableMessages.push(...messagesFromUserInput)', 'shouldQuery'],
            codeSnippet: `const { messages: messagesFromUserInput, shouldQuery } =
  await processUserInput({
    input: prompt, mode: 'prompt',
    context: { ...processUserInputContext, messages: this.mutableMessages },
    messages: this.mutableMessages, querySource: 'sdk',
  })
this.mutableMessages.push(...messagesFromUserInput)
const messages = [...this.mutableMessages]`,
          },
          {
            id: 's1-3',
            seq: '1.3',
            title: '进循环前先保存会话日志',
            symbol: 'recordTranscript(messages)',
            sourceRef: 'src/QueryEngine.ts:460-472',
            kind: 'step',
            x: 214,
            y: 164,
            w: 256,
            h: 64,
            why:
              '大模型首字回复往往要等好几秒。如果等模型吐出结果才写日志，用户刚发出提问还没等到回复就点停止或关掉终端，硬盘日志里就会少了这条提问，后续执行 --resume 会直接报错“找不到会话”。',
            detail:
              '在进入主循环调模型之前，先把用户提问写入本地 JSONL 文件并等待落盘；只有 --bare 无头脚本模式才改为后台异步写（不阻塞主流程），因为一次性脚本不需要崩溃后 --resume，这样可以省下几毫秒磁盘等待。',
            reads: ['persistSession', 'messagesFromUserInput', 'isBareMode()'],
            writes: ['本地 .jsonl 会话文件', 'flushSessionStorage()'],
            codeSnippet: `if (persistSession && messagesFromUserInput.length > 0) {
  const transcriptPromise = recordTranscript(messages)
  if (isBareMode()) {
    void transcriptPromise // 脚本模式异步后台写入，不阻塞主路径
  } else {
    await transcriptPromise
    if (isEnvTruthy(process.env.CLAUDE_CODE_EAGER_FLUSH))
      await flushSessionStorage()
  }
}`,
            branches: [
              {
                condition: '普通交互 / Cowork 模式',
                outcome: '等待写入完成（Cowork 下额外立即刷盘），保证随时可恢复。',
                tone: 'ok',
              },
              {
                condition: '--bare 脚本模式',
                outcome: '后台异步写入，不阻塞后续请求。',
                tone: 'accent',
              },
            ],
          },
          {
            id: 's1-4',
            seq: '1.4',
            title: '判断是否需要调用模型',
            symbol: 'if (!shouldQuery) return',
            sourceRef: 'src/QueryEngine.ts:567-595',
            kind: 'decision',
            x: 512,
            y: 164,
            w: 280,
            h: 64,
            why:
              '像 /clear、/help 这类纯本地命令根本不需要大模型参与思考。如果一律放进模型循环，不仅白花钱、慢好几秒，还会污染对话上下文。',
            detail:
              '检查 shouldQuery：为 false 时直接把本地命令的输出结果去掉终端颜色码（stripAnsi）返回给用户，消耗 0 Token 并立刻结束；为 true 时才调用内层 query() 异步生成器启动主循环。',
            reads: ['shouldQuery', 'messagesFromUserInput'],
            writes: ['输出本地命令结果 或 启动 query() 循环'],
            codeSnippet: `if (!shouldQuery) {
  for (const msg of messagesFromUserInput) {
    if (msg.type === 'user' && isLocalCommandOutput(msg)) {
      yield { type: 'user', message: { ...msg.message, content: stripAnsi(...) } }
    }
  }
  return // 本地命令直接结束，不调模型
}`,
            branches: [
              {
                condition: 'shouldQuery === false（纯本地命令）',
                outcome: '立刻返回本地结果，跳过模型调用。',
                tone: 'ok',
              },
              {
                condition: 'shouldQuery === true（普通提问）',
                outcome: '进入 query()，先在循环外启动一次后台记忆预取再进入主循环。',
                tone: 'accent',
              },
            ],
          },
          {
            id: 's1-5',
            seq: '1.5',
            title: '进循环前启动一次后台记忆预取',
            symbol: '整轮提问只查一次，不阻塞首字响应',
            sourceRef: 'src/query.ts:450-458',
            kind: 'parallel',
            tone: 'ok',
            x: 512,
            y: 280,
            w: 280,
            h: 62,
            why:
              '用户的原始提问在整轮工具循环里是固定不变的，而且纯本地命令（如 /clear）根本不需要查记忆。因此它必须排在 shouldQuery 判断之后、while (true) 循环之前：只对需要调模型的提问异步触发一次，既不重复查也不拖慢首字延迟。',
            detail:
              '确认 shouldQuery === true 进入 query() 后、在 while (true) 开始之前，调用 startRelevantMemoryPrefetch() 在后台异步检索相关记忆（MEMORY.md 等）；后续步骤 06 会以非阻塞方式检查它是否查完，查完后只合入上下文一次，循环退出时由 using 自动清理资源。',
            reads: ['state.messages', 'state.toolUseContext', 'MEMORY.md 索引'],
            writes: ['pendingMemoryPrefetch（整轮共享的后台预取句柄）'],
            codeSnippet: `// 放在 while (true) 之前：每次用户提问只启动一次，避免每轮重复检索
using pendingMemoryPrefetch = startRelevantMemoryPrefetch(
  state.messages, state.toolUseContext,
)
while (true) { ... }`,
          },
        ],
        edges: [
          { id: 'e1-in-1', d: 'M 174 70 L 210 70', tone: 'brand' },
          { id: 'e1-res-1', d: 'M 174 146 L 188 146 Q 194 146 194 140 L 194 86 Q 194 80 200 80 L 210 80', tone: 'muted', dashed: true },
          { id: 'e1-1-2', d: 'M 470 70 L 508 70', tone: 'brand' },
          {
            id: 'e1-2-3',
            d: 'M 652 100 L 652 126 Q 652 132 646 132 L 348 132 Q 342 132 342 138 L 342 160',
            tone: 'brand',
            label: 'messages',
            labelX: 496,
            labelY: 124,
            labelBg: true,
          },
          { id: 'e1-3-4', d: 'M 470 196 L 508 196', tone: 'brand' },
          {
            id: 'e1-4-short',
            d: 'M 792 195 L 836 195',
            tone: 'ok',
            dashed: true,
            label: '否',
            labelX: 814,
            labelY: 187,
            labelBg: true,
          },
          {
            id: 'e1-4-5',
            d: 'M 652 228 L 652 276',
            tone: 'brand',
            label: '是 · 调用 query()',
            labelX: 720,
            labelY: 247,
            labelBg: true,
          },
          {
            id: 'e1-5-loop',
            d: 'M 792 311 L 836 311',
            tone: 'brand',
          },
        ],
        defaultStepId: 's1-1',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 02: 5-Stage Context Compaction & Background Memory Prefetch
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n02',
      order: '02',
      moduleScope: 'src/query.ts',
      title: '五级上下文压缩与每轮后台预取',
      symbol: 'ToolBudget → snip → micro → collapse → auto',
      brief: '每轮发请求前按成本从低到高逐级压缩历史 · 仍超上限则停止 · 并行预取本轮所需技能与扩展工具',
      sourceRef: 'src/query.ts:484-490, 567-670, 835-860',
      kind: 'process',
      x: 310,
      y: 212,
      w: 500,
      h: 60,
      overview:
        '每次 while (true) 发请求前，主循环先按本轮最新进展并行启动技能与扩展工具发现预取（注：相关记忆预取已在进入循环前的步骤 1.5 启动，整轮只查一次），同时同步执行 5 级上下文压缩与硬上限检查。',
      subflow: {
        viewBoxHeight: 432,
        lanes: [
          {
            id: 'lane-2-prefetch',
            label: '每轮后台并行：按本轮新进展预取技能与扩展工具（记忆预取在循环外 1.5 已启动）',
            x: 206,
            y: 14,
            w: 598,
            h: 94,
            tone: 'ok',
          },
          {
            id: 'lane-2-compact',
            label: '发请求前同步执行：五级上下文压缩与上限检查',
            x: 206,
            y: 124,
            w: 598,
            h: 292,
            tone: 'brand',
          },
        ],
        portals: [
          {
            id: 'p-2-in',
            direction: 'in',
            label: '← 来自 01 / 06 / 07',
            sublabel: '当前消息历史',
            targetNodeId: 'cc-n01',
            tone: 'brand',
            x: 14,
            y: 174,
            w: 158,
            h: 54,
          },
          {
            id: 'p-2-out-block',
            direction: 'out',
            label: '停止：超上下文上限',
            sublabel: '压缩后仍超出窗口',
            tone: 'danger',
            x: 840,
            y: 256,
            w: 184,
            h: 54,
          },
          {
            id: 'p-2-out-call',
            direction: 'out',
            label: '进入 03 · 调用模型 →',
            sublabel: '上下文准备就绪',
            targetNodeId: 'cc-n03',
            tone: 'brand',
            x: 840,
            y: 338,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's2-prefetch',
            seq: '并行',
            title: '每轮并行预取技能与扩展工具',
            symbol: '随本轮新接触的文件与目录动态发现，留到步骤 06 合入',
            sourceRef: 'src/query.ts:484-495',
            kind: 'parallel',
            tone: 'ok',
            x: 226,
            y: 38,
            w: 558,
            h: 58,
            why:
              '与循环外只查一次的记忆预取不同，随着工具一轮轮推进，模型会不断触及新的代码目录和业务场景，可能需要按需加载对应的专属技能或延迟注册的扩展工具。把这两项发现放到每轮开头异步并行跑，就不会拖慢本轮模型响应。',
            detail:
              '每轮 while (true) 开头异步启动 startSkillDiscoveryPrefetch() 和 startSearchExtraToolsPrefetch()（带早退守卫，没必要时不浪费请求），与模型流式和工具执行并行跑，最终在步骤 06 汇总结果时一并注入下一轮上下文。',
            reads: ['state.messages', 'toolUseContext', '已注册技能与扩展工具索引'],
            writes: ['pendingSkillPrefetch', 'pendingToolPrefetch'],
            codeSnippet: `// 每轮循环内异步启动，随本轮新进展动态发现技能与扩展工具
const pendingSkillPrefetch = skillPrefetch?.startSkillDiscoveryPrefetch(...)
const pendingToolPrefetch = searchExtraToolsPrefetch?.startSearchExtraToolsPrefetch(...)`,
          },
          {
            id: 's2-1',
            seq: 'L1',
            title: '单消息工具输出限额',
            symbol: '超 200K 字符存本地文件',
            sourceRef: 'src/query.ts:567 · toolResultStorage.ts:925',
            kind: 'step',
            x: 226,
            y: 158,
            w: 176,
            h: 64,
            why:
              '模型经常一轮并发调用 5~10 个只读工具。即使单个工具结果都没超限（比如每个 40K 字符），拼在同一条消息里也会瞬间达到 200K~400K 字符，一轮就把上下文窗口吃掉大半。',
            detail:
              '第 1 级免费压缩：发请求前扫描单条消息里所有工具结果的总字符数，一旦超过 200,000 字符，就把其中体积最大的几块转存为本地文件，消息里只留下开头预览和文件路径，不花任何模型费用。',
            reads: ['messagesForQuery', 'MAX_TOOL_RESULTS_PER_MESSAGE_CHARS (200K)'],
            writes: ['tool-results/ 本地文件', '精简后的 messagesForQuery'],
            codeSnippet: `messagesForQuery = await applyToolResultBudget(
  messagesForQuery,
  contentReplacementState,
)`,
          },
          {
            id: 's2-2',
            seq: 'L2',
            title: '历史消息剪裁',
            symbol: '裁掉最早期的陈旧历史',
            sourceRef: 'src/query.ts:591',
            kind: 'step',
            x: 418,
            y: 158,
            w: 176,
            h: 64,
            why:
              '对话拉长后，最早期的探索记录（比如半小时前翻过的无关文件）基本已经没用了。如果放着不管，很快就会逼近全量压缩阈值，被迫额外花钱调模型做摘要。',
            detail:
              '第 2 级免费压缩：按需直接裁掉最早期的历史消息片段，同时把腾出来的 Token 数量记到 snipTokensFreed 里，后续判断要不要触发全量压缩时会扣除这部分释放量，防止重复误触发压缩。',
            reads: ['messagesForQuery'],
            writes: ['messagesForQuery', 'snipTokensFreed'],
            codeSnippet: `const snipResult = snipModule!.snipCompactIfNeeded(messagesForQuery)
messagesForQuery = snipResult.messages
const snipTokensFreed = snipResult.tokensFreed`,
          },
          {
            id: 's2-3',
            seq: 'L3',
            title: '微压缩 · 清旧输出',
            symbol: '清理较早的工具返回正文',
            sourceRef: 'src/query.ts:602-610',
            kind: 'step',
            x: 610,
            y: 158,
            w: 174,
            h: 64,
            why:
              '早期工具返回的文件内容、日志输出往往占对话体积的大头，但直接删掉整条消息又会破坏对话结构、导致服务端前缀缓存失效。',
            detail:
              '第 3 级免费压缩：按 tool_use_id 精准定位，只把较旧工具结果的冗长正文替换为简短占位提示，保留消息骨架和近期内容，既免费释放大量空间，又尽量不打乱前缀缓存。',
            reads: ['messagesForQuery'],
            writes: ['messagesForQuery', 'clearedToolUseIds'],
            codeSnippet: `const microcompactResult = await deps.microcompact(
  messagesForQuery, toolUseContext, querySource,
)
messagesForQuery = microcompactResult.messages`,
          },
          {
            id: 's2-4',
            seq: 'L4',
            title: '局部上下文折叠',
            symbol: '将低活跃片段折成简短摘要',
            sourceRef: 'src/query.ts:638-645',
            kind: 'step',
            x: 226,
            y: 250,
            w: 176,
            h: 66,
            why:
              '全量摘要虽然省空间，但代价大——不仅要重写整段历史、清掉前缀缓存，还会永久丢失原始细节。能在触发全量摘要前把局部旧片段压小，就能保留更多精确上下文。',
            detail:
              '第 4 级压缩（排在全量压缩之前）：将早期不再活跃的对话片段折叠成简短摘要。只要折叠后总 Token 降到全量压缩阈值以下，后面的第 5 级全量压缩就会直接跳过。',
            reads: ['messagesForQuery', 'feature("CONTEXT_COLLAPSE")'],
            writes: ['折叠后的 messagesForQuery'],
            codeSnippet: `if (feature('CONTEXT_COLLAPSE') && contextCollapse) {
  const collapseResult = await contextCollapse.applyCollapsesIfNeeded(
    messagesForQuery, ...
  )
  messagesForQuery = collapseResult.messages
}`,
          },
          {
            id: 's2-5',
            seq: 'L5',
            title: '自动全量压缩',
            symbol: '达阈值生成摘要 · 3 次失败停',
            sourceRef: 'src/query.ts:652 · autoCompact.ts:99',
            kind: 'step',
            x: 418,
            y: 250,
            w: 176,
            h: 66,
            why:
              '经过前 4 级清理后如果依然逼近上下文窗口上限，不压缩就会直接被接口拒收（报 413）。但如果压缩接口本身反复失败（如网络异常或配额问题），不做熔断就会每轮无限重试烧钱。',
            detail:
              '第 5 级压缩：达到自动压缩阈值时，调用模型把前文总结成一份摘要，并写入 compact_boundary 标记新起点。连续失败满 3 次自动停止尝试，交由后续上限检查或报错后的应急压缩兜底。',
            reads: ['messagesForQuery', 'tracking.consecutiveFailures', 'snipTokensFreed'],
            writes: ['compactionResult', 'compact_boundary', 'consecutiveFailures'],
            codeSnippet: `const MAX_CONSECUTIVE_AUTOCOMPACT_FAILURES = 3
const { compactionResult, consecutiveFailures } = await deps.autocompact(
  messagesForQuery, toolUseContext, cacheSafeParams, querySource, tracking, snipTokensFreed,
)`,
            branches: [
              {
                condition: '达到阈值且压缩成功',
                outcome: '写入 compact_boundary 摘要，显著释放上下文空间。',
                tone: 'ok',
              },
              {
                condition: '连续失败达到 3 次',
                outcome: '停止自动压缩尝试，交由步骤 2.6 上限检查或出错后的应急压缩处理。',
                tone: 'warn',
              },
            ],
          },
          {
            id: 's2-6',
            seq: '2.6',
            title: '硬上限检查与预测压缩',
            symbol: '先查硬上限 · 通过后再按需预测压缩',
            sourceRef: 'src/query.ts:835-862',
            kind: 'decision',
            tone: 'danger',
            x: 610,
            y: 250,
            w: 174,
            h: 66,
            why:
              '压缩全跑完后如果当前上下文仍超过模型的硬容量上限，硬发请求只会必定收到 413 拒收；而如果当前没超硬上限、但预测加上本轮新内容会逼近窗口，提前再压一次可以避免发请求中途才报 413。',
            detail:
              '先用估算函数做硬上限检查（isAtBlockingLimit）：仍超限就直接返回错误并退出循环（blocking_limit）；确认未超硬上限后，若启用了预测性自动压缩且预测会超窗，再在发请求前做一次提前压缩，随后放行进入步骤 03。',
            reads: ['tokenCountWithEstimation(messagesForQuery) - snipTokensFreed', '预测性压缩开关'],
            writes: ['return { reason: "blocking_limit" } 或 放行进入步骤 03'],
            codeSnippet: `// 1. 先检查硬上限（超限直接退出）
if (isAtBlockingLimit) {
  yield createAssistantAPIErrorMessage({ error: 'invalid_request' })
  return { reason: 'blocking_limit' }
}
// 2. 通过硬上限后，再按需执行预测性自动压缩
await maybeRunPredictiveAutocompact(...)`,
            branches: [
              {
                condition: 'isAtBlockingLimit === true（仍超硬上限）',
                outcome: '立即停止发送并返回 blocking_limit 退出循环。',
                tone: 'danger',
              },
              {
                condition: '未超硬上限（按需跑完预测性压缩后）',
                outcome: '放行进入步骤 03 发起模型流式调用。',
                tone: 'ok',
              },
            ],
          },
        ],
        edges: [
          { id: 'e2-in-1', d: 'M 172 196 L 222 196', tone: 'brand' },
          { id: 'e2-in-pf', d: 'M 93 174 L 93 73 Q 93 67 99 67 L 222 67', tone: 'ok', dashed: true },
          { id: 'e2-1-2', d: 'M 402 190 L 414 190', tone: 'brand' },
          { id: 'e2-2-3', d: 'M 594 190 L 606 190', tone: 'brand' },
          {
            id: 'e2-3-4',
            d: 'M 697 222 L 697 232 Q 697 236 691 236 L 320 236 Q 314 236 314 240 L 314 246',
            tone: 'brand',
          },
          { id: 'e2-4-5', d: 'M 402 283 L 414 283', tone: 'brand' },
          { id: 'e2-5-6', d: 'M 594 283 L 606 283', tone: 'brand' },
          {
            id: 'e2-6-block',
            d: 'M 784 283 L 836 283',
            tone: 'danger',
            dashed: true,
            label: '超限',
            labelX: 810,
            labelY: 275,
            labelBg: true,
          },
          {
            id: 'e2-6-call',
            d: 'M 697 316 L 697 359 Q 697 365 703 365 L 836 365',
            tone: 'brand',
            label: '通过 · 发请求',
            labelX: 766,
            labelY: 357,
            labelBg: true,
          },
        ],
        defaultStepId: 's2-1',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 03: Streaming Model Call & StreamingToolExecutor
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n03',
      order: '03',
      moduleScope: 'src/query.ts · StreamingToolExecutor.ts',
      title: '流式调用模型与提前执行只读工具',
      symbol: 'callModel() ∥ StreamingToolExecutor',
      brief: '固定前缀保缓存 · 收到只读工具块立即并发执行 · 413/截断先暂存恢复 · 3×529 切换备用模型',
      sourceRef: 'src/query.ts:976-1260 · StreamingToolExecutor.ts:90-178',
      kind: 'process',
      x: 310,
      y: 296,
      w: 500,
      h: 62,
      overview:
        'Claude Code 降低响应延迟的核心设计：一边接收模型流式输出（遇到 413 或输出截断先暂存不立刻报错，留给步骤 07 恢复），一边通过 StreamingToolExecutor 在模型还没说完时就提前并发执行只读工具，把读盘耗时藏在生成过程里。',
      subflow: {
        viewBoxHeight: 418,
        lanes: [
          {
            id: 'lane-3-api',
            label: '模型流式请求、错误暂存与切换备用模型',
            x: 204,
            y: 16,
            w: 604,
            h: 182,
            tone: 'brand',
          },
          {
            id: 'lane-3-exec',
            label: '并发工具执行（边接收流式输出边跑只读工具）',
            x: 204,
            y: 218,
            w: 604,
            h: 182,
            tone: 'ok',
          },
        ],
        portals: [
          {
            id: 'p-3-in',
            direction: 'in',
            label: '← 来自 02 · 压缩完成',
            sublabel: 'messagesForQuery',
            targetNodeId: 'cc-n02',
            tone: 'brand',
            x: 14,
            y: 62,
            w: 158,
            h: 54,
          },
          {
            id: 'p-3-out-abort',
            direction: 'out',
            label: '中止：用户按 Esc',
            sublabel: '补齐缺失工具结果',
            tone: 'danger',
            x: 840,
            y: 44,
            w: 184,
            h: 52,
          },
          {
            id: 'p-3-out-notool',
            direction: 'out',
            label: '无工具调用 → 07',
            sublabel: '进入 6 项结束前检查',
            targetNodeId: 'cc-n07',
            tone: 'ok',
            x: 840,
            y: 122,
            w: 184,
            h: 52,
          },
          {
            id: 'p-3-out-tool',
            direction: 'out',
            label: '有工具调用 → 04',
            sublabel: '进入校验与权限检查',
            targetNodeId: 'cc-n04',
            tone: 'brand',
            x: 840,
            y: 266,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's3-1',
            seq: '3.1',
            title: '固定前缀并发起流式请求',
            symbol: 'callModel() + KV Cache 前缀',
            sourceRef: 'src/query.ts:870-990',
            kind: 'step',
            x: 222,
            y: 48,
            w: 204,
            h: 60,
            why:
              '多轮对话每轮都要把系统提示词、工具说明书和历史记录从头再发一遍。如果每次工具顺序乱跳、或者把当前时间这类易变信息放开头，服务端的前缀缓存（KV Cache）就会全部作废，费用暴涨约 10 倍且首字变慢。',
            detail:
              '把不变的系统规则和内置工具固定排在最前面，经常变动的外部 MCP 工具排在后面，低频工具标为延迟加载；同时创建 StreamingToolExecutor，准备在流式返回期间提前跑只读工具。',
            reads: ['messagesForQuery', 'systemPrompt', 'toolUseContext.options.tools'],
            writes: ['streamingToolExecutor', '模型流式连接'],
            codeSnippet: `streamingToolExecutor = new StreamingToolExecutor(
  toolUseContext.options.tools,
  canUseTool,
  toolUseContext,
)`,
          },
          {
            id: 's3-2',
            seq: '3.2',
            title: '接收流式块并暂存可恢复错误',
            symbol: '暂存 413 / max_output_tokens',
            sourceRef: 'src/query.ts:197-208, 1045-1145',
            kind: 'step',
            x: 462,
            y: 48,
            w: 326,
            h: 60,
            why:
              '如果流式接口返回 413（请求过长）或 max_output_tokens（输出被截断）时立刻把错误抛给用户，任务就会直接中断。其实这两种错误完全可以在程序内部自动压缩重试或提高上限续写，无需打断用户。',
            detail:
              '逐块接收模型输出并推给前端展示；一旦检测到 413 或输出截断，先把这条错误暂存在 assistantMessages 里不立刻暴露给外层，等流结束后交给步骤 07 原地自动恢复；用户按 Esc 则在此立即中止流。',
            reads: ['模型流式事件', 'mediaRecoveryEnabled'],
            writes: ['assistantMessages', 'toolUseBlocks', 'needsFollowUp'],
            codeSnippet: `function isWithheldMaxOutputTokens(msg) {
  return msg?.type === 'assistant' && msg.apiError === 'max_output_tokens'
}
// 413 与输出截断先暂存，留给步骤 07 自动恢复`,
          },
          {
            id: 's3-3',
            seq: '3.3',
            title: '3×529 过载切换备用模型',
            symbol: 'FallbackTriggeredError',
            sourceRef: 'src/query.ts:1152-1188',
            kind: 'guard',
            tone: 'warn',
            x: 376,
            y: 130,
            w: 262,
            h: 56,
            why:
              '大模型服务端高峰期经常返回 529 过载。单靠原地重试往往还是失败；但切换备用模型时，如果直接把上一轮吐到一半的回复和旧模型的专属思维签名（thinking signature）原样发给新模型，新模型会直接报 400 协议错误。',
            detail:
              '连续 3 次 529 触发 FallbackTriggeredError 时：先给已露头的工具调用补取消结果、清空半截回复、销毁并重建工具执行器、剥离旧模型绑定的思维签名，再切到 fallbackModel 从 3.1 重新发起请求。',
            reads: ['innerError', 'fallbackModel', 'assistantMessages'],
            writes: ['currentModel = fallbackModel', 'streamingToolExecutor.discard()', 'stripSignatureBlocks()'],
            codeSnippet: `if (innerError instanceof FallbackTriggeredError && fallbackModel) {
  currentModel = fallbackModel
  yield* yieldMissingToolResultBlocks(assistantMessages, 'Model fallback triggered')
  assistantMessages.length = 0; toolResults.length = 0; toolUseBlocks.length = 0
  streamingToolExecutor?.discard()
  streamingToolExecutor = new StreamingToolExecutor(tools, canUseTool, ctx)
  messagesForQuery = stripSignatureBlocks(messagesForQuery)
}`,
            branches: [
              {
                condition: '连续 3 次 529 且配置了备用模型',
                outcome: '清理本次残余状态并重建执行器，切换备用模型从 3.1 重发。',
                tone: 'warn',
              },
            ],
          },
          {
            id: 's3-4',
            seq: '3.4',
            title: '收到完整工具块即判能否并发',
            symbol: 'addTool() → canExecuteTool()',
            sourceRef: 'src/services/tools/StreamingToolExecutor.ts:90, 156-178',
            kind: 'parallel',
            tone: 'ok',
            x: 256,
            y: 262,
            w: 248,
            h: 72,
            why:
              '如果模型一轮要读 5 个文件，传统做法是等模型把整段话全部生成完，才开始一个一个读磁盘，白白浪费好几秒等待时间。但另一方面，写文件和终端命令不能和读文件抢跑，否则可能读到改坏了一半的文件。',
            detail:
              '模型每完整吐出一个 tool_use 块就立刻入队检查：如果它是只读工具（如 Read/Grep）且当前没有写工具在跑，不等模型说完就立刻并发读盘；一旦遇到写文件或 Bash 命令，就在队列头停住排队，等在途只读全部结束再独占执行。',
            reads: ['block: ToolUseBlock', 'toolDefinition.isConcurrencySafe(parsedInput)'],
            writes: ['this.tools（queued → executing）', '异步启动 executeTool()'],
            codeSnippet: `private canExecuteTool(isConcurrencySafe: boolean): boolean {
  const executing = this.tools.filter(t => t.status === 'executing')
  return executing.length === 0 ||
    (isConcurrencySafe && executing.every(t => t.isConcurrencySafe))
}
// 写操作不可立即执行时 break 停在队列头保序`,
            branches: [
              {
                condition: '只读工具且当前无写操作在跑',
                outcome: '不等模型回复结束，立刻并发读取文件（同时校验 mtime 避免重复读）。',
                tone: 'ok',
              },
              {
                condition: '写文件 / 终端命令（非并发安全）',
                outcome: '排队等待所有在途只读任务完成后，独占串行执行。',
                tone: 'accent',
              },
            ],
          },
          {
            id: 's3-5',
            seq: '3.5',
            title: '收集工具结果与中断补齐',
            symbol: 'getRemainingResults() / runTools()',
            sourceRef: 'src/query.ts:1669-1671 · StreamingToolExecutor.ts:439, 480',
            kind: 'step',
            tone: 'ok',
            x: 536,
            y: 262,
            w: 248,
            h: 72,
            why:
              '大模型接口有一条铁律：历史记录里每一条 tool_use 后面必须紧跟着对应 ID 的 tool_result，少一条就会直接报 400 导致整场会话瘫痪。用户在流式或工具执行中途按 Esc 取消时，最容易出现“有调用没结果”的残缺状态。',
            detail:
              '流结束后按是否启用流式执行器分流，等待排队的写工具和剩余工具跑完并按原序收齐结果；如果中途被用户取消，自动为已写入历史但没跑完的工具调用补一条“已由用户中断”的合成结果，确保下次提问不报 400。',
            reads: ['streamingToolExecutor', 'this.tools', 'abortController.signal'],
            writes: ['toolResults', '补齐的 user_interrupted 工具结果'],
            codeSnippet: `const toolUpdates = streamingToolExecutor
  ? streamingToolExecutor.getRemainingResults()
  : runTools(toolUseBlocks, assistantMessages, canUseTool, toolUseContext)`,
          },
        ],
        edges: [
          { id: 'e3-in-1', d: 'M 172 78 L 218 78', tone: 'brand' },
          { id: 'e3-1-2', d: 'M 426 78 L 458 78', tone: 'brand' },
          { id: 'e3-2-3', d: 'M 550 108 L 550 128', tone: 'warn', dashed: true },
          {
            id: 'e3-3-1',
            d: 'M 376 158 L 330 158 Q 324 158 324 152 L 324 112',
            tone: 'warn',
            dashed: true,
            label: '切换备用模型重发',
            labelX: 274,
            labelY: 150,
            labelBg: true,
          },
          {
            id: 'e3-2-4',
            d: 'M 716 108 L 716 202 Q 716 208 710 208 L 468 208 Q 462 208 462 214 L 462 258',
            tone: 'ok',
            label: '每收到完整 tool_use 块即入队',
            labelX: 590,
            labelY: 208,
            labelBg: true,
          },
          { id: 'e3-4-5', d: 'M 504 298 L 532 298', tone: 'ok' },
          {
            id: 'e3-2-abort',
            d: 'M 788 66 L 836 66',
            tone: 'danger',
            dashed: true,
          },
          {
            id: 'e3-2-notool',
            d: 'M 788 92 L 814 92 Q 820 92 820 98 L 820 142 Q 820 148 826 148 L 836 148',
            tone: 'ok',
          },
          {
            id: 'e3-5-tool',
            d: 'M 784 298 L 836 298',
            tone: 'brand',
          },
        ],
        defaultStepId: 's3-4',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 04: Tool Validation, PreToolUse Hooks & 8-Source Permissions
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n04',
      order: '04',
      moduleScope: 'src/services/tools/toolExecution.ts',
      title: '参数校验、前置钩子与权限检查',
      symbol: 'validateInput → PreToolUse → canUseTool',
      brief: '写操作串行排队 · 参数校验 · PreToolUse 可修改参数 · Bash 分类器并行预检 · 8 类权限裁决',
      sourceRef: 'src/services/tools/toolExecution.ts:725-1173 · toolOrchestration.ts:39',
      kind: 'gate',
      x: 100,
      y: 456,
      w: 420,
      h: 56,
      overview:
        '每个工具调用在真正操作文件或运行命令之前，都要依次经过并发分组、参数校验、可修改参数的 PreToolUse 前置钩子和 8 类来源的权限检查；对于 Bash 命令还会提前并行跑一次自动审批分类器来减少等待。',
      subflow: {
        viewBoxHeight: 392,
        lanes: [
          {
            id: 'lane-4-spec',
            label: 'Bash 并行预检（与前置钩子同时评估命令安全性）',
            x: 428,
            y: 14,
            w: 368,
            h: 98,
            tone: 'brand',
          },
        ],
        portals: [
          {
            id: 'p-4-in',
            direction: 'in',
            label: '← 来自 03 · tool_use',
            sublabel: '单个待执行工具调用',
            targetNodeId: 'cc-n03',
            tone: 'brand',
            x: 14,
            y: 158,
            w: 156,
            h: 54,
          },
          {
            id: 'p-4-out-deny',
            direction: 'out',
            label: '↩ 拒绝 / 校验失败',
            sublabel: '返回报错给步骤 06',
            targetNodeId: 'cc-n06',
            tone: 'warn',
            x: 840,
            y: 282,
            w: 184,
            h: 54,
          },
          {
            id: 'p-4-out-run',
            direction: 'out',
            label: '通过 → 05 沙箱执行',
            sublabel: '携带最终参数',
            targetNodeId: 'cc-n05',
            tone: 'ok',
            x: 840,
            y: 158,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's4-1',
            seq: '4.1',
            title: '只读并发分组与写串行',
            symbol: '只读最多 10 并发 · 写串行',
            sourceRef: 'src/services/tools/toolOrchestration.ts:11, 39-106',
            kind: 'step',
            x: 204,
            y: 152,
            w: 192,
            h: 66,
            why:
              '模型一轮经常混合发出「读 A、搜 B、改 A、读 C」多个工具调用。全串行太慢，全并发又会让「改 A」和「读 A」互相踩踏、读到旧数据或写坏文件。',
            detail:
              '将连续的只读工具合并成并发批（默认最多 10 个同时执行），把写文件和终端命令拆成串行批逐个排队运行，在保证数据安全的前提下尽量缩短等待时间。',
            reads: ['toolUseBlocks', '最大并发数（默认 10）'],
            writes: ['并发批 / 串行批执行顺序'],
            codeSnippet: `const MAX_TOOL_USE_CONCURRENCY = 10
for (const { isConcurrencySafe, blocks } of partitionToolCalls(toolUseBlocks, ctx)) {
  if (isConcurrencySafe) yield* runToolsConcurrently(blocks, ...)
  else yield* runToolsSerially(blocks, ...)
}`,
          },
          {
            id: 's4-2',
            seq: '4.2',
            title: 'Zod 解析与参数校验',
            symbol: '校验字段类型与业务前提',
            sourceRef: 'src/services/tools/toolExecution.ts:725-760',
            kind: 'guard',
            x: 428,
            y: 152,
            w: 172,
            h: 66,
            why:
              '大模型生成的 JSON 参数偶尔会漏字段、传错类型，或者企图修改一个根本没读过、路径越界的文件。如果在参数本身就不合法时弹出权限确认框，只会白白打扰用户，甚至让错误参数落到磁盘上。',
            detail:
              '先用 Zod 校验参数结构，再调用工具自带的 validateInput() 检查业务前提（如路径合法性、是否先读过文件）。任一校验不通过就直接返回报错结果给模型重改，不弹窗也不碰磁盘。',
            reads: ['parsedInput.data', 'toolUseContext'],
            writes: ['错误埋点', '校验失败的 tool_result'],
            codeSnippet: `const isValidCall = await tool.validateInput?.(parsedInput.data, toolUseContext)
if (isValidCall?.result === false) {
  return [{ type: 'tool_result', is_error: true, content: isValidCall.message }]
}`,
          },
          {
            id: 's4-3',
            seq: '4.3',
            title: 'PreToolUse 前置钩子',
            symbol: '可修改参数或提前拦截',
            sourceRef: 'src/services/tools/toolExecution.ts:842-895',
            kind: 'step',
            x: 428,
            y: 272,
            w: 172,
            h: 66,
            why:
              '团队和个人开发者经常有自己的定制规范——比如自动给命令加上统一环境变量、把危险参数替换成安全选项，或者直接禁止修改某些敏感目录。如果把这些规则写死在内核里，系统就没法灵活适配不同项目。',
            detail:
              '顺序执行用户和项目配置的 PreToolUse 钩子。与 DeepSeek Harness 冻结参数不同，Claude Code 允许钩子显式返回 updatedInput 修正最终参数，也可以直接裁定放行、拒绝或中止本轮执行。',
            reads: ['processedInput', 'tool', 'toolUseID'],
            writes: ['processedInput = result.updatedInput', 'hookPermissionResult'],
            codeSnippet: `for await (const result of runPreToolUseHooks(ctx, tool, processedInput, ...)) {
  if (result.type === 'hookPermissionResult')
    hookPermissionResult = result.hookPermissionResult
  if (result.type === 'hookUpdatedInput')
    processedInput = result.updatedInput // 允许前置钩子修改参数
}`,
          },
          {
            id: 's4-bash',
            seq: '并行',
            title: 'Bash 自动审批分类器预检',
            symbol: '参数通过后立即并行评估安全性，省去串行等待',
            sourceRef: 'src/services/tools/toolExecution.ts:788',
            kind: 'parallel',
            tone: 'brand',
            x: 446,
            y: 42,
            w: 332,
            h: 58,
            why:
              'Bash 命令权限风险最高，每次都弹窗问用户会让人点到麻木（审批疲劳），但全自动放行又太危险；如果等前置钩子跑完再串行调安全分类器评估命令，又会多出几百毫秒卡顿。',
            detail:
              '一旦发现是 Bash 工具，在参数校验通过后立刻异步并行启动自动审批分类器评估命令风险；等前置钩子跑完如果命令没被改写，就能直接拿到分类结果，省去一次串行等待。',
            reads: ['BASH_TOOL_NAME', 'bashInput.command'],
            writes: ['异步分类器判定结果'],
            codeSnippet: `// 在参数校验通过后、前置钩子执行前并行启动分类器预判
startSpeculativeClassifierCheck(...)`,
          },
          {
            id: 's4-4',
            seq: '4.4',
            title: '8 类权限规则裁决',
            symbol: '按 拒绝 > 询问 > 允许 裁决',
            sourceRef: 'src/services/tools/toolExecution.ts:1150-1185',
            kind: 'decision',
            x: 626,
            y: 152,
            w: 172,
            h: 66,
            why:
              '权限规则可能同时来自个人配置、项目团队配置、启动参数、本次会话授权、前置钩子和分类器等多个地方，规则之间难免冲突。如果不规定清楚优先级，宽松规则就可能意外覆盖严格的安全禁令。',
            detail:
              '汇总全部 8 类权限来源，严格按「拒绝（Deny）> 询问（Ask）> 允许（Allow）」裁决：只要有一处明确拒绝就直接拦截；命中询问则弹窗请用户确认，被拒绝时不动文件，把拒绝理由回传给模型调整方案。',
            reads: ['processedInput', 'hookPermissionResult', '8 类权限规则'],
            writes: ['permissionDecision', 'permission_denials'],
            codeSnippet: `const permissionDecision = await canUseTool(tool, processedInput, ctx)
if (permissionDecision.updatedInput !== undefined) {
  processedInput = permissionDecision.updatedInput
}
// 优先级：Deny > Ask > Allow；拒绝时不改磁盘，返回 is_error: true`,
            branches: [
              {
                condition: '允许（规则放行或用户点击同意）',
                outcome: '带着最终参数进入步骤 05 执行。',
                tone: 'ok',
              },
              {
                condition: '拒绝（规则拦截或用户点击拒绝）',
                outcome: '不改动文件，把拒绝理由返回给模型让它调整方案。',
                tone: 'warn',
              },
            ],
          },
        ],
        edges: [
          { id: 'e4-in-1', d: 'M 170 185 L 200 185', tone: 'brand' },
          { id: 'e4-1-2', d: 'M 396 185 L 424 185', tone: 'brand' },
          { id: 'e4-2-bash', d: 'M 514 152 L 514 104', tone: 'brand', dashed: true },
          { id: 'e4-bash-4', d: 'M 712 100 L 712 148', tone: 'brand', dashed: true },
          { id: 'e4-2-3', d: 'M 514 218 L 514 268', tone: 'brand' },
          {
            id: 'e4-3-4',
            d: 'M 600 305 L 610 305 Q 614 305 614 299 L 614 196 Q 614 190 618 190 L 622 190',
            tone: 'brand',
          },
          {
            id: 'e4-4-run',
            d: 'M 798 185 L 836 185',
            tone: 'ok',
            label: '允许',
            labelX: 817,
            labelY: 177,
            labelBg: true,
          },
          {
            id: 'e4-4-deny',
            d: 'M 712 218 L 712 303 Q 712 309 718 309 L 836 309',
            tone: 'warn',
            dashed: true,
            label: '拒绝 / 校验失败',
            labelX: 774,
            labelY: 301,
            labelBg: true,
          },
        ],
        defaultStepId: 's4-3',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 05: OS Sandbox Execution + 3-Tier Output Limits + PostToolUse
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n05',
      order: '05',
      moduleScope: 'src/services/tools/ · src/constants/toolLimits.ts',
      title: '沙箱执行、输出限长与后置钩子',
      symbol: 'tool.call() → toolLimits → PostToolUse',
      brief: '系统沙箱受控运行 · 50K 存文件 / 100K Token / 200K 聚合上限 · 仅 Bash 报错中止同批工具',
      sourceRef: 'src/constants/toolLimits.ts · toolResultStorage.ts:137 · StreamingToolExecutor.ts:389',
      kind: 'process',
      x: 100,
      y: 528,
      w: 420,
      h: 56,
      overview:
        '通过权限检查后，工具在操作系统沙箱内运行；输出结果先经过三道长度限制避免单次大输出撑爆上下文，再运行 PostToolUse 钩子，最后按「只有 Bash 报错才中止同批工具」的规则处理失败情况。',
      subflow: {
        viewBoxHeight: 330,
        portals: [
          {
            id: 'p-5-in',
            direction: 'in',
            label: '← 来自 04 · 权限通过',
            sublabel: '最终工具参数',
            targetNodeId: 'cc-n04',
            tone: 'ok',
            x: 14,
            y: 54,
            w: 156,
            h: 54,
          },
          {
            id: 'p-5-out',
            direction: 'out',
            label: '进入 06 · 汇总与下一轮 →',
            sublabel: 'tool_result 已生成',
            targetNodeId: 'cc-n06',
            tone: 'brand',
            x: 840,
            y: 204,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's5-1',
            seq: '5.1',
            title: '在系统沙箱内执行工具',
            symbol: 'tool.call(processedInput)',
            sourceRef: 'src/services/tools/toolExecution.ts:1200+',
            kind: 'step',
            x: 206,
            y: 48,
            w: 274,
            h: 66,
            why:
              '模型生成的终端命令可能误删项目外的文件、读取本机敏感凭据或偷偷访问外网；同时，如果模型反复读取没改动过的大文件，既慢又浪费上下文。',
            detail:
              '文件读写直连本机以保持低延迟，并通过记录文件修改时间（mtime）避免重复读未改文件；运行 Bash 命令时启用 macOS Seatbelt 或 Linux bubblewrap 操作系统级沙箱，从内核层面锁死可写目录与网络访问。',
            reads: ['processedInput', 'readFileState (mtime)', '沙箱配置'],
            writes: ['文件修改 / 命令输出', 'readFileState'],
            codeSnippet: `// ReadTool → 校验 mtime，返回带行号文件内容
// EditTool → 串行写入并更新 readFileState
// BashTool → 在 Seatbelt / bubblewrap 沙箱中执行子进程`,
          },
          {
            id: 's5-2',
            seq: '5.2',
            title: '三道输出长度限制',
            symbol: '50K 存文件 · 100K Token · 200K 单消息',
            sourceRef: 'src/constants/toolLimits.ts:13-41 · toolResultStorage.ts:137',
            kind: 'guard',
            tone: 'warn',
            x: 520,
            y: 48,
            w: 284,
            h: 66,
            why:
              '一条测试命令或 grep 搜索动辄吐出几百 KB 甚至几 MB 日志。如果不限制返回体积，单次工具调用就能直接把大模型的上下文窗口撑爆，导致后续每轮都要花巨额费用甚至直接报 413。',
            detail:
              '设立三道硬上限：单条输出超过 50,000 字符自动存成本地文件、上下文里只留开头预览和路径；单条绝对上限 100,000 Token（约 400KB）；同轮多个工具结果合计超过 200,000 字符时也会把大块存盘。',
            reads: ['DEFAULT_MAX_RESULT_SIZE_CHARS (50_000)', 'MAX_TOOL_RESULT_TOKENS (100_000)', 'MAX_TOOL_RESULTS_PER_MESSAGE_CHARS (200_000)'],
            writes: ['tool-results/<id>.txt', '截断预览文本'],
            codeSnippet: `export const DEFAULT_MAX_RESULT_SIZE_CHARS = 50_000
export const MAX_TOOL_RESULT_TOKENS = 100_000       // ≈ 400KB
export const MAX_TOOL_RESULTS_PER_MESSAGE_CHARS = 200_000`,
          },
          {
            id: 's5-3',
            seq: '5.3',
            title: 'PostToolUse 后置钩子',
            symbol: 'runPostToolUseHooks()',
            sourceRef: 'src/services/tools/toolExecution.ts:1558, 1786',
            kind: 'step',
            x: 206,
            y: 198,
            w: 274,
            h: 66,
            why:
              '工具改完代码或跑完命令后，项目往往需要立刻做一些收尾动作——比如自动跑 prettier 格式化、触发 lint 检查把报错即时喂回给模型，或者记录操作审计日志。',
            detail:
              '工具执行成功触发 PostToolUse 钩子，执行失败触发 PostToolUseFailure 钩子；钩子产出的检查结果或提示会附在工具结果里，下一轮直接送给模型参考。',
            reads: ['工具输出或错误信息', 'toolUseContext'],
            writes: ['钩子附加上下文', '调整后的 tool_result'],
            codeSnippet: `for await (const hookResult of runPostToolUseHooks(ctx, tool, ...)) { ... }
// 执行失败时：
for await (const hookResult of runPostToolUseFailureHooks(ctx, tool, ...)) { ... }`,
          },
          {
            id: 's5-4',
            seq: '5.4',
            title: '仅 Bash 报错时中止同批工具',
            symbol: 'siblingAbortController.abort()',
            sourceRef: 'src/services/tools/StreamingToolExecutor.ts:389',
            kind: 'decision',
            tone: 'danger',
            x: 520,
            y: 198,
            w: 284,
            h: 66,
            why:
              '一轮里并行跑多个工具时，如果只是读某个文件不存在（Read 报错），其他并行读文件的结果照样有用，全部取消纯属浪费；但如果是 Bash 命令（如编译、装包、建表）失败，说明环境状态已经出问题，继续跑同批后续命令很可能雪上加霜。',
            detail:
              'Read、Grep、WebFetch 等工具失败只标记本条出错、不牵连同批其他工具；只有 Bash 报错时，才通过共享的 siblingAbortController 立即中止同批所有其他在跑工具，把报错统一交回模型修复。',
            reads: ['tool.name === "Bash"', 'hasError'],
            writes: ['this.siblingAbortController.abort("sibling_error")'],
            codeSnippet: `if (hasError && tool.block.name === BASH_TOOL_NAME) {
  this.siblingAbortController.abort('sibling_error')
}`,
            branches: [
              {
                condition: 'Bash 命令报错',
                outcome: '取消同批其他工具，把错误信息一并交回模型处理。',
                tone: 'danger',
              },
              {
                condition: 'Read / Grep / WebFetch 报错',
                outcome: '仅本条记为 is_error: true，不影响同批其他工具。',
                tone: 'ok',
              },
            ],
          },
        ],
        edges: [
          { id: 'e5-in-1', d: 'M 170 81 L 202 81', tone: 'ok' },
          { id: 'e5-1-2', d: 'M 480 81 L 516 81', tone: 'brand' },
          {
            id: 'e5-2-3',
            d: 'M 662 114 L 662 150 Q 662 156 656 156 L 349 156 Q 343 156 343 162 L 343 194',
            tone: 'brand',
          },
          { id: 'e5-3-4', d: 'M 480 231 L 516 231', tone: 'brand' },
          { id: 'e5-4-out', d: 'M 804 231 L 836 231', tone: 'brand' },
        ],
        defaultStepId: 's5-2',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 06: Result Ordering, Abort/Hook Exit Check, Queue Drain & Next Turn
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n06',
      order: '06',
      moduleScope: 'src/query.ts:1779-2055',
      title: '结果汇总、中止检查与进入下一轮',
      symbol: 'aborted/hook 检查 → 队列与预取 → next_turn',
      brief: '按原序整理工具结果 · 检查中止或钩子叫停 · 吸收中途指令与预取记忆 · 核对最大轮次',
      sourceRef: 'src/query.ts:1779-1815, 1864-2055',
      kind: 'process',
      x: 100,
      y: 600,
      w: 420,
      h: 56,
      overview:
        '全部工具跑完后，先按原始调用顺序整理结果，立刻检查工具执行期间是否收到中止信号或被钩子叫停（命中直接退出）；确认继续后再吸收中途指令、并入循环外预取记忆和最新工具表，最后检查 maxTurns 决定回到步骤 02 还是结束。',
      subflow: {
        viewBoxHeight: 320,
        portals: [
          {
            id: 'p-6-in',
            direction: 'in',
            label: '← 来自 05 · 工具完成',
            sublabel: '全部 tool_result',
            targetNodeId: 'cc-n05',
            tone: 'brand',
            x: 14,
            y: 50,
            w: 156,
            h: 54,
          },
          {
            id: 'p-6-out-stop',
            direction: 'out',
            label: '中止或钩子叫停退出',
            sublabel: 'aborted_tools / hook_stopped',
            tone: 'danger',
            x: 840,
            y: 50,
            w: 184,
            h: 54,
          },
          {
            id: 'p-6-out-max',
            direction: 'out',
            label: '停止：达到最大轮次',
            sublabel: 'return max_turns',
            tone: 'warn',
            x: 840,
            y: 152,
            w: 184,
            h: 52,
          },
          {
            id: 'p-6-out-loop',
            direction: 'out',
            label: '↩ next_turn → 02',
            sublabel: '回到循环顶部继续推理',
            targetNodeId: 'cc-n02',
            tone: 'brand',
            x: 840,
            y: 230,
            w: 184,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's6-1',
            seq: '6.1',
            title: '按调用原序整理工具结果',
            symbol: '并发乱序完成，按模型原序交付',
            sourceRef: 'src/services/tools/StreamingToolExecutor.ts:439, 480',
            kind: 'step',
            x: 204,
            y: 44,
            w: 274,
            h: 66,
            why:
              '只读工具并发执行时，后发出的快任务往往比先发出的慢任务更早结束。如果谁先完就按谁的顺序塞回上下文，可能打乱和 assistant 消息里 tool_use 列表的对应顺序，影响模型理解甚至触发接口校验问题。',
            detail:
              '无论并发工具谁先跑完，汇总时严格按照模型发出 tool_use 的原始顺序逐条取出结果，前序没完就等一等，保证拼回上下文的 tool_result 顺序完全一致。',
            reads: ['StreamingToolExecutor 缓存的结果'],
            writes: ['按序排列的 toolResults[]'],
            codeSnippet: `// 按 this.tools 原始入队顺序逐个取出已完成结果
for (const tool of this.tools) {
  if (tool.status === 'yielded') continue
  if (tool.status === 'completed') { ... }
  else break // 前面还没跑完就先停住，严格保序
}`,
          },
          {
            id: 's6-2',
            seq: '6.2',
            title: '检查工具期中止或钩子叫停',
            symbol: 'aborted_tools / hook_stopped 直接退出',
            sourceRef: 'src/query.ts:1779-1815',
            kind: 'guard',
            tone: 'danger',
            x: 514,
            y: 44,
            w: 288,
            h: 66,
            why:
              '跑测试或改文件期间，用户可能按 Esc 中止了任务，或者某个 PreToolUse / PostToolUse 钩子发现了严重违规并明确要求停机。如果在吸收后续指令、开启下一轮之前不先检查这两个信号，Agent 就会无视中止继续往下跑。',
            detail:
              '在消费中途指令队列和推进轮次之前，先检查 abortController.signal.aborted 和 shouldPreventContinuation：命中前者立刻返回 aborted_tools，命中后者立刻返回 hook_stopped，直接退出主循环并交由外层 08 统一结算。',
            reads: ['abortController.signal.aborted', 'shouldPreventContinuation'],
            writes: ['return aborted_tools 或 hook_stopped'],
            codeSnippet: `if (toolUseContext.abortController.signal.aborted) {
  return { reason: 'aborted_tools' }
}
if (shouldPreventContinuation) {
  return { reason: 'hook_stopped' }
}`,
            branches: [
              {
                condition: '工具执行期间用户中止（aborted）',
                outcome: '直接返回 aborted_tools 退出主循环。',
                tone: 'danger',
              },
              {
                condition: '钩子要求禁止继续（shouldPreventContinuation）',
                outcome: '直接返回 hook_stopped 退出主循环。',
                tone: 'danger',
              },
              {
                condition: '均未触发',
                outcome: '进入步骤 6.3 吸收中途指令与预取附件。',
                tone: 'ok',
              },
            ],
          },
          {
            id: 's6-3',
            seq: '6.3',
            title: '吸收中途指令、预取结果与新工具',
            symbol: '收齐队列指令、预取记忆与最新 MCP 工具',
            sourceRef: 'src/query.ts:1864-2000',
            kind: 'step',
            x: 204,
            y: 184,
            w: 274,
            h: 68,
            why:
              '工具执行期间用户可能发来补充纠正，循环外启动的记忆预取、每轮启动的技能/扩展工具预取也已查好，同时用户中途新接入的 MCP 服务需要立刻对模型可见。必须统一在这一步收齐并塞进下一轮上下文。',
            detail:
              '依次完成三件事：① 从进程内优先级队列（now > next > later）取出中途到达的新指令并移除已消费项；② 非阻塞合入循环外记忆预取（只合入一次）和本轮技能/扩展工具预取；③ 调 refreshTools() 刷新最新工具清单。',
            reads: ['messageQueueManager', 'pendingMemoryPrefetch', 'pendingSkill/ToolPrefetch', 'refreshTools'],
            writes: ['toolResults (attachments)', 'updatedToolUseContext.options.tools'],
            codeSnippet: `const queuedCommandsSnapshot = getCommandsByMaxPriority(sleepRan ? 'later' : 'next')
removeFromQueue(consumedCommands)
// 非阻塞回收预取记忆（仅一次）与技能/工具预取，再刷新最新工具清单
const refreshedTools = updatedToolUseContext.options.refreshTools?.()`,
          },
          {
            id: 's6-4',
            seq: '6.4',
            title: '最大轮次检查与切换下一轮',
            symbol: '核对 maxTurns · 重置本轮计数回 02',
            sourceRef: 'src/query.ts:2008-2055',
            kind: 'decision',
            x: 514,
            y: 184,
            w: 288,
            h: 68,
            why:
              'Agent 在修复杂 Bug 时可能陷入“改错 → 测试失败 → 再改错”的无限循环，一直烧完 Token 也不停。必须有明确的轮次上限兜底，并在进入下一轮前把本轮的临时错误恢复计数清零。',
            detail:
              '轮次加 1 后先查 maxTurns：超过上限立刻返回 max_turns 强制停止；未超限则把本轮模型回复和工具结果拼进消息历史，重置单轮恢复计数，标记 next_turn 回到循环顶部继续下一轮推理。',
            reads: ['turnCount', 'maxTurns', 'messagesForQuery', 'assistantMessages', 'toolResults'],
            writes: ['state = { ...next, transition: { reason: "next_turn" } }'],
            codeSnippet: `const nextTurnCount = turnCount + 1
if (maxTurns && nextTurnCount > maxTurns) {
  return { reason: 'max_turns', turnCount: nextTurnCount }
}
state = {
  messages: messagesForQuery.concat(assistantMessages, toolResults),
  turnCount: nextTurnCount,
  maxOutputTokensRecoveryCount: 0,
  hasAttemptedReactiveCompact: false,
  transition: { reason: 'next_turn' },
}`,
            branches: [
              {
                condition: 'maxTurns && nextTurnCount > maxTurns',
                outcome: '达到上限，直接返回 max_turns 停止。',
                tone: 'warn',
              },
              {
                condition: '未超过最大轮次',
                outcome: '更新 state 后回到步骤 02 开始下一轮推理。',
                tone: 'accent',
              },
            ],
          },
        ],
        edges: [
          { id: 'e6-in-1', d: 'M 170 77 L 200 77', tone: 'brand' },
          { id: 'e6-1-2', d: 'M 478 77 L 510 77', tone: 'brand' },
          { id: 'e6-2-stop', d: 'M 802 77 L 836 77', tone: 'danger', dashed: true },
          {
            id: 'e6-2-3',
            d: 'M 658 110 L 658 142 Q 658 148 652 148 L 347 148 Q 341 148 341 154 L 341 180',
            tone: 'brand',
            label: '未中止 · 继续',
            labelX: 500,
            labelY: 140,
            labelBg: true,
          },
          { id: 'e6-3-4', d: 'M 478 218 L 510 218', tone: 'brand' },
          {
            id: 'e6-4-max',
            d: 'M 802 200 L 818 200 Q 822 200 822 194 L 822 184 Q 822 178 828 178 L 836 178',
            tone: 'warn',
            dashed: true,
          },
          {
            id: 'e6-4-loop',
            d: 'M 802 238 L 818 238 Q 822 238 822 244 L 822 251 Q 822 257 828 257 L 836 257',
            tone: 'brand',
          },
        ],
        defaultStepId: 's6-2',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 07: No-Tool Branch — 6 Ordered Continuation Checks + API Error Guard
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n07',
      order: '07',
      moduleScope: 'src/query.ts:1349-1647',
      title: '结束前检查：6 项继续执行条件',
      symbol: 'if (!needsFollowUp) · 6 项顺序检查',
      brief: '模型停调工具只是申请结束：依次查 413 恢复、截断续写、API 报错保护、Stop Hook 与预算',
      sourceRef: 'src/query.ts:1349-1647',
      kind: 'gate',
      x: 580,
      y: 456,
      w: 420,
      h: 66,
      overview:
        '模型不再调用工具并不等于任务已经完成。源码在 if (!needsFollowUp) 里按固定顺序安排了 6 项继续执行检查（Continue Sites）和 1 道 API 报错防死循环保护；命中任意一项都会拉回主循环继续跑，全部通过才真正返回 completed。',
      subflow: {
        viewBoxHeight: 530,
        portals: [
          {
            id: 'p-7-in',
            direction: 'in',
            label: '← 来自 03 · 无工具调用',
            sublabel: '模型本轮未调用工具',
            targetNodeId: 'cc-n03',
            tone: 'ok',
            x: 14,
            y: 32,
            w: 162,
            h: 54,
          },
          {
            id: 'p-7-out-cont',
            direction: 'out',
            label: '↩ 回到 02 继续循环',
            sublabel: '命中 1~6 任一继续条件',
            targetNodeId: 'cc-n02',
            tone: 'warn',
            x: 842,
            y: 32,
            w: 182,
            h: 54,
          },
          {
            id: 'p-7-out-err',
            direction: 'out',
            label: '异常 / 终止退出',
            sublabel: 'C2 失败 · 报错保护 · C5 终止',
            tone: 'danger',
            x: 842,
            y: 256,
            w: 182,
            h: 56,
          },
          {
            id: 'p-7-out-ok',
            direction: 'out',
            label: '进入 08 · 会话结算 →',
            sublabel: '6 项全部通过 · completed',
            targetNodeId: 'cc-n08',
            tone: 'ok',
            x: 556,
            y: 462,
            w: 210,
            h: 52,
          },
        ],
        steps: [
          {
            id: 's7-1',
            seq: 'C1',
            title: '413 恢复①：提交局部折叠重试',
            symbol: 'collapse_drain_retry',
            sourceRef: 'src/query.ts:1372-1404',
            kind: 'decision',
            tone: 'warn',
            x: 212,
            y: 26,
            w: 278,
            h: 66,
            why:
              '有时候压缩估算偏乐观，请求发出去还是被服务端拒收报 413（请求过长）。此时如果直接做全量摘要，会一下子丢失很多上下文细节；其实只要先把之前暂存的局部折叠应用进去，往往就够腾出空间了。',
            detail:
              '检查本轮是否暂存了 413 错误且上一跳还没做过折叠提交：调用 recoverFromOverflow() 把已暂存的局部折叠提交到历史消息里，只要成功腾出空间，立刻 continue 回到步骤 02 重发请求。',
            reads: ['isWithheld413', 'state.transition?.reason'],
            writes: ['transition: { reason: "collapse_drain_retry", committed }'],
            codeSnippet: `if (isWithheld413 && contextCollapse && state.transition?.reason !== 'collapse_drain_retry') {
  const drained = contextCollapse.recoverFromOverflow(messagesForQuery, querySource)
  if (drained.committed > 0) {
    state = { ...next, messages: drained.messages, transition: { reason: 'collapse_drain_retry' } }
    continue
  }
}`,
            branches: [
              {
                condition: '成功提交局部折叠（committed > 0）',
                outcome: '回到步骤 02 重发请求，无需做全量摘要。',
                tone: 'warn',
              },
              {
                condition: '未命中或没有可折叠内容',
                outcome: '进入 C2 尝试应急全量压缩。',
                tone: 'ok',
              },
            ],
          },
          {
            id: 's7-2',
            seq: 'C2',
            title: '413 恢复②：应急全量压缩重试',
            symbol: 'reactive_compact_retry',
            sourceRef: 'src/query.ts:1406-1470',
            kind: 'decision',
            tone: 'warn',
            x: 522,
            y: 26,
            w: 278,
            h: 66,
            why:
              '如果局部折叠腾不出足够空间，或者报错是因为单张图片/PDF 体积超限，就必须动用应急全量压缩（并剥离超大媒体）才能救活本轮对话；但如果已经试过一次还失败，必须立刻止损，绝不能进入 Stop Hook 引发死循环。',
            detail:
              '用 hasAttemptedReactiveCompact 保证只尝试一次应急压缩：压缩成功就回到步骤 02 重发；如果依然失败，立刻把原始报错暴露出来、执行 StopFailureHooks 并直接退出（跳过 Stop Hook）。',
            reads: ['isWithheld413', 'isWithheldMedia', 'hasAttemptedReactiveCompact'],
            writes: ['hasAttemptedReactiveCompact = true', 'transition: reactive_compact_retry'],
            codeSnippet: `const compacted = await reactiveCompact.tryReactiveCompact({ hasAttempted, messages })
if (compacted) {
  state = { ...next, hasAttemptedReactiveCompact: true, transition: { reason: 'reactive_compact_retry' } }
  continue
}
yield lastMessage!
void executeStopFailureHooks(lastMessage!, toolUseContext)
return { reason: isWithheldMedia ? 'image_error' : 'prompt_too_long' }`,
            branches: [
              {
                condition: '应急压缩成功',
                outcome: '标记 reactive_compact_retry，回到步骤 02 重发。',
                tone: 'warn',
              },
              {
                condition: '已尝试过仍失败',
                outcome: '运行 StopFailureHooks 并直接返回 prompt_too_long / image_error。',
                tone: 'danger',
              },
            ],
          },
          {
            id: 's7-3',
            seq: 'C3',
            title: '输出截断①：上限从 8K 升至 64K',
            symbol: 'max_output_tokens_escalate',
            sourceRef: 'src/query.ts:1475-1508',
            kind: 'decision',
            tone: 'warn',
            x: 212,
            y: 140,
            w: 278,
            h: 66,
            why:
              '为了节省常规场景耗时，模型单次输出上限默认可能设在 8K Token；遇到一次性要输出长文件或大段代码时就会被截断。让模型靠“请接着写”续写容易丢格式，直接把这次请求的上限调到 64K 重跑一次效果更完整。',
            detail:
              '当检测到本轮输出被截断、开启了自动升级开关、用户未手设环境变量且本轮尚未升过级时，把 maxOutputTokensOverride 提高到 64K 并原地重试同一请求，无需额外插入提示词。',
            reads: ['isWithheldMaxOutputTokens', 'tengu_otk_slot_v1', 'maxOutputTokensOverride'],
            writes: ['maxOutputTokensOverride = 64K', 'transition: max_output_tokens_escalate'],
            codeSnippet: `if (capEnabled && maxOutputTokensOverride === undefined && !process.env.CLAUDE_CODE_MAX_OUTPUT_TOKENS) {
  state = {
    ...next,
    maxOutputTokensOverride: ESCALATED_MAX_TOKENS,
    transition: { reason: 'max_output_tokens_escalate' },
  }
  continue
}`,
          },
          {
            id: 's7-4',
            seq: 'C4',
            title: '输出截断②：自动提示续写（最多 3 次）',
            symbol: 'max_output_tokens_recovery',
            sourceRef: 'src/query.ts:1510-1543',
            kind: 'decision',
            tone: 'warn',
            x: 522,
            y: 140,
            w: 278,
            h: 66,
            why:
              '就算上限升到 64K（或环境没开升级），极长回复仍可能被截断。直接把写了一半的答案交差体验很差，但无限自动续写又可能陷入复读机死循环。',
            detail:
              '在未达到 3 次上限前，系统自动向对话末尾插入一条隐藏指令（isMeta: true），告诉模型不要道歉、直接从中断处接着往下写，回到步骤 02 继续；3 次用完仍未写完才把截断结果返回给外层。',
            reads: ['maxOutputTokensRecoveryCount', 'MAX_OUTPUT_TOKENS_RECOVERY_LIMIT (3)'],
            writes: ['recoveryMessage (isMeta: true)', 'maxOutputTokensRecoveryCount + 1'],
            codeSnippet: `if (maxOutputTokensRecoveryCount < MAX_OUTPUT_TOKENS_RECOVERY_LIMIT) {
  const recoveryMessage = createUserMessage({
    content: 'Output token limit hit. Resume directly — no apology...',
    isMeta: true,
  })
  state = { ...next, messages: [...msgs, ...assistantMessages, recoveryMessage],
    transition: { reason: 'max_output_tokens_recovery', attempt: count + 1 } }
  continue
}`,
          },
          {
            id: 's7-guard',
            seq: '保护',
            title: 'API 报错保护（跳过 Stop Hook 防死循环）',
            symbol: 'if (lastMessage?.isApiErrorMessage)',
            sourceRef: 'src/query.ts:1549-1555',
            kind: 'guard',
            tone: 'danger',
            x: 212,
            y: 254,
            w: 588,
            h: 58,
            why:
              '生产环境曾踩过一个致命坑：如果接口报了限流或鉴权错误，模型根本没产出有效代码，这时如果照常去跑项目的 Stop Hook（比如跑单测），单测肯定失败并把报错塞回对话要求重试，导致「报错 → 钩子打回 → 重试 → 再报错」的无限死循环，白烧几千次 API 调用。',
            detail:
              '在运行 Stop Hook 之前专门加一道判断：只要最后一条消息是 API 报错，直接跳过 Stop Hook，仅触发失败通知钩子（StopFailureHooks）并返回 model_error 退出循环。',
            reads: ['lastMessage?.isApiErrorMessage'],
            writes: ['executeStopFailureHooks()', 'return { reason: "model_error" }'],
            codeSnippet: `if (lastMessage?.isApiErrorMessage) {
  void executeStopFailureHooks(lastMessage, toolUseContext)
  return { reason: 'model_error', error: lastMessage.error ?? 'api_error' }
}`,
          },
          {
            id: 's7-5',
            seq: 'C5',
            title: 'Stop Hook 外部验收检查',
            symbol: 'handleStopHooks() → stop_hook_blocking',
            sourceRef: 'src/query.ts:1557-1596',
            kind: 'decision',
            tone: 'warn',
            x: 212,
            y: 356,
            w: 278,
            h: 72,
            why:
              '模型经常自以为改完代码就想结束回答，但实际上类型检查没过、单测还红着。如果每次都要靠人手动跑一遍测试再把报错贴回去，自动化体验会大打折扣。',
            detail:
              '在真正结束前自动跑用户配置的 Stop Hook 验收脚本：如果钩子返回阻塞错误，就把报错注入对话并拉回步骤 02 让模型自己修（同时保留应急压缩标记防循环压缩）；如果钩子要求直接停止则返回 stop_hook_prevented。',
            reads: ['stopHookActive', 'hasAttemptedReactiveCompact'],
            writes: ['stopHookActive = true', 'transition: { reason: "stop_hook_blocking" }'],
            codeSnippet: `if (stopHookResult.preventContinuation) return { reason: 'stop_hook_prevented' }
if (stopHookResult.blockingErrors.length > 0) {
  state = { ...next, messages: [...msgs, ...assistantMessages, ...blockingErrors],
    hasAttemptedReactiveCompact, // 保留标记防死循环
    stopHookActive: true, transition: { reason: 'stop_hook_blocking' } }
  continue
}`,
            branches: [
              {
                condition: '钩子返回阻塞错误（blockingErrors）',
                outcome: '带着验收报错回到步骤 02 继续修复。',
                tone: 'warn',
              },
              {
                condition: '钩子禁止继续（preventContinuation）',
                outcome: '直接返回 stop_hook_prevented 结束。',
                tone: 'danger',
              },
            ],
          },
          {
            id: 's7-6',
            seq: 'C6',
            title: 'Token 预算续跑与最终放行',
            symbol: 'checkTokenBudget() → return completed',
            sourceRef: 'src/query.ts:1598-1647',
            kind: 'decision',
            tone: 'ok',
            x: 522,
            y: 356,
            w: 278,
            h: 72,
            why:
              '在某些深度任务中，用户设置了目标 Token 预算希望模型把分析做透，但模型可能浅尝辄止就想交差；而如果模型已经陷入收益递减、反复车轱辘话，又需要及时停下来。',
            detail:
              '若启用 TOKEN_BUDGET 且本轮产出远未达目标（同时未触发收益递减早停），注入提示消息继续推进；当上述全部 6 项检查都放行后，才真正执行 return { reason: \'completed\' } 结束主循环。',
            reads: ['budgetTracker', 'getCurrentTurnTokenBudget()', 'getTurnOutputTokens()'],
            writes: ['transition: token_budget_continuation 或 return { reason: "completed" }'],
            codeSnippet: `if (feature('TOKEN_BUDGET')) {
  const decision = checkTokenBudget(budgetTracker!, agentId, budget, turnOutputTokens)
  if (decision.action === 'continue') {
    state = { ...next, transition: { reason: 'token_budget_continuation' } }
    continue
  }
}
return { reason: 'completed' }`,
          },
        ],
        edges: [
          { id: 'e7-in-1', d: 'M 176 59 L 208 59', tone: 'ok' },
          { id: 'e7-1-2', d: 'M 490 59 L 518 59', tone: 'brand' },
          {
            id: 'e7-2-3',
            d: 'M 661 92 L 661 112 Q 661 116 655 116 L 357 116 Q 351 116 351 122 L 351 136',
            tone: 'brand',
          },
          { id: 'e7-3-4', d: 'M 490 173 L 518 173', tone: 'brand' },
          {
            id: 'e7-4-guard',
            d: 'M 661 206 L 661 226 Q 661 230 655 230 L 512 230 Q 506 230 506 236 L 506 250',
            tone: 'brand',
          },
          {
            id: 'e7-guard-5',
            d: 'M 351 312 L 351 352',
            tone: 'brand',
            label: '无 API 报错',
            labelX: 360,
            labelY: 334,
            labelAnchor: 'start',
          },
          { id: 'e7-5-6', d: 'M 490 392 L 518 392', tone: 'brand' },
          { id: 'e7-c-top', d: 'M 800 59 L 838 59', tone: 'warn', dashed: true },
          {
            id: 'e7-c-mid',
            d: 'M 800 173 L 820 173 Q 826 173 826 167 L 826 72 Q 826 66 832 66 L 838 66',
            tone: 'warn',
            dashed: true,
          },
          {
            id: 'e7-c-bot',
            d: 'M 800 392 L 814 392 Q 820 392 820 386 L 820 79 Q 820 73 826 73 L 838 73',
            tone: 'warn',
            dashed: true,
            label: '触发继续',
            labelX: 846,
            labelY: 162,
            labelAnchor: 'start',
          },
          {
            id: 'e7-guard-err',
            d: 'M 800 283 L 838 283',
            tone: 'danger',
            dashed: true,
          },
          {
            id: 'e7-6-ok',
            d: 'M 661 428 L 661 458',
            tone: 'ok',
            label: '全部通过',
            labelX: 672,
            labelY: 446,
            labelAnchor: 'start',
          },
        ],
        defaultStepId: 's7-1',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 08: Outer Settlement, USD Budget Check & Telemetry
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n08',
      order: '08',
      moduleScope: 'src/QueryEngine.ts:688-1060',
      title: '外层流消费：实时预算拦截、写日志与结算',
      symbol: 'for await (query()) · 全程包裹与统一收尾',
      brief: '循环途中实时核对美元上限与写 JSONL · 无论正常完成还是超限/异常退出都统一刷盘结算',
      sourceRef: 'src/QueryEngine.ts:688, 743-745, 1023-1170',
      kind: 'exit',
      x: 520,
      y: 704,
      w: 544,
      h: 58,
      overview:
        '外层 QueryEngine 用 for await 包裹整个 query() 主循环：并不是等到任务结束才运行，而是循环途中每收到一条消息就实时写 JSONL、实时核对 maxBudgetUsd（超支当场中止循环），并在任意退出原因（完成、超轮次、超窗、报错）后统一刷盘与输出最终结果。',
      subflow: {
        viewBoxHeight: 300,
        portals: [
          {
            id: 'p-8-in-stream',
            direction: 'in',
            label: '← 循环途中每条消息',
            sublabel: '实时查预算与写日志',
            targetNodeId: 'cc-n03',
            tone: 'warn',
            x: 14,
            y: 44,
            w: 162,
            h: 54,
          },
          {
            id: 'p-8-in',
            direction: 'in',
            label: '← 任意方式退出循环',
            sublabel: '07 完成 / 超限 / 异常',
            targetNodeId: 'cc-n07',
            tone: 'ok',
            x: 14,
            y: 144,
            w: 162,
            h: 54,
          },
          {
            id: 'p-8-out-jsonl',
            direction: 'out',
            label: '写入 09 · 本地日志 →',
            sublabel: '供 --resume 恢复',
            targetNodeId: 'cc-n09',
            tone: 'muted',
            x: 842,
            y: 54,
            w: 182,
            h: 52,
          },
          {
            id: 'p-8-out-done',
            direction: 'out',
            label: '✓ 返回终端提示符',
            sublabel: '等待用户下次提问',
            tone: 'ok',
            x: 842,
            y: 146,
            w: 182,
            h: 52,
          },
        ],
        steps: [
          {
            id: 's8-1',
            seq: '8.1',
            title: '实时累计费用与美元上限检查',
            symbol: 'getTotalCost() >= maxBudgetUsd',
            sourceRef: 'src/QueryEngine.ts:688, 1023-1055',
            kind: 'decision',
            tone: 'warn',
            x: 206,
            y: 84,
            w: 274,
            h: 72,
            why:
              '长任务连续调用几十轮工具时，费用可能不知不觉超出预期。不能等到整场任务全部跑完才告诉用户“你超预算了”，必须在每条消息消费时实时盯紧花费、到线即停。',
            detail:
              '外层 for await 消费内层 query() 产出的每条消息时，实时核对累计费用是否达到 --max-budget-usd；一旦超限，立刻刷盘保存当前进度、输出超预算终态并 return，沿生成器调用链自动中止内层循环。',
            reads: ['maxBudgetUsd', 'getTotalCost()'],
            writes: ['输出 error_max_budget_usd', 'return 中止生成器'],
            codeSnippet: `if (maxBudgetUsd !== undefined && getTotalCost() >= maxBudgetUsd) {
  if (persistSession && isEagerFlush) await flushSessionStorage()
  yield {
    type: 'result', subtype: 'error_max_budget_usd',
    total_cost_usd: getTotalCost(),
  }
  return
}`,
            branches: [
              {
                condition: '累计费用达到或超过 maxBudgetUsd',
                outcome: '立即中止执行并返回超预算结果。',
                tone: 'danger',
              },
              {
                condition: '未超预算且内层返回 completed',
                outcome: '进入日志保存与指标上报。',
                tone: 'ok',
              },
            ],
          },
          {
            id: 's8-2',
            seq: '8.2',
            title: '流式消费同步保存 JSONL 日志',
            symbol: 'recordTranscript() + permission_denials',
            sourceRef: 'src/QueryEngine.ts:732-747, 1029',
            kind: 'step',
            x: 520,
            y: 44,
            w: 282,
            h: 66,
            why:
              '如果只等整场对话彻底结束才把全部消息一口气写盘，一旦中途崩溃就会丢掉前面好几轮的成果；但如果每个流式小块都同步等待写盘，又会卡住前端文字输出。',
            detail:
              '在消费消息流的同时实时写本地 JSONL：assistant 流式块采用后台异步入队写盘（不卡界面），user 和 compact_boundary 等关键节点等待写盘完成；结束时同步汇总总用量与权限拒绝记录。',
            reads: ['this.mutableMessages', 'permissionDenials', 'usage'],
            writes: ['本地 .jsonl 文件', '最终结果消息'],
            codeSnippet: `if (message.type === 'assistant') {
  void recordTranscript(messages) // 不阻塞流式消费
} else {
  await recordTranscript(messages)
}`,
          },
          {
            id: 's8-3',
            seq: '8.3',
            title: '上报脱敏耗时与终端帧率',
            symbol: 'logEvent()（默认不上传正文）',
            sourceRef: 'src/QueryEngine.ts:1060+',
            kind: 'step',
            tone: 'ok',
            x: 520,
            y: 138,
            w: 282,
            h: 66,
            why:
              '用户反馈“Agent 好慢”时，原因可能是大模型慢、工具慢、终端渲染卡，也可能是用户自己盯着权限弹窗发呆了 2 分钟。同时，统计性能绝对不能把用户的私密代码和对话内容上传出去。',
            detail:
              '默认关闭正文上报，只采集脱敏的耗时与计数指标；把「人工审批等待时间」从「模型/工具耗时」里单独拆出来归因，并采样终端平均帧率与 1% 低帧率用于排查界面卡顿。',
            reads: ['审批等待耗时', '模型与工具耗时', '终端帧率'],
            writes: ['脱敏性能埋点'],
            codeSnippet: `// 默认关闭正文上报
// 分开统计：模型耗时 / 工具耗时 / 人工审批等待耗时`,
          },
        ],
        edges: [
          {
            id: 'e8-in-stream',
            d: 'M 176 71 L 190 71 Q 194 71 194 77 L 194 102 Q 194 108 200 108 L 202 108',
            tone: 'warn',
            dashed: true,
          },
          {
            id: 'e8-in-1',
            d: 'M 176 171 L 190 171 Q 194 171 194 165 L 194 138 Q 194 132 200 132 L 202 132',
            tone: 'ok',
          },
          {
            id: 'e8-1-2',
            d: 'M 480 102 L 496 102 Q 502 102 502 96 L 502 83 Q 502 77 508 77 L 516 77',
            tone: 'brand',
          },
          {
            id: 'e8-1-3',
            d: 'M 480 138 L 496 138 Q 502 138 502 144 L 502 165 Q 502 171 508 171 L 516 171',
            tone: 'ok',
          },
          { id: 'e8-2-jsonl', d: 'M 802 77 L 838 77', tone: 'muted', dashed: true },
          { id: 'e8-3-done', d: 'M 802 171 L 838 171', tone: 'ok' },
        ],
        defaultStepId: 's8-1',
      },
    },

    /* ----------------------------------------------------------------------
       NODE 09: JSONL Persistence & Crash Recovery
       ---------------------------------------------------------------------- */
    {
      id: 'cc-n09',
      order: '09',
      moduleScope: 'src/utils/sessionStorage.ts',
      title: '会话持久化与崩溃重启恢复',
      symbol: 'JSONL 日志 · 按 parentUuid 回溯',
      brief: '只读取完整写入的行 · 沿 parentUuid 还原对话链 · 遇到压缩边界停止回溯',
      sourceRef: 'src/utils/sessionStorage.ts:133-162, 1063 · QueryEngine.ts:408',
      kind: 'recovery',
      x: 250,
      y: 794,
      w: 620,
      h: 56,
      overview:
        '进程意外崩溃或被强杀后，通过 --resume 重启会话时不依赖内存，而是从本地 JSONL 日志末尾沿 parentUuid 往前还原有效历史：过滤临时进度行，遇到压缩边界就停止，再由入口补处理遗留权限。',
      subflow: {
        viewBoxHeight: 300,
        portals: [
          {
            id: 'p-9-in',
            direction: 'in',
            label: '← 本地 .jsonl 日志文件',
            sublabel: '由步骤 01 / 08 持续写入',
            targetNodeId: 'cc-n08',
            tone: 'muted',
            x: 14,
            y: 94,
            w: 162,
            h: 54,
          },
          {
            id: 'p-9-out',
            direction: 'out',
            label: '恢复完成 → 01 入口',
            sublabel: '等待用户继续提问',
            targetNodeId: 'cc-n01',
            tone: 'brand',
            x: 842,
            y: 94,
            w: 182,
            h: 54,
          },
        ],
        steps: [
          {
            id: 's9-1',
            seq: '9.1',
            title: '读取完整的 JSONL 记录',
            symbol: 'loadTranscriptFile()',
            sourceRef: 'src/utils/sessionStorage.ts:133-155',
            kind: 'step',
            x: 206,
            y: 88,
            w: 182,
            h: 66,
            why:
              '进程意外断电或被强杀时，日志文件末尾经常会留下一行写了一半、格式损坏的 JSON，而且文件里还混着只给前端看的进度条记录（progress）。如果不加过滤直接加载，重启就会直接解析报错或把脏数据喂给模型。',
            detail:
              '重启恢复时只读取硬盘上完整落盘、能合法解析的 JSONL 行，不凭空编造未跑完工具的结果，同时自动过滤掉不属于对话历史的进度条与队列操作行。',
            reads: ['本地项目目录 .jsonl 文件'],
            writes: ['UUID → 日志条目索引表'],
            codeSnippet: `// 只有参与 parentUuid 链的持久化消息会进入恢复结果
// progress 与损坏残行在加载阶段自动过滤`,
          },
          {
            id: 's9-2',
            seq: '9.2',
            title: '按 parentUuid 回溯历史',
            symbol: '从最新记录逐条还原上下文',
            sourceRef: 'src/utils/sessionStorage.ts:150-162',
            kind: 'step',
            x: 412,
            y: 88,
            w: 186,
            h: 66,
            why:
              '同一份会话日志里可能包含用户回退重试产生的多条分支历史。如果简单按文件从头读到尾，会把已经放弃的废分支也混进上下文，让模型彻底混乱。',
            detail:
              '从最新一条有效记录出发，顺着每条记录里的 parentUuid 指针逐跳往前找父节点，再反转为时间正序，从而精准还原当前这条有效对话链。',
            reads: ['entry.parentUuid'],
            writes: ['按时间正序还原的消息列表'],
            codeSnippet: `// 反向回溯：cur = entryByUuid.get(cur.parentUuid)
// 直到遇到 parentUuid === null 为止`,
          },
          {
            id: 's9-3',
            seq: '9.3',
            title: '遇到压缩边界停止回溯',
            symbol: '停在摘要边界，旧原文仍在日志中',
            sourceRef: 'src/utils/sessionStorage.ts:1063',
            kind: 'guard',
            tone: 'brand',
            x: 622,
            y: 88,
            w: 186,
            h: 66,
            why:
              '如果一次长会话以前做过全量压缩，旧的几十万字原文依然保留在 JSONL 文件里供查阅。重启恢复时如果一路回溯到文件开头，就会把早已压缩掉的几十万字重新塞回上下文，一启动就爆窗口。',
            detail:
              '全量压缩写入 compact_boundary 时故意把 parentUuid 设为 null，让重启回溯正好停在摘要边界；同时把原来的父节点存在 logicalParentUuid 字段里，既保证恢复后的上下文精简，又保留完整的全链路追溯能力。',
            reads: ['subtype === "compact_boundary"', 'logicalParentUuid'],
            writes: ['恢复后的 mutableMessages', 'orphanedPermission'],
            codeSnippet: `{
  type: 'system',
  subtype: 'compact_boundary',
  parentUuid: null,             // 重启恢复在这里停止
  logicalParentUuid: parentUuid // 保留逻辑上的父子追溯链
}`,
          },
        ],
        edges: [
          { id: 'e9-in-1', d: 'M 176 121 L 202 121', tone: 'muted', dashed: true },
          { id: 'e9-1-2', d: 'M 388 121 L 408 121', tone: 'brand' },
          { id: 'e9-2-3', d: 'M 598 121 L 618 121', tone: 'brand' },
          { id: 'e9-3-out', d: 'M 808 121 L 838 121', tone: 'brand' },
        ],
        defaultStepId: 's9-3',
      },
    },
  ],

  /* ========================================================================
     OPTIONAL TRACE HIGHLIGHT PRESETS (Default OFF = All Fixed Branches Clear)
     ======================================================================== */
  traces: [
    {
      id: 'tool-turn',
      label: '工具多轮调用主线',
      tone: 'accent',
      description:
        '高亮有工具调用时的核心闭环：压缩历史 → 流式调用并提前执行只读工具 → 校验与权限检查 → 沙箱执行 → 汇总结果并进入下一轮。',
      nodeIds: ['cc-n01', 'cc-n02', 'cc-n03', 'cc-n04', 'cc-n05', 'cc-n06'],
      diamondIds: ['d-should-query', 'd-needs-followup'],
      terminalIds: [],
      edgeIds: [
        'e-n01-d1',
        'e-d1-n02',
        'e-n02-n03',
        'e-n03-stream-tools',
        'e-n03-d2',
        'e-d2-n04',
        'e-n04-n05',
        'e-n05-n06',
        'e-n06-loop',
      ],
    },
    {
      id: 'self-heal',
      label: '过载切模型 / 自动恢复重试',
      tone: 'warn',
      description:
        '高亮自动恢复路径：连续 3 次 529 切换备用模型重发，以及无工具分支触发 413 压缩、64K 升级/续写或 Stop Hook 打回后回到步骤 02 继续执行。',
      nodeIds: ['cc-n02', 'cc-n03', 'cc-n07'],
      diamondIds: ['d-needs-followup'],
      terminalIds: ['t-no-tool-err'],
      edgeIds: ['e-n02-n03', 'e-n03-fallback', 'e-n03-d2', 'e-d2-n07', 'e-n07-continue', 'e-n07-err'],
    },
    {
      id: 'complete-exit',
      label: '无工具正常结束与保存',
      tone: 'ok',
      description:
        '高亮模型不再调用工具后的结束路径：通过 6 项结束前检查 → 返回 completed → 费用上限检查与保存本地 JSONL 日志。',
      nodeIds: ['cc-n02', 'cc-n03', 'cc-n07', 'cc-n08', 'cc-n09'],
      diamondIds: ['d-needs-followup'],
      terminalIds: [],
      edgeIds: ['e-n02-n03', 'e-n03-d2', 'e-d2-n07', 'e-n07-n08', 'e-n08-n09'],
    },
    {
      id: 'crash-resume',
      label: '崩溃重启与历史恢复',
      tone: 'danger',
      description:
        '高亮日志持久化与恢复路径：保存本地 JSONL → 重启时从 09 沿 parentUuid 还原（遇压缩边界停止）→ 回到 01 补处理遗留权限。',
      nodeIds: ['cc-n09', 'cc-n01'],
      diamondIds: ['d-should-query'],
      terminalIds: [],
      edgeIds: ['e-n08-n09', 'e-n09-n01', 'e-n01-d1'],
    },
  ],
};
