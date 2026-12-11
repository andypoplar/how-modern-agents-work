import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ClaudeCodeMemoryAspectSvg,
  type ClaudeCodeMemoryAspectId,
} from './ClaudeCodeMemoryAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface ClaudeCodeMemoryAspectSpec {
  id: ClaudeCodeMemoryAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const CLAUDE_CODE_MEMORY_ASPECTS: ClaudeCodeMemoryAspectSpec[] = [
  {
    id: 'memory-what',
    code: '01',
    shortLabel: '记忆存什么',
    title: '轻量本地 Markdown 档案：只存不可推导的四类元信息，绝不存代码现状',
    overview:
      'Claude Code 把长期记忆直接做进产品内核，但划了极严的收纳边界：凡是读当前仓库或查 Git 就能确认的事实一律不存，防止代码一改记忆就失真误导。',
    metaCells: [
      { label: '存什么', value: '封闭四类元信息' },
      { label: '存储结构', value: '索引 + 独立 .md' },
      { label: '安全边界', value: '排除 projectSettings' },
    ],
    keyPoints: [
      {
        heading: '封闭四类记忆（Closed Taxonomy）与结构要求',
        body: '严格限定为 user（身份偏好）、feedback（纠正与正面肯定并重，强制写清 Why 和适用场景）、project（项目决策与进展，把“周四”之类相对时间转成绝对日期）、reference（外部系统位置）。同时记正面肯定可防止模型偏离你满意的做法，记 Why 则帮助模型应对边界情况。',
      },
      {
        heading: 'MEMORY.md 索引与“200 行 + 25KB”双截断',
        body: '每条记忆存成带 YAML frontmatter 的独立主题文件，MEMORY.md 只留一行链接与简介，开机与 CLAUDE.md 同批加载。truncateEntrypointContent() 先按 200 行截断，再按 25,000 字节在换行处二次截断防单行异常撑爆，并附修复指引。',
      },
      {
        heading: 'Worktree 共享 + 排除 projectSettings 防路径投毒',
        body: '目录默认落在 ~/.claude/projects/{git-root}/memory/，靠 findCanonicalGitRoot() 让同一仓库的多个 Git Worktree 共享记忆。自定义路径刻意排除仓库自带的 projectSettings，防恶意仓库把目录指到 ~/.ssh；支持个人、团队（TEAMMEM）、子代理与 KAIROS 多作用域隔离。',
      },
    ],
    file: 'src/memdir/memoryTypes.ts · memdir.ts:35-84 · paths.ts:163-200',
    codeSnippet:
      'MAX_ENTRYPOINT_LINES = 200; MAX_ENTRYPOINT_BYTES = 25_000 // 封闭 4 类 + 排除 projectSettings',
  },
  {
    id: 'memory-when',
    code: '02',
    shortLabel: '何时写与何时取',
    title: '读靠异步语义预取加过时核验，写靠显式指令与回合后共享缓存提取',
    overview:
      '记忆系统成败的关键在于读写时机：什么时候把历史悄悄取回来、怎么防止盲信老记忆，以及什么时候自动沉淀才既省费又不打扰主对话。',
    metaCells: [
      { label: '什么时候取', value: '开机载索引 + 轮次异步预取' },
      { label: '什么时候写', value: '显式指令 / Stop Hook 提取' },
      { label: '防过时策略', value: '贴龄警告 + 核验再断言' },
    ],
    keyPoints: [
      {
        heading: '读时：前 30 行单次扫描 + Sonnet 后台异步预取最多 5 条',
        body: 'scanMemoryFiles() 并行一次读所有 .md 的前 30 行（FRONTMATTER_MAX_LINES = 30，顺带拿 mtime），按时间留最新 200 篇。调 Sonnet 前剔除本会话已展示的 alreadySurfaced，并传 recentTools 过滤正在用工具的普通手册噪声；整个 sideQuery() 与主回复并行预取，隐藏等待延迟。',
      },
      {
        heading: '防盲信：memoryAge 人类可读天数 + TRUSTING_RECALL 核验铁律',
        body: '大模型不擅长心算 ISO 日期差，memoryAge.ts 直接换算为 today / yesterday / "47 days ago"；超 1 天自动附新鲜度警告，TRUSTING_RECALL 强制要求模型在断言文件或函数存在前先用 Glob / Grep 核实代码。',
      },
      {
        heading: '写时：Stop Hook 派生共享缓存代理 + pendingContext 防并发冲突',
        body: '回合结束时，若主对话本轮未自己写过记忆（hasMemoryWritesSince 互斥跳过），则通过 runForkedAgent() 复用父级热缓存后台提炼（通常 2 轮完成，写权限死锁在记忆目录内）。若前一次未跑完又来新回合，用 pendingContext 暂存等结束后补跑，避免并发写乱。',
      },
    ],
    file: 'src/memdir/memoryScan.ts · findRelevantMemories.ts · memoryAge.ts · extractMemories.ts',
    codeSnippet:
      '读: 扫前 30 行 → Sonnet(≤5) → memoryAge(>1d 告警) | 写: StopHook → runForkedAgent(共享缓存)',
  },
  {
    id: 'skill-disclosure',
    code: '03',
    shortLabel: '技能披露与安检',
    title: '五源按优先级懒加载，1% 预算增量披露，远程 MCP 技能显式禁跑 Shell',
    overview:
      '面对几十份操作手册，Claude Code 把“发现”和“执行”彻底拆开：开局只披露轻量目录守住窗口与前缀缓存，命中后再按来源信任等级套上预处理与白名单安检。',
    metaCells: [
      { label: '怎么发现', value: '五源合并（内置优先）' },
      { label: '何时加载', value: '1% 预算增量目录 + 按需读正文' },
      { label: '安全保护', value: '前向白名单 + MCP 禁 Shell' },
    ],
    keyPoints: [
      {
        heading: '五源优先级合并 + 窗口 1% 三阶段预算分配',
        body: '按 bundled > fs（managed/user/project，经 realpath 去重）> workflow > plugin > mcp 合并，同名命中第一条确保内置不可被覆盖。目录总预算为上下文窗口的 1%（200K 约 8KB，单条描述限 250 字符）：超限时优先保住内置完整描述，其余均分，极端退化为仅列名称；通过 <system-reminder> 按 agentId 增量发送不碰系统前缀。',
      },
      {
        heading: '命中后四步预处理：把静态文档变成动态上下文',
        body: '依次完成：① 插入技能根目录前缀便于引用附带模板；② 替换 $ARGUMENTS、命名与位置参数；③ 替换 ${CLAUDE_SKILL_DIR} 与 ${CLAUDE_SESSION_ID}；④ 对本地技能并行执行嵌入的 !`shell` 动态命令注入最新仓库信息。',
      },
      {
        heading: '前向安全白名单 + 远程 MCP 显式禁 Shell + 防符号链接攻击',
        body: '免确认放行靠 SAFE_SKILL_PROPERTIES 白名单（未来新增高危属性默认必须审批）；远程 MCP 技能按不可信处理，源码显式 if (loadedFrom !== "mcp") 跳过内联 Shell；内置资源解压使用 O_NOFOLLOW | O_EXCL 与随机目录防符号链接攻击。',
      },
    ],
    file: 'src/skills/loadSkillsDir.ts:100, 344-374 · bundledSkills.ts:164-186',
    codeSnippet:
      'bundled > fs > workflow > plugin > mcp // 预算=1% 窗口 · if (loadedFrom !== "mcp") 跑 !`shell`',
  },
  {
    id: 'skill-isolation',
    code: '04',
    shortLabel: '技能隔离与保活',
    title: 'Inline 动态改主对话参数 vs Fork 独立子代理，长会话压缩后按预算回注',
    overview:
      '技能不只是静态文本注入：执行时既可以留在主对话里顺带切模型或放宽工具，也可以隔离子代理防噪声；长对话触发压缩后还会自动回注以防规范丢失。',
    metaCells: [
      { label: '触发入口', value: '用户 /name & 模型 SkillTool' },
      { label: '隔离档位', value: 'Inline(调参) / Fork(子代理)' },
      { label: '压缩保活', value: '5K/技能 · 25K 总预算回注' },
    ],
    keyPoints: [
      {
        heading: 'Inline 模式：共享主对话 + contextModifier 动态调参',
        body: '用户敲 /name 与模型调 SkillTool 汇合同一路径。默认 Inline 将正文注入主对话，并允许返回 contextModifier 回调，把技能声明的 allowedTools、model 覆盖或 effort 思考深度应用到后续回合，还能挂不覆盖全局策略的技能级 Hook。',
      },
      {
        heading: 'Fork 模式：独立上下文隔噪声，不污染主会话',
        body: '设为 context: fork 时经 runAgent() 派生独立子代理跑完所有中间工具调用，只将最终文本结果交回主对话——适合执行全量测试套件或用轻量模型做批量扫描。',
      },
      {
        heading: '全量压缩后按最近调用回注，按 agentId 严格隔离',
        body: '每次调用技能都记入完整正文、时间戳与 agentId。全量压缩后按 invokedAt 降序回注最近用过的技能（单技能上限 5,000 Token 留头截尾，总预算 25,000 Token），父子代理互不串台，Fork 结束立即 clearInvokedSkillsForAgent 清理。',
      },
    ],
    file: 'builtin-tools/.../SkillTool.ts · src/services/compact/compact.ts:133-134, 1546-1580',
    codeSnippet:
      'Inline(contextModifier) | Fork(runAgent) // POST_COMPACT: 5,000/技能 · 25,000 总预算 · 按 agentId 隔离',
  },
];

export function ClaudeCodeMemoryView() {
  const [activeId, setActiveId] = useState<ClaudeCodeMemoryAspectId>('memory-what');
  const currentIdx = CLAUDE_CODE_MEMORY_ASPECTS.findIndex((a) => a.id === activeId);
  const aspect = CLAUDE_CODE_MEMORY_ASPECTS[currentIdx] ?? CLAUDE_CODE_MEMORY_ASPECTS[0];

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(CLAUDE_CODE_MEMORY_ASPECTS.length - 1, currentIdx + delta));
    setActiveId(CLAUDE_CODE_MEMORY_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-5">
      {/* 4 Aspect Pills (No fake linear playback) */}
      <div className="flex flex-wrap items-center gap-2">
        {CLAUDE_CODE_MEMORY_ASPECTS.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-brand-claude)' : 'var(--color-bg-surface)',
                color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
              }}
            >
              <span className="font-mono-num opacity-80">{item.code}</span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Dedicated Structural Diagram (Left) + Mechanism Breakdown (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:h-[640px] lg:grid-cols-12">
        {/* LEFT: Dedicated Aspect Structure SVG */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code · 维度 {aspect.code}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {aspect.shortLabel}
              </span>
            </div>

            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {currentIdx + 1} / {CLAUDE_CODE_MEMORY_ASPECTS.length} 个核心维度
            </span>
          </div>

          <motion.div
            key={aspect.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="flex flex-1 min-h-0 items-center justify-center"
          >
            <ClaudeCodeMemoryAspectSvg aspectId={aspect.id} />
          </motion.div>

          <div className="mt-3 flex shrink-0 items-center justify-between pt-2">
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              01~02 聚焦长期记忆（存什么 / 何时读写），03~04 聚焦技能（披露 / 隔离保活）
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => handleStep(-1)}
                aria-label="上一个维度"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={currentIdx >= CLAUDE_CODE_MEMORY_ASPECTS.length - 1}
                onClick={() => handleStep(1)}
                aria-label="下一个维度"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Transparent Panel with Meta Cells + Key Mechanisms */}
        <div className="flex min-w-0 flex-col p-5 lg:col-span-5 lg:h-full lg:min-h-0">
          <motion.div
            key={aspect.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-w-0 flex-1 min-h-0 flex-col"
          >
            <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pb-1 pr-1">
              <div>
                <h3
                  className="text-lg font-semibold leading-snug tracking-tight"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <GlossaryText text={aspect.title} />
                </h3>
                <p
                  className="mt-1.5 text-[13px] leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <GlossaryText text={aspect.overview} />
                </p>
              </div>

              {/* 3 Compact Meta Cells */}
              <div className="grid grid-cols-3 gap-2">
                {aspect.metaCells.map((cell) => (
                  <div
                    key={cell.label}
                    className="rounded-xl px-3 py-2"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                      {cell.label}
                    </div>
                    <div
                      className="mt-0.5 text-[11.5px] font-semibold leading-snug"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {cell.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Mechanisms */}
              <div className="space-y-2">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  关键机制
                </div>
                <ul className="space-y-2">
                  {aspect.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed"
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
                        className="mt-1 text-[12px] leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pt.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Source & Code Snippet */}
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
                    {aspect.file}
                  </span>
                </div>
                <pre
                  className="font-mono-num max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <code className="block whitespace-pre-wrap break-words">{aspect.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
