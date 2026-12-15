export const messages = {
  zh: {
    title: '小游戏', language: '界面语言', auto: '跟随 Antigravity', close: '关闭',
    snake: '贪吃蛇', board: '贪吃蛇游戏区域',
    description: '收集果实，让小蛇长大。小心墙壁和自己的尾巴。',
    record: '历史最高分', score: '得分', best: '最高分',
    start: '开始游戏', pause: '暂停', resume: '继续', restart: '重新开始', replay: '再玩一次', exit: '退出',
    paused: '已暂停', over: '游戏结束', won: '通关', points: ' 分',
    lobbyHint: 'Enter / 空格 开始　·　Esc 关闭',
    playHint: '方向键 / WASD 转向　·　空格暂停　·　Esc 退出',
    pauseHint: '方向键 / WASD 转向　·　空格继续　·　Esc 退出',
    overHint: 'Enter 再玩一次　·　Esc 退出',
    settings: '设置', options: '游戏设置', difficulty: '难度', levels: ['简单', '普通', '困难'],
    custom: '自定义', style: '视觉风格', speed: '移动速度', slow: '慢', fast: '快',
    autoSpeed: '动态加速', autoSpeedOn: '动态加速已开启', baseSpeed: '基础速度', interval: 'ms/格', rate: '格/秒'
  },
  en: {
    title: 'Mini Games', language: 'Language', auto: 'Follow Antigravity', close: 'Close',
    snake: 'Snake', board: 'Snake game board',
    description: 'Eat fruit to grow. Avoid the walls and your own tail.',
    record: 'High score', score: 'Score', best: 'Best',
    start: 'Start game', pause: 'Pause', resume: 'Resume', restart: 'Restart', replay: 'Play again', exit: 'Exit',
    paused: 'Paused', over: 'Game over', won: 'You win', points: ' pts',
    lobbyHint: 'Enter or Space to start · Esc to close',
    playHint: 'Arrows / WASD to steer · Space to pause · Esc to exit',
    pauseHint: 'Arrows / WASD to steer · Space to resume · Esc to exit',
    overHint: 'Enter to play again · Esc to exit',
    settings: 'Settings', options: 'Game settings', difficulty: 'Difficulty', levels: ['Easy', 'Normal', 'Hard'],
    custom: 'Custom', style: 'Visual style', speed: 'Movement speed', slow: 'Slow', fast: 'Fast',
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
