// All coordinates below use logical board units, independent of display density.
export function surface(canvas, theme, w, h) {
  const ctx = canvas.getContext('2d');
  const pixel = theme === 'pixel', neon = theme === 'neon', light = theme === 'minimal';
  const colors = {
    pixel: ['#a8e94c','#fff48a','#68d5ff','#ff8662','#b498ff','#ffa6db','#67ead4'],
    classic: ['#9dea85','#f7d383','#65ccdc','#ff967f','#bcb1ff','#eaa3c0','#78e2bd'],
    neon: ['#50fadd','#fbf47a','#68baff','#ff798e','#ab94ff','#fe77ee','#87ff98'],
    minimal: ['#81ae98','#dabf80','#8cb7cc','#da9881','#aea2cc','#d9a4b4','#87c4c0']
  }[theme];
  const bg = light ? '#f4f1e9' : neon ? '#0b1029' : pixel ? '#19182c' : '#0e302b';
  const well = light ? '#dedbd3' : neon ? '#1c2044' : pixel ? '#302e4d' : '#1c4a41';
  const ink = light ? '#304a51' : '#f4faff';
  const dark = '#142334';
  ctx.setTransform(canvas.width / w,0,0,canvas.height / h,0,0);
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,w,h);
  function box(x,y,width,height,fill,raised=false) {
    const r = Math.min(width,height);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x,y,width,height,pixel ? 0 : r * (neon ? .09 : .17));
    if (raised && neon) {
      ctx.shadowColor = fill;
      ctx.shadowBlur = Math.min(9,canvas.width / 55);
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    if (raised && !light) {
      ctx.fillStyle = '#ffffff55';
      ctx.fillRect(x+r*.12,y+r*.1,width-r*.24,r*.08);
      ctx.fillStyle = '#09051f44';
      ctx.fillRect(x+r*.08,y+height-r*.15,width-r*.16,r*.12);
    }
  }
  function text(value,x,y,size,color=ink) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + size + 'px ' + (pixel ? 'Consolas,monospace' : '"Segoe UI",sans-serif');
    ctx.fillText(String(value),x,y);
  }
  return {ctx,box,text,bg,well,ink,dark,colors,light,pixel,neon};
}
