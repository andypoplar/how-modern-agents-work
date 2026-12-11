import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ClaudeCodeObsAspectSvg,
  type ClaudeCodeObsAspectId,
} from './ClaudeCodeObsAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface ClaudeCodeObsAspectSpec {
  id: ClaudeCodeObsAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const CLAUDE_CODE_OBS_ASPECTS: ClaudeCodeObsAspectSpec[] = [
  {
    id: 'four-layer-anchor',
    code: '01',
    shortLabel: '四层数据与关联规则',
    title: '指标、事件、追踪与本地记录四层分工，拒绝细粒度 ID 撑爆时序库',
    overview:
      '“团队一共花了多少钱”、“某次高危命令是谁批的”、“哪一步最慢”需要完全不同的数据结构。Claude Code 把观测数据拆成四层，各管各的，再用 prompt.id 按需串联。',
    metaCells: [
      { label: '四层分工', value: '指标 / 事件 / 追踪 / 本地记录' },
      { label: '关联规则', value: '汇总指标绝不带 prompt.id' },
      { label: '启动优化', value: '1.2MB 导出库按需懒加载' },
    ],
    keyPoints: [
      {
        heading: '明细靠 ID 归拢，耗时靠树串联，汇总指标坚决不带细粒度 ID',
        body: '用户输入进入 processTextPrompt.ts 先生成 prompt.id UUID：明细事件每条必带 prompt.id 和递增的 event.sequence 恢复网络乱序；追踪 Span 不带 ID 靠父子层级串联；8 个汇总计数器（默认增量上报）坚决拒绝 prompt.id 且默认关闭 app.version，防止周更版本号把时序库维度打爆。',
      },
      {
        heading: '两条独立上报管线 + 两级 opt-out 缓存防拖慢主流程',
        body: '指标和事件同时服务两条互不干扰的通道：用户自建 OTLP 看板（CLAUDE_CODE_ENABLE_TELEMETRY 控制）与 Anthropic 产品分析（tengu_ 事件和 BigQuery，受组织级开关控制）。BigQuery 权限检查用 1 小时内存 + 24 小时磁盘两级缓存，把高频 claude -p 调用压成每天大约一次接口查询。',
      },
      {
        heading: '不开启遥测就零加载重依赖，守住命令行启动速度',
        body: '三种 OTLP 协议导出器加起来约 1.2MB，源码在协议分支里按需动态 await import()，不开启监控时根本不会进入冷启动路径。',
      },
    ],
    file: 'src/utils/telemetry/instrumentation.ts · events.ts · services/api/metricsOptOut.ts',
    codeSnippet:
      'Metrics(8 delta counters, no prompt.id) | Events(prompt.id + event.sequence) | Trace(parent Span) | Transcript(JSONL)',
  },
  {
    id: 'trace-transcript',
    code: '02',
    shortLabel: '耗时树与 JSONL 因果链',
    title: '把一次任务拆成调用耗时树，再加上默认落盘的双指针 JSONL 记录',
    overview:
      '排查一次复杂多轮任务，靠两套互补的数据：默认关闭的 OTel 耗时树负责精确拆分模型、工具与等人时间，默认开启的本地 JSONL 则让普通用户不用配监控后台也能回溯整条因果链。',
    metaCells: [
      { label: '追踪层级', value: '6 类 Span · AsyncLocalStorage' },
      { label: '耗时拆分', value: 'tool.blocked_on_user 单独计时' },
      { label: '压缩不丢链', value: 'parentUuid + logicalParentUuid' },
    ],
    keyPoints: [
      {
        heading: '单独统计“等人批权限”的时间，并发请求必须显式传句柄',
        body: '在 claude_code.tool 下拆分出 tool.blocked_on_user 和 tool.execution，避免用户离开倒咖啡的时间把工具本身的性能淹没；主线程和分类器并发发模型请求时，回填响应必须显式传入当时的 Span 句柄防串台，并配弱引用加 30 分钟后台清理防内存泄漏。',
      },
      {
        heading: '本地 JSONL 用显式父指针连边，不靠时间顺序硬猜',
        body: '每次运行自动写入 ~/.claude/projects/<目录>/<sessionId>.jsonl，工具结果的 parentUuid 直接指向发起它的那条 assistant 消息，而不是机械指向物理上一行；子 Agent 单独存文件互不干扰。',
      },
      {
        heading: '压缩历史时“物理断开、逻辑续接”',
        body: '上下文压缩生成摘要时把 parentUuid 置空（物理断开以稳住前缀缓存），同时另存 logicalParentUuid 指向压缩前的父节点，读取时自动接上，保证跨压缩的多轮任务依然能完整回溯。',
      },
    ],
    file: 'src/utils/telemetry/sessionTracing.ts · src/utils/sessionStorage.ts',
    codeSnippet:
      'interaction → [llm_request(explicitSpan), tool → (blocked_on_user | execution), hook] // JSONL: logicalParentUuid',
  },
  {
    id: 'privacy-redaction',
    code: '03',
    shortLabel: '隐私开关与编译期防泄密',
    title: '默认只导元数据不导正文内容，用编译期超长类型名把防泄密写进 CI',
    overview:
      '排障希望记得越全越好，隐私却要求传得越少越好。Claude Code 把防泄密直接写进 TypeScript 编译检查和环境变量默认值里，默认只导出长度、耗时和 Token 等元数据。',
    metaCells: [
      { label: '默认原则', value: '只导元数据 · 正文内容逐项开' },
      { label: '编译约束', value: 'AnalyticsMetadata 超长类型断言' },
      { label: 'CI 子进程', value: '清理认证头 · 保留 TRACEPARENT' },
    ],
    keyPoints: [
      {
        heading: '编译期类型检查：普通 string 传不进内部分析事件',
        body: 'logEvent 拒绝裸字符串，任何字符串字段都必须显式断言为 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS 才能过 CI；确实需要的敏感字段必须加 _PROTO_ 前缀，发往 Datadog 前统一剥掉。',
      },
      {
        heading: '5 项内容开关默认全关，模型思考原文外部永不导出',
        body: '用户 Prompt（OTEL_LOG_USER_PROMPTS）、助手回复、工具参数与输入输出、原始 API 请求体默认全部打码或省略，只留长度和状态；System Prompt 全文仅在 Beta 详细追踪按 Hash 去重发一次；模型 Thinking 原文仅限内部，外部永远拿不到。',
      },
      {
        heading: '不可信 CI 清理 OTLP 认证头，但保留链路追踪 ID',
        body: '当 CI 环境暴露给外部贡献者并开启 CLAUDE_CODE_SUBPROCESS_ENV_SCRUB 时，子进程环境会剥掉 4 个带 Authorization 的 OTLP Header 防止 Shell 打印泄露 Token，同时传入 W3C TRACEPARENT 让子进程耗时仍能挂回同一条调用链。',
      },
    ],
    file: 'src/services/analytics/index.ts · src/utils/telemetryAttributes.ts',
    codeSnippet:
      'AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS // scrub OTLP headers, keep W3C TRACEPARENT',
  },
  {
    id: 'cost-permission-shadow',
    code: '04',
    shortLabel: '实时算费、权限记录与灰度',
    title: '4 类 Token 实时算费跨恢复接续，权限决策同步分发与双轨灰度验证',
    overview:
      '除基础追踪外，Claude Code 把实时成本统计、权限审批来源记录、数据驱动双轨灰度，以及内部工具的编译期裁剪边界都整合成了统一的自省能力。',
    metaCells: [
      { label: '算费粒度', value: '按模型 × 4 类 Token 实时累计' },
      { label: '权限记录', value: 'logPermissionDecision 同步分发 4 处' },
      { label: '灰度与边界', value: '双轨灰度对比 · 内部工具打包裁剪' },
    ],
    keyPoints: [
      {
        heading: '4 类 Token 分单价实时算费，/resume 恢复会话接着算',
        body: 'cost-tracker.ts 每次 API 成功后按模型拆成 input、output、cacheRead、cacheCreation 四类实时累加（缓存读远比新输入便宜，不能混算），内部 advisor 派生调用单独算费；费用状态存进项目配置，/resume 同会话自动续接。',
      },
      {
        heading: '权限决策统一出口同步分发 4 处，事后一眼查清谁批的',
        body: 'logPermissionDecision 统一把每次批准或拒绝同步发往内部分析漏斗、编辑工具计数器、工具上下文（回填 blocked_on_user）与客户 OTel tool_decision 事件，明确记下来源是白名单、Hook、用户手点还是分类器。',
      },
      {
        heading: '双轨灰度验证、规则体检与诚实的内部裁剪边界',
        body: 'Tree-sitter 等高风险底层替换先跑 Shadow 双轨测试并行对比新旧差异再切流，Auto Mode 配 auto-mode critique 检查规则盲区；连终端渲染帧率都用 fpsMetrics.tsx 做了监控；同时明确划界 ant-trace 与 Perfetto 火焰图在对外打包时直接裁剪为空壳。',
      },
    ],
    file: 'src/cost-tracker.ts · permissionLogging.ts · src/utils/telemetry/perfettoTracing.ts',
    codeSnippet:
      'cost(input|output|cacheRead|cacheWrite) + logPermissionDecision → 4 sinks + Shadow telemetry + feature() DCE',
  },
];

export function ClaudeCodeObsView() {
  const [activeId, setActiveId] = useState<ClaudeCodeObsAspectId>('four-layer-anchor');
  const activeIdx = CLAUDE_CODE_OBS_ASPECTS.findIndex((a) => a.id === activeId);
  const spec = CLAUDE_CODE_OBS_ASPECTS[activeIdx] ?? CLAUDE_CODE_OBS_ASPECTS[0];

  const handleStep = (delta: number) => {
    const nextIdx = (activeIdx + delta + CLAUDE_CODE_OBS_ASPECTS.length) % CLAUDE_CODE_OBS_ASPECTS.length;
    setActiveId(CLAUDE_CODE_OBS_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CLAUDE_CODE_OBS_ASPECTS.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-brand-claude)' : 'var(--color-bg-surface)',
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
            aria-label="上一个模块"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1.5 font-mono-num text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {CLAUDE_CODE_OBS_ASPECTS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一个模块"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="surface-outer flex flex-col p-4 sm:p-5 lg:col-span-7 lg:h-[736px]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code · 维度 {spec.code}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                {spec.shortLabel}
              </span>
            </div>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              按主题独立切换
            </span>
          </div>

          <motion.div
            key={spec.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-0 flex-1 items-center justify-center"
          >
            <ClaudeCodeObsAspectSvg aspectId={spec.id} />
          </motion.div>
        </div>

        <motion.div
          key={spec.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col px-2 py-2 lg:col-span-5 lg:h-[736px] lg:overflow-y-auto lg:px-4"
        >
          <div className="flex items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 font-mono-num text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              PART {spec.code}
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              {spec.shortLabel}
            </span>
          </div>

          <h3 className="mt-2.5 text-lg font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
            {spec.title}
          </h3>

          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <GlossaryText text={spec.overview} />
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {spec.metaCells.map((cell) => (
              <div
                key={cell.label}
                className="rounded-xl p-2"
                style={{ backgroundColor: 'var(--color-bg-surface)' }}
              >
                <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  {cell.label}
                </div>
                <div className="mt-0.5 break-words text-[11px] font-bold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                  {cell.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-2.5">
            {spec.keyPoints.map((kp, i) => (
              <div key={kp.heading} className="space-y-0.5">
                <div className="flex items-baseline gap-2">
                  <span
                    className="font-mono-num text-[11px] font-bold"
                    style={{ color: 'var(--color-brand-claude)' }}
                  >
                    0{i + 1}
                  </span>
                  <h4 className="text-[12.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {kp.heading}
                  </h4>
                </div>
                <p className="pl-6 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={kp.body} />
                </p>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-3" style={{ color: 'var(--color-text-muted)' }}>
            <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
              <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                源码依据
              </div>
              <div className="mt-0.5 break-all font-mono text-[11px]" style={{ color: 'var(--color-brand-claude)' }}>
                {spec.file}
              </div>
              <code
                className="mt-1.5 block whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {spec.codeSnippet}
              </code>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
