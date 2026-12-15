export function shortcuts(root, current, action, close, signal) {
  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key;
    const game = current();
    const state = game?.state ?? 'idle';
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) close();
      return;
    }
    if (event.target.isContentEditable ||
        event.target.closest('input,textarea,select,[role="textbox"],[role="searchbox"]')) return;

    const enter = key === 'Enter';
    const space = key === ' ' || event.code === 'Space';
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
