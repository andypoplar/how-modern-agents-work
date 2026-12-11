import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ClaudeCodePatternSvg, type ClaudeCodePatternId } from './ClaudeCodePatternSvgs';
import { DeepSeekPatternSvg, type DeepSeekPatternId } from './DeepSeekPatternSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface ComparisonScenario {
  id: string;
  code: string;
  label: string;
  question: string;
  ccPatternId: ClaudeCodePatternId;
  ccName: string;
  ccBrief: string;
  ccTakeaway: string;
  dshPatternId: DeepSeekPatternId;
  dshName: string;
  dshBrief: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const SCENARIOS: ComparisonScenario[] = [
  {
    id: 'single-delegation',
    code: '01',
    label: '单兵委派与 Fork 缓存',
    question: '怎么隔离单次脏活噪声，或在延续长对话时复用父级热缓存？',
    ccPatternId: 'subagent-fork',
    ccName: '子 Agent / Fork',
    ccBrief: '内建三角色 + 四层过滤 + Fork 统一占位块 + Worktree 物理隔离',
    ccTakeaway:
      '靠内建 Explore（Haiku + omitClaudeMd）/ Plan / general-purpose 与四层工具过滤控权限；Fork 复用已渲染系统提示词字节与统一占位 tool_result 让多子代理共享热缓存；并行写代码靠 isolation: "worktree" 物理防撞车。',
    dshPatternId: 'tree-subagent',
    dshName: '树形子代理',
    dshBrief: 'spawn / fork 分流 + 满额即拒防死锁 + 事件日志单点冷恢复',
    dshTakeaway:
      'fork 严格截断在父级上一个已完成轮次且禁止换 agentPreset，保证前缀逐字节一致；用 maxDepth(1) + 共享 8 槽满额直返 ACTIVATION_LIMIT_REACHED 绝不排队杜绝环形死锁；完工释放槽位进入冷态，发信可原地复活甚至冷态换模。',
    whenToChoose:
      '强调单机终端开箱即用与物理目录防写冲突，选 Claude Code 路线；强调多层树容量防死锁与长周期低内存冷恢复，选 DeepSeek 路线。',
  },
  {
    id: 'orchestration-vs-bridge',
    code: '02',
    label: '中心编排 vs 跨生态桥接',
    question: '当单个模型扛不住复杂任务时，是做纯编排协调器，还是跨生态委派外部 Agent？',
    ccPatternId: 'coordinator',
    ccName: '协调器模式',
    ccBrief: '硬剥离读写工具，强制消化综合精确行号再下发实施与验证',
    ccTakeaway:
      '聚焦自家生态的纵深编排质量：硬剥离 Read / Edit / Bash 迫使主模型专注拆解与综合，严禁写 "based on your findings"，并用 Continue vs Spawn 决策防止错误上下文锚定，靠 Scratchpad 传递原始研究发现。',
    dshPatternId: 'external-bridge',
    dshName: '跨生态外部桥接',
    dshBrief: '统一 ctx.subagents 插座，直连真实 Claude Code 与 Codex',
    dshTakeaway:
      '聚焦平台开放性：一套三角 Seam 接口挂接 6 种进程内外后端，不仅能跑自有代理，还能通过官方 SDK / 协议直接把活派给真实 Claude Code、Codex 或远端 ACP 代理，统一纳入 8 槽池与收件箱管理。',
    whenToChoose:
      '单一模型生态内追求端到端交付质量与严格角色分工，选 Coordinator；需要在统一平台中混排多种异构 Agent 工具链，选跨生态 Seam 桥接。',
  },
  {
    id: 'team-collaboration',
    code: '03',
    label: '对等团队与防写冲突',
    question: '多名队友同时拆解、抢单并改同一个仓库，怎么防并发覆盖与跨会话越权？',
    ccPatternId: 'agent-teams',
    ccName: 'Agent Teams 团队',
    ccBrief: '一任务一 JSON 双锁 + 四层寻址 + 外部会话不具用户授权效力',
    ccTakeaway:
      'Team = TaskList，每个任务独立 JSON 文件配任务/目录双锁与 .highwatermark 防 ID 复用；SendMessage 覆盖队友到跨机 bridge 四层距离，明确平级会话不具备用户授权效力，防止越权洗白，跨机发信设不可被 bypassPermissions 绕过的 safetyCheck。',
    dshPatternId: 'agent-team',
    dshName: '共享任务板团队',
    dshBrief: 'Promise 串行链 + expectedRevision CAS 双锁 + writeScopes 软预警',
    dshTakeaway:
      '默认共享同一工作目录以省去分支合并开销，靠 journal.transact 串行链加 expectedRevision 乐观锁（CAS）双保险防抢单覆盖，blockedBy 未完硬拦并自动查环，靠 writeScopes 路径重叠预警实现轻量化软协同。',
    whenToChoose:
      '需要跨进程/跨机器通信且极度重视防跨会话提示注入，选 Agent Teams 安全模型；同进程内追求低摩擦共享任务板与可回放状态，选双锁 CAS 任务板。',
  },
  {
    id: 'script-workflows',
    code: '04',
    label: '脚本驱动大规模并发',
    question: '面对几十到几百个文件或候选的批量任务，怎么摆脱“模型一轮轮临场调度”？',
    ccPatternId: 'dynamic-workflows',
    ccName: '动态脚本工作流',
    ccBrief: '确定性 JS + pipeline 无屏障 + StructuredOutput + Journal 哈希续跑',
    ccTakeaway:
      '把协调器换成确定性 JS 脚本（禁 Date.now / Math.random），主推无屏障 pipeline() 压缩总耗时；传 schema 自动注入 StructuredOutput 强校验结构化输出；靠 journal.jsonl 按内容哈希断点续跑，并配并发、4096/1000 上限与 budget 硬预算。',
    dshPatternId: 'workflow-ptc',
    dshName: 'PTC 代码工作流',
    dshBrief: '复用 PTC 沙箱底座 + 5 个编排原语 + 单点失败返回 null 隔离',
    dshTakeaway:
      '直接复用 ptc-runtime-node 独立 OS 沙箱底座，提供 agent / parallel（上限 4096） / pipeline / phase / log 原语；同样支持 Schema 校验与总上限 1000 子代理，并用 ctx.tools.guard() 在交完结构化结果后封死多余副作用。',
    whenToChoose:
      '两家在大规模并发派发上高度共识——确定性控制流归脚本、复杂判断归叶子子代理；超长程百级代理迁移特别需要 Claude Code 的内容哈希断点续跑。',
  },
  {
    id: 'autonomy-schedule',
    code: '05',
    label: '无人值守自治与定时',
    question: '如何让 Agent 脱离终端与人工值守跑通宵、定时巡检，同时绝不失控烧费？',
    ccPatternId: 'autonomy-fleet',
    ccName: '自治与后台舰队',
    ccBrief: '/goal 独立无工具裁判 + /loop 定时 + /bg 本地 Daemon 监管舰队',
    ccTakeaway:
      '三个独立维度：/goal 靠 Stop Hook 无工具裁判（JSON Schema + impossible 刹车）客观验达成；/loop 走 7 天会话 Cron 或 Monitor + 1200s+ 兜底唤醒；/bg 配本地按需 Daemon 监管脱终端常驻舰队并自动提交 draft PR（严禁直推 main）。',
    dshPatternId: 'inbox-autonomy',
    dshName: '收件箱自治与定时',
    dshBrief: '5 个独立插件包汇入收件箱 · 重启默认关续行 · 定时漏跑仅补 1 次',
    dshTakeaway:
      '将 plan-mode 软引导、会话隔离 ctx.jobs、goal-round-driver（主子全空闲续推，重启/fork 默认关闭防空烧）以及 Host 级 Schedule（关机漏跑仅补最近 1 次防雪崩、expectedUpdatedAt 乐观锁）统一汇入事件溯源收件箱，天然复用冷恢复。',
    whenToChoose:
      '看重客观验收与多终端后台进程守护，参考 /goal 独立裁判与 /bg 舰队；做平台底座看重极端异常下的成本防线，务必吸收重启默认关续行与漏跑仅补 1 次。',
  },
];

export function DualComparisonView() {
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const scenario = activeScenarioId
    ? SCENARIOS.find((s) => s.id === activeScenarioId) ?? null
    : null;

  const handleToggle = (id: string) => {
    setActiveScenarioId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full space-y-5">
      {/* Scenario Pill Switcher (None selected by default) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {SCENARIOS.map((item) => {
            const selected = item.id === activeScenarioId;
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

        {scenario && (
          <button
            type="button"
            onClick={() => setActiveScenarioId(null)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>返回 5 模式全景</span>
          </button>
        )}
      </div>

      {/* Default View: 5-Mode Panoramic Matrix (No scenario pre-selected) */}
      {!scenario ? (
        <motion.div
          key="panorama"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="surface-outer space-y-3 p-5 md:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                五大协作模式全景对照
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                多 Agent 不是一条单向流水线，而是按任务复杂度选用的 5 类并列模式——点击任意一行直接同屏对比两家拓扑图
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScenarioId(item.id)}
                className="group grid w-full grid-cols-1 items-center gap-3 rounded-2xl p-4 text-left transition-colors lg:grid-cols-12"
                style={{ backgroundColor: 'var(--color-bg-nested)' }}
              >
                {/* Scenario Title */}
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

                {/* Claude Code Column */}
                <div
                  className="rounded-xl px-3.5 py-2.5 lg:col-span-4"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--color-brand-claude)' }}
                    >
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

                {/* DeepSeek Harness Column */}
                <div
                  className="rounded-xl px-3.5 py-2.5 lg:col-span-4"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--color-brand-deepseek)' }}
                    >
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

                {/* Action indicator */}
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
        </motion.div>
      ) : (
        /* Focused Side-by-Side Scenario Topology Comparison */
        <motion.div
          key={scenario.id}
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
                  Claude Code · {scenario.ccName}
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  场景 {scenario.code}
                </span>
              </div>

              <div className="flex items-center justify-center lg:h-[450px]">
                <ClaudeCodePatternSvg
                  patternId={scenario.ccPatternId}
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
                  DeepSeek Harness · {scenario.dshName}
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  场景 {scenario.code}
                </span>
              </div>

              <div className="flex items-center justify-center lg:h-[450px]">
                <DeepSeekPatternSvg
                  patternId={scenario.dshPatternId}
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
                  Claude Code · {scenario.ccName}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={scenario.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {scenario.dshName}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={scenario.dshTakeaway} />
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
              <GlossaryText text={scenario.whenToChoose} />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
