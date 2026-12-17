// Render the lobby cards, score display and game-specific controls.
import { themes, themeStyles, drawBoard } from './themes.mjs';
import { shortcuts } from './shortcuts.mjs';
import { messages } from './i18n.mjs';
import { moveInterval } from './speed.mjs';

export function panel(root, manager, games, suite, changeLanguage) {
  const { save, close } = manager;
  let data = manager.settings(manager.selected);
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
      article{background:var(--secondary,#f4f5f7);border-radius:14px;padding:10px 11px;gap:10px;cursor:pointer}
      article canvas{width:44px;height:44px;flex:none;border-radius:14px}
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
      article .mg-stats{margin-bottom:0;flex-wrap:wrap;gap:3px}
      .mg-stats b{color:var(--foreground,#18181b);font-variant-numeric:tabular-nums}
      section:has(#mg-controls:not([hidden])){padding:0 6px 6px}
      section:has(#mg-controls:not([hidden]))> :is(header,#mg-lobby,#mg-hint),
      #mg-controls:not([hidden],.show-options)~ :is(#mg-levels,#mg-toggle){display:none}
      #mg-controls{width:min(100%,max(180px,calc(var(--mg-space) - 48px - var(--mg-options,0px))));margin:auto;user-select:none}
      #mg-controls.show-options{--mg-options:88px}
      #mg-controls.show-options:has(~ #mg-settings:not([hidden])){--mg-options:260px}
      #mg-controls .mg-stats{height:40px;margin:0;padding:0 3px;font-size:13px}
      #mg-controls .mg-stats>span{display:flex;align-items:center;gap:6px}
      #mg-auto-badge,#mg-sound-badge{padding:3px;border-radius:50%;
        background:color-mix(in srgb,var(--primary,#287acf) 11%,transparent)}
      #mg-auto-badge{color:#facc15}
      #mg-sound-badge{color:var(--accent)}
      #mg-auto-badge svg,#mg-sound-badge svg{display:block;pointer-events:none}
      .mg-stage{position:relative;width:100%;aspect-ratio:1;container-type:inline-size}
      canvas{display:block;width:100%;border-radius:8px;--cell:12.5% 25%}
      #mg-board{aspect-ratio:1;outline:0;border-radius:14px;--cell:5% 5%}
      #mg-status{position:absolute;top:44%;left:50%;transform:translate(-50%,-50%);white-space:nowrap;
        color:white;background:#0a1e20ee;padding:6px 14px;border-radius:18px;pointer-events:none;font-size:15px}
      #mg-status[hidden]~.mg-actions{display:none}
      #mg-task-notice{position:absolute;left:50%;bottom:calc(56% + 26px);transform:translateX(-50%);
        padding:5px 10px;white-space:nowrap;background:var(--accent);color:var(--ink);
        border-radius:var(--radius);font-size:13px;font-weight:600;pointer-events:none}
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
      #mg-themes{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
      #mg-themes button{border:1px solid var(--border,#ddd);padding:4px 4px 3px;font-size:12px}
      #mg-themes button[aria-pressed=true]{border-color:var(--primary,#287acf);
        background:color-mix(in srgb,var(--primary,#287acf) 9%,transparent);font-weight:600}
      #mg-themes canvas{margin-bottom:3px;pointer-events:none}
      .mg-slider{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--muted-foreground,#71717a);margin-top:10px}
      #mg-speed,.mg-auto input{--outline:color-mix(in srgb,var(--edge) 60%,var(--foreground,#151821))}
      #mg-speed{appearance:none;flex:1;min-width:0;height:16px;cursor:pointer;background:transparent;margin:0}
      #mg-speed::-webkit-slider-runnable-track{height:8px;border-radius:var(--radius);
        background:linear-gradient(to right,var(--accent) var(--fill),var(--rail) var(--fill));
        box-shadow:inset 0 0 0 1px var(--outline)}
      #mg-speed::-webkit-slider-thumb{appearance:none;width:16px;height:16px;margin-top:-4px;
        border:2px solid var(--edge);border-radius:var(--radius);background:var(--thumb,var(--accent));
        box-shadow:var(--thumb-shadow,0 1px 3px #0003)}
      #mg-speed:focus-visible,.mg-auto input:focus-visible{outline:2px solid var(--foreground,#151821);outline-offset:2px}
      .mg-auto{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px;cursor:pointer}
      #mg-base{margin-left:auto;color:var(--muted-foreground,#71717a);font-size:12px}
      #mg-sound,#mg-task-pause{margin-left:auto}
      .mg-auto input{appearance:none;flex:none;width:32px;height:18px;margin:0;padding:3px;cursor:pointer;
        border-radius:var(--radius);background:var(--rail);box-shadow:inset 0 0 0 1px var(--outline)}
      .mg-auto input::before{content:'';display:block;width:12px;height:12px;border-radius:var(--radius);background:var(--off-dot,#fff)}
      .mg-auto input:checked{background:var(--accent);box-shadow:inset 0 0 0 1px var(--outline),var(--thumb-shadow,0 0 transparent)}
      .mg-auto input:checked::before{transform:translateX(14px);background:var(--ink)}
      [hidden]{display:none!important}
      #mg-lobby{display:grid;gap:7px}
      #mg-lobby article::after{content:'';border:5px solid transparent;border-left:8px solid var(--record);margin-right:-4px}
      #mg-lobby article:hover,#mg-lobby article:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
      #mg-lobby article p{font-size:12px;margin-top:1px}
      #mg-lobby article .mg-stats span{font-size:11px}
      #mg-lobby article .mg-stats b{font-size:14px}
      #mg-lobby article .mg-stats>b{font-size:15px}
      #mg-home,#mg-pause,#mg-undo{font-size:13px;line-height:26px;min-width:26px;padding:0 5px;
        background:var(--secondary);color:var(--heading);border-radius:var(--radius)}
      #mg-home{font-size:18px}
      #mg-controls .mg-stats button:hover{background:var(--accent);color:var(--ink)}
      #mg-controls .mg-stats button:disabled{opacity:.5;cursor:default}
      #mg-lobby article[data-selected=true]{outline:1px solid var(--record);outline-offset:1px}
      #mg-controls .mg-stats>span:has(>#mg-pause[hidden]):has(>#mg-undo[hidden]){display:none}
      #mg-themes canvas.square{width:34px;height:34px;margin:0 auto 3px}
      #mg-instructions,#mg-details{font-size:12px;text-align:center;margin:6px 4px 0}
      #mg-instructions:empty,#mg-details:empty{display:none}
      #mg-details{color:var(--accent);font-weight:600;font-variant-numeric:tabular-nums}
      #mg-board{touch-action:none}
      #mg-controls[data-game=cascade]{width:min(100%,max(215px,calc((var(--mg-space) - 95px - var(--mg-options,0px))*17/21)))}
      #mg-controls[data-game=merge]{width:min(100%,max(200px,calc(var(--mg-space) - 92px - var(--mg-options,0px))))}
      #mg-controls[data-game=mines]{width:min(100%,max(200px,calc(var(--mg-space) - 106px - var(--mg-options,0px))))}
      :host([data-mg-wide]){--mg-wide:min(624px,100vw - 24px)}
      :host([data-mg-wide]) #mg-controls{width:min(100%,max(300px,calc((var(--mg-space) - 106px - var(--mg-options,0px))*30/16)))}
      #mg-controls[data-game=mines] #mg-details{white-space:pre-wrap}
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
          <button id="mg-home">←</button>
          <span><span data-label="score"></span><b id="mg-score">0</b>
            <span id="mg-auto-badge" role="img" hidden>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M14 2 4 14h7l-1 8 10-12h-7z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              </svg>
            </span>
            <span id="mg-sound-badge" role="img" hidden>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M2 8h5l6-5v18l-6-5H2z"/>
                <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </span>
          </span>
          <span><span data-label="best"></span> <b id="mg-best">0</b></span>
          <span><button id="mg-undo" hidden>↶</button><button id="mg-pause" hidden>Ⅱ</button></span>
        </div>
        <div class="mg-stage">
          <canvas id="mg-board" tabindex="0" width="400" height="400"></canvas>
          <span id="mg-status" role="status"></span>
          <span id="mg-task-notice" role="status" data-label="taskDone" hidden></span>
        </div>
        <p id="mg-details"></p>
        <p id="mg-instructions"></p>
      </div>
      <p class="mg-hint" id="mg-hint"></p>
      <div id="mg-levels" role="group"><button></button><button></button><button></button></div>
      <div id="mg-settings" hidden>
        <div id="mg-themes" role="group"></div>
        <div class="mg-slider"><span data-label="slow"></span><input id="mg-speed" type="range" dir="ltr" min="0" step="10"><span data-label="fast"></span></div>
        <label class="mg-auto"><span data-label="autoSpeed" id="mg-auto-label"></span>
          <span id="mg-base"></span><input type="checkbox" role="switch" id="mg-auto" aria-labelledby="mg-auto-label">
        </label>
        <label class="mg-auto" hidden><span data-label="clearSound"></span>
          <input type="checkbox" role="switch" id="mg-sound">
        </label>
        <label class="mg-auto"><span data-label="taskPause"></span>
          <input type="checkbox" role="switch" id="mg-task-pause">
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
  const cards = new Map();
  const home = get('home');
  home.onclick = manager.back;

  language.onchange = () => {
    changeLanguage(language.value);
    (manager.active ? canvas : get('action')).focus({ preventScroll: true });
  };
  function localize() {
    const lang = root.host.lang;
    const t = messages[lang];
    language.value = suite.language;
    for (const button of [home, get('exit')]) {
      button.title = t.back + ' (Esc)';
      button.setAttribute('aria-label', t.back);
    }
    language.title = t.language;
    language.setAttribute('aria-label', t.language);
    for (const el of root.querySelectorAll('[data-label]')) el.textContent = t[el.dataset.label];
    get('close').setAttribute('aria-label', t.close);
    get('auto-badge').title = t.autoSpeedOn;
    get('auto-badge').setAttribute('aria-label', t.autoSpeedOn);
    get('sound-badge').title = t.clearSoundOn;
    get('sound-badge').setAttribute('aria-label', t.clearSoundOn);
    get('close').title = t.close + ' (Esc)';
    get('toggle').title = t.options;
    get('levels').setAttribute('aria-label', t.difficulty);
    get('themes').setAttribute('aria-label', t.style);
    canvas.setAttribute('aria-label', t[manager.selected.name]);
    controls.setAttribute('aria-label', t[manager.selected.name]);
    levels.forEach((btn, i) => { btn.textContent = t.levels[i]; });
    for (const btn of get('themes').children) {
      btn.title = themes[btn.value][lang];
      btn.lastElementChild.textContent = btn.title;
    }
    if (manager.active) manager.active.localize();
    else {
      get('action').textContent = t.start + ' · ' + t[manager.selected.name];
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
    if (!manager.selected.speed) {
      get('rate').textContent = '';
      return;
    }
    const falling = manager.selected.id === 'cascade';
    const interval = falling ? manager.active?.delay ?? data.interval : moveInterval(data, growth);
    get('rate').textContent = interval + ' ' + (falling ? t.rowInterval : t.interval) + ' · ' +
      Number((1000 / interval).toFixed(2)) + ' ' + (falling ? t.rowRate : t.rate);
  }
  function refresh() {
    const lang = root.host.lang;
    const t = messages[lang];
    levels.forEach((btn, index) => btn.setAttribute('aria-pressed', index === data.difficulty));
    const selected = manager.selected;
    get('levels').hidden = !selected.levels;
    slider.parentElement.hidden = get('auto').parentElement.hidden = !selected.speed;
    get('sound').parentElement.hidden = !selected.playClear;
    get('sound').checked = data.clearSound === true;
    get('task-pause').checked = suite.taskPause;
    get('sound-badge').hidden = !selected.playClear || !data.clearSound;
    if (selected.speed) {
      slider.max = selected.speed.slowest - selected.speed.fastest;
      slider.value = selected.speed.slowest - data.interval;
      slider.style.setProperty('--fill', slider.valueAsNumber / slider.max * 100 + '%');
    }
    const mode = t.levels[data.difficulty] ?? t.custom;
    get('mode').textContent = t.settings + ' · ' + themes[data.theme][lang] + (selected.levels ? ' / ' + mode : '');
    get('auto').checked = data.autoSpeed;
    get('auto-badge').hidden = !data.autoSpeed;
    const falling = selected.id === 'cascade';
    const base = data.interval + ' ' + (falling ? t.rowInterval : t.interval);
    get('base').textContent = data.autoSpeed ? t.baseSpeed + ' ' + base : '';
    showRate(manager.active?.growth ?? 0);
    slider.setAttribute('aria-label', falling ? t.dropSpeed : data.autoSpeed ? t.baseSpeed : t.speed);
    slider.setAttribute('aria-valuetext', data.autoSpeed ? base : get('rate').textContent);
    if (canvas.dataset.theme !== data.theme) {
      root.host.dataset.mgTheme = data.theme;
      canvas.dataset.theme = data.theme;
      for (const [game, card] of cards) game.icon(card.querySelector('canvas'), data.theme);
    }
    if (get('themes').dataset.game !== selected.id) {
      get('themes').dataset.game = selected.id;
      for (const btn of get('themes').children) {
        const preview = btn.firstElementChild;
        const snake = selected.id === 'snake';
        preview.classList.toggle('square', !snake);
        preview.width = snake ? 160 : 96;
        preview.height = snake ? 80 : 96;
        if (snake) drawBoard(preview, { size: 8, body: [12,11,10,18,19,20], food: 14, heading: 1 }, btn.value);
        else selected.icon(preview, btn.value);
      }
    }
    for (const btn of get('themes').children) btn.setAttribute('aria-pressed', btn.value === data.theme);
  }
  levels.forEach((btn, index) => {
    btn.onclick = () => {
      save({ difficulty: index });
      refresh();
      manager.active?.draw();
      (manager.active ? canvas : get('action')).focus({ preventScroll: true });
    };
  });
  slider.oninput = () => {
    save({ difficulty: 'custom', interval: manager.selected.speed.slowest - slider.valueAsNumber });
    refresh();
  };
  slider.onpointerup = () => (manager.active ? canvas : get('action')).focus({ preventScroll: true });
  get('auto').onchange = event => {
    save({ autoSpeed: event.target.checked });
    refresh();
    (manager.active ? canvas : get('action')).focus({ preventScroll: true });
  };
  get('sound').onchange = event => {
    save({ clearSound: event.target.checked });
      refresh();
    (manager.active ? canvas : get('action')).focus({ preventScroll: true });
  };
  get('task-pause').onchange = event => {
    save({ taskPause: event.target.checked });
    (manager.active ? canvas : get('action')).focus({ preventScroll: true });
  };
  for (const id of Object.keys(themes)) {
    const button = document.createElement('button');
    button.value = id;
    const preview = document.createElement('canvas');
    preview.dataset.theme = id;
    preview.setAttribute('aria-hidden', 'true');
    button.append(preview, document.createElement('span'));
    button.onclick = () => {
      save({ theme: id });
      refresh();
      manager.active?.draw();
      (manager.active ? canvas : get('action')).focus({ preventScroll: true });
    };
    get('themes').append(button);
  }
  shortcuts(root, () => manager.active, get('action'), manager.back, abort.signal, manager);
  controls.onmousedown = event => {
    if (!event.target.closest('button')) event.preventDefault();
  };
  function select(game) {
    if (manager.active || game === manager.selected) return;
    manager.select(game);
    data = manager.settings(game);
    for (const [item, card] of cards) card.dataset.selected = item === game;
    localize();
  }
  function start() {
    if (manager.active) return;
    controls.dataset.game = manager.selected.id;
    controls.hidden = get('exit').hidden = false;
    canvas.parentElement.append(get('action').parentElement);
    manager.start(showRate, visible => {
      get('task-notice').hidden = true;
      controls.classList.toggle('show-options', visible);
      expand(false);
    });
    root.host.scrollTop = 0;
  }
  for (const game of games) {
    const card = document.createElement('article');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.dataset.selected = game === manager.selected;
    card.innerHTML = '<canvas width="112" height="112" aria-hidden="true"></canvas><div><div class="mg-stats"><b></b><span><span data-label="record"></span> <b></b></span></div><p></p></div>';
    card.querySelector('b').dataset.label = game.name;
    const best = card.querySelector('span b');
    best.id = game.id === 'snake' ? 'mg-lobby-best' : 'mg-record-' + game.id;
    best.textContent = manager.settings(game).best;
    card.querySelector('p').dataset.label = game.description;
    cards.set(game, card);
    get('lobby').append(card);
    card.onmousedown = event => event.preventDefault();
    card.onfocus = () => select(game);
    card.onclick = () => { select(game); start(); };
  }
  get('action').onclick = start;
  localize();
  get('action').focus({ preventScroll: true });
  return {
    localize,
    notifyTaskFinished() { get('task-notice').hidden = false; },
    focusCard(game) {
      select(game);
      cards.get(game).focus();
    },
    updateBest(game, value) {
      cards.get(game).querySelector('span b').textContent = value;
      if (game === manager.selected) get('best').textContent = value;
    },
    destroy() { abort.abort(); root.replaceChildren(); }
  };
}
