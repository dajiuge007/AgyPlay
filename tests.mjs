import test from 'node:test';
import assert from 'node:assert/strict';
import { snake } from './snake.mjs';
import { selectPages, connect } from './cdp.mjs';
import { mergeSettings } from './runtime.mjs';

test('settings accept only valid game data, best score cannot regress', () => {
  const data = { best: 0, difficulty: 1 };
  mergeSettings(data, { best: 30, difficulty: 2, unrelated: 'ignored' });
  for (const best of [20, 31, 5000, '40', null]) mergeSettings(data, { best, difficulty: -1 });
  assert.deepEqual(data, { best: 30, difficulty: 2 });
});

test('idle, running, paused, game over and restart', () => {
  const game = snake(() => 0);
  game.step();
  assert.equal(game.state, 'idle');
  game.difficulty = 2;
  game.start();
  game.difficulty = 0;
  assert.equal(game.interval, 96);
  game.pause();
  game.difficulty = 0;
  assert.equal(game.interval, 205);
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
