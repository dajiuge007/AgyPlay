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

import { cascade } from './cascade.mjs';

test('blocks: seven bag, boundaries, kicks, rotations, hold gate and drop scoring', () => {
  const game = cascade({}, () => .999);
  game.start();
  const ids = [];
  for (let i=0; i<14; i++) {
    ids.push(game.current.id);
    game.move(' ');
    game.board.fill(0);
  }
  assert.equal(new Set(ids.slice(0,7)).size, 7);
  assert.equal(new Set(ids.slice(7)).size, 7);
  const {id,next} = {id:game.current.id,next:game.next};
  assert.ok(game.move('c'));
  assert.equal(game.held,id);
  assert.equal(game.current.id,next);
  assert.equal(game.move('Shift'),false);
  assert.ok(game.move('ArrowDown'));
  const before=game.current;
  assert.ok(game.move('x'));
  assert.ok(game.move('z'));
  assert.deepEqual(game.current,before);
  while(game.move('ArrowLeft')) {}
  const left = game.current.x;
  assert.ok(game.move('ArrowRight'));
  assert.equal(game.current.x,left+1);
  const points=game.score;
  game.move(' ');
  assert.ok(game.score>points);
  assert.equal(game.board.filter(Boolean).length,4);
  assert.ok(game.move('Shift'));
  assert.equal(game.current.id,id);
  game.pause();
  const paused=game.current;
  game.tick();
  assert.equal(game.move(' '),false);
  assert.deepEqual(game.current,paused);
  game.resume();
  for(let i=0;i<30&&game.state==='playing';i++) game.move(' ');
  assert.equal(game.state,'gameover');
});

test('blocks: one to four rows, combo, speed, cascade and lock collision', () => {
  for(const count of [1,2,3,4]){
    let n=0;
    const game=cascade({difficulty:1},()=>++n===7?0:.999);
    game.start();
    assert.equal(game.current.id,0);
    game.move('x');
    const x=game.cells(0,game.current.turn,game.current.x)[0][0];
    for(let y=20-count;y<20;y++){
      game.board.fill(1,y*10,y*10+10);
      game.board[y*10+x]=0;
    }
    const drop=game.ghost-game.current.y;
    game.move(' ');
    assert.equal(game.lines,count);
    assert.equal(game.combo,1);
    assert.equal(game.score,[0,100,300,500,800][count]+drop*2);
    assert.equal(game.board.filter(Boolean).length,4-count);
    const delay=game.delay;
    for(let i=0;i<3;i++){
      game.board.fill(0);
      game.board.fill(2,160);
      game.move(' ');
    }
    assert.equal(game.combo,4);
    assert.equal(game.level,2);
    assert.ok(game.delay<delay);
    game.move(' ');
    assert.equal(game.combo,0);
  }
  const game=cascade({},()=>0);
  game.start();
  game.board.fill(1,190);
  for(let x=0;x<10;x++)game.board[150+x+(x%2)*10]=1;
  game.move(' ');
  assert.equal(game.depth,2);
  assert.equal(game.lines,2);
  assert.equal(game.board.filter(Boolean).length,4);
});

import { mergeGrid } from './merge.mjs';

test('double up: two initial tiles, four directions, single merge and undo', () => {
  for(const [key,ix] of [['a',[0,1,2,3]],['ArrowRight',[3,2,1,0]],['w',[0,4,8,12]],['ArrowDown',[12,8,4,0]]]){
    const g=mergeGrid({},()=>0);
    g.start();
    assert.equal(g.board.filter(Boolean).length,2);
    g.board.fill(0);
    ix.forEach(i=>g.board[i]=2);
    const before=g.board.slice();
    assert.ok(g.move(key));
    assert.equal(g.board[ix[0]],4);
    assert.equal(g.board[ix[1]],4);
    assert.equal(g.board.filter(Boolean).length,3);
    assert.equal(g.score,8);
    assert.ok(g.undo());
    assert.deepEqual(g.board,before);
    assert.equal(g.score,0);
    assert.equal(g.undo(),false);
  }
});
test('double up: no spawn on invalid moves, victory continuation and dead end', () => {
  const g=mergeGrid({},()=>0);
  g.start();
  g.board.fill(0);g.board[0]=4;
  const before=g.board.slice();
  assert.equal(g.move('a'),false);
  assert.deepEqual(g.board,before);
  g.board[0]=g.board[1]=1024;
  g.move('a');
  assert.ok(g.victory);
  assert.equal(g.state,'paused');
  assert.equal(g.score,2048);
  g.resume();g.move('d');
  assert.equal(g.state,'playing');
  assert.equal(g.victory,false);
  g.board.splice(0,16,4,4,2,4, 4,8,16,8, 2,4,2,4, 4,2,4,2);
  g.move('a');
  assert.equal(g.state,'gameover');
  assert.ok(g.undo());
  assert.equal(g.state,'playing');
  assert.equal(g.score,2048);
});

import { minefield } from './mines.mjs';

test('mines: lazy planting, safe first ring and exact numbers on all boards', () => {
  for(const [difficulty,[width,height,count]] of [[9,9,10],[16,16,40],[30,16,99]].entries()){
    for(const first of [0,width*height-1,Math.floor(height/2)*width+4]){
      const g=minefield({difficulty},()=>.479);
      g.start();
      assert.deepEqual([g.width,g.height,g.count],[width,height,count]);
      assert.ok(g.values.every(n=>n===0));
      assert.ok(g.mark(first));
      assert.equal(g.reveal(first),false);
      assert.ok(g.mark(first));
      assert.ok(g.reveal(first));
      assert.equal(g.values[first],0);
      assert.ok(g.open.size>=4);
      const bombs=[];
      g.values.forEach((v,i)=>{if(v<0)bombs.push(i);});
      assert.equal(bombs.length,count);
      g.values.forEach((v,i)=>{
        if(v<0)return;
        const nearby=bombs.filter(j=>Math.abs(j%width-i%width)<=1&&Math.abs(Math.floor(i/width)-Math.floor(j/width))<=1);
        assert.equal(v,nearby.length);
      });
      for(let i=0;i<g.values.length;i++)if(g.values[i]>=0)g.reveal(i);
      assert.equal(g.state,'gameover');
      assert.equal(g.won,true);
      assert.equal(g.open.size,width*height-count);
    }
  }
});
test('mines: elapsed play time excludes pause, flag prevents reveal, loss stops the clock', () => {
  let now=0;
  const g=minefield({difficulty:1},()=>.431,()=>now);
  g.start();
  now=5000;assert.equal(g.seconds,0);
  g.reveal(8);
  now+=2300;assert.equal(g.seconds,2);
  g.pause();now+=7000;
  assert.equal(g.seconds,2);
  g.resume();now+=800;
  const bomb=g.values.indexOf(-1);
  g.mark(bomb);assert.equal(g.reveal(bomb),false);
  g.mark(bomb);g.reveal(bomb);
  assert.equal(g.hit,bomb);
  assert.equal(g.won,false);
  assert.equal(g.state,'gameover');
  now+=8000;assert.equal(g.seconds,3);
});

import { registry } from './registry.mjs';
import { loadSuite, mergeSuite } from './runtime.mjs';

test('registry: four distinct games have translated cards and serializable initializers', () => {
  const ids=new Set();
  for (const [register,model] of registry) {
    const game=register(model);
    assert.ok(!ids.has(game.id));
    ids.add(game.id);
    for(const lang of ['zh','en']){
      assert.ok(messages[lang][game.name] && messages[lang][game.description]);
      if(game.hint)assert.ok(messages[lang][game.hint]);
    }
    assert.equal(typeof game.icon,'function');
    assert.equal(typeof game.initialize,'function');
  }
  assert.deepEqual([...ids],['snake','cascade','merge','mines']);
  assert.doesNotThrow(()=>new Function(script(loadSuite())));
});

test('suite: old save, simultaneous records, independent preferences, corrupted JSON', () => {
  const old={...defaults,best:120,interval:170,difficulty:'custom',autoSpeed:true,theme:'minimal',language:'en'};
  const data=loadSuite(JSON.stringify(old));
  for(const [id,best,difficulty,theme] of [['merge',2048,2,'classic'],['mines',420,2,'neon'],['cascade',810,0,'pixel']]){
    mergeSuite(data,{id,best,difficulty,theme});
    for(const n of [0,1,3.3,-1,'123456',1e30])mergeSuite(data,{id,best:n,theme:'__proto__',difficulty:10});
    assert.equal(data.games[id].best,best);
    assert.equal(data.games[id].theme,theme);
    assert.equal(data.games[id].difficulty,id==='merge'?undefined:difficulty);
  }
  for(const id of ['toString','__proto__','constructor','invalid'])mergeSuite(data,{id,best:3900});
  const reloaded=loadSuite(JSON.stringify(data));
  assert.deepEqual(reloaded,data);
  const {games,...legacy}=reloaded;
  assert.deepEqual(legacy,old);
  assert.deepEqual(loadSuite('{"broken'),loadSuite());
  assert.deepEqual(loadSuite({games:{merge:{best:-1,theme:123},mines:null}}),loadSuite());
  mergeSuite(reloaded,{id:'snake',best:130});
  assert.equal(reloaded.best,130);
  assert.deepEqual(games,data.games);
});

test('blocks: all seven rotations stay inside walls and avoid occupied cells', () => {
  for(let piece=0;piece<7;piece++){
    let n=0;
    const g=cascade({},()=>++n===7?(piece+.1)/7:.999);
    g.start();
    assert.equal(g.current.id,piece);
    for(let j=0;j<5;j++)g.tick();
    for(const edge of ['ArrowLeft','ArrowRight']){
      while(g.move(edge)) {}
      for(const key of ['x','ArrowUp','z','z']){
        assert.equal(g.move(key),true);
        const p=g.current;
        for(const [x,y] of g.cells(p.id,p.turn,p.x,p.y))assert.ok(x>=0&&x<10&&y>=0&&y<20&&!g.board[y*10+x]);
      }
    }
    const p=g.current;
    g.board.fill(1);
    for(const [x,y] of g.cells(p.id,p.turn,p.x,p.y))g.board[y*10+x]=0;
    assert.equal(g.move('ArrowLeft'),false);
    if(piece!==1)assert.equal(g.move('z'),false);
  }
  assert.deepEqual([0,1,2].map(difficulty=>cascade({difficulty}).delay),[900,700,500]);
});

test('double up: merging two 2s before a 4 cannot merge them twice', () => {
  const g=mergeGrid({},()=>.97);
  g.start();
  g.board.fill(0);
  g.board.splice(0,4,2,2,4,0);
  g.move('a');
  assert.deepEqual(g.board.slice(0,4),[4,4,0,0]);
  assert.equal(g.score,4);
  const before=g.board.slice();
  g.pause();assert.equal(g.move('d'),false);
  assert.deepEqual(g.board,before);
});

test('panel routes only current game keys, protects native fields and releases listener', () => {
  const abort = new AbortController();
  let handler, selected = 0, exits = 0;
  const calls = [];
  const root = {addEventListener(type, fn, {signal}) {
    handler = fn;
    signal.addEventListener('abort', () => {handler = null;});
  }};
  let active;
  const session = id => ({state:'playing', key(k,repeat) {
    calls.push([id,k,repeat]);
    return k !== 'q';
  }});
  shortcuts(root, () => active, {}, () => exits++, abort.signal, {navigate:n => selected+=n});
  function send(key, props = {}) {
    let prevented = false;
    handler?.({key, target:{closest:()=>null}, repeat:false, preventDefault(){prevented=true;}, stopPropagation(){}, ...props});
    return prevented;
  }
  assert.ok(send('ArrowDown'));
  assert.equal(selected,1);
  active=session('cascade');
  assert.ok(send('ArrowLeft',{repeat:true}));
  assert.equal(send('q'),false);
  active=session('merge');
  assert.ok(send('u'));
  assert.equal(send('Enter',{target:{closest:()=>true}}),false);
  assert.equal(send('Enter',{isComposing:true}),false);
  assert.equal(send('u',{ctrlKey:true}),false);
  assert.ok(send('Escape'));
  abort.abort();
  assert.equal(send('Escape'),false);
  assert.equal(exits,1);
  assert.deepEqual(calls,[['cascade','ArrowLeft',true],['cascade','q',false],['merge','u',false]]);
});
