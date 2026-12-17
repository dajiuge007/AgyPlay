// Exercise game switching in an isolated panel with in-memory saves.
// Opt-in smoke test. No Runtime binding, host keyboard events or installed save writes.
import assert from 'node:assert/strict';
import { connect, discover } from './cdp.mjs';
import { loadSuite, mergeSuite, script } from './runtime.mjs';
import { registerCascade } from './cascade.mjs';
import { dropSpeed } from './speed.mjs';

async function isolated(manage, games, data, save) {
  const host = document.createElement('ptmod-mini-panel');
  const root = host.attachShadow({ mode:'open' });
  host.lang = 'zh';
  host.inert = true;
  host.style.cssText = 'position:fixed;left:-2000px;top:0;visibility:hidden;--mg-space:840px;width:var(--mg-wide,370px);box-sizing:border-box;border:1px solid';
  document.body.append(host);
  const get = id => root.querySelector('#mg-'+id);
  const cards = () => [...get('lobby').children];
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const key = (key, repeat=false) => get('board').dispatchEvent(new KeyboardEvent('keydown',
    {key, repeat, bubbles:true, cancelable:true}));
  function pointer(type,button,x,y) {
    const canvas = get('board'), rect = canvas.getBoundingClientRect();
    canvas.setPointerCapture = () => {};
    canvas.dispatchEvent(new PointerEvent(type,{isPrimary:true,pointerId:1,button,
      clientX:rect.left+x,clientY:rect.top+y,bubbles:true}));
  }
  function fire(ms) {
    const [id,task] = [...timers].find(([,t])=>t.ms===ms);
    timers.delete(id);
    task.fn();
  }
  let view, rounds=0, closed=0;
  async function taskChecks(index, lang) {
    // Keep simulated composer events inside this test's shadow root.
    const thread = document.createElement('div');
    thread.dataset.testid = 'conversation-view';
    thread.dataset.cascadeId = 'demo';
    thread.innerHTML = '<div data-turn-content="latest"><div data-testid="agent-response"></div>' +
      '<fieldset><div data-testid="cascade-system-message-toolbar"></div></fieldset></div>' +
      '<div><button data-testid="voice-start-button"></button></div>';
    root.append(thread);
    const anchor = thread.lastElementChild, control = anchor.firstElementChild;
    const toolbar = thread.querySelector('fieldset');
    const notice = get('task-notice'), toggle = get('task-pause');
    const score = get('score').textContent;
    function run() {
      toolbar.disabled = true;
      control.dataset.testid = 'input-cancel-button';
    }
    function done() {
      toolbar.disabled = false;
      control.dataset.testid = 'voice-start-button';
    }
    if (index === 0) run();
    const unwatch = watchTask(anchor, view.taskFinished);
    try {
      check(toggle.checked && notice.hidden, 'completion setting defaults on');
      if (index !== 0) {
        done();
        await Promise.resolve();
        check(view.state==='playing', 'idle on open');
        run();
      }
      await Promise.resolve();
      control.dataset.testid = 'send-button';
      await Promise.resolve();
      check(view.state==='playing', 'disabled response toolbar');
      done();
      await Promise.resolve();
      check(view.state==='paused' && !notice.hidden && !frames.size && !timers.size, 'AI pause');
      check(notice.textContent === (lang==='zh'?'AI 任务已完成':'AI task complete'), 'AI notice');
      check(get('score').textContent===score && get('settings').hidden, 'pause preserves score');
      key(' ');
      done();
      await Promise.resolve();
      check(view.state==='playing' && notice.hidden, 'resume without duplicate pause');
      run();
      await Promise.resolve();
      control.click();
      done();
      await Promise.resolve();
      check(view.state==='playing', 'manual cancel');
      key(' ');
      run();
      await Promise.resolve();
      done();
      await Promise.resolve();
      check(view.state==='paused' && notice.hidden, 'manual pause stays unchanged');
      get('toggle').click();
      toggle.click();
      check(!data.taskPause && !toggle.checked, 'disable completion pause');
      get('action').click();
      run();
      await Promise.resolve();
      done();
      await Promise.resolve();
      check(view.state==='playing' && notice.hidden, 'disabled completion pause');
      key(' ');
      get('toggle').click();
      toggle.click();
      get('action').click();
      run();
      await Promise.resolve();
      thread.dataset.cascadeId = 'other';
      done();
      await Promise.resolve();
      check(view.state==='playing' && notice.hidden, 'different conversation');
      thread.dataset.cascadeId = 'demo';
      run();
      await Promise.resolve();
      unwatch();
      done();
      await Promise.resolve();
      check(view.state==='playing', 'detached task observer');
    } finally {
      unwatch();
      thread.remove();
    }
  }
  const blocks=games.find(g=>g.id==='cascade');
  let cues=0,contexts=0;
  window.AudioContext=class {
    constructor(){this.state='running';contexts++;}
    async close(){this.state='closed';contexts--;}
  };
  blocks.playClear=()=>{cues++;};
  const paint=blocks.paint;
  let boardGame,progress;
  blocks.paint=(canvas,game,theme,lang,p)=>{
    boardGame=game;
    progress=p;
    paint(canvas,game,theme,lang,p);
  };
  try {
    view = manage(root,()=>closed++,games,data,save,language=>{
      host.lang=language;
      save({language});
      view.localize();
    });
    for (let cycle=0;cycle<20;cycle++) {
      const lang=cycle%2?'en':'zh';
      get('language').value=lang;
      get('language').dispatchEvent(new Event('change'));
      host.style.setProperty('--foreground', cycle%4<2?'#151821':'#fff');
      host.style.setProperty('--card', cycle%4<2?'#fff':'#131317');
      for (const [index,game] of games.entries()) {
        clock=0;
        const card=cards()[index];
        check(card.scrollWidth<=card.clientWidth && card.querySelector('b').textContent,'card');
        if (index === 1 && cycle%2) {
          key('ArrowDown');
          check(view.selected === game, 'keyboard selection');
          get('toggle').click();
          const speed=get('speed');
          check(!speed.parentElement.hidden && speed.max==='1100' && speed.step==='10','fall range');
          check(get('themes').querySelector('canvas').classList.contains('square'),'block theme preview');
          for(const value of [0,1100]){
            speed.value=value;
            speed.dispatchEvent(new Event('input'));
            check(data.games.cascade.interval===1200-value && data.games.cascade.difficulty==='custom','fall slider');
            check(speed.style.getPropertyValue('--fill')===(value?'100%':'0%'),'fall fill direction');
          }
          for(const index of [0,2,1]){
            get('levels').children[index].click();
            check(get('rate').textContent.startsWith([900,700,500][index]+' ms/row'),'preset rate');
          }
          key('Enter');
        } else card.click();
        check(view.state==='playing' && observers===1 && view.selected===game,'start '+game.id);
        if (cycle < 2) await taskChecks(index,lang);
        key('p');
        check(view.state==='playing','old pause shortcut inactive');
        if(index)check(get('pause').title.includes(lang==='zh'?'空格':'Space'),'pause tooltip');
        check(get('sound').parentElement.hidden===(game.id!=='cascade'),'sound switch scope');
        check(get('speed').parentElement.hidden===(index>1) && get('auto').parentElement.hidden===(index>1),'speed scope');
        if(index===0)check(get('speed').max==='220' && data.interval===200 && data.autoSpeed,'independent snake speed');
        const speaker=get('sound-badge');
        check(speaker.hidden===!(game.id==='cascade' && cycle%2),'speaker visibility at start');
        check(speaker.parentElement===get('score').parentElement && speaker.querySelector('svg'),'speaker next to score');
        check(speaker.title===(lang==='zh'?'消行音效已开启':'Line clear sound is on') &&
          speaker.getAttribute('aria-label')===speaker.title,'speaker tooltip');
        check(contexts===(game.id==='cascade'?cycle%2:0),'audio only when enabled');
        if (game.id==='snake') {
          const [id,fn]=frames.entries().next().value;
          frames.delete(id);
          fn(200);
          check(get('score').textContent==='10','snake score');
          key('w');
        } else if (game.id==='cascade') {
          fire(700);
          key('x');key('z');key('Shift');key('ArrowLeft',true);key('Enter');
          const score=get('score').textContent;
          key('Enter',true);
          check(+score>0 && get('score').textContent===score,'hard drop');
          check(!frames.size && cues===Math.floor(cycle/2),'no clear, no animation or sound');
          // Complete the bottom row with the next piece, by gravity or a drop.
          const g=boardGame;
          g.board.fill(0);
          const landing=g.cells(g.current.id,g.current.turn,g.current.x,g.ghost);
          g.board.fill(2,190);
          for(const [x,y] of landing)g.board[y*10+x]=0;
          reduced=cycle%4===3;
          if(cycle%3){
            const ticks=g.ghost-g.current.y+1;
            for(let i=0;i<ticks;i++)cycle%3===1?fire(700):key('ArrowDown',true);
          }else key('Enter');
          check(g.lines===1 && timers.size===1,'line clear and gravity');
          const clearedScore=g.score;
          if(reduced)check(!frames.size && progress===1,'reduced motion');
          else {
            check(frames.size===1 && progress===0,'clear starts');
            for(const ms of [90,210,300]){
              const [id,fn]=frames.entries().next().value;
              frames.delete(id);
              fn(ms);
              if(cycle%4===1)break; // Pause mid-animation below.
              if(cycle%4===2){key('ArrowLeft');break;}
            }
            if(cycle%4!==1)check(!frames.size && progress===1,'clear ends or yields to input');
          }
          check(g.score===clearedScore && g.lines===1,'clear animation does not score twice');
          check(cues===Math.floor((cycle+1)/2),'one cue per enabled clear');
          reduced=false;
        } else if (game.id==='merge') {
          pointer('pointerdown',0,300,120);
          pointer('pointerup',0,20,120);
          check(!get('undo').disabled,'swipe');
          key('u');
          check(get('undo').disabled && get('score').textContent==='0','undo');
        } else if (game.id==='mines') {
          check(!timers.size,'timer before reveal');
          pointer('pointerdown',0,15,15); fire(450); pointer('pointerup',0,15,15);
          check(get('details').textContent.includes('9 '),'long press');
          pointer('pointerdown',2,15,15);
          pointer('pointerdown',0,15,15);pointer('pointerup',0,15,15);
          check(+get('score').textContent>0,'reveal');
          if(view.state==='playing')fire(1000);
        }
        if(game.id==='cascade')clock+=350;
        if(view.state==='playing'){
          const before=get('score').textContent;
          key(' ');
          key(' ',true);
          check(view.state==='paused' && get('score').textContent===before,'space pauses once without moving');
          if(game.id==='cascade'){
            key('Enter');
            check(view.state==='paused' && get('score').textContent===before,'no hard drop when paused');
          }
        }
        check(view.state!=='playing' && !frames.size && !timers.size,'pause');
        if(game.id==='cascade')check(progress===1,'pause settles cleared rows');
        const score=get('score').textContent;
        get('toggle').click();
        if(game.id==='cascade'){
          const speed=get('speed');
          check(get('auto').checked && !get('auto-badge').hidden,'dynamic default');
          get('auto').click();
          speed.value=750;
          speed.dispatchEvent(new Event('input'));
          check(get('auto-badge').hidden && boardGame.delay===450 && get('rate').textContent.startsWith('450 ms/'),'fixed custom speed');
          check(get('mode').textContent.includes(lang==='zh'?'自定义':'Custom'),'custom speed label');
          check(!timers.size && !frames.size && get('score').textContent===score,'speed edits remain paused');
          check(!contexts && get('sound').checked===!!(cycle%2),'pause releases audio and retains preference');
          get('sound').click();
          check(data.games.cascade.clearSound===!(cycle%2),'sound setting');
          check(speaker.hidden===!!(cycle%2),'speaker updates immediately');
        }
        const options=get('themes').children;
        check(options.length===5 && [...options].every(b=>b.scrollWidth<=b.clientWidth),'theme options');
        const theme=options[cycle%options.length];
        theme.click();
        check(get('board').dataset.theme===theme.value && get('score').textContent===score,'style');
        check(host.scrollWidth<=host.clientWidth && get('action').offsetWidth>0,'layout');
        if (view.state==='paused') {
          key(' ');
          key(' ',true);
          check(view.state==='playing' && get('score').textContent===score,'space resumes once');
          if(game.id==='cascade'){
            const y=boardGame.current.y;
            fire(225);
            check(boardGame.current.y===y+1 && timers.size===1,'half step at new fall speed');
          }
          if(game.id==='cascade')check(contexts===1-cycle%2 && cues===Math.floor((cycle+1)/2),'resume without replay');
          key(' ');
          get('restart').click();
          if(game.id==='cascade'){
            check(boardGame.delay===450 && !data.games.cascade.autoSpeed && timers.size===1,'custom restart');
            fire(450);
            key(' ');
            get('toggle').click();
            get('auto').click();
            get('levels').children[1].click();
            check(boardGame.delay===700 && !get('auto-badge').hidden,'restore fall preset');
            if(cycle===1){
              key(' ');
              for(let i=0;i<10;i++){
                boardGame.board.fill(0);
                boardGame.board.fill(2,190);
                key('Enter');
              }
              key(' ');
              get('toggle').click();
              check(boardGame.level===2 && get('rate').textContent.startsWith('637 ms/row') &&
                get('base').textContent.includes('700 ms/row'),'dynamic rate and base');
              get('auto').click();
              check(boardGame.level===2 && get('rate').textContent.startsWith('700 ms/row'),'disable at level two');
              get('auto').click();
            }
          }
          if(game.id==='cascade')check(speaker.hidden===!!(cycle%2),'speaker after restart');
        } else key('Enter');
        if (game.id==='mines')pointer('pointerdown',0,25,25);
        if (cycle%2)key('Escape');else get('home').click();
        check(view.state==='idle' && cards().length===4 && !closed,'lobby');
        check(!frames.size && !timers.size && !contexts && live===1 && observers===0,'release '+game.id);
        rounds++;
      }
    }
    key('Escape');
    check(closed===1,'close');
    view.destroy();
    view=null;
    return {rounds,peakFrames,peakTimers,live,observers,saves,data};
  } catch(e) {
    return {error:e.message,where:e.stack.slice(0,400)};
  } finally {
    view?.destroy();
    host.remove();
  }
}

const pages = await discover();
assert.ok(pages.length,'Open Antigravity Desktop with its local CDP launcher first.');
const client = await connect(pages[0]);
const initial={best:120,autoSpeed:true,language:'zh'};
try {
  // Deterministic food and virtual clock for the offscreen, deliberately unfocused test canvas.
  const code=script(initial,isolated)
    .replaceAll('random = Math.random','random = () => 206 / 396')
    .replaceAll('document.hidden || !document.hasFocus() || !root.activeElement','false');
  const result=await client.evaluate(`(()=>{
    let clock=0;
    const saves=[],frames=new Map(),timers=new Map(),performance={now:()=>clock};
    let reduced=false;
    const matchMedia=query=>({matches:reduced && query.includes('prefers-reduced-motion')});
    const window=new EventTarget();
    window.__ptmodMiniSave=raw=>saves.push(JSON.parse(raw));
    let live=0,observers=0,peakFrames=0,peakTimers=0,next=0;
    class AbortController extends globalThis.AbortController {
      constructor(){super();live++}
      abort(){if(!this.signal.aborted)live--;super.abort()}
    }
    class ResizeObserver extends globalThis.ResizeObserver {
      constructor(cb){super(cb);observers++}
      disconnect(){observers--;super.disconnect()}
    }
    function requestAnimationFrame(fn){frames.set(++next,fn);peakFrames=Math.max(peakFrames,frames.size);return next}
    function cancelAnimationFrame(id){frames.delete(id)}
    function setTimeout(fn,ms){timers.set(++next,{fn,ms});peakTimers=Math.max(peakTimers,timers.size);return next}
    function clearTimeout(id){timers.delete(id)}
    return ${code}
  })()`);
  assert.ok(result?.rounds,result?.where || 'No eligible panel');
  const restored=loadSuite(initial);
  for(const patch of result.saves)mergeSuite(restored,patch);
  assert.deepEqual(loadSuite(JSON.stringify(restored)),result.data);
  const {saves,data,...summary}=result;
  assert.deepEqual(summary,{rounds:80,peakFrames:1,peakTimers:1,live:0,observers:0});
  console.log(summary,'Settings replay passed.');
  // Render to memory only. No output device, host volume or user settings are touched.
  const tones=await client.evaluate(`(async()=>{
    const dropSpeed=${JSON.stringify(dropSpeed)};
    const game=(${registerCascade})();
    const results=[];
    for(let rows=1;rows<=4;rows++){
      const audio=new OfflineAudioContext(1,14400,48000);
      game.playClear(audio,rows);
      const samples=(await audio.startRendering()).getChannelData(0);
      let peak=0,crossings=0;
      for(let i=0;i<samples.length;i++){
        peak=Math.max(peak,Math.abs(samples[i]));
        if(i>=3840 && i<8640 && samples[i-1]<0 && samples[i]>=0)crossings++;
      }
      results.push({peak,crossings,silentTail:samples.slice(12000).every(v=>v===0)});
    }
    return results;
  })()`);
  assert.equal(tones.length,4);
  tones.forEach(({peak,crossings,silentTail},i)=>{
    assert.ok(peak>.01 && peak<.1 && silentTail);
    assert.ok(Math.abs(crossings-[78,88,105,132][i])<=1);
  });
  console.log('Four line-clear cues rendered offline.',tones);
} finally {client.close();}
