// Share scheduling, gestures and pause controls across Tetris, 2048 and Minesweeper.
import { messages } from './i18n.mjs';

// New games repaint on input or a scheduled step. Snake keeps its interpolated loop.
export function arcade(root, spec, create, data, save, exit, showRate, showOptions) {
  const get = id => root.querySelector('#mg-' + id);
  const canvas = get('board'), stage = canvas.parentElement;
  const abort = new AbortController(), options = { signal: abort.signal };
  const action = get('action'), pauseButton = get('pause'), undo = get('undo');
  let game, timer, frame, due, remainingFraction, previousState, disposed = false;
  let lastClear, audio, progress = 1;
  const running = () => game.state === 'playing';
  const lang = () => root.host.lang;
  function draw() {
    if (disposed) return;
    const [w, h] = spec.size(game);
    stage.style.aspectRatio = canvas.style.aspectRatio = w + '/' + h;
    const width = Math.max(1, Math.round(canvas.getBoundingClientRect().width * devicePixelRatio));
    const height = Math.round(width * h / w);
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    spec.paint(canvas, game, data.theme, lang(), progress);
    if (game.details) get('details').textContent = game.details(lang());
  }
  function localize() {
    const t = messages[lang()];
    const over = game.state === 'gameover';
    const prompt = game.victory;
    action.textContent = running() ? t.pause : over ? t.replay : t.resume;
    get('restart').hidden = over;
    get('exit').textContent = t.hall;
    get('status').hidden = running();
    get('status').textContent = over ? (game.won ? t.won : t.over) + ' · ' + game.score + t.points
      : prompt ? t.victory : t.paused;
    pauseButton.title = t.pause + ' (' + t.space + ')';
    pauseButton.setAttribute('aria-label', t.pause);
    pauseButton.hidden = !running();
    undo.hidden = !game.undo;
    undo.disabled = !game.canUndo;
    undo.title = t.undo + ' (U)';
    undo.setAttribute('aria-label', t.undo);
    const hint = over ? t.overHint : running() ? t[spec.hint] : t.resumeHint;
    get('instructions').textContent = hint;
    canvas.setAttribute('aria-description', hint);
    draw();
  }
  function stop(finishCue = false) {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer = frame = 0;
    progress = 1;
    if (audio && !finishCue) {
      audio.close().catch(() => {});
      audio = null;
    }
    cancelGesture();
  }
  function animate(start, duration) {
    const next = now => {
      if (!running() || disposed) return;
      progress = Math.min(1, Math.max(0, (now - start) / duration));
      draw();
      frame = progress < 1 ? requestAnimationFrame(next) : 0;
    };
    next(start);
  }
  function update(motion = false, clockOnly = false) {
    if (disposed) return;
    const cleared = game.clear && game.clear !== lastClear;
    lastClear = game.clear;
    if (cleared && audio && data.clearSound && audio.state === 'running') {
      try { spec.playClear(audio, game.clear.rows.length); }
      catch { /* A missing audio device must not interrupt gravity. */ }
    }
    if (game.score > data.best) save({ best: game.score });
    get('score').textContent = game.score;
    get('best').textContent = data.best;
    undo.disabled = !game.canUndo;
    if (previousState !== game.state) {
      previousState = game.state;
      if (!running()) stop(cleared);
      showOptions(!running());
      if (spec.speed) showRate();
      localize();
    } else if (clockOnly) {
      get('details').textContent = game.details(lang());
    } else if ((cleared || motion) && running() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cancelAnimationFrame(frame);
      animate(performance.now(), cleared ? Math.min(300, game.delay) : 135);
    } else {
      // A new move takes priority over finishing the previous visual transition.
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      progress = 1;
      draw();
    }
    if (running() && game.delay && !timer) {
      const wait = remainingFraction == null ? game.delay : Math.max(1, Math.round(remainingFraction * game.delay));
      remainingFraction = null;
      due = performance.now() + wait;
      timer = setTimeout(() => {
        timer = 0;
        if (disposed || !running()) return;
        if (document.hidden || !document.hasFocus() || !root.activeElement) return pause();
        game.tick?.();
        update(false, !game.tick);
      }, wait);
    }
  }
  function pause() {
    if (disposed || !running()) return;
    // A different speed can be selected while paused. Keep the progress of this step.
    if (timer) remainingFraction = Math.max(0, due - performance.now()) / game.delay;
    game.pause();
    update();
  }
  function run(restart = false) {
    stop();
    // Start or resume audio under the user's click/key, even for gravity-driven clears.
    if (data.clearSound && spec.playClear && window.AudioContext) {
      try {
        audio = new window.AudioContext();
        if (audio.state === 'suspended') audio.resume().catch(() => {});
      } catch { audio = null; }
    }
    if (restart || !game || game.state === 'gameover') {
      remainingFraction = null;
      game = create(data);
      root.host.toggleAttribute('data-mg-wide', spec.wide?.(game) ?? false);
      previousState = null;
      game.start();
    } else game.resume();
    update();
    canvas.focus({ preventScroll: true });
  }
  function command(key, repeat = false) {
    if (key === 'Enter' && (!running() || !spec.keys.includes(key))) {
      if (!repeat && (game.state === 'gameover' || game.victory)) action.click();
      else if (!repeat && spec.enterRestarts && running()) run(true);
      return true;
    }
    if (key === 'u' && game.undo) {
      if (!repeat && game.canUndo) {
        stop();
        game.undo();
        update();
        canvas.focus({ preventScroll: true });
      }
      return true;
    }
    if (!spec.keys.includes(key)) return false;
    if (running() && (!repeat || spec.repeat?.includes(key))) {
      const round = game.round;
      if (game.move(key)) {
        if (game.round !== round) { clearTimeout(timer); timer = 0; }
        update(spec.motion);
      }
    }
    return true;
  }
  let pointer, hold;
  function cancelGesture() {
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
    pointer = null;
    clearTimeout(hold);
  }
  if (spec.bind) spec.bind(canvas, () => game, options, update, command,
    { get current() { return pointer; }, set current(value) { pointer = value; },
      set hold(id) { hold = id; }, cancel: cancelGesture });
  action.onclick = () => running() ? pause() : run();
  pauseButton.onclick = () => {
    pause();
    canvas.focus({ preventScroll: true });
  };
  undo.onclick = () => command('u');
  get('restart').onclick = () => run(true);
  get('exit').onclick = exit;
  root.addEventListener('focusout', e => {
    if (!root.contains(e.relatedTarget)) pause();
  }, options);
  window.addEventListener('blur', pause, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, options);
  const resize = new ResizeObserver(() => draw());
  resize.observe(canvas);
  run();
  return {
    get state() { return game.state; },
    get delay() { return game.delay; },
    key(key, repeat) { return command(key.length === 1 ? key.toLowerCase() : key, repeat); },
    localize, draw, pause,
    destroy() {
      disposed = true;
      root.host.removeAttribute('data-mg-wide');
      stop();
      abort.abort();
      resize.disconnect();
    }
  };
}
