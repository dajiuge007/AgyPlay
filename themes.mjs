// Define panel styles and draw the Snake board and theme previews.
export const themes = {
  retro: { zh: '复古', en: 'Retro' },
  pixel: { zh: '像素', en: 'Pixel' },
  classic: { zh: '经典', en: 'Classic' },
  neon: { zh: '霓虹', en: 'Neon' },
  minimal: { zh: '极简', en: 'Minimal' }
};

// Shared by the LCD panel, previews and canvas renderers.
export const lcd = {
  screen: '#b7c0aa', light: '#cbd3bd', well: '#a3ae97', grid: '#939f89',
  ink: '#16201b', muted: '#333f34', edge: '#56634f'
};

export const themeStyles = `
  :host([data-mg-theme=pixel]){--mg-frame-radius:0px;--mg-frame-color:#0a1024;
    --mg-frame-shadow:0 0 0 2px #5166a1,4px 4px #0a1024}
  :host([data-mg-theme=retro]){--mg-frame-radius:0px;--mg-frame-color:${lcd.ink};
    --mg-frame-shadow:0 0 0 1px ${lcd.edge},4px 4px #16201b55}
  :host([data-mg-theme=classic]){--mg-frame-radius:20px;--mg-frame-color:#846744;
    --mg-frame-shadow:0 10px 28px #402a1833,0 2px 4px #402a1826}
  :host([data-mg-theme=neon]){--mg-frame-radius:10px;--mg-frame-color:#494640;
    --mg-frame-shadow:0 12px 32px #17161240,0 2px 5px #17161226}
  :host([data-mg-theme=minimal]){--mg-frame-radius:12px;--mg-frame-color:#cdc9bf;
    --mg-frame-shadow:0 6px 24px #344a501a,0 1px 4px #344a5014}
  #mg-close,#mg-language{background:var(--secondary);color:var(--heading);border-radius:var(--radius);
    box-shadow:inset 0 0 0 1px var(--border)}
  :host([data-mg-theme=pixel]) :is(#mg-close,#mg-language){
    box-shadow:inset 2px 2px #435890,inset -2px -2px #101933}
  :host([data-mg-theme=retro]) #mg-close{font-family:Consolas,monospace;font-weight:700}
  :host([data-mg-theme=retro]) :is(#mg-close,#mg-language){
    box-shadow:inset 2px 2px #e4ebd280,inset -2px -2px #56634f99}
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
    radial-gradient(circle,#f4ebce38 .85px,transparent 1px) 0 0 / var(--cell),#29493b;
    box-shadow:inset 0 0 0 1px #1d3329}
  #mg-board[data-theme=pixel],canvas[data-theme=pixel]{background:
    linear-gradient(#243356 1px,transparent 1px) 0 0 / var(--cell),
    linear-gradient(90deg,#243356 1px,transparent 1px) 0 0 / var(--cell),#101933;
    border-radius:0;image-rendering:pixelated}
  #mg-board[data-theme=retro],canvas[data-theme=retro]{background:
    linear-gradient(${lcd.grid}99 1px,transparent 1px) 0 0 / var(--cell),
    linear-gradient(90deg,${lcd.grid}99 1px,transparent 1px) 0 0 / var(--cell),${lcd.screen};
    border-radius:3px;image-rendering:pixelated}
  canvas[data-theme=neon]{background:
    radial-gradient(circle,#f5b46420 .75px,transparent 1px) 0 0 / 5px 5px,#161614;
    box-shadow:inset 0 0 0 1px #454039}
  canvas[data-theme=minimal]{background:#f4f1e9;box-shadow:inset 0 0 0 1px #564c3f24}
  #mg-board[data-theme=pixel] + #mg-status{color:var(--accent);background:#101933;border:2px solid;
    border-radius:0;box-shadow:3px 3px #080e21;font:bold 14px Consolas,monospace;letter-spacing:1px}
  #mg-board[data-theme=retro] + #mg-status{color:var(--ink);background:var(--accent);border:2px solid var(--ink);
    border-radius:0;box-shadow:3px 3px #16201b66;font:bold 14px monospace;letter-spacing:1px}
  #mg-board[data-theme=classic] + #mg-status{color:#30291f;background:#fcf5e4;border:1px solid #b99c70}
  #mg-board[data-theme=neon] + #mg-status{color:#ffbc70;background:#201e1b;border:1px solid #85613c;
    border-radius:6px;box-shadow:0 2px 5px #0004}
  #mg-board[data-theme=minimal] + #mg-status{color:#344a50;background:#fffdf9;border:1px solid #d8d6cf;border-radius:8px}

  article:has(>canvas[data-theme=pixel]){
    background:#23345e;border-radius:0;box-shadow:inset 2px 2px #3e5588,inset -2px -2px #0b1330;
    --title:#fff7db;--detail:#d5dff7;--record:#ffcf55}
  #mg-lobby article[data-selected=true]:has(>canvas[data-theme=pixel]){
    background:#2a4074;box-shadow:inset 4px 0 #ffcf55,inset -2px -2px #0b1330}
  article:has(>canvas[data-theme=pixel]) .mg-stats b{font-family:Consolas,monospace}
  article:has(>canvas[data-theme=retro]){
    background:linear-gradient(${lcd.grid}30 1px,transparent 1px) 0 0 / 16px 16px,
      linear-gradient(90deg,${lcd.grid}30 1px,transparent 1px) 0 0 / 16px 16px,${lcd.light};
    border-radius:0;box-shadow:inset 2px 2px #e4ebd280,inset -3px -3px #56634f80;
    --title:${lcd.ink};--detail:${lcd.muted};--record:${lcd.ink}}
  article:has(>canvas[data-theme=classic]){
    background:#fcf5e4;border-radius:18px;box-shadow:inset 0 0 0 1px #cbb896,0 1px 2px #62432214;
    --title:#342b22;--detail:#615444;--record:#30563f}
  #mg-lobby article[data-selected=true]:has(>canvas[data-theme=classic]){
    background:#355844;box-shadow:inset 0 0 0 1px #284634;
    --title:#fff9ed;--detail:#ede9d8;--record:#ffdfa3;outline-color:#355844}
  article:has(>canvas[data-theme=neon]){
    background:#2d2d2b;border-radius:8px;box-shadow:inset 0 0 0 1px #45443f;
    --title:#f7f1e6;--detail:#cbc5ba;--record:#ffb562}
  #mg-lobby article[data-selected=true]:has(>canvas[data-theme=neon]){
    background:#373029;box-shadow:inset 0 0 0 1px #825d36}
  article:has(>canvas[data-theme=minimal]){
    background:#fffdf9;border-radius:10px;box-shadow:inset 0 0 0 1px #d8d6cf;
    --title:#344a50;--detail:#56676b;--record:#405c62}
  article :is(.mg-stats,p){color:var(--detail)}
  article .mg-stats>b{color:var(--title)}
  article .mg-stats span b{color:var(--record)}
  article:has(>canvas[data-theme=retro]) .mg-stats b{font-family:Consolas,monospace}
  article:has(>canvas[data-theme=neon]) .mg-stats span b{text-shadow:0 0 4px #ed8a253d}

  section:has(#mg-board[data-theme=pixel]){
    --card:#172445;--secondary:#2b4071;--border:#526b9c;--foreground:#fff7df;--muted-foreground:#c7d5f3;
    --heading:#fff3bf;--accent:#ffcf55;--ink:#171b34;--radius:0px;--rail:#394f7a;--edge:#101933;
    --thumb:#ffe091;--off-dot:#c7d5f3;--thumb-shadow:inset 2px 2px #ffffff66,inset -2px -2px #672b2244;
    background-image:linear-gradient(#526b9c19 1px,transparent 1px),linear-gradient(90deg,#526b9c19 1px,transparent 1px);
    background-size:16px 16px}
  section:has(#mg-board[data-theme=pixel]) :is(.mg-actions,#mg-levels,#mg-title,#mg-score,#mg-best,#mg-close){
    font-family:Consolas,monospace;font-weight:700}
  section:has(#mg-board[data-theme=pixel]) #mg-title{color:var(--accent);text-shadow:2px 2px #8c3f32}
  section:has(#mg-board[data-theme=pixel]) #mg-themes button{border-radius:0}
  section:has(#mg-board[data-theme=pixel]) #mg-levels{background:#101933;color:var(--heading);border-radius:0;--idle:var(--secondary)}
  section:has(#mg-board[data-theme=pixel]) :is(.mg-actions,#mg-levels) button{
    box-shadow:inset 2px 2px #ffffff38,inset -2px -3px #0a102455}
  section:has(#mg-board[data-theme=pixel]) :is(#mg-action,#mg-levels button[aria-pressed=true]){
    box-shadow:inset 2px 2px #ffec9c,inset -2px -3px #c57533}
  #mg-board[data-theme=pixel] ~ .mg-actions{background:var(--card);color:var(--heading);border:2px solid var(--border);
    border-radius:0;box-shadow:3px 3px #080e21;--key:var(--secondary)}
  section:has(#mg-board[data-theme=retro]){
    --card:${lcd.screen};--secondary:${lcd.light};--border:${lcd.edge};--foreground:${lcd.ink};--muted-foreground:${lcd.muted};
    --heading:${lcd.ink};--accent:${lcd.ink};--ink:${lcd.light};--radius:0px;--rail:${lcd.well};--edge:${lcd.ink};
    background-image:linear-gradient(${lcd.grid}33 1px,transparent 1px),linear-gradient(90deg,${lcd.grid}33 1px,transparent 1px);
    background-size:16px 16px;
    --off-dot:${lcd.ink};--thumb:${lcd.light};color-scheme:light;
    --thumb-shadow:inset 2px 2px #e4ebd244,inset -2px -2px #16201b55}
  section:has(#mg-board[data-theme=classic]){
    --card:#eadec5;--secondary:#fcf5e4;--border:#b8a381;--foreground:#352c22;--muted-foreground:#60513e;
    --heading:#422e1f;--accent:#30563f;--ink:#fff9ed;--radius:20px;--rail:#cebd9e;--edge:#30563f;
    --off-dot:#594732;--thumb:#fff9ed;color-scheme:light}
  section:has(#mg-board[data-theme=neon]){
    --card:#20201e;--secondary:#343431;--border:#595750;--foreground:#f2eee4;--muted-foreground:#c4bfb5;
    --heading:#fff5e6;--accent:#ffb562;--ink:#251d16;--radius:4px;--rail:#494842;--edge:#251d16;
    --off-dot:#e0dbce;--thumb-shadow:inset 0 1px #fff6,0 1px 2px #0004}
  section:has(#mg-board[data-theme=minimal]){
    --card:#f6f4ee;--secondary:#e9e6de;--border:#cdc9bf;--foreground:#293f45;--muted-foreground:#526369;
    --heading:#344a50;--accent:#405c62;--ink:#fffdf9;--radius:6px;--rail:#d8d6cf;--edge:#405c62;
    --off-dot:#405c62;--thumb:#fffdf9;color-scheme:light}
  section{--primary:var(--accent);color:var(--foreground);color-scheme:dark}
  #mg-title{color:var(--heading)}
  #mg-controls .mg-stats b,#mg-themes button[aria-pressed=true]{color:var(--accent)}
  section:has(#mg-board[data-theme=retro]) :is(.mg-actions,#mg-levels,#mg-speed,#mg-auto,#mg-title,#mg-score,#mg-best){
    font-family:Consolas,monospace}
  section:has(#mg-board[data-theme=retro]) #mg-title{font-weight:700;text-shadow:1px 1px ${lcd.light}}
  section:has(#mg-board[data-theme=retro]) #mg-auto-badge{color:var(--ink);background:var(--accent)}
  section:has(#mg-board[data-theme=classic]) #mg-auto-badge{background:#355844}
  section:has(#mg-board[data-theme=neon]) :is(#mg-score,#mg-best){text-shadow:0 0 5px #ed8a2544}
  .mg-actions #mg-action,#mg-levels button[aria-pressed=true]{background:var(--accent);color:var(--ink);border-radius:var(--radius)}
  section:has(#mg-board[data-theme=retro]) .mg-actions button,
  section:has(#mg-board[data-theme=retro]) #mg-levels button{font-weight:700;
    box-shadow:inset 2px 2px #e4ebd240,inset -2px -3px #16201b55}
  section:has(#mg-board[data-theme=neon]) .mg-actions #mg-action,
  section:has(#mg-board[data-theme=neon]) #mg-levels button[aria-pressed=true]{
    box-shadow:inset 0 1px #ffe2b2,inset 0 -2px #b76c2f,0 1px 2px #0005}

  section:has(#mg-board[data-theme=retro]) #mg-levels{background:var(--rail);color:var(--heading);border-radius:0;--idle:var(--secondary)}
  section:has(#mg-board[data-theme=classic]) #mg-levels{background:#d9c8aa;color:#443524;border-radius:20px;--idle:#f5ead4}
  section:has(#mg-board[data-theme=neon]) #mg-levels{background:#161614;color:#eee8da;border-radius:7px;--idle:#343431}
  section:has(#mg-board[data-theme=minimal]) #mg-levels{background:#ebe8e0;color:#344a50;border-radius:9px;--idle:transparent}
  #mg-levels button[aria-pressed=false]{background:var(--idle);color:inherit;border-radius:var(--radius)}
  #mg-levels button:hover,#mg-levels button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}

  #mg-board[data-theme=retro] ~ .mg-actions{background:var(--card);color:var(--heading);border:2px solid;
    border-radius:0;box-shadow:3px 3px #16201b66;--key:var(--secondary)}
  #mg-board[data-theme=classic] ~ .mg-actions{background:#fcf5e4;color:#423223;border:1px solid #b99c70;
    border-radius:24px;--key:#eadec5}
  #mg-board[data-theme=neon] ~ .mg-actions{background:#201e1b;color:#f7f1e6;border:1px solid #85613c;
    border-radius:8px;box-shadow:0 3px 8px #0005;--key:#393734}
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
  if (theme === 'pixel' || theme === 'retro') {
    const retro = theme === 'retro';
    // Snap edges to physical pixels even when a cell is a fractional CSS size.
    ctx.resetTransform();
    function block(left, top, w, h, color) {
      const px = Math.round(left * scale), py = Math.round(top * scale);
      ctx.fillStyle = color;
      ctx.fillRect(px, py, Math.round((left + w) * scale) - px, Math.round((top + h) * scale) - py);
    }
    for (const [i, cell] of cells.entries()) {
      const [cx, cy] = point(cell);
      if (retro) {
        block(cx - .44, cy - .44, .88, .88, lcd.ink);
        if (i) {
          block(cx - .33, cy - .33, .66, .66, lcd.screen);
          block(cx - .24, cy - .24, .48, .48, lcd.muted);
        }
      } else {
        block(cx - .44, cy - .44, .88, .88, i ? '#2e9459' : '#dd8933');
        block(cx - .44, cy - .44, .76, .72, i ? '#8be45a' : '#ffdb55');
        block(cx - .33, cy - .33, .24, .12, i ? '#d1ff92' : '#fff5b4');
      }
    }
    if (game.food !== -1) {
      const apple = ['....gg..','...bg...','.rr.rrr.','rwwrrrrr','rwrrrrrr','rrrrrrrd','.rrrrrd.','..rrdd..'];
      const palette = retro
        ? { g: lcd.muted, b: lcd.ink, r: lcd.ink, d: lcd.muted, w: lcd.light }
        : { g: '#8be45a', b: '#bf784f', r: '#ff485d', d: '#c4274d', w: '#fff5b4' };
      apple.forEach((row, j) => [...row].forEach((color, i) => {
        if (color !== '.') block(x - .5 + i / 8, y - .5 + j / 8, .125, .125, palette[color]);
      }));
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.translate(...point(cells[0]));
    ctx.rotate(angle);
    ctx.fillStyle = retro ? lcd.light : '#101933';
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
      ctx.shadowColor = '#ef583c99';
      ctx.shadowBlur = scale * .3;
      ctx.fillStyle = '#ef654c';
      ctx.fillRect(-.33, -.33, .66, .66);
      ctx.fillStyle = '#ffe6ba';
      ctx.fillRect(-.16, -.16, .32, .32);
      ctx.restore();
    } else if (minimal) {
      circle(x, y, .42, '#bd553c');
      circle(x, y, .18, '#f7f4ec');
    } else {
      circle(x, y, .43, '#762e24');
      circle(x, y, .395, '#e86547');
      circle(x - .12, y - .14, .09, '#ffe2b2');
      ctx.fillStyle = '#c4ca75';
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
    ctx.shadowColor = '#e4863099';
    ctx.shadowBlur = scale * .24;
    ctx.strokeStyle = '#da792d';
    ctx.lineWidth = .72;
    ctx.lineJoin = 'bevel';
  } else {
    ctx.strokeStyle = '#c1d194';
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
    ctx.strokeStyle = '#ffca78';
    ctx.stroke();
  }
  ctx.translate(...head);
  ctx.rotate(angle);
  if (neon) {
    ctx.fillStyle = '#ffe5a6';
    ctx.beginPath();
    ctx.moveTo(.5, 0);
    ctx.lineTo(0, .46);
    ctx.lineTo(-.44, .36);
    ctx.lineTo(-.44, -.36);
    ctx.lineTo(0, -.46);
    ctx.fill();
    ctx.fillStyle = '#372619';
    ctx.fillRect(-.06, -.22, .16, .44);
  } else if (minimal) {
    circle(0, 0, .45, '#364e56');
    circle(.17, 0, .115, '#fffdf7');
  } else {
    ctx.fillStyle = '#f2e7b7';
    ctx.beginPath();
    ctx.roundRect(-.48, -.46, .96, .92, .34);
    ctx.fill();
    for (const eye of [-.21, .21]) circle(.16, eye, .092, '#263d2b');
  }
  ctx.restore();
}
