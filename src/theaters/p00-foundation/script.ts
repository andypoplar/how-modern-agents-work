import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const P00_ACTS: TheaterAct[] = [
  {
    id: 'p00-architecture-philosophy',
    tone: 'compare',
    badge: '00 · 架构哲学',
    title: '两大架构路线与团队选型',
    narration:
      '面对同一道“构建生产级 Agent”命题，Claude Code 与 DeepSeek Harness 从第 1 行代码起走向了两条路线：固定主循环、围绕单一模型打磨的单体架构，vs「一切皆插件」、连主循环都可替换的插件化架构。',
  },
];

export const P00_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '构建生产级 Agent 有两条典型路线：Claude Code 是固定主循环、围绕单一顶尖模型打磨的单体架构（异步生成器主循环 + 编译期裁剪 + 统一 Tool 接口，且主循环与 UI 单向解耦覆盖 CLI/无头/SDK），换取极低冷启动与极致体验；DeepSeek Harness 是「一切皆插件」、连主循环都可替换的插件化架构（Cordis 微内核 + 四层声明式装配 + Seam 解耦 + 严格事件溯源），支撑多形态交付与免改源码定制。两者没有绝对高下，取决于你是做垂直产品还是搭通用底座。',
  elevatorPoints: [
    {
      label: '一句话总括',
      tone: 'neutral',
      text: '生产级 Agent 架构存在两条典型路线：围绕单一模型打磨的单体架构，与「一切皆插件」的插件化架构。',
    },
    {
      label: 'Claude Code · 单体架构',
      tone: 'claude',
      text: '固定 async function* 主循环 + 编译期裁剪 + 统一 Tool 接口（主循环与 UI 解耦，覆盖 CLI/无头/SDK），换取极速启动与流畅体验。',
    },
    {
      label: 'DeepSeek Harness · 插件化架构',
      tone: 'deepseek',
      text: 'Cordis「一切皆插件」（连主循环可换）+ 四层声明式装配 + Seam 接口解耦 + 严格事件溯源，统一交付多端与双语 SDK。',
    },
    {
      label: '选型收尾',
      tone: 'neutral',
      text: '小团队做单一模型垂直产品学 CC 起步；要做多端 SDK、远端沙箱与企业免改源码定制则选 DSH 底座。',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么一家选单体架构，另一家要做全插件微内核？各自利弊是什么？',
      summary:
        '架构由产品定位倒推：单一模型垂直产品怕过度抽象拖慢速度，多端开放底座怕主循环与业务耦死。',
      claudeCode: [
        {
          title: '单仓单体 + Bun 编译期裁剪',
          bullets: [
            { label: '前提', text: '聚焦本机 CLI + 自家 Claude 模型，不需要兼容多模型或替换主循环' },
            { label: '裁剪', text: '内部实验特性（REACTIVE_COMPACT / CONTEXT_COLLAPSE 等）靠编译期 feature() 宏直接做死代码消除，物理不进外部发行包' },
            { label: '外围扩展', text: '用户 90% 的定制靠 Hook、MCP、Skill 和 Subagent 就能满足' },
          ],
        },
        {
          title: '收益与代价',
          bullets: [
            { label: '收益', text: '启动关键路径约 235ms、主循环直接调用、从入口排到 query() 一条调用链' },
            { label: '代价', text: '运行期无法用配置文件把主循环、存储或底层文件系统整块替换' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: 'Cordis 全插件微内核 + 分层配置装配',
          bullets: [
            { label: '前提', text: '一套底座要同时交付 Web、桌面端、CLI、双语 SDK、ACP 五种端，还要支持企业免改源码定制' },
            { label: '机制', text: '无特权核心：连 ReAct 主循环都是普通插件，按 static inject 自动排布启停，四层 YAML（Bundle → Profile → Home → --patch）拼装多端' },
            { label: '防残留', text: '每次注册必须经 ctx.effect() 绑定清理函数，热重载、卸载或初始化失败时按逆序彻底撤销' },
          ],
        },
        {
          title: '收益与代价',
          bullets: [
            { label: '收益', text: '支持多团队并行开发与热替换，一份 cordis.patch.yml 就能换掉路由、存储甚至主循环' },
            { label: '代价', text: '框架门槛和前置约束重（每项能力都要守 Seam 三层契约与卸载零残留测试），小团队起步成本高' },
          ],
        },
      ],
    },
    {
      question: '2. 从 0 到 1 带队自研生产级 Agent，该学哪一家？怎么分阶段演进？',
      summary:
        '别让 5 人团队第一天就抄全套微内核，也别在做平台时把主循环和本机 API 焊死：按 CC 起步拿体验，但第一天埋下 DSH 的 3 个低成本习惯。',
      claudeCode: [
        {
          title: '阶段一（0 → 1 垂直 MVP）：按 Claude Code 起步拿体验',
          bullets: [
            { label: '主循环', text: '单仓库 + 原生 async function* 跑单一 ReAct 循环，自带流式输出与 return 级联中止' },
            { label: '工具并发', text: '统一一套 Tool 接口（Schema 校验 + isConcurrencySafe 默认 false），先做流式只读并发 + 写独占' },
            { label: '成本红线', text: '压缩先走免费本地裁剪（大输出存盘、清旧工具结果）再做摘要，固定系统前缀保护 KV Cache' },
            { label: '早期扩展', text: '优先靠 MCP / Hook / Skill 接外部定制，不急着把内核拆成插件平台' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '第一天就该埋下的 3 个低成本习惯（防后期推倒重写）',
          bullets: [
            { label: '习惯 1', text: '用户输入、回复与工具结果从第一天起只追加写 JSONL 日志，方便排障与恢复' },
            { label: '习惯 2', text: '给 fs / shell / sandbox 留一层薄接口，不把本机 API 写死在业务工具里' },
            { label: '习惯 3', text: '搭「只 Mock 模型流、跑真实工具和磁盘验收」的离线回放测试，零 API 费防改崩' },
          ],
        },
        {
          title: '阶段二（何时升级为微内核平台？）',
          bullets: [
            { label: '触发信号', text: '① 要同时维护 Web / 桌面 / CLI / SDK 多端；② 多团队往内核插能力；③ 企业要求免改源码定制与强审计' },
            { label: '演进顺序', text: '先切只追加日志 + 投影视图 → 再把压缩/重试抽成事件中间件 → 最后上配置分层装配与微内核' },
          ],
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '产品定位',
      claudeCode: '围绕单一主力模型打磨的单体终端 Agent',
      deepseekHarness: '面向多端多模型的插件化 Agent 平台底座',
    },
    {
      dimension: '内核与扩展',
      claudeCode: '固定内核 + 编译期裁剪 + 外围 Hook / MCP / Skill',
      deepseekHarness: 'Cordis 一切皆插件（连主循环可换）+ 卸载自动清理残留',
    },
    {
      dimension: '交付形态',
      claudeCode: '单一 CLI 二进制（交互终端 + 批处理脚本 / SDK）+ 自研终端渲染',
      deepseekHarness: '四层 YAML 声明式装配 Web / 桌面 / CLI / 双语 SDK / ACP',
    },
    {
      dimension: '跨环境解耦',
      claudeCode: '统一 Tool 接口直连本机 API（隔离靠沙箱 / Worktree / Claude Code Remote）',
      deepseekHarness: 'Seam 接口与实现解耦，换底层后端即可零改动切 SSH / 沙箱',
    },
    {
      dimension: '数据与状态根基',
      claudeCode: '内存状态主驱 + 同步保存 JSONL，控制流直观轻量',
      deepseekHarness: '严格事件溯源 + Surface 投影双视图 + 跨版本无损迁移',
    },
  ],
};
