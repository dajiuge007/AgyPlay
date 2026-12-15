export const themes = {
  pixel: { zh: '像素', en: 'Pixel' },
  classic: { zh: '经典', en: 'Classic' },
  neon: { zh: '霓虹', en: 'Neon' },
  minimal: { zh: '极简', en: 'Minimal' }
};

export const themeStyles = `
  :host([data-mg-theme=pixel]){--mg-frame-radius:0px;--mg-frame-color:#7771a3;
    --mg-frame-shadow:0 0 0 1px #101020,4px 4px #090915}
  :host([data-mg-theme=classic]){--mg-frame-radius:20px;--mg-frame-color:#41685a;
    --mg-frame-shadow:0 14px 44px #071c1933,0 2px 6px #071c191a}
  :host([data-mg-theme=neon]){--mg-frame-radius:10px;--mg-frame-color:#4fdcfa;
    --mg-frame-shadow:0 0 16px #0be9ff44,0 12px 36px #080c2044}
  :host([data-mg-theme=minimal]){--mg-frame-radius:12px;--mg-frame-color:#cdc9bf;
    --mg-frame-shadow:0 6px 24px #344a501a,0 1px 4px #344a5014}
  #mg-close,#mg-language{background:var(--secondary);color:var(--heading);border-radius:var(--radius);
    box-shadow:inset 0 0 0 1px var(--border)}
  :host([data-mg-theme=pixel]) #mg-close{font-family:Consolas,monospace;font-weight:700}
  :host([data-mg-theme=pixel]) :is(#mg-close,#mg-language){
    box-shadow:inset 2px 2px #504d74,inset -2px -2px #090915}
  :host([data-mg-theme=neon]) :is(#mg-close,#mg-language){box-shadow:inset 0 0 0 1px #4fdcfa,0 0 8px #0be9ff44}
  #mg-close:hover{background:var(--accent);color:var(--ink)}
  #mg-close:active{transform:translateY(1px)}
  #mg-language:hover{color:var(--accent)}
  @supports (appearance:base-select){
    #mg-language,#mg-language::picker(select){appearance:base-select}
    #mg-language{width:128px;height:28px;padding:0 8px;gap:6px;align-items:center;justify-content:space-between}
    #mg-language:lang(zh){width:117px}
    #mg-language::picker-icon{content:'';width:8px;height:5px;background:currentColor;
      clip-path:polygon(0 0,100% 0,50% 100%)}
    #mg-language:open::picker-icon{transform:rotate(180deg)}
    #mg-language::picker(select){width:max-content;min-width:anchor-size(width);background:var(--card);color:var(--foreground);padding:3px;
      border:1px solid var(--mg-frame-color);border-radius:min(12px,var(--mg-frame-radius));
      box-shadow:var(--mg-frame-shadow)}
    #mg-language option{padding:6px 9px;border-radius:min(9px,var(--radius));white-space:nowrap}
    #mg-language option:checked{color:var(--accent);background:var(--secondary)}
    #mg-language option:is(:hover,:focus-visible){color:var(--ink);background:var(--accent)}
  }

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

  article:has(>canvas[data-theme=pixel]){
    background:linear-gradient(#36345355 1px,transparent 1px) 0 0 / 16px 16px,
      linear-gradient(90deg,#36345355 1px,transparent 1px) 0 0 / 16px 16px,#19182c;
    border-radius:0;box-shadow:inset 2px 2px #504d74,inset -3px -3px #090915;
    --title:#fff48a;--detail:#d2d1e8;--record:#a8e94c}
  article:has(>canvas[data-theme=classic]){
    background:linear-gradient(120deg,#19453c,#0a2425);border-radius:18px;box-shadow:inset 0 0 0 1px #41685a;
    --title:#effff3;--detail:#c1dfd1;--record:#a1ec82}
  article:has(>canvas[data-theme=neon]){
    background:radial-gradient(ellipse at top right,#302057,transparent 70%),#101431;
    border-radius:8px;box-shadow:inset 0 0 0 1px #4fdcfa,inset 0 0 16px #0be9ff22;
    --title:#86fff5;--detail:#c6ceef;--record:#56f6eb}
  article:has(>canvas[data-theme=minimal]){
    background:#fffdf9;border-radius:10px;box-shadow:inset 0 0 0 1px #d8d6cf;
    --title:#344a50;--detail:#56676b;--record:#405c62}
  article :is(.mg-stats,p){color:var(--detail)}
  article .mg-stats>b{color:var(--title)}
  article .mg-stats span b{color:var(--record)}
  article:has(>canvas[data-theme=pixel]) .mg-stats b{font-family:Consolas,monospace}
  article:has(>canvas[data-theme=neon]) .mg-stats span b{text-shadow:0 0 8px #0be9ff77}

  section:has(#mg-board[data-theme=pixel]){
    --card:#101020;--secondary:#282741;--border:#514f73;--foreground:#f4f3ff;--muted-foreground:#c3c1dc;
    --heading:#fff48a;--accent:#a8e94c;--ink:#19182c;--radius:0px;--rail:#363453;--edge:#19182c;
    background-image:linear-gradient(#68649714 1px,transparent 1px),linear-gradient(90deg,#68649714 1px,transparent 1px);
    background-size:16px 16px;
    --thumb-shadow:inset 2px 2px #ffffff66,inset -2px -2px #09091566}
  section:has(#mg-board[data-theme=classic]){
    --card:#071c19;--secondary:#20443b;--border:#41685a;--foreground:#effff3;--muted-foreground:#b8d6c9;
    --heading:#dcffd2;--accent:#a1ec82;--ink:#10372e;--radius:20px;--rail:#20443b;--edge:#10372e;
    background-image:linear-gradient(145deg,#12392f,transparent 70%)}
  section:has(#mg-board[data-theme=neon]){
    --card:#080c20;--secondary:#19254a;--border:#46548e;--foreground:#edf5ff;--muted-foreground:#bcc9f3;
    --heading:#86fff5;--accent:#56f6eb;--ink:#080c20;--radius:4px;--rail:#19254a;--edge:#101431;
    background-image:radial-gradient(ellipse at top right,#29194b,transparent 65%);
    --thumb-shadow:0 0 8px #0be9ff99}
  section:has(#mg-board[data-theme=minimal]){
    --card:#f6f4ee;--secondary:#e9e6de;--border:#cdc9bf;--foreground:#293f45;--muted-foreground:#526369;
    --heading:#344a50;--accent:#405c62;--ink:#fffdf9;--radius:6px;--rail:#d8d6cf;--edge:#405c62;
    --off-dot:#405c62;--thumb:#fffdf9;color-scheme:light}
  section{--primary:var(--accent);color:var(--foreground);color-scheme:dark}
  #mg-title{color:var(--heading)}
  #mg-controls .mg-stats b,#mg-themes button[aria-pressed=true]{color:var(--accent)}
  section:has(#mg-board[data-theme=pixel]) :is(.mg-actions,#mg-levels,#mg-speed,#mg-auto,#mg-title,#mg-score,#mg-best){
    font-family:Consolas,monospace}
  section:has(#mg-board[data-theme=pixel]) #mg-title{font-weight:700;text-shadow:2px 2px #504d74}
  section:has(#mg-board[data-theme=neon]) :is(#mg-title,#mg-score,#mg-best){text-shadow:0 0 9px #0be9ff66}
  .mg-actions #mg-action,#mg-levels button[aria-pressed=true]{background:var(--accent);color:var(--ink);border-radius:var(--radius)}
  section:has(#mg-board[data-theme=pixel]) .mg-actions button,
  section:has(#mg-board[data-theme=pixel]) #mg-levels button{font-weight:700;
    box-shadow:inset 2px 2px #ffffff30,inset -2px -3px #09091580}
  section:has(#mg-board[data-theme=neon]) .mg-actions #mg-action,
  section:has(#mg-board[data-theme=neon]) #mg-levels button[aria-pressed=true]{box-shadow:0 0 10px #0be9ff66}

  section:has(#mg-board[data-theme=pixel]) #mg-levels{background:#19182c;color:#fff48a;border-radius:0;--idle:#363453}
  section:has(#mg-board[data-theme=classic]) #mg-levels{background:#0a1e20;color:#e1f9e9;border-radius:20px;--idle:#20443b}
  section:has(#mg-board[data-theme=neon]) #mg-levels{background:#101431;color:#86fff5;border-radius:7px;--idle:#19254a}
  section:has(#mg-board[data-theme=minimal]) #mg-levels{background:#ebe8e0;color:#344a50;border-radius:9px;--idle:transparent}
  #mg-levels button[aria-pressed=false]{background:var(--idle);color:inherit;border-radius:var(--radius)}
  #mg-levels button:hover,#mg-levels button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}

  #mg-board[data-theme=pixel] ~ .mg-actions{background:#19182c;color:#fff48a;border:2px solid;
    border-radius:0;box-shadow:3px 3px #090915;--key:#363453}
  #mg-board[data-theme=classic] ~ .mg-actions{background:#0a1e20;color:#e1f9e9;border:1px solid #41685a;
    border-radius:24px;--key:#20443b}
  #mg-board[data-theme=neon] ~ .mg-actions{background:#101431;color:#86fff5;border:1px solid #4fdcfa;
    border-radius:8px;box-shadow:0 0 16px #0be9ff44;--key:#19254a}
  #mg-board[data-theme=neon] ~ .mg-actions button{box-shadow:inset 0 0 0 1px #4fdcfa66}
  #mg-board[data-theme=minimal] ~ .mg-actions{background:#fffdf9;color:#344a50;border:1px solid #d8d6cf;
    border-radius:10px;box-shadow:0 2px 6px #564c3f14;--key:transparent}
  #mg-board ~ .mg-actions button:not(#mg-action){border-radius:var(--radius);background:var(--key)}
  #mg-board[data-theme] ~ .mg-actions button:hover{box-shadow:inset 0 0 0 2px currentColor}
  #mg-board ~ .mg-actions button:focus-visible{outline-color:var(--accent);outline-offset:1px}
  #mg-board ~ .mg-actions button:active{transform:translateY(1px)}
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
