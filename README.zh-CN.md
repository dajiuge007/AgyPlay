# AgyPlay

[English](README.md) · **简体中文**

**在 Antigravity 等待任务完成时，随手玩一局小游戏。** 点击输入框里模型选择器旁的手柄，就能打开贪吃蛇、俄罗斯方块、2048 和扫雷。按 `Esc` 返回大厅，再按一次关闭面板，继续工作。

[**下载 Windows 安装包**](https://github.com/dajiuge007/AgyPlay/releases/latest/download/AgyPlay-Windows.zip) · [历史版本](https://github.com/dajiuge007/AgyPlay/releases) · [更新日志](CHANGELOG.zh-CN.md) · [反馈问题](https://github.com/dajiuge007/AgyPlay/issues)

AgyPlay 是为 Google Antigravity Desktop 制作的第三方插件。它在当前窗口内运行，支持中文和英文，分数和偏好保存在本机。小游戏无需额外账号，不调用模型，也不改写 Antigravity 的程序文件。

## 界面预览

[观看四款游戏演示](https://raw.githubusercontent.com/dajiuge007/AgyPlay/main/docs/gameplay.mp4) · 约 27 秒，无声。点击截图可查看大图。

在模型选择器右侧点击手柄，即可打开游戏大厅。

<img src="docs/screenshots/entry.png" alt="模型选择器右侧的小游戏入口" width="340">

### 游戏大厅与四款游戏

| 大厅 | 贪吃蛇 | 俄罗斯方块 | 2048 | 扫雷 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/zh-lobby.png" alt="小游戏大厅" width="165"> | <img src="docs/screenshots/zh-snake.png" alt="贪吃蛇" width="165"> | <img src="docs/screenshots/zh-tetris.png" alt="俄罗斯方块" width="165"> | <img src="docs/screenshots/zh-2048.png" alt="2048" width="165"> | <img src="docs/screenshots/zh-minesweeper.png" alt="扫雷" width="165"> |

### 五种视觉风格

| 复古 | 像素 | 经典 | 霓虹 | 极简 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/zh-retro.png" alt="复古" width="165"> | <img src="docs/screenshots/zh-pixel.png" alt="像素" width="165"> | <img src="docs/screenshots/zh-classic.png" alt="经典" width="165"> | <img src="docs/screenshots/zh-neon.png" alt="霓虹" width="165"> | <img src="docs/screenshots/zh-minimal.png" alt="极简" width="165"> |

## 快速安装

适用于 **Windows** 上按默认路径安装的 **Antigravity Desktop**。需要 [Node.js 22.4 或更高版本](https://nodejs.org/zh-cn/download)，已安装的用户可以直接开始。无需 Git、npm、编译或管理员权限。

1. 等当前任务完成，按 **Ctrl + Q** 并确认 **Quit**，完全退出 Antigravity。
2. [下载 AgyPlay-Windows.zip](https://github.com/dajiuge007/AgyPlay/releases/latest/download/AgyPlay-Windows.zip)，右键选择「全部解压」，打开解压后的文件夹，双击 **`Install.cmd`**。
3. 双击桌面上的 **Antigravity + AgyPlay**。进入普通对话窗口，点击模型选择器右侧的 **🎮**。

首次安装只新增一个桌面入口，原来的 Antigravity 快捷方式保持不变。安装成功后可关闭安装窗口，无需保持终端运行。

> **使用前请了解**　专用入口会以随机端口开启本机调试连接（CDP），仅监听 `127.0.0.1`。同一台电脑上的其他进程也可能通过该端口访问渲染页面。请只在可信设备上使用，不要转发端口。完全退出客户端后端口随之关闭。

## 快速上手

| 游戏 | 主要操作 | 暂停 / 继续 |
| --- | --- | --- |
| 贪吃蛇 | 方向键或 WASD 转向，可调速度和动态加速 | 空格或点击棋盘 |
| 俄罗斯方块 | ← → 移动，↑ 旋转，↓ 软降，Enter 速降，C 暂存 | 空格 |
| 2048 | 方向键、WASD 或滑动合并，U 撤销 | 空格 |
| 扫雷 | 左键揭开，右键或长按插旗 | 空格 |

- **先调设置再开始**　用 ↑ ↓ 选中游戏，展开「设置」选择风格或难度，按 Enter 开始。直接点击游戏卡片会立即开局。
- **切换外观**　每款游戏独立记住复古、像素、经典、霓虹或极简风格。暂停后也能调整。俄罗斯方块的消行音效默认关闭。
- **切换语言**　大厅右上角可选「跟随 Antigravity」「中文」或 English。
- **退出对局**　按 Esc 返回大厅会结束本局。最高分与设置保留，未完成的棋盘不会恢复。

## 更新和卸载

**更新**　完全退出 Antigravity，下载并解压新版，双击新版的 `Install.cmd`。安装器会更新插件文件，保留存档。曾将原桌面图标配置为联动启动的用户，可继续使用该图标。

**卸载**　结束当前对局，在解压后的安装包中双击 `Uninstall.cmd`，按 Y 确认。卸载会停止小游戏服务、移除专用快捷方式，并恢复仍由插件管理的原快捷方式。若已删除安装包，可重新下载。要关闭本次启动的调试端口，还需完整退出 Antigravity。

| 本机内容 | 位置 |
| --- | --- |
| 插件文件 | `%USERPROFILE%\.gemini\config\plugins\agy-powertools-mods-mini-games` |
| 分数、语言和游戏设置 | `%USERPROFILE%\.gemini\antigravity\plugin_data\agy-powertools-mods-mini-games\snake.json` |

存档不会随卸载删除。迁移电脑时，先停止小游戏服务，再复制上表中的 `snake.json`。

## 常见问题

**启动后没看到手柄？**　先确认使用了带 AgyPlay 的入口。若客户端已在后台运行，请等任务完成后按 Ctrl + Q 退出，再从专用入口启动。进入普通对话页，稍等几秒并尝试加宽窗口。登录页、子代理输入框、IDE 和网页端不在支持范围内。

**提示缺少 Node.js？**　安装 [Node.js LTS](https://nodejs.org/zh-cn/download) 后重新双击 `Install.cmd`。安装器不会代你下载依赖。

**Windows 提示脚本受限？**　先确认压缩包来自本项目的 [GitHub Releases](https://github.com/dajiuge007/AgyPlay/releases)。检查 ZIP 的「属性」，如有「解除锁定」选项且确认信任该文件，可勾选后重新解压。受组织策略管理的设备请遵循管理员要求。无需修改全局执行策略。

**如何单独停止插件？**　在上表的插件目录运行 `Stop.ps1`。只关闭游戏面板不会停止后台服务。遇到客户端更新导致的兼容问题，可在 [Issues](https://github.com/dajiuge007/AgyPlay/issues) 附上 Windows、Antigravity 和 Node.js 版本及报错，避免上传聊天内容或凭据。

## 进阶用法

<details>
<summary>使用原来的 Antigravity 快捷方式，或在 PowerShell 中手动启动</summary>

安装后如希望桌面、开始菜单和任务栏的原入口同时启动 AgyPlay，可运行以下命令。它会先备份当前用户的默认快捷方式，跳过带自定义参数的入口，并移除之前创建的独立入口。

```powershell
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Shortcut.ps1" -Original
& "$mod\Shortcut.ps1" -Remove
```

恢复原入口使用 `& "$mod\Shortcut.ps1" -Original -Remove`。重新创建独立入口使用 `& "$mod\Shortcut.ps1"`。如果客户端更新重建了快捷方式，请重新检查入口。脚本不会覆盖已有的原始备份。

从源码安装时，在源码根目录打开 PowerShell，按需执行以下命令。

```powershell
.\Install.ps1 -Quick -CheckOnly  # 只检查安装条件
.\Install.ps1 -Quick             # 与双击安装相同
```

手动启动时保留终端以查看日志。

```powershell
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Start.ps1" -Launch
```

需要单独停止插件时，在另一个 PowerShell 窗口中运行以下命令。

```powershell
& "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games\Stop.ps1"
```

默认程序路径为 `%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe`。自定义安装路径可单独执行 `.\Install.ps1`，手动以 `--remote-debugging-address=127.0.0.1 --remote-debugging-port=0` 启动客户端，再运行 `& "$mod\Start.ps1"` 连接。

</details>

<details>
<summary>四款游戏的完整规则、难度和计分</summary>

### 俄罗斯方块 · Tetris

游戏使用 10 × 20 棋盘、七种形状与七袋随机生成。方块锁定时一次消除所有满行，上方各行按下方消除的行数整体下移，保留原有空隙。右侧显示下一块、暂存、等级、消行数和连续消行次数。

满行会高亮，从中间向两侧消失，随后上方各行整体落下。动画最长 300 毫秒，随下落间隔缩短。可以直接操作下一块，暂停时立即显示消行结果。系统开启减少动态效果时跳过动画。

在大厅选中俄罗斯方块，或在暂停、游戏结束时展开设置，可切换「消行音效」（Line clear sound）。默认关闭，选择会保存在本机。开启后得分旁显示小喇叭，鼠标悬停时提示「消行音效已开启」。每次消行播放一次短音，同时消除的行数越多，尾音越高。音效由本机合成，无需下载音频文件。

| 按键 | 操作 |
| --- | --- |
| ← → / ↓ | 左右移动 / 软降，可按住 |
| ↑ 或 X / Z | 顺时针 / 逆时针旋转，靠近边界时尝试调整位置 |
| Enter | 游戏进行中立即落到底并锁定 |
| C 或 Shift | 暂存或交换，每次锁定前限一次 |

- **下落速度**　简单、普通、困难的初始间隔为 900、700、500 毫秒/行。向右拖动滑块可加快下落，范围为 1200 至 100 毫秒/行，步长 10 毫秒。重新选择难度可恢复预设速度。俄罗斯方块与贪吃蛇的速度设置独立保存。
- **动态加速**　默认开启，得分旁显示黄色闪电。每消 10 行升一级，下落间隔缩短 9%，最快 95 毫秒/行。关闭后速度固定，升级和计分规则保持不变。可在大厅、暂停或游戏结束时调整这两项设置。

软降每格 1 分，速降每格 2 分。同时清 1 至 4 行的基础分为 100、300、500、800。连续多个方块消行时，从第二次起分别加 50、100、150 分，依此类推。基础分与连击奖励相加后乘以当前等级。新方块无法进入棋盘时结束。

### 2048

在 4 × 4 棋盘上用方向键、WASD、拖动或触摸滑动。每个格子每步至多合并一次，得分为新合成数字之和。只有有效移动才生成新数字。按 U 或点击 ↶ 撤销最近一步并还原分数，历史最高分保留。合成 2048 后点继续挑战更高数字，运行中或失败后按 Enter 重开。

### 扫雷 · Minesweeper

简单为 9 × 9、10 雷，普通为 16 × 16、40 雷，困难为 30 × 16、99 雷。左键揭开，右键或按住 450 毫秒切换旗帜。首个揭开的格子及周围一圈保证安全，从首次揭开开始计时，暂停不计时。困难棋盘会临时加宽面板。中途改变难度从下一局生效。

所有安全格揭开即胜利。每格 10 分，通关另加地雷数乘以 20 减去用时秒数，奖励最低为 0。每个游戏只记录一个最高分，各难度共用。

### 贪吃蛇 · Snake

开始前在大厅选择风格和速度。开局后棋盘填满原弹窗内分数行下方的空间，Antigravity 窗口大小保持不变。按空格或点击棋盘可暂停、继续。暂停和结束时，操作按钮显示在棋盘上，棋盘下方显示难度选项和默认收起的设置栏。点击设置栏可调整风格、自定义速度和动态加速。继续、重新开始或再玩一次后，整个设置区自动隐藏。

| 操作 | 效果 |
| --- | --- |
| 简单 / 普通 / 困难 | 每格 240 / 200 / 160 毫秒。首次使用默认普通 |
| 设置 | 整个小游戏面板同步切换风格，包括外框、圆角、语言下拉框、关闭按钮、背景、标题、分数、操作提示、卡片、棋盘和设置控件。首次使用默认彩色像素，之后沿用上次选择。点击设置栏可展开风格预览和速度滑块 |
| 速度滑块 | 滑块与动态加速开关跟随当前视觉风格。左慢右快，填充随速度增加向右延伸。每格间隔从 300 毫秒降至 80 毫秒，每次调整 10 毫秒。手动调整进入自定义模式，点难度可回到预设 |
| 动态加速 / Dynamic speed | 默认关闭。开启后分数旁显示黄色闪电，每长一节，移动间隔缩短 3 毫秒，最快 80 毫秒/格。重新开始从基础速度起步 |
| 方向键 / WASD | 每次转 90°，不能直接掉头 |
| Enter | 在大厅开始游戏，结束后再玩一次。运行或暂停时无操作 |
| 空格 | 开始、暂停或继续。结束后按空格不会重开 |
| 重新开始 / 再玩一次 | 重置本局，保留最高分 |
| Esc / ← 返回按钮 / 退出 | 结束本局并返回大厅 |

吃到一个果实加 10 分，蛇身长一节。撞墙或撞到自己结束，填满 20×20 棋盘通关。快捷键只在面板内生效，滑块聚焦时保留其原生键盘操作。离开面板焦点或隐藏窗口会暂停。切换会话或输入区域重建时关闭当前游戏。

</details>

## 项目文件

<details>
<summary>查看源码、Windows 脚本及测试文件的英文说明</summary>

| File | Purpose |
| --- | --- |
| [`docs/screenshots/`](docs/screenshots/) | Preview the toolbar, lobby, games and themes in both languages. |
| [`docs/gameplay.mp4`](docs/gameplay.mp4) | Watch a silent gameplay recording of all four games. |
| [`CHANGELOG.md`](CHANGELOG.md) | Track changes across public releases and archived milestones. |
| [`CHANGELOG.zh-CN.md`](CHANGELOG.zh-CN.md) | Read the release history in Simplified Chinese. |
| [`LICENSE`](LICENSE) | Read the MIT license terms for AgyPlay. |
| [`.gitattributes`](.gitattributes) | Check out Windows launchers with CRLF and keep modules and documentation on LF. |
| [`.gitignore`](.gitignore) | Keep local saves, environment files and packaged downloads out of Git. |
| [`Install.cmd`](Install.cmd) | Find the installer in a source checkout or an extracted release. |
| [`Install.ps1`](Install.ps1) | Check the package and update only the files in the installation list. |
| [`Shortcut.ps1`](Shortcut.ps1) | Manage the separate launcher or restore the original Antigravity shortcut. |
| [`Start.ps1`](Start.ps1) | Start the host and optionally launch Antigravity with a local debugging port. |
| [`Stop.ps1`](Stop.ps1) | Ask the running host to detach the plugin and confirm shutdown. |
| [`Uninstall.cmd`](Uninstall.cmd) | Require confirmation before running the packaged uninstaller. |
| [`Uninstall.ps1`](Uninstall.ps1) | Remove known plugin files and leave saves and unrelated files in place. |
| [`plugin.json`](plugin.json) | Identify AgyPlay and its version to the companion plugin manager. |
| [`cdp.mjs`](cdp.mjs) | Verify the local debugger and select eligible Antigravity windows. |
| [`host.mjs`](host.mjs) | Run one host per user, reconnect to windows and persist game data. |
| [`runtime.mjs`](runtime.mjs) | Validate saved preferences and assemble the script for each window. |
| [`mount.mjs`](mount.mjs) | Attach the gamepad button and track changes to the composer layout. |
| [`registry.mjs`](registry.mjs) | Pair each game factory with its model in lobby order. |
| [`manager.mjs`](manager.mjs) | Route actions to the active game and release it on return to the lobby. |
| [`panel.mjs`](panel.mjs) | Render the lobby cards, score display and game-specific controls. |
| [`i18n.mjs`](i18n.mjs) | Resolve the interface language and supply translated labels and hints. |
| [`shortcuts.mjs`](shortcuts.mjs) | Handle game keys inside the panel while preserving text editing. |
| [`themes.mjs`](themes.mjs) | Define panel styles and draw the Snake board and theme previews. |
| [`art.mjs`](art.mjs) | Draw themed shapes and text in logical board coordinates. |
| [`arcade.mjs`](arcade.mjs) | Share scheduling, gestures and pause controls across Tetris, 2048 and Minesweeper. |
| [`snake.mjs`](snake.mjs) | Apply queued turns, place fruit and check wall and tail collisions. |
| [`play.mjs`](play.mjs) | Animate Snake between cells and handle pause, resume and restart. |
| [`speed.mjs`](speed.mjs) | Calculate the step interval and preserve progress when speed changes. |
| [`cascade.mjs`](cascade.mjs) | Handle falling pieces, row clears, scoring and optional sound effects. |
| [`merge.mjs`](merge.mjs) | Merge each tile at most once per move and support one-step undo. |
| [`mines.mjs`](mines.mjs) | Protect the first reveal, track flags and count active play time. |
| [`tests.mjs`](tests.mjs) | Test game rules, settings migration and keyboard handling without a client. |
| [`client-tests.mjs`](client-tests.mjs) | Exercise game switching in an isolated panel with in-memory saves. |
| [`README.md`](README.md) | Explain installation, controls and project structure in English. |
| [`README.zh-CN.md`](README.zh-CN.md) | Provide the full guide in Simplified Chinese. |

</details>

## 技术架构

- `plugin.json` 遵循 [Companion Mods 规范](https://github.com/WhiteBr1ck/agy-powertools/blob/main/docs/COMPANION_PLUGINS.md)。[Powertools](https://github.com/WhiteBr1ck/agy-powertools) 的识别机制负责展示插件信息。此项目通过独立的 Node.js 进程管理挂载。
- `cdp.mjs` 参考 [native-host.mjs](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-host.mjs)。读取 `%APPDATA%\Antigravity\DevToolsActivePort`，比对浏览器 WebSocket 标识、Antigravity/Electron 标记、页面类型、标题、回环地址、路径和调试端口。拒绝 HTTP 重定向。仅向通过检查的页面发送本插件代码。
- `host.mjs` 使用 Windows 命名管道实现单实例和停止，只处理固定停止指令。每 2.5 秒检查窗口和连接。CDP 命令超时后重连。正常停止立即移除入口，异常断开且未重连时，页面端的 30 秒计时器负责清理，后台窗口可能延后执行。
- `runtime.mjs` 组合本地函数并校验保存值。页面只通过指定的 CDP binding 回传游戏数据，无文件路径、命令或网络代理接口。不读取聊天内容、凭据或数据库，不修改宿主程序文件。
- `i18n.mjs` 集中管理双语文案和语言判断。页面语言标记变化时立即检查，重新打开面板和定期连接检查时同步更新。手动选择优先于宿主语言，切换时复用原有面板和游戏循环。
- `mount.mjs` 参考 [原生输入框增强实现](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-beta-ai.js)，按实际输入框、模型和权限按钮定位工具栏，在剩余空间绝对定位入口。MutationObserver 和 ResizeObserver 处理重建和尺寸变化。入口与面板分别使用 Shadow DOM。
- `registry.mjs` 注册游戏工厂和独立规则。工厂声明 id、双语名称与描述键、图标、设置能力和初始化方法。增加游戏时注册模块，补充双语文案并更新安装、卸载清单。大厅按注册顺序生成卡片。
- `manager.mjs` 管理选中项和唯一活动会话。大厅为 idle，开局后依次按 playing、paused、gameover 状态路由操作。返回大厅时先销毁会话与旧视图，再重建大厅。`panel.mjs` 负责卡片、分数和按需设置。
- `snake.mjs` 和 `play.mjs` 保留原贪吃蛇模型与动画循环。`cascade.mjs`、`merge.mjs` 和 `mines.mjs` 各自实现玩法、绘制和输入，复用 `arcade.mjs` 的暂停、重开、定时与手势清理，以及 `art.mjs` 的本地 Canvas 图元。落块按下落间隔调度，数字合成只在移动后播放短动画，扫雷开局前不计时。
- `speed.mjs` 按每帧实际耗时累加当前格进度，调速不会重置进度或重复启动循环。`themes.mjs` 为预览和棋盘提供统一 Canvas 绘制及主题样式。`shortcuts.mjs` 只在面板 ShadowRoot 上注册按键事件。
- 源码目录运行 `node tests.mjs` 执行无产物测试。有已启用本机 CDP 的客户端时，运行 `node client-tests.mjs` 在隔离面板模拟游戏切换，测试使用虚拟计时和内存存档。请在开发环境中执行客户端测试。

## 兼容性边界

支持 Windows 默认用户目录下的 Desktop 主窗口及普通会话路径，不支持 IDE、网页端、远程调试地址、登录页和子代理输入框。界面标识或路径变化可能导致入口隐藏。模型和右侧操作之间不足以容纳一个按钮时会主动隐藏入口。外部强制结束插件、客户端崩溃或网络调试连接中断时，未完成的一局不会恢复。

## 开源许可

AgyPlay 采用 [MIT 开源许可证](LICENSE)。

## 社区友链

[![LINUX DO 社区](https://img.shields.io/badge/Community-LINUX%20DO-F4B740?style=flat&labelColor=24292F)](https://linux.do/)

欢迎到 [LINUX DO](https://linux.do/) 与佬友们交流开发经验、分享开源项目。
