# DESIGN_SYSTEM.md — 视觉与动效设计规范

> 美学定位：**Precision Editorial Lab（精密编辑实验台）**  
> 融合 *Bartosz Ciechanowski* 的物理清晰度、*Stripe / Linear* 的克制工程感与 *科学解剖图鉴* 的阅读温度。拒绝廉价霓虹发光、拒绝大面积毛玻璃、拒绝视觉噪音。

---

## 1. 核心视觉原则

1. **舞台绝对主角**：导航、边栏、控制条全部退居低饱和中性色，把高饱和色彩留给**正在流动的数据包、状态跃迁、警报红线与三家品牌锚点**。
2. **层级靠明度与细 hairline，不靠重阴影**：
   - 日间（`light`）：微暖实验纸白画布 `#FAFAF8` + 纯白卡片 `#FFFFFF` + 1px 极细石墨线 `#E5E5E0`。
   - 夜间（`dark`）：深炭黑画布 `#0F1115` + 浮层深灰 `#171A21` + 1px 极细冷灰线 `#262B36`。
3. **等宽数字铁律**：凡是 Token 数、耗时 (ms)、百分比水位、版本号 (`v0 → v4`)、Checkpoint ID、内存/显存占用，必须使用等宽字体并开启 `font-variant-numeric: tabular-nums`，杜绝动画跳数时的宽度抖动。
4. **有物理感的克制动效**：状态跃迁使用 spring 或平滑 `cubic-bezier(0.22, 1, 0.36, 1)`，每个动画都必须传递**因果信息**（数据从哪来、到哪去、触发了哪道闸门），严禁无意义的呼吸闪烁。

---

## 2. 语义色彩真值源（对应 `src/styles/tokens.css`）

### A. 三家架构专属品牌色（全站严禁串用）

| 架构体系 | 语义 Token | 日间 Hex | 夜间 Hex | 记忆意象 |
| :--- | :--- | :---: | :---: | :--- |
| **Claude Code** | `--color-brand-claude` | `#C2592B` | `#E87A4A` | 赤陶暖橙（终端工匠感） |
| **DeepSeek Harness** | `--color-brand-deepseek` | `#2563EB` | `#60A5FA` | 深海鲸蓝（微内核理性感） |
| **LangGraph** | `--color-brand-langgraph` | `#0D9488` | `#2DD4BF` | 松石青绿（通道状态流） |

### B. 剧场叙事与机制状态色

| 语义用途 | 语义 Token | 含义示例 |
| :--- | :--- | :--- |
| 控制流 / 正常信号 | `--color-signal` | 正常心跳、主循环流转、RPC 调用 |
| 成功 / 命中 / 放行 | `--color-success` | KV Cache 命中、安全检查放行、Checkpoint 落盘成功 |
| 警戒 / 挂起 / 审批 | `--color-warning` | Context 水位 75%、HITL 审批挂起、新鲜度过期提醒 |
| 撞墙 / 崩溃 / 拦截 | `--color-danger` | 爆窗 OOM、Cache 雪崩、节点异常、`guard()` 一票否决、`throw GraphInterrupt` |
| 沙盒 / 元信息 / 投影 | `--color-accent` | What-If 实验模式、纯函数投影、PTC 代码沙盒 |

---

## 3. 排版阶梯

- **UI 无衬线主字体**：`"Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", system-ui, sans-serif`
- **代码与遥测等宽字体**：`"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace`
- **字号层级**：
  - 剧场大厅主标题：`clamp(1.75rem, 3vw, 2.5rem)`，`font-weight: 700`，紧凑字距 `-0.025em`
  - 单幕标题：`1.05rem`，`font-weight: 600`
  - 单幕解说正文：`0.875rem`，`line-height: 1.6`
  - 舞台标签 / 遥测 Chip：`0.75rem`，等宽 + `tabular-nums`

---

## 4. 动效时长与曲线规范

| 动效层级 | Token | 值 | 适用场景 |
| :--- | :--- | :--- | :--- |
| 微反馈 | `--duration-fast` | `150ms` | 按钮悬停、Tab 切换、芯片高亮 |
| 状态跃迁 | `--duration-base` | `320ms` | 幕次切换、水位变化、面板展开 |
| 过程流动 | `--duration-flow` | `700ms` | 数据包沿管道移动、事件落盘、分叉生长 |
| 标准缓动 | `--ease-out-expo` | `cubic-bezier(0.22, 1, 0.36, 1)` | 绝大多数布局与元素入场 |

---

## 5. 主题切换规范

- 通过 `<html data-theme="light" | "dark">` 控制全局主题，并同步设置 `color-scheme: light` / `dark`。
- 初次访问尊重系统偏好或默认日间纸白，用户手动切换后持久化至 `localStorage('hmaw-theme')`。
