import { mount } from './mount.mjs';
import { panel } from './panel.mjs';
import { play } from './play.mjs';
import { registerSnake, snake } from './snake.mjs';
import { presets, movementClock, moveInterval } from './speed.mjs';
import { themes, themeStyles, drawBoard } from './themes.mjs';
import { shortcuts } from './shortcuts.mjs';
import { messages, resolveLanguage } from './i18n.mjs';

export const defaults = { best: 0, difficulty: 1, interval: presets[1], theme: 'pixel', language: 'auto', autoSpeed: false };

export function mergeSettings(current, change) {
  const { best, difficulty, interval, theme, language } = change ?? {};
  if (Number.isInteger(best) && best > current.best && best <= 3960 && best % 10 === 0) current.best = best;
  if (Number.isInteger(difficulty) && presets[difficulty]) {
    current.difficulty = difficulty;
    current.interval = presets[difficulty];
  } else if (difficulty === 'custom' && Number.isInteger(interval) && interval >= 80 && interval <= 300 && interval % 10 === 0) {
    current.difficulty = difficulty;
    current.interval = interval;
  }
  if (typeof theme === 'string' && Object.hasOwn(themes, theme)) current.theme = theme;
  if (['auto', 'zh', 'en'].includes(language)) current.language = language;
  if (typeof change?.autoSpeed === 'boolean') current.autoSpeed = change.autoSpeed;
  return current;
}

export function script(settings) {
  return `(() => {
    if (!document.body || !document.querySelector('[data-testid="agent-input-box"], .surface-composer-card, [data-testid="new-conversation-button"]')) return 'waiting';
    const presets = ${JSON.stringify(presets)};
    const themes = ${JSON.stringify(themes)};
    const themeStyles = ${JSON.stringify(themeStyles)};
    const drawBoard = ${drawBoard};
    const movementClock = ${movementClock};
    const moveInterval = ${moveInterval};
    const shortcuts = ${shortcuts};
    const messages = ${JSON.stringify(messages)};
    const resolveLanguage = ${resolveLanguage};
    const data = ${JSON.stringify(mergeSettings({ ...defaults }, settings))};
    const save = patch => {
      (${mergeSettings})(data, patch);
      window.__ptmodMiniSave?.(JSON.stringify(patch));
    };
    const games = [(${registerSnake})(${snake}, ${play})];
    return (${mount})(${panel}, games, data, save);
  })()`;
}
