import { themes, themeStyles, drawBoard } from './themes.mjs';
import { shortcuts } from './shortcuts.mjs';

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
      #mg-levels{background:var(--secondary,#eee);padding:3px;border-radius:12px;margin:10px 0 6px}
      #mg-levels button{flex:1;padding:5px;color:var(--muted-foreground,#71717a);font-size:13px}
      #mg-levels button[aria-pressed=true]{color:inherit;background:var(--card,#fff);box-shadow:0 1px 4px #0001;font-weight:600}
      .mg-actions button{padding:10px 12px;font-weight:600}
      #mg-action{flex:1;background:var(--primary,#2F75C3);color:var(--primary-foreground,white)}
      #mg-action:hover{filter:brightness(1.1)}
      .mg-stats{justify-content:space-between;margin-bottom:10px;color:var(--muted-foreground,#777);font-size:12px}
      .mg-stats b{color:var(--foreground,#18181b);font-variant-numeric:tabular-nums}
      .mg-stage{position:relative;margin:auto;width:min(100%,max(140px,100vh - 415px))}
      canvas{display:block;width:100%;border-radius:8px;--cell:12.5% 25%}
      #mg-board{aspect-ratio:1;outline:0;border-radius:14px;--cell:5% 5%}
      section:has(#mg-settings:not([hidden])) .mg-stage{width:min(100%,max(150px,100vh - 585px))}
      #mg-status{position:absolute;top:68%;left:50%;transform:translateX(-50%);white-space:nowrap;
        color:white;background:#0a1e20ee;padding:6px 14px;border-radius:18px;pointer-events:none}
      .mg-hint{font-size:12px;text-align:center;margin-top:10px}
      #mg-toggle{display:flex;gap:5px;align-items:center;width:100%;padding:7px 6px;margin-bottom:5px;
        font-size:12px;color:var(--muted-foreground,#71717a);font-variant-numeric:tabular-nums}
      #mg-toggle::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;
        transform:rotate(45deg);margin:-3px 3px 0 4px}
      #mg-toggle[aria-expanded=true]::after{transform:rotate(225deg);margin-top:3px}
      #mg-mode{font-weight:600;color:var(--foreground,#18181b);margin-right:auto}
      #mg-settings{padding:4px 0 10px}
      #mg-themes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
      #mg-themes button{border:1px solid var(--border,#ddd);padding:4px 4px 3px;font-size:12px}
      #mg-themes button[aria-pressed=true]{border-color:var(--primary,#287acf);
        background:color-mix(in srgb,var(--primary,#287acf) 9%,transparent);font-weight:600}
      #mg-themes canvas{margin-bottom:3px;pointer-events:none}
      .mg-slider{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--muted-foreground,#71717a);margin-top:10px}
      #mg-speed{flex:1;min-width:0;cursor:pointer;accent-color:var(--primary,#287acf);margin:0}
      ${themeStyles}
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
      </div>
      <p class="mg-hint" id="mg-hint">Enter / 空格 开始　·　Esc 关闭</p>
      <div id="mg-levels" role="group" aria-label="难度"><button>简单</button><button>普通</button><button>困难</button></div>
      <div id="mg-settings">
        <div id="mg-themes" role="group" aria-label="视觉风格"></div>
        <div class="mg-slider"><span>快</span><input id="mg-speed" type="range" aria-label="每格移动间隔" min="80" max="300" step="10"><span>慢</span></div>
      </div>
      <button id="mg-toggle" aria-expanded="true" aria-controls="mg-settings" title="游戏设置">
        <span id="mg-mode"></span><span id="mg-rate"></span>
      </button>
      <div class="mg-actions"><button id="mg-action">开始游戏</button><button id="mg-restart" hidden>重新开始</button><button id="mg-exit" hidden>退出</button></div>
    </section>`;
  const get = id => root.querySelector('#mg-' + id);
  get('close').onclick = close;
  const abort = new AbortController();
  const levels = [...get('levels').children];
  const slider = get('speed');
  const canvas = get('board');
  let active;

  function expand(open) {
    get('settings').hidden = !open;
    get('toggle').setAttribute('aria-expanded', open);
  }
  get('toggle').onclick = () => expand(get('settings').hidden);
  function refresh() {
    levels.forEach((btn, index) => btn.setAttribute('aria-pressed', index === data.difficulty));
    slider.value = data.interval;
    const mode = levels[data.difficulty]?.textContent ?? '自定义';
    get('mode').textContent = '设置 · ' + themes[data.theme].name + ' / ' + mode;
    get('rate').textContent = data.interval + ' ms/格 · ' + Number((1000 / data.interval).toFixed(2)) + ' 格/秒';
    slider.setAttribute('aria-valuetext', get('rate').textContent);
    canvas.dataset.theme = data.theme;
    for (const btn of get('themes').children) btn.setAttribute('aria-pressed', btn.value === data.theme);
  }
  levels.forEach((btn, index) => {
    btn.onclick = () => { save({ difficulty: index }); refresh(); };
  });
  slider.oninput = () => { save({ difficulty: 'custom', interval: slider.valueAsNumber }); refresh(); };
  slider.onpointerup = () => (active ? canvas : get('action')).focus({ preventScroll: true });
  for (const [id, theme] of Object.entries(themes)) {
    const button = document.createElement('button');
    button.value = id;
    button.title = theme.title + ' · ' + theme.name;
    const preview = document.createElement('canvas');
    preview.width = 160;
    preview.height = 80;
    preview.dataset.theme = id;
    preview.setAttribute('aria-hidden', 'true');
    drawBoard(preview, { size: 8, body: [12,11,10,18,19,20], food: 14, heading: 1 }, id);
    button.append(preview, theme.name);
    button.onclick = () => {
      save({ theme: id });
      refresh();
      active?.draw();
    };
    get('themes').append(button);
  }
  refresh();
  shortcuts(root, () => active, get('action'), close, abort.signal);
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
      expand(false);
      active = game.initialize(root, data, save, close);
    };
    card.onclick = start;
    if (card === get('lobby').firstElementChild) get('action').onclick = start;
  }
  get('action').focus({ preventScroll: true });
  return () => { abort.abort(); active?.destroy(); root.replaceChildren(); };
}
