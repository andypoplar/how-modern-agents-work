import { useState } from 'react';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AutonomyRuntimeSvg,
  DynamicWorkflowSvg,
  SubagentDelegationSvg,
  TeamCollaborationSvg,
  type AutonomyScene,
  type SubagentScene,
  type TeamScene,
  type WorkflowScene,
} from './P06MultiAgentSvgs';

interface SceneTabsProps<T extends string> {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}

function SceneTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: SceneTabsProps<T>) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </span>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex flex-wrap items-center gap-1 rounded-full p-1"
        style={{ backgroundColor: 'var(--color-tab-track)' }}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const SUBAGENT_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看前因',
    tone: 'accent',
    heading: '为什么 1 个 Agent 从头干到尾，很快会变慢、变贵还漏需求？',
    summary:
      '假设你让 1 个 Agent 排查整个项目的接口漏洞并逐个修复。它每搜一次文件、每读一段代码，几千字原始输出都会留进对话历史。读完 30 个文件后，上下文窗口大头全被排查日志占满——真正有用的结论也许只有 3 行，但后面每轮改代码都要带着这几十页废日志反复重算，既烧钱又容易把最早的要求挤出注意力焦点。',
  },
  {
    tag: '核心原理',
    tone: 'neutral',
    heading: '把子任务拆出去，为什么需要“空白”和“分叉”两条路，而且满额绝不能排队？',
    points: [
      {
        label: '空白上下文启动（隔绝噪声）',
        text: '派一个干净的新子 Agent 去翻代码、查文档，过程全关在它自己的窗口里，干完只把 3 行浓缩结论交回主 Agent。因为不带父级历史，还可以自由切换更便宜、更快的轻量模型或只读角色。',
      },
      {
        label: '上下文分叉（复用缓存）',
        text: '如果子任务强依赖主对话里已经讨论了半小时的复杂背景，从零复述既麻烦又费 Token。分叉模式直接复用父级已经算好的系统提示词、工具定义与历史前缀，只在末尾追加新指令——由于前缀逐字节一致，可直接命中服务端前缀缓存（KV Cache），不必把前面的长对话从头重算一遍。',
      },
      {
        label: '为什么活跃名额满了必须直接拒绝，绝不排队',
        text: '为了防止子 Agent 无限嵌套拖垮机器，系统通常会限制最大嵌套深度和整棵树同时活跃的子 Agent 数量。但如果 8 个名额占满后允许第 9 个请求“排队等空位”，就会发生经典死锁：占着槽位的子 Agent A 等孙子 B 完工才释放名额，而孙子 B 在队列里等 A 释放名额才能启动，双方永久卡死。因此满额必须立刻报错拒绝，倒逼模型先收尾已有任务。',
      },
    ],
  },
  {
    tag: '两家真实落地',
    tone: 'neutral',
    heading: 'Claude Code 与 DeepSeek Harness 分别怎么落这套机制？',
    points: [
      {
        label: 'Claude Code',
        text: '内置只读探索（Explore）、方案规划（Plan）和通用角色，两个只读角色都会裁剪编辑类工具并跳过项目长规则，其中 Explore 对外版默认用轻量模型快速检索，Plan 继承主模型做架构规划；省略子 Agent 类型时可走分叉路径，逐字节复用父级已渲染的系统提示词、工具定义与历史前缀，并在调用时拦截递归分叉。开启协调器模式后，主 Agent 只保留派发、中止和消息工具，专注拆解与汇总；多个子 Agent 并行改代码时，可通过 Git Worktree 各自检出独立工作目录，任务结束无改动自动清理。',
      },
      {
        label: 'DeepSeek Harness',
        text: '用同一套子 Agent 服务挂载 6 种后端：进程内提供空白启动（可换预设）与上下文分叉（截断至父级上一已完成轮次，锁定同预设保缓存）；进程外支持一次性调用 DSH SDK、标准 ACP 远端 Agent、Claude Code 与 Codex。默认最大深度 1、整棵树共享 8 个活跃名额（根 Agent 不占名额），满额立刻拒绝。本地子 Agent 完成任务且无待处理输入后退出内存并归还名额，后续发消息可从持久会话日志单独恢复该节点（还支持休眠态先切换模型再唤醒）。',
      },
    ],
  },
  {
    tag: '一句话选型',
    tone: 'neutral',
    heading: '查资料选空白，接着深聊选分叉，调用外部 Agent 选进程外一次性执行',
    summary:
      '凡是过程脏、结论短的调研类任务，优先空白启动保主对话清爽；只有高度依赖当前长上下文时才用分叉复用缓存；跨生态协作则通过进程外一次性调用解耦，不必维持长驻内存。',
  },
];

const TEAM_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看前因',
    tone: 'accent',
    heading: '从“主 Agent 派活”升级为“多 Agent 平级协作”，为什么会立刻撞上三个事故？',
    summary:
      '一旦任务大到需要几个 Agent 同时看同一张任务清单、改同一个代码库并互相传话，三个工程事故就会冒出来：① 两个 Agent 同时看到“任务 #3 待办”并伸手去领，后写入的把先领的悄悄覆盖掉；② 两个 Agent 同时修改同一个源码文件，后保存的把前者的改动直接抹掉；③ 某个已经被不可信网页内容注入的外部会话发来一条消息，如果接收方把它当成“真人发话”，就能借刀绕过权限防线。',
  },
  {
    tag: '核心原理',
    tone: 'neutral',
    heading: '用锁机制、工作目录隔离和消息来源边界，逐个堵住三个缺口',
    points: [
      {
        label: '防抢任务覆盖（文件锁 / 乐观锁 CAS）',
        text: '最朴素的做法是给每个任务单独存文件，改单任务锁单文件；更精细的做法是在内存中先将写入串行化，再引入“乐观锁（CAS）”——每个任务带一个版本号，认领时必须附带自己读到的旧版本号（如 v1）。先抢到的人把它改成 v2，慢一毫秒到达的请求因为还拿着旧 v1 会被立刻拒绝，重新读取任务板改领别的任务即可。同时用前置依赖图（DAG，即不允许循环依赖的任务顺序图）加环检测，防止任务 A 等 B、B 又等 A。',
      },
      {
        label: '防改代码覆盖（独立副本 vs 路径提醒）',
        text: '彻底不冲突的办法是 Git Worktree：利用 Git 原生能力给每个 Agent 建一个独立工作目录，改完再合并，缺点是多了目录维护和合并成本；更轻量的办法是大家共用同一个目录，但在任务板上提前声明各自要改的文件路径，一旦发现两个进行中任务路径重叠就发提醒让大家错开。',
      },
      {
        label: '防跨会话越权（入站不授信，跨机必确认）',
        text: '平级 Agent 之间发消息必须显式调用消息工具（普通回复队友看不见）。系统把其他会话发来的入站消息明确标成“跨会话来源”，绝不等同于真人审批；而向外发往另一台机器的消息更被划进不可豁免的安全红线，哪怕用户开了自动放行模式，也要弹窗让真人点确认。',
      },
    ],
  },
  {
    tag: '两家真实落地',
    tone: 'neutral',
    heading: 'Claude Code 重物理隔离与跨会话闸门，DeepSeek Harness 重乐观锁任务板',
    points: [
      {
        label: 'Claude Code',
        text: '采用“一任务一 JSON 文件”存共享任务列表并双向记录依赖关系：改单任务只锁单文件，新建任务分配递增 ID 时才加目录锁，结合已有文件与重置时保存的高水位标记，防止编号冲突或复用。显式消息工具支持同队点对点、全队广播、本机套接字跨会话与远程桥接跨机通信；入站消息标记跨会话来源，跨机发信触发不可豁免的人工确认。代码并发写冲突靠 Git Worktree 物理解决。',
      },
      {
        label: 'DeepSeek Harness',
        text: '根会话开启团队模式后，Agent 树共享一张持久化任务板（默认上限 256 个活跃任务），前置依赖未完成时拒绝认领，依赖变更实时做环检测。并发写入由进程内串行事务加期望版本号乐观锁（CAS）双重把关。成员共享同一代码检出目录不自动开 Worktree，靠写入路径重叠给出非阻塞提醒；任务板变动不自动唤醒空闲队友，需要协同由成员显式发消息。',
      },
    ],
  },
  {
    tag: '一句话选型',
    tone: 'neutral',
    heading: '模块边界清晰用共享目录更轻快，高频同改相邻文件用 Worktree 更保险',
    summary:
      '前后端分离或各改各的独立模块时，共享工作目录配 CAS 任务板和路径提醒省心省资源；如果多个 Agent 要同时动同一批核心文件，花一点开销上 Git Worktree 是最稳妥的止损方式。',
  },
];

const WORKFLOW_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看前因',
    tone: 'accent',
    heading: '要批量审计 50 个接口文件时，为什么让模型边聊边派单又慢又容易漏？',
    summary:
      '如果把 50 个文件交给主模型在对话里一轮一轮点名派子 Agent，每派一批都要等模型重新读结果再思考下一批，来回十几轮既慢又烧钱，中途还可能漏掉第 37 个文件。更隐蔽的坑在于“傻等”：如果每个文件都要先审再复核，你把 50 个文件放进同一批等全部审完再一起复核，49 个早早审完的文件就得白白干等最慢那 1 个。',
  },
  {
    tag: '核心原理',
    tone: 'neutral',
    heading: '把调度写成确定性脚本，用无屏障流水线和结构化校验同时拉高吞吐与稳定性',
    points: [
      {
        label: '模型写一次脚本，运行时确定性执行',
        text: '主模型不再充当逐轮发号施令的“人工调度员”，而是先写一段清晰的编排脚本（列好 50 个目标和步骤），把循环、并发上限与错误兜底交给运行时确定性执行，彻底消除漏项和反复调度延迟。',
      },
      {
        label: '默认选 pipeline（无屏障流水线），少用 parallel 同步屏障',
        text: '就像工厂流水线：pipeline 让每个文件各自独立穿过“审计 → 复核”两道工序，快文件审完立刻进复核，总耗时只约等于最慢那一条单链；而 parallel 会在阶段间竖起一道同步屏障，强迫所有快任务干等慢任务。只有在“必须凑齐全部 50 份结果才能做全局去重或交叉比对”时，才该使用同步屏障。',
      },
      {
        label: '结构化交卷 + 单点失败隔离',
        text: '流水线里前一步的输出要喂给下一步，如果靠自由文本很容易格式跑偏。给子 Agent 挂上结构约束（JSON Schema，就像提前定好固定表格字段），即可在调用层强制校验返回格式；同时把单个子 Agent 的偶发报错隔离为 null 并跳过该条后续工序，绝不让 1 个文件失败拖垮整批 50 个任务。',
      },
    ],
  },
  {
    tag: '两家真实落地',
    tone: 'neutral',
    heading: '脚本工作流（DeepSeek Harness） vs 模型并行编排底座（Claude Code）',
    points: [
      {
        label: 'DeepSeek Harness',
        text: '内置确定性脚本工作流引擎（workflow-ptc），直接复用与编程式工具调用相同的 Node 沙箱进程和会话文件策略运行 JavaScript，暴露 agent、parallel、pipeline、phase、log 五个核心原语。支持 JSON Schema 强校验和单点失败收敛为 null；以单批 4,096 项、总计 1,000 个子 Agent、按 CPU 核数解析的并发上限与 5 秒首段同步超时兜底，整体不设总超时，外部中止时立即停沙箱并级联清理全部在途子 Agent。',
      },
      {
        label: 'Claude Code',
        text: '在核心运行时中，多任务并发主要依靠主 Agent 或协调器在单轮内同时发起多个子 Agent 调用，并通过异步任务通知回流主循环；子 Agent 默认移除了交互询问、任务强停与递归派发等容易失控的工具，遇到并行写冲突则叠加 Git Worktree 隔离。把控制流留在模型推理层，面对随时需要改道的探索型任务更灵活，但在百级同构批量任务下比脚本工作流消耗更多调度轮次。',
      },
    ],
  },
  {
    tag: '一句话选型',
    tone: 'neutral',
    heading: '路线未知靠模型临场派单，条目多且步骤固定靠脚本流水线',
    summary:
      '修一个成因不明的线上故障，下一步取决于上一步的线索，用模型驱动编排最顺手；做全仓 50 个接口审计、批量迁移或逐项复核，用确定性脚本加无屏障 pipeline 效率与可靠性都高出一个量级。',
  },
];

const AUTONOMY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看前因',
    tone: 'accent',
    heading: '离开电脑让 Agent 自己跑几小时或每天巡检，真正可怕的不是“跑不起来”',
    summary:
      '把一个循环或定时器接上去其实只需几十行代码，但只要你合上电脑离开屏幕，三个真实翻车现场就会找上门：① 遇到死胡同反复重试把账单烧光，或者电脑半夜重启后把昨天的长任务悄悄续跑起来；② 大家随口说的“每天早 9 点巡检”都落成 09:00:00，全球客户端同一秒把接口打爆；③ 笔记本合盖休眠一整晚，第二天开机把错过的 12 次定时任务一口气全补发一遍。',
  },
  {
    tag: '核心原理',
    tone: 'neutral',
    heading: '好用的无人值守系统，每一条护栏都精准对应一个翻车现场',
    points: [
      {
        label: '只等空闲触发 + 人类消息绝对优先',
        text: '不管是自动推进下一轮长目标，还是到点触发定时任务，都必须等主 Agent 和正在干活的子 Agent 全部空闲才启动，绝不在推理中途强行插队；一旦人类发来新消息，自动续行立刻让路。',
      },
      {
        label: '停机边界明确 + 重启后默认关闭自动续行',
        text: '达到最大轮次上限、单轮回复因输出长度触顶被截断、持久化写入失败或任务被取消时，必须立刻停机；更重要的是，进程重启、会话恢复或分叉后，自动续行必须默认保持关闭，等人类重新确认再开启，杜绝半夜重启悄悄空烧额度。',
      },
      {
        label: '错点抖动防拥堵 + 停机错过只补跑最近一次',
        text: '面对近似整点需求，主动挑偏离 :00 和 :30 的分钟并在触发时叠加小幅随机或确定性抖动，削平服务端并发尖峰；宿主机关机错过多次定时触发时，重启后把历史漏掉的合并为只补发最近 1 次，避免补跑风暴。',
      },
    ],
  },
  {
    tag: '两家真实落地',
    tone: 'neutral',
    heading: 'Claude Code 的防拥堵本地 Cron 与 DeepSeek Harness 的目标续行 + 宿主定时',
    points: [
      {
        label: 'Claude Code',
        text: '内置本地时区 5 字段 Cron 定时工具（标准定时表达式），支持一次性提醒（触发即删）和周期任务（默认 7 天自动过期）。默认仅存当前会话内存，退出即清；开启持久化配置且用户明确要求长期保留时，才写入项目目录的 scheduled_tasks.json 跨重启恢复。指令显式引导避开 :00/:30 整点，运行时对周期任务叠加最多 10%（上限 15 分钟）的确定性延后抖动、对整点一次性任务最多提前 90 秒触发，且严格仅在交互循环空闲时执行。',
      },
      {
        label: 'DeepSeek Harness',
        text: '把前期方案审批（规划模式，不强行裁剪底层工具）、跨轮进度（待办清单）与长耗时命令（进程内按会话隔离的后台任务）拆成独立模块。长目标靠目标续行驱动器推进——不额外引入独立裁判模型，仅在主/子 Agent 全空闲且目标活跃时投递下一轮，内置人类优先、轮次上限 / max tokens 截断 / 写失败即停，以及重启/恢复/分叉后默认关闭续行三道硬护栏。宿主级定时服务支持 cron、日历重复规则（rrule）与固定间隔（every），可投递到已有或新建会话（每次新建会话默认最小间隔 60 秒防误配），编辑带版本号防覆盖，宿主机停机错过多次重复触发时重启后仅补发最近 1 次。',
      },
    ],
  },
  {
    tag: '全章串联带走',
    tone: 'neutral',
    heading: '把这 4 节连成一张决策地图：按任务规模逐级加装备，不过度设计',
    summary:
      '单个 Agent 上下文被检索日志挤爆时，先拆子 Agent（空白隔噪声、分叉保缓存、满额即拒防死锁）；需要多成员平级分工时，再上共享任务板锁、Worktree 或路径提醒与跨会话安全边界；遇到几十上百个同类批量条目，改用确定性脚本和无屏障 pipeline 流水线；最后要跨小时或跨天无人值守时，把空闲触发、人工优先、错点抖动、补跑合并与重启默认暂停全部钉死在运行时里。',
  },
];

export function P06MultiAgentView() {
  const [subagentScene, setSubagentScene] = useState<SubagentScene>('single');
  const [teamScene, setTeamScene] = useState<TeamScene>('conflict');
  const [workflowScene, setWorkflowScene] = useState<WorkflowScene>('manual');
  const [autonomyScene, setAutonomyScene] = useState<AutonomyScene>('risks');

  return (
    <div className="w-full space-y-14">
      {/* Chapter Storyline Anchor */}
      <div
        className="rounded-2xl px-5 py-4 text-[14.5px] leading-[1.8]"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          color: 'var(--color-text-secondary)',
        }}
      >
        <span
          className="mr-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--color-accent-soft)',
            color: 'var(--color-accent)',
          }}
        >
          贯穿场景
        </span>
        假设你要让 Agent 帮一个中型项目完成
        <strong style={{ color: 'var(--color-text-primary)' }}>
          「全仓 50 个接口的安全排查、修复漏洞，并每天定时巡检」
        </strong>
        。这一章不急着丢概念，而是顺着这个真实任务，一步步看清只靠 1 个 Agent 会撞上哪四堵墙，以及现代运行时为什么长出了今天这四层机制。
      </div>

      <VolumeTwoSection
        id="p06-subagent-delegation"
        numberLabel="11.1"
        shortLabel="为什么 1 个 Agent 干不动大活？子 Agent 隔离、分叉与防死锁"
        title="上下文被排查日志塞爆之后：什么时候空白启动、什么时候分叉复用，以及为什么满额不能排队？"
        lead="大任务的第一堵墙来自单窗口塞爆与串行慢跑。先把脏活拆给子 Agent，再搞清楚“要不要带父级历史”和“名额满了为什么宁可报错也不能排队”。"
        isFirst
        controls={
          <SceneTabs
            label="切换演进画面"
            value={subagentScene}
            onChange={setSubagentScene}
            options={[
              { id: 'single', label: '① 单 Agent 撞墙' },
              { id: 'split', label: '② 空白隔离 vs 分叉复用' },
              { id: 'deadlock', label: '③ 为什么排队会死锁' },
            ]}
          />
        }
        figure={<SubagentDelegationSvg scene={subagentScene} />}
        insights={SUBAGENT_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-team-collaboration"
        numberLabel="11.2"
        shortLabel="多个 Agent 平级组队：任务抢重、代码改重与消息越权怎么防？"
        title="当几个 Agent 共享同一份任务清单和代码库，如何堵住并发覆盖与跨会话安全漏洞？"
        lead="第二堵墙出现在多成员平级协作：不加锁就会抢重任务、不隔离就会冲掉彼此改动、不划清消息边界就会被其他会话借刀越权。"
        controls={
          <SceneTabs
            label="切换因果视图"
            value={teamScene}
            onChange={setTeamScene}
            options={[
              { id: 'conflict', label: '① 不加保护的 3 类事故' },
              { id: 'solved', label: '② 锁、隔离与边界解法' },
            ]}
          />
        }
        figure={<TeamCollaborationSvg scene={teamScene} />}
        insights={TEAM_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-dynamic-workflows"
        numberLabel="11.3"
        shortLabel="批量处理 50 个文件：为什么让模型写脚本比逐轮派单快得多？"
        title="面对几十上百个同类子任务，如何用确定性脚本与无屏障 pipeline 流水线摆脱空等和漏项？"
        lead="第三堵墙是批量吞吐瓶颈：让模型在聊天里一轮轮派单既慢又容易漏，而每阶段死等最慢任务的同步屏障又会浪费大量时间。"
        controls={
          <SceneTabs
            label="切换对比视图"
            value={workflowScene}
            onChange={setWorkflowScene}
            options={[
              { id: 'manual', label: '① 逐轮派单 vs 脚本编排' },
              { id: 'pipeline', label: '② parallel 屏障 vs pipeline 流水线' },
            ]}
          />
        }
        figure={<DynamicWorkflowSvg scene={workflowScene} />}
        insights={WORKFLOW_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-autonomy-runtime"
        numberLabel="11.4"
        shortLabel="离开电脑让它自己跑：无人值守真正怕什么，护栏怎么设？"
        title="跨几小时自动推进或每天定时巡检时，如何防死循环、防整点拥堵、防重启补跑风暴？"
        lead="第四堵墙发生在人离开屏幕之后：让循环转起来很简单，真正体现工程功力的是把停机条件、人工让路、错点抖动和重启安全写死在运行时。"
        controls={
          <SceneTabs
            label="切换因果视图"
            value={autonomyScene}
            onChange={setAutonomyScene}
            options={[
              { id: 'risks', label: '① 无人值守 3 大翻车现场' },
              { id: 'guards', label: '② 运行时护栏如何逐一拦截' },
            ]}
          />
        }
        figure={<AutonomyRuntimeSvg scene={autonomyScene} />}
        insights={AUTONOMY_INSIGHTS}
      />
    </div>
  );
}
