// Animate Snake between cells and handle pause, resume and restart.
import { movementClock, moveInterval } from './speed.mjs';
import { drawBoard } from './themes.mjs';
import { messages } from './i18n.mjs';

export function play(root, game, data, save, exit, showRate, showOptions) {
  const get = id => root.querySelector('#mg-' + id);
  const canvas = get('board');
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const clock = movementClock();
  let frame = 0, previousTail, grew = false;

  function draw() {
    const progress = previousTail == null || game.state !== 'playing' ? 1 : clock.progress;
    drawBoard(canvas, game, data.theme, progress, previousTail, grew);
  }
  function localize() {
    const t = messages[root.host.lang];
    const running = game.state === 'playing';
    const over = game.state === 'gameover';
    get('action').textContent = running ? t.pause : over ? t.replay : t.resume;
    get('restart').hidden = over;
    get('status').hidden = running;
    get('status').textContent = over
      ? (game.food < 0 ? t.won : t.over) + ' · ' + game.score + t.points : t.paused;
    canvas.setAttribute('aria-description', over ? t.overHint : running ? t.playHint : t.pauseHint);
  }
  function update() {
    showOptions(game.state === 'paused' || game.state === 'gameover');
    get('score').textContent = game.score;
    get('best').textContent = data.best;
    localize();
    draw();
  }
  function tick(now) {
    frame = 0;
    if (game.state !== 'playing') return;
    if (document.hidden || !document.hasFocus() || !root.activeElement) return pause();
    const moved = clock.advance(now, moveInterval(data, game.growth));
    if (moved) {
      previousTail = game.body.at(-1);
      const score = game.score;
      game.step();
      grew = game.score !== score;
      if (grew) {
        if (data.autoSpeed) showRate(game.growth);
        if (game.score > data.best) save({ best: game.score });
        get('score').textContent = game.score;
        get('best').textContent = data.best;
      }
      if (game.state === 'gameover') return update();
    }
    if (moved || (data.theme !== 'pixel' && data.theme !== 'retro')) draw();
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    if (game.state !== 'playing') return;
    cancelAnimationFrame(frame);
    frame = 0;
    game.pause();
    update();
  }
  function run(restart = false) {
    cancelAnimationFrame(frame);
    if (restart || game.state === 'gameover') game.restart();
    else if (game.state === 'paused') game.resume();
    else game.start();
    previousTail = null;
    clock.reset(performance.now());
    showRate(game.growth);
    update();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }
  get('action').onclick = () => game.state === 'playing' ? pause() : run();
  canvas.onclick = () => {
    if (game.state !== 'gameover') get('action').click();
  };
  get('restart').onclick = () => run(true);
  get('exit').onclick = exit;
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) pause(); }, options);
  window.addEventListener('blur', pause, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, options);
  const resize = new ResizeObserver(() => {
    const pixels = Math.round(canvas.clientWidth * devicePixelRatio);
    if (pixels > 0 && pixels !== canvas.width) {
      canvas.width = canvas.height = pixels;
      draw();
    }
  });
  resize.observe(canvas);
  run();
  return {
    get state() { return game.state; },
    get growth() { return game.growth; },
    turn: game.turn,
    pause,
    draw,
    localize,
    destroy() {
      abort.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
      game.pause();
    }
  };
}
