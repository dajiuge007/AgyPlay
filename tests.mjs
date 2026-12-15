import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSnake, snake } from './snake.mjs';
import { selectPages, connect } from './cdp.mjs';
import { defaults, mergeSettings, script } from './runtime.mjs';
import { movementClock, moveInterval, presets } from './speed.mjs';
import { shortcuts } from './shortcuts.mjs';
import { themes, drawBoard } from './themes.mjs';
import { messages, resolveLanguage } from './i18n.mjs';

test('auto follows Antigravity before system preferences and honors manual overrides', () => {
  const doc = { documentElement: { lang: 'en' }, querySelector: () => ({ textContent: 'Settings' }) };
  assert.equal(resolveLanguage('auto', doc, 'zh-CN'), 'en');
  assert.equal(resolveLanguage('zh', doc, 'en'), 'zh');
  doc.documentElement.lang = 'zh-Hans';
  assert.equal(resolveLanguage('auto', doc, 'en-US'), 'zh');
  assert.equal(resolveLanguage('en', doc, 'zh-CN'), 'en');
  doc.documentElement.lang = 'en';
  doc.querySelector = () => ({ textContent: '设置' });
  assert.equal(resolveLanguage('auto', doc, 'en-US'), 'zh');
  doc.documentElement.lang = '';
  doc.querySelector = () => null;
  assert.equal(resolveLanguage('auto', doc, 'zh-CN'), 'zh');
  assert.equal(resolveLanguage('auto', doc, 'fr'), 'en');
});

test('both languages cover the same UI, games, themes and difficulty presets', () => {
  assert.deepEqual(Object.keys(messages.zh).sort(), Object.keys(messages.en).sort());
  const game = registerSnake(snake, null);
  for (const lang of ['en', 'zh']) {
    const t = messages[lang];
    assert.ok(t.board.startsWith(t[game.id]));
    assert.equal(t.levels.length, presets.length);
    for (const label of [...Object.values(t).flat(), ...Object.values(themes).map(theme => theme[lang])]) {
      assert.ok(label.trim());
      if (lang === 'en') assert.doesNotMatch(label, /[\u4e00-\u9fff]/);
    }
  }
});

test('language choices persist independently of scores, speed and theme', () => {
  const saved = { best: 120, difficulty: 'custom', interval: 170, theme: 'neon' };
  const settings = mergeSettings({ ...defaults }, saved);
  assert.equal(settings.language, 'auto');
  for (const language of ['en', 'zh', 'auto']) {
    mergeSettings(settings, { language });
    mergeSettings(settings, { language: 'invalid' });
    const loaded = mergeSettings({ ...defaults }, JSON.parse(JSON.stringify(settings)));
    assert.deepEqual(loaded, { ...defaults, ...saved, language });
  }
});

test('settings accept only valid game data, best score cannot regress', () => {
  const data = { ...defaults };
  mergeSettings(data, { best: 30, difficulty: 2, unrelated: 'ignored' });
  for (const best of [20, 31, 5000, '40', null]) mergeSettings(data, { best, difficulty: -1 });
  assert.deepEqual(data, { ...defaults, best: 30, difficulty: 2, interval: 160 });
});

test('old score files, presets, custom values and settings round trip', () => {
  assert.deepEqual(defaults, { best: 0, difficulty: 1, interval: 200, theme: 'pixel', language: 'auto', autoSpeed: false });
  const data = mergeSettings({ ...defaults }, { best: 80, difficulty: 1 });
  assert.deepEqual(data, { ...defaults, best: 80 });
  for (const theme of Object.keys(themes)) {
    for (let interval = 80; interval <= 300; interval += 10) {
      mergeSettings(data, { difficulty: 'custom', interval, theme });
      assert.deepEqual(mergeSettings({ ...defaults }, JSON.parse(JSON.stringify(data))),
        { ...defaults, best: 80, difficulty: 'custom', interval, theme });
    }
  }
  for (const interval of [79, 85, 310, '200', null]) {
    mergeSettings(data, { theme: '__proto__', interval, difficulty: 'custom' });
    assert.equal(data.interval, 300);
    assert.equal(data.theme, 'minimal');
  }
  for (const [difficulty, interval] of [240, 200, 160].entries()) {
    mergeSettings(data, { difficulty, interval: 90 });
    assert.equal(data.interval, interval);
    assert.equal(data.difficulty, difficulty);
  }
  assert.doesNotThrow(() => new Function(script(data)));
});

test('dynamic speed is opt-in and persists only the switch and base speed', () => {
  const saved = { best: 120, difficulty: 'custom', interval: 170, theme: 'neon', language: 'en' };
  const data = mergeSettings({ ...defaults }, saved);
  assert.equal(moveInterval(data, 30), 170);
  for (const autoSpeed of ['true', 1, null]) mergeSettings(data, { autoSpeed });
  assert.equal(data.autoSpeed, false);
  mergeSettings(data, { autoSpeed: true });
  assert.equal(moveInterval(data, 10), 140);
  const reloaded = mergeSettings({ ...defaults }, JSON.parse(JSON.stringify(data)));
  assert.deepEqual(reloaded, { ...saved, autoSpeed: true });
  for (const interval of [...presets, 80, 90, 300]) {
    for (let growth = 0; growth <= 396; growth++) {
      assert.equal(moveInterval({ interval, autoSpeed: true }, growth), Math.max(80, interval - growth * 3));
      assert.equal(moveInterval({ interval, autoSpeed: false }, growth), interval);
    }
  }
});

test('growth speeds up the next step and restarting restores the base interval', () => {
  const game = snake(() => 206 / 396);
  const data = { ...defaults, autoSpeed: true };
  const clock = movementClock();
  const advance = now => clock.advance(now, moveInterval(data, game.growth));
  game.start();
  clock.reset(0);
  assert.equal(advance(200), true);
  game.step();
  assert.equal(game.growth, 1);
  assert.equal(game.score, 10);
  assert.equal(advance(396), false);
  assert.equal(advance(397), true);
  game.pause();
  assert.equal(moveInterval(data, game.growth), 197);
  mergeSettings(data, { difficulty: 2 });
  assert.equal(moveInterval(data, game.growth), 157);
  mergeSettings(data, { autoSpeed: false });
  assert.equal(moveInterval(data, game.growth), 160);
  mergeSettings(data, { autoSpeed: true });
  game.restart();
  assert.equal(moveInterval(data, game.growth), 160);
  assert.equal(game.score, 0);
});

test('clock preserves cell progress during speed changes and discards stalls', () => {
  const clock = movementClock();
  clock.reset(0);
  assert.equal(clock.advance(150, 300), false);
  assert.equal(clock.progress, .5);
  assert.equal(clock.advance(150, 80), false);
  assert.equal(clock.advance(189, 80), false);
  assert.equal(clock.advance(190, 80), true);
  assert.equal(clock.advance(190, 80), false);
  assert.equal(clock.advance(269, 80), false);
  assert.equal(clock.advance(5000, 80), true);
  assert.equal(clock.advance(5001, 80), false);
  for (const ms of [...presets, 80, 300]) {
    clock.reset(0);
    let moves = 0;
    for (let t = 10; t <= 24000; t += 10) moves += Number(clock.advance(t, ms));
    assert.equal(moves, Math.floor(24000 / ms));
  }
});

test('switching renderers never changes the snake, queued turn, food or score', () => {
  const game = snake(() => 206 / 396);
  game.start();
  game.step();
  game.turn('ArrowUp');
  const before = JSON.stringify(game);
  const context = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  const canvas = { getContext: () => context, width: 337, height: 337 };
  for (const theme of Object.keys(themes)) {
    drawBoard(canvas, game, theme, .7, 206, true);
    assert.equal(JSON.stringify(game), before);
  }
  game.step();
  assert.equal(game.body[0], 190);
  assert.equal(game.score, 10);
});

test('panel keys respect state, repeat, editing targets and removal', () => {
  const abort = new AbortController();
  let handler, clicks = 0, closed = 0;
  const root = { addEventListener(name, fn, { signal }) {
    assert.equal(name, 'keydown');
    handler = fn;
    signal.addEventListener('abort', () => { handler = null; });
  }};
  let game;
  shortcuts(root, () => game, { click: () => clicks++ }, () => closed++, abort.signal);
  function key(key, options = {}) {
    let prevented = false;
    handler?.({ key, target: { closest: () => null }, preventDefault() { prevented = true; },
      stopPropagation() {}, ...options });
    return prevented;
  }
  key('Enter'); key(' '); key(' ', { repeat: true });
  assert.equal(clicks, 2);
  game = snake(() => 0);
  game.start();
  key('Enter'); key('w', { repeat: true }); key('a'); game.step();
  assert.equal(game.body[0], 210);
  key(' '); game.pause();
  key('ArrowDown'); key('Enter'); key(' '); game.resume(); game.step();
  assert.equal(game.body[0], 211);
  assert.equal(clicks, 4);
  for (let i = 0; i < 9; i++) game.step();
  assert.equal(game.state, 'gameover');
  key(' '); assert.equal(clicks, 4);
  key('Enter'); assert.equal(clicks, 5);
  for (const k of ['Enter', ' ']) {
    assert.equal(key(k, { target: { closest: () => true } }), false);
    assert.equal(key(k, { target: { isContentEditable: true } }), false);
    assert.equal(key(k, { isComposing: true }), false);
  }
  key('Escape'); abort.abort(); key('Escape');
  assert.equal(closed, 1);
});

test('idle, running, paused, game over and restart', () => {
  const game = snake(() => 0);
  game.step();
  assert.equal(game.state, 'idle');
  game.start();
  game.pause();
  game.step();
  assert.equal(game.body[0], 209);
  game.resume();
  for (let i = 0; i < 10; i++) game.step();
  assert.equal(game.body[0], 219);
  game.step();
  assert.equal(game.state, 'gameover');
  game.resume();
  assert.equal(game.state, 'gameover');
  game.restart();
  assert.equal(game.body[0], 209);
  assert.equal(game.state, 'playing');
});

test('food, queued turns, reversal prevention and collision', () => {
  const game = snake(() => 206 / 396);
  assert.equal(game.food, 210);
  game.start();
  game.turn('a');
  game.step();
  assert.equal(game.score, 10);
  assert.equal(game.body.length, 5);
  assert.ok(!game.body.includes(game.food));
  game.turn('ArrowUp');
  game.turn('a');
  game.step();
  assert.equal(game.body[0], 190);
  game.step();
  game.turn('s');
  game.step();
  assert.equal(game.state, 'gameover');
  game.restart();
  assert.equal(game.score, 0);
});

test('tail cell can be entered if vacated this tick', () => {
  const game = snake(() => 0);
  game.start();
  for (const key of ['w','ArrowLeft','ArrowDown']) {
    assert.ok(game.turn(key));
    game.step();
  }
  assert.equal(game.state, 'playing');
  assert.equal(game.body[0], 208);
  assert.equal(new Set(game.body).size, 4);
});

test('only local Antigravity main windows on the verified debugger qualify', async () => {
  const id = 'A'.repeat(32);
  const page = { id, title: 'Antigravity', type: 'page', url: 'http://127.0.0.1:4321/',
    webSocketDebuggerUrl: 'ws://127.0.0.1:1234/devtools/page/' + id };
  assert.equal(selectPages([page], 1234).length, 1);
  for (const change of [{ type:'iframe' }, { title:'Other' }, { url:'http://localhost.example.com:4321/' },
    { url:'http://127.0.0.1:4321/login' }, { webSocketDebuggerUrl:'ws://127.0.0.1:4322/devtools/page/' + id },
    { webSocketDebuggerUrl:'ws://example.com/devtools/page/' + id }]) {
    assert.deepEqual(selectPages([{...page, ...change}], 1234), []);
  }
  await assert.rejects(connect({ endpoint:'ws://example.com/', origin:'http://127.0.0.1:4321' }));
});
