// Resolve the interface language and supply translated labels and hints.
export const messages = {
  zh: {
    title: '小游戏', language: '界面语言', auto: '跟随 Antigravity', close: '关闭',
    snake: '贪吃蛇', board: '贪吃蛇游戏区域', back: '返回大厅',
    hall: '大厅', undo: '撤销', victory: '达成 2048！',
    merge: '2048', mergeDesc: '滑动棋盘，合并相同数字。',
    mergeHint: '方向键 / WASD / 滑动 · U 撤销 · 空格暂停 · Enter 重开',
    mines: '扫雷', minesDesc: '插旗标记地雷，揭开所有安全格。',
    minesHint: '左键揭开 · 右键或长按插旗 · 空格暂停',
    cascade: '俄罗斯方块', cascadeDesc: '拼满整行消除，连续消行得奖励。',
    clearSound: '消行音效', clearSoundOn: '消行音效已开启',
    taskPause: 'AI 任务完成时暂停并提醒', taskDone: 'AI 任务已完成',
    cascadeHint: '← → 移动 · ↓ 软降 · ↑ X / Z 旋转 · Enter 速降 · C / Shift 暂存 · 空格暂停',
    space: '空格', resumeHint: '空格继续　·　Esc 退出',
    description: '吃果实长大，避开墙壁和尾巴。',
    record: '历史最高分', score: '得分', best: '最高分',
    start: '开始游戏', pause: '暂停', resume: '继续', restart: '重新开始', replay: '再玩一次', exit: '退出',
    paused: '已暂停', over: '游戏结束', won: '通关', points: ' 分',
    lobbyHint: '↑ ↓ 选游戏　·　Enter 开始　·　Esc 关闭',
    playHint: '方向键 / WASD 转向　·　空格暂停　·　Esc 退出',
    pauseHint: '方向键 / WASD 转向　·　空格继续　·　Esc 退出',
    overHint: 'Enter 再玩一次　·　Esc 退出',
    settings: '设置', options: '游戏设置', difficulty: '难度', levels: ['简单', '普通', '困难'],
    custom: '自定义', style: '视觉风格', speed: '移动速度', slow: '慢', fast: '快',
    dropSpeed: '下落速度', rowInterval: 'ms/行', rowRate: '行/秒',
    autoSpeed: '动态加速', autoSpeedOn: '动态加速已开启', baseSpeed: '基础速度', interval: 'ms/格', rate: '格/秒'
  },
  en: {
    title: 'Mini Games', language: 'Language', auto: 'Follow Antigravity', close: 'Close',
    snake: 'Snake', board: 'Snake game board', back: 'Back to lobby',
    hall: 'Lobby', undo: 'Undo', victory: '2048 reached!',
    merge: '2048', mergeDesc: 'Slide to combine matching numbers.',
    mergeHint: 'Arrows / WASD / Swipe · U Undo · Space Pause · Enter Restart',
    mines: 'Minesweeper', minesDesc: 'Flag mines and reveal every safe cell.',
    minesHint: 'Click to reveal · Right-click or hold to flag · Space Pause',
    cascade: 'Tetris', cascadeDesc: 'Clear full rows to earn combos.',
    clearSound: 'Line clear sound', clearSoundOn: 'Line clear sound is on',
    taskPause: 'Pause and notify when AI finishes', taskDone: 'AI task complete',
    cascadeHint: '← → Move · ↓ Soft drop · ↑ X / Z Rotate · Enter Hard drop · C / Shift Hold · Space Pause',
    space: 'Space', resumeHint: 'Space to resume · Esc to exit',
    description: 'Eat fruit and dodge your tail.',
    record: 'High score', score: 'Score', best: 'Best',
    start: 'Start game', pause: 'Pause', resume: 'Resume', restart: 'Restart', replay: 'Play again', exit: 'Exit',
    paused: 'Paused', over: 'Game over', won: 'You win', points: ' pts',
    lobbyHint: '↑ ↓ Select · Enter to start · Esc to close',
    playHint: 'Arrows / WASD to steer · Space to pause · Esc to exit',
    pauseHint: 'Arrows / WASD to steer · Space to resume · Esc to exit',
    overHint: 'Enter to play again · Esc to exit',
    settings: 'Settings', options: 'Game settings', difficulty: 'Difficulty', levels: ['Easy', 'Normal', 'Hard'],
    custom: 'Custom', style: 'Visual style', speed: 'Movement speed', slow: 'Slow', fast: 'Fast',
    dropSpeed: 'Fall speed', rowInterval: 'ms/row', rowRate: 'rows/s',
    autoSpeed: 'Dynamic speed', autoSpeedOn: 'Dynamic speed on', baseSpeed: 'Base speed', interval: 'ms/cell', rate: 'cells/s'
  }
};

export function resolveLanguage(mode, doc = document, fallback = navigator.language) {
  if (mode === 'zh' || mode === 'en') return mode;
  const lang = doc.documentElement.lang;
  if (/^zh(?:-|$)/i.test(lang)) return 'zh';
  // Some localized hosts retain the English HTML shell.
  const settings = doc.querySelector('[data-testid="settings-button"]')?.textContent.trim();
  if (settings === '设置' || settings === '設定') return 'zh';
  if (/^en(?:-|$)/i.test(lang) || settings === 'Settings') return 'en';
  return /^zh(?:-|$)/i.test(fallback) ? 'zh' : 'en';
}
