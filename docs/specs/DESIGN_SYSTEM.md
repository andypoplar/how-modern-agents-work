# How Modern Agents Work 设计语言核心规范 (Design System & Tokens)

> **唯一权威真值源 (SSOT)**：
> - 生产代码唯一令牌基底：[`src/styles/tokens.css`](../../src/styles/tokens.css)
> - 视觉定位：**Style B · 极简交互式技术图册（Warm Minimal Illustrated Atlas）**——微暖黑白灰纯实体面 + 暖陶土（主色 / Claude Code）× 雾靛蓝（DeepSeek Harness）克制双锚点。

---

## 1. 核心设计五大铁律 (Core Principles)

1. **纯实体暖中性面，告别玻璃感 (Solid Warm Neutral Surfaces)**：杜绝 `backdrop-blur` 毛玻璃模糊，采用微暖黑白灰 5 层实体面拉开层级（白昼画布 `#FFFFFF` / 外框目录 `#F2F1ED` / 图解壳 `#F4F3F0` / 嵌套纸面 `#FFFFFF` / 导轨槽 `#EAE8E3`；暗夜画布 `#171615` / 外框目录 `#0E0D0C` / 图解壳 `#22211F` / 嵌套纸面 `#292825` / 导轨槽 `#262522`）。
2. **全站实体 0 边框铁律 (Zero Borders Principle)**：全站目录、按钮、Tab 切换器、问答条与架构步骤节点一律 **0 边框（`border: none`）**，纯靠明度阶梯与圆角建立空间关系；正文段落去卡片化，直接落在书页画布上阅读。
3. **严密四级阶梯圆角 (Radius Hierarchy)**：
   - **28px (`--radius-card-outer`) / 24px（桌面端悬浮阅读画布）**：外层大面板、架构画布外壳、右侧悬浮圆角纸面。
   - **20px / 16px (`--radius-card-inner`)**：首页目录行悬停面、内部嵌套卡片、架构步骤节点、问答条目。
   - **8px (`--radius-strip`)**：紧凑代码条、流向条、行内标签。
   - **9999px (`--radius-pill`)**：所有交互按钮、Tab 胶囊槽与选中项、章节号徽章、正圆图标底座。
4. **95% 黑白灰外壳 + 克制双锚点（Restrained Dual-Anchor System）**：
   - **书本外壳**（首页、侧边目录、章首抬头、翻页器）保持纯粹黑白灰，不再堆砌多色干扰；仅在当前章节号、当前小节指示点与「上次读到」提示处使用主色 **暖陶土**。
   - **双架构图解对照**采用高辨识度低噪点双色：**Claude Code = 暖陶土**（白昼 `#B85A34` / 暗夜 `#C86740`），**DeepSeek Harness = 雾靛蓝**（白昼 `#355C8C` / 暗夜 `#5680B5`）；「双方案对照」使用黑白高对比。
   - 语义状态色（成功 / 预警 / 故障红线）统一收窄为低饱和编辑部色调，仅用于图解内部状态反馈。
5. **图标底座正圆铁律与统一书本字号体系**：所有独立图标按钮（主题切换、关闭抽屉）保持正圆 `9999px`；全书正文统一采用 `H1 32px / H2 22–24px / H3 16.5–17px / Body 15px` 的四级书本排印层级。

---

## 2. 标准化色彩与物理度量映射

### 01. 文字排版 4 级层次

| 层次 | CSS 变量 Token | 白昼 (Light) | 暗夜 (Dark) | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| **T1 核心标题/正文** | `--color-text-primary` | `#171614` | `#F5F3EE` | 暖石墨主墨 / 暖白主墨 |
| **T2 副标题/描述** | `--color-text-secondary` | `#5C5852` | `#B8B3AA` | 暖灰副标与正文 |
| **T3 弱化/注释** | `--color-text-muted` | `#918B82` | `#847F77` | 章节页码、辅助标注 |
| **T4 禁用态** | `--color-text-disabled` | `rgba(145,139,130,0.45)` | `rgba(132,127,119,0.42)` | 禁用与占位 |

### 02. 纯实体 5 层暖中性灰模型

| 层次 | CSS 变量 Token | 白昼 (Light) | 暗夜 (Dark) | 用途 |
| :--- | :--- | :---: | :---: | :--- |
| **L0 书页画布大底** | `--color-bg-canvas` | `#FFFFFF` | `#171615` | 首页与悬浮圆角阅读纸面底色 |
| **Sidebar 外框与目录底** | `--color-bg-sidebar` | `#F2F1ED` | `#0E0D0C` | 左侧常驻目录及右侧纸面外框底色 |
| **L1 图解画布壳 / 悬停面** | `--color-bg-surface` | `#F4F3F0` | `#22211F` | 交互图解画布壳、首页章节行悬停面 |
| **L2 嵌套纸面** | `--color-bg-nested` | `#FFFFFF` | `#292825` | 内部嵌套卡、侧边栏当前章高亮、代码块 |
| **L3 Tab 导轨槽** | `--color-tab-track` | `#EAE8E3` | `#262522` | 视角切换槽底（0 边框） |
| **悬浮态 (Hover)** | `--color-bg-hover` | `#ECEAE5` | `#2D2B28` | 卡片与条目触碰反馈 |
| **主行动按钮** | `--color-btn-primary-bg` | `#171614` (白字) | `#F5F3EE` (炭字) | 「开始阅读」「继续阅读」与 BrandMark 主墨 |

### 03. 单一主色与双方案对照色

| 角色 | 主色 Token | 白昼 | 暗夜 | 浅底 Token |
| :--- | :--- | :---: | :---: | :--- |
| **全书主色 / Claude Code** | `--color-accent` / `--color-brand-claude` | `#B85A34` | `#C86740` | `--color-accent-soft` / `--color-brand-claude-soft` |
| **DeepSeek Harness** | `--color-brand-deepseek` | `#355C8C` | `#5680B5` | `--color-brand-deepseek-soft` |
| **中性信号灰** | `--color-signal` | `#4A4741` | `#857F75` | `--color-signal-soft` |
| **低饱和语义状态** | `--color-success` / `--color-warning` / `--color-danger` | `#3B6E4C` / `#A6681B` / `#B83B32` | `#79A87D` / `#C98A32` / `#C9544B` | 对应 `*-soft` |

### 04. 四级圆角与动效

```css
--radius-card-outer: 28px;
--radius-card-inner: 16px;
--radius-strip: 8px;
--radius-pill: 9999px;
```
