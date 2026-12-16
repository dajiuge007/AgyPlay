// Draw themed shapes and text in logical board coordinates.
import { lcd } from './themes.mjs';

// All coordinates below use logical board units, independent of display density.
export function surface(canvas, theme, w, h) {
  const ctx = canvas.getContext('2d');
  const pixel = theme === 'pixel', retro = theme === 'retro', neon = theme === 'neon', light = theme === 'minimal';
  const colors = {
    pixel: ['#8be45a','#ffcf55','#61c8ff','#ff785e','#bba2ff','#ff95c4','#56dfc8'],
    retro: [lcd.ink,'#253027',lcd.muted,'#1c271f','#2e382e','#222e26','#384439'],
    classic: ['#bfd293','#efc574','#9cc7d4','#f4a18a','#c7b7d5','#f5e4bf','#94ceb6'],
    neon: ['#ffb562','#f3d58a','#86b6ca','#f18169','#c4ac93','#f0e5cc','#93bc99'],
    minimal: ['#81ae98','#dabf80','#8cb7cc','#da9881','#aea2cc','#d9a4b4','#87c4c0']
  }[theme];
  const bg = light ? '#f4f1e9' : neon ? '#161614' : retro ? lcd.screen : pixel ? '#101933' : '#29493b';
  const well = light ? '#dedbd3' : neon ? '#32322e' : retro ? lcd.well : pixel ? '#293b65' : '#3e5e4c';
  const ink = light ? '#304a51' : retro ? lcd.ink : '#fff5df';
  const onTile = retro ? lcd.light : pixel ? '#101933' : light ? '#142334' : '#27221b';
  ctx.setTransform(canvas.width / w,0,0,canvas.height / h,0,0);
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,w,h);
  function box(x,y,width,height,fill,raised=false) {
    const r = Math.min(width,height);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x,y,width,height,pixel || retro ? 0 : r * (neon ? .09 : .17));
    ctx.fill();
    ctx.shadowBlur = 0;
    if (raised && retro) {
      ctx.strokeStyle = fill === well ? lcd.edge : lcd.screen;
      ctx.lineWidth = r * .055;
      ctx.strokeRect(x+r*.09,y+r*.09,width-r*.18,height-r*.18);
    } else if (raised && pixel) {
      const edge = r * .12;
      ctx.fillStyle = '#ffffff48';
      ctx.fillRect(x,y,width,edge);
      ctx.fillRect(x,y+edge,edge,height-edge);
      ctx.fillStyle = '#0b123a55';
      ctx.fillRect(x,y+height-edge,width,edge);
      ctx.fillRect(x+width-edge,y,edge,height-edge);
    } else if (raised && !light) {
      ctx.fillStyle = '#fff6df4d';
      ctx.fillRect(x+r*.12,y+r*.1,width-r*.24,r*.08);
      ctx.fillStyle = '#26190c38';
      ctx.fillRect(x+r*.08,y+height-r*.15,width-r*.16,r*.12);
    }
  }
  function text(value,x,y,size,color=ink) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + size + 'px ' + (pixel || retro ? 'Consolas,monospace' : '"Segoe UI",sans-serif');
    ctx.fillText(String(value),x,y);
  }
  return {ctx,box,text,bg,well,ink,onTile,colors,light,retro,neon};
}
