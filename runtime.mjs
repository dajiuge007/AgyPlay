// Validate saved preferences and assemble the script for each window.
import { mount, watchTask } from './mount.mjs';
import { panel } from './panel.mjs';
import { play } from './play.mjs';
import { registry, gameDefaults } from './registry.mjs';
import { gameManager } from './manager.mjs';
import { arcade } from './arcade.mjs';
import { surface } from './art.mjs';
import { presets, movementClock, moveInterval } from './speed.mjs';
import { themes, themeStyles, drawBoard, lcd } from './themes.mjs';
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

export function mergeSuite(data, change) {
  const id = change?.id ?? 'snake';
  if (id !== 'snake' && (typeof id !== 'string' || !Object.hasOwn(data.games, id))) return data;
  if (typeof change?.taskPause === 'boolean') data.taskPause = change.taskPause;
  if (id === 'snake') return mergeSettings(data, change);
  const target = data.games[id];
  const { best, difficulty, theme } = change;
  if ('clearSound' in target && typeof change.clearSound === 'boolean') target.clearSound = change.clearSound;
  if (Number.isSafeInteger(best) && best > target.best && best <= 2147483647) target.best = best;
  if ('difficulty' in target && Number.isInteger(difficulty) && difficulty >= 0 && difficulty <= 2) target.difficulty = difficulty;
  if (typeof theme === 'string' && Object.hasOwn(themes, theme)) target.theme = theme;
  return data;
}

export function loadSuite(settings) {
  if (typeof settings === 'string') {
    try { settings = JSON.parse(settings); } catch { settings = null; }
  }
  const data = mergeSettings({ ...defaults, themeVersion: 2, taskPause: settings?.taskPause !== false,
    games: structuredClone(gameDefaults) }, settings);
  // Only an explicit pre-split "pixel" selection refers to the LCD theme.
  const legacy = settings?.themeVersion == null;
  if (legacy && settings?.theme === 'pixel') data.theme = 'retro';
  for (const id of Object.keys(data.games)) {
    const saved = settings?.games?.[id];
    mergeSuite(data, { ...saved, id });
    if (legacy && saved?.theme === 'pixel') data.games[id].theme = 'retro';
  }
  return data;
}

export function script(settings, mountPanel = mount) {
  return `(() => {
    if (!document.body || !document.querySelector('[data-testid="agent-input-box"], .surface-composer-card, [data-testid="new-conversation-button"]')) return 'waiting';
    const presets = ${JSON.stringify(presets)};
    const themes = ${JSON.stringify(themes)};
    const lcd = ${JSON.stringify(lcd)};
    const themeStyles = ${JSON.stringify(themeStyles)};
    const drawBoard = ${drawBoard};
    const movementClock = ${movementClock};
    const moveInterval = ${moveInterval};
    const shortcuts = ${shortcuts};
    const messages = ${JSON.stringify(messages)};
    const resolveLanguage = ${resolveLanguage};
    const watchTask = ${watchTask};
    const data = ${JSON.stringify(loadSuite(settings))};
    const mergeSettings = ${mergeSettings};
    const save = patch => {
      (${mergeSuite})(data, patch);
      window.__ptmodMiniSave?.(JSON.stringify(patch));
    };
    const panel = ${panel};
    const play = ${play};
    const arcade = ${arcade};
    const surface = ${surface};
    const games = [${registry.map(([factory, model]) => `(${factory})(${model}, play, arcade)`).join(',')}];
    return (${mountPanel})(${gameManager}, games, data, save);
  })()`;
}
