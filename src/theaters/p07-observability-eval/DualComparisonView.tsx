import { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, ArrowRight, RotateCcw } from 'lucide-react';
import {
  ClaudeCodeObsAspectSvg,
  type ClaudeCodeObsAspectId,
} from './ClaudeCodeObsAspectSvgs';
import {
  DeepSeekObsAspectSvg,
  type DeepSeekObsAspectId,
} from './DeepSeekObsAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface ComparisonAspect {
  id: string;
  code: string;
  label: string;
  question: string;
  ccAspectId: ClaudeCodeObsAspectId;
  ccName: string;
  ccBrief: string;
  ccTakeaway: string;
  dshAspectId: DeepSeekObsAspectId;
  dshName: string;
  dshBrief: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const ASPECTS: ComparisonAspect[] = [
  {
    id: 'telemetry-architecture',
    code: '01',
    label: '监控数据分层与通道隔离',
    question: '汇总指标、明细事件、调用追踪和完整会话日志怎么拆，才不会拖慢启动或撑爆时序库？',
    ccAspectId: 'four-layer-anchor',
    ccName: '四层数据分工 + 防维度爆炸',
    ccBrief: '8 计数器拒带 prompt.id · 双流事件配递增序号 · 1.2MB 导出库懒加载',
    ccTakeaway:
      '把总账、明细动作、耗时树和本地回放拆成四层：汇总指标坚决不带 prompt.id 且默认关闭 app.version 防止时序库维度爆炸；内部 tengu_ 与客户 OTel 双流并行；导出库按需动态 import 保住启动速度，BigQuery 权限检查用两级缓存减少请求。',
    dshAspectId: 'otel-feedback-export',
    dshName: 'ctx.otel 双通道隔离 + 反馈后才导出',
    dshBrief: '不装全局 Provider · 产品/会话物理分道 · 4MB 上限 + FEEDBACK_ONLY',
    dshTakeaway:
      '不安装全局 OTel Provider 且关闭自监控；产品埋点和完整会话日志独享导出器、队列和连接池；会话上报严控 4MB 整包上限、支持按批打包，并默认严格 FEEDBACK_ONLY（绝不静默全量上传）。',
    whenToChoose:
      '需要给企业运维提供开箱即用的用量和费用看板，要把汇总指标维度控制和双流分治做好；需要采集完整会话做质量分析，必须把会话通道物理隔开并加上用户主动反馈授权。',
  },
  {
    id: 'trace-redaction',
    code: '02',
    label: '耗时归因与隐私脱敏控制',
    question: '怎么准确拆分模型、工具和等人审批的时间，同时保证代码和密钥绝不随监控泄露？',
    ccAspectId: 'privacy-redaction',
    ccName: '耗时树 + 编译期超长类型 + 默认只导元数据',
    ccBrief: 'blocked_on_user 单独计时 · 5 项正文开关默认关 · CI 清理 OTLP 认证头',
    ccTakeaway:
      '6 类 Span 把“等人批权限”拆成独立子 Span，并发请求显式传句柄防串台；内部分析用超长类型名在编译期封死裸字符串，客户 OTLP 默认只导长度/Token/耗时，不可信 CI 剥掉 4 个认证头但保留 W3C TRACEPARENT 链路 ID。',
    dshAspectId: 'redaction-handoff',
    dshName: '不可改本地主日志 + 报错即拦脱敏链',
    dshBrief: '深拷贝外层元数据与内容 · record 脱敏链抛错即拦 · 服务端三字段去重',
    dshTakeaway:
      '本地事件日志永远原样保留，外发前先深拷贝不含 data 的 sourceEvent 与独立 body 过脱敏链，任一脱敏插件报错或弄丢元数据立即拦截；服务端按 (session.id, format_version, event.seq) 稳妥去重。',
    whenToChoose:
      '终端直连企业监控后台时，编译期类型约束加“默认只导元数据”最省心；面向多部署方自定义合规脱敏，应把本地完整日志和外发脱敏链彻底分开，并坚持脱敏出错就拦截。',
  },
  {
    id: 'replay-eval',
    code: '03',
    label: '因果回放、无密钥快照与回归测试',
    question: '改完系统提示词、工具或主循环后，怎么不花 API 费用就能确定性验证行为和磁盘结果没退化？',
    ccAspectId: 'trace-transcript',
    ccName: '本地双指针 JSONL + 双轨灰度与规则体检',
    ccBrief: 'parentUuid + logicalParentUuid 压缩不断链 · Shadow 对比 · critique',
    ccTakeaway:
      '本地 JSONL 用显式 parentUuid 和跨压缩的 logicalParentUuid 支撑默认回溯；高风险底层替换（如 Tree-sitter）先跑 Shadow 双轨对比确认零回退再切流，Auto Mode 配 auto-mode critique 离线体检分类盲区。',
    dshAspectId: 'keyless-snapshot',
    dshName: '四端无密钥回放 + 真实磁盘逐字节验收',
    dshBrief: '真 lib/bin.js + dsh-llm-replay · 独立核对提示词与 Schema · workspace.expected',
    dshTakeaway:
      'test:snapshot 启动真实打包产物覆盖 Headless/SDK/ACP/Web 四端，只把模型流换成录制回放，其余全跑真实代码；归一化动态 ID/路径并独立核对系统提示词与 Schema 预期文件，用 workspace.expected/ 逐字节验盘绝不轻信模型口头汇报。',
    whenToChoose:
      '快速迭代的终端产品适合叠加线上双轨灰度与离线体检；多端 SDK 和协议底座必须搭建“只 Mock 模型流、直接验收真实构建产物与磁盘文件”的无密钥回归测试。',
  },
  {
    id: 'gates-evolution',
    code: '04',
    label: '算费、质量检查与日志格式兼容',
    question: '高频发版时，怎么守住成本核算、插件热卸载清理、性能预算和历史旧会话的兼容？',
    ccAspectId: 'cost-permission-shadow',
    ccName: '4 类 Token 实时算费 + 权限同步分发 + 编译裁剪',
    ccBrief: '跨 /resume 接续算费 · logPermissionDecision 统一出口 · 内部工具打包裁剪',
    ccTakeaway:
      '按模型和四类 Token 实时累计算费并跨 /resume 接续；权限决策由统一出口同步分发 4 处，打通指标、事件和耗时树；连终端渲染帧率都做了监控，并把 ant-trace 与 Perfetto 在对外打包时彻底裁掉。',
    dshAspectId: 'gates-persistence',
    dshName: '逐文件 100% 覆盖 + 纯 Node 基准 + 格式哈希校验',
    dshBrief: 'HMR dispose 零残留 · 禁 TSX 跑性能预算 · 16 位结构哈希防破旧日志',
    dshTakeaway:
      'CI 强制逐文件 100% 覆盖率（未覆盖行先排查死代码）和全注册表热卸载清理测试；纯 Node 性能基准卡死耗时和堆预算；docs/persistence-changes/ 用 16 位类型结构哈希与不可改 finalized/vN 基线自动判断能否同版本兼容。',
    whenToChoose:
      '终端用户产品要把费用透明、审批来源和渲染流畅度做到极致；长生命周期插件平台则必须靠 100% 覆盖率、热卸载清理和自动化 Schema 哈希校验守住演进底线。',
  },
];

interface OpsScenario {
  id: string;
  code: string;
  shortTitle: string;
  situation: string;
  goal: string;
  ccTool: string;
  ccVerdict: string;
  ccDetail: string;
  dshTool: string;
  dshVerdict: string;
  dshDetail: string;
  takeaway: string;
}

const OPS_SCENARIOS: OpsScenario[] = [
  {
    id: 'slow-turn-attribution',
    code: 'CASE 01',
    shortTitle: '单次任务耗时 40s 排查',
    situation: '用户反馈一次代码修复花了 40 秒，需要查清究竟是模型慢、磁盘慢，还是用户离开去倒咖啡忘了点确认。',
    goal: '把总耗时精准拆成“模型推理 / 工具执行 / 等人审批”三段，且并发请求不串台。',
    ccTool: '调用耗时树（tool.blocked_on_user）+ 显式 Span 句柄',
    ccVerdict: '耗时树直接拆分等人与执行时间',
    ccDetail:
      'claude_code.tool 下专门把“等用户点确认”拆成独立子 Span tool.blocked_on_user，并由 logPermissionDecision 补全审批来源和等待毫秒数；并发模型请求显式传 Span 句柄，不会把分类器响应误算到主线程上。',
    dshTool: '不可改事件日志时间戳 + approval/asked..decided 成对记录',
    dshVerdict: '事件序列天然分段 + 纯 Node 性能检查',
    dshDetail:
      '本地完整日志按单调序号和时间戳记全了 turn/start、request/header、approval/asked → approval/decided 与 tool/result，可直接按段算等待和执行耗时；常态路径另由纯 Node 性能基准卡住退化。',
    takeaway: '分析 Agent 耗时的第一条经验：必须把“等人类响应”的时间从系统和工具耗时里剥出来。',
  },
  {
    id: 'telemetry-leak-prevention',
    code: 'CASE 02',
    shortTitle: '防止源代码与导出 Token 泄露',
    situation: '团队准备接入企业 OTLP 监控，安全团队要求证明源码、私钥和上报凭证不会偷偷发出去。',
    goal: '在编译期、上报入口和子进程环境三处把泄密通道锁死。',
    ccTool: '编译期超长类型 + 默认只导元数据 + SUBPROCESS_ENV_SCRUB',
    ccVerdict: '普通字符串过不了 CI · 默认不导原文',
    ccDetail:
      '内部 logEvent 必须显式断言 AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS；客户 OTLP 默认只导长度/Token/耗时，5 项正文开关默认全关；不可信 CI 剥掉 4 个 OTLP 认证头同时保留 W3C TRACEPARENT。',
    dshTool: 'FEEDBACK_ONLY 反馈后才导出 + 报错即拦脱敏链',
    dshVerdict: '没点反馈不上传 · 脱敏报错立刻丢弃',
    dshDetail:
      'dsh-session-telemetry-otel 拒绝 FULL 模式，没收到活跃会话新反馈绝不上传日志；外发深拷贝穿过脱敏链，任一脱敏插件报错或弄丢 sourceEvent 立刻拦截，且 ctx.otel 不偷读环境变量认证头。',
    takeaway: '默认只导元数据（CC）和默认不上传直到用户反馈（DSH）是两种极高标准的隐私做法，生产环境可以叠加使用。',
  },
  {
    id: 'keyless-ci-regression',
    code: 'CASE 03',
    shortTitle: '无 API Key 的 CI 回归验证',
    situation: '重构了系统提示词组装和工具并发逻辑，需要在不烧 API 费用、无模型抖动的 PR CI 里确定性验收。',
    goal: '同时核对发给模型的提示词/Schema、完整多轮日志和真实磁盘文件改动都没有回归。',
    ccTool: '单元测试 + Tree-sitter 双轨灰度 + auto-mode critique',
    ccVerdict: '单测守逻辑 + 双轨灰度保平滑切流',
    ccDetail:
      '常规逻辑靠单元测试守住；高风险底层替换（如 Tree-sitter 解析器）靠 Shadow 双轨测试并行对比新旧结果差异，确认零回退再切流；分类规则变更配合 auto-mode critique 离线体检。',
    dshTool: 'test:snapshot 四端无密钥回放 + workspace.expected/',
    dshVerdict: '零费用跑真进程 · 逐字节验收磁盘文件',
    dshDetail:
      'CI 强制只读 DSH_SNAPSHOT=replay，起真实构建产物子进程配 dsh-llm-replay 注入录制流，经 normalizeSessionSnapshot 核对 {{system}}/{{tools}} 预期文件，并用 workspace.expected/ 逐字节比对真实磁盘改动。',
    takeaway: '只 Mock 模型响应流、其余全部跑真实代码并直接验收磁盘结果，是 Agent 回归测试性价比最高的黄金方案。',
  },
  {
    id: 'persistence-schema-evolution',
    code: 'CASE 04',
    shortTitle: '改会话日志字段防破旧会话',
    situation: '新需求要给会话事件加字段或改类型，但用户磁盘上已经存了大量历史 JSONL 会话等待恢复。',
    goal: '合入 PR 前由机器自动判断这次改动会不会把旧日志搞坏，并留下清晰审计结论。',
    ccTool: 'JSONL 增量可选字段 + logicalParentUuid 逻辑续链',
    ccVerdict: '行式增量扩展 + 压缩双指针保兼容',
    ccDetail:
      '~/.claude/projects/ JSONL 按行追加，新能力（如 goal_status、logicalParentUuid）靠增量可选字段扩展，保证旧会话 /resume 恢复和按 sessionId 保存的成本统计继续正常工作。',
    dshTool: 'persistence-changes 16 位结构哈希 + finalized/vN 基线',
    dshVerdict: '机器自动判定同版本兼容还是升版本',
    dshDetail:
      '提取全部持久化类型生成 .schema.json 16 位结构哈希：加可选字段或高 data.version（保留旧分支）可 same-version；可选改必选、改类型或碰 @persistenceReserved 禁区强制人工评审或升版本，并保留历史快照实测迁移。',
    takeaway: '只要用了事件溯源，持久化事件格式就是公开契约，必须靠机器哈希校验看管，绝不能靠人眼 Code Review 猜兼容性。',
  },
  {
    id: 'green-unit-broken-prod',
    code: 'CASE 05',
    shortTitle: '单测全绿但打包上线即崩溃',
    situation: '源码态 vitest/tsx 测试全绿，但发布构建后的真实 CLI 一运行就因默认导出丢依赖或模块双单例崩溃。',
    goal: '把“开发环境好好的、打完包就坏掉”的逃逸 Bug 永久拦在 CI 里。',
    ccTool: 'Bun 编译期宏裁剪校验 + 运行时自检',
    ccVerdict: '编译期严格分包 + 隔离内部工具依赖',
    ccDetail:
      '对外版与内部版靠 Bun feature() 编译期宏严格裁剪（如 ant-trace、Perfetto 对外直接变空壳），避免运行时误载不存在的内部模块，并在入口验证核心命令与工具加载链路。',
    dshTool: '真实构建产物冒烟（built-bin.e2e.ts）+ 热卸载清理测试',
    dshVerdict: '纯 Node 跑 lib/bin.js 专抓打包导出回归',
    dshDetail:
      '从事故 0001（默认导出丢 inject）总结出铁律：产品插件必跑真实 Loader 组合测试，CI 用纯 Node 直接运行打包后的 lib/bin.js 与 built-scope-carrier.e2e.ts，并叠加全注册表 HMR dispose 清理和逐文件 100% 覆盖率检查。',
    takeaway: 'tsx 和源码路径映射会掩盖真实打包后的模块解析与单例问题，CI 必须直接跑最终构建产物的冒烟测试。',
  },
];

export function DualComparisonView() {
  const [activeAspectId, setActiveAspectId] = useState<string | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<string>(OPS_SCENARIOS[0].id);

  const aspect = activeAspectId ? ASPECTS.find((a) => a.id === activeAspectId) ?? null : null;
  const scenario = OPS_SCENARIOS.find((s) => s.id === activeScenarioId) ?? OPS_SCENARIOS[0];

  const handleToggle = (id: string) => {
    setActiveAspectId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full space-y-6">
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
              <span>返回 4 维度全景</span>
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
                  可观测性、测试与评测：4 大核心维度全景对照
                </h3>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击任意一行，展开该维度下 Claude Code 与 DeepSeek Harness 的左右专属架构图对照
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
                  左：Claude Code
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
                  }}
                >
                  右：DeepSeek Harness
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
                      {item.question}
                    </p>
                  </div>

                  <div
                    className="rounded-xl p-3 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-claude-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      {item.ccName}
                    </div>
                    <div className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.ccBrief}
                    </div>
                  </div>

                  <div
                    className="rounded-xl p-3 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-deepseek-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      {item.dshName}
                    </div>
                    <div className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.dshBrief}
                    </div>
                  </div>

                  <div className="flex items-center justify-end md:col-span-1">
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
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="surface-outer flex flex-col p-4 sm:p-5 lg:h-[450px]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--color-brand-claude-soft)',
                      color: 'var(--color-brand-claude)',
                    }}
                  >
                    Claude Code · {aspect.ccName}
                  </span>
                </div>
                <div className="flex min-h-0 flex-1 items-center justify-center">
                  <ClaudeCodeObsAspectSvg aspectId={aspect.ccAspectId} />
                </div>
              </div>

              <div className="surface-outer flex flex-col p-4 sm:p-5 lg:h-[450px]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--color-brand-deepseek-soft)',
                      color: 'var(--color-brand-deepseek)',
                    }}
                  >
                    DeepSeek Harness · {aspect.dshName}
                  </span>
                </div>
                <div className="flex min-h-0 flex-1 items-center justify-center">
                  <DeepSeekObsAspectSvg aspectId={aspect.dshAspectId} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-brand-claude-soft)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                  Claude Code · {aspect.ccName}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={aspect.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-brand-deepseek-soft)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                  DeepSeek Harness · {aspect.dshName}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={aspect.dshTakeaway} />
                </p>
              </div>
            </div>

            <div className="surface-outer rounded-2xl p-4">
              <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                工程选型建议
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={aspect.whenToChoose} />
              </p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="surface-outer p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--color-signal-soft)', color: 'var(--color-signal)' }}
            >
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                线上排障与发版验收实战台
              </h3>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                切换 5 个高频排障与 CI 验收场景，对照两家各自用什么工具链、检查规则与数据结构兜底
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {OPS_SCENARIOS.map((item) => {
            const selected = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScenarioId(item.id)}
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
          key={scenario.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-4 space-y-3"
        >
          <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold" style={{ color: 'var(--color-signal)' }}>
                工程场景 · {scenario.shortTitle}
              </span>
              <span className="text-[11.5px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                验收目标：{scenario.goal}
              </span>
            </div>
            <p
              className="mt-2 rounded-xl px-3 py-2 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
              }}
            >
              {scenario.situation}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-brand-claude-soft)',
                    color: 'var(--color-brand-claude)',
                  }}
                >
                  Claude Code
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {scenario.ccVerdict}
                </span>
              </div>
              <div className="mt-2.5 text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                核心手段：{scenario.ccTool}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={scenario.ccDetail} />
              </p>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-bg-nested)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-brand-deepseek-soft)',
                    color: 'var(--color-brand-deepseek)',
                  }}
                >
                  DeepSeek Harness
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {scenario.dshVerdict}
                </span>
              </div>
              <div className="mt-2.5 text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                核心手段：{scenario.dshTool}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={scenario.dshDetail} />
              </p>
            </div>
          </div>

          <div
            className="rounded-xl px-4 py-2.5 text-[12.5px] leading-relaxed"
            style={{ backgroundColor: 'var(--color-bg-nested)', color: 'var(--color-text-secondary)' }}
          >
            <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
              工程共识：
            </span>
            <GlossaryText text={scenario.takeaway} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
