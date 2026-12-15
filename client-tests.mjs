// Opt-in smoke test. No Runtime binding, host keyboard events or installed save writes.
import assert from 'node:assert/strict';
import { connect, discover } from './cdp.mjs';
import { loadSuite, mergeSuite, script } from './runtime.mjs';

function isolated(manage, games, data, save) {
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
        const card=cards()[index];
        check(card.scrollWidth<=card.clientWidth && card.querySelector('b').textContent,'card');
        if (index === 1 && cycle%2) {
          key('ArrowDown');
          check(view.selected === game, 'keyboard selection');
          key('Enter');
        } else card.click();
        check(view.state==='playing' && observers===1 && view.selected===game,'start '+game.id);
        if (game.id==='snake') {
          const [id,fn]=frames.entries().next().value;
          frames.delete(id);
          fn(200);
          check(get('score').textContent==='10','snake score');
          key('w');
        } else if (game.id==='cascade') {
          fire(700);
          key('x');key('z');key('Shift');key('ArrowLeft',true);key(' ');
          const score=get('score').textContent;
          key(' ',true);
          check(+score>0 && get('score').textContent===score,'hard drop');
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
        if(view.state==='playing')key(index?'p':' ');
        check(view.state!=='playing' && !frames.size && !timers.size,'pause');
        const score=get('score').textContent;
        get('toggle').click();
        const theme=get('themes').children[cycle%4];
        theme.click();
        check(get('board').dataset.theme===theme.value && get('score').textContent===score,'style');
        check(host.scrollWidth<=host.clientWidth && get('action').offsetWidth>0,'layout');
        if (view.state==='paused') {
          get('action').click();
          key(index?'p':' ');
          get('restart').click();
        } else key('Enter');
        if (game.id==='mines')pointer('pointerdown',0,25,25);
        if (cycle%2)key('Escape');else get('home').click();
        check(view.state==='idle' && cards().length===4 && !closed,'lobby');
        check(!frames.size && !timers.size && live===1 && observers===0,'release '+game.id);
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
    const saves=[],frames=new Map(),timers=new Map(),performance={now:()=>0};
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
} finally {client.close();}
