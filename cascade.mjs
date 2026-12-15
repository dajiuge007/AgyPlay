import { surface } from './art.mjs';

export function cascade(data = {}, random = Math.random) {
  const pieces = [
    ['....','####','....','....'], ['##','##'], ['.#.','###','...'],
    ['.##','##.','...'], ['##.','.##','...'], ['#..','###','...'], ['..#','###','...']
  ];
  const bag = [];
  const board = Array(200).fill(0);
  let state = 'idle', score = 0, lines = 0, combo = 0, round = 0, depth = 0;
  let current, held = null, used = false;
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
    depth=0;
    while (true) {
      const full=[];
      for (let y=0;y<20;y++) if (board.slice(y*10,y*10+10).every(Boolean)) full.push(y);
      if (!full.length) break;
      const level=1+Math.floor(lines/10);
      const base=[0,100,300,500,800][full.length] ?? (800+300*(full.length-4));
      score+=level*(base*(depth+1)+(depth===0 ? combo*50 : 0));
      depth++;
      lines+=full.length;
      for (const y of full) board.fill(0,y*10,y*10+10);
      // Each column settles separately. A new seam can clear in the same tide.
      for (let x=0;x<10;x++) {
        let dest=190+x;
        for (let i=190+x;i>=0;i-=10) if (board[i]) {
          const tile=board[i];
          board[i]=0;
          board[dest]=tile;
          dest-=10;
        }
      }
    }
    combo=depth ? combo+1 : 0;
    used=false;
    spawn();
  }
  return {
    board, cells,
    get state(){return state;}, get score(){return score;}, get round(){return round;},
    get level(){return 1+Math.floor(lines/10);}, get lines(){return lines;},
    get combo(){return combo;}, get depth(){return depth;},
    get delay(){return Math.max(95,Math.round(([900,700,500][data.difficulty] ?? 700)*.91**(this.level-1)));},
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
      }else if(key===' '){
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
    defaults:{difficulty:1}, levels:true,
    keys:['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','x','z',' ','c','Shift','p'],
    repeat:['ArrowLeft','ArrowRight','ArrowDown'],
    size:()=>[17,21],
    icon(canvas,theme) {
      canvas.dataset.theme=theme;
      const a=surface(canvas,theme,7,7);
      for(const [y,row] of ['..11.','..1..','..1..','22.33','22334'].entries())
        [...row].forEach((v,x)=>{if(v!=='.')a.box(x+1,y+1,.92,.92,a.colors[+v],true);});
    },
    paint(canvas,game,theme,lang) {
      const a=surface(canvas,theme,340,420);
      const zh=lang==='zh',p=game.current;
      function tile(x,y,id,ghost=false){
        if(ghost)a.ctx.globalAlpha=.28;
        a.box(11+x*20,11+y*20,18,18,a.colors[id],!ghost);
        a.ctx.globalAlpha=1;
      }
      for(let i=0;i<200;i++){
        const x=i%10,y=Math.floor(i/10);
        if(game.board[i])tile(x,y,game.board[i]-1);
        else a.box(11+x*20,11+y*20,18,18,a.well);
      }
      if(game.state!=='gameover'){
        for(const [x,y] of game.cells(p.id,p.turn,p.x,game.ghost))tile(x,y,p.id,true);
        for(const [x,y] of game.cells(p.id,p.turn,p.x,p.y))tile(x,y,p.id);
      }
      for(const [label,id,y] of [[zh?'下一个':'NEXT',game.next,10],[zh?'暂存':'HOLD',game.held,110]]){
        a.box(220,y,110,92,a.well);
        a.text(label,275,y+18,13);
        if(id==null){a.text('—',275,y+57,18);continue;}
        const cells=game.cells(id),xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]);
        const left=275-(Math.max(...xs)+Math.min(...xs)+1)*9;
        const top=y+56-(Math.max(...ys)+Math.min(...ys)+1)*9;
        for(const [x,v] of cells)a.box(left+x*18,top+v*18,16,16,a.colors[id],true);
      }
      const labels=zh?['等级','消行','连击','潮汐连锁']:['LEVEL','LINES','COMBO','TIDE'];
      [game.level,game.lines,game.combo,game.depth].forEach((value,i)=>{
        a.text(labels[i],275,225+50*i,12);
        a.text(value,275,247+50*i,21,a.light?a.ink:a.colors[i]);
      });
    },
    initialize(...args){return arcade(args[0],this,model,...args.slice(1));}
  };
}
