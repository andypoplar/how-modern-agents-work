import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DeepSeekMemorySvg } from './DeepSeekMemorySvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface StageKeyPoint {
  heading: string;
  body: string;
}

interface MemoryStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: StageKeyPoint[];
  codeSnippet: string;
}

const STAGES: MemoryStage[] = [
  {
    id: 'fts5-index',
    order: 1,
    label: '01 · 不可变原始日志 + SQLite FTS5',
    title: '基于永不删改的 Session Log 建立全文索引，历史会话压缩多次仍可查回原文',
    file: 'packages/session-query/session-query/ · packages/session-query/session-query-sqlite/',
    summary:
      'DeepSeek Harness 虽然不内置长期记忆库，但把“查询历史会话原始记录”做成了一套独立的共享基础设施，供程序化查询、Web 导出和模型检索工具共同复用。',
    keyPoints: [
      {
        heading: '压缩不影响原始历史可查性',
        body: 'session-query 检索的是底层只追加不删改的原始 Session Log，而不是压缩后的摘要视图。哪怕一场历史会话做过多次 /compact，当初的报错堆栈、命令输出和原始讨论依然可以逐字查回。',
      },
      {
        heading: '本地单文件 SQLite FTS5，接口与实现解耦',
        body: 'session-query 负责定义 ctx.sessionQuery 查询接口，session-query-sqlite 用本地单文件 SQLite FTS5 建立全文倒排索引，结果完全确定且无需额外部署数据库；未来若需接入企业搜索引擎，直接替换后端实现即可。',
      },
    ],
    codeSnippet:
      'ctx.sessionQuery (接口) ← session-query-sqlite (SQLite FTS5 全文索引) ← 不可变 Session Log',
  },
  {
    id: 'query-tools',
    order: 2,
    label: '02 · 5 个只读检索工具（按需启用）',
    title: '可选挂载的实验插件，为模型提供跨会话搜索、血缘追踪与原始事件读取',
    file: 'packages/experimental/tool-session-query/src/',
    summary:
      'tool-session-query 是默认关闭、按需挂载（opt-in）的实验插件。启用后会在请求里附加固定指引和 5 个只读工具，让模型按需翻查历史会话记录。',
    keyPoints: [
      {
        heading: '2 个全文搜索工具（独占执行，默认 30 秒超时）',
        body: 'session_search 按字面关键词搜索其他历史会话（始终排除当前会话），返回标题与最佳片段摘录；session_event_search 在指定会话内搜索命中事件，查当前会话时会自动截停在当前步骤之前，避免循环自引用。两项搜索带有 30 秒协作式超时（searchTimeoutMs），因需消费内部世代游标而独占执行。',
      },
      {
        heading: '3 个追踪与读取工具（支持并发执行）',
        body: 'session_trace 查询父子会话血缘树（祖先链与派生的子 Agent 后代树）；session_event_trace 查询单条事件的替换关系与源事件引用链（如压缩链）；session_event_read 按序号读取完整的原始事件 JSON（可选附带相邻事件摘要）。',
      },
    ],
    codeSnippet:
      'session_search | session_event_search | session_trace | session_event_trace | session_event_read',
  },
  {
    id: 'query-guards',
    order: 3,
    label: '03 · 权限与结果护栏',
    title: '4 项安全与稳定性约束：运行时鉴权、隐藏分页上限、复用通用溢写与错误净化',
    file: 'packages/experimental/tool-session-query/src/workspace-access.ts · service-boundary.ts',
    summary:
      '将历史日志开放给模型时，最容易遇到跨项目越权探测、分页死循环或单条结果撑爆上下文等问题。tool-session-query 通过 4 条硬约束在工具边界直接拦截。',
    keyPoints: [
      {
        heading: '身份取自 exec.agent，cwd 字符串严格匹配防探针',
        body: '权限绝不信任模型入参，而是直接从执行上下文读取调用方工作目录：跨会话访问要求 cwd 字符串完全一致（连符号链接等价路径也不共享；无 cwd 的调用方只能查自己）。模型若猜测其他项目的 sessionId，返回表现与“不存在”完全一致；血缘树遇到未授权节点则替换为不含真实 ID 的占位标记。',
      },
      {
        heading: '隐藏游标与 limit，大结果交给 spill-policy 统一处理',
        body: '工具 schema 刻意不暴露 cursor、offset 和 limit，防止模型传入超大 limit 撑爆窗口或拿着过期游标死循环翻页；单次命中上限由部署配置固定（默认 maxSearchResults = 100），超限时提示模型缩小关键词。读出超大事件时不另写截断逻辑，直接交由通用的 spill-policy 落盘预览；底层 SQLite 诊断则净化为安全的业务错误码。',
      },
    ],
    codeSnippet:
      'cwd 严格相等校验 · 隐藏 cursor/limit(上限 100) · 大事件复用 spill-policy · SESSION_QUERY_TOOL_UNAUTHORIZED',
  },
  {
    id: 'mcp-memory',
    order: 4,
    label: '04 · MCP 外置长期记忆',
    title: '内核故意不内置长期记忆库，需要跨会话偏好与事实时通过 MCP 即插即用',
    file: 'docs/user/guide/mcp-memory.zh.md · packages/mcp/mcp-client/',
    summary:
      '翻遍 DeepSeek Harness 全部能力包都找不到 packages/memory/——这不是缺了功能，而是经过权衡后的克制边界。',
    keyPoints: [
      {
        heading: '通过 --patch 挂接任意记忆 MCP 服务',
        body: '默认发行版不含长期记忆库；需要跨会话记住偏好、事实或知识图谱时，直接用 --patch 挂载外部 MCP 服务即可。官方提供 3 套开箱参考：Memorix（按 Git 项目隔离的本地启发式记忆）、MCP Reference Memory（实体/关系/观察知识图谱）和 Engram（Go 轻量本地记忆库）。',
      },
      {
        heading: '零厂商绑定：普通工具 + 一句极简引导',
        body: '接入后自动成为标准 mcp__<server>__save / search 工具，只需在提示词里补一句与具体存储无关的引导（“用户要求记住时写记忆，历史可能相关时先检索”）即可生效，随时可整套更换记忆后端。',
      },
    ],
    codeSnippet:
      '--patch mcp-memory.yml → 挂载 Memorix / Engram / Graph MCP → mcp__<server>__save & search',
  },
  {
    id: 'domain-memory',
    order: 5,
    label: '05 · 业务记忆留给上层',
    title: '长期记忆强绑定业务形态，框架内核不该强行锁死向量库、模型与遗忘算法',
    file: 'docs/user/guide/mcp-memory.zh.md',
    summary:
      '为什么一个平台级 Agent Runtime 不自己造“通用长期记忆”？因为不同业务对记忆的数据结构、准确度与衰减逻辑南辕北辙。',
    keyPoints: [
      {
        heading: '不同业务对记忆的要求完全不同',
        body: '编程助手只偶尔记几条习惯，95% 的代码事实直接读源码比靠记忆更准；客服或 CRM 的记忆必须跟工单、客户分级和企业权限打通；C 端陪伴和日记产品的记忆则依赖人物关系表、时间线、情绪轨迹与冲突消解。',
      },
      {
        heading: '清晰的架构分工边界',
        body: '如果内核强行绑定某套 Embedding 模型、向量库和抽取流水线，反而会让上层业务陷入数据迁移和账号耦合。因此 DeepSeek Harness 内核只守好“原始事件日志检索 + MCP/插件扩展接口”，把深度记忆建模权完整留给上层业务。',
      },
    ],
    codeSnippet:
      '内核职责: 原始 Session Log + FTS5 + MCP 接口 | 上层职责: 向量召回 / 关系建模 / 冲突消解',
  },
  {
    id: 'skill-catalog',
    order: 6,
    label: '06 · 按需技能目录与缓存保护',
    title: '开局只发精简目录防止撑爆窗口，每步先比对 digest 指纹，无变化不重发以保缓存',
    file: 'packages/skill/tool-skill/src/index.ts:30-198',
    summary:
      '面对几十份专业操作指南，packages/skill/ 采用两段式按需加载，并针对前缀缓存命中率做了差异更新控制。',
    keyPoints: [
      {
        heading: '<available_skills> 精简目录，要求先读正文再执行',
        body: '技能目录作为持久的 user 角色消息下发，仅包含技能名称与简短描述（默认单条上限 500 字符），并在提示中明确要求模型动手前先用 skill 工具加载完整指令，不得凭标题猜测。',
      },
      {
        heading: 'digest 差异更新，技能清空时追加空目录废止旧名',
        body: '每次 agent/pre-step 先计算当前技能目录的 digest 指纹并与历史比对：没有任何增删改就不重发，确保前缀 KV Cache 持续命中；仅在发生变化时才在末尾追加新目录。若技能全部被移除，会专门追加一份空目录明文废止旧名称，避免模型受历史记录影响继续幻觉调用。',
      },
    ],
    codeSnippet:
      'DEFAULT_CATALOG_DESCRIPTION_MAX_LENGTH = 500 // agent/pre-step 比对 digest，无变化不重发',
  },
  {
    id: 'skill-dual-source',
    order: 7,
    label: '07 · 工具与 /name 双入口',
    title: '模型调用 skill 工具与用户输入 /name 共享正文渲染，高危技能可设为仅人触发',
    file: 'packages/skill/skill/ · skill-filesystem/ · tool-skill/src/index.ts:196',
    summary:
      '无论由用户手动触发还是由模型按需加载，注入的正文格式完全一致；同时技能来源与加载工具解耦，支持在切换远端主机后自动发现项目技能。',
    keyPoints: [
      {
        heading: '双入口统一渲染、防重复加载与仅人触发保护',
        body: '模型调用 skill({ name }) 或用户输入 /name 时，注入的是完全相同的 <skill_content> 正文；目录末尾附带说明，提示模型已被内联注入时不要重复调用工具。标记了 disable-model-invocation 的高危技能不会出现在模型目录中，只能由用户手动输入 /name 触发。',
      },
      {
        heading: '多来源解耦，随工作主机切换自动发现',
        body: 'skill/ 负责定义 ctx.skills 注册表；skill-filesystem 扫描项目、自定义与用户目录并监听变更，skill-office 提供内置的 Word、PPT、Excel 工作流技能。当会话切换到远端 SSH 主机（change_host）后，项目级技能会自动从远端目录发现。',
      },
    ],
    codeSnippet:
      'skill({ name }) & /name → 同一 <skill_content> // disable-model-invocation 仅限 /name 触发',
  },
  {
    id: 'preset-generation',
    order: 8,
    label: '08 · 角色预设与版本代际（agentPreset）',
    title: '将人设、工具与技能打包为声明式预设，配置升级后老会话继续沿用旧版本',
    file: 'packages/preset/agent-preset-registry/src/index.ts:32 · session.ts',
    summary:
      '除单个技能外，packages/preset/ 还支持更高一层的能力组合：把人设（persona）、工具集和技能集打包为声明式角色预设（如 standard / ptc / minimal），派生子 Agent 时也可直接按名称选用。',
    keyPoints: [
      {
        heading: '代际保留（Generation）：热更新不影响运行中的会话',
        body: '当后台修改预设配置生成第 2 代时，系统不会覆盖正在运行的旧会话——老会话继续沿用第 1 代的工具与提示词（避免中途行为割裂，也保住既有前缀缓存），只有新会话或尚未开始对话的空白会话切换时才生效第 2 代。',
      },
      {
        heading: '版本写入会话投影，恢复时准确还原配置',
        body: '会话实际生效的是哪一代预设，直接从 agentPreset 事件投影中还原，确保断点续跑或跨端恢复时工具清单与提示词完全一致。',
      },
    ],
    codeSnippet:
      'agentPreset = { persona, tools, skills } // Session 投影记录 Generation，老会话稳守旧代际',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '长期记忆外置留白 + 原始日志全文检索 + 保缓存技能与预设代际',
  summary:
    'DeepSeek Harness 在“记忆与知识”上划了一条清晰的架构边界：内核不内置容易绑定向量库和业务结构的长期记忆系统，而是守住不可变原始日志的 SQLite FTS5 精确检索，把长期记忆交由外部 MCP 或上层业务按需实现，再配合保缓存的按需技能目录与角色预设代际。',
  pillars: [
    {
      index: '01',
      title: '长期记忆外置边界：不把业务耦合进内核',
      detail:
        '默认发行版不含长期记忆库；需要跨会话记住偏好或知识图谱时，通过 --patch 挂载 MCP 记忆服务（如 Memorix、Engram、MCP Reference Graph），重业务场景的深度记忆留给上层插件自由建模。',
    },
    {
      index: '02',
      title: '原始日志 FTS5 检索与 4 项安全护栏',
      detail:
        'session-query 直接索引永不删改的 Session Log（不受 /compact 影响），可选插件 tool-session-query 提供 5 个只读工具，并靠 cwd 严格隔离、隐藏分页上限 100 与复用 spill-policy 守住安全边界。',
    },
    {
      index: '03',
      title: '按需技能目录与角色预设代际保留',
      detail:
        'skill/ 开局只发 500 字精简目录，每步比对 digest 做到无变化不重发以保 KV Cache，支持工具与 /name 双入口同渲染；preset/ 将人设、工具与技能打包，靠代际保留保证配置更新不影响运行中的老会话。',
    },
  ],
  sourceFiles: [
    'packages/session-query/session-query-sqlite/',
    'packages/experimental/tool-session-query/',
    'packages/skill/tool-skill/src/index.ts',
    'packages/preset/agent-preset-registry/src/index.ts',
    'docs/user/guide/mcp-memory.zh.md',
  ],
};

export function DeepSeekMemoryView() {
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
            <DeepSeekMemorySvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="预设打包 / 归集"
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
              <div className="min-w-0 flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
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
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    <GlossaryText text={ARCHITECTURE_OVERVIEW.summary} />
                  </p>
                </div>

                <div className="space-y-2">
                  {ARCHITECTURE_OVERVIEW.pillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="rounded-xl px-3.5 py-2"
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
