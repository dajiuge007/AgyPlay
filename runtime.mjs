import { mount } from './mount.mjs';
import { panel } from './panel.mjs';
import { play } from './play.mjs';
import { registerSnake, snake } from './snake.mjs';

export function mergeSettings(current, change) {
  const { best, difficulty } = change ?? {};
  if (Number.isInteger(best) && best > current.best && best <= 3960 && best % 10 === 0) current.best = best;
  if ([0, 1, 2].includes(difficulty)) current.difficulty = difficulty;
  return current;
}

export function script(settings) {
  return `(() => {
    if (!document.body || !document.querySelector('[data-testid="agent-input-box"], .surface-composer-card, [data-testid="new-conversation-button"]')) return 'waiting';
    const data = ${JSON.stringify(settings)};
    const save = patch => {
      Object.assign(data, patch);
      window.__ptmodMiniSave?.(JSON.stringify(patch));
    };
    const games = [(${registerSnake})(${snake}, ${play})];
    return (${mount})(${panel}, games, data, save);
  })()`;
}
