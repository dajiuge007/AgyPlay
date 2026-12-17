# AgyPlay

**English** · [简体中文](https://github.com/dajiuge007/AgyPlay/blob/main/README.zh-CN.md)

**Play a quick game while Antigravity works.** Click the gamepad beside the model picker to open Snake, Tetris, 2048 or Minesweeper. Press `Esc` to return to the lobby, then press it again to get back to your conversation.

[**Download for Windows**](https://github.com/dajiuge007/AgyPlay/releases/latest/download/AgyPlay-Windows.zip) · [Releases](https://github.com/dajiuge007/AgyPlay/releases) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/dajiuge007/AgyPlay/issues)

AgyPlay is a third-party plugin for Google Antigravity Desktop. All four games run inside the current window, with five themes, English and Chinese menus, and local high scores. Playing requires no extra account or model calls. AgyPlay leaves the Antigravity program files untouched.

## Preview

[Watch all four games](https://raw.githubusercontent.com/dajiuge007/AgyPlay/main/docs/gameplay.mp4) · 27 seconds, silent. Click any screenshot to enlarge it.

Click the gamepad next to the model picker to open the lobby.

<img src="docs/screenshots/entry.png" alt="Gamepad beside the model picker" width="340">

### Lobby and games

| Lobby | Snake | Tetris | 2048 | Minesweeper |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/en-lobby.png" alt="Mini Games lobby" width="165"> | <img src="docs/screenshots/en-snake.png" alt="Snake" width="165"> | <img src="docs/screenshots/en-tetris.png" alt="Tetris" width="165"> | <img src="docs/screenshots/en-2048.png" alt="2048" width="165"> | <img src="docs/screenshots/en-minesweeper.png" alt="Minesweeper" width="165"> |

### Themes

| Retro | Pixel | Classic | Neon | Minimal |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/en-retro.png" alt="Retro" width="165"> | <img src="docs/screenshots/en-pixel.png" alt="Pixel" width="165"> | <img src="docs/screenshots/en-classic.png" alt="Classic" width="165"> | <img src="docs/screenshots/en-neon.png" alt="Neon" width="165"> | <img src="docs/screenshots/en-minimal.png" alt="Minimal" width="165"> |

## Install on Windows

You'll need **Antigravity Desktop** in its default location and [Node.js 22.4 or later](https://nodejs.org/en/download). You can install AgyPlay without Git, npm, a build step or administrator rights.

1. Let any active tasks finish. Press **Ctrl + Q** and confirm **Quit** to exit Antigravity completely.
2. [Download AgyPlay-Windows.zip](https://github.com/dajiuge007/AgyPlay/releases/latest/download/AgyPlay-Windows.zip). Right-click the ZIP, choose **Extract All**, then double-click **`Install.cmd`** in the extracted folder.
3. Open **Antigravity + AgyPlay** from your desktop. In a regular chat window, click **🎮** to the right of the model picker.

The first installation adds a separate desktop shortcut and leaves the original Antigravity shortcut in place. You can close the installer when it finishes.

> **Local debugging**
>
> The launcher opens a Chrome DevTools Protocol (CDP) connection on a random port bound to `127.0.0.1`. Other processes on the same computer may be able to access the page through that port. Use AgyPlay only on a trusted computer and keep the port local. Quitting Antigravity completely closes the port.

## Play a game

Click a game card to start immediately. To adjust the settings first, use ↑ or ↓ to select a game, open **Settings**, then press **Enter** to play.

| Game | Controls | Pause / Resume |
| --- | --- | --- |
| Snake | Arrow keys or WASD to steer | Space or click the board |
| Tetris | ← → to move, ↑ to rotate, ↓ to soft drop, Enter to hard drop, C to hold | Space |
| 2048 | Arrow keys, WASD or swipe to slide tiles, U to undo | Space |
| Minesweeper | Left-click to reveal, right-click or press and hold to flag | Space |

- **Themes** — Each game remembers its own choice of Retro, Pixel, Classic, Neon or Minimal. You can switch themes while paused.
- **Language** — Use the menu in the upper-right corner of the lobby to choose **Follow Antigravity**, **中文** or **English**.
- **Leaving a game** — Pressing `Esc` ends the round and returns you to the lobby. AgyPlay keeps your high scores and preferences. An unfinished board cannot be resumed.

## Update or uninstall

**Update** — Quit Antigravity completely, extract the latest ZIP and double-click the new `Install.cmd`. Your scores and settings carry over. If you configured the original Antigravity shortcut to launch both apps, you can keep using it.

**Uninstall** — Finish your game, double-click `Uninstall.cmd` in the extracted folder and press `Y` to confirm. Download the ZIP again if you deleted it. The uninstaller stops AgyPlay, removes its separate shortcut and restores any original shortcuts it still manages. Quit Antigravity to close the debugging port.

| Local data | Location |
| --- | --- |
| Plugin files | `%USERPROFILE%\.gemini\config\plugins\agy-powertools-mods-mini-games` |
| Scores, language and game settings | `%USERPROFILE%\.gemini\antigravity\plugin_data\agy-powertools-mods-mini-games\snake.json` |

Uninstalling keeps your save file. To move your progress to another computer, stop AgyPlay before copying `snake.json` to the same location on the new machine.

## Troubleshooting

**Where is the gamepad?**

If Antigravity was already running in the background, let your tasks finish, quit with **Ctrl + Q** and reopen it through **Antigravity + AgyPlay**. Open a regular chat, wait a few seconds and try widening the window. The button hides when the toolbar runs out of space.

**The installer can't find Node.js. What should I do?**

Install [Node.js LTS](https://nodejs.org/en/download), then run `Install.cmd` again. The installer does not download dependencies.

**Why did Windows block a script?**

Check that the ZIP came from [AgyPlay Releases](https://github.com/dajiuge007/AgyPlay/releases). If you trust the file, open its **Properties**, select **Unblock** if available and extract it again. Follow your administrator's rules on managed devices. You can leave the global PowerShell execution policy unchanged.

**How do I stop AgyPlay without quitting Antigravity?**

Run `.\Stop.ps1` in PowerShell from the plugin folder listed above. Closing the game panel alone leaves the host running.

If an Antigravity update breaks the plugin, [open an issue](https://github.com/dajiuge007/AgyPlay/issues) with your Windows, Antigravity and Node.js versions and the error message. Remove any chat content and credentials before posting.

## Advanced usage

<details>
<summary>Use the original Antigravity shortcuts or start AgyPlay from PowerShell</summary>

To launch AgyPlay from the existing desktop, Start menu and pinned taskbar shortcuts, run the following commands after installation. The `-Original` option backs up standard shortcuts for the current user and skips shortcuts with custom arguments. The last command removes the separate AgyPlay shortcut.

```powershell
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Shortcut.ps1" -Original
& "$mod\Shortcut.ps1" -Remove
```

Run `& "$mod\Shortcut.ps1" -Original -Remove` to restore the original shortcuts or `& "$mod\Shortcut.ps1"` to recreate the separate one. Check your shortcuts after a client update. The script keeps any existing original backup.

To install from source, open PowerShell in the repository root.

```powershell
.\Install.ps1 -Quick -CheckOnly  # Check prerequisites without installing
.\Install.ps1 -Quick             # Same setup as Install.cmd
```

To see live logs, leave this PowerShell session open.

```powershell
$mod = "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games"
& "$mod\Start.ps1" -Launch
```

To stop AgyPlay, run this in another PowerShell session.

```powershell
& "$HOME\.gemini\config\plugins\agy-powertools-mods-mini-games\Stop.ps1"
```

The default executable is `%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe`. For a custom installation path, install from source with `.\Install.ps1`, launch the client manually with `--remote-debugging-address=127.0.0.1 --remote-debugging-port=0`, then run `& "$mod\Start.ps1"` using the plugin path above.

</details>

<details>
<summary>Game rules, difficulty and scoring</summary>

### Tetris

Pieces come from a shuffled bag of seven shapes on a 10 × 20 board. When a piece locks, all full rows clear together. Each remaining row drops by the number of cleared rows below it, preserving gaps. The sidebar shows the next piece, held piece, level, cleared lines and combo count. The game ends when the next piece cannot enter the board.

| Key | Action |
| --- | --- |
| ← → / ↓ | Move sideways or soft drop. Hold to repeat. |
| ↑ or X / Z | Rotate clockwise or counterclockwise. The game tries nearby positions at the edges. |
| Enter | Hard drop and lock immediately during play |
| C or Shift | Hold or swap a piece once before it locks |

Cleared rows flash and disappear from the center outward. Rows above them then drop together. The animation lasts up to 300 ms and shortens as the game speeds up. You can control the next piece immediately. Pausing shows the final board, and reduced motion skips the animation.

**Line clear sound** is off by default. Select Tetris in the lobby or open Settings while paused or after a game to enable it. A speaker icon appears beside the score. Hover over it to see “Line clear sound is on”. AgyPlay saves the preference locally and generates one short chime per clear. Clearing more rows raises the final note.

- **Fall speed** — Easy, Normal and Hard start at 900, 700 and 500 ms per row. Move the slider right to fall faster. It covers 1,200 to 100 ms per row in 10 ms steps. Selecting a difficulty restores its preset. Tetris saves these settings separately from Snake.
- **Dynamic speed** — On by default, indicated by a yellow lightning bolt. Every 10 lines you gain a level and the fall interval shrinks by 9%, down to 95 ms. Turn it off to keep a fixed speed while levels and scoring still advance. You can change either setting in the lobby, while paused or after a game.
- **Drops** — Soft drops earn 1 point per cell and hard drops earn 2.
- **Lines and combos** — Clearing 1, 2, 3 or 4 lines earns 100, 300, 500 or 800 base points. Consecutive pieces that clear lines add 50 points for the second piece, 100 for the third, 150 for the fourth and so on. Multiply the base points plus the combo bonus by the current level.

### 2048

Use the arrow keys, WASD, a drag or a swipe to move tiles on the 4 × 4 board. Each tile can merge once per move. You earn the value of each new merged tile. A new tile appears only after a valid move.

Press `U` or click ↶ to undo the last move and restore your score. Your high score stays intact. After reaching 2048, choose **Continue** to keep playing. Press `Enter` during play or after a loss to restart.

### Minesweeper

| Difficulty | Board | Mines |
| --- | --- | --- |
| Easy | 9 × 9 | 10 |
| Normal | 16 × 16 | 40 |
| Hard | 30 × 16 | 99 |

Left-click to reveal a cell. Right-click or hold for 450 ms to toggle a flag. Your first reveal and the surrounding cells are safe. The timer starts on the first reveal and excludes pauses. Hard mode widens the panel temporarily. Difficulty changes take effect in the next round.

Reveal all safe cells to win. Each safe cell earns 10 points. The win bonus is 20 times the mine count minus elapsed seconds, with a minimum of zero. Each game keeps one high score across all difficulties.

### Snake

Pick a theme and speed in the lobby. During play the board fills the panel below the score, leaving the Antigravity window at its original size. Pause to show the controls over the board and a collapsed Settings section below it. These controls also appear after a round and hide when you resume or restart.

| Control | Effect |
| --- | --- |
| Easy / Normal / Hard | 240 / 200 / 160 ms per cell. Normal is the default. |
| Settings | Preview a theme and apply it to the entire panel, including the board, cards, text and controls. The first game uses Pixel. |
| Speed slider | Move right to go faster. The interval ranges from 300 to 80 ms in 10 ms steps. Moving the slider selects Custom. Choose a difficulty to restore a preset. |
| Dynamic speed | Off by default. A yellow lightning bolt beside the score indicates that each new segment reduces the interval by 3 ms, down to 80 ms. Restarting restores the base speed. |
| Arrow keys / WASD | Turn 90 degrees. Direct reversals are blocked. |
| Enter | Start in the lobby or play again after a game. Has no effect while playing or paused. |
| Space | Start, pause or resume. After a game, use Enter to play again. |
| Restart / Play again | Reset the round and keep the high score. |
| Esc / Back / Exit | End the round and return to the lobby. |

Each fruit earns 10 points and adds one segment. Hitting a wall or your own tail ends the game. Fill the 20 × 20 board to win.

Shortcuts work only in the panel. A focused slider keeps its keyboard controls. Losing panel focus or hiding the window pauses the game. Switching conversations or rebuilding the input area closes the game.

</details>

## Project files

<details>
<summary>Browse the source files, Windows scripts and tests</summary>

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

## Architecture

- **Plugin discovery** — `plugin.json` follows the [Companion Mods specification](https://github.com/WhiteBr1ck/agy-powertools/blob/main/docs/COMPANION_PLUGINS.md). [Powertools](https://github.com/WhiteBr1ck/agy-powertools) can display the plugin metadata. A separate Node.js process attaches AgyPlay to the client.
- **Connection** — `cdp.mjs` follows the approach in [native-host.mjs](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-host.mjs). It reads `%APPDATA%\Antigravity\DevToolsActivePort` and checks the browser WebSocket identity, Antigravity and Electron markers, page type, title, loopback address, path and port. It rejects HTTP redirects and sends code only to verified windows.
- **Host lifecycle** — `host.mjs` uses a Windows named pipe to enforce a single instance and receive a fixed stop command. It checks connections every 2.5 seconds and reconnects after CDP timeouts. A normal shutdown removes the button immediately. After an unexpected disconnect, a 30-second page timer cleans up if the host has not reconnected. Background windows can delay this timer.
- **Game data** — `runtime.mjs` builds the page script and validates saved values. A dedicated CDP binding accepts game data only. It exposes no file paths, command execution or network proxy. AgyPlay leaves chats, credentials, databases and client program files alone.
- **Language** — `i18n.mjs` supplies labels and detects the host language when page language markers change, the panel opens or a connection check runs. Manual selection takes priority. Switching languages keeps the same panel and game loop.
- **Toolbar** — `mount.mjs` follows the [native composer example](https://github.com/WhiteBr1ck/agy-powertools/blob/main/lib/native-beta-ai.js). It finds the composer, model picker and permission controls, then positions the button in the remaining space. Mutation and resize observers track layout changes. The button and panel each have their own shadow root.
- **Games** — `registry.mjs` pairs game factories with their rules in lobby order. Each factory declares an ID, translation keys, icon, settings and initializer. To add a game, register the module, add translations and update the install and uninstall lists.
- **Sessions** — `manager.mjs` tracks the selection and one active session. It routes actions by state (`idle`, `playing`, `paused` or `gameover`) and disposes of the old session and view before rebuilding the lobby. `panel.mjs` renders cards, scores and settings.
- **Rendering and input** — `snake.mjs` and `play.mjs` implement Snake and its animation loop. `speed.mjs` tracks fractional cell progress across speed changes. `themes.mjs` draws previews and the Snake board. `shortcuts.mjs` listens for keys only inside the panel's shadow root.
- **Shared controls** — `cascade.mjs`, `merge.mjs` and `mines.mjs` share timers, pause, restart and gesture cleanup through `arcade.mjs` and Canvas drawing helpers through `art.mjs`. Tetris schedules each drop, 2048 animates after moves and Minesweeper waits for the first reveal to start its clock.

Run `node tests.mjs` from the repository root for unit tests. For development with a running local CDP-enabled client, `node client-tests.mjs` exercises game switching in an isolated panel using simulated time and in-memory saves.

## Compatibility

AgyPlay targets the main Antigravity Desktop window on Windows and regular chat pages. The IDE, web app, remote debugging hosts, sign-in screens and subagent input fields are unsupported. Changes to client paths or interface markers can hide the button. If the host is forcibly stopped, the client crashes or the debugging connection drops, an unfinished game cannot be recovered.

## License

AgyPlay is available under the [MIT License](LICENSE).

## Community

[![LINUX DO community](https://img.shields.io/badge/Community-LINUX%20DO-F4B740?style=flat&labelColor=24292F)](https://linux.do/)

Share open source projects and discuss development tools on [LINUX DO](https://linux.do/).
