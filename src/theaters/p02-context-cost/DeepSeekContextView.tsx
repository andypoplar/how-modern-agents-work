import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DeepSeekContextSvg } from './DeepSeekContextSvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface StageKeyPoint {
  heading: string;
  body: string;
}

interface ContextStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: StageKeyPoint[];
  codeSnippet: string;
}

const STAGES: ContextStage[] = [
  {
    id: 'system-prefix',
    order: 1,
    label: '01 · System Prompt 前缀锁',
    title: 'Node 0 系统提示词锁死不动，中途插件变更以末尾增量系统消息追加',
    file: 'packages/core/system-prompt/src/admission.ts:87-194 · index.ts:488-827 · packages/context/',
    summary:
      '插件生态允许会话中途加载技能或卸载插件，若直接改写开头的系统提示词会瞬间打碎整条 KV Cache；core/system-prompt 与 packages/context/ 通过“首轮锁死 + 末尾原生 system 补丁 + 持久上下文分离 + 压缩时折叠”协同保住缓存。',
    keyPoints: [
      {
        heading: 'append 与 rebuild 双模式准入',
        body: 'assembleSystemAdmission() 将当前装配出的段落与 Session 投影出的已提交状态（SectionAdmissions）逐项比对：正常对话期仅产出 kind: "append" 增量 system/message 写到历史末尾，绝不回改 Node 0；只有当会话重置或 /compact 标记 state.needsRebuild 时，才调用 rebuildSystemPrompt() 折叠所有活跃段并清掉历史补丁与 retired 声明。',
      },
      {
        heading: '尾部补丁 4 重生效保障与协议降级',
        body: '为确保第 10 轮末尾补丁稳定覆盖顶部的 Node 0，官方设计了 4 重保障：① 依赖长上下文 U 型注意力的近因效应；② 刻意使用原生 role: "system" 指令层级（不伪装为 user 角色）；③ 附带显式 replacement / retirement 声明写清废止与替代关系；④ 按模型协议自动适配——支持历史中途系统消息的协议标 systemPromptUpdate: "in-history" 留尾保缓存，只认顶部单一 system 字段的协议由适配器序列化时自动转换或合并回顶部，宁可牺牲部分缓存也确保指令 100% 生效。',
      },
      {
        heading: '动态环境隔离与独立 packages/context/ 持久上下文组',
        body: '工作目录 cwd、时间等易变信息强制走 ctx.systemPrompt.context()，明确禁止在系统提示词模板中插值 {{cwd}}。非工具类的模型可见上下文则独立为 packages/context/ 插件组：默认挂载 agent-instructions 加载 AGENTS.md / CLAUDE.md 并在文件编辑后自动刷新，按需启用 time-context、file-reference（@file）、session-reference 与 tmux-context，全部以持久 user 消息写入 Session Log（可回放、可压缩），不污染顶部系统前缀。',
      },
    ],
    codeSnippet:
      'assembleSystemAdmission(committed, sections) // 运行期: kind="append" 尾部补丁 | 压缩后: kind="rebuild" 折叠重建',
  },
  {
    id: 'timeout-policy',
    order: 2,
    label: '02 · 超时策略 timeout-policy',
    title: '挂在 tools/execute 上执行协作式超时，阻止长挂工具拖垮轮次',
    file: 'packages/guard/timeout-policy/src/index.ts:25-76',
    summary:
      '作为独立 Cordis 插件挂载在工具执行链上，在单次工具卡死拖垮整轮会话之前及时止损，并将超时转化为模型可理解的结构化错误信号。',
    keyPoints: [
      {
        heading: '显式 opt-in 协作式截止',
        body: '仅对在工具定义里显式声明了 timeoutMs 的工具生效，未声明的工具直接 next() 放行。通过 using d = deadline(exec.signal, timeoutMs, TOOL_TIMEOUT) 派生带作用域的协作式 AbortSignal，退出作用域自动清理定时器，绝不强行 Promise.race 遗留失控后台任务。',
      },
      {
        heading: '结构化 TOOL_TIMEOUT 反馈',
        body: '工具因信号中止退出后，插件校验 timeoutOf(d.signal, TOOL_TIMEOUT) 确认是本策略触发的到期，随后返回 isError: true 且 error.code = "TOOL_TIMEOUT" 的模型可见结果，让模型明确知道超时阈值并改换更窄的命令或参数。',
      },
    ],
    codeSnippet:
      'using d = deadline(exec.signal, timeoutMs, TOOL_TIMEOUT) // 到期返回 { isError: true, error: { code: "TOOL_TIMEOUT" } }',
  },
  {
    id: 'spill-policy',
    order: 3,
    label: '03 · 入库前落盘 spill-policy',
    title: '超预算输出在入库前先落盘，扣净提示开销后二分保留头 50% + 尾 50%',
    file: 'packages/spill/spill-policy/src/index.ts:49-157 · retention.ts:27-104',
    summary:
      '挂载在 tools/post-execute 链前端（prepend: true）的入口防线：在超长工具输出写进 Session Log 之前就完成落盘和截断，既防单条输出撑爆窗口，又对既有 KV Cache 零损伤。',
    keyPoints: [
      {
        heading: '先扣提示语预算，再二分留头尾 50%',
        body: '用 estimateContent 叠加模型图片定价器（imageRequestPricing）计算整条结果是否超过 maxInlineTokens。超限时先将全文写入 spillStore 磁盘文件，再从预算中扣除省略符（[...]）和最坏情况 footer 提示本身占用的 Token，剩余额度由 retainContent() / fitText() 二分查找精确切出头 50% 与尾 50%（自动避开 UTF-16 代理对，防止截断多字节字符）。',
      },
      {
        heading: '多模态回查与 read / PTC 路径豁免',
        body: '结果中若含图片，落盘文本会在对应位置写入可读附件路径与分辨率，提示模型按需调用 read_image 查看；纯文本超长输出则引导模型用 read(offset, limit) 或 grep 按需回查。read 工具本身直接豁免防递归溢写；PTC 沙箱调用保留完整原始 value，仅对写入日志的展示副本走 tools/ptc-dispatch-log 独立落盘。',
      },
      {
        heading: '故障安全降级不丢数据',
        body: '若运行环境未挂载 spillStore 或当前模型缺少图片 Token 计算器，插件捕获异常记录 warn 日志并原样保留内联内容，绝不因落盘失败导致已成功执行的工具结果丢失。',
      },
    ],
    codeSnippet:
      'ctx.on("tools/post-execute", ..., { prepend: true }) // 扣除 notice 开销 → retainContent(head 50% + tail 50%)',
  },
  {
    id: 'repeat-guard',
    order: 4,
    label: '04 · 重复调用提醒 repeat-tool-reminder',
    title: '按深度排序参数匹配连续 3/5/8 次重复调用，注入两档软纠偏提醒',
    file: 'packages/guard/repeat-tool-reminder/src/index.ts:35-65, 104-245',
    summary:
      '挂在 tools/post-execute 上的防死循环保护插件：只观察与补充提示，从不拦截或改写工具结果，阻止模型在无效重复调用上持续空耗 Token 预算。',
    keyPoints: [
      {
        heading: '深度键排序规范化匹配（连拒绝调用也计入）',
        body: '通过 sortJsonValue() 对参数 JSON 递归按键排序再序列化生成 chain key，即便两次调用 JSON 字段顺序不同也能精准判重。仅追踪模型直接发起的调用（忽略嵌套子调用）；由于权限拒绝也会流经 post-execute，反复撞墙重试被拒工具同样会被立刻捕获。',
      },
      {
        heading: '两档渐进软提醒（默认 3 / 5 / 8 次）',
        body: '达到首档阈值（第 3 次）时通过 additionalContexts 注入温和通用提示（GENTLE_REMINDER）；达到第 5、8 次时升级为具名工具、连续次数与参数预览（截断至 argumentsPreviewChars = 500 字符防止大参数本身撑爆上下文）的详细提醒（detailedReminder），并标明 source.kind = "repeat-tool-reminder" 防冒充用户输入。',
      },
      {
        heading: '用户插话重置与两类豁免策略',
        body: '在 agent/pre-step 监测到新用户消息时自动清空计数链；restartCountAfter（如 wait_agent、job_output、ask_user_question）在成功执行后重置计数但失败照算；exclude（如 todo_write、team_task_update、update_goal）对链条完全透明，既不计数也不重置，防止穿插进度更新掩盖真实的死循环。',
      },
    ],
    codeSnippet:
      'thresholds: [3, 5, 8] // 3: GENTLE_REMINDER | 5,8: detailedReminder(preview 500 chars) → additionalContexts',
  },
  {
    id: 'pressure-gate',
    order: 5,
    label: '05 · 水位压力门控',
    title: '双上限公式主动监测步进压力，同时接管模型切换与超窗错误重试',
    file: 'packages/llm/token-meter/src/index.ts · packages/compaction/compaction-basic/src/config.ts · index.ts:191-285',
    summary:
      'compaction-basic 依托统一的回放感知计量服务 ctx.tokenMeter，并通过 agent/pre-step 与 agent/request-error 两个 Waterfall 中间件，把常规水位减压、跨模型切窗保护与事后超窗自愈收口到统一压力门控中。',
    keyPoints: [
      {
        heading: '回放感知统一计量（ctx.tokenMeter）与双上限公式',
        body: 'ctx.tokenMeter.measure(session, requestHeader?) 通过回放持久会话日志投影统一计算 totalTokens、surfaceTokens 与逐节点 nodes[].tokens（零模型调用、确定性，供压缩、占用 UI 与遥测共用；叠加图片定价，且仅在请求 envelope 完全一致 headerEquals 时复用服务端 usage）。主动压力线为 floor(min(W × 0.8, W - O - 65,536))，兼顾 80% 比例上限与输出 O + 65,536 Token 缓冲。',
      },
      {
        heading: '模型热切换前置压窗（保队列输入）',
        body: '在 agent/pre-step 检测到模型路由变化（switchedHeader）时，趁当前步尚未写入 step/start、队列输入仍可回退之前，强制以 requireBelowThreshold = true 跑压窗；若新模型窗口装不下且压缩失败，抛出 MODEL_SWITCH_COMPACTION_FAILED 并保留原模型路由，绝不丢弃用户指令。',
      },
      {
        heading: '超窗错误自愈与 replaceGeneration 进度校验',
        body: '在 agent/request-error 拦截 CONTEXT_WINDOW_EXCEEDED 后记录压缩前的 surface.replaceGeneration 并按 maxOverflowRetries 限次重试：即便第二阶段摘要报错，只要第一阶段零费用裁剪已经推进了 replaceGeneration，仍视为有效减压进展并返回 { kind: "retry" }；一旦收到正常 assistant/message 或退回 idle 即清零重试计数。',
      },
    ],
    codeSnippet:
      'thresholdTokens = Math.floor(Math.min(W * 0.8, W - O - 65_536)) // 超窗校验: surface.replaceGeneration > prevGen',
  },
  {
    id: 'tool-pruner',
    order: 6,
    label: '06 · 工具结果裁剪 tool-result-pruner',
    title: '零模型费先行减压：按 Unicode 码点将 >8,192 的旧结果剪为 4,096 + 1,024',
    file: 'packages/compaction/compaction-tool-result-pruner/src/config.ts:10-13 · index.ts:68-183',
    summary:
      '当水位触发门控或发生 CONTEXT_WINDOW_EXCEEDED 时，在动用大模型生成摘要前先由本插件做一轮确定性本地裁剪；若裁剪后重算水位已跌回阈值以下，直接省掉摘要模型调用。',
    keyPoints: [
      {
        heading: '按 Unicode 码点留头留尾（保留富媒体块）',
        body: '遍历当前稳定快照 session.surface.nodes 中的 tool/result，按 Array.from(text) Unicode 码点数（非 UTF-16 单元，杜绝切碎代理对）计量：超过 thresholdChars = 8,192 码点即剪裁为 headChars = 4,096 头部 + PRUNE_MARKER + tailChars = 1,024 尾部，非文本内容块按原顺序完整保留。',
      },
      {
        heading: '影子计价协议、不可变替换与恢复策略区别',
        body: '每替换一条旧结果前，先同步紧邻追加一条 compaction/prune 影子计价事件记录 shadowedTokenCount（便于纯投影消费者精确扣除释放量），再追加携带 surfaceOp: { op: "replace", startSeq: seq, endSeq: seq } 与 sourceEventSeqs: [seq] 的冻结新 tool/result；裁剪后重算若跌回压力线以下即免调摘要模型。与 spill-policy 另存临时文件供路径回查不同，pruner 不另写新文件——若相隔多轮仍需原文，直接让模型重调 read / grep 读取磁盘最新内容即可。',
      },
    ],
    codeSnippet:
      'DEFAULTS = { thresholdChars: 8192, headChars: 4096, tailChars: 1024 } // compaction/prune + Surface replace(seq, seq)',
  },
  {
    id: 'image-offload',
    order: 7,
    label: '07 · 图片卸载 compaction-image-offload',
    title: '专项拦截 IMAGE_OFFLOAD_REQUIRED，按时间卸载最老图片且不扣重试预算',
    file: 'packages/compaction/compaction-image-offload/src/index.ts:14-41',
    summary:
      '多模态对话中遇到图片数量或视觉 Token 超限时，由独立插件在 agent/request-error 链上精准处理，避免把珍贵的纯文本推理历史误压缩掉。',
    keyPoints: [
      {
        heading: '精准匹配多模态错误码',
        body: '仅当 failure.code === IMAGE_OFFLOAD_REQUIRED_CODE 且服务端返回了明确的 offloadImages 卸载数量提示时才接管处理，其余错误直接 next() 交给后续错误处理中间件。',
      },
      {
        heading: '替换为路径占位、零预算重试与缓存边界',
        body: '向 Session Log 追加一条 image/offload 决策事件，按时间顺序将最老的 K 张输入图片替换为带附件 ID 与只读路径的占位文本（底层日志仍保留原记录，模型需要时可调用 read_image 回查），随即返回 { kind: "retry" } 立即重试且不消耗常规重试配额；该次重试的 KV Cache 止于第一张被替换图片之前，之后恢复复用。',
      },
    ],
    codeSnippet:
      'if (failure.code !== IMAGE_OFFLOAD_REQUIRED_CODE) return next(); // append("image/offload") → 零预算重试',
  },
  {
    id: 'compaction-basic',
    order: 8,
    label: '08 · 前缀缓存复用摘要 compaction-basic',
    title: '原样回放前缀复用热 KV Cache，配持久锁、配对校验与旧大模型代写',
    file: 'packages/compaction/compaction-basic/src/region.ts:118-245 · summarizer.ts:30-198 · answered-route.ts',
    summary:
      '零费用裁剪仍无法解除水位压力时由本引擎生成检查点摘要；核心工程亮点在于让“摘要请求本身”也命中热 KV Cache，并以事务化持久锁与跨模型路由彻底消除并发与切窗死锁。',
    keyPoints: [
      {
        heading: '护住第 0 条系统头 + 留最近 16% 原文且不劈开工具对',
        body: 'selectCompactableRange() 永远跳过 Node 0 系统提示词；再从对话最末尾往前倒推，把最新约 (窗口 W − 输出预留 O) × 16% 的消息一字不改保留原文（超窗应急时传 retainTokens = 0 放开压缩区），防止刚压完就失忆；若算出的切口正好落在某次 tool_call 与对应 tool/result 之间，toolPairingBalancedBefore/After 会将切口往回退，确保整组工具调用完整成对不触发 API 400。',
      },
      {
        heading: '原样回放会话前缀，让摘要调用直接命中热 KV Cache',
        body: 'summarizeWithLlm() 刻意不构造独立摘要系统提示词，而是将原会话的 system、tools 与待压缩消息前缀一字不差地原样回放，仅在末尾追加一条带 COMPACTION_INSTRUCTION 的 user 消息——因此只有末尾指令是新输入，整段历史直接命中热 KV Cache；输出以 <compacted-summary> 包裹并拒收图片块，连续多次压缩时要求合并保留既有摘要中的有效事实。',
      },
      {
        heading: '事务持久锁 + 稳定性双检 + 旧模型代写（compactionAnsweredRoute）',
        body: '发起摘要前先同步写入 compaction/start 持久锁（进程崩溃后由 session/end-seed 自动失效防永久死锁）；摘要返回后先执行 assertStable 确认并发期间视图未漂移，再提交 Surface replace 并写入 compaction/end。摘要路由默认读取 compactionAnsweredRoute 投影（上一次成功应答的模型），实现从 1M 大模型切到 64K 小模型时先由旧大模型代写摘要。',
      },
    ],
    codeSnippet:
      'summarizeWithLlm([...replayedPrefix, COMPACTION_INSTRUCTION]) // compaction/start → Surface replace → compaction/end',
  },
  {
    id: 'surface-spine',
    order: 9,
    label: '09 · Session Log & Surface',
    title: '不可变 Append-only 日志与表层序号投影：跨插件协同的唯一数据契约',
    file: 'packages/core/session-store/src/surface.ts · packages/core/session/src/surface.ts',
    summary:
      '与集中式主循环传局部变量不同，DeepSeek 分布在不同生命周期的 5 道防线全部依托右侧的不可变 Session Log 与 Surface 实现零耦合协同与无损历史保留。',
    keyPoints: [
      {
        heading: '旧行永不改写，所有压缩只追加 Surface replace',
        body: '底层 .jsonl.zstd 严格 Append-only；无论是系统提示词尾部补丁、tool-result-pruner 单条裁剪、image/offload 图片卸载还是 compaction-basic 区间摘要，都只往日志末尾追加新事件并附带 surfaceOp: { op: "replace", startSeq, endSeq } 改写轻量序号数组 surface.nodes。',
      },
      {
        heading: '一源双视图：模型省 Token、前端留完整原文',
        body: '每次发请求前由 session.deriveMessages() 按当前 surface.nodes 派生压缩后的消息列表并增量冻结；前端 UI 与审计检索则按追加流读取原始事件，压缩前的完整日志与工具输出一字不丢。',
      },
      {
        heading: '跨插件状态同步契约',
        body: '单调递增的 surface.replaceGeneration 用于验证前序裁剪是否已产生有效减压进展；compaction/start 与 compaction/end 构成跨进程持久锁；compactionAnsweredRoute 与 systemSections 投影则为摘要路由与系统提示词折叠提供确定性数据依据。',
      },
    ],
    codeSnippet:
      'session.append(eventType, payload, { surfaceOp: { op: "replace", startSeq, endSeq } }) // replaceGeneration++',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: 'Cordis 5 道生命周期插件防线 + 不可变 Session Log / Surface',
  summary:
    'DeepSeek Harness 不在主循环里写死集中式压缩流水线，而是按请求装配、工具执行、入库前、事前步进与错误恢复等生命周期挂载 5 组独立 Cordis 插件，统一依托不可变 Session Log 与 Surface 协同控制窗口水位与 KV Cache 命中率。',
  pillars: [
    {
      index: '01',
      title: '入口止血与系统前缀锁死',
      detail:
        'Node 0 系统提示词一经写入即锁死，会话中途变更以末尾 system/message 补丁追加；超预算工具输出在 tools/post-execute 经 spill-policy 落盘并二分留头尾 50%，配合 timeout-policy 与 repeat-tool-reminder 在入库前就消除无效膨胀。',
    },
    {
      index: '02',
      title: '零模型费优先的梯度减压',
      detail:
        '触达水位门控 floor(min(W × 0.8, W - O - 65536)) 或 CONTEXT_WINDOW_EXCEEDED 时，优先运行零费用的 tool-result-pruner（>8,192 码点剪为 4,096 + 1,024）与多模态 image-offload，只有在水位仍不达标时才进入大模型摘要。',
    },
    {
      index: '03',
      title: '热缓存回放摘要与跨模型代写',
      detail:
        'compaction-basic 原样回放会话前缀（system + tools + history）并在末尾追加摘要指令，让摘要请求本身直接命中热 KV Cache；同时写入 compaction/start 持久锁、校验工具配对，并借助 compactionAnsweredRoute 支持切小模型时由旧大模型代写。',
    },
  ],
  sourceFiles: [
    'packages/core/system-prompt/src/admission.ts',
    'packages/spill/spill-policy/src/index.ts',
    'packages/compaction/compaction-tool-result-pruner/src/index.ts',
    'packages/compaction/compaction-basic/src/summarizer.ts',
    'packages/guard/repeat-tool-reminder/src/index.ts',
  ],
};

export function DeepSeekContextView() {
  const [playStep, setPlayStep] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const selectedStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;

  const isVisible = useCallback(
    (order: number) => (playStep === null ? true : playStep >= order),
    [playStep],
  );

  const isCurrent = useCallback(
    (order: number, id: string) => {
      if (selectedId !== null) return selectedId === id;
      if (playStep !== null) return playStep === order;
      return false;
    },
    [selectedId, playStep],
  );

  useEffect(() => {
    if (!isPlaying) return;
    if (playStep !== null && playStep >= STAGES.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setPlayStep((prev) => {
        const next = prev === null ? 1 : Math.min(prev + 1, STAGES.length);
        const stage = STAGES.find((s) => s.order === next);
        if (stage) setSelectedId(stage.id);
        return next;
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playStep]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (playStep === null || playStep >= STAGES.length) {
      setPlayStep(1);
      setSelectedId(STAGES[0].id);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPlayStep(null);
    setSelectedId(null);
  };

  const handleSelectNode = (_order: number, id: string) => {
    setIsPlaying(false);
    setSelectedId(id);
  };

  const handleStepNav = (delta: -1 | 1) => {
    setIsPlaying(false);
    const currentOrder = selectedStage ? selectedStage.order : delta > 0 ? 0 : STAGES.length + 1;
    const nextOrder = Math.max(1, Math.min(STAGES.length, currentOrder + delta));
    const target = STAGES.find((s) => s.order === nextOrder);
    if (target) {
      setSelectedId(target.id);
      if (playStep !== null && playStep < nextOrder) {
        setPlayStep(nextOrder);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-6 lg:h-[720px] lg:grid-cols-12">
        {/* LEFT: Top-to-Bottom Architecture Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
          {/* Header Row */}
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-brand-deepseek-soft)',
                  color: 'var(--color-brand-deepseek)',
                }}
              >
                DeepSeek Harness
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {playStep === null ? '完整架构' : `播放 ${playStep} / ${STAGES.length}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: isPlaying
                    ? 'var(--color-brand-deepseek-soft)'
                    : 'var(--color-brand-deepseek)',
                  color: isPlaying ? 'var(--color-brand-deepseek)' : '#FFFFFF',
                }}
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? '暂停' : '播放'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="恢复初始状态"
                aria-label="恢复初始状态"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <DeepSeekContextSvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="日志追加 / Surface"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        {/* RIGHT: Architecture Overview OR Selected Node Details */}
        <div className="flex min-w-0 flex-col p-6 lg:col-span-5 lg:h-full lg:min-h-0">
          {selectedStage ? (
            <motion.div
              key={selectedStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3.5 overflow-y-auto pb-1 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--color-brand-deepseek-soft)',
                      color: 'var(--color-brand-deepseek)',
                    }}
                  >
                    {selectedStage.label}
                  </span>
                </div>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={selectedStage.title} />
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={selectedStage.summary} />
                  </p>
                </div>

                <div className="space-y-2">
                  <div
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    关键机制
                  </div>
                  <ul className="space-y-2">
                    {selectedStage.keyPoints.map((pt, i) => (
                      <li
                        key={i}
                        className="rounded-xl px-3.5 py-3 text-[12.5px] leading-relaxed"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          <span
                            className="font-mono-num text-[11px] font-bold"
                            style={{ color: 'var(--color-brand-deepseek)' }}
                          >
                            0{i + 1}
                          </span>
                          <span>
                            <GlossaryText text={pt.heading} />
                          </span>
                        </div>
                        <p
                          className="mt-1.5 text-[12.5px] leading-relaxed"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={pt.body} />
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span
                      className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      核心源码
                    </span>
                    <span
                      className="font-mono-num min-w-0 break-all text-[11px]"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {selectedStage.file}
                    </span>
                  </div>
                  <pre
                    className="font-mono-num max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <code>{selectedStage.codeSnippet}</code>
                  </pre>
                </div>
              </div>

              {/* Footer Stepper */}
              <div className="mt-4 flex shrink-0 items-center justify-between pt-3">
                <div className="flex items-center gap-1.5">
                  {STAGES.map((s) => {
                    const active = s.id === selectedStage.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectNode(s.order, s.id)}
                        title={s.label}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: active ? '20px' : '6px',
                          backgroundColor: active
                            ? 'var(--color-brand-deepseek)'
                            : 'var(--color-bg-subtle)',
                        }}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={selectedStage.order <= 1}
                    onClick={() => handleStepNav(-1)}
                    aria-label="上一步"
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
                    disabled={selectedStage.order >= STAGES.length}
                    onClick={() => handleStepNav(1)}
                    aria-label="下一步"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
                <span
                  className="font-mono-num inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
                  }}
                >
                  架构总览
                </span>

                <div>
                  <h3
                    className="text-lg font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <GlossaryText text={ARCHITECTURE_OVERVIEW.headline} />
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={ARCHITECTURE_OVERVIEW.summary} />
                  </p>
                </div>

                <div className="space-y-2">
                  {ARCHITECTURE_OVERVIEW.pillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="rounded-xl px-3.5 py-2.5"
                      style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono-num text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-deepseek)' }}
                        >
                          {pillar.index}
                        </span>
                        <span
                          className="text-[13px] font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <GlossaryText text={pillar.title} />
                        </span>
                      </div>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pillar.detail} />
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <div
                    className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    核心源码入口
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ARCHITECTURE_OVERVIEW.sourceFiles.map((file) => (
                      <span
                        key={file}
                        className="font-mono-num rounded-md px-2 py-0.5 text-[11px]"
                        style={{
                          backgroundColor: 'var(--color-bg-subtle)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex shrink-0 items-center justify-between pt-4">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意节点查看源码细节
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectNode(1, STAGES[0].id)}
                  className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>从第 1 步开始</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
