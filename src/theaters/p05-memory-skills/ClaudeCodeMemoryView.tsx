import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { ClaudeCodeMemorySvg } from './ClaudeCodeMemorySvg';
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
    id: 'closed-memory',
    order: 1,
    label: '01 · 四类封闭记忆与目录安全',
    title: '只记无法从代码和 Git 推导的元信息，严格归入四类并防恶意仓库越权写目录',
    file: 'src/memdir/memoryTypes.ts · src/memdir/paths.ts:163-200',
    summary:
      'Claude Code 内置了一套轻量级本地 Markdown 记忆系统，但绝不把所有对话都存下来——核心铁律是“凡是读当前代码或查 Git 就能确认的事实一律不存”，避免代码一改记忆就过时误导。',
    keyPoints: [
      {
        heading: '封闭四类记忆（Closed Taxonomy）与结构约束',
        body: '所有记忆必须归入 user（身份偏好）、feedback（行为纠正与正面肯定，要求写清 Why 和适用场景）、project（项目进展与决策，强制把“周四”这类相对日期转成绝对日期）、reference（外部系统位置）四类。只记纠正不记肯定会让模型下次偏离你原本满意的做法；记下 Why 则能让模型在边界情况下灵活判断。',
      },
      {
        heading: '三级路径唯独排除 projectSettings + Worktree 共享',
        body: '记忆目录默认落在 ~/.claude/projects/{git-root}/memory/，靠 findCanonicalGitRoot() 让同一仓库的多个 Git Worktree 共享记忆不孤岛化。自定义路径故意不读仓库自带的 projectSettings，防止恶意仓库把目录指到 ~/.ssh 骗取写入权限；开机预创建目录并告知模型直接写，省掉反复 ls/mkdir 的无效回合。',
      },
    ],
    codeSnippet:
      'type: user | feedback(Why + How) | project(绝对日期) | reference // 排除 projectSettings 防路径投毒',
  },
  {
    id: 'memory-index',
    order: 2,
    label: '02 · MEMORY.md 索引与双层截断',
    title: '开机必载的轻量目录索引，靠“200 行 + 25KB”双截断防异常长行撑爆窗口',
    file: 'src/memdir/memdir.ts:35-84 · src/utils/claudemd.ts',
    summary:
      'MEMORY.md 只当目录索引、不当正文容器：每条记忆独立存成带 YAML frontmatter 的 Markdown 文件，MEMORY.md 里只留一行链接和简介。',
    keyPoints: [
      {
        heading: '与 CLAUDE.md 互补，同批进入开局上下文',
        body: 'CLAUDE.md 由人维护、存“这个项目有什么规范”；MEMORY.md 由 Agent 自动维护、存“和这位开发者协作要注意什么”。每次启动通过 getClaudeMds() 与 CLAUDE.md 同批加载，行为指令则放在系统提示词里。',
      },
      {
        heading: '200 行 + 25KB 双层截断，带修复指引',
        body: 'truncateEntrypointContent() 先按 200 行截断应对正常增长，再按 25,000 字节在换行处二次截断，专门防住“行数没超 200、但单行塞了近 200KB 正文”的极端异常。截断警告不仅告知超限，还会明确提示模型把详情移到独立主题文件里。',
      },
    ],
    codeSnippet:
      'MAX_ENTRYPOINT_LINES = 200; MAX_ENTRYPOINT_BYTES = 25_000 // 截断在换行边界并附修复提示',
  },
  {
    id: 'semantic-recall',
    order: 3,
    label: '03 · 单次扫描与 Sonnet 语义召回',
    title: '只读每个文件前 30 行元数据，后台异步请 Sonnet 挑出最多 5 条相关记忆',
    file: 'src/memdir/memoryScan.ts:21-73 · findRelevantMemories.ts:21-60',
    summary:
      '关键词匹配经常漏掉同义表达（例如问“部署流程”却错过标题为“CI/CD 注意事项”的记忆）。Claude Code 改用 Sonnet 做语义筛选，同时靠异步预取把延迟完全藏起来。',
    keyPoints: [
      {
        heading: '单次遍历（read-then-sort）系统调用减半',
        body: 'scanMemoryFiles() 不走“先 stat 排序、再二次 read”的老路，而是一次并行读取所有 .md 文件的前 30 行（FRONTMATTER_MAX_LINES = 30，顺带拿到 mtime），再按修改时间倒序保留最新 200 个文件生成清单。',
      },
      {
        heading: '预过滤 + 噪声剔除 + 异步预取隐藏延迟',
        body: '调 Sonnet 之前先用 alreadySurfaced 过滤掉本会话已展示过的记忆，防止浪费 5 个召回名额；同时传入 recentTools 提示模型跳过正在使用工具的普通参考文档，但仍保留针对该工具的警告和踩坑记录。整个 sideQuery() 在主模型生成回复的同时后台异步预取，不增加用户等待时间。',
      },
    ],
    codeSnippet:
      'scanMemoryFiles(前 30 行, 最新 200) → 过滤 alreadySurfaced → Sonnet sideQuery(最多 5 条)',
  },
  {
    id: 'freshness-extract',
    order: 4,
    label: '04 · 新鲜度告警与后台记忆提取',
    title: '给老记忆贴上“几天前”的过时提醒防盲信，回合结束后在后台自动提炼新记忆',
    file: 'src/memdir/memoryAge.ts:17-50 · src/services/extractMemories/extractMemories.ts:120-508',
    summary:
      '记忆最大的隐患是“时间一长就过时”，另一个痛点是“用户不想每次都手动叮嘱记住”。这一步同时解决防盲信和自动沉淀两件事。',
    keyPoints: [
      {
        heading: '人类可读年龄 + 过时警告 + 核验再断言',
        body: '大模型不擅长算 ISO 日期差，memoryAge.ts 直接把修改时间换成 today / yesterday / "47 days ago"；超过 1 天的记忆注入新鲜度警告，TRUSTING_RECALL 规则强制要求模型在断言文件或函数存在前先用 Glob/Grep 核验（实测直接把相关评测通过率从 0/2 拉到 3/3）。用户说“忽略某条记忆”时则视为不存在。',
      },
      {
        heading: 'Stop Hook 派生共享缓存代理，最小权限防冲突',
        body: '对话回合结束后，如果主 Agent 本轮没主动写过记忆（hasMemoryWritesSince 互斥跳过），系统通过 runForkedAgent() 共享父级前缀缓存派发后台提取代理，通常 2 轮完成（第 1 轮并行读，第 2 轮并行写），工具权限死锁在“只读 + 仅限写记忆目录”。若上次还没跑完又来新回合，用 pendingContext 暂存等结束后补跑，避免并发写乱。此外还支持团队共享目录（TEAMMEM）、子 Agent 按类型独立记忆以及 KAIROS 按日追加日志。',
      },
    ],
    codeSnippet:
      'memoryAge(>1d → 过时警告) · StopHook → runForkedAgent(共享缓存, 仅写 memoryDir, pendingContext 防重)',
  },
  {
    id: 'skill-discovery',
    order: 5,
    label: '05 · 五源懒加载与 1% 预算目录',
    title: '启动只读 Frontmatter，按上下文 1% 预算增量注入技能目录且内置永不截断',
    file: 'src/commands.ts · src/skills/loadSkillsDir.ts:100 · src/utils/attachments.ts',
    summary:
      '把几十份上千字的技能手册在开局全塞进系统提示词，既烧 Token 又拖慢首轮。Claude Code 坚持“发现靠极简目录，执行再按需读正文”。',
    keyPoints: [
      {
        heading: '五类来源按优先级合并，内置不可被覆盖',
        body: '按“内置（bundled）> 文件系统（managed / user / project）> 工作流脚本 > 插件 > MCP 远程技能”顺序合并，同名时命中第一条，因此项目目录无法覆盖内置核心技能；文件系统技能通过 realpath() 解析符号链接去重。启动时只读 name、description、when_to_use 等元数据，并支持按 paths 规则只在对应目录下显示。',
      },
      {
        heading: '增量目录注入 + 窗口 1% 三阶段预算分配',
        body: '技能目录通过 <system-reminder> 附件动态发给模型，用 sentSkillNames 按 agentId 记录已发清单只传增量。总预算为上下文窗口的 1%（200K 窗口约 8KB，单条描述上限 250 字符）：超限时优先保住内置技能完整描述，其余技能均分剩余额度，极端情况下退化为仅列名称。好的 when_to_use 写法需同时给出“何时触发”和“何时不要触发”。',
      },
    ],
    codeSnippet:
      'bundled > fs > workflow > plugin > mcp // 仅读 frontmatter · 预算 = 窗口 1%（内置永不截断）',
  },
  {
    id: 'skill-preprocess',
    order: 6,
    label: '06 · 提示词预处理与白名单安全',
    title: '静态 Markdown 经四步预处理变活提示词，远程 MCP 技能严禁执行内联 Shell',
    file: 'src/skills/loadSkillsDir.ts:344-374 · src/skills/bundledSkills.ts:164-186 · SkillTool.ts',
    summary:
      '技能正文被选中后不会原样丢给模型，而是先跑完一条多阶段预处理流水线，并按来源信任等级套上严格的白名单安全护栏。',
    keyPoints: [
      {
        heading: '四步提示词预处理管道',
        body: '依次完成：① 插入技能根目录前缀便于引用附带模板；② 替换 $ARGUMENTS、命名参数（如 $file）与位置参数（$0）；③ 替换 ${CLAUDE_SKILL_DIR} 与 ${CLAUDE_SESSION_ID} 环境变量；④ 对本地技能并行执行嵌入的 !`shell` 动态命令，把最新 git 分支或提交记录直接填进正文。',
      },
      {
        heading: '白名单属性自动放行 + 远程 MCP 显式禁 Shell',
        body: 'SkillTool 靠 SAFE_SKILL_PROPERTIES 白名单判断能否免确认自动执行——未来哪怕新增高危属性，不在白名单内默认必须审批，比黑名单更前向安全。远程 MCP 技能按不可信处理，代码显式写死 if (loadedFrom !== "mcp") 跳过内联 Shell 与本地路径替换；内置技能提取附带资源文件时则使用 O_NOFOLLOW | O_EXCL 和随机 nonce 目录防符号链接攻击。',
      },
    ],
    codeSnippet:
      '目录前缀 → 参数替换 → 环境变量 → if (loadedFrom !== "mcp") 执行 !`shell` // SAFE_SKILL_PROPERTIES 白名单',
  },
  {
    id: 'skill-exec',
    order: 7,
    label: '07 · 双入口执行：Inline 与 Fork',
    title: '人敲 /name 与模型调 SkillTool 汇合同一路径，支持共享上下文或隔离子代理',
    file: 'packages/builtin-tools/src/tools/SkillTool/SkillTool.ts',
    summary:
      '与只能靠人记命令名的传统斜杠命令不同，Claude Code 的技能既能人手动触发，也能由模型识别意图后自动调用，且提供 Inline 和 Fork 两种隔离档位。',
    keyPoints: [
      {
        heading: 'Inline 模式：共享主对话 + contextModifier 动态调参',
        body: '默认将预处理好的技能正文直接注入当前对话，方便引用先前讨论。更关键的是可返回 contextModifier，顺带把技能声明的 allowed-tools、model 覆盖或 effort 思考深度应用到后续回合（还能挂载不覆盖全局策略的技能级 Hook）。',
      },
      {
        heading: 'Fork 模式：独立上下文、模型隔离与工具边界',
        body: '设为 context: fork 时，通过 runAgent() 派生独立子代理跑完所有工具调用，只把最终结果文本带回主对话——适合跑完整测试套件或用轻量模型快速扫描，不污染主上下文。需要注意 allowed-tools 主要是减少确认弹窗而非排他白名单，若要强制只读还需配合子代理工具配置、权限规则与沙箱。',
      },
    ],
    codeSnippet:
      '用户 /name & 模型 SkillTool → inline(processPromptSlashCommand + contextModifier) | fork(runAgent)',
  },
  {
    id: 'skill-recovery',
    order: 8,
    label: '08 · 压缩后恢复与代理隔离',
    title: '长对话触发压缩时按最近使用优先回注已激活技能，按 agentId 隔离不串台',
    file: 'src/bootstrap/state.ts · src/services/compact/compact.ts:133-134, 1546-1580',
    summary:
      '第 2 章提到全量压缩会把早期注入的技能正文摘要掉，如果不补救，长对话跑到第 50 轮就会忘记第 5 轮加载的规范。',
    keyPoints: [
      {
        heading: '最近调用优先 + 头部保留预算恢复',
        body: '每次调用技能都会通过 addInvokedSkill() 记录完整内容、时间与所属 agentId。压缩后，createSkillAttachmentIfNeeded() 按 invokedAt 降序优先恢复最近用过的技能：单技能上限 5,000 Token（超长时保留头部操作指令、截断尾部），总预算上限 25,000 Token，超出的最老技能自然淘汰。',
      },
      {
        heading: '按 agentId 严格隔离，结束即清理',
        body: '子代理里调用过的技能不会泄漏到父代理的压缩恢复列表里，反之亦然；Fork 子代理执行完毕后立即调用 clearInvokedSkillsForAgent(agentId) 清理状态，保证恢复精准干净。',
      },
    ],
    codeSnippet:
      'POST_COMPACT_MAX_TOKENS_PER_SKILL = 5_000; POST_COMPACT_SKILLS_TOKEN_BUDGET = 25_000 // 按 agentId 隔离',
  },
];

const ARCHITECTURE_OVERVIEW = {
  headline: '内置轻量文件记忆双闭环 + 渐进式双模式技能系统',
  summary:
    'Claude Code 把“跨会话记住这个人”和“把高频流程做成可复用技能”都直接做进了产品内核：记忆坚持轻量 Markdown、四类封闭分类和语义预取召回，技能坚持懒加载目录、白名单安全以及 Inline / Fork 双执行模式。',
  pillars: [
    {
      index: '01',
      title: '轻量文件记忆：只记不可推导的元信息',
      detail:
        '把记忆严格收口在 user / feedback / project / reference 四类 Markdown 里，靠 MEMORY.md（200 行 / 25KB 双截断）做入口索引、Sonnet 异步预取最多 5 条并附带新鲜度警告，回合结束再派共享缓存子代理自动提炼。',
    },
    {
      index: '02',
      title: '技能渐进式披露：发现轻、执行全、隔离严',
      detail:
        '启动只读 frontmatter，按窗口 1% 预算通过 <system-reminder> 增量披露（内置技能永不截断）；支持用户 /name 与模型 SkillTool 双入口，按需选择 Inline（带 contextModifier）或 Fork 独立子代理。',
    },
    {
      index: '03',
      title: '纵深安全与长会话防遗忘',
      detail:
        '记忆目录排除了仓库自带的 projectSettings 防路径投毒，远程 MCP 技能显式禁用内联 Shell，技能权限走前向白名单；触发全量压缩后还按 agentId 自动回注最近激活的技能（25K 预算）。',
    },
  ],
  sourceFiles: [
    'src/memdir/memdir.ts',
    'src/memdir/findRelevantMemories.ts',
    'src/services/extractMemories/extractMemories.ts',
    'src/skills/loadSkillsDir.ts',
    'builtin-tools/.../SkillTool.ts',
  ],
};

export function ClaudeCodeMemoryView() {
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
            <ClaudeCodeMemorySvg
              isVisible={isVisible}
              isCurrent={isCurrent}
              onSelectNode={handleSelectNode}
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="后台写回 / 注入"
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
              <div className="min-w-0 flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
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
