import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Code2, Compass, RotateCcw } from 'lucide-react';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface SidePosition {
  name: string;
  oneLiner: string;
  how: string;
  gain: string;
  cost: string;
  detail: string;
}

interface ComparisonAspect {
  id: string;
  code: string;
  label: string;
  question: string;
  coreDivergence: string;
  cc: SidePosition;
  dsh: SidePosition;
  whenToChoose: string;
}

const ASPECTS: ComparisonAspect[] = [
  {
    id: 'core-assembly',
    code: '01',
    label: '系统组织与扩展形态',
    question: '整套 Agent 运行时该怎么组织代码、怎么增减功能？',
    coreDivergence: '单体编译裁剪 vs 全插件微内核',
    cc: {
      name: '单体架构 + 编译期裁剪',
      oneLiner: '代码收在一套仓库，打包时按宏剔除未启用分支，零插件调度开销。',
      how: '主循环、内置工具、上下文压缩与自研终端 UI 全部放在同一仓库，通过编译期开关在构建阶段物理移除内部实验功能。',
      gain: '冷启动快、调用链直线可读、排障直接，没有运行时插件依赖排布和跨包抽象成本。',
      cost: '运行期无法热插拔替换主循环或核心存储，外部团队只能在预设扩展点做外围定制。',
      detail:
        '把主循环、工具、压缩与自研 ~1MB React/Ink 终端渲染器收在一套仓库里，靠 Bun feature() 宏在构建时物理消除内部实验分支，零运行时插件调度开销。',
    },
    dsh: {
      name: '一切皆插件微内核（Cordis）',
      oneLiner: '模型、工具、存储乃至主循环全是可热插拔插件，卸载自动清干净。',
      how: '底层基于 Cordis 微内核，没有写死的特权核心：所有能力作为平等插件按依赖自动启停，注册项在插件卸载时自动回滚清理。',
      gain: '边界长期清晰，连 ReAct 主循环都能整块替换，适合几十个团队与第三方生态并行扩展。',
      cost: '框架门槛和前置约束更高，每个插件注册点都必须严格编写清理逻辑并保证卸载无残留。',
      detail:
        '基于 Cordis 按 inject 依赖声明自动排布启停，每次注册经 ctx.effect() 绑定 Fiber 销毁函数保证热重载与卸载零残留，支撑 56 分组 435 个包并行开发。',
    },
    whenToChoose:
      '单一产品团队追求快速迭代和直观排查，选单体架构；需要开放内核替换与多团队插件生态，选全插件微内核。',
  },
  {
    id: 'product-delivery',
    code: '02',
    label: '产品定位与多端交付',
    question: '优先把单一产品打穿，还是用一套内核同时撑起多种客户端？',
    coreDivergence: '聚焦单终端单模型 vs 分层配置跑五端',
    cc: {
      name: '聚焦本机终端 + 紧贴单模型',
      oneLiner: '不迁就多模型抽象，围绕 Claude 把命令行体验和缓存优化做到极致。',
      how: '由训练模型的同一团队打磨运行时，直接针对 Claude 的前缀缓存断点、工具延迟加载与思考预算做深度协同调优。',
      gain: '能把单一终端场景的响应延迟、缓存命中率和交互手感打磨到极致，没有多余兼容层。',
      cost: '深度绑定自家模型特性和终端形态，很难直接搬去对接多家第三方模型或作为通用多端底座。',
      detail:
        '由训练模型的同一团队打磨运行时，直接将 Prompt Cache 断点、ToolSearch、流式工具预执行与 7 层安全防护深度耦合，把单一终端产品体验打磨到极致。',
    },
    dsh: {
      name: '分层配置，一套内核跑五端',
      oneLiner: '四层 YAML 声明式装配 Web、桌面端、CLI、SDK 与 ACP 五种客户端。',
      how: '所有客户端走同一启动器，通过基础组合包 → 场景模板 → 本地配置 → 命令行补丁四层叠加，免改源码拼出不同运行形态。',
      gain: '同一份提示词和核心逻辑在五种端表现完全一致，企业部署方写一份配置补丁即可私有定制。',
      cost: '必须维护配置叠加、强类型跨端 RPC 与统一入口校验等平台基建，初期工程投入更重。',
      detail:
        '用 Bundle → Profile → Home → --patch 四层叠加拼出 Web、Electron 桌面端、CLI、TS/Python SDK 与 ACP 五种运行模板，跨端复用同一内核与强类型 Typert RPC，且 CI 严禁旁路入口。',
    },
    whenToChoose:
      '聚焦自研模型或单一垂直终端产品，紧贴模型联合优化爆发力最强；要同时交付 Web / 桌面 / CLI / SDK 或企业私有定制，选分层配置多端底座。',
  },
  {
    id: 'capability-boundary',
    code: '03',
    label: '工具与跨环境边界',
    question: '工具怎么接入系统？以后要切进沙箱或远端服务器时怎么处理？',
    coreDivergence: '统一 Tool 接口直连本机 vs Seam 三层解耦跨环境',
    cc: {
      name: '统一 Tool 接口 + 外围扩展',
      oneLiner: '内置与外部工具共用一套接口直连本机 API，外围走 Hook / MCP / Skill。',
      how: '所有内置工具、MCP 工具统一实现一份标准 Tool 接口（含参数校验、只读/并发标记、权限与终端渲染），外部扩展通过 Hook、MCP、Skill 和子代理挂载。',
      gain: '开发新工具非常直接，权限和并发调度天然统一，终端渲染体验高度定制。',
      cost: '底层实现偏重本机环境，如果要把全部文件、Shell 和 LSP 整体迁入远端 SSH 或容器，改造成本较高。',
      detail:
        '内置、MCP 和第三方工具统一实现 src/Tool.ts 约 20 个契约字段，共享权限与并发流水线；工具自带终端 UI.tsx 渲染组件，外部定制通过 Hook、MCP、Skill 与 Subagent 接入。',
    },
    dsh: {
      name: '接口与实现解耦（Seam）',
      oneLiner: '工具只依赖抽象接口，换底层后端即可零改代码切入沙箱或远端 SSH。',
      how: '把文件、进程、沙箱、LSP 等能力拆成「抽象接口 / 具体后端 / 面向模型的工具」三层，工具只认接口，策略统一挂在事件拦截链上。',
      gain: '切换一个底层实现（如 local → SSH / 沙箱），就能把整套工具无感搬到远端或隔离环境，零代码修改。',
      cost: '每加一项底层能力都要同时设计接口、实现与消费三层契约，代码跳转层次更多。',
      detail:
        '把每项能力拆成 Definition / Provider / Consumer，插件只依赖接口契约；替换一个底层实现即可把文件、Bash、PTY 和 LSP 整体搬进沙箱或远端主机，新策略挂在三域事件 waterfall 链上零侵入叠加。',
    },
    whenToChoose:
      '本机终端是唯一运行主场时，统一 Tool 接口开发成本最低；同一套工具必须通跑本机、容器沙箱与远端 SSH 时，选 Seam 接口解耦。',
  },
  {
    id: 'state-foundation',
    code: '04',
    label: '数据与状态根基',
    question: '同样都跑极简 ReAct 单循环，系统状态和对话历史以谁为准？',
    coreDivergence: '内存状态主驱 vs 严格事件溯源',
    cc: {
      name: '内存状态主驱（单机直观）',
      oneLiner: '同为 ReAct 单循环，运行期直接维护内存数组与集中状态，同步保存 JSONL。',
      how: '会话期以内存消息数组为主驱，同时同步追加保存本地 JSONL（靠边界标记与独立折叠表也能保留历史原文，但部分冷缓存压缩会原地改写内存消息）。',
      gain: '读写零额外抽象，代码直线可读，非常适合单机命令行里直接做流式交互与分级压缩。',
      cost: '压缩与状态分散在原地改写、边界截断、独立折叠表与集中内存状态中；要做多端同步或脱离真实模型的离线快照回放需额外补齐。',
      detail:
        '交互终端和无头入口收敛到同一个 query() 异步生成器（yield 流式事件 + return 终态，Ctrl+C 级联清理）；全局状态收进 bootstrap/state.ts 的 150+ getter/setter 打破循环依赖，会话以内存数组为主、JSONL 保存为辅。',
    },
    dsh: {
      name: '严格事件溯源（多端一致）',
      oneLiner: '同为 ReAct 单循环，但所有消息和队列只追加写日志，多端与模型视图全由日志重算。',
      how: '严守「模型所见即日志」：对话、工具结果乃至排队收件箱全部只追加写入不可改日志，压缩只追加替换标记，前端与模型按不同投影各自读取。',
      gain: '多端状态天然一致、压缩不丢用户历史原文、重启可完整恢复，且原生支撑无 API Key 的离线回放测试。',
      cost: '需要配套建设投影框架、存档点缓存与跨版本日志迁移链，底层存储复杂度明显高于内存数组。',
      detail:
        '严守“Model-visible ⟺ logged”，前端卡片、收件箱和模型历史全部经 deriveMessages() 从只追加日志投影算出；配合显式 resolve() 规格解析、Branded ID 与 v0→v4 邻接无损迁移保证跨版本一致。',
    },
    whenToChoose:
      '单机终端追求代码直观轻量，内存状态主驱最直接；需要多端同步、强审计留痕与无密钥离线回放，选严格事件溯源。',
  },
];

interface DecisionCase {
  id: string;
  code: string;
  shortTitle: string;
  teamProfile: string;
  recommendation: string;
  recTone: 'cc' | 'dsh' | 'hybrid';
  ccBorrow: string[];
  dshBorrow: string[];
  avoidTrap: string;
}

const DECISION_CASES: DecisionCase[] = [
  {
    id: 'startup-vertical-cli',
    code: 'CASE 01',
    shortTitle: '小团队做垂直爆款 Agent',
    teamProfile: '5~15 人精干团队，主攻 1 款主力大模型，目标 2 个月内上线体验流畅的编程/运维助手。',
    recommendation: '以 Claude Code 单体架构路线起步',
    recTone: 'cc',
    ccBorrow: [
      '单仓库 + async function* 主循环，控制流直线可读',
      '统一 Tool 接口（Zod 校验 + 只读/并发标记）',
      '流式生成期间提前并发只读工具，压低体感延迟',
    ],
    dshBorrow: [
      '尽早记录只追加 JSONL 事件日志，方便排障与恢复',
      '搭“只 Mock 模型流”的录制回放测试，防改崩主流程',
    ],
    avoidTrap: '不要第一天就引入几十个插件包和跨进程 RPC，过度抽象会把小团队拖死在上线前。',
  },
  {
    id: 'multi-surface-platform',
    code: 'CASE 02',
    shortTitle: '同时交付 Web / 桌面 / CLI / SDK',
    teamProfile: '中大型研发团队，需要一套 Agent 内核同时撑起浏览器、桌面客户端、无头 CLI 与双语 SDK。',
    recommendation: '以 DeepSeek Harness 插件化平台路线为主',
    recTone: 'dsh',
    ccBorrow: [
      '借鉴终端体验细节：200ms 审批防误按与独立统计等待用户耗时',
      '吸收分级压缩与前缀缓存保护，控制长会话调用费用',
    ],
    dshBorrow: [
      '统一启动器 + Profile/Bundle/Patch 分层装配五种形态',
      '严格事件溯源投影 + 跨端强类型 RPC，保证各端行为一致',
    ],
    avoidTrap: '绝不要让 Web、CLI 和 SDK 各自维护一套循环，否则几个月后同一提示词会跑出三种结果。',
  },
  {
    id: 'remote-sandbox-multi-model',
    code: 'CASE 03',
    shortTitle: '多模型 + 沙箱/SSH 远端执行',
    teamProfile: '业务需对接多家大模型，且代码执行要能按任务切换本机、OS 沙箱、容器或远端 SSH。',
    recommendation: '核心底层必须采纳 Seam 三层解耦',
    recTone: 'dsh',
    ccBorrow: [
      '无沙箱场景保留 Bash AST 静态分析与危险环境变量黑名单',
      '对路径操作保留原路径 + realpath 双重校验',
    ],
    dshBorrow: [
      '将 fs / subprocess / sandbox / llm 拆成接口、实现、工具三层',
      '统一 sandboxPolicy 算工作区边界，切小模型前由大模型代写摘要',
    ],
    avoidTrap: '不要把本机文件系统 API 或单一厂商私有协议直接写死在工具与主循环里。',
  },
  {
    id: 'enterprise-extensible',
    code: 'CASE 04',
    shortTitle: '企业开放二次开发与合规审计',
    teamProfile: '平台组维护主干，几十个业务方需不改主干源码即可挂载私有审批、脱敏与专属工具。',
    recommendation: '微内核可逆插件 + 强审计合规链路',
    recTone: 'dsh',
    ccBorrow: [
      '吸收企业 MDM 只读最高优先级规则（本地不可覆盖）',
      '保留敏感目录排在免审之前的硬底线与编译期防泄密约束',
    ],
    dshBorrow: [
      '依赖注入 + 卸载自动清理 + waterfall 拦截链承接业务扩展',
      '叠加单次审批成对审计、单向零明文密钥与默认反馈后脱敏导出',
    ],
    avoidTrap: '不要靠拉分支改主干支持业务定制，也不要允许前置钩子暗改参数破坏审计回放一致性。',
  },
  {
    id: 'hybrid-best-practice',
    code: 'CASE 05',
    shortTitle: '折中方案：两家各借鉴哪 3 项？',
    teamProfile: '希望用适中的架构复杂度，兼顾流畅交互体验、可控调用成本与长期可维护性。',
    recommendation: '混合路线：体验学 CC，数据与验证学 DSH',
    recTone: 'hybrid',
    ccBorrow: [
      '流式期间并发只读工具 + 写操作独占屏障',
      '分级压缩先走免费本地裁剪再做摘要，保护 Prompt Cache',
      '安全审核剥离主模型正文与思考 + 连续被拒自动退回人工',
    ],
    dshBorrow: [
      '“模型可见即已记录”的只追加日志 + 双视图派生',
      'fs / shell / sandbox 最小 Seam 解耦 + 单向密钥零明文',
      '只 Mock 模型流的无密钥回放测试，并逐字节验收真实磁盘改动',
    ],
    avoidTrap: '两条路线的共同底线不可妥协：默认保守拦截、保护前缀缓存、永远验证真实外部结果。',
  },
];

export function DualComparisonView() {
  const [activeAspectId, setActiveAspectId] = useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string>(DECISION_CASES[0].id);

  const aspect = activeAspectId ? ASPECTS.find((a) => a.id === activeAspectId) ?? null : null;
  const currentCase = DECISION_CASES.find((c) => c.id === activeCaseId) ?? DECISION_CASES[0];

  const handleToggle = (id: string) => {
    setActiveAspectId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full space-y-6">
      {/* Section 1: 4-Dimension Symmetric Philosophy Comparison */}
      <div className="space-y-4">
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
              <span>返回 4 维度总览</span>
            </button>
          )}
        </div>

        {!aspect ? (
          <motion.div
            key="panorama"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="surface-outer p-5 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  4 个顶层架构问题：两家的正面分叉
                </h3>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  每一行对应同一个顶层设计问题；点击任意一行展开两家的做法、收益与代价
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{
                    backgroundColor: 'var(--color-brand-claude-soft)',
                    color: 'var(--color-brand-claude)',
                  }}
                >
                  Claude Code · 单体垂直打磨
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
                  }}
                >
                  DeepSeek Harness · 插件化多端底座
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {ASPECTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveAspectId(item.id)}
                  className="group grid w-full grid-cols-1 items-center gap-3 rounded-2xl p-4 text-left transition-colors md:grid-cols-12"
                  style={{ backgroundColor: 'var(--color-bg-nested)' }}
                >
                  <div className="md:col-span-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-num text-[11px] font-bold"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {item.code}
                      </span>
                      <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                      {item.coreDivergence}
                    </p>
                  </div>

                  <div
                    className="rounded-xl p-3 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-claude-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      {item.cc.name}
                    </div>
                    <div className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.cc.oneLiner}
                    </div>
                  </div>

                  <div
                    className="rounded-xl p-3 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-deepseek-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      {item.dsh.name}
                    </div>
                    <div className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.dsh.oneLiner}
                    </div>
                  </div>

                  <div className="hidden items-center justify-end md:col-span-1 md:flex">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
                      style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={aspect.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Shared Architectural Question Header */}
            <div className="surface-outer px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-bg-nested)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  维度 {aspect.code} · {aspect.label}
                </span>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  {aspect.coreDivergence}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {aspect.question}
              </h3>
            </div>

            {/* Strictly Symmetric Side-by-Side Tradeoff Cards */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Claude Code Card */}
              <div className="surface-outer flex flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--color-brand-claude-soft)',
                      color: 'var(--color-brand-claude)',
                    }}
                  >
                    Claude Code
                  </span>
                  <span className="text-xs font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                    {aspect.cc.name}
                  </span>
                </div>

                <div className="mt-4 flex-1 space-y-2.5">
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      核心做法
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                      <GlossaryText text={aspect.cc.how} />
                    </p>
                  </div>
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-success)' }}>
                      带来的好处
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.cc.gain} />
                    </p>
                  </div>
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-text-muted)' }}>
                      付出的代价
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.cc.cost} />
                    </p>
                  </div>
                </div>
              </div>

              {/* DeepSeek Harness Card */}
              <div className="surface-outer flex flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--color-brand-deepseek-soft)',
                      color: 'var(--color-brand-deepseek)',
                    }}
                  >
                    DeepSeek Harness
                  </span>
                  <span className="text-xs font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                    {aspect.dsh.name}
                  </span>
                </div>

                <div className="mt-4 flex-1 space-y-2.5">
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      核心做法
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                      <GlossaryText text={aspect.dsh.how} />
                    </p>
                  </div>
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-success)' }}>
                      带来的好处
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.dsh.gain} />
                    </p>
                  </div>
                  <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-text-muted)' }}>
                      付出的代价
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.dsh.cost} />
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Selection rule + Collapsible source details */}
            <div className="surface-outer space-y-3 p-4 sm:p-5">
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  一句话选型判断
                </div>
                <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {aspect.whenToChoose}
                </p>
              </div>

              <details
                className="group overflow-hidden"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  borderRadius: 'var(--radius-card-inner)',
                }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold select-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                    <Code2 size={14} style={{ color: 'var(--color-text-primary)' }} />
                    <span>展开源码实现细节对比</span>
                  </span>
                  <ChevronDown
                    size={15}
                    className="shrink-0 transition-transform duration-200 group-open:rotate-180"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                </summary>
                <div className="grid grid-cols-1 gap-3 px-3.5 pb-3.5 pt-1 lg:grid-cols-2">
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      Claude Code 源码机制
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.cc.detail} />
                    </p>
                  </div>
                  <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
                    <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      DeepSeek Harness 源码机制
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={aspect.dsh.detail} />
                    </p>
                  </div>
                </div>
              </details>
            </div>
          </motion.div>
        )}
      </div>

      {/* Section 2: Interactive Architecture Selection Sandbox */}
      <div className="surface-outer p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
            >
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                选型决策沙盘：不同团队该怎么选？
              </h3>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                切换 5 类典型业务场景，直接看推荐主线、最值得借鉴的设计与核心避坑点
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {DECISION_CASES.map((item) => {
            const selected = item.id === currentCase.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCaseId(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-nested)',
                  color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-75">{item.code}</span>
                <span>{item.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          key={currentCase.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-4 space-y-3"
        >
          <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                场景：{currentCase.shortTitle}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor:
                    currentCase.recTone === 'cc'
                      ? 'var(--color-brand-claude-soft)'
                      : currentCase.recTone === 'dsh'
                        ? 'var(--color-brand-deepseek-soft)'
                        : 'var(--color-success-soft)',
                  color:
                    currentCase.recTone === 'cc'
                      ? 'var(--color-brand-claude)'
                      : currentCase.recTone === 'dsh'
                        ? 'var(--color-brand-deepseek)'
                        : 'var(--color-success)',
                }}
              >
                推荐：{currentCase.recommendation}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {currentCase.teamProfile}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                向 Claude Code 借鉴
              </span>
              <ul className="mt-2.5 space-y-1.5">
                {currentCase.ccBorrow.map((line, i) => (
                  <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    <span className="font-mono-num mt-0.5 shrink-0 text-[11px] font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      0{i + 1}
                    </span>
                    <span>
                      <GlossaryText text={line} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--color-brand-deepseek-soft)',
                  color: 'var(--color-brand-deepseek)',
                }}
              >
                向 DeepSeek Harness 借鉴
              </span>
              <ul className="mt-2.5 space-y-1.5">
                {currentCase.dshBorrow.map((line, i) => (
                  <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    <span className="font-mono-num mt-0.5 shrink-0 text-[11px] font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      0{i + 1}
                    </span>
                    <span>
                      <GlossaryText text={line} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="rounded-xl px-4 py-2.5 text-[12.5px] leading-relaxed"
            style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-text-secondary)' }}
          >
            <span className="font-bold" style={{ color: 'var(--color-danger)' }}>
              避坑提醒：
            </span>
            <GlossaryText text={currentCase.avoidTrap} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
