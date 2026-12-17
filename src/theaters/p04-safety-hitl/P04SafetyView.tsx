import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AiAutoReviewSvg,
  PermissionApprovalSvg,
  StaticVsSandboxSvg,
  ThreatDefenseMatrixSvg,
} from './P04SafetySvgs';

const PERMISSION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '7 种模式 + 8 层规则拒绝优先，敏感目录排在免审之前，审批三路并发',
    points: [
      {
        label: '多模式与 8 层规则',
        text: '提供 5 种外部模式（default / acceptEdits / plan / bypassPermissions / dontAsk）与 2 种内部模式（auto / bubble）；汇总企业托管（只读不可删）、用户/项目/本地配置、命令行、斜杠命令与会话共 8 层规则，严格按 deny > ask > allow 裁决。',
      },
      {
        label: '免审前的硬底线',
        text: '对 .git/、.claude/、.gitconfig、.bashrc 等敏感路径保护（忽略大小写）以及显式 ask 规则均排在 bypassPermissions 之前，免审模式亦不可静默改写。',
      },
      {
        label: '三路并发确认',
        text: '交互终端同时启动人类弹窗（带 200ms 防误触宽限期与风险解释）、PermissionRequest Hook 与分类器，谁先出结果采用谁并取消其余两路；多代理下切换为协调器串行或信箱上交审批。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '「沙箱范围 × 审批策略」两正交维度，人工放行严格仅限当次且必写审计',
    points: [
      {
        label: '正交预设取代膨胀白名单',
        text: '拆成沙箱范围（read-only / workspace-write / danger-full-access）与审批策略（ask / never）两正交维度，打包成简洁预设。',
      },
      {
        label: '解耦前端与失败保守拒绝',
        text: '经 ctx.approval 事件链交由 Web / CLI / 外部审批端处理；策略为 never 时在分发前直接拒绝，无审批端接管或异常一律拒绝。',
      },
      {
        label: '单次生效与成对审计',
        text: '人工放行严格仅限本次调用（allowed-once），且须在活跃轮次内成对写入请求与决策审计日志，写入失败即拒绝执行。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '规则通配符积累习惯 vs 单次授权与最小配置心智',
    summary:
      '规则引擎配通配符便于沉淀高频安全命令，但规则越多越需防范绕过；双维度预设加严格单次授权边界干净，把安全重心下沉给底层沙箱。',
  },
];

const SANDBOX_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '四道启动前静态检查，另配可选 OS 沙箱',
    points: [
      {
        label: '环境变量过滤',
        text: '匹配规则前仅剥离 NODE_ENV、GOOS 等安全变量；PATH、LD_PRELOAD、DYLD_*、NODE_OPTIONS、PYTHONPATH 等可劫持加载的变量原样保留，禁止自动放行。',
      },
      {
        label: 'Tree-sitter 语法树拆解',
        text: '将管道、逻辑拼接与子 Shell 拆成单条子命令逐一校验，超 50 条子命令或解析失败一律转人工确认。',
      },
      {
        label: '23 项静态规则与双路径核验',
        text: '拦截命令替换与危险内置，禁止为 bash/sh/sudo/env 等裸 Shell 或包装器前缀自动建议永久规则，并做原路径与 realpath 双重软链接核验。',
      },
      {
        label: '可选 OS 沙箱',
        text: '支持 macOS Seatbelt / Linux namespaces 限制可写目录、外连域名白名单代理与子进程继承（关闭沙箱须显式声明并重走完整审批）。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '跨能力统一内核沙箱，绝不静默降级，被拦可申请单次提权',
    points: [
      {
        label: '统一策略边界',
        text: 'Bash、文件系统、终端与远端 SSH 共用逐次计算的 ctx.sandboxPolicy 写入边界，切换工作目录或 worktree 自动同步。',
      },
      {
        label: '三端内核隔离与严格失败',
        text: 'Linux 优先 bwrap 再降级 Landlock，macOS 用 Seatbelt，Windows 用受限令牌 ACL 与私有临时目录并上报完整度（full / partial）；缺少可用沙箱直接报错，绝不静默无隔离运行。',
      },
      {
        label: '单次审批提权',
        text: '按错误特征区分沙箱拦截后，允许模型说明最小权限与一句理由，经人工批准仅放宽这一次重试，不改常驻边界。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '事前静态语义防御 vs 内核边界强制隔离',
    summary:
      '权限审批管“允许调什么”，OS 沙箱管“进程真正能碰到哪些文件与网络”。无强制沙箱的终端离不开事前语法检查；统一内核沙箱加单次提权则从根上封堵大多数 Shell 绕过。',
  },
];

const AUTO_REVIEW_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '共同核心：防主模型自我辩护',
    tone: 'neutral',
    heading: '用 AI 审 AI 最大的风险是被说服，必须剔除主模型正文与思考过程',
    summary:
      '两套系统在引入独立 AI 安全审核时守住了同一铁律：绝不把主模型生成的回复正文与思考过程送给审核模型。哪怕主模型已被外部文档的提示注入攻破，审核模型也看不到任何辩解，只基于真实用户指令与待审调用参数做事实裁决。',
  },
  {
    tag: 'Claude Code · Auto Mode',
    tone: 'claude',
    heading: '64 → 4096 Token 两阶段分类器 + 4 类自然语言规则 + 连续被拒熔断',
    points: [
      {
        label: '4 类自然语言规则',
        text: '内置 allow（16 条）、soft_deny（62 条）、hard_deny（1 条：数据外泄）与 environment（21 条），表达“推开发分支放行、直推 main 拦截”等复杂语义，并注入静态 deny 防换工具绕过。',
      },
      {
        label: '两阶段分级审查',
        text: '阶段 1 用 64 Token 高召回快筛放行明显安全动作；仅标疑动作进阶段 2（4096 Token 带思考），结合用户指令与 CLAUDE.md 按“放行高门槛、收紧即生效”的不对称原则复核。',
      },
      {
        label: '熔断交回人工',
        text: '连续被拒 3 次或累计 20 次自动熔断转人工弹窗，无头模式直接报错退出。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · Auto Review',
    tone: 'deepseek',
    heading: '默认关闭按会话开启，覆盖原生与 PTC 子调用，追加历史复用缓存',
    points: [
      {
        label: '拦截范围与纯事实输入',
        text: '默认关闭、按会话手动开启，同时拦截原生工具与 PTC 回传宿主的 tools.* 子调用；剔除主系统提示词、正文、思考与工具输出，按序追加审核历史复用服务端缓存。',
      },
      {
        label: '严格 JSON 三级判定与降级',
        text: '强制返回 JSON 三级风险（low 放行 / medium 须明确授权 / high 数据外泄必拒，格式错或接口失败一律拒跑）；被拒后交互会话转人工（理由仅给人看不回流主模型），子代理与无头模式直接终结。',
      },
    ],
  },
];

const THREAT_DEFENSE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '陌生仓库准入与注入隔离',
    tone: 'claude',
    heading: '确认信任前禁用仓库脚本，结合角色隔离与外网白名单防投毒',
    points: [
      {
        label: '陌生目录信任确认',
        text: '首次进入未知目录必须通过 Trust Dialog，确认前全面禁用仓库自带 Hook 与 MCP 服务，防止克隆代码即触发自动执行。',
      },
      {
        label: '防提示注入外泄',
        text: '结合 API 消息 user / tool_result 角色隔离、防伪造提醒与 OS 沙箱域名白名单代理，阻断外部文档把敏感数据发往未授权外网。',
      },
    ],
  },
  {
    tag: '单向凭据隔离与文件双保护',
    tone: 'deepseek',
    heading: '配置只存凭据名不露明文，写文件前重解真实路径并校验先读再改',
    points: [
      {
        label: '单向凭据管理',
        text: '配置只存 CredentialRef 名称，密钥由仅当前 OS 用户可读的私密存储保管（环境变量后备），只提供写入与脱敏预览，界面与模型永远读不到明文；MCP 报错密钥自动脱敏为 [redacted]。',
      },
      {
        label: '路径解析与版本防覆写',
        text: '文件写入、编辑、删除或移动前重新解析真实路径防软链接逃逸，并可叠加“先读再改”旁路插件拦截未读覆写与过时版本冲突。',
      },
    ],
  },
  {
    tag: '典型攻防总结',
    tone: 'neutral',
    heading: '没有单一银弹，生产安全靠多层独立防线叠出纵深防御',
    summary:
      '面对篡改 .git/hooks、LD_PRELOAD 劫持或恶意文档窃密，任何单层防线都有盲区；只有将权限审批、静态检查或内核沙箱、隔离自辩的 AI 审核与单向凭据保护叠成独立防线，且任意一层异常时保守拒绝，才能真正兜底。',
  },
];

export function P04SafetyView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-permissions-hitl"
        numberLabel="9.1"
        shortLabel="权限分级与人工审批"
        title="面对读写文件和执行命令的高危权限，怎么分级放权并设计可靠的人工确认？"
        lead="步步弹窗会引发审批疲劳，全放开又风险极高；下面对比两套系统在权限模型、底线保护与人工确认上的工程设计。"
        isFirst
        figure={<PermissionApprovalSvg />}
        insights={PERMISSION_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-sandbox-inspection"
        numberLabel="9.2"
        shortLabel="命令检查与操作系统沙箱"
        title="面对 Shell 拼接、环境变量劫持与软链接逃逸，是在执行前拆语法还是在内核层锁死？"
        lead="简单正则白名单极易被 Shell 语法绕过；Claude Code 侧重启动前语法树拆解与静态规则，DeepSeek Harness 则把边界沉到操作系统沙箱。"
        figure={<StaticVsSandboxSvg />}
        insights={SANDBOX_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-ai-auto-review"
        numberLabel="9.3"
        shortLabel="AI 自动安全审核与防提示注入"
        title="让另一个 AI 替人审核高危操作时，怎么防止被提示注入劫持的主模型把审核模型也说服？"
        lead="长程无人值守任务需要能理解语义的自动审核，两套系统在引入独立审核模型时守住了同一条“隔离主模型自辩”铁律。"
        figure={<AiAutoReviewSvg />}
        insights={AUTO_REVIEW_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-threat-defense"
        numberLabel="9.4"
        shortLabel="典型攻防场景与纵深兜底"
        title="篡改 Git 钩子、LD_PRELOAD 劫持或恶意文档窃取密钥，两套体系各在哪一层拦住？"
        lead="把前三节防线放入真实攻防场景中验收，并补齐陌生仓库准入、单向凭据隔离与真实路径核验这几道底层兜底。"
        figure={<ThreatDefenseMatrixSvg />}
        insights={THREAT_DEFENSE_INSIGHTS}
      />
    </div>
  );
}
