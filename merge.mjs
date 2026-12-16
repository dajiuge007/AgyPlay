// Merge each tile at most once per move and support one-step undo.
import { surface } from './art.mjs';

export function mergeGrid(data, random = Math.random) {
  const board = Array(16).fill(0);
  const directions = {ArrowLeft:0,a:0,ArrowRight:1,d:1,ArrowUp:2,w:2,ArrowDown:3,s:3};
  let state='idle', score=0, previous, victory=false, continued=false;
  let slides=[], spawned=-1, merged=[];
  function spawn() {
    const empty=[];
    board.forEach((v,i)=>{ if(!v) empty.push(i); });
    spawned=empty[Math.floor(random()*empty.length)];
    board[spawned]=random()<.9 ? 2 : 4;
  }
  function mobile() {
    return board.some((v,i)=>!v || (i%4!==3 && v===board[i+1]) || v===board[i+4]);
  }
  return {
    board,
    get state(){return state;}, get score(){return score;},
    get victory(){return victory;}, get canUndo(){return !!previous;},
    get slides(){return slides;}, get spawned(){return spawned;}, get merged(){return merged;},
    start(){
      if(state!=='idle')return;
      spawn();spawn();
      state='playing';
    },
    pause(){if(state==='playing')state='paused';},
    resume(){
      if(state!=='paused')return;
      if(victory){continued=true;victory=false;}
      state=mobile()?'playing':'gameover';
    },
    undo(){
      if(!previous)return false;
      board.splice(0,16,...previous.board);
      score=previous.score;
      continued=previous.continued;
      previous=null;
      slides=[];merged=[];spawned=-1;
      if(state==='gameover'||victory)state='playing';
      victory=false;
      return true;
    },
    move(key){
      const dir=directions[key];
      if(state!=='playing'||!Number.isInteger(dir))return false;
      const result=Array(16).fill(0), paths=[], joins=[];
      let gain=0;
      for(let line=0;line<4;line++){
        const at=i=>dir<2 ? line*4+(dir===0?i:3-i) : line+4*(dir===2?i:3-i);
        const cells=[0,1,2,3].map(at).filter(i=>board[i]);
        let dest=0;
        for(let i=0;i<cells.length;i++){
          const from=cells[i],to=at(dest++),value=board[from];
          paths.push({from,to,value});
          result[to]=value;
          if(value===board[cells[i+1]]){
            paths.push({from:cells[++i],to,value});
            result[to]=value*2;
            gain+=result[to];
            joins.push(to);
          }
        }
      }
      if(board.every((v,i)=>v===result[i])){
        if(!mobile())state='gameover';
        return false;
      }
      previous={board:board.slice(),score,continued};
      score+=gain;
      slides=paths;
      merged=joins;
      board.splice(0,16,...result);
      spawn();
      victory=!continued && board.includes(2048);
      if(victory)state='paused';
      else if(!mobile())state='gameover';
      return true;
    }
  };
}

export function registerMerge(model, play, arcade) {
  return {
    id:'merge', name:'merge', description:'mergeDesc', hint:'mergeHint', motion:true, enterRestarts:true,
    keys:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','s','d','w'],
    size:()=>[4,4],
    icon(canvas,theme){
      canvas.dataset.theme=theme;
      const a=surface(canvas,theme,100,100);
      [2,4,8,16].forEach((v,i)=>{
        const x=6+i%2*46,y=6+Math.floor(i/2)*46;
        a.box(x,y,42,42,a.colors[i],true);
        a.text(v,x+21,y+22,26,a.onTile);
      });
    },
    paint(canvas,game,theme,lang,p){
      const a=surface(canvas,theme,400,400);
      const pos=i=>[56+i%4*96,56+Math.floor(i/4)*96];
      for(let i=0;i<16;i++){
        const [x,y]=pos(i);
        a.box(x-44,y-44,88,88,a.well);
      }
      function tile(value,x,y,scale) {
        const rank=Math.log2(value)-1, side=88*scale;
        if(scale<=0)return;
        const palette=theme==='minimal'&&rank>=7
          ? ['#ffa650','#8bd1eb','#f699b1','#ffdb57','#a9b4ff','#64e5bf','#ebc0f5'] : a.colors;
        const color=palette[rank%7];
        a.box(x-side/2,y-side/2,side,side,color,true);
        a.text(value,x,y+scale,Math.min(43,125/String(value).length)*scale,a.onTile);
        if(rank>=7)a.box(x-13*scale,y+side*.31,26*scale,3*scale,a.onTile);
      }
      if(p<.63){
        const u=1-(1-p/.63)**2;
        for(const {value,from,to} of game.slides){
          const [x,y]=pos(from),[tx,ty]=pos(to);
          tile(value,x+(tx-x)*u,y+(ty-y)*u,1);
        }
      }else{
        const u=(p-.63)/.37;
        game.board.forEach((v,i)=>{
          if(v)tile(v,...pos(i),i===game.spawned?u:game.merged.includes(i)?1+.08*Math.sin(u*Math.PI):1);
        });
      }
    },
    bind(canvas,current,options,update,command,gesture){
      canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||current().state!=='playing')return;
        canvas.setPointerCapture(e.pointerId);
        gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY};
      },options);
      canvas.addEventListener('pointerup',e=>{
        const p=gesture.current;
        if(!p||p.id!==e.pointerId)return;
        gesture.cancel();
        const dx=e.clientX-p.x,dy=e.clientY-p.y;
        if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;
        command(Math.abs(dx)>Math.abs(dy)?dx>0?'d':'a':dy>0?'s':'w');
      },options);
      canvas.addEventListener('pointercancel',gesture.cancel,options);
    },
    initialize(...args){return arcade(args[0],this,model,...args.slice(1));}
  };
}
