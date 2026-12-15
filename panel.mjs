import { themes, themeStyles, drawBoard } from './themes.mjs';
import { shortcuts } from './shortcuts.mjs';
import { messages } from './i18n.mjs';
import { moveInterval } from './speed.mjs';

export function panel(root, close, games, data, save, changeLanguage) {
  const slowest = 300, fastest = 80;
  root.innerHTML = `
    <style>
      :host{all:initial;color:var(--foreground,#151821);font:14px/1.45 "Segoe UI",sans-serif}
      *{box-sizing:border-box}
      section{background:var(--card,#fff);padding:16px}
      header,article{display:flex;align-items:center;gap:12px}
      header{justify-content:space-between;font-size:17px;font-weight:600;margin-bottom:14px}
      #mg-language{margin-left:auto;min-width:0;max-width:50%;font:400 12px/1.4 "Segoe UI",sans-serif;
        color:var(--foreground,#18181b);background:var(--secondary,#eee);border:0;border-radius:8px;
        padding:5px 6px;cursor:pointer}
      #mg-language option{background:var(--card,#fff);color:var(--foreground,#18181b)}
      article{background:var(--secondary,#f4f5f7);border-radius:14px;padding:14px;cursor:pointer}
      article canvas{width:54px;height:54px;flex:none;border-radius:14px}
      b{font-size:16px}
      p{margin:3px 0 0;font-size:13px;color:var(--muted-foreground,#777)}
      button{font:inherit;color:inherit;cursor:pointer;border:0;border-radius:10px;background:transparent}
      button:hover{background:var(--secondary,#eee)}
      #mg-close{width:28px;height:28px;font-size:20px;line-height:1}
      button:focus-visible,select:focus-visible{outline:2px solid var(--primary,#287acf);outline-offset:2px}
      #mg-levels,.mg-actions,.mg-stats{display:flex;gap:6px;align-items:center}
      #mg-levels{background:var(--secondary,#eee);padding:3px;border-radius:12px;margin:10px 0 6px}
      #mg-levels button{flex:1;padding:5px;color:var(--muted-foreground,#71717a);font-size:13px}
      #mg-levels button[aria-pressed=true]{color:inherit;background:var(--card,#fff);box-shadow:0 1px 4px #0001;font-weight:600}
      .mg-actions button{padding:10px 12px;font-weight:600}
      #mg-action{flex:1;background:var(--primary,#2F75C3);color:var(--primary-foreground,white)}
      #mg-action:hover{filter:brightness(1.1)}
      .mg-stats{justify-content:space-between;margin-bottom:10px;color:var(--muted-foreground,#777);font-size:12px}
      article>div{flex:1;min-width:0}
      article .mg-stats{margin-bottom:0;flex-wrap:wrap}
      .mg-stats b{color:var(--foreground,#18181b);font-variant-numeric:tabular-nums}
      section:has(#mg-controls:not([hidden])){padding:0 6px 6px}
      section:has(#mg-controls:not([hidden]))> :not(#mg-controls){display:none}
      #mg-controls{width:min(100%,max(180px,calc(var(--mg-space) - 48px)));margin:auto;user-select:none}
      #mg-controls .mg-stats{height:40px;margin:0;padding:0 8px;font-size:13px}
      #mg-controls .mg-stats>span{display:flex;align-items:center;gap:6px}
      #mg-auto-badge{padding:3px;border-radius:50%;
        color:#facc15;background:color-mix(in srgb,var(--primary,#287acf) 11%,transparent)}
      #mg-auto-badge svg{display:block;pointer-events:none}
      .mg-stage{position:relative;width:100%;aspect-ratio:1;container-type:inline-size}
      canvas{display:block;width:100%;border-radius:8px;--cell:12.5% 25%}
      #mg-board{aspect-ratio:1;outline:0;border-radius:14px;--cell:5% 5%}
      #mg-status{position:absolute;top:44%;left:50%;transform:translate(-50%,-50%);white-space:nowrap;
        color:white;background:#0a1e20ee;padding:6px 14px;border-radius:18px;pointer-events:none;font-size:15px}
      #mg-status[hidden]~.mg-actions{display:none}
      .mg-stage .mg-actions{position:absolute;left:50%;top:calc(44% + 32px);transform:translateX(-50%);
        padding:5px;border-radius:14px;white-space:nowrap;background:var(--card,#fff);color:var(--foreground,#151821);
        box-shadow:0 4px 20px #0003;width:max-content;max-width:100%;flex-wrap:wrap;justify-content:center}
      .mg-stage .mg-actions button{padding:8px 10px}
      @container (max-width:240px){
        .mg-stage .mg-actions button{padding:6px 5px;font-size:12px}
        #mg-status{padding:5px 8px}
      }
      .mg-hint{font-size:12px;text-align:center;margin-top:10px}
      #mg-toggle{display:flex;gap:5px;align-items:center;width:100%;padding:7px 6px;margin-bottom:5px;
        font-size:12px;color:var(--muted-foreground,#71717a);font-variant-numeric:tabular-nums}
      #mg-toggle::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;
        transform:rotate(225deg);margin:3px 3px 0 4px}
      #mg-toggle[aria-expanded=true]::after{transform:rotate(45deg);margin-top:-3px}
      #mg-mode{font-weight:600;color:var(--foreground,#18181b);margin-right:auto}
      #mg-settings{padding:4px 0 10px}
      #mg-themes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
      #mg-themes button{border:1px solid var(--border,#ddd);padding:4px 4px 3px;font-size:12px}
      #mg-themes button[aria-pressed=true]{border-color:var(--primary,#287acf);
        background:color-mix(in srgb,var(--primary,#287acf) 9%,transparent);font-weight:600}
      #mg-themes canvas{margin-bottom:3px;pointer-events:none}
      .mg-slider{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--muted-foreground,#71717a);margin-top:10px}
      #mg-speed{flex:1;min-width:0;cursor:pointer;accent-color:var(--primary,#287acf);margin:0}
      .mg-auto{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px;cursor:pointer}
      #mg-base{margin-left:auto;color:var(--muted-foreground,#71717a);font-size:12px}
      #mg-auto{appearance:none;flex:none;width:32px;height:18px;margin:0;padding:3px;cursor:pointer;
        border-radius:10px;background:var(--muted-foreground,#777)}
      #mg-auto::before{content:'';display:block;width:12px;height:12px;border-radius:50%;background:white}
      #mg-auto:checked{background:var(--primary,#287acf)}
      #mg-auto:checked::before{transform:translateX(14px)}
      ${themeStyles}
    </style>
    <section role="dialog" aria-labelledby="mg-title">
      <header>
        <span id="mg-title" data-label="title"></span>
        <select id="mg-language">
          <option value="auto" data-label="auto"></option>
          <option value="zh" lang="zh">中文</option>
          <option value="en" lang="en">English</option>
        </select>
        <button id="mg-close">×</button>
      </header>
      <div id="mg-lobby"></div>
      <div id="mg-controls" role="group" hidden>
        <div class="mg-stats">
          <span><span data-label="score"></span><b id="mg-score">0</b>
            <span id="mg-auto-badge" role="img" hidden>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M14 2 4 14h7l-1 8 10-12h-7z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              </svg>
            </span>
          </span>
          <span><span data-label="best"></span> <b id="mg-best">0</b></span>
        </div>
        <div class="mg-stage">
          <canvas id="mg-board" tabindex="0" width="400" height="400"></canvas>
          <span id="mg-status" role="status"></span>
        </div>
      </div>
      <p class="mg-hint" id="mg-hint"></p>
      <div id="mg-levels" role="group"><button></button><button></button><button></button></div>
      <div id="mg-settings" hidden>
        <div id="mg-themes" role="group"></div>
        <div class="mg-slider"><span data-label="slow"></span><input id="mg-speed" type="range" dir="ltr" min="0" max="${slowest - fastest}" step="10"><span data-label="fast"></span></div>
        <label class="mg-auto"><span data-label="autoSpeed" id="mg-auto-label"></span>
          <span id="mg-base"></span><input type="checkbox" role="switch" id="mg-auto" aria-labelledby="mg-auto-label">
        </label>
      </div>
      <button id="mg-toggle" aria-expanded="false" aria-controls="mg-settings">
        <span id="mg-mode"></span><span id="mg-rate"></span>
      </button>
      <div class="mg-actions"><button id="mg-action"></button><button id="mg-restart" data-label="restart" hidden></button><button id="mg-exit" data-label="exit" hidden></button></div>
    </section>`;
  const get = id => root.querySelector('#mg-' + id);
  get('close').onclick = close;
  const abort = new AbortController();
  const levels = [...get('levels').children];
  const slider = get('speed');
  const canvas = get('board');
  const controls = get('controls');
  const language = get('language');
  let active;

  language.onchange = () => {
    changeLanguage(language.value);
    (active ? canvas : get('action')).focus({ preventScroll: true });
  };
  function localize() {
    const lang = root.host.lang;
    const t = messages[lang];
    language.value = data.language;
    language.title = t.language;
    language.setAttribute('aria-label', t.language);
    for (const el of root.querySelectorAll('[data-label]')) el.textContent = t[el.dataset.label];
    get('close').setAttribute('aria-label', t.close);
    get('auto-badge').title = t.autoSpeedOn;
    get('auto-badge').setAttribute('aria-label', t.autoSpeedOn);
    get('close').title = t.close + ' (Esc)';
    get('toggle').title = t.options;
    get('levels').setAttribute('aria-label', t.difficulty);
    get('themes').setAttribute('aria-label', t.style);
    canvas.setAttribute('aria-label', t.board);
    controls.setAttribute('aria-label', t.snake);
    levels.forEach((btn, i) => { btn.textContent = t.levels[i]; });
    for (const btn of get('themes').children) {
      btn.title = themes[btn.value][lang];
      btn.lastElementChild.textContent = btn.title;
    }
    if (active) active.localize();
    else {
      get('action').textContent = t.start;
      get('hint').textContent = t.lobbyHint;
    }
    refresh();
  }
  function expand(open) {
    get('settings').hidden = !open;
    get('toggle').setAttribute('aria-expanded', open);
  }
  get('toggle').onclick = () => expand(get('settings').hidden);
  function showRate(growth) {
    const t = messages[root.host.lang];
    const interval = moveInterval(data, growth);
    get('rate').textContent = interval + ' ' + t.interval + ' · ' + Number((1000 / interval).toFixed(2)) + ' ' + t.rate;
  }
  function refresh() {
    const lang = root.host.lang;
    const t = messages[lang];
    levels.forEach((btn, index) => btn.setAttribute('aria-pressed', index === data.difficulty));
    slider.value = slowest - data.interval;
    const mode = t.levels[data.difficulty] ?? t.custom;
    get('mode').textContent = t.settings + ' · ' + themes[data.theme][lang] + ' / ' + mode;
    get('auto').checked = data.autoSpeed;
    get('auto-badge').hidden = !data.autoSpeed;
    get('base').textContent = data.autoSpeed ? t.baseSpeed + ' ' + data.interval + ' ' + t.interval : '';
    showRate(active?.growth ?? 0);
    slider.setAttribute('aria-label', data.autoSpeed ? t.baseSpeed : t.speed);
    slider.setAttribute('aria-valuetext', data.autoSpeed ? data.interval + ' ' + t.interval : get('rate').textContent);
    if (canvas.dataset.theme !== data.theme) {
      canvas.dataset.theme = data.theme;
      games.forEach((game, i) => game.icon(get('lobby').children[i].querySelector('canvas'), data.theme));
    }
    for (const btn of get('themes').children) btn.setAttribute('aria-pressed', btn.value === data.theme);
  }
  levels.forEach((btn, index) => {
    btn.onclick = () => { save({ difficulty: index }); refresh(); };
  });
  slider.oninput = () => { save({ difficulty: 'custom', interval: slowest - slider.valueAsNumber }); refresh(); };
  slider.onpointerup = () => (active ? canvas : get('action')).focus({ preventScroll: true });
  get('auto').onchange = event => {
    save({ autoSpeed: event.target.checked });
    refresh();
    (active ? canvas : get('action')).focus({ preventScroll: true });
  };
  for (const id of Object.keys(themes)) {
    const button = document.createElement('button');
    button.value = id;
    const preview = document.createElement('canvas');
    preview.width = 160;
    preview.height = 80;
    preview.dataset.theme = id;
    preview.setAttribute('aria-hidden', 'true');
    drawBoard(preview, { size: 8, body: [12,11,10,18,19,20], food: 14, heading: 1 }, id);
    button.append(preview, document.createElement('span'));
    button.onclick = () => {
      save({ theme: id });
      refresh();
      active?.draw();
    };
    get('themes').append(button);
  }
  shortcuts(root, () => active, get('action'), close, abort.signal);
  controls.onmousedown = event => {
    if (!event.target.closest('button')) event.preventDefault();
  };
  for (const game of games) {
    const card = document.createElement('article');
    card.innerHTML = '<canvas width="112" height="112" aria-hidden="true"></canvas><div><div class="mg-stats"><b></b></div><p></p></div>';
    card.querySelector('b').dataset.label = game.id;
    if (game.id === 'snake') {
      const best = document.createElement('span');
      best.innerHTML = '<span data-label="record"></span> <b id="mg-lobby-best"></b>';
      best.querySelector('b').textContent = data.best;
      card.querySelector('.mg-stats').append(best);
    }
    card.querySelector('p').dataset.label = 'description';
    get('lobby').append(card);
    const start = () => {
      if (active) return;
      expand(false);
      controls.hidden = get('exit').hidden = false;
      canvas.parentElement.append(get('action').parentElement);
      active = game.initialize(root, data, save, close, showRate);
    };
    card.onclick = start;
    if (card === get('lobby').firstElementChild) get('action').onclick = start;
  }
  localize();
  get('action').focus({ preventScroll: true });
  return {
    localize,
    destroy() { abort.abort(); active?.destroy(); root.replaceChildren(); }
  };
}
