# Liquid Glass for DeepSeek Harness

DeepSeek Harness 的液态玻璃入口与外观控制台。玻璃控件来自
[Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)（`bilalgursen/liquid-glass`），
组件保存在 `vendor/liquid-glass/`。实时 WebGL 着色器保持不变，Windows 下通过 sRGB 画布一次性提交每个玻璃控件的画面。

## 安装

在 DeepSeek Harness 的 **插件 → 添加插件** 中输入 `github:nxwish/dsh-liquid-glass`，
确认安装后启用。

## 截图

![浅色外观控制台](./assets/screenshots/appearance-studio.png)

![模型菜单](./assets/screenshots/model-menu.png)

![命令菜单](./assets/screenshots/command-menu.png)

![深色主题](./assets/screenshots/dark-theme.png)

![深色外观控制台](./assets/screenshots/appearance-studio-dark.png)

截图中与插件无关的工作区名称已打码。

## 使用

- 侧栏底部点击 **液态玻璃**。
- 新会话行右侧点击液滴按钮。
- 控制台中有三个分区：**表面**、**主题**、**关于**。
- 表面沿用官方混合、清透、磨砂三档。插件为三档分别记忆模糊值，初始为 10、0、16 px。旧配置里清透沿用的共享模糊值转存到混合档。
- 菜单、子菜单、弹出面板与输入卡片跟随当前模式。清透输入框在 0 px 时使用官方 Clear 卡片，保留图片与色块，在采样中减淡背景文字。其余低于 3 px 的液态面板跳过背景文字，避免字符在边缘重复折射。原生设置大面板保留实色以避免整窗重绘。
- 主题可设为浅色、深色或跟随系统；“切换至浅色 / 深色”会用 `sweepPage` 转场。
- 完整预设会一次更新强调色、表面、着色和模糊；强调色选择只换颜色。
- “复制配置”会复制当前外观 JSON；“粘贴配置”可从剪贴板恢复。
- 所有设置只写入当前浏览器的 `localStorage`（键 `dsh.liquid-glass.settings.v2`）。

## 不改变的面积

- Harness 的页面底色、背景与排版保持默认；背景上不添加渐变、环境光层、整页模糊或 SVG 折射滤镜。
- 不替换编辑器、消息模型或输入提交流程。
- 没有新增模型请求或后台服务；字体通过 Google Fonts 样式表按需加载。

## 主界面玻璃

- 新会话按钮：宽侧栏时由官方 `GlassButton` 直接替换；收起状态保留 Harness 原按钮。
- 工作区标题行的搜索、视图选项与添加工作区按钮保留 Harness 原生的 28px 透明图标按钮，不套玻璃底色与描边；浅色模式下不再出现三个多余的白框。
- 输入卡片外层（composer seat）的原生渐变底色已去掉，输入框周围直接使用页面底色。
- 输入卡片背景仍由官方 `GlassCard` 提供液态玻璃材质；前景卡片标记 `data-glass-skip`，让背板只
  截取页面背景，不重复截入输入卡片自己的文字与按钮。打开模态弹窗时会暂时停放这块玻璃、退回
  轻量 CSS 表面，关闭后自动恢复，避免弹窗和内部玻璃控件被再次截入背板。
- 右侧任务/环境面板使用轻量 CSS 表面：半透明底色、内高光、描边与阴影由样式完成；目标状态条与
  任务拆分面板恢复 Harness 原生样式。这些较大区域不再叠整块 WebGL `GlassCard`，面板内保留
  Harness 自己的滚动和折叠逻辑。
- 模型与推理菜单改为官方 `GlassMenu`，模型/推理等级沿用原有目录与 select；
  “智能体团队协作”作为一个可切换的 GlassMenu 行写回 Harness 的 agent-team 状态。
- `/` 或 `+` 唤出的输入命令菜单替换为与输入卡片同宽的官方 `GlassMenu` 命令菜单，仍由 Harness 的
  候选状态机、键盘导航和 pick 流程驱动；鼠标操作与面包屑不抢走编辑器焦点。
- 命令菜单补上 260ms 的打开过渡（位移、缩放、淡入）；减少动态偏好下关闭。
- 输入卡片内的添加、权限、模式、发送等按钮改用官方 `GlassButton` 皮肤呈现；
  原按钮保留 Harness 的 disabled / aria / click 行为，点击由玻璃按钮转发。
- 权限访问模式的确认弹窗使用官方 `GlassDialogFooter` + `GlassDialogClose`：取消与主要操作等宽，
  确认按钮为 `solid` 主按钮并带底色，不再套一层按钮组玻璃。
- 官方弹窗的遮罩避开 Windows 标题栏（跟随 `--dsh-frame-chrome-top`），与 Harness 原生模态一致。
- 设置弹窗使用纯 CSS 面板，分组卡片保留 Harness 原底色；面板与遮罩均不带 `backdrop-filter`，
  也不再在背后放整页快照式的 `GlassCard`。开关替换为官方 `Switch`，下拉选择替换为官方
  `GlassSelect`（保留 Harness 的设置 id 和写回逻辑）。
- 插件管理页等 Harness 页面中的开关同样由同一套官方 `Switch` 皮肤覆盖。
- 插件管理页和自动化任务页的页面头部操作按钮改用官方 `GlassButton` 皮肤，原按钮仍负责实际动作。
- 插件管理页的页头标签改用官方 `GlassTabs` 分段玻璃控件；原生标签页保留状态和页头滚动几何，玻璃控件覆盖在它的位置上，不再把每个标签拆成独立的 `GlassButton`。
- 输入工具栏里由其他插件注入的按钮同样套用官方 `GlassButton` 皮肤；定位时跳过 `display: contents` 的插槽包装，落到工具栏里按钮的真实位置，不再把副本留在页面底部。
- 侧栏视图选项及标准按钮触发的普通列表菜单使用官方 `GlassDropdownMenu`，保留分组、选中状态、原有图标和操作回调。复杂子菜单与自定义内容保留各自的实现。
- 插件页右上角的“添加插件”拆成两个独立玻璃按钮；下拉由官方 `GlassDropdownMenu` 呈现，扩展操作通过 `GlassDropdownMenuItem` 展示，仍由 `plugins.add.actions` 执行原操作。
- 左下角账号入口与账号菜单替换为官方 `GlassMenuTrigger` + `GlassMenu`；设置、意见反馈、退出登录
  仍调用 Harness 原动作，菜单图标直接取 Harness 原菜单的默认图标。
- 账号菜单的“退出登录”确认改用官方 `GlassDialog`：仍先走 Harness 的 `hasRunningAccountTasks` 检查
  和 `signOut` 动作，保留运行中/未知/普通三种说明、失败提示和忙碌状态；取消、关闭按钮与遮罩都走
  同一套玻璃对话框。
- 账号入口的玻璃触发器沿用 Harness 的头像 HTML；克隆出来的头像 `<img>` 加载失败时自动清空并重试
  两次，不再停在浏览器的破图图标上。
- 左侧会话与工作区的右键/更多菜单改用官方 `GlassMenu`；菜单项和图标来自 Harness 的
  ContextMenus 贡献，行高按原生菜单收紧，选择仍调用同一份 select 回调。
- 右键菜单只把隐藏的 `GlassMenu` trigger 当作弹出动画的原点，不显示留在页面上的圆形玻璃；
  收起时保留菜单直到官方 `onOpenChangeComplete` 回调后再卸载，关闭也走完整退场动画。
- 右键菜单的图标同时覆盖子菜单及其触发器：“在应用中打开”的每个应用直接使用 action 的
  `icon.src` 渲染原图标，父级子菜单触发器继续显示 Harness 的 keyed icon。
- 新会话/输入区的 Agent 预设选择器改为官方 `GlassMenu` 单选菜单，预选项名称与描述保留，选中的预设
  继续走 Harness 的 `select` 状态机。
- Agent 预设胶囊沿用原按钮的 8px 内边距、4px 间距和 14px 箭头，并允许文字在窄宽度下省略；
  悬浮入口的层级低于 Harness 弹窗遮罩，设置等弹窗打开时不再显示在其上方。
- `/` 命令菜单改为官方 `GlassMenu`：通过控制器以 `focus: none` 打开，输入框继续拥有键盘与候选过滤，
  菜单宽度跟随输入卡片；候选仍由 Harness 的 slash 状态机驱动。
- 全站字体切换为 Liquid Glass 文档同款：正文 `Geist`、代码 `Geist Mono`，展示字体 `Cal Sans`。
- 液态玻璃控制台的 tab 栏移到面板下方，节省顶部空间。
- 设置右侧面板的“液态玻璃”页改为与其他设置页一致的纵向布局：页标题、分组标题、卡片依次排列，
  外观、主题、关于直接向下滚动，不再放底部 tab 栏或重复的副标题；关于区只保留来源信息和恢复默认。
- 设置弹窗的遮罩只拦截点击，不再绘制压暗与 backdrop-filter；下方轻量表面保持稳定，不会随
  悬停设置项触发整页重新合成或青色残影。
- 着色滑杆同时作用于控制台里的官方组件和这些轻量表面；模糊滑杆控制官方组件的磨砂强度。
- 会话统计与单轮用量的锚定弹窗也是轻量玻璃表面：底色、斜向高光、内高光和描边加在真正浮出的对话框面板上，内层明细列表保持无框透明。
- 减少透明系统偏好下 CSS 表面会提高底色不透明度；Harness 菜单沿用自带的材质层。
- 最后一个模态关闭后会让玻璃引擎重新读取被遮罩压暗之前的页面：除了给 GlassLayer 的 host 发
  `glass-measure`，也会使 GlassMenu / GlassPopover 等由 GlassPopup 绘制的触发器一起失效重绘。
- 设置页的原生下拉选择控件由 GlassSelect 接管：采用模型/权限选择器同款 32px 胶囊样式，选项面板
  至少 11.5rem 宽，窄触发器里长选项也不再换行。开关与选择器不再 fixed 到 body 并监听滚动，而是
  作为绝对定位子元素挂在原按钮的同一父容器里，由设置滚动容器原生裁切和移动；不监听 scroll、
  不做轮询，分节卸载时还原原生按钮及父级定位。
- “切换至深色/浅色”的切换动效从按钮中心成环向外扩散，并缩短了起势等待。

## 已接入

- `sidebar.session.action`：宽侧栏的官方 `GlassButton` 新会话按钮。
- `settings.section`：设置侧边栏里的“液态玻璃”页；在设置右侧面板内按其他设置页的分组卡片布局
  展示同一套外观、主题和关于控制，不再另开弹窗。
- `shell.overlay`：控制台弹窗与 `GlassToaster`。
- `conversation.input.overlay` 的 `slash-menu`：紧凑命令菜单（替代内置宽菜单）。
- 控制台内使用：`GlassDialog`、`GlassDialogClose`、`GlassSearch`、`GlassTabBar`、
  `GlassTabs`、`GlassBadge`、`GlassCard`、`GlassSelect`、`GlassDropdownMenu`、
  `GlassPopover`、`GlassMenu`、`GlassInput`、`GlassInputError`、`GlassButtonGroup`、
  `GlassButton`、`GlassActionButton`、`GlassSlideToConfirm`、`GlassAccordion`、
  `RangeSlider`、`Switch`、`GlassToaster`，其中 `RangeSlider` 内部使用
  `GlassCounter`，`GlassActionButton` 内部调用 `sweepPage`。
- 没有使用 `Checkbox` 与 `GlassDateReel`：当前外观控制台没有多选列表或日期、时间选择场景。

## 开发

```powershell
pnpm install --ignore-scripts
pnpm typecheck
pnpm build
pnpm smoke
```

`pnpm build` 先编译 Tailwind v4 工具类，再用 esbuild 生成
`client.js` 的 `window.__ModuleLoader__` 包装。React 与 `react-dom` 由
DeepSeek Harness 的浏览器模块表提供，其余运行时代码都在这一个文件里。

主要源码：

- `src/client/index.tsx`：Cordis 客户端入口、样式注入、插槽注册。
- `src/client/settings.ts`：设置模型、预设、持久化与文档根变量同步。
- `src/client/studio.tsx`：Liquid Glass 控制台和入口按钮。
- `src/client/studio.css`：控制台布局。
- `src/client/surfaces.css`：主界面输入卡片、任务面板、菜单与按钮的轻量玻璃样式。
- `src/client/icons.tsx`：控制台自己的线框图标。
- `scripts/build.mjs`：构建脚本。
- `scripts/smoke.tsx`：jsdom 渲染与交互冒烟测试。

## 行为与限制

- 插件通过 `ctx.effect` 安装样式、字典与插槽；停用插件时会全部撤回。
- WebGL2 不可用时，官方组件使用自带的 CSS 磨砂回退。
- 官方组件按其自身规则处理减少动态效果与减少透明系统偏好。
- 目前仍保留 Harness 原控件的部分：自动化任务页的筛选标签/搜索框/推荐卡片，以及插件内容卡片和主头部
  其余操作按钮。不要把这些区域描述成已经换成官方组件。

## 许可

插件自己的代码采用 MIT。第三方组件和依赖的许可见
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) 与 `licenses/`。
