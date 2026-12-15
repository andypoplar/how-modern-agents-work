import {
  DeepSeekToolsAspectSvg,
  type DeepSeekToolsAspectId,
} from './DeepSeekToolsAspectSvgs';
import { AspectBookFlow } from '@/components/book/AspectBookFlow';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

interface AspectExample {
  title: string;
  payload: string;
}

export interface DeepSeekToolsAspectSpec {
  id: DeepSeekToolsAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  example: AspectExample;
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_TOOLS_ASPECTS: DeepSeekToolsAspectSpec[] = [
  {
    id: 'registry-snapshot',
    code: '01',
    shortLabel: '动态注册与快照',
    title: 'Cordis 动态总台按 Agent 精细裁剪，每步拍 ToolStep 快照防热更新错配',
    overview:
      '支持插件热插拔与多 Agent 共存的平台底座，不能靠静态清单管工具。DeepSeek Harness 用作用域交集滤网、动态开关和 47 行单步快照，把可见性与一致性管得严丝合缝。',
    metaCells: [
      { label: '注册形态', value: 'Cordis 动态微内核总台' },
      { label: '裁剪规则', value: 'restrict 交集只收不放' },
      { label: '防热更错配', value: 'ToolStep 严格 === 校验' },
    ],
    keyPoints: [
      {
        heading: 'restrict 只收不放，guidance 随工具同生共死',
        body: '每个工具附带使用说明 guidance，一旦对某 Agent 被禁用，说明也同步从系统提示词消失。对单 Agent 调用 restrict({ allow / deny }) 时多层规则取交集、只会越收越紧，且撤销滤网即刻复原；禁止对全局调用，allow 拼错名当场报错。',
      },
      {
        heading: '动态开关 + ToolStep 引用快照防中途热替换',
        body: '与状态绑定的工具（如计划模式退出工具）走 AgentToolRegistry 单 Agent 启停。每轮请求前 ToolStep.capture() 锁住本步所有工具对象引用，执行时用 === 严格比对——若思考途中被热替换或卸载，安全返回 UNKNOWN_TOOL，避免旧参数打到新实现上。',
      },
    ],
    example: {
      title: '插件热重载中途，ToolStep 如何防止参数错配？',
      payload:
        'T1 发请求前：ToolStep 锁住当前 search_v1 对象引用，发给模型 v1 参数格式\nT2 思考途中：插件热重载把总台里的 search 换成了新参数格式的 search_v2\nT3 开始执行：校验 snapshot.get("search") === registry.get("search") 失败\n→ 安全返回 UNKNOWN_TOOL 让模型下一轮按 v2 重试，绝不拿旧参数调用新逻辑',
    },
    file: 'packages/core/tools/src/index.ts:72, 273 · agent-tools.ts:16 · step.ts:15-47',
    codeSnippet:
      'ToolStep.capture(ctx.tools, agent) // 执行校验: this.entries.get(def.name) === def',
  },
  {
    id: 'native-vs-ptc',
    code: '02',
    shortLabel: 'Native ↔ PTC 代码沙箱',
    title: '换一个根注册表，工具零改动变成沙箱 TS SDK：20 轮往返压成 1 轮代码',
    overview:
      '工具插件只管注册自身能力，不关心“模型怎么调我”；通过 ctx.tools.setRoot() 切到 PTC 根注册表后，几十个工具自动转为独立 Node 沙箱里的编程 SDK，中间百万字数据就地消化不进上下文。',
    metaCells: [
      { label: '切换成本', value: 'setRoot() 一键切，工具零改动' },
      { label: '沙箱隔离', value: 'OS 沙箱 + 512 MiB + 禁 eval' },
      { label: '跨轮记忆', value: 'Scoped REPL 保留变量与 const' },
    ],
    keyPoints: [
      {
        heading: '4 道宿主管控闸，绝不绕过审批与限流',
        body: '① 每次 await tools.*() 通过 IPC 控制通道回宿主，按 <parent>:ptc:<n> 完整走完 5 关安检与独占屏障；② 按超时算硬总额度（默认 2 分钟上限 2,048 次调用），超限直接终止不给死循环机会；③ 默认全静默，仅显式 inspect() 输出才进上下文；④ 图片只传句柄，不 inspect(img) 不消耗多模态 Token。',
      },
      {
        heading: '独立子进程 + Scoped REPL 跨轮留变量 + 顺带撑起 workflow-ptc',
        body: '绝不在主进程 eval，而是在 OS 文件沙箱保护的独立 Node 子进程里运行（限 512 MiB 堆、64 MiB 输出、128 MiB IPC、128 在途调用）；Scoped REPL 跨轮保留顶层大数组且允许放心重用 const（重启丢状态发 state-lost 提醒）。同一沙箱底座还直接支撑 workflow-ptc 用 parallel(4096) / pipeline 编排最多 1,000 个子代理。',
      },
    ],
    example: {
      title: '扫 20 个文件找 TODO 超过 5 个的文件：Native vs PTC',
      payload:
        '[Native 原生] 往返 20 轮，把几十万字源码全灌进历史\n[PTC 沙箱代码（1 轮搞定）]\n  const files = await tools.glob("src/**/*.ts");\n  const hits = [];\n  for (const f of files) {\n    // 源码留在沙箱内存，绝不污染模型历史\n    const txt = await tools.read({ path: f });\n    const n = (txt.match(/TODO/g) || []).length;\n    if (n > 5) hits.push(f);\n  }\n  inspect(hits); // 仅 3 行筛选结果进上下文！',
    },
    file: 'packages/core/tool-registry-ptc/ · ptc-runtime-node/ · workflow-ptc/',
    codeSnippet:
      'ctx.tools.setRoot(ptcRegistry) → run_code: await Promise.all(files.map(tools.read)); inspect(res)',
  },
  {
    id: 'batch-pipeline',
    code: '03',
    shortLabel: '并发池与三阶段 5 关',
    title: '先写日志再进上限 10 滑动并发池，参数冻结禁修改，审批后再设一票否决硬守卫',
    overview:
      '批调度（batch.ts）和单次三阶段 5 关流水线（prepare → dispatch → complete）清晰分工：只让中间 dispatch 重叠并发，前后死守模型原始顺序与审计回放一致性。',
    metaCells: [
      { label: '批并发调度', value: '上限 10 滑动池 + 写独占屏障' },
      { label: '参数一致性', value: 'deepFreeze 禁审批链修改' },
      { label: '底线硬守卫', value: 'ctx.tools.guard() 一票否决' },
    ],
    keyPoints: [
      {
        heading: '批调度：默认串行 + 滑动并发池 + 独占屏障与取消补齐',
        body: '先等整步写入日志获取永久序号；仅 isConcurrencySafe(args) 明确返回严格 true 才进上限 10 的滑动池（Promise.race 补位）。遇写操作立刻立屏障，等前组在 slots 里按原序提交完毕再独占执行；中途取消时已启动项等其安全退出，未启动项由 settlement.skip() 按序补写失败结果保证配对。',
      },
      {
        heading: 'prepare：参数冻结 + 可商量审批 + 不可绕过的 guard()',
        body: '参数进门立刻 deepFreeze 只读冻结，刻意禁止 pre-execute 修改参数以保证日志、界面与实际执行 100% 一致。排在审批之后的 ctx.tools.guard() 只能返回拒绝理由或弃权，哪怕全自动免审模式也无法绕过；同时校验工具环境归属防止误改宿主。',
      },
      {
        heading: 'dispatch 与 complete：中间件包装、双通道与只读广播',
        body: 'dispatch 挂 tools/execute 中间件（超时/重试），产出冻结 JSON value（给 PTC）与渲染 content（给模型）双通道，协作式取消区分 ABORTED_BEFORE_DISPATCH。complete 按原序走 tools/post-execute（挂 spill-policy 大输出存盘与重复提醒，可 block 一票否决），最终冻结广播给 tools/result 监控插件。',
      },
    ],
    example: {
      title: '全自动免审模式下，为什么还需要 guard()？',
      payload:
        '场景：子 Agent 在同一轮输出了 [1. structured_output(交卷), 2. bash("rm tmp")]\n• 关 1 pre-execute：因为用户开了全自动免审模式，把第 2 步也改成了 allow\n• 关 2 ctx.tools.guard()：没有“放行”选项，只能“否决或弃权”\n→ 检测到该子 Agent 已交卷，直接一票否决第 2 步 bash，免审模式也绕不过！',
    },
    file: 'packages/core/tools/src/batch.ts:139-280 · pipeline.ts:26-700 · index.ts:583',
    codeSnippet:
      'prepare(deepFreeze → pre-execute → guard) → dispatch(并发池≤10, 双通道) → complete(post-execute → result)',
  },
  {
    id: 'seam-mcp',
    code: '04',
    shortLabel: '三层解耦与加固 MCP',
    title: '接口/后端/工具三层解耦零改动切沙箱与 SSH，MCP 补齐 5 项生产加固',
    overview:
      '底层执行载体与外部能力全部遵循接口解耦，确保同一套上层工具代码既能在本地、容器沙箱和远端 SSH 间无缝迁移，也能安全接管上百个外部 MCP 服务。',
    metaCells: [
      { label: '环境解耦', value: '换 Provider 零改动切 SSH' },
      { label: '按需加载', value: '宿主侧 on-demand 不绑厂商' },
      { label: '安全加固', value: '本地命名 + 凭据 [redacted]' },
    ],
    keyPoints: [
      {
        heading: '三层接口解耦（Seam 模式）+ 旁路规则插件即插即用',
        body: '将文件、Shell 与子进程拆为接口（Definition：ctx.fs）、后端（Provider：local / sandbox / ssh）和模型工具（Consumer，严禁直调 node:fs）。配置替换 Provider 即可让全部读写与终端工具零改动切到远端 SSH 并共享目录视图；像“先读才能改”做成旁路事件插件 fs-observation-policy，一行配置即可启停。',
      },
      {
        heading: 'MCP 生产级 5 项加固：命名、按需、重连、原子切换与脱敏',
        body: '① 强制按本地配置名拼 mcp__<local>__<tool>（非法字符附 12 位 SHA-256 防碰撞），不轻信远程自报名；② 超大服务开 toolLoading: "on-demand"，提示词只放 160 字极简目录并由 load_tools 现拉（不污染子代理）；③ 断线 500ms→30s 指数退避重连（最多 10 次），工具表原子切换；④ 报错与输出里的密钥和 OAuth Token 自动打码 [redacted]；⑤ 支持热增删启停。',
      },
    ],
    example: {
      title: '把本机工具整套切到远端 SSH 主机需要改几行工具代码？',
      payload:
        '上层工具（read / edit / grep / bash）：改 0 行（全部只调用 ctx.fs / ctx.shell）\n部署配置：把 provider 从 fs-local + subprocess-local 替换为 fs-ssh + subprocess-ssh\n防误操作：若某工具未声明支持远端环境，prepare 阶段直接报 ENVIRONMENT_UNSUPPORTED',
    },
    file: 'packages/fs/ · packages/shell/ · packages/mcp/mcp-client/',
    codeSnippet:
      'Consumer(tool-fs) → Definition(ctx.fs) ← Provider(local | sandbox | ssh) · MCP: on-demand + [redacted]',
  },
];

export function DeepSeekToolsView() {
  return (
    <AspectBookFlow
      items={DEEPSEEK_TOOLS_ASPECTS.map((item) => ({
        id: item.id,
        code: item.code,
        shortLabel: item.shortLabel,
        title: item.title,
        lead: item.overview,
        figure: <DeepSeekToolsAspectSvg aspectId={item.id} />,
        metaCells: item.metaCells,
        keyPoints: item.keyPoints,
        example: item.example,
        file: item.file,
        codeSnippet: item.codeSnippet,
      }))}
      accentColor="var(--color-brand-deepseek)"
      accentSoft="var(--color-brand-deepseek-soft)"
    />
  );
}
