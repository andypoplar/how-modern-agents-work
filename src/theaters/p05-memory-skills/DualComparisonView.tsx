import { useState } from 'react';
import { motion } from 'motion/react';
import { ClaudeCodeMemorySvg } from './ClaudeCodeMemorySvg';
import { DeepSeekMemorySvg } from './DeepSeekMemorySvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlightIds: string[];
  dshHighlightIds: string[];
  ccTakeaway: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'memory-boundary',
    label: '长期记忆边界：内置 vs 外置',
    ccHighlightIds: ['closed-memory', 'memory-index'],
    dshHighlightIds: ['mcp-memory', 'domain-memory'],
    ccTakeaway:
      '把轻量级本地 Markdown 记忆直接做进产品内核：严格收口在 user / feedback / project / reference 四类，只记无法从代码和 Git 推导的元信息，并用 MEMORY.md（200 行 / 25KB 双截断）作为开局索引。',
    dshTakeaway:
      '内核刻意不内置长期记忆库，避免绑死某套向量库、Embedding 模型或业务表结构；需要跨会话偏好或知识图谱时通过 MCP 按需挂载（如 Memorix、Engram、MCP Reference Graph），把重业务记忆完整留给上层插件。',
    whenToChoose:
      '垂直单品追求开箱即用的个人习惯沉淀，选轻量内置文件记忆；通用平台底座要同时支撑编程、客服 CRM 或陪伴等差异极大的业务，应把长期记忆外置为可替换模块。',
  },
  {
    id: 'retrieval-mechanism',
    label: '知识与历史检索机制',
    ccHighlightIds: ['semantic-recall'],
    dshHighlightIds: ['fts5-index', 'query-tools'],
    ccTakeaway:
      '先做单次并行扫描读取各文件前 30 行元数据（保留最新 200 篇），过滤掉本会话已展示记录后，异步调 Sonnet 语义筛选最多 5 条相关记忆并结合 recentTools 去噪，把检索耗时藏进主回复生成里。',
    dshTakeaway:
      '靠 session-query 直接为永不删改的原始 Session Log 建立 SQLite FTS5 全文倒排索引，完全不受 /compact 压缩影响；向模型暴露 5 个只读工具，同时覆盖跨会话搜索、事件搜索、父子血缘树与压缩链溯源。',
    whenToChoose:
      '短小、偏主观语义的偏好笔记更适合模型语义筛选；海量且要求一字不差回溯历史报错、命令输出和分支血缘的档案库，本地 FTS5 倒排索引更确定、零模型费。',
  },
  {
    id: 'staleness-and-guards',
    label: '防过时、防越权与防爆窗',
    ccHighlightIds: ['freshness-extract', 'closed-memory'],
    dshHighlightIds: ['query-guards'],
    ccTakeaway:
      '用 memoryAge 把修改时间转成人类可读天数，超 1 天自动贴新鲜度警告，配合 TRUSTING_RECALL 铁律要求断言代码前先核验；自定义路径排除仓库 projectSettings 防止恶意仓库路径投毒。',
    dshTakeaway:
      '授权只认执行上下文 cwd 严格一致，模型盲猜其他项目 ID 时返回与“不存在”完全相同的表现防探针；彻底隐藏分页游标与 limit（硬上限 100），超大原始事件直接复用 spill-policy 落盘预览。',
    whenToChoose:
      '记忆系统最大的生产事故往往不是“没记住”，而是“记错了还深信不疑”或“跨项目越权读库”——防盲信核验与基于运行时身份的硬隔离都是上线必选项。',
  },
  {
    id: 'skill-progressive',
    label: '技能渐进式披露与保缓存',
    ccHighlightIds: ['skill-discovery', 'skill-preprocess'],
    dshHighlightIds: ['skill-catalog'],
    ccTakeaway:
      '启动只读 YAML frontmatter，按上下文窗口 1% 预算分配目录（内置技能永不截断，其余均分），通过 <system-reminder> 按 agentId 增量发送目录，避免把几十份操作指南一次性塞进开局系统前缀。',
    dshTakeaway:
      '把精简后的 <available_skills>（单条默认上限 500 字符）作为持久 user 消息下发；每步先比对 digest 指纹，技能列表无变动绝不重发以护住 KV Cache，全删光时则专门追加空目录废止旧名。',
    whenToChoose:
      '两种方案殊途同归：开局只发极简目录、用时再加载正文，且都不去直接改写系统提示词前缀；DeepSeek 的 digest 差异检查与空目录废止对高频热插拔场景尤其友好。',
  },
  {
    id: 'skill-execution-isolation',
    label: '技能执行隔离与多来源安全',
    ccHighlightIds: ['skill-exec', 'skill-preprocess'],
    dshHighlightIds: ['skill-dual-source'],
    ccTakeaway:
      '用户 /name 与模型 SkillTool 汇合执行，支持 Inline（带 contextModifier 动态调整允许工具、模型和思考深度）与 Fork（runAgent 独立子代理隔离噪声）；权限走前向安全白名单，远程 MCP 技能显式禁跑内联 Shell。',
    dshTakeaway:
      'skill 工具与用户输入 /name 共享完全相同的 <skill_content> 正文渲染并提醒勿重复加载；高危技能用 disable-model-invocation 锁死仅人触发；技能来源按三角 Seam 解耦，切到远端 SSH 主机时自动发现远端项目技能。',
    whenToChoose:
      '需要技能顺带切换模型档位或在独立上下文里跑完一整套流程，选 Inline + Fork 双模式；需要跨本机与远端主机无缝发现并严格管控高危操作入口，选 Seam 来源解耦加仅人触发开关。',
  },
  {
    id: 'long-session-continuity',
    label: '长会话防遗忘与代际演进',
    ccHighlightIds: ['skill-recovery', 'freshness-extract'],
    dshHighlightIds: ['preset-generation', 'fts5-index'],
    ccTakeaway:
      '回合结束后挂 Stop Hook 派发共享前缀缓存的 runForkedAgent 自动沉淀新记忆；触发全量压缩后，按 invokedAt 降序且按 agentId 隔离自动回注最近激活的技能（单技能 5K、总预算 25K），防止长会话中途忘掉规范。',
    dshTakeaway:
      '通过 agentPreset 把人设、工具集与技能集整体打包，并用代际保留（Generation）把配置变更记录进 Session 投影：后台发布新一代预设时，运行中的老会话稳守旧代际不漂移，也不打碎既有前缀缓存。',
    whenToChoose:
      '长会话既怕压缩把技能指令洗掉，也怕后台热更新让进行到一半的对话突然切换规则——前者需要压缩后按预算回注，后者需要按会话固定配置代际。',
  },
];

const ALWAYS_VISIBLE = () => true;

const DEFAULT_OVERVIEW = {
  ccSummary:
    '内置双闭环的垂直产品方案：把轻量级四类 Markdown 记忆、Sonnet 异步语义召回、防盲信告警和后台共享缓存提取全部集成进内核，再配合五源渐进式技能、Inline/Fork 双执行与压缩后自动回注。',
  dshSummary:
    '边界克制的平台底座方案：内核坚决不内置会耦死业务的长期记忆库，专注不可变原始日志的 SQLite FTS5 精确检索与 4 项安全护栏，将长期记忆交由 MCP 按需挂载，并以 digest 保缓存技能与代际预设收尾。',
  summary:
    '点击上方任意对比维度，或直接点击左右图中的节点，即可同步高亮两套架构在对应环节的实现差异。',
};

export function DualComparisonView() {
  const [activeAxisId, setActiveAxisId] = useState<string | null>(null);
  const axis = activeAxisId ? DIFF_AXES.find((a) => a.id === activeAxisId) ?? null : null;

  const handleToggleAxis = (id: string) => {
    setActiveAxisId((prev) => (prev === id ? null : id));
  };

  const handleSelectByNode = (side: 'cc' | 'dsh', id: string) => {
    const matched = DIFF_AXES.find((item) =>
      side === 'cc' ? item.ccHighlightIds.includes(id) : item.dshHighlightIds.includes(id),
    );
    if (matched) setActiveAxisId(matched.id);
  };

  return (
    <div className="w-full space-y-5">
      {/* Dimension Pill Switcher (None selected by default) */}
      <div className="flex flex-wrap items-center gap-2">
        {DIFF_AXES.map((item) => {
          const selected = item.id === activeAxisId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToggleAxis(item.id)}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Architecture Diagrams */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              Claude Code
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              内置轻量文件记忆 + 渐进式技能
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <ClaudeCodeMemorySvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.ccHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('cc', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="后台写回 / 注入"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
              }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              FTS5 原始日志 + 外置 MCP + 技能代际
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <DeepSeekMemorySvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.dshHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('dsh', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="预设打包 / 归集"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>
      </div>

      {/* Bottom Comparison Strip */}
      <motion.div
        key={axis ? axis.id : 'overview'}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="p-5 md:p-6"
      >
        {axis ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.dshTakeaway} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                工程选型建议：
              </span>
              <GlossaryText text={axis.whenToChoose} />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.ccSummary} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.dshSummary} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {DEFAULT_OVERVIEW.summary}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
