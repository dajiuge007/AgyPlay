// Route actions to the active game and release it on return to the lobby.
import { panel } from './panel.mjs';

// One panel and at most one live session per mounted entry.
export function gameManager(root, close, games, data, persist, changeLanguage) {
  let selected = games[0], active, view;
  const settings = game => game.id === 'snake' ? data : data.games[game.id];
  function save(patch) {
    persist({ ...patch, id: selected.id });
  }
  function destroy() {
    active?.destroy();
    active = null;
    view?.destroy();
  }
  function back() {
    if (!active) return close();
    destroy();
    view = panel(root, manager, games, data, changeLanguage);
    root.host.scrollTop = 0;
  }
  const manager = {
    get selected() { return selected; },
    get active() { return active; },
    get state() { return active?.state ?? 'idle'; },
    settings, save, close, back,
    select(game) {
      if (!active && games.includes(game)) selected = game;
    },
    navigate(delta) {
      const next = games[(games.indexOf(selected) + delta + games.length) % games.length];
      view.focusCard(next);
    },
    start(showRate, showOptions) {
      if (active) return;
      active = selected.initialize(root, settings(selected), save, back, showRate, showOptions);
    },
    taskFinished() {
      if (!data.taskPause || active?.state !== 'playing') return;
      active.pause();
      view.notifyTaskFinished();
    },
    updateScores(scores) {
      for (const game of games) {
        const value = scores[game.id];
        if (value > settings(game).best) {
          settings(game).best = value;
          view.updateBest(game, value);
        }
      }
    },
    localize() { view.localize(); },
    destroy
  };
  view = panel(root, manager, games, data, changeLanguage);
  return manager;
}
