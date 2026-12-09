# How Modern Agents Work 设计语言核心规范 (Design System & Tokens)

> **唯一权威真值源 (SSOT)**：
> - 生产代码唯一令牌基底：[`src/styles/tokens.css`](../../src/styles/tokens.css)
> - 色彩体系、纯实体明度模型与四级圆角完全对齐 `Soulcandy Design Language`（`caramel` 白昼 / `moon` 暗夜纯中性灰阶梯）。

---

## 1. 核心设计五大铁律 (Core Principles)

1. **告别玻璃感，全面纯实体化 (Solid Pure Surfaces)**：杜绝 `backdrop-blur` 毛玻璃模糊与高反光折射，全面采用零色偏纯中性实体面（白昼 `#FFFFFF` / `#F4F4F4` / `#F0F0F0`，暗夜 `#141414` / `#222222` / `#2A2A2A` / `#272727`）。
2. **全站实体 0 边框铁律 (Zero Borders Principle)**：全站卡片、面板、按钮、Tab 切换器、问答条与架构步骤节点一律强制 **0 边框（`border: none` / `stroke: none`）**，纯靠 L0 至 L3 明度阶梯拉开空间层次。
3. **严密四级阶梯圆角 (Radius Hierarchy)**：
   - **28px (`--radius-card-outer`)**：外层大面板、架构画布外壳、右侧解读面板、首页大卡片、表格外框。
   - **16px (`--radius-card-inner`)**：内部嵌套卡片、架构步骤节点、要点条目、面试问答折叠条。
   - **8px (`--radius-strip`)**：紧凑代码条、流向条、紧凑行内展示。
   - **9999px (`--radius-pill`)**：所有交互按钮、Tab 胶囊槽与选中项、徽章、独立正圆图标底座。
4. **双架构品牌主题色驱动高光（Claude 橙 / DeepSeek 蓝）**：底层页面、卡片与槽位保持零色偏纯中性灰；而架构 Tab 选中态、主行动按钮（「播放」等）与流程高光严格跟随当前框架主题色——**Claude Code 采用赤陶橙（白昼 `#C2592B` / 暗夜 `#E87A4A` 配白字）**，**DeepSeek Harness 采用深海蓝（白昼 `#2563EB` / 暗夜 `#60A5FA` 配白字）**；仅「双方案对照」等中性入口使用黑白高对比。
5. **图标底座正圆铁律 (Circular Icon Principle)**：所有独立图标按钮（主题切换、重置 `↺`、翻页 `← →`）一律强制正圆 `9999px`。

---

## 2. 标准化色彩与物理度量映射

### 01. 文字排版 4 级层次

| 层次 | CSS 变量 Token | 白昼 (Light) | 暗夜 (Dark) | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| **T1 核心标题/正文** | `--color-text-primary` | `#09090B` | `#F6F5F1` | 白昼冷曜石 / 暗夜暖米白 (13.9:1) |
| **T2 副标题/描述** | `--color-text-secondary` | `#71717A` | `#C9C5BD` | Zinc-500 / 次级柔和白 |
| **T3 弱化/路径** | `--color-text-muted` | `#A1A1AA` | `#8F8B83` | Zinc-400 / 幽静暗灰 |
| **T4 禁用态** | `--color-text-disabled` | `rgba(161,161,170,0.45)` | `rgba(143,139,131,0.40)` | 禁用与占位 |

### 02. 纯实体 4 层中性灰模型 (Zero Color Cast)

| 层次 | CSS 变量 Token | 白昼 (Light) | 暗夜 (Dark) | 用途 |
| :--- | :--- | :---: | :---: | :--- |
| **L0 画布大底** | `--color-bg-canvas` | `#FFFFFF` | `#141414` | 全局页面大底 |
| **L1 主实体卡片** | `--color-bg-surface` | `#F4F4F4` | `#222222` | 首页模块卡、左右大面板、问答卡 |
| **L2 嵌套实体面** | `--color-bg-nested` | `#FFFFFF` | `#2A2A2A` | L1 内部嵌套卡、代码块、架构步骤节点 |
| **L3 Tab 导轨槽** | `--color-tab-track` | `#F0F0F0` | `#272727` | 顶部视角切换槽底（0 边框） |
| **悬浮态 (Hover)** | `--color-bg-hover` | `#F0F0F0` | `#2C2C2C` | 卡片触碰反馈 |
| **架构 Tab & 主按钮** | `--color-brand-claude` / `--color-brand-deepseek` | Claude 橙 / DSH 蓝（白字） | 暗夜亮橙 / 亮蓝（白字） | 视角切换与播放按钮随框架品牌色联动 |
| **中性对照 Tab** | `--color-tab-active-bg` | `#09090B` (白字) | `#141414` (白字) | 「双方案对照」等中性 Tab 选中态 |

### 03. 双架构品牌点缀色

| 架构体系 | 主色 Token | 白昼 | 暗夜 | 浅底 Token |
| :--- | :--- | :---: | :---: | :--- |
| **Claude Code** | `--color-brand-claude` | `#C2592B` | `#E87A4A` | `--color-brand-claude-soft` |
| **DeepSeek Harness** | `--color-brand-deepseek` | `#2563EB` | `#60A5FA` | `--color-brand-deepseek-soft` |

### 04. 四级圆角与动效

```css
--radius-card-outer: 28px;
--radius-card-inner: 16px;
--radius-strip: 8px;
--radius-pill: 9999px;
```
