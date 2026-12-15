export const themes = {
  classic: { name: '经典', title: 'Classic' },
  pixel: { name: '像素', title: 'Pixel' },
  neon: { name: '霓虹', title: 'Neon' },
  minimal: { name: '极简', title: 'Minimal' }
};

export const themeStyles = `
  canvas[data-theme=classic]{background:
    radial-gradient(circle,#c7ecd624 .75px,transparent 1px) 0 0 / var(--cell),
    linear-gradient(140deg,#163d36,#0b2526)}
  #mg-board[data-theme=pixel],canvas[data-theme=pixel]{background:
    linear-gradient(#363453 1px,transparent 1px) 0 0 / var(--cell),
    linear-gradient(90deg,#363453 1px,transparent 1px) 0 0 / var(--cell),#19182c;
    border-radius:3px;image-rendering:pixelated}
  canvas[data-theme=neon]{background:
    linear-gradient(#4d468533 1px,transparent 1px) 0 0 / var(--cell),
    linear-gradient(90deg,#4d468533 1px,transparent 1px) 0 0 / var(--cell),
    radial-gradient(ellipse at bottom,#221545,#080c20 80%);box-shadow:inset 0 0 0 1px #6e64b5}
  canvas[data-theme=minimal]{background:#f4f1e9;box-shadow:inset 0 0 0 1px #564c3f24}
  #mg-board[data-theme=pixel] + #mg-status{color:#fff48a;background:#19182c;border:2px solid;
    border-radius:0;box-shadow:3px 3px #090915;font:bold 14px monospace;letter-spacing:1px}
  #mg-board[data-theme=neon] + #mg-status{color:#86fff5;background:#101431f5;border:1px solid #4fdcfa;
    border-radius:6px;box-shadow:0 0 16px #0be9ff44;text-shadow:0 0 6px #0be9ff80}
  #mg-board[data-theme=minimal] + #mg-status{color:#344a50;background:#fffdf9;border:1px solid #d8d6cf;border-radius:8px}
`;

// The same renderer draws the small previews and the live board.
export function drawBoard(canvas, game, theme, t = 1, previousTail, grew) {
  const ctx = canvas.getContext('2d');
  const n = game.size;
  const scale = canvas.width / n;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, n, canvas.height / scale);
  const point = i => [i % n + .5, Math.floor(i / n) + .5];
  const mix = (a, b) => point(a).map((v, i) => v + (point(b)[i] - v) * t);
  const cells = game.body;
  const angle = game.heading === 1 ? 0 : game.heading === -1 ? Math.PI : Math.sign(game.heading) * Math.PI / 2;
  const [x, y] = point(game.food);
  function circle(cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  if (theme === 'pixel') {
    // Snap edges to physical pixels even when a cell is a fractional CSS size.
    ctx.resetTransform();
    function block(left, top, w, h, color) {
      const px = Math.round(left * scale), py = Math.round(top * scale);
      ctx.fillStyle = color;
      ctx.fillRect(px, py, Math.round((left + w) * scale) - px, Math.round((top + h) * scale) - py);
    }
    for (const [i, cell] of cells.entries()) {
      const [cx, cy] = point(cell);
      block(cx - .44, cy - .44, .88, .88, i ? '#53b455' : '#ffda57');
      block(cx - .44, cy - .44, .78, .72, i ? '#a8e94c' : '#fff48a');
      block(cx - .32, cy - .32, .23, .12, '#f2ffaf');
    }
    if (game.food !== -1) {
      const apple = ['....gg..','...bg...','.rr.rrr.','rwwrrrrr','rwrrrrrr','rrrrrrrd','.rrrrrd.','..rrdd..'];
      const palette = { g: '#b1ec4e', b: '#c38e56', r: '#ff4157', d: '#c92846', w: '#fff9b2' };
      apple.forEach((row, j) => [...row].forEach((color, i) => {
        if (color !== '.') block(x - .5 + i / 8, y - .5 + j / 8, .125, .125, palette[color]);
      }));
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.translate(...point(cells[0]));
    ctx.rotate(angle);
    ctx.fillStyle = '#181a32';
    for (const eye of [-.27, .10]) ctx.fillRect(.06, eye, .2, .17);
    ctx.restore();
    return;
  }

  const head = mix(cells[1], cells[0]);
  const tail = cells.at(-1);
  const start = previousTail == null || grew ? point(tail) : mix(previousTail, tail);
  const neon = theme === 'neon';
  const minimal = theme === 'minimal';
  if (game.food !== -1) {
    if (neon) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = '#ff38cf';
      ctx.shadowBlur = scale * .65;
      ctx.fillStyle = '#ff42ce';
      ctx.fillRect(-.33, -.33, .66, .66);
      ctx.fillStyle = '#ffe0ff';
      ctx.fillRect(-.16, -.16, .32, .32);
      ctx.restore();
    } else if (minimal) {
      circle(x, y, .42, '#bd553c');
      circle(x, y, .18, '#f7f4ec');
    } else {
      circle(x, y, .67, '#ff816322');
      circle(x, y, .395, '#ff8064');
      circle(x - .12, y - .14, .09, '#ffdec0');
      ctx.fillStyle = '#afe584';
      ctx.beginPath();
      ctx.ellipse(x + .12, y - .4, .16, .075, -.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.lineCap = ctx.lineJoin = 'round';
  if (minimal) {
    ctx.strokeStyle = '#698187';
    ctx.lineWidth = .56;
  } else if (neon) {
    ctx.shadowColor = '#0be9ff';
    ctx.shadowBlur = scale * .65;
    ctx.strokeStyle = '#14e6ed';
    ctx.lineWidth = .72;
    ctx.lineJoin = 'bevel';
  } else {
    const color = ctx.createLinearGradient(...start, ...head);
    color.addColorStop(0, '#3fc89e');
    color.addColorStop(1, '#c6f778');
    ctx.strokeStyle = color;
    ctx.lineWidth = .78;
  }
  ctx.beginPath();
  ctx.moveTo(...start);
  for (let i = cells.length - 1; i > 0; i--) ctx.lineTo(...point(cells[i]));
  ctx.lineTo(...head);
  ctx.stroke();
  if (neon) {
    ctx.shadowBlur = 0;
    ctx.lineWidth = .38;
    ctx.strokeStyle = '#0e355d';
    ctx.stroke();
  }
  ctx.translate(...head);
  ctx.rotate(angle);
  if (neon) {
    ctx.fillStyle = '#7cfff6';
    ctx.beginPath();
    ctx.moveTo(.5, 0);
    ctx.lineTo(0, .46);
    ctx.lineTo(-.44, .36);
    ctx.lineTo(-.44, -.36);
    ctx.lineTo(0, -.46);
    ctx.fill();
    ctx.fillStyle = '#081335';
    ctx.fillRect(-.06, -.22, .16, .44);
  } else if (minimal) {
    circle(0, 0, .45, '#364e56');
    circle(.17, 0, .115, '#fffdf7');
  } else {
    ctx.fillStyle = '#cdf883';
    ctx.beginPath();
    ctx.roundRect(-.48, -.46, .96, .92, .34);
    ctx.fill();
    for (const eye of [-.21, .21]) circle(.16, eye, .092, '#143b31');
  }
  ctx.restore();
}
