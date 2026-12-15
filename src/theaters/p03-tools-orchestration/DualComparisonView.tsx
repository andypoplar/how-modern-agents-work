import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  ClaudeCodeToolsAspectSvg,
  type ClaudeCodeToolsAspectId,
} from './ClaudeCodeToolsAspectSvgs';
import {
  DeepSeekToolsAspectSvg,
  type DeepSeekToolsAspectId,
} from './DeepSeekToolsAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface ComparisonAspect {
  id: string;
  code: string;
  label: string;
  question: string;
  ccAspectId: ClaudeCodeToolsAspectId;
  ccName: string;
  ccBrief: string;
  ccTakeaway: string;
  dshAspectId: DeepSeekToolsAspectId;
  dshName: string;
  dshBrief: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const ASPECTS: ComparisonAspect[] = [
  {
    id: 'pool-registry',
    code: '01',
    label: '工具池组装与热更新一致性',
    question: '几十上百个内置与外部工具怎么裁剪排序、控开局体积并防热更错配？',
    ccAspectId: 'pool-discovery',
    ccName: '静态裁剪 + 分区排序 + ToolSearch',
    ccBrief: 'Bun feature() 编译剔除 + 内置排前保缓存 + API 侧 defer_loading 展开',
    ccTakeaway:
      '把 60+ 工具收在集中清单里，先经 Bun 编译期 feature() 物理剔除内部工具，再做四层过滤；assembleToolPool() 采用“内置排前、MCP 排后”分区排序护住前缀缓存，配合 API 侧 defer_loading 与 ToolSearch 在末尾展开 tool_reference。',
    dshAspectId: 'registry-snapshot',
    dshName: 'Cordis 动态总台 + ToolStep 快照',
    dshBrief: '动态注册与 guidance 绑定 + restrict 只收不放 + === 引用快照',
    dshTakeaway:
      '工具往 Cordis 总台动态注册，按 Agent 挂 restrict 交集滤网（只收不放）与动态开关；每步发请求前拍一张 ToolStep 快照锁住对象引用，执行时用 === 严格校验，彻底防止插件热更新导致旧参数打到新逻辑上。',
    whenToChoose:
      '固定形态的 CLI 工具追求启动速度和简单直接，选编译期静态组装；需要插件热插拔、多 Agent 差异化裁剪的平台底座，选动态注册表加单步引用快照。',
  },
  {
    id: 'paradigm-concurrency',
    code: '02',
    label: '调用范式：流式原生 vs PTC 沙箱',
    question: '面对批量多文件扫描和重 I/O 任务，怎么打破“一轮一调工具”的延迟与 Token 瓶颈？',
    ccAspectId: 'streaming-concurrency',
    ccName: 'StreamingToolExecutor 流式提前并发',
    ccBrief: '闭合只读块立刻开跑藏掉 I/O · 遇写立独占屏障 · FIFO 按原序回传',
    ccTakeaway:
      '在原生 Function Calling 范式下，不等模型整轮说完，每收完一个只读 tool_use 块立刻并发启动，把几秒钟 I/O 隐藏进模型流式生成耗时里；遇写操作立独占屏障，Bash 失败级联取消兄弟调用，结果严格按 FIFO 原序回传。',
    dshAspectId: 'native-vs-ptc',
    dshName: '双根注册表 Native ↔ PTC 沙箱',
    dshBrief: 'setRoot() 一键切单入口 run_code + 沙箱 TS SDK + Scoped REPL 留变量',
    dshTakeaway:
      '通过 setRoot() 一键切到 PTC 根注册表，工具零改动变成独立 OS 沙箱里的 TS SDK：模型 1 轮写代码循环过滤几十个文件，百万字中间数据在沙箱内用完即释放，仅 inspect() 提纯结果进上下文；每次子调用经 IPC 回宿主过完整安检，同一沙箱还撑起 workflow-ptc。',
    whenToChoose:
      '步骤少、强探索的单机交互任务，流式提前并发延迟最低；涉及扫几十个文件、批量拉取外部 MCP 数据再汇总筛选时，PTC 能把多轮往返和巨量中间噪声一次压干。',
  },
  {
    id: 'pipeline-guards',
    code: '03',
    label: '执行流水线、审批与参数约束',
    question: '单次工具调用经过哪些安检关卡？前置钩子到底该不该允许修改参数？',
    ccAspectId: 'execution-pipeline',
    ccName: '8 步单次调用流水线（允许改参）',
    ccBrief: 'Hook 与 Bash 分类器并行 + 8 来源 deny 优先 + 三级输出上限 + UI 自渲染',
    ccTakeaway:
      '两阶段校验后，后台投机启动 Bash 分类器并与 PreToolUse Hook 并行，允许 Hook 或权限返回 updatedInput 改写参数；8 类来源按 deny > ask > allow 裁决；大结果按 50K 存盘 / 100K 单条 / 200K 聚合三级控体积，最后分走 PostToolUse / Failure 并由工具自带 UI.tsx 自渲染。',
    dshAspectId: 'batch-pipeline',
    dshName: '上限 10 并发池 + 三阶段 5 关（冻结参数）',
    dshBrief: '参数 deepFreeze 禁修改 + guard() 一票否决 + 仅 dispatch 并发重叠',
    dshTakeaway:
      '先等整步写入日志再进上限 10 滑动并发池与独占屏障；调用硬拆为 prepare → dispatch → complete，参数进门即 deepFreeze 只读冻结，禁止 pre-execute 修改参数以保审计回放 100% 一致；审批之后另设不可绕过的 ctx.tools.guard() 安全底线，后置质检还可对成功结果一票否决。',
    whenToChoose:
      '需要用户脚本灵活修正路径或注入默认参数时，可允许前置 Hook 改写输入；强调审计回放绝对一致且防止全自动免审模式越权时，必须冻结参数并加一票否决硬守卫。',
  },
  {
    id: 'seam-mcp',
    code: '04',
    label: '跨环境解耦与大规模 MCP 治理',
    question: '当工具要迁移到沙箱或远端 SSH 服务器，以及接入上百个外部 MCP 时怎么治理？',
    ccAspectId: 'mcp-isolation',
    ccName: '7 传输 MCP + 本机沙箱 / Worktree / CCR',
    ccBrief: 'OAuth PKCE 续期 + 25K 截断压图 + 直连本机叠加 OS 沙箱与远程会话',
    ccTakeaway:
      '支持 7 种传输（8 种服务端配置）、7 层作用域与 OAuth 2.0 自动续期，单次 MCP 输出超 25K Token 截断压图；工具直连本机 API 换取极致终端体验，靠 sandbox-exec / bwrap、Git Worktree 或整会话迁往远程云端（CCR）实现隔离。',
    dshAspectId: 'seam-mcp',
    dshName: '三层接口解耦零改动切 SSH + 加固 MCP',
    dshBrief: '接口/后端/工具三分（Seam 模式）+ 本地限定命名 + 宿主侧 on-demand + 凭据脱敏',
    dshTakeaway:
      '底层按接口/后端/工具三层解耦（Seam 模式），配置把 local Provider 换成 ssh 即可让全部文件与终端工具零改动切到远端主机，还能挂旁路插件加“先读再改”；MCP 强制本地限定命名防远程改名、宿主侧 on-demand 按需加载（不绑模型厂商）、退避重连与凭据 [redacted] 自动脱敏。',
    whenToChoose:
      '只做本机终端垂直产品可直连本机 API 降低抽象成本；要覆盖本地、容器沙箱与远端 SSH 的平台底座必须做三层接口解耦，且接入大规模 MCP 时命名隔离与凭据脱敏都是上线刚需。',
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

      {/* Default View: 4-Aspect Panorama Matrix */}
      {!aspect ? (
        <motion.div
          key="panorama"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="surface-outer space-y-3 p-5 md:p-6"
        >
          <div>
            <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              四大工具核心维度全景对照
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              把“注册组装、调用范式、执行流水线、跨环境与 MCP 治理”拆开看更通透——点击任意一行同屏对比两家专属结构图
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
                <ClaudeCodeToolsAspectSvg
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
                <DeepSeekToolsAspectSvg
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
