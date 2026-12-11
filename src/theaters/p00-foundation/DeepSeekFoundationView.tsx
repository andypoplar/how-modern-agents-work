import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DeepSeekFoundationSvg,
  type DeepSeekFoundationAspectId,
} from './DeepSeekFoundationSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

interface InsightCard {
  tag: string;
  heading: string;
  body: string;
}

export interface DeepSeekFoundationAspectSpec {
  id: DeepSeekFoundationAspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  insights: InsightCard[];
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_FOUNDATION_ASPECTS: DeepSeekFoundationAspectSpec[] = [
  {
    id: 'cordis-microkernel',
    code: '01',
    shortLabel: '一切皆插件，卸载零残留',
    title: '没有写死的固定核心，连主循环都能当插件换掉',
    lead: 'DeepSeek Harness 把模型、工具、存储乃至主循环（默认是 ReAct 插件，也可换成 Plan-and-Execute 等循环）全都做成平等插件；框架自动管理启停，卸载时把注册过的东西全删干净。',
    insights: [
      {
        tag: '为什么这么设计',
        heading: '代码规模变大后，靠插件边界防止互相踩踏',
        body: '底座要同时服务多端产品、几十个团队和外部定制。把核心写死迟早改不动；拆成插件按依赖自动衔接后，想换模型、存储甚至主循环都不用动别处代码。',
      },
      {
        tag: '热插拔怎么不留垃圾',
        heading: '装上时框架记账，关掉时原样自动撤回',
        body: '一个插件启动时注册的工具、事件监听和提示词都会被框架记录下来；一旦关闭、重载或启动出错，框架立刻把它们全部撤掉，不重启也能安全热更新。',
      },
      {
        tag: '边界与代价',
        heading: '前期架构复杂度和学习门槛明显高于单体',
        body: '每个插件都必须写好清理逻辑并声明依赖关系；如果团队只想几周内上线一个单一形态的垂直工具，这套底座前期成本偏高。',
      },
    ],
    sourceDetails: [
      {
        heading: 'Cordis 微内核与 7 大主干服务',
        detail:
          '底层采用开源框架 Cordis（论文《A Programming Paradigm for Spatiotemporal Composability》）：ctx.sessions、ctx.systemPrompt、ctx.tools、ctx.agents、ctx.agentLoop、ctx.llm 全是普通插件，通过 inject 声明依赖由框架自动按依赖就绪顺序激活。',
      },
      {
        heading: 'Fiber 可逆副作用（ctx.effect）与作用域隔离',
        detail:
          '所有注册经 ctx.effect() / ctx.on() 绑定到当前 Fiber，卸载时逆序执行 disposer 彻底撤销；agent-loop 卸载还会优雅取消并等待在途任务收尾。packages/core/scope 支持单 Agent 作用域隔离，extensions/ 支持运行期动态挂卸插件。',
      },
    ],
    file: 'vendor/cordis/ · packages/core/agent-loop/src/index.ts · packages/core/scope/',
    codeSnippet:
      'inject = ["tools", "llm", "sessions"] // ctx.effect() binds every registration to Fiber teardown',
  },
  {
    id: 'profile-bundle-patch',
    code: '02',
    shortLabel: '分层配置，一套内核跑多端',
    title: '不改上游源码，靠四层配置拼出五种客户端',
    lead: '系统不是靠代码里的 if/else 拼出来的，而是启动时把四层 YAML 配置逐级叠加，一套内核直接交付网页、桌面、命令行和双语 SDK。',
    insights: [
      {
        tag: '为什么这么设计',
        heading: '杜绝各端各写一套代码，也避免定制方拉分支改源码',
        body: '如果 Web、桌面和 SDK 各维护一套主循环，很快同一句话在不同端就会跑出不同结果；企业靠 fork 改源码，上游一升级就合并冲突不断。',
      },
      {
        tag: '定制怎么落地',
        heading: '一份补丁文件就能定向替换任意内置插件',
        body: '先用命令把当前生效的完整插件清单打出来，再写一份简短的补丁配置，按条目编号就能把里面的模型路由、存储或审批逻辑整块换掉。',
      },
      {
        tag: '边界与代价',
        heading: '多了一层配置装配与跨端通信链路',
        body: '除了写业务代码，还得维护多套端配置、配置校验和跨端 RPC；排查“为什么某个插件没生效”时，需要先检查叠加后的最终配置清单。',
      },
    ],
    sourceDetails: [
      {
        heading: '四层叠加顺序（Bundle → Profile → Home → --patch）',
        detail:
          '从空列表依次叠加：dsh-base 与对应端组合包 → Profile 目录下的 cordis.patch.yml → 用户 Home 全局 patch → 命令行 --patch。内置 web、headless、sdk、sdk-minimal（独立极简包）与 acp 五套模板。',
      },
      {
        heading: '多端宿主共享内核与 CI 入口检查',
        detail:
          'Electron 桌面端直接跑共享 CLI runner，Python SDK wheel 内置同版本 dsh 运行时后台启动 sdk profile，跨端通信走自研 Typert 强类型 RPC；verify-application-entrypoints 禁止任何绕过 dsh 启动器的脚本。',
      },
    ],
    file: 'docs/architecture.zh.md · packages/boot/app-boot/ · packages/bundle/',
    codeSnippet:
      'dsh --profile <web|headless|sdk|sdk-minimal|acp> [--patch custom.yml] [--dump-config]',
  },
  {
    id: 'capability-seam',
    code: '03',
    shortLabel: '接口解耦，换后端不改工具',
    title: '把工具和运行环境拆开，换配置就能整体迁到远端',
    lead: '强制把每项能力拆成「上层工具 / 中间接口 / 底层环境」三层，让同一套文件与终端工具能无缝切换本机、沙箱或远端 SSH。',
    insights: [
      {
        tag: '为什么这么设计',
        heading: '避免文件、Shell 工具和本机环境焊死在一起',
        body: '如果工具代码里直接读写本机磁盘和执行本地命令，一旦业务要求改去容器沙箱或远端 SSH 服务器上跑，所有工具就得全部重写一遍。',
      },
      {
        tag: '实际威力在哪',
        heading: '换一个底层实现，文件、Bash、终端和 LSP 一起迁走',
        body: '因为上层工具只调标准接口，而且文件与进程共用同一运行环境；只要把配置里的本机后端换成 SSH，整套工具一行代码不改就能操作远端服务器。',
      },
      {
        tag: '边界与代价',
        heading: '加一项基础能力必须三层配套设计',
        body: '不能随手写个直连本地 API 的工具了事，包数量和接口定义明显增加；只有在明确需要跨本机、沙箱与远端复用时，这笔前期投入最值。',
      },
    ],
    sourceDetails: [
      {
        heading: 'Capability Seam 三角色约束（Definition / Provider / Consumer）',
        detail:
          '拆成只声明接口的 Service Definition（如 packages/fs/fs）、具体实现的 Service Provider（如 fs-local、packages/ssh/）与面向模型的 Consumer 工具。硬规则：扩展插件只依赖 Definition，绝不依赖具体 Provider。',
      },
      {
        heading: '配合能力事件零侵入叠加安全策略',
        detail:
          '比如“编辑文件前必须先读取”直接作为旁路插件监听 fs/* 事件，既不用改主循环，也不用改本地或远端文件系统代码。',
      },
    ],
    file: 'docs/architecture.zh.md · docs/capability-seams.zh.md · packages/environment/',
    codeSnippet:
      'Seam = Definition(ctx.fs / ctx.subprocess) ← Provider(local | sandbox | ssh) ← Consumer(tools)',
  },
  {
    id: 'event-sourced-log',
    code: '04',
    shortLabel: '事件溯源，模型所见即日志',
    title: '只追加日志是唯一真源，一切界面与历史靠它重算',
    lead: '严守一条铁律：送给模型的任何内容都必须先记入只追加日志，前端展示、崩溃恢复和离线测试全从这份日志直接算出来。',
    insights: [
      {
        tag: '为什么这么设计',
        heading: '根治多端不同步、进程崩溃丢进度和线上难复现',
        body: '状态如果散落在内存数组、前端组件和各种缓存里，一重启或多端同开就会错乱；以只追加日志为唯一事实源，恢复、分叉和审计天然完全一致。',
      },
      {
        tag: '排障和干净历史怎么兼得',
        heading: '成功的回复进模型历史，失败重试单独记账',
        body: '正常对话流照常实时展示，落盘时只有成功结果进入发给模型的历史；报错、取消或重试会单独记一条排障记录，既保留现场又不污染模型上下文。',
      },
      {
        tag: '边界与代价',
        heading: '新增持久状态必须严格守格式兼容，开发更克制',
        body: '不能随手往内存对象里加字段了事——跨重启数据都要定义正式事件类型，并受结构校验和旧版迁移链约束，迭代不如内存直改那么随性。',
      },
    ],
    sourceDetails: [
      {
        heading: 'Model-visible ⟺ logged 与纯函数投影',
        detail:
          'deriveMessages() 从只追加 .jsonl[.zstd] 日志重算出模型输入历史；ctx.sessionProjections 折叠出前端卡片、收件箱和模型选择状态；失败与取消记为 assistant/attempt（不进入模型历史）。',
      },
      {
        heading: 'v0 → v4 邻接无损迁移与显式契约纪律',
        detail:
          '已提交的旧版会话文件只读保留，每个迁移包只管相邻两代 vN → vN+1 单步升级；同时在包边界执行显式 resolve(request): Spec、dsh-brand 强类型 ID 与 16 位结构哈希校验守住 435 个包的长期兼容。',
      },
    ],
    file: 'packages/core/session/ · packages/session/ · docs/architecture.zh.md',
    codeSnippet:
      'deriveMessages(appendOnlyLog) + assistant/attempt(audit only) + v0→v4 adjacent migrations',
  },
];

export function DeepSeekFoundationView() {
  const [activeId, setActiveId] = useState<DeepSeekFoundationAspectId>('cordis-microkernel');
  const activeIdx = DEEPSEEK_FOUNDATION_ASPECTS.findIndex((a) => a.id === activeId);
  const spec = DEEPSEEK_FOUNDATION_ASPECTS[activeIdx] ?? DEEPSEEK_FOUNDATION_ASPECTS[0];

  const handleStep = (delta: number) => {
    const nextIdx =
      (activeIdx + delta + DEEPSEEK_FOUNDATION_ASPECTS.length) % DEEPSEEK_FOUNDATION_ASPECTS.length;
    setActiveId(DEEPSEEK_FOUNDATION_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {DEEPSEEK_FOUNDATION_ASPECTS.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-brand-deepseek)' : 'var(--color-bg-surface)',
                  color: selected ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-80">{item.code}</span>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="上一个维度"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1.5 font-mono-num text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {DEEPSEEK_FOUNDATION_ASPECTS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一个维度"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="surface-outer flex flex-col p-4 sm:p-5 lg:col-span-7 lg:h-[640px]">
          <motion.div
            key={spec.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-0 flex-1 items-center justify-center"
          >
            <DeepSeekFoundationSvg aspectId={spec.id} />
          </motion.div>
        </div>

        <motion.div
          key={spec.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col px-2 py-1 lg:col-span-5 lg:h-[640px] lg:overflow-y-auto lg:px-3"
        >
          <h3 className="text-lg font-bold leading-snug tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {spec.title}
          </h3>

          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <GlossaryText text={spec.lead} />
          </p>

          {/* Non-repetitive "Why / How / Tradeoff" insight cards */}
          <div className="mt-4 space-y-2.5">
            {spec.insights.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl px-4 py-3"
                style={{ backgroundColor: 'var(--color-bg-surface)' }}
              >
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
                  }}
                >
                  {item.tag}
                </span>
                <h4 className="mt-1.5 text-[13px] font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                  {item.heading}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={item.body} />
                </p>
              </div>
            ))}
          </div>

          {/* Progressive disclosure: source implementation details */}
          <div className="mt-3 pt-1">
            <SourceDetailsFold
              title="展开源码实现与出处"
              accentColor="var(--color-brand-deepseek)"
              items={spec.sourceDetails}
              file={spec.file}
              codeSnippet={spec.codeSnippet}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
