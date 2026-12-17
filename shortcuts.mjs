// Handle game keys inside the panel while preserving text editing.
export function shortcuts(root, current, action, close, signal, manager) {
  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key;
    const space = key === ' ' || event.code === 'Space';
    const game = current();
    const state = game?.state ?? 'idle';
    if (key === 'Escape') {
      if (event.target.matches?.('select:open')) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) close();
      return;
    }
    if (event.target.isContentEditable ||
        event.target.closest('input,textarea,select,[role="textbox"],[role="searchbox"]')) return;
    if (manager) {
      if (!game && ['ArrowUp','ArrowDown'].includes(key)) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) manager.navigate(key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if ((key === 'Enter' || space) && event.target.closest('#mg-home,#mg-pause,#mg-undo,#mg-exit,#mg-close,#mg-restart')) {
        event.stopPropagation();
        if (event.repeat) event.preventDefault();
        return;
      }
      if (!space && game?.key) {
        if (game.key(key, event.repeat)) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }
    }

    const enter = key === 'Enter';
    const direction = key.length === 1 ? key.toLowerCase() : key;
    if (!enter && !space && (!game || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(direction))) return;

    // Suppress implicit button activation even for shortcuts with no action in this state.
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (enter || space) {
      if (state === 'idle' || (enter && state === 'gameover') ||
          (space && (state === 'playing' || state === 'paused'))) action.click();
    } else if (state === 'playing') game.turn(direction);
  }, { signal });
}
