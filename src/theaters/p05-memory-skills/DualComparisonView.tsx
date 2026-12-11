import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  ClaudeCodeMemoryAspectSvg,
  type ClaudeCodeMemoryAspectId,
} from './ClaudeCodeMemoryAspectSvgs';
import {
  DeepSeekMemoryAspectSvg,
  type DeepSeekMemoryAspectId,
} from './DeepSeekMemoryAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface ComparisonAspect {
  id: string;
  code: string;
  label: string;
  question: string;
  ccAspectId: ClaudeCodeMemoryAspectId;
  ccName: string;
  ccBrief: string;
  ccTakeaway: string;
  dshAspectId: DeepSeekMemoryAspectId;
  dshName: string;
  dshBrief: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const ASPECTS: ComparisonAspect[] = [
  {
    id: 'memory-what',
    code: '01',
    label: '记忆存什么（内置 vs 外置）',
    question: '长期记忆该不该做进框架内核？到底该存什么、绝不该存什么？',
    ccAspectId: 'memory-what',
    ccName: '内置四类 Markdown 档案',
    ccBrief: '只存不可推导的 4 类元信息 + MEMORY.md 索引 + 排除 projectSettings',
    ccTakeaway:
      '垂直编程终端直接内置轻量本地 Markdown 记忆：严格收口在 user / feedback / project / reference 四类，绝不存代码结构与 Git 历史防过时；用 MEMORY.md（200 行 / 25KB 双截断）做索引，排除仓库 projectSettings 防路径投毒。',
    dshAspectId: 'memory-boundary',
    dshName: '内核留白 + 两条外置路线',
    dshBrief: '内核只守原始 Session Log，长期记忆通过 MCP 挂载或留给上层业务',
    dshTakeaway:
      '内核刻意不建 packages/memory/，避免锁死向量库、Embedding 与业务表结构；轻量跨会话偏好用 --patch 挂载 Memorix / Engram / MCP Reference Graph，重业务深度记忆（CRM / 日记 / 陪伴）完整留给上层插件。',
    whenToChoose:
      '垂直单品追求开箱即用的个人协作偏好沉淀，选轻量内置文件记忆；通用平台底座要承载差异极大的多类业务，应把长期记忆划在内核之外按需组合。',
  },
  {
    id: 'memory-when',
    code: '02',
    label: '何时写与何时取（召回与保护）',
    question: '什么时候自动写记忆、什么时候取出来？怎么防过时盲信、越权偷看与爆窗？',
    ccAspectId: 'memory-when',
    ccName: '异步语义召回 + 共享缓存提取',
    ccBrief: '读扫前 30 行 + Sonnet(≤5) + 贴龄核验；写走 Stop Hook Fork 提取',
    ccTakeaway:
      '读时：开机载索引，对话中单次扫前 30 行元数据后由 Sonnet 异步预取最多 5 条，超 1 天贴 memoryAge 过时警告并强制先核验代码再断言。写时：除显式 /remember 外，回合结束由 Stop Hook 派共享热缓存的 runForkedAgent 静默提炼，靠 pendingContext 防并发写乱。',
    dshAspectId: 'session-query',
    dshName: '原始日志 FTS5 + 4 道安全检查',
    dshBrief: '每步自动追加原始日志不受压缩影响；按需调 5 工具受 cwd 与限流守卫',
    dshTakeaway:
      '写时：原始 Session Log 每步追加落盘永不删改（完全不受 /compact 影响），session-query-sqlite 建本地 FTS5 倒排索引。取时：按需挂载 5 个无游标只读工具，凭 exec.agent cwd 字符串严格相等防探针、隐藏游标与 limit（写死 100）、超大事件复用 spill-policy。',
    whenToChoose:
      '主观偏好笔记适合异步语义筛选配新鲜度核验；需要一字不差回溯历史报错与命令输出的客观档案，本地 FTS5 精确检索配合运行时硬隔离更稳、零模型费。',
  },
  {
    id: 'skill-disclosure',
    code: '03',
    label: '技能披露、缓存与安全',
    question: '几十份操作指南怎么做到既不撑爆开局窗口，又不会反复打碎前缀缓存？',
    ccAspectId: 'skill-disclosure',
    ccName: '五源合并 + 1% 预算增量披露',
    ccBrief: '内置不可覆盖 + 只读 Frontmatter + 远程 MCP 显式禁 Shell + 白名单',
    ccTakeaway:
      '五类来源按优先级合并确保内置不可被覆盖；开局按窗口 1% 预算经 <system-reminder> 按 agentId 增量发送目录（内置永不截断）；命中后跑 4 步预处理，代码显式 if (loadedFrom !== "mcp") 禁止远程技能跑 Shell，权限走 SAFE_SKILL_PROPERTIES 前向白名单。',
    dshAspectId: 'skill-catalog',
    dshName: 'digest 保缓存 + 双入口与远端发现',
    dshBrief: '500 字摘要 + pre-step digest 无变不重发 + 删空废止 + 仅人触发开关',
    dshTakeaway:
      '<available_skills> 作为持久 user 消息下发（单条默认限 500 字），每步比对 digest 无变化绝不重发稳守 KV Cache，删空时追加空目录明文废止旧名；skill 工具与 /name 共享渲染，高危配 disable-model-invocation 仅人触发，切远端 SSH 主机自动发现项目技能。',
    whenToChoose:
      '两家核心共识都是“发现轻、执行全、不改静态系统前缀”；高频热插拔与跨远端主机场景尤其值得借鉴 digest 差异校验、空目录废止与三角来源解耦。',
  },
  {
    id: 'skill-continuity',
    code: '04',
    label: '执行隔离、压缩保活与配置版本隔离',
    question: '技能执行如何兼顾调参与隔离？长会话压缩或后台热更配置后，怎么保证不丢失、不漂移？',
    ccAspectId: 'skill-isolation',
    ccName: 'Inline / Fork 双模式 + 压缩回注',
    ccBrief: 'Inline 带 contextModifier 调参 vs Fork 独立子代理 + 25K 预算回注',
    ccTakeaway:
      'Inline 模式在主对话里通过 contextModifier 动态调整允许工具、模型与思考深度；Fork 模式派独立子代理隔噪声、结束即清理。触发全量压缩后，按 invokedAt 降序且按 agentId 隔离自动回注最近激活技能（5K/技能、25K 总预算）。',
    dshAspectId: 'preset-generation',
    dshName: 'agentPreset 打包与配置版本隔离',
    dshBrief: '人设 + 工具 + 技能整体打包 · 升 Gen 2 时运行中老会话继续稳守 Gen 1',
    dshTakeaway:
      '把人设、工具集与技能集打包为声明式 agentPreset，并将生效版本写入 Session 事件投影。后台热更新发布第 2 代时，运行中的老会话继续沿用第 1 代，避免中途规则割裂或打碎前缀缓存，新会话与空白会话无缝挂入第 2 代。',
    whenToChoose:
      '长会话既怕压缩把技能指令洗掉，也怕后台热更让进行到一半的对话突然切换规则——前者需按预算回注，后者需按会话固定配置版本。',
  },
];

const THREE_MEMORY_SCHOOLS = [
  {
    tag: '流派 1 · 轻量内置文件',
    example: 'Claude Code src/memdir/',
    colorVar: 'var(--color-brand-claude)',
    softVar: 'var(--color-brand-claude-soft)',
    fit: '个人编程助手与单人长期协作：只存不可从代码推导的四类元信息，零外部库依赖。',
  },
  {
    tag: '流派 2 · 原始日志 + 外置 MCP',
    example: 'DeepSeek Harness',
    colorVar: 'var(--color-brand-deepseek)',
    softVar: 'var(--color-brand-deepseek-soft)',
    fit: '通用平台底座：内核守住 FTS5 精确查原始日志，偏好与知识图谱交外部 MCP 即插即用。',
  },
  {
    tag: '流派 3 · 业务级深度记忆引擎',
    example: '陪伴 / 日记 / CRM 垂直产品',
    colorVar: 'var(--color-text-primary)',
    softVar: 'var(--color-bg-surface)',
    fit: '记忆本身即核心资产：需要人物关系表、时间线、混合 RAG、冲突消解与严格事实归属。',
  },
];

export function DualComparisonView() {
  const [activeAspectId, setActiveAspectId] = useState<string | null>(null);
  const aspect = activeAspectId ? ASPECTS.find((a) => a.id === activeAspectId) ?? null : null;

  const handleToggle = (id: string) => {
    setActiveAspectId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full space-y-5">
      {/* Aspect Pill Switcher (None selected by default) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {ASPECTS.map((item) => {
            const selected = item.id === activeAspectId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggle(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                  color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-75">{item.code}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {aspect && (
          <button
            type="button"
            onClick={() => setActiveAspectId(null)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>返回 4 维度全景</span>
          </button>
        )}
      </div>

      {/* Default View: 4-Aspect Panorama + 3 Memory Schools Matrix */}
      {!aspect ? (
        <motion.div
          key="panorama"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="surface-outer space-y-3 p-5 md:p-6">
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                四大记忆与技能核心维度全景对照
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                记忆与技能不是单向流程，而是“存什么、何时写与取、怎么披露与隔离”四个独立维度——点击任意一行进入双结构图同屏对照
              </p>
            </div>

            <div className="space-y-2.5">
              {ASPECTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveAspectId(item.id)}
                  className="group grid w-full grid-cols-1 items-center gap-3 rounded-2xl p-4 text-left transition-colors lg:grid-cols-12"
                  style={{ backgroundColor: 'var(--color-bg-nested)' }}
                >
                  <div className="lg:col-span-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          backgroundColor: 'var(--color-bg-surface)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {item.code}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                      {item.question}
                    </p>
                  </div>

                  <div
                    className="rounded-xl px-3.5 py-2.5 lg:col-span-4"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                        Claude Code
                      </span>
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        {item.ccName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.ccBrief}
                    </p>
                  </div>

                  <div
                    className="rounded-xl px-3.5 py-2.5 lg:col-span-4"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                        DeepSeek Harness
                      </span>
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        {item.dshName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.dshBrief}
                    </p>
                  </div>

                  <div className="flex items-center justify-end lg:col-span-1">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-transform group-hover:translate-x-0.5"
                      style={{
                        backgroundColor: 'var(--color-bg-surface)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <span>对比</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 3 Industry Memory Schools Reference Strip */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {THREE_MEMORY_SCHOOLS.map((school) => (
              <div
                key={school.tag}
                className="rounded-2xl p-4"
                style={{ backgroundColor: 'var(--color-bg-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: school.softVar, color: school.colorVar }}
                  >
                    {school.tag}
                  </span>
                  <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    {school.example}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {school.fit}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        /* Side-by-Side Dedicated Aspect Structural Comparison */
        <motion.div
          key={aspect.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="space-y-5"
        >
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
                  Claude Code · {aspect.ccName}
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  维度 {aspect.code}
                </span>
              </div>

              <div className="flex items-center justify-center lg:h-[450px]">
                <ClaudeCodeMemoryAspectSvg
                  aspectId={aspect.ccAspectId}
                  className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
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
                  DeepSeek Harness · {aspect.dshName}
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  维度 {aspect.code}
                </span>
              </div>

              <div className="flex items-center justify-center lg:h-[450px]">
                <DeepSeekMemoryAspectSvg
                  aspectId={aspect.dshAspectId}
                  className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
                />
              </div>
            </div>
          </div>

          <div className="p-2 md:p-3">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · {aspect.ccName}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={aspect.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {aspect.dshName}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={aspect.dshTakeaway} />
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
              <GlossaryText text={aspect.whenToChoose} />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
