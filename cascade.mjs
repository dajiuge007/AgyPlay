// Handle falling pieces, row clears, scoring and optional sound effects.
import { surface } from './art.mjs';
import { dropSpeed } from './speed.mjs';

export function cascade(data = {}, random = Math.random) {
  const pieces = [
    ['....','####','....','....'], ['##','##'], ['.#.','###','...'],
    ['.##','##.','...'], ['##.','.##','...'], ['#..','###','...'], ['..#','###','...']
  ];
  const bag = [];
  const board = Array(200).fill(0);
  let state = 'idle', score = 0, lines = 0, combo = 0, round = 0;
  let current, held = null, used = false, clear = null;
  function take() {
    if (!bag.length) {
      for (let i=0;i<7;i++) {
        const j = Math.floor(random() * (i+1));
        bag.push(i);
        [bag[j],bag[i]] = [bag[i],bag[j]];
      }
    }
    return bag.pop();
  }
  let next = take();
  function cells(id, turn=0, x=0, y=0) {
    const list = [], shape = pieces[id], n = shape.length;
    for (let row=0;row<n;row++) for (let col=0;col<n;col++) {
      if (shape[row][col] !== '#') continue;
      let a=col,b=row;
      for (let i=0;i<turn;i++) [a,b]=[n-1-b,a];
      list.push([x+a,y+b]);
    }
    return list;
  }
  function fits(p) {
    return cells(p.id,p.turn,p.x,p.y).every(([x,y]) =>
      x>=0 && x<10 && y>=0 && y<20 && !board[y*10+x]);
  }
  function spawn(id) {
    if (id == null) { id=next; next=take(); }
    current = { id, turn:0, x:Math.floor((10-pieces[id].length)/2), y:id===0 ? -1 : 0 };
    round++;
    if (!fits(current)) state = 'gameover';
  }
  function shift(dx,dy,turn=current.turn) {
    const p = { ...current, x:current.x+dx, y:current.y+dy, turn };
    if (!fits(p)) return false;
    current=p;
    return true;
  }
  function lock() {
    for (const [x,y] of cells(current.id,current.turn,current.x,current.y)) board[y*10+x]=current.id+1;
    // Compact whole rows from the bottom up, keeping gaps and column positions intact.
    clear=null;
    let cleared=0;
    for (let row=190;row>=0;row-=10) {
      if (board.slice(row,row+10).every(Boolean)) {
        // The first full row precedes any compaction. Only the renderer needs this snapshot.
        clear ??= { board:board.slice(), rows:[] };
        clear.rows.push(row/10);
        cleared++;
      } else if (cleared) board.copyWithin(row+cleared*10,row,row+10);
    }
    if (cleared) {
      board.fill(0,0,cleared*10);
      const level=1+Math.floor(lines/10);
      const base=[0,100,300,500,800][cleared];
      score+=level*(base+combo*50);
      lines+=cleared;
    }
    combo=cleared ? combo+1 : 0;
    used=false;
    spawn();
  }
  return {
    board, cells,
    get state(){return state;}, get score(){return score;}, get round(){return round;},
    get level(){return 1+Math.floor(lines/10);}, get lines(){return lines;},
    get combo(){return combo;}, get clear(){return clear;},
    get delay(){
      const base=data.interval ?? dropSpeed.presets[data.difficulty] ?? dropSpeed.presets[1];
      return data.autoSpeed===false ? base : Math.max(95,Math.round(base*.91**(this.level-1)));
    },
    get current(){return current;}, get held(){return held;}, get next(){return next;},
    get ghost(){
      let y=current.y;
      while(fits({...current,y:y+1})) y++;
      return y;
    },
    start(){if(state==='idle'){state='playing';spawn();}},
    pause(){if(state==='playing')state='paused';},
    resume(){if(state==='paused')state='playing';},
    tick(){if(state==='playing'&&!shift(0,1))lock();},
    move(key){
      if(state!=='playing')return false;
      if(key==='ArrowLeft'||key==='ArrowRight')return shift(key==='ArrowLeft'?-1:1,0);
      if(key==='ArrowDown'){
        if(shift(0,1))score++;else lock();
      }else if(key==='Enter'){
        const y=this.ghost;
        score+=(y-current.y)*2;
        current.y=y;
        lock();
      }else if(key==='c'||key==='Shift'){
        if(used)return false;
        const id=held;
        held=current.id;
        used=true;
        spawn(id);
      }else if(['ArrowUp','x','z'].includes(key)){
        const turn=(current.turn+(key==='z'?3:1))%4;
        return [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[0,-2],[0,1],[0,2],[-1,-1],[1,-1]]
          .some(([dx,dy])=>shift(dx,dy,turn));
      }else return false;
      return true;
    }
  };
}

export function registerCascade(model, play, arcade) {
  return {
    id:'cascade', name:'cascade', description:'cascadeDesc', hint:'cascadeHint',
    defaults:{difficulty:1,interval:dropSpeed.presets[1],autoSpeed:true,clearSound:false}, levels:true, speed:dropSpeed,
    keys:['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','x','z','Enter','c','Shift'],
    repeat:['ArrowLeft','ArrowRight','ArrowDown'],
    size:()=>[17,21],
    playClear(audio,rows) {
      const start=audio.currentTime;
      const tone=audio.createOscillator(),volume=audio.createGain();
      tone.type='triangle';
      // Two short notes, with a higher ending for larger clears.
      tone.frequency.setValueAtTime(523.25,start);
      tone.frequency.setValueAtTime([784,880,1046.5,1318.5][rows-1],start+.07);
      const gain=volume.gain;
      gain.setValueAtTime(0,start);
      gain.linearRampToValueAtTime(.075,start+.006);
      gain.exponentialRampToValueAtTime(.001,start+.07);
      gain.linearRampToValueAtTime(.065,start+.076);
      gain.exponentialRampToValueAtTime(.0001,start+.23);
      gain.linearRampToValueAtTime(0,start+.24);
      tone.connect(volume).connect(audio.destination);
      tone.onended=()=>{tone.disconnect();volume.disconnect();};
      tone.start(start);
      tone.stop(start+.24);
    },
    icon(canvas,theme) {
      canvas.dataset.theme=theme;
      const a=surface(canvas,theme,7,7);
      for(const [y,row] of ['..11.','..1..','..1..','22.33','22334'].entries())
        [...row].forEach((v,x)=>{if(v!=='.')a.box(x+1,y+1,.92,.92,a.colors[+v],true);});
    },
    paint(canvas,game,theme,lang,progress=1) {
      const a=surface(canvas,theme,340,420);
      const zh=lang==='zh',p=game.current;
      const clear=progress<1 && game.clear;
      function tile(x,y,id,ghost=false){
        if(ghost)a.ctx.globalAlpha=.28;
        a.box(11+x*20,11+y*20,18,18,a.colors[id],!ghost);
        a.ctx.globalAlpha=1;
      }
      for(let i=0;i<200;i++){
        const x=i%10,y=Math.floor(i/10);
        if(!clear && game.board[i])tile(x,y,game.board[i]-1);
        else a.box(11+x*20,11+y*20,18,18,a.well);
      }
      if(clear){
        // Clear from the center out, then move each surviving row as a unit.
        const fall=Math.max(0,(progress-.58)/.42)**2;
        let drop=0;
        for(let y=19;y>=0;y--){
          const full=clear.rows[drop]===y;
          for(let x=0;x<10;x++){
            const cell=clear.board[y*10+x];
            if(!cell)continue;
            if(!full){
              tile(x,y+drop*fall,cell-1);
              continue;
            }
            const start=.14+Math.floor(Math.abs(x-4.5))*.07;
            const size=18*(1-Math.max(0,(progress-start)/.16));
            if(size<=0)continue;
            a.box(11+x*20,20+y*20-size/2,18,size,a.ink);
            a.box(14+x*20,20+y*20-size/8,12,size/4,a.retro?a.bg:a.colors[cell-1]);
          }
          if(full)drop++;
        }
      }else if(game.state!=='gameover'){
        for(const [x,y] of game.cells(p.id,p.turn,p.x,game.ghost))tile(x,y,p.id,true);
        for(const [x,y] of game.cells(p.id,p.turn,p.x,p.y))tile(x,y,p.id);
      }
      for(const [label,id,y] of [[zh?'下一个':'NEXT',clear?p.id:game.next,10],[zh?'暂存':'HOLD',game.held,110]]){
        a.box(220,y,110,92,a.well);
        a.text(label,275,y+18,13);
        if(id==null){a.text('—',275,y+57,18);continue;}
        const cells=game.cells(id),xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]);
        const left=275-(Math.max(...xs)+Math.min(...xs)+1)*9;
        const top=y+56-(Math.max(...ys)+Math.min(...ys)+1)*9;
        for(const [x,v] of cells)a.box(left+x*18,top+v*18,16,16,a.colors[id],true);
      }
      const labels=zh?['等级','消行','连击']:['LEVEL','LINES','COMBO'];
      [game.level,game.lines,game.combo].forEach((value,i)=>{
        a.text(labels[i],275,225+50*i,12);
        a.text(value,275,247+50*i,21,a.light?a.ink:a.colors[i]);
      });
    },
    initialize(...args){return arcade(args[0],this,model,...args.slice(1));}
  };
}
