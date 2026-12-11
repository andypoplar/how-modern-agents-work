import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DeepSeekObsAspectSvg,
  type DeepSeekObsAspectId,
} from './DeepSeekObsAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface DeepSeekObsAspectSpec {
  id: DeepSeekObsAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_OBS_ASPECTS: DeepSeekObsAspectSpec[] = [
  {
    id: 'otel-feedback-export',
    code: '01',
    shortLabel: 'OTel 双通道与反馈导出',
    title: '不装全局 Provider 的双通道隔离，默认仅在用户主动反馈后才导出日志',
    overview:
      'DeepSeek Harness 把 OpenTelemetry 做成极克制的底层服务：普通产品埋点与完整会话日志物理分道，默认拒绝静默全量上传，只有用户主动点反馈才上报截至当时的历史。',
    metaCells: [
      { label: '通道隔离', value: '产品埋点 / 会话日志彻底分开' },
      { label: '上传条件', value: 'FEEDBACK_ONLY（拒绝 FULL）' },
      { label: '体积与超时', value: '4MB 上限 · 3s 退出排空' },
    ],
    keyPoints: [
      {
        heading: 'ctx.otel 不装全局 Provider、不采集自监控数据',
        body: 'dsh-otel 只有在业务显式调用 createEventReporter 或 createSessionLogReporter 时才创建独立的导出器、队列和 HTTP 连接池，不偷读环境变量里的认证头与 TLS 配置，并关闭 OTel 自监控指标避免回灌噪声。',
      },
      {
        heading: '4MB 请求体积控制与按批打包上报',
        body: '会话通道严控压缩前整包 ≤ 4,000,000 字节，单条超限事件直接拒绝并告警、绝不悄悄截断；支持逐条（per-event）和按批（per-batch：128 条 / 1MB / 1s 窗口）两种粒度，带上格式版本与连续序号区间，串行发送排队批次。',
      },
      {
        heading: '严格 FEEDBACK_ONLY：绝不借隐式事件静默上传',
        body: 'dsh-session-telemetry-otel 拒绝 FULL 模式：只有在活跃会话里收到新的文本反馈、评分、备注或撤回，才释放截至该事件的日志前缀；发模型请求、恢复历史会话、热重载以及父会话反馈都不触发上传，直接调用 emit() 无效。',
      },
    ],
    file: 'packages/telemetry/otel/src/index.ts · packages/session/session-telemetry-otel/src/index.ts',
    codeSnippet:
      'mode: FEEDBACK_ONLY (reject FULL) | maxRequestBytes: 4_000_000 | per-batch(128, 1MB) | shutdownTimeout: 3000ms',
  },
  {
    id: 'redaction-handoff',
    code: '02',
    shortLabel: '出口脱敏与幂等去重',
    title: '本地主日志永不改写，外发副本走报错即拦的脱敏链与服务端去重',
    overview:
      '本地事件日志必须保留完整原文以支撑断点恢复，但发往远端采集端的副本必须可清洗。dsh-session-telemetry 把捕获、脱敏和异步入队拆成了清晰的流水线。',
    metaCells: [
      { label: '脱敏机制', value: 'record waterfall 脱敏链' },
      { label: '异常处理', value: '报错或丢元数据立即拦截' },
      { label: '服务端去重', value: '(session.id, version, seq)' },
    ],
    keyPoints: [
      {
        heading: '只清洗外发深拷贝，本地完整日志一字节不动',
        body: '协调器先复制不含 data 的 sourceEvent 外层元数据与独立的 body 内容副本，再送入 sessionTelemetry/record 脱敏链逐层替换敏感信息；无论外发副本怎么删改，本地主日志永远保持原样。',
      },
      {
        heading: '脱敏报错立刻拦截，绝不把未清洗原文发出去',
        body: '任一脱敏插件抛出异常，或返回的新对象弄丢了 sourceEvent，系统立即拦下该条事件并内部消化错误（绝不影响 Agent 主循环）。同时明确说明框架本身不内置默认脱敏词库，向共享采集端导出时由部署方配置完整规则。',
      },
      {
        heading: '异步内存入队 + 服务端三字段幂等去重',
        body: 'emit() 严格非阻塞入队，靠模块级 WeakMap<Session, seq> 记下已提交给队列的最高序号（重启后再点反馈可能重发以前的前缀），采集端展开批次后统一按 (session.id, session.format_version, event.seq) 去重。',
      },
    ],
    file: 'packages/session/session-telemetry/src/index.ts · coordinator.ts',
    codeSnippet:
      'copy(sourceEventWithoutData, body) → sessionTelemetry/record (throw → drop) → dedup(sessionId, formatVer, seq)',
  },
  {
    id: 'keyless-snapshot',
    code: '03',
    shortLabel: '无密钥快照与磁盘验收',
    title: 'Headless/SDK/ACP/Web 四端无密钥回放，直接验证真实磁盘结果',
    overview:
      '大模型输出不稳定、CI 又不能每次烧真 API Key，DeepSeek Harness 的解法是：只把模型响应流换成录制回放，其余全跑真实构建产物并直接验收磁盘文件变化。',
    metaCells: [
      { label: '四端覆盖', value: 'Headless · SDK · ACP · Web' },
      { label: '运行方式', value: '真 lib/bin.js · CI 只读 replay' },
      { label: '验收铁律', value: 'workspace.expected/ 逐字节验盘' },
    ],
    keyPoints: [
      {
        heading: '只 Mock 模型响应流，其余全部跑真实构建产物',
        body: 'test:snapshot 用真实子进程启动打包后的 lib/bin.js（不走 tsx），挂载真实主循环、工具流水线、沙箱和 JSONL 写盘，仅由 dsh-llm-replay 注入录制好的最新版本模型流；CI 强制只读 DSH_SNAPSHOT=replay，覆盖 TS/Python SDK 与 Chromium/WebKit Web 端。',
      },
      {
        heading: 'normalizeSessionSnapshot 归一化 + 独立核对提示词和 Schema',
        body: '把跨父子会话的动态 ID 替成按出现顺序编号的稳定占位符，目录替成 {{cwd}}，系统提示词与工具 Schema 擦除为 {{system}} / {{tools}} 并由同类唯一样本独立核对 system-prompt.expected.md 与 tool-schemas.expected.json，格式不对直接拦截。',
      },
      {
        heading: '验证真实磁盘而非模型口头汇报 + 真实入口冒烟',
        body: '会改文件的场景独立比对整个 workspace.expected/ 目录且录制/刷新命令绝不自动改写它，防止模型撒谎“改完了”；built-bin.e2e.ts 专门抓打包导出回归（如事故 0001），并保留真实 API 的 test:e2e 冒烟（没配密钥自动跳过）。',
      },
    ],
    file: 'docs/testing.zh.md · packages/test-support/session-snapshot/src/normalize.ts · suite.ts',
    codeSnippet:
      'DSH_SNAPSHOT=replay → lib/bin.js + dsh-llm-replay → normalize({{cwd}}, {{system}}, {{tools}}) + workspace.expected/',
  },
  {
    id: 'gates-persistence',
    code: '04',
    shortLabel: '100% 覆盖与日志版本兼容',
    title: '逐文件 100% 覆盖率、纯 Node 性能基准与持久化格式结构哈希校验',
    overview:
      '几十个插件包高频迭代还能放心发版，靠的是 CI 自动把关四件事：代码覆盖率、插件热卸载零残留、纯 Node 性能预算，以及跨版本历史会话的读写兼容性。',
    metaCells: [
      { label: '代码质量', value: '逐文件 100% 覆盖 + 热卸载清理' },
      { label: '性能预算', value: '纯 Node（禁 TSX）卡耗时与堆' },
      { label: '历史兼容', value: '16 位结构哈希 + 已锁定基线' },
    ],
    keyPoints: [
      {
        heading: '逐文件 100% 覆盖率 + 每个注册表必测热卸载清理',
        body: 'test:coverage 对 packages/*/*/src 拆并发分区跑逐文件 100% 覆盖（没覆盖到的行先排查是不是死代码直接删掉，而不是硬凑单测）；每个注册表必配 HMR dispose 测试确认卸载后零残留，子进程异常退出自动打印 PID、文件和信号。',
      },
      {
        heading: '纯 Node 跑性能基准，绝不让 TSX 扭曲耗时数据',
        body: 'test:bench 先构建 library 和 worker，在纯 Node 下按真实用户操作路径（如打开大历史会话）卡死耗时、堆内存与规模增长预算，作为 Linux PR 必过检查。',
      },
      {
        heading: '持久化格式哈希表：像管数据库迁移一样管会话日志',
        body: 'docs/persistence-changes/ 提取会话头、JSONL 头行与全部事件生成 16 位十六进制结构摘要（.schema.json）与不可改动的 finalized/vN.json 基线。加可选字段或高 data.version（保留旧分支）可 same-version；破坏性改动或碰 @persistenceReserved 禁区强制人工评审或 version-bump。',
      },
    ],
    file: 'docs/testing.zh.md · docs/persistence-changes/README.zh.md · scripts/persistence-finalization.ts',
    codeSnippet:
      'per-file 100% coverage + HMR dispose + pure-Node bench + 16-hex .schema.json (same-version | version-bump)',
  },
];

export function DeepSeekObsView() {
  const [activeId, setActiveId] = useState<DeepSeekObsAspectId>('otel-feedback-export');
  const activeIdx = DEEPSEEK_OBS_ASPECTS.findIndex((a) => a.id === activeId);
  const spec = DEEPSEEK_OBS_ASPECTS[activeIdx] ?? DEEPSEEK_OBS_ASPECTS[0];

  const handleStep = (delta: number) => {
    const nextIdx = (activeIdx + delta + DEEPSEEK_OBS_ASPECTS.length) % DEEPSEEK_OBS_ASPECTS.length;
    setActiveId(DEEPSEEK_OBS_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {DEEPSEEK_OBS_ASPECTS.map((item) => {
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
            aria-label="上一个模块"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1.5 font-mono-num text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {DEEPSEEK_OBS_ASPECTS.length}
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
                  backgroundColor: 'var(--color-brand-deepseek-soft)',
                  color: 'var(--color-brand-deepseek)',
                }}
              >
                DeepSeek Harness · 维度 {spec.code}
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
            <DeepSeekObsAspectSvg aspectId={spec.id} />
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
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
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
                    style={{ color: 'var(--color-brand-deepseek)' }}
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
              <div className="mt-0.5 break-all font-mono text-[11px]" style={{ color: 'var(--color-brand-deepseek)' }}>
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
