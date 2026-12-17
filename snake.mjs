// Apply queued turns, place fruit and check wall and tail collisions.
import { drawBoard } from './themes.mjs';
import { snakeSpeed } from './speed.mjs';

export function registerSnake(snake, play) {
  return {
    id: 'snake', name: 'snake', description: 'description', levels: true, speed: snakeSpeed,
    icon(canvas, theme) {
      canvas.dataset.theme = theme;
      canvas.style.setProperty('--cell', 'calc(100% / 7) calc(100% / 7)');
      drawBoard(canvas, {
        size: 7, body: [10,9,8,15,22,23,24,25,26,33,40,39,38,37,36], food: 12, heading: 1
      }, theme);
    },
    initialize: (root, data, save, exit, showRate, showOptions) => play(root, snake(), data, save, exit, showRate, showOptions)
  };
}

// The model is independent of Canvas, DOM and CDP. A cell is a row-major index.
export function snake(random = Math.random) {
  const size = 20;
  const directions = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1,
    w: -size, s: size, a: -1, d: 1 };
  let body, food, heading, queue, state = 'idle';
  function placeFood() {
    const occupied = new Set(body);
    let n = Math.floor(random() * (size * size - body.length));
    for (let i = 0; i < size * size; i++) {
      if (!occupied.has(i) && n-- === 0) return i;
    }
    return -1;
  }
  function reset() {
    const center = size * 10 + 9;
    body = [center, center - 1, center - 2, center - 3];
    heading = 1;
    queue = [];
    food = placeFood();
  }
  reset();
  const initialLength = body.length;
  return {
    size,
    get state() { return state; },
    get body() { return body; },
    get food() { return food; },
    get heading() { return heading; },
    get growth() { return body.length - initialLength; },
    get score() { return this.growth * 10; },
    start() { if (state === 'idle') state = 'playing'; },
    pause() { if (state === 'playing') { state = 'paused'; queue = []; } },
    resume() { if (state === 'paused') state = 'playing'; },
    restart() { reset(); state = 'playing'; },
    turn(key) {
      const next = directions[key];
      if (state !== 'playing' || !Number.isInteger(next)) return false;
      if (queue.length < 2 && Math.abs(next) !== Math.abs(queue.at(-1) ?? heading)) queue.push(next);
      return true;
    },
    step() {
      if (state !== 'playing') return;
      heading = queue.shift() ?? heading;
      const head = body[0];
      const next = head + heading;
      const x = head % size;
      const wall = (x === 0 && heading === -1) || (x === size - 1 && heading === 1)
        || next < 0 || next >= size * size;
      const grows = next === food;
      const hit = body.indexOf(next);
      if (wall || (hit >= 0 && (grows || hit !== body.length - 1))) {
        state = 'gameover';
        return;
      }
      if (!grows) body.pop();
      body.unshift(next);
      if (grows) {
        food = placeFood();
        if (food < 0) state = 'gameover';
      }
    }
  };
}
