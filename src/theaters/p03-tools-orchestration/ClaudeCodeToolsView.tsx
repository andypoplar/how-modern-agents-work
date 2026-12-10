import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { ClaudeCodeToolsSvg } from './ClaudeCodeToolsSvg';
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
    id: 'filter',
    order: 1,
    label: '01 · 编译期裁剪与运行时过滤',
    title: '60+ 工具先在编译阶段按特性物理剔除，再按当前模式与权限规则过滤',
    file: 'src/tools.ts:218-327',
    summary:
      'Claude Code 没有做运行时插件注册中心，而是把全部内置工具收在一份集中清单里，先做编译期裁剪，再做运行时四层过滤，保证启动速度和权限边界。',
    keyPoints: [
      {
        heading: 'Bun 编译期宏直接删掉内部工具代码',
        body: 'getAllBaseTools() 静态导入约 31 个核心工具，另外约 20 个实验或内部工具包在 feature() 宏里。对外打包时，未开启的分支会在编译期直接消除，产物里连代码都不存在，无法在运行时绕过；若内部构建已嵌入 bfs / ugrep（hasEmbeddedSearchTools），还会直接剔除 GlobTool 与 GrepTool，改由 Shell 别名承接。',
      },
      {
        heading: '运行时按环境与规则做四层筛查',
        body: 'getTools() 会依次检查：① 极简模式（--bare / SIMPLE）只留读写和 Bash 三个核心工具；② 开启 REPL 时隐藏底层文件与命令行工具，改由 REPL 内部间接调用；③ 命中全局 deny 规则（包括 mcp__server 前缀）直接从列表中移除，模型压根看不到；④ 逐个调用工具自身的 isEnabled() 确认当前环境可用。',
      },
    ],
    codeSnippet:
      'getAllBaseTools() /* Bun feature() 静态裁剪 */ → getTools(permissionContext) /* 四层运行时过滤 */',
  },
  {
    id: 'pool-mcp',
    order: 2,
    label: '02 · 工具池分区排序与 MCP 合并',
    title: '内置工具排前、MCP 工具排后，接入外部能力的同时不破坏前缀缓存',
    file: 'src/tools.ts:378-396 · src/services/mcp/types.ts',
    summary:
      'assembleToolPool() 把内置工具和 MCP 外部工具合并成同一套工具池，看似简单的排序和去重背后，藏着对缓存命中率和安全性的硬考量。',
    keyPoints: [
      {
        heading: '分区排序保缓存，同名时内置优先',
        body: '系统先给内置工具按名称排序，再把 MCP 工具单独排序后拼在末尾，而不是混在一起做全局排序。这样增删 MCP 服务只会影响尾部，不会插进内置工具中间导致前缀缓存大面积失效。再用 uniqBy("name") 去重，确保外部工具永远覆盖不了同名内置工具。',
      },
      {
        heading: 'MCP 统一接入 7 种传输与 7 层配置',
        body: '内置 MCPTool、资源列举与读取工具将外部服务无缝并入同一条执行流水线。TransportSchema 支持 stdio、sse、sse-ide、http、ws、sdk、claudeai-proxy 共 7 种传输（服务端配置 McpServerConfigSchema 共 8 种，另含面向 IDE 的 ws-ide），支持 OAuth 2.0 + PKCE 自动刷新凭据，并覆盖从本地到企业托管的 7 层配置作用域。',
      },
    ],
    codeSnippet:
      'uniqBy([...builtInTools].sort(byName).concat(allowedMcpTools.sort(byName)), "name")',
  },
  {
    id: 'tool-search',
    order: 3,
    label: '03 · 延迟加载与 ToolSearch',
    title: '完整目录发给服务端，但非常用工具先不进上下文，搜到再展开',
    file: 'src/Tool.ts · src/services/api/claude.ts · src/utils/searchExtraTools.ts',
    summary:
      '60 多个工具的定义全塞进开局上下文会白白吃掉大量 Token。ToolSearch 配合 API 侧的 defer_loading，实现了“按需进入上下文，同时不改原有前缀”。',
    keyPoints: [
      {
        heading: '发了定义，但不等于进上下文',
        body: '请求里的 tools 数组依然包含完整工具定义，方便服务端做搜索；但标了 shouldDefer（即 defer_loading: true）的工具开局不会进入系统提示词前缀，只常驻 3~5 个最高频工具。',
      },
      {
        heading: '三种查询方式，就地展开不破缓存',
        body: '模型调用 ToolSearch 时支持精确点名（select:Read,Edit）、关键词搜索和前缀加关键词（+slack send），匹配名称、描述、参数和 searchHint。命中后，服务端在对话末尾追加 tool_reference 块就地展开完整定义，原有前缀和严格模式语法缓存都无需重建。',
      },
    ],
    codeSnippet:
      'shouldDefer: true → ToolSearch("select:Name" | "关键词") → 服务端尾部追加 tool_reference 展开',
  },
  {
    id: 'streaming-exec',
    order: 4,
    label: '04 · 流式并发调度 StreamingToolExecutor',
    title: '模型还没说完，解析完单个只读工具就提前并发开跑，隐藏等待耗时',
    file: 'src/services/tools/StreamingToolExecutor.ts:42-480 · toolOrchestration.ts:106-194',
    summary:
      '大模型流式输出往往持续 5~30 秒，而读文件、搜代码通常只要 1 秒左右。StreamingToolExecutor 把工具执行和模型生成重叠起来，大幅压缩用户等待时间。',
    keyPoints: [
      {
        heading: '只读并发、写操作独占，双路径各有分工',
        body: '每当流式解析闭合一个完整的 tool_use 块，执行器立刻按 canExecuteTool() 判断：只有自身和当前正在跑的所有工具都声明 isConcurrencySafe 为 true 时才并发启动；一旦遇到写文件或写命令，必须等在途工具全部跑完再独占执行。在关闭流式执行的静态路径（runTools）里，则通过 partitionToolCalls 按顺序分批，并发上限默认 10。',
      },
      {
        heading: 'Bash 报错级联取消，未知工具不堵队，结果按原序回传',
        body: '如果某个 Bash 命令执行出错，siblingAbortController 会立刻取消同批正在跑的兄弟工具，避免前一条失败后面还继续乱跑；而读文件或抓网页这类彼此独立的工具失败不会牵连他人。遇到找不到的未知工具时，执行器直接生成已完成状态的 is_error 结果，不阻塞其它并发工具；无论谁先跑完，结果一律按模型原本输出的顺序（FIFO）回传。',
      },
    ],
    codeSnippet:
      'canExecuteTool = executing.length === 0 || (safe && executing.every(t => t.isConcurrencySafe))',
  },
  {
    id: 'validate-hook',
    order: 5,
    label: '05 · 查找、两阶段校验与并行前置检查',
    title: '先验参数结构和业务前提，再并行启动用户 Hook 和 Bash 分类器',
    file: 'src/services/tools/toolExecution.ts:725-880',
    summary:
      '模型发出调用后并不会直接落地执行，而是先经过工具查找、结构加语义两阶段校验，再异步投机启动 Bash 分类器并流式运行前置 Hook，把额外等待压到最低。',
    keyPoints: [
      {
        heading: '名称/别名查找 + 两阶段校验与防御剥离',
        body: '先按名称和别名匹配工具（用旧别名会附带废弃提醒，搜不到则直接返回错误给模型自纠）。校验分两层：先用 Zod 的 safeParse 校验字段并做温和类型转换，通过后再跑工具自己的 validateInput() 检查业务前提（如文件存在或已读过），不确定时可直接返回 ask 交给用户定夺。同时强制剥离模型偷传的内部保留字段（如 _simulatedSedEdit）作纵深防御。',
      },
      {
        heading: '投机启动 Bash 分类器 + 浅拷贝供 Hook 与权限检查',
        body: '对 Bash 命令先调用 startSpeculativeClassifierCheck() 后台投机判断安全级别（不阻塞也不提前闪“分类器运行中”提示），同时流式执行 runPreToolUseHooks()，直到权限检查确实需要弹窗时才等待分类器结果。调用 Hook 和权限前通过 backfillObservableInput() 在浅拷贝上补全相对路径，不改动传给 tool.call() 的原始输入（除非 Hook 或权限显式返回 updatedInput），保护日志与缓存哈希。',
      },
    ],
    codeSnippet:
      'safeParse → validateInput → startSpeculativeClassifierCheck() + runPreToolUseHooks(backfilledClone)',
  },
  {
    id: 'permissions',
    order: 6,
    label: '06 · 分层权限裁决与默认收紧防线',
    title: '新工具默认不可并发且必须鉴权，8 类权限来源按“拒绝优先”裁决',
    file: 'src/Tool.ts:768-799 · src/services/tools/toolExecution.ts:539-641',
    summary:
      '为了避免新增工具漏配安全标记引发事故，Claude Code 坚持 fail-closed（默认收紧）原则，并把规则、分类器和交互弹窗整合进同一套权限裁决链。',
    keyPoints: [
      {
        heading: '安全语义写成方法，默认全部收紧',
        body: 'buildTool() 合并 TOOL_DEFAULTS 时，isConcurrencySafe 与 isReadOnly 默认都返回 false，自动分类器输入默认留空。而且这些标记都是接收当前输入的方法——同一个 BashTool 对 ls 返回只读，对 rm 返回非只读，能按具体命令做精细判断。',
      },
      {
        heading: '8 个规则来源按 deny > ask > allow 裁决',
        body: '系统汇总用户配置、项目配置、本地配置、命令行参数、企业托管策略、斜杠命令和当前会话临时授权等 8 个来源，严格执行“拒绝 > 询问 > 允许”：会话里的临时允许盖不掉企业策略里的明确禁止。未决时弹出交互确认窗，展示破坏性命令警示和建议规则；若同一操作连续被拒，DenialTrackingState 会提醒模型换个做法，避免反复弹框。',
      },
    ],
    codeSnippet:
      'TOOL_DEFAULTS = { isConcurrencySafe: () => false, isReadOnly: () => false } // 规则优先级: deny > ask > allow',
  },
  {
    id: 'call-result',
    order: 7,
    label: '07 · 工具执行、进度流与三级大小限制',
    title: '长任务实时吐进度并支持后台化，大结果按三级上限控制体积',
    file: 'src/constants/toolLimits.ts · src/utils/mcpValidation.ts · toolExecution.ts:179',
    summary:
      '通过权限关口后进入工具本体执行。这一步既要照顾长命令的实时反馈体验，又要防住大输出撑爆上下文，并把一切运行时异常平稳消化成模型可读的数据。',
    keyPoints: [
      {
        heading: '实时进度回传、扩展返回与自动转后台',
        body: 'tool.call() 接收 onProgress 回调，像 BashTool 的标准输出会边跑边显示在终端里；返回的 ToolResult 除 data 外还支持附带 newMessages 和 contextModifier（可在工具执行完直接注入消息或调整上下文）。助手模式下命令卡住超 15 秒自动转后台；BashTool 还内置命令语义表，把 grep、diff、test、find 的退出码 1 识别为正常状态而非执行报错。',
      },
      {
        heading: '三级大小上限 + 错误即数据',
        body: '工具结果设三道防线：单条超 50K 字符落盘留预览（FileReadTool 因自带分页豁免）、绝对单条上限 100K Token、单条消息聚合上限 200K 字符（防多个并发工具叠加爆窗）；MCP 输出超 25K Token 会就地截断并压缩图片块。任何环节抛错都不崩进程，一律转成 is_error: true 返回给模型自行修正，遥测侧用 classifyToolError 避免混淆压缩后的错误名失效。',
      },
    ],
    codeSnippet:
      '50K 单条落盘 / 100K Token 绝对上限 / 200K 单消息聚合上限 · MCP 输出 >25K Token 截断',
  },
  {
    id: 'post-ui',
    order: 8,
    label: '08 · 后置 Hook 与工具自渲染 UI',
    title: '成功与失败分走两条后置 Hook，每个工具自带 React 展示组件',
    file: 'src/Tool.ts:47-50 · src/components/FileEditToolDiff.tsx',
    summary:
      '工具跑完并格式化结果后，执行链路走完最后两环：通知外部自动化脚本，并用工具自己最懂的展示方式呈现在终端界面上。',
    keyPoints: [
      {
        heading: 'PostToolUse 与 PostToolUseFailure 独立触发',
        body: '执行成功触发 PostToolUse（接收名称、输入与输出，常用来做通知或自动格式化），执行失败触发 PostToolUseFailure（接收错误详情，便于记审计日志）。两类事件名大小写敏感，彼此互不干扰。',
      },
      {
        heading: '组件自渲染与批量同类折叠',
        body: '每个工具自带 React 渲染方法（renderToolUseMessage / renderToolResultMessage 等），自己决定怎么画彩色 diff、代码行号或终端输出；连续多个同类只读调用还能通过 renderGroupedToolUse() 折叠成一句“Read 5 files”，既省屏幕空间又清晰表达批量读取意图。',
      },
    ],
    codeSnippet:
      'PostToolUse / PostToolUseFailure → renderToolResultMessage() / renderGroupedToolUse()',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '静态三层工具池 + 流式并发 8 步执行流水线',
  summary:
    'Claude Code 把 60 多个内置工具与 MCP 外部能力统一收口到一套 Tool 接口里：编译期按特性裁剪体积，发请求前靠分区排序与 ToolSearch 延迟展开守住缓存，执行期则把只读工具提前叠进模型流式输出窗口里并发跑完，把单机终端的响应速度压到极致。',
  pillars: [
    {
      index: '01',
      title: '统一接口 + 默认收紧（fail-closed）',
      detail:
        '所有内置工具与 MCP 工具共享同一份 Tool 契约和 8 步执行流水线；新工具默认不可并发、非只读且不自动放行，安全语义写成接收当前输入的方法，能按具体命令做精细判断。',
    },
    {
      index: '02',
      title: '流式提前并发与顺序保底',
      detail:
        'StreamingToolExecutor 不等模型整轮说完，每收完一个只读工具块就立即并发执行，把几秒钟的 I/O 藏进模型生成时间里；遇到写操作自动切回独占排队，结果始终按原始顺序回传。',
    },
    {
      index: '03',
      title: '处处迁就前缀缓存的组装与延迟加载',
      detail:
        'assembleToolPool() 采用“内置排前、MCP 排后”分区排序，ToolSearch 配合 defer_loading 按需在末尾展开 tool_reference，连 UI 路径补全都只改浅拷贝，处处避免打碎缓存前缀。',
    },
  ],
  sourceFiles: [
    'src/Tool.ts:768-799',
    'src/tools.ts:218-396',
    'src/services/tools/StreamingToolExecutor.ts',
    'src/services/tools/toolExecution.ts',
    'src/services/mcp/types.ts',
  ],
};

export function ClaudeCodeToolsView() {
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
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code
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
                    ? 'var(--color-brand-claude-soft)'
                    : 'var(--color-brand-claude)',
                  color: isPlaying ? 'var(--color-brand-claude)' : '#FFFFFF',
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
            <ClaudeCodeToolsSvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="按需展开 / 并发"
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
                      backgroundColor: 'var(--color-brand-claude-soft)',
                      color: 'var(--color-brand-claude)',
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
                            style={{ color: 'var(--color-brand-claude)' }}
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
                            ? 'var(--color-brand-claude)'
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
                    backgroundColor: 'var(--color-brand-claude-soft)',
                    color: 'var(--color-brand-claude)',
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
                          style={{ color: 'var(--color-brand-claude)' }}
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
