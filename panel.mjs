export function panel(root, close, games, data, save) {
  root.innerHTML = `
    <style>
      :host{all:initial;color:var(--foreground,#151821);font:14px/1.45 "Segoe UI",sans-serif}
      *{box-sizing:border-box}
      section{background:var(--card,#fff);padding:16px}
      header,article{display:flex;align-items:center;gap:12px}
      header{justify-content:space-between;font-size:17px;font-weight:600;margin-bottom:14px}
      article{background:var(--secondary,#f4f5f7);border-radius:14px;padding:14px;cursor:pointer}
      svg{width:54px;flex:none;border-radius:14px}
      b{font-size:16px}
      p{margin:3px 0 0;font-size:13px;color:var(--muted-foreground,#777)}
      button{font:inherit;color:inherit;cursor:pointer;border:0;border-radius:10px;background:transparent}
      button:hover{background:var(--secondary,#eee)}
      #mg-close{width:28px;height:28px;font-size:20px;line-height:1}
      button:focus-visible{outline:2px solid var(--primary,#287acf);outline-offset:2px}
      #mg-levels,.mg-actions,.mg-stats{display:flex;gap:6px;align-items:center}
      #mg-levels{background:var(--secondary,#eee);padding:3px;border-radius:12px;margin:14px 0}
      #mg-levels button{flex:1;padding:5px;color:var(--muted-foreground,#71717a);font-size:13px}
      #mg-levels button:disabled{cursor:default}
      #mg-levels button[aria-pressed=true]{color:inherit;background:var(--card,#fff);box-shadow:0 1px 4px #0001;font-weight:600}
      .mg-actions button{padding:10px 12px;font-weight:600}
      #mg-action{flex:1;background:var(--primary,#2F75C3);color:var(--primary-foreground,white)}
      #mg-action:hover{filter:brightness(1.1)}
      .mg-stats{justify-content:space-between;margin-bottom:10px;color:var(--muted-foreground,#777);font-size:12px}
      .mg-stats b{color:var(--foreground,#18181b);font-variant-numeric:tabular-nums}
      .mg-stage{position:relative;margin:auto;width:min(100%,max(140px,100vh - 415px))}
      canvas{display:block;width:100%;aspect-ratio:1;outline:0;border-radius:14px;background:
        radial-gradient(circle,#c7ecd624 0.75px,transparent 1px) 0 0 / 5% 5%,
        linear-gradient(140deg,#163d36,#0b2526)}
      #mg-status{position:absolute;top:68%;left:50%;transform:translateX(-50%);white-space:nowrap;
        color:white;background:#0a1e20ee;padding:6px 14px;border-radius:18px;pointer-events:none}
      .mg-hint{font-size:12px;text-align:center;margin-top:10px}
    </style>
    <section role="dialog" aria-label="Mini Games">
      <header>Mini Games<button id="mg-close" aria-label="关闭" title="关闭 (Esc)">×</button></header>
      <div id="mg-lobby"></div>
      <div id="mg-controls" hidden>
        <div class="mg-stats"><b id="mg-name"></b><span>得分 <b id="mg-score">0</b></span><span>最高分 <b id="mg-best">0</b></span></div>
        <div class="mg-stage">
          <canvas id="mg-board" tabindex="0" width="400" height="400" aria-label="Snake 游戏区域"></canvas>
          <span id="mg-status" role="status"></span>
        </div>
        <p class="mg-hint">方向键 / WASD 转向　·　空格暂停或继续</p>
      </div>
      <div id="mg-levels" role="group" aria-label="难度"><button>简单</button><button>普通</button><button>困难</button></div>
      <div class="mg-actions"><button id="mg-action">开始游戏</button><button id="mg-restart" hidden>重新开始</button><button id="mg-exit" hidden>退出</button></div>
    </section>`;
  const get = id => root.querySelector('#mg-' + id);
  get('close').onclick = close;
  let destroy;
  for (const game of games) {
    const card = document.createElement('article');
    card.innerHTML = game.icon + '<div><b></b><p></p></div>';
    card.querySelector('b').textContent = game.name;
    card.querySelector('p').textContent = game.description;
    get('lobby').append(card);
    const start = () => {
      get('lobby').hidden = true;
      get('controls').hidden = get('exit').hidden = false;
      get('name').textContent = game.name;
      destroy = game.initialize(root, data, save, close);
    };
    card.onclick = start;
    if (card === get('lobby').firstElementChild) get('action').onclick = start;
  }
  function choose(index) {
    [...get('levels').children].forEach((button, i) => {
      button.setAttribute('aria-pressed', index === i);
      button.onclick = () => { save({ difficulty: i }); choose(i); };
    });
  }
  choose(data.difficulty);
  get('action').focus({ preventScroll: true });
  return () => { destroy?.(); root.replaceChildren(); };
}
