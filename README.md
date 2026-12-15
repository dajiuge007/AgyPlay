# Antigravity Mini Games · 0.4.0

在 Google Antigravity Desktop 的模型选择器与权限模式之间增加手柄入口。点击 **小游戏 / Mini Games**，选择难度，开始贪吃蛇。支持 Windows，已在 Antigravity Desktop 2.40.1、Node.js 24.14.0 上联调。需要 Node.js 22.4+，不需要 npm 安装依赖或编译。

## 语言 · Language

大厅右上角可选 **跟随 Antigravity、中文、English**。默认自动识别 Antigravity 页面的语言标记和原生设置按钮，仅在这些信号不足时参考客户端语言偏好。未识别的语言回退为英文。选择立即生效，关闭面板或重启后保留。

Use the selector at the top right of the lobby to choose **Follow Antigravity**, **中文** or **English**. Your choice is saved locally.

## 安装与运行

解压发行包，在含有 `Install.ps1` 的目录打开 PowerShell。首次运行前请确认没有需要保留的后台任务，使用 **Ctrl+Q → Quit** 完全退出 Antigravity。只关窗口可能留下后台进程。

```powershell
.\Install.ps1
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Start.ps1" -Launch
```

保留这个终端，运行状态和错误都会打印在这里。以后从第二行开始执行即可。插件与 Powertools 并排安装，可单独运行。若客户端已通过其他启动器启用本机随机调试端口，可省略 `-Launch`。开发时也能直接运行源码目录的 `.\Start.ps1 -Launch`。

- `-Launch` 仅在客户端尚未运行时，从 `%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe` 启动并附加 `--remote-debugging-address=127.0.0.1 --remote-debugging-port=0`。脚本不会强退已有进程。自定义安装路径请手动带这两个参数启动。
- 如果出现 `Waiting for CDP`，请在安全时完全退出客户端，停止等待中的插件，再用上述命令启动。如果出现 `0/1`，请打开普通对话，或加宽窗口。若系统阻止脚本，先核对文件来源和本机执行策略。
- 调试端口允许本机进程访问渲染页。请仅在可信的个人设备上使用，避免转发端口。停止插件后端口会保留到客户端退出。如需关闭调试，请完整退出后从常规快捷方式重新启动。

## 操作

开始前在大厅选择风格和速度。开局后棋盘填满原弹窗内分数行下方的空间，Antigravity 窗口大小保持不变。按空格或点击棋盘可暂停、继续。暂停和结束时，操作按钮显示在棋盘上。

| 操作 | 效果 |
| --- | --- |
| 简单 / 普通 / 困难 | 每格 240 / 200 / 160 毫秒。首次使用默认普通 |
| 设置 | 大厅的 Snake 图标与棋盘同步切换风格。首次使用默认像素，之后沿用上次选择。点击设置栏可展开风格预览和速度滑块 |
| 速度滑块 | 左慢右快，蓝色填充随速度增加向右延伸。每格间隔从 300 毫秒降至 80 毫秒，每次调整 10 毫秒。手动调整进入自定义模式，点难度可回到预设 |
| 动态加速 / Dynamic speed | 默认关闭。开启后分数旁显示黄色闪电，每长一节，移动间隔缩短 3 毫秒，最快 80 毫秒/格。重新开始从基础速度起步 |
| 方向键 / WASD | 每次转 90°，不能直接掉头 |
| Enter | 在大厅开始游戏，结束后再玩一次。运行或暂停时无操作 |
| 空格 | 开始、暂停或继续。结束后按空格不会重开 |
| 重新开始 / 再玩一次 | 重置本局，保留最高分 |
| Esc / × / 退出 / 点面板外 | 关闭面板并释放游戏资源 |

吃到一个果实加 10 分，蛇身长一节。撞墙或撞到自己结束，填满 20×20 棋盘通关。快捷键只在面板内生效，滑块聚焦时保留其原生键盘操作。离开面板焦点或隐藏窗口会暂停。切换会话或输入区域重建时关闭当前游戏。

## 停止和卸载

运行窗口按 Ctrl+C，或在另一个 PowerShell 终端执行以下命令。只想停止时无需执行最后一行。

```powershell
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Stop.ps1"
& "$mod\Uninstall.ps1"
```

升级前先卸载旧版本。卸载只移除本插件清单中的文件，保留 `~/.gemini/antigravity/plugin_data/agy-powertools-mods-mini-games/snake.json`。文件保存最高分 `best`、难度 `difficulty`（0、1、2 或 custom）、基础间隔 `interval`、动态加速开关 `autoSpeed`、风格 `theme` 和语言模式 `language`（auto、zh 或 en）。旧数据缺少语言字段时自动跟随 Antigravity。日志只输出到终端。

## 技术架构

- `plugin.json` 遵循 [Companion Mods 规范](https://github.com/WhiteBr1ck/agy-powertools/blob/main/docs/COMPANION_PLUGINS.md)。[Powertools](https://github.com/WhiteBr1ck/agy-powertools) 的识别机制负责展示插件信息。此项目通过独立的 Node.js 进程管理挂载。
- `cdp.mjs` 参考 [native-host.mjs](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-host.mjs)。读取 `%APPDATA%\Antigravity\DevToolsActivePort`，比对浏览器 WebSocket 标识、Antigravity/Electron 标记、页面类型、标题、回环地址、路径和调试端口。拒绝 HTTP 重定向。仅向通过检查的页面发送本插件代码。
- `host.mjs` 使用 Windows 命名管道实现单实例和停止，只处理固定停止指令。每 2.5 秒检查窗口和连接。CDP 命令超时后重连。正常停止立即移除入口，异常断开且未重连时，页面端的 30 秒计时器负责清理，后台窗口可能延后执行。
- `runtime.mjs` 组合本地函数并校验保存值。页面只通过指定的 CDP binding 回传游戏数据，无文件路径、命令或网络代理接口。不读取聊天内容、凭据或数据库，不修改宿主程序文件。
- `i18n.mjs` 集中管理双语文案和语言判断。页面语言标记变化时立即检查，重新打开面板和定期连接检查时同步更新。手动选择优先于宿主语言，切换时复用原有面板和游戏循环。
- `mount.mjs` 参考 [原生输入框增强实现](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-beta-ai.js)，按实际输入框、模型和权限按钮定位工具栏，在剩余空间绝对定位入口。MutationObserver 和 ResizeObserver 处理重建和尺寸变化。入口与面板分别使用 Shadow DOM。
- `panel.mjs` 展示游戏注册列表、速度和风格设置。游戏初始化后提供状态、转向、重绘和释放方法。`snake.mjs` 实现独立规则，`play.mjs` 管理焦点、状态和单一动画帧循环。
- `speed.mjs` 按每帧实际耗时累加当前格进度，调速不会重置进度或重复启动循环。`themes.mjs` 为预览和棋盘提供统一 Canvas 绘制及主题样式。`shortcuts.mjs` 只在面板 ShadowRoot 上注册按键事件。
- 源码目录运行 `node tests.mjs` 执行无产物测试。实机验收详情见发行包中的 TESTING.md。

## 兼容性边界

支持 Windows 默认用户目录下的 Desktop 主窗口及普通会话路径，不支持 IDE、网页端、远程调试地址、登录页和子代理输入框。界面标识或路径变化可能导致入口隐藏。模型和右侧操作之间不足以容纳一个按钮时会主动隐藏入口。外部强制结束插件、客户端崩溃或网络调试连接中断时，未完成的一局不会恢复。
