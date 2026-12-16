// Protect the first reveal, track flags and count active play time.
import { surface } from './art.mjs';

export function minefield(data = {}, random = Math.random, now = () => performance.now()) {
  const difficulty = data.difficulty ?? 0;
  const [width,height,count] = [[9,9,10],[16,16,40],[30,16,99]][difficulty];
  const size = width*height;
  const values = new Int8Array(size);
  const open = new Set(), flags = new Set();
  let state='idle', planted=false, won=false, hit=-1, elapsed=0, since=0;
  function nearby(i) {
    const result=[], x=i%width,y=Math.floor(i/width);
    for(let row=Math.max(0,y-1);row<=Math.min(height-1,y+1);row++){
      for(let col=Math.max(0,x-1);col<=Math.min(width-1,x+1);col++){
        const n=row*width+col;
        if(n!==i)result.push(n);
      }
    }
    return result;
  }
  function plant(first) {
    const safe=new Set([first,...nearby(first)]);
    const available=Array.from({length:size},(_,i)=>i).filter(i=>!safe.has(i));
    for(let i=0;i<count;i++){
      const index=i+Math.floor(random()*(available.length-i));
      [available[i],available[index]]=[available[index],available[i]];
      values[available[i]]=-1;
    }
    for(let i=0;i<size;i++)if(values[i]!==-1){
      values[i]=nearby(i).filter(n=>values[n]===-1).length;
    }
    planted=true;
    since=now();
  }
  function freeze(next) {
    if(planted)elapsed+=Math.max(0,now()-since);
    state=next;
  }
  return {
    width,height,count,open,flags,values,difficulty,
    get hit(){return hit;}, get won(){return won;}, get state(){return state;},
    get seconds(){return Math.floor((elapsed+(planted&&state==='playing'?now()-since:0))/1000);},
    get delay(){return planted?1000:0;},
    get score(){return open.size*10+(won?Math.max(0,count*20-this.seconds):0);},
    start(){if(state==='idle')state='playing';},
    pause(){if(state==='playing')freeze('paused');},
    resume(){if(state==='paused'){state='playing';since=now();}},
    details(lang){
      const time=Math.floor(this.seconds/60)+':'+String(this.seconds%60).padStart(2,'0');
      const pending=data.difficulty!==undefined && data.difficulty!==difficulty;
      return (lang==='zh'?'剩余 ':'Mines ')+(won?0:count-flags.size)+'   ·   '+time+
        (pending?(lang==='zh'?' · 新难度下局生效':' · New level next round'):'');
    },
    mark(i){
      if(state!=='playing'||!Number.isInteger(i)||i<0||i>=size||open.has(i))return false;
      if(!flags.delete(i)){
        if(flags.size===count)return false;
        flags.add(i);
      }
      return true;
    },
    reveal(i){
      if(state!=='playing'||!Number.isInteger(i)||i<0||i>=size||open.has(i)||flags.has(i))return false;
      if(!planted)plant(i);
      if(values[i]===-1){hit=i;freeze('gameover');return true;}
      const queue=[i];
      while(queue.length){
        const n=queue.pop();
        if(open.has(n)||flags.has(n))continue;
        open.add(n);
        if(!values[n])queue.push(...nearby(n));
      }
      if(open.size===size-count){won=true;freeze('gameover');}
      return true;
    }
  };
}

export function registerMines(model, play, arcade) {
  return {
    id:'mines',name:'mines',description:'minesDesc',hint:'minesHint',
    defaults:{difficulty:0},levels:true,keys:[],
    wide:g=>g.width===30,
    size:g=>[g.width,g.height],
    icon(canvas,theme){
      canvas.dataset.theme=theme;
      const a=surface(canvas,theme,100,100);
      for(let i=0;i<9;i++)a.box(5+i%3*31,5+Math.floor(i/3)*31,28,28,a.well);
      a.text('1',18,19,23,a.ink);
      a.text('2',81,80,23,a.ink);
      a.box(41,28,5,44,a.ink);
      a.box(31,70,27,5,a.ink);
      a.ctx.fillStyle=a.colors[3];
      a.ctx.beginPath();a.ctx.moveTo(45,26);a.ctx.lineTo(77,39);a.ctx.lineTo(45,53);a.ctx.fill();
    },
    paint(canvas,g,theme){
      const a=surface(canvas,theme,g.width*32,g.height*32),ctx=a.ctx;
      const nums=a.light?['#155594','#216443','#a33724','#584090','#8a4812','#185960','#222','#555']:a.colors;
      for(let i=0;i<g.values.length;i++){
        const x=(i%g.width)*32,y=Math.floor(i/g.width)*32,flag=g.flags.has(i);
        const mine=g.values[i]===-1&&g.state==='gameover',exposed=g.open.has(i);
        if(exposed){
          a.box(x+1,y+1,30,30,a.bg);
          if(g.values[i])a.text(g.values[i],x+16,y+16,22,nums[g.values[i]-1]||a.ink);
          continue;
        }
        a.box(x+1,y+1,30,30,g.hit===i?(a.retro?a.ink:'#f66661'):a.well,true);
        if(flag||g.won&&mine){
          a.box(x+11,y+6,2.8,19,a.ink);
          a.box(x+7,y+24,12,2.5,a.ink);
          ctx.fillStyle=a.light?'#b33c25':a.colors[3];
          ctx.beginPath();ctx.moveTo(x+13,y+5);ctx.lineTo(x+26,y+11);ctx.lineTo(x+13,y+17);ctx.fill();
          if(g.state==='gameover'&&!mine)a.text('×',x+16,y+16,26,a.ink);
        }else if(mine){
          const c=g.hit===i?a.onTile:a.ink;
          a.box(x+15,y+5,2,22,c);a.box(x+5,y+15,22,2,c);
          ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+16,y+16,7,0,2*Math.PI);ctx.fill();
          a.box(x+12,y+12,3,3,a.retro&&g.hit===i?a.ink:a.bg);
        }
      }
    },
    bind(canvas,current,options,update,command,gesture){
      function cell(e){
        const box=canvas.getBoundingClientRect(),g=current();
        const x=Math.floor((e.clientX-box.left)*g.width/box.width);
        const y=Math.floor((e.clientY-box.top)*g.height/box.height);
        return x<0||y<0||x>=g.width||y>=g.height?-1:y*g.width+x;
      }
      canvas.addEventListener('contextmenu',e=>e.preventDefault(),options);
      canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||current().state!=='playing')return;
        const i=cell(e);
        if(e.button===2){if(current().mark(i))update();return;}
        if(e.button!==0)return;
        canvas.setPointerCapture(e.pointerId);
        gesture.current={id:e.pointerId,i};
        gesture.hold=setTimeout(()=>{
          gesture.cancel();
          if(current().mark(i))update();
        },450);
      },options);
      canvas.addEventListener('pointermove',e=>{
        if(gesture.current?.id===e.pointerId&&gesture.current.i!==cell(e))gesture.cancel();
      },options);
      canvas.addEventListener('pointerup',e=>{
        const p=gesture.current;
        if(!p||e.pointerId!==p.id)return;
        gesture.cancel();
        if(p.i===cell(e)&&current().reveal(p.i))update();
      },options);
      canvas.addEventListener('pointercancel',gesture.cancel,options);
    },
    initialize(...args){return arcade(args[0],this,model,...args.slice(1));}
  };
}
