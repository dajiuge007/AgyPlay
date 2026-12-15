export function play(root, game, data, save, exit) {
  const get = id => root.querySelector('#mg-' + id);
  const canvas = get('board');
  const context = canvas.getContext('2d');
  const levels = [...get('levels').children];
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let frame = 0, last = 0, previousTail, grew = false;
  game.difficulty = data.difficulty;

  function draw(t = 1) {
    const n = game.size;
    const scale = canvas.width / n;
    const ctx = context;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, n, n);
    const point = i => [i % n + .5, Math.floor(i / n) + .5];
    const mix = (a, b) => point(a).map((v, i) => v + (point(b)[i] - v) * t);
    function circle(x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (game.food !== -1) {
      const [x, y] = point(game.food);
      circle(x, y, .67, '#ff816322');
      circle(x, y, .395, '#ff8064');
      circle(x - .12, y - .14, .09, '#ffdec0');
      ctx.fillStyle = '#afe584';
      ctx.beginPath();
      ctx.ellipse(x + .12, y - .4, .16, .075, -.6, 0, Math.PI * 2);
      ctx.fill();
    }
    const cells = game.body;
    const head = mix(cells[1], cells[0]);
    const tail = cells.at(-1);
    const start = previousTail == null || grew ? point(tail) : mix(previousTail, tail);
    const color = ctx.createLinearGradient(...start, ...head);
    color.addColorStop(0, '#3fc89e');
    color.addColorStop(1, '#c6f778');
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = .78;
    ctx.beginPath();
    ctx.moveTo(...start);
    for (let i = cells.length - 1; i > 0; i--) ctx.lineTo(...point(cells[i]));
    ctx.lineTo(...head);
    ctx.stroke();
    ctx.save();
    ctx.translate(...head);
    ctx.rotate(game.heading === 1 ? 0 : game.heading === -1 ? Math.PI : Math.sign(game.heading) * Math.PI / 2);
    ctx.fillStyle = '#cdf883';
    ctx.beginPath();
    ctx.roundRect(-.48, -.46, .96, .92, .34);
    ctx.fill();
    for (const y of [-.21, .21]) circle(.16, y, .092, '#143b31');
    ctx.restore();
  }
  function update() {
    const running = game.state === 'playing';
    const over = game.state === 'gameover';
    const idle = game.state === 'idle';
    get('score').textContent = game.score;
    get('best').textContent = data.best;
    get('action').textContent = running ? '暂停' : over ? '再玩一次' : idle ? '开始游戏' : '继续';
    get('restart').hidden = idle || over;
    get('status').hidden = running;
    get('status').textContent = idle ? '准备开始' : over
      ? (game.food < 0 ? '通关' : '游戏结束') + ' · ' + game.score + ' 分' : '已暂停';
    for (const [index, btn] of levels.entries()) {
      btn.disabled = running;
      btn.setAttribute('aria-pressed', index === game.difficulty);
    }
    draw();
  }
  function tick(now) {
    frame = 0;
    if (game.state !== 'playing') return;
    if (document.hidden || !document.hasFocus() || !root.activeElement) return pause();
    const delta = now - last;
    if (delta >= game.interval) {
      previousTail = game.body.at(-1);
      const score = game.score;
      game.step();
      grew = game.score !== score;
      if (grew) {
        if (game.score > data.best) save({ best: game.score });
        get('score').textContent = game.score;
        get('best').textContent = data.best;
      }
      if (game.state === 'gameover') return update();
      last = now - Math.min(delta - game.interval, 32);
    }
    draw(previousTail == null ? 1 : Math.min(1, (now - last) / game.interval));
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
    last = performance.now();
    update();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }
  get('action').onclick = () => game.state === 'playing' ? pause() : run();
  get('restart').onclick = () => run(true);
  get('exit').onclick = exit;
  for (const [index, btn] of levels.entries()) btn.onclick = () => {
    game.difficulty = index;
    save({ difficulty: game.difficulty });
    update();
  };
  root.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (e.code === 'Space' && e.target === canvas) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) get('action').click();
    } else if (game.turn(e.key.length === 1 ? e.key.toLowerCase() : e.key)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, options);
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
  return () => {
    abort.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    game.pause();
  };
}
