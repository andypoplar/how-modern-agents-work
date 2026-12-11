import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DeepSeekSafetyAspectSvg,
  type DeepSeekSafetyAspectId,
} from './DeepSeekSafetyAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface DeepSeekSafetyAspectSpec {
  id: DeepSeekSafetyAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_SAFETY_ASPECTS: DeepSeekSafetyAspectSpec[] = [
  {
    id: 'knobs-approval',
    code: '01',
    shortLabel: '双维度预设与一次性审批',
    title: '沙箱模式与审批策略彼此独立，所有人工放行仅限当次且强制留痕',
    overview:
      'DeepSeek Harness 不维护复杂的命令白名单规则表，而是把权限拆成“沙箱范围”和“审批策略”两个独立维度，并通过解耦前端的审批接口保证无人接管就拒绝、每次审批必落审计日志。',
    metaCells: [
      { label: '权限拆分', value: '沙箱模式 × 审批策略' },
      { label: '审批结果', value: '固定 4 态 · 仅当次有效' },
      { label: '审计保障', value: 'asked + decided 成对必落盘' },
    ],
    keyPoints: [
      {
        heading: '两个独立配置维度，打包成清晰的用户预设',
        body: 'dsh-permission-presets 把 SandboxMode（read-only / workspace-write / danger-full-access）和 ApprovalPolicy（ask / never）组合成快捷预设，但具体执行权仍留在各自服务里；不匹配任何预设的组合自动显示为只读的 custom，避免配置互相覆盖。',
      },
      {
        heading: 'ctx.approval 与前端解耦，never 策略在分发前直接拦截',
        body: 'dsh-user-approval 通过 approval/request 事件链把审批交给 Web 弹窗、CLI 或外部审批服务。策略为 never 时直接在服务内部、事件分发之前确定性拒绝，后续插件插队也绕不过去；没有审批端接管或处理报错一律转为 unavailable 并拒绝执行。',
      },
      {
        heading: '放行严格一次性、成对写审计日志且不破缓存',
        body: '审批只能在活跃轮次内发起，顺序把 approval/asked 与 approval/decided 两条记录写入本地日志（写日志失败就直接拒绝，绝不留无记录放行）；批准结果只对这一次调用有效（allowed-once），绝不积累永久白名单；策略变化追加在历史末尾通知模型，不破坏系统前缀缓存。',
      },
    ],
    file: 'packages/interaction/user-approval/src/index.ts · permission-presets/src/index.ts',
    codeSnippet:
      'ApprovalOutcome = "allowed-once" | "rejected" | "cancelled" | "unavailable" // never blocks before waterfall',
  },
  {
    id: 'sandbox-escalation',
    code: '02',
    shortLabel: '统一 OS 沙箱与单次提权',
    title: '一套沙箱策略统管本地与远端，被拦后允许写明理由申请一次审批重试',
    overview:
      '与其跟千变万化的 Shell 语法玩猫鼠游戏，DeepSeek Harness 把防线沉到操作系统和文件写入层，让 Bash、文件系统、终端和 SSH 远端共用同一份目录权限边界。',
    metaCells: [
      { label: '统一策略', value: 'ctx.sandboxPolicy 逐次计算' },
      { label: '多端实现', value: 'bwrap/Landlock · Seatbelt · Win ACL' },
      { label: '提权闭环', value: '被拦 → 说明理由 → 单次审批重试' },
    ],
    keyPoints: [
      {
        heading: '统一计算沙箱策略，彻底杜绝各工具边界不一致',
        body: 'ctx.sandboxPolicy.resolve() 按“已批准单次模式 > 会话最新 sandbox/mode 事件 > 部署默认 read-only”逐次计算，同时带上会话当前目录与额外可写目录，供 Bash、文件系统、终端和 SSH 远端共同使用；切换目录或 worktree 时，所有工具的写入边界同步跟着走。',
      },
      {
        heading: '三端本地沙箱，如实上报完整度且绝不无隔离放行',
        body: 'dsh-sandbox-local 按系统自动选择沙箱后端（Linux 优先 bwrap 再降级 Landlock、macOS 用 Seatbelt、Windows 为每会话分配独立私有 Temp 与 SID/ACE），并如实报告 enforcement 是 full 还是 partial。如果缺少可用沙箱，直接抛 SANDBOX_UNAVAILABLE 终止，绝不偷偷降级为无隔离执行。',
      },
      {
        heading: 'stderr 区分故障与拦截，支持同轮次单次审批提权',
        body: '每个沙箱后端自带专属的 runnerFailureRules 与 denialSignatures：先判断是不是沙箱自身坏了，再判断是不是命令撞上了权限限制。被拦后模型可以带上最小所需模式 sandbox_permissions 和一句理由 justification，经本机 ctx.approval 请用户确认，通过后仅放宽这一次重试，不改常驻边界。',
      },
    ],
    file: 'packages/sandbox/sandbox/src/index.ts · sandbox-policy · sandbox-local · tool-bash',
    codeSnippet:
      'ctx.sandbox.confine(argv, policy) → { argv, enforcement: "full"|"partial", runnerFailureRules, denialSignatures }',
  },
  {
    id: 'auto-review',
    code: '03',
    shortLabel: 'Auto Review 逐调用审核',
    title: '执行前拦截原生与 PTC 内部调用，裁剪正文防忽悠并复用前缀缓存',
    overview:
      '面对希望减少人工打扰、又不愿完全放开裸奔的场景，dsh-experimental-auto-review 在每次工具真正运行前派独立审核请求把关，并在拒绝时无缝衔接人工审批或无头拦截。',
    metaCells: [
      { label: '审核范围', value: '原生工具 + PTC tools.* 内部调用' },
      { label: '防忽悠与缓存', value: '去掉正文/输出 · 保留前缀命中缓存' },
      { label: '风险分级', value: 'low 放行 · medium 核授权 · high 必拒' },
    ],
    keyPoints: [
      {
        heading: '实验插件默认关闭，覆盖原生与 PTC 内部调用',
        body: '该功能作为独立实验包默认关闭，只能在当前会话手动开启（不可设为未来会话默认），开启时绑定 Full access 沙箱和 ask 审批策略。它在 tools/pre-execute 最前段拦截每一次原生工具与 PTC 沙箱发回宿主的 tools.* 子调用（明确说明 PTC 内直接 Node 副作用不在此列）。',
      },
      {
        heading: '去掉不可信自辩，按顺序追加历史复用 KV Cache',
        body: '给审核模型发请求时，排除主 Agent 的 system/message、回复正文、思考过程和全部工具结果，只按顺序放入固定 REVIEW_POLICY、当前工作目录、真实用户指令（或直接父级委派）、首次用到的冻结 tool-schema 与待审调用；每次审核都以前面全部审核消息开头，稳定复用服务端 Prompt Cache。',
      },
      {
        heading: '严格 JSON 三级判定与人工/无头分流',
        body: '审核模型必须输出合法 JSON（low + allow / medium + allow|deny / high + deny），格式错或请求失败一律报 AUTO_REVIEW_FAILED 且绝不执行。被拒后，交互会话（ask）转给 ctx.approval 请人类定夺，原始审核理由只给人看、不回流主模型；子 Agent 和无头模式（never）则直接终结返回 AUTO_REVIEW_DENIED。',
      },
    ],
    file: 'packages/experimental/auto-review/src/index.ts · cordis.patch.yml',
    codeSnippet:
      'pre-execute(native & PTC inner) → strip(assistant, reasoning, toolResults) → JSON{ risk: low|medium|high }',
  },
  {
    id: 'credentials-guards',
    code: '04',
    shortLabel: '单向密钥与文件/防循环保护',
    title: '配置零明文的单向密钥服务 + 防软链接逃逸文件限制 + 先读后改与防死循环',
    overview:
      '除了命令沙箱和人工审批，DeepSeek Harness 还把防密钥泄露、防盲目覆写文件和防模型陷入死循环拆成彼此解耦、可按需启用的底层保护插件。',
    metaCells: [
      { label: '密钥边界', value: '只存变量名 · 只写不可读' },
      { label: '文件保护', value: '共享可写目录 + 先读后改' },
      { label: '循环保护', value: '重复调用提醒 + 超时强制截止' },
    ],
    keyPoints: [
      {
        heading: 'dsh-credentials：配置不存明文，前端和模型永远读不到密钥',
        body: '配置文件里只写环境变量名 CredentialRef，从不把明文密钥写进磁盘配置；每次实际发请求时实时读取环境变量，换密钥无需重启立刻生效且空字符串一律视作未配置。CredentialsController 只提供单向写入接口，没有读明文接口，describe() 仅返回脱敏预览，并靠 modifyRecord 跨进程锁避免 OAuth 并发刷新冲突。',
      },
      {
        heading: 'dsh-fs-sandbox 与先读后改双重文件保护',
        body: 'dsh-fs-sandbox 与 Seatbelt 共用同一份可写目录函数，每次写入、编辑、删除或移动前重新解析真实路径，防范软链接指向工作区外，越界返回 FS_SANDBOX_DENIED；可选插件 dsh-fs-observation-policy 要求“先读再改”并核对版本，没读过报 FS_NOT_OBSERVED，外部被改动过报 FS_STALE_VERSION。',
      },
      {
        heading: '工具流水线底层保护与 packages/guard/ 防空转',
        body: '工具参数进门先 deepFreeze 冻结防止前置插件篡改，审批之后另设不可翻盘的 ctx.tools.guard() 检查，MCP 报错自动执行 [redacted] 脱敏；packages/guard/ 下的 repeat-tool-reminder 与 timeout-policy 分别遏制重复调用死循环和单个工具卡死拖垮整场会话。',
      },
    ],
    file: 'packages/credentials/credentials/ · packages/fs/fs-sandbox/ · fs-observation-policy/ · packages/guard/',
    codeSnippet:
      'CredentialRef(write-only) + SandboxedFS(renormalize) + FS_NOT_OBSERVED/STALE + deepFreeze + ctx.tools.guard()',
  },
];

export function DeepSeekSafetyView() {
  const [activeId, setActiveId] = useState<DeepSeekSafetyAspectId>('knobs-approval');
  const activeIdx = DEEPSEEK_SAFETY_ASPECTS.findIndex((a) => a.id === activeId);
  const spec = DEEPSEEK_SAFETY_ASPECTS[activeIdx] ?? DEEPSEEK_SAFETY_ASPECTS[0];

  const handleStep = (delta: number) => {
    const nextIdx = (activeIdx + delta + DEEPSEEK_SAFETY_ASPECTS.length) % DEEPSEEK_SAFETY_ASPECTS.length;
    setActiveId(DEEPSEEK_SAFETY_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {DEEPSEEK_SAFETY_ASPECTS.map((item) => {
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
            aria-label="上一道防线"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1.5 font-mono-num text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {DEEPSEEK_SAFETY_ASPECTS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一道防线"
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
                DeepSeek Harness · 防线 {spec.code}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                {spec.shortLabel}
              </span>
            </div>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              按防线独立切换
            </span>
          </div>

          <motion.div
            key={spec.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-0 flex-1 items-center justify-center"
          >
            <DeepSeekSafetyAspectSvg aspectId={spec.id} />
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
              DEFENSE {spec.code}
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
                <div className="mt-0.5 text-[11px] font-bold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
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
