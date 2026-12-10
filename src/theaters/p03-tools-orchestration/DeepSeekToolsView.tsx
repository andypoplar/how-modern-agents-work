import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DeepSeekToolsSvg } from './DeepSeekToolsSvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface StageKeyPoint {
  heading: string;
  body: string;
}

interface ToolStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: StageKeyPoint[];
  codeSnippet: string;
}

const STAGES: ToolStage[] = [
  {
    id: 'registry-step',
    order: 1,
    label: '01 · 注册裁剪与 ToolStep 快照',
    title: '统一注册后按 Agent 精细裁剪，每步拍快照锁住对象引用防热更新错配',
    file: 'packages/core/tools/src/index.ts:72, 273-296 · agent-tools.ts:16 · step.ts:15-47',
    summary:
      '支持多 Agent 与插件热插拔的系统里，工具表绝不能只是一个全局 Map。DeepSeek Harness 用作用域裁剪、动态开关和单步快照，把可见性与一致性管得严丝合缝。',
    keyPoints: [
      {
        heading: 'restrict 只收不放，guidance 随工具同生共死',
        body: '每个工具注册时可附带自己的使用说明 guidance，一旦该工具对某个 Agent 被禁用，对应说明也会自动从系统提示词里消失。对单个 Agent 调用 restrict({ allow / deny }) 时，多层规则取交集、权限只会越收越紧，且撤销滤网即刻恢复原样；禁止对全局调用 restrict，allow 拼错名当场报错。',
      },
      {
        heading: '动态开关 + ToolStep 引用快照防中途替换',
        body: '与实时状态绑定的工具（如进入计划模式才出现的退出工具）走 AgentToolRegistry，可只给单个 Agent 亮灯或灭灯。每次发起模型请求前，ToolStep.capture() 会把本步可见工具的对象引用锁进快照；执行时用 === 严格比对，若思考期间某工具被热替换或卸载，直接安全返回 UNKNOWN_TOOL，绝不让旧参数打到新逻辑上。',
      },
    ],
    codeSnippet:
      'ToolStep.capture(ctx.tools, agent) // 执行校验: this.entries.get(def.name) === def',
  },
  {
    id: 'dual-root',
    order: 2,
    label: '02 · 双根注册表 Native ↔ PTC',
    title: '换一个根注册表插件，工具代码一行不改即可从原生调用切到代码编排',
    file: 'packages/core/tools/src/index.ts:435 · packages/core/tool-registry-ptc/src/index.ts',
    summary:
      '工具插件只管往 ctx.tools 注册自身能力，不用关心“模型怎么调我”；真正决定暴露给模型什么形态的，是底层插着的根注册表（Root Registry）。',
    keyPoints: [
      {
        heading: 'Native 模式 vs PTC 模式一键切换',
        body: '插上 Native 根注册表，总台有 30 个工具，模型就看到 30 个标准 Function Calling 定义；通过 ctx.tools.setRoot() 换成 PTC 根注册表后，模型工具栏瞬间只剩唯一入口 run_code，那 30 个工具自动转成沙箱里的 TypeScript SDK 函数（如 tools.read、tools.mcp__*）供代码调用。',
      },
      {
        heading: '防模型串台，支持局部混用',
        body: '在 PTC 模式下，如果模型按旧习惯直接发原生 tool_call: read(...)，会在进入审批前直接报 UNKNOWN_TOOL 并提醒改走 run_code。如果只想让少数特定工具支持程序编排、其余照旧直调，也可以单独挂载具名 PtcToolRegistry 实例。',
      },
    ],
    codeSnippet:
      'ctx.tools.setRoot(nativeRegistry | ptcRegistry) // PTC 下模型仅见 run_code + 自动生成 TS SDK',
  },
  {
    id: 'batch-scheduler',
    order: 3,
    label: '03 · 批量调度：并发池与独占屏障',
    title: '未显式声明并发安全一律串行，滑动并发池遇写操作立屏障并严格保序提交',
    file: 'packages/core/tools/src/batch.ts:24, 139-280 · pipeline.ts:170-180',
    summary:
      '模型一轮经常同时发出多个工具调用。batch.ts 在保证吞吐的同时，死守状态一致与事件溯源顺序。',
    keyPoints: [
      {
        heading: '默认收紧（fail-closed）+ 上限 10 滑动并发池',
        body: '只有 isConcurrencySafe(args) 明确返回严格 true 的工具才算并发安全；未实现、返回其他值或判断抛错一律按独占处理。并发组使用上限 10 的滑动池，通过 Promise.race 谁先跑完立刻补进下一个，不用傻等整批最慢的任务。',
      },
      {
        heading: '独占屏障 + 按序提交 + 中途取消补配对',
        body: '一旦遇到写文件、改目录或 Bash 等独占调用，立刻立起独占屏障：必须等前面并发读取全部按模型原序提交完毕（先跑完的先在 slots 中排队等队头），再单独跑完写操作，才开启后面的新并发组。中途取消时，已启动的等它停稳，未启动的由 settlement.skip() 按序补写失败结果，守住工具配对底线。',
      },
    ],
    codeSnippet:
      'DEFAULT_MAX_PARALLEL_TOOL_CALLS = 10 // Promise.race 补位 · 独占立屏障 · commitReady 按原序落盘',
  },
  {
    id: 'stage-prepare',
    order: 4,
    label: '04 · 阶段一 prepare：审批与一票否决守卫',
    title: '参数先深度冻结禁止篡改，先过可商量的审批链，再过不可翻盘的硬守卫',
    file: 'packages/core/tools/src/index.ts:583-595 · pipeline.ts:26-57, 210-340',
    summary:
      '单次工具调用拆成 prepare → dispatch → complete 三段，前后两段严格保序、仅中间 dispatch 允许并发。prepare 阶段完成环境检查、冻结参数与两道性质迥异的门禁（未通过快照或未知工具的 final-result 直接短路结算，不触发任何钩子）。',
    keyPoints: [
      {
        heading: 'tools/pre-execute：审批可商量，但严禁偷改参数',
        body: '模型传进来的参数一进门就深拷贝并 deepFreeze 冻死。tools/pre-execute 瀑布链可以返回 allow、deny 或 ask（弹窗问用户），但刻意禁止暗中改写参数——避免日志和界面记着参数 A，底层实际却跑了 B，导致审计和回放割裂。',
      },
      {
        heading: 'ctx.tools.guard()：沿作用域继承的一票否决硬红线',
        body: '排在审批之后，按“全局守卫 → 沿 Agent 作用域链逐层继承”顺序校验。守卫函数只能返回 undefined（不反对）或拒绝理由字符串（直接拦死），没有任何“允许”选项。哪怕全自动免审模式把 pre-execute 全部放行，硬守卫依然一票否决（如子 Agent 交完 structured_output 后立刻封死后续排队的 bash）；多环境共存时也会校验环境归属，绝不静默退回本机。',
      },
    ],
    codeSnippet:
      'deepFreeze(args) → tools/pre-execute(allow/deny/ask) → ctx.tools.guard()(一票否决)',
  },
  {
    id: 'stage-dispatch',
    order: 5,
    label: '05 · 阶段二 dispatch：包装层与双通道输出',
    title: '用洋葱包装层挂载超时与重试，执行成功产出结构化数据与图文双通道',
    file: 'packages/core/tools/src/pipeline.ts:369-477, 671-700',
    summary:
      '只有这一阶段会在并发安全组里重叠运行。它既提供灵活的环绕包装能力，又把返回值拆成面向代码与面向模型的两条独立通道，并用协作式取消杜绝孤儿进程。',
    keyPoints: [
      {
        heading: 'tools/execute 包装层 + 双通道返回值',
        body: '超时策略（timeout-policy）、重试和耗时统计都以洋葱中间件形式挂在 tools/execute 上，工具本身只声明 timeoutMs 而不写死计时逻辑。工具跑完后产出两条结果：经过校验并冻结的原始 JSON value（给 PTC 代码直接读字段）以及渲染好的图文 content（给大模型看）。',
      },
      {
        heading: '协作式取消：等停稳，且分清“没跑过”还是“跑了一半”',
        body: '取消时绝不直接 Promise.race 扔下底层进程不管，而是融合用户取消和超时信号交给工具并等它收尾停稳。若还没进工具本体就被取消（如等审批时点停止），返回 ABORTED_BEFORE_DISPATCH 明确无副作用；一旦进了本体才被中断，即使临尾吐出结果也强制翻为 ABORTED，防止误当成功。',
      },
    ],
    codeSnippet:
      'tools/execute → tool.execute() → { value: 冻结 JSON, content: 渲染图文 } // 取消区分 ABORTED_BEFORE_DISPATCH',
  },
  {
    id: 'stage-complete',
    order: 6,
    label: '06 · 阶段三 complete：质检与只读广播',
    title: '按原始顺序做大输出落盘、阻断翻盘与软提醒，最终冻死广播给旁听插件',
    file: 'packages/core/tools/src/pipeline.ts:535-554, 612-659',
    summary:
      '执行结果汇聚回模型原始顺序后进入结算阶段，依次通过可干预的出厂质检和纯只读的观测广播。',
    keyPoints: [
      {
        heading: 'tools/post-execute：截断、翻盘与双通道保护约束',
        body: '第 2 章的 spill-policy（大输出入库前落盘留头尾 50%）和 repeat-tool-reminder（连续重复调用软提醒）都挂在这一关。中间件可返回 accept（可替换臃肿的 content）、block（一票翻盘把成功结果改报错）或附带 additionalContexts；且源码硬性规定 accept 不能同时替换 value 和 content、也不能替换失败结果的 value，守住双通道契约。',
      },
      {
        heading: 'tools/result：结果定型后的只读广播站',
        body: '最终结果冻结定型后广播给日志、监控与统计插件旁听；旁听方只读不可改，哪怕回调抛异常也只记一条告警日志，绝不影响主流程推进。',
      },
    ],
    codeSnippet:
      'tools/post-execute(accept / block / additionalContexts) → freeze → tools/result(只读广播)',
  },
  {
    id: 'ptc-sandbox',
    order: 7,
    label: '07 · PTC 沙箱执行器（run_code）',
    title: '让模型写代码一次编排几十次工具调用，独立进程隔离且跨轮次记住变量',
    file: 'packages/core/tool-registry-ptc/ · packages/ptc-runtime/ptc-runtime-node/',
    summary:
      '像“扫描 20 个文件统计 TODO 超过 5 个的文件”这类任务，原生调用要往返多轮且把几十万字源码灌进上下文；PTC 让模型 1 轮写出 TS 代码在沙箱里跑完，只把最终 3 行结果交回模型。',
    keyPoints: [
      {
        heading: '4 道安全与成本闸：绝不绕过宿主管控',
        body: '① 代码里每次 await tools.*() 都通过控制通道回传宿主，按 <parent>:ptc:<n> 完整走完 5 道关卡与并发屏障；② 按超时算硬总额度（默认 2 分钟上限 2,048 次调用），超限直接强杀进程不给 try/catch 吞错死循环的机会；③ 默认全静默（连 return 都丢弃），只有显式 inspect() 打印的精炼数据才进上下文，且直接传未改原结果会自动用原版格式渲染；④ 图片只传句柄，不 inspect(img) 就不烧多模态 Token，切工作区立刻刹车。',
      },
      {
        heading: '独立 Node 子进程 + 6 项物理资源上限 + Scoped REPL',
        body: '代码绝不在主进程 eval，而是跑在套了 OS 文件沙箱的独立 Node 子进程里，禁用 eval 与 WASM，并套 6 道硬上限：默认 2 分钟 / 最长 10 分钟超时、512 MiB V8 老生代堆、64 MiB 输出截断、128 MiB IPC 消息、128 在途调用与 3 秒停机宽限期。默认常驻模式（Scoped REPL）跨轮保留顶层变量且允许放心重用 const 声明；若进程重启丢内存，自动发 ptc-runtime/state-lost 提醒模型。',
      },
    ],
    codeSnippet:
      'const files = await tools.glob(...); const res = await Promise.all(files.map(tools.read)); inspect(summary)',
  },
  {
    id: 'workflow-ptc',
    order: 8,
    label: '08 · 动态代码工作流（workflow-ptc）',
    title: '复用同一 Node 沙箱，从编排确定性工具升级到脚本编排几十个子 Agent',
    file: 'packages/workflow/workflow-ptc/src/index.ts · runtime.ts:79, 282-287',
    summary:
      '当任务需要大规模扇出（例如同时让 30 个子 Agent 审查不同模块的安全漏洞再汇总修复方案），workflow-ptc 直接把多 Agent 编排原语交给模型现场写脚本执行。',
    keyPoints: [
      {
        heading: '5 个编排原语 + 结构化交接不拖垮整条链',
        body: '提供 agent()（支持传 JSON Schema 强制交回结构化结果，单点失败返回 null 不炸整批）、parallel(thunks)（接收零参数函数数组并发扇出，单次上限 4,096 项）、pipeline(items, ...stages)（无屏障分阶段流水线），以及只向前端报进度、不污染父上下文的 phase() 与 log()。',
      },
      {
        heading: '防失控上限与干净取消',
        body: '并发数默认按 CPU 核数控制，单次工作流最多派发 1,000 个子 Agent 防止死循环烧穿额度；允许长跑（仅限初始同步片段 5 秒超时），一旦中止，宿主立刻杀掉沙箱进程并回收全部在途与待启动子 Agent，不留僵尸任务。',
      },
    ],
    codeSnippet:
      'const reports = await parallel(mods.map(m => () => agent(`审查 ${m}`, { schema }))); return aggregate(reports)',
  },
  {
    id: 'seam-mcp',
    order: 9,
    label: '09 · 三角 Seam 解耦与 MCP 外部桥接',
    title: '接口、后端与工具三分实现一键切沙箱/SSH，MCP 填平 5 个生产级工程坑',
    file: 'packages/fs/ · packages/shell/ · packages/mcp/mcp-client/',
    summary:
      '底层执行能力全部按三角 Seam 拆开，外部能力统一通过 MCP 接入，确保工具代码既不绑死本机，也能安全接入上百个外部工具。',
    keyPoints: [
      {
        heading: '三角 Seam 解耦 + 旁路策略插件',
        body: '把文件、Shell、子进程等能力拆为接口（Definition，如 ctx.fs）、后端（Provider：local / sandbox / ssh）和面向模型的工具（Consumer，严禁直接调 node:fs）。配置里把本地后端换成 SSH 后端，上层全部读写、搜索和终端工具零改动切到远端主机且共享同一目录视图；还能按需挂载旁路插件，比如 fs-observation-policy 只听事件就实现“先读才能改”，不碰工具代码。',
      },
      {
        heading: 'MCP 生产级 5 项加固',
        body: '① 统一按 mcp__<本地配置名>__<工具名> 命名（非法字符规范化时附 12 位 SHA-256 哈希防碰撞），不轻信远程自报名；② 超大服务器开启 toolLoading: "on-demand"，系统提示词只列简短目录（每条上限 160 字），模型调 load_tools 按需拉取且不污染子 Agent；③ 断线按 500ms→30s 指数退避重连（最多 10 次），工具列表整套原子切换；④ 报错与工具输出中的凭据和 OAuth Token 自动打码为 [redacted] 防外泄；⑤ 支持运行时热增删启停。',
      },
    ],
    codeSnippet:
      'Definition(ctx.fs) ← Provider(fs-local | fs-sandbox | fs-ssh) ← Consumer(tool-fs) · MCP: mcp__<local>__<tool>',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '双根注册表（Native ↔ PTC）+ 三阶段 5 关流水线 + 三角 Seam 底座',
  summary:
    'DeepSeek Harness 把工具的“怎么暴露给模型、怎么审批调度、底层在哪台机器跑”彻底拆成三层解耦积木：换一个根注册表就能把几十个工具一键变成沙箱 TS SDK 批量编排，换一个底层后端就能让全部工具零改动切到沙箱或远端 SSH。',
  pillars: [
    {
      index: '01',
      title: '两层注册表一键切 PTC，20 轮变 1 轮',
      detail:
        '工具只管向总台注册并由 ToolStep 快照防热更新错配；插上 PTC 根注册表后，工具代码一行不改就变成独立沙箱里的 TS SDK，百万字中间数据用完即丢，只把 inspect() 提纯结果送回模型，还可复用同一沙箱跑 workflow-ptc 编排子 Agent。',
    },
    {
      index: '02',
      title: '三阶段 5 关流水线与保序并发调度',
      detail:
        '调用拆为 prepare → dispatch → complete：参数先冻结禁暗改，审批后还设不可翻盘的 ctx.tools.guard() 硬红线；批量调度用上限 10 的滑动并发池 + 独占屏障，只让 dispatch 重叠，前后死守模型原始顺序。',
    },
    {
      index: '03',
      title: '三角 Seam 解耦与生产级 MCP 桥接',
      detail:
        '接口、后端与工具三分，配置换掉 Provider 即可把所有工具整套切到沙箱或远端 SSH，还能用旁路事件插拔“先读再改”等规则；MCP 补齐本地命名、按需加载、退避重连与凭据脱敏。',
    },
  ],
  sourceFiles: [
    'packages/core/tools/src/pipeline.ts',
    'packages/core/tools/src/batch.ts',
    'packages/core/tools/src/step.ts',
    'packages/core/tool-registry-ptc/src/index.ts',
    'packages/mcp/mcp-client/',
  ],
};

export function DeepSeekToolsView() {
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
        {/* LEFT: Architecture Diagram */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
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

          <div className="relative flex flex-1 min-h-0 items-center justify-center">
            <DeepSeekToolsSvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="沙箱回传 / 调底座"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        {/* RIGHT: Architecture Overview OR Selected Node Details */}
        <div className="flex min-w-0 flex-col p-5 lg:col-span-5 lg:h-full lg:min-h-0">
          {selectedStage ? (
            <motion.div
              key={selectedStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 min-h-0 flex-col"
            >
              <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pb-1 pr-1">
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
                      className="font-mono-num min-w-0 break-words text-[11px]"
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
                    <code className="block whitespace-pre-wrap break-words">{selectedStage.codeSnippet}</code>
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
              <div className="min-w-0 flex-1 min-h-0 space-y-2.5 overflow-y-auto pr-1">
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

              <div className="mt-3 flex shrink-0 items-center justify-between pt-3">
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
