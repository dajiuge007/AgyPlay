# AgyPlay changelog

**English** · [简体中文](CHANGELOG.zh-CN.md)

## Prereleases

### [v0.7.0-beta.4](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.7.0-beta.4) · 2026-12-17

- Tetris now saves its own fall speed and dynamic speed setting independently of Snake. Choose a preset or move the slider from 1,200 to 100 ms per row in 10 ms steps. Changing speed while paused preserves progress toward the next drop.
- Dynamic speed stays on by default. Every 10 lines, the fall interval shrinks by 9% down to 95 ms. Turn it off to keep a fixed speed without changing levels or scoring.

### [v0.7.0-beta.3](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.7.0-beta.3) · 2026-12-17

- Press **Space** to pause or resume any of the four games, including after an AI task finishes. Holding Space won't toggle repeatedly. **P** no longer pauses a game.
- In Tetris, press **Enter** during play to hard drop. Updated the English and Chinese controls, tooltips and guides.

### [v0.7.0-beta.2](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.7.0-beta.2) · 2026-12-17

- Fixed a connection error when Antigravity helper processes remained after the desktop app closed. The Windows shortcut now passes the local debugging options on every launch.
- The launcher asks Electron to stay detached from the launcher's console to reduce the risk of unexpected exits when that console closes.

### [v0.7.0-beta.1](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.7.0-beta.1) · 2026-12-16

- All four games now pause and show “AI task complete” when AgyPlay detects that the current Antigravity task has finished. Resume when ready. Turn off **Pause and notify when AI finishes** in Settings to keep playing uninterrupted.
- The Windows installer now recognizes beta version numbers when checking for upgrades.

- Added the [MIT License](LICENSE) and linked the LINUX DO community in both READMEs.
- Added a Simplified Chinese changelog. Each README links to the changelog in its own language.

## Public releases

### [v0.6.1](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.6.1) · 2026-12-16

- Moved Retro to the first position in the theme picker. Pixel remains the default for new players, and existing preferences are preserved.
- Made English the default README language and added a full Simplified Chinese guide. Both guides include screenshots of the toolbar, lobby, games and themes, plus a gameplay video.

### [v0.6.0](https://github.com/dajiuge007/AgyPlay/releases/tag/v0.6.0) · 2026-12-15

- Published the first Windows release on GitHub. Double-click `Install.cmd` to install or update AgyPlay. The uninstaller keeps local scores and settings.
- Added a desktop launcher for Antigravity and AgyPlay, with an option to use existing Antigravity shortcuts.
- Renamed Tidal Blocks to Tetris and Merge 2048 to 2048. Tetris now clears full rows together and drops the rows above them intact. Added line-clear animations and optional sound.
- Split the LCD look into Retro and added a colorful Pixel theme. Existing LCD preferences migrate to Retro.

## Archived milestones

These five tags reconstruct the project before its first GitHub release. Each links to the source, scripts, tests and README from the corresponding Windows ZIP. The dates refer to the archives. The snapshots form a separate history and exclude machine-specific acceptance notes (`TESTING.md`).

### [v0.5.0](https://github.com/dajiuge007/AgyPlay/tree/v0.5.0) · 2026-12-15

- Expanded the Snake lobby into a four-game collection with Tidal Blocks, Merge 2048 and Minesweeper. Each game keeps its own high score and preferences.
- Tidal Blocks let individual blocks fall after a clear, allowing chain reactions. Merge 2048 supported undo, and Minesweeper protected the first cell and its neighbors.

### [v0.4.0](https://github.com/dajiuge007/AgyPlay/tree/v0.4.0) · 2026-12-15

- Added optional dynamic speed to Snake. Each new segment shortens the movement interval by 3 ms, down to 80 ms per cell. A lightning bolt marks the active setting.
- Expanded the board to fill the space below the score during play. Pause and game-over actions appear over the board.

### [v0.3.0](https://github.com/dajiuge007/AgyPlay/tree/v0.3.0) · 2026-12-15

- Added English and Simplified Chinese menus, controls and hints. The panel follows Antigravity's language unless the player chooses a language manually.
- Made Pixel the default for new players, matched the lobby icon to the selected theme and changed the slider so moving right increases speed.

### [v0.2.0](https://github.com/dajiuge007/AgyPlay/tree/v0.2.0) · 2026-12-15

- Added live previews and switching between Classic, Pixel, Neon and Minimal without restarting a round.
- Slowed the three difficulty presets to 240, 200 and 160 ms per cell. Added a custom speed slider and saved the chosen speed and theme locally.
- Added panel shortcuts for starting, pausing, resuming and leaving a game.

### [v0.1.0](https://github.com/dajiuge007/AgyPlay/tree/v0.1.0) · 2026-12-15

- Added a gamepad button beside the Antigravity Desktop model picker on Windows.
- Introduced Snake on a 20 × 20 board with three difficulty levels, local high scores and automatic pause on focus loss.
