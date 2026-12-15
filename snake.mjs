export function registerSnake(snake, play) {
  return {
    id: 'snake',
    name: 'Snake',
    description: '收集果实，让小蛇长大。小心墙壁和自己的尾巴。',
    icon: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <rect width="54" height="54" fill="#10382f"/>
      <path d="M10 36 Q10 42 18 42 H30 A7 7 0 0 0 30 28 H20 A7 7 0 0 1 20 14 H30" fill="none" stroke="#a5ee82" stroke-width="8" stroke-linecap="round"/>
      <rect x="23" y="8" width="13" height="12" rx="5" fill="#a5ee82"/>
      <circle cx="31" cy="12" r="1.6" fill="#10382f"/>
      <circle cx="44" cy="15" r="4" fill="#ff8663"/>
    </svg>`,
    initialize: (root, data, save, exit) => play(root, snake(), data, save, exit)
  };
}

// The model is independent of Canvas, DOM and CDP. A cell is a row-major index.
export function snake(random = Math.random) {
  const size = 20;
  const speeds = [205, 145, 96];
  const directions = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1,
    w: -size, s: size, a: -1, d: 1 };
  let body, food, heading, queue, state = 'idle', difficulty = 1;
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
  return {
    size,
    get state() { return state; },
    get body() { return body; },
    get food() { return food; },
    get heading() { return heading; },
    get score() { return (body.length - 4) * 10; },
    get interval() { return speeds[difficulty]; },
    get difficulty() { return difficulty; },
    set difficulty(value) {
      if (state !== 'playing' && Number.isInteger(value) && speeds[value]) difficulty = value;
    },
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
