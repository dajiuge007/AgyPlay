// Attach the gamepad button and track changes to the composer layout.
import { messages, resolveLanguage } from './i18n.mjs';

// Only the current turn's enabled response toolbar signals idle. Subagents
// can finish, and the composer can swap buttons, while the main task runs.
export function watchTask(anchor, complete) {
  const thread = anchor.closest('[data-testid="conversation-view"]');
  if (!thread) return;
  const route = location.pathname;
  const id = thread.dataset.cascadeId;
  const cancel = '[data-testid="input-cancel-button"]';
  let running = false, canceled = false;
  function check() {
    if (!thread.isConnected || !thread.contains(anchor) || location.pathname !== route ||
        thread.dataset.cascadeId !== id) {
      running = false;
      return;
    }
    if (anchor.querySelector(cancel)) {
      running = true;
      return;
    }
    if (!running) return;
    if (canceled) {
      running = canceled = false;
      return;
    }
    if (anchor.querySelector('[data-testid="send-button-loading"],[data-testid="send-button-pending"]') ||
        !anchor.querySelector('[data-testid="send-button"],[data-testid="voice-start-button"]')) return;
    const turn = thread.querySelector('[data-turn-content="latest"]');
    const toolbar = turn?.querySelector('[data-testid="cascade-system-message-toolbar"]');
    if (!toolbar || toolbar.closest('fieldset[disabled]')) return;
    running = false;
    if (turn.querySelector('[data-testid="agent-response"]') &&
        !turn.querySelector('[data-testid="planner-response-debug-error"]')) complete();
  }
  function onCancel(event) {
    if (event.target.closest(cancel)) canceled = true;
  }
  const observer = new MutationObserver(check);
  observer.observe(thread, { childList: true, subtree: true, attributeFilter: ['disabled', 'data-testid', 'data-turn-content'] });
  anchor.addEventListener('click', onCancel, true);
  check();
  return () => {
    observer.disconnect();
    anchor.removeEventListener('click', onCancel, true);
  };
}

export function mount(panel, games, data, save) {
  const key = '__ptmodMiniGames';
  window[key]?.stop();
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const entry = document.createElement('ptmod-mini-games');
  entry.className = 'ptmod-mini-games no-focus-agent-input';
  entry.style.cssText = 'position:absolute;z-index:2;width:28px;height:28px;display:none';
  const icon = entry.attachShadow({ mode: 'open' });
  icon.innerHTML = `<style>
    button{display:grid;place-items:center;padding:0;width:100%;height:100%;background:transparent;
      color:var(--secondary-foreground,#52525b);cursor:pointer;border:0;border-radius:50%}
    button:hover,button[aria-expanded=true]{background:var(--secondary,#eee);color:var(--foreground,#111)}
    button:focus-visible{outline:2px solid var(--primary,#287acf)}
  </style>
  <button type="button" aria-haspopup="dialog" aria-expanded="false">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 5h8q4 0 5 5l1.3 7a2.5 2.5 0 0 1-4.3 2l-3-3H9l-3 3a2.5 2.5 0 0 1-4.3-2L3 10q1-5 5-5Z"/>
      <path d="M6 10.5h4M8 8.5v4M15 11.5h.1M18 9h.1"/>
    </svg>
  </button>`;
  const button = icon.querySelector('button');
  const popup = document.createElement('ptmod-mini-panel');
  const root = popup.attachShadow({ mode: 'open' });
  let editor, footer, model, right, anchor, view, previous, frame, lease, unwatch;
  let route = location.pathname;

  function syncLanguage(mode = data.language) {
    const lang = resolveLanguage(mode);
    if (data.language === mode && popup.lang === lang) return;
    data.language = mode;
    popup.lang = entry.lang = lang;
    button.title = messages[lang].title;
    button.setAttribute('aria-label', button.title);
    view?.localize();
  }
  function close(restore = true) {
    if (!view) return;
    unwatch?.();
    unwatch = null;
    const focused = document.activeElement === popup || document.activeElement === entry;
    view.destroy();
    view = null;
    popup.remove();
    button.setAttribute('aria-expanded', 'false');
    if (restore && focused) (previous?.isConnected && previous !== document.body ? previous : editor)?.focus({ preventScroll: true });
    previous = null;
  }
  function position() {
    if (!model?.isConnected || !right?.isConnected) return;
    const a = model.getBoundingClientRect();
    const b = right.getBoundingClientRect();
    const size = Math.round(a.height) || 28;
    const occupied = [...footer.querySelectorAll('button,[role="button"]')].some(control => {
      const box = control.getBoundingClientRect();
      return box.width && box.right > a.right + 4 && box.left < a.right + 8 + size;
    });
    if (!a.width || occupied || b.left - a.right < size + 10 || Math.abs(a.top - b.top) > 12) {
      entry.style.display = 'none';
      close(false);
      return;
    }
    entry.style.display = 'block';
    const parent = entry.offsetParent;
    if (!parent) return;
    const offset = parent.getBoundingClientRect();
    entry.style.left = (a.right + 6 - offset.left - parent.clientLeft + parent.scrollLeft) + 'px';
    entry.style.top = (a.top - offset.top - parent.clientTop + parent.scrollTop) + 'px';
    entry.style.width = entry.style.height = size + 'px';
    if (!popup.isConnected) return;
    const top = anchor.getBoundingClientRect().top;
    const width = Math.min(370, innerWidth - 24);
    const left = Math.max(12, Math.min(a.right + 6, innerWidth - width - 12));
    popup.style.cssText = 'position:fixed;z-index:2147483645;overflow:auto;border-radius:var(--mg-frame-radius);border:1px solid var(--mg-frame-color);box-shadow:var(--mg-frame-shadow);--mg-width:var(--mg-wide,' + width +
      'px);width:var(--mg-width);left:min(' + left + 'px,100vw - var(--mg-width) - 12px);bottom:' + (innerHeight - top + 10) + 'px;--mg-space:' + Math.max(0, top - 22) + 'px;max-height:var(--mg-space)';
  }
  function toggle() {
    if (view) return close();
    syncLanguage();
    previous ??= document.activeElement === entry ? editor : document.activeElement;
    document.body.append(popup);
    position();
    button.setAttribute('aria-expanded', 'true');
    view = panel(root, () => close(), games, data, save, language => {
      syncLanguage(language);
      save({ language });
    });
    unwatch = watchTask(anchor, view.taskFinished);
  }
  entry.addEventListener('pointerdown', e => {
    if (!view) previous = document.activeElement;
    e.stopPropagation();
  }, options);
  entry.addEventListener('mousedown', e => e.stopPropagation(), options);
  button.addEventListener('click', e => { e.stopPropagation(); toggle(); }, options);
  document.addEventListener('pointerdown', e => {
    if (view && !e.composedPath().includes(popup) && !e.composedPath().includes(entry)) close(false);
  }, { ...options, capture: true });

  const resize = new ResizeObserver(position);
  function reconcile() {
    frame = 0;
    const input = [...document.querySelectorAll(
      '[data-testid="agent-input-box"] [data-lexical-editor="true"], .surface-composer-card [contenteditable="true"][role="combobox"], [data-testid="agent-input-box"] [role="textbox"]'
    )].find(el => el.getBoundingClientRect().width && !el.closest('[role="dialog"],[data-testid="subagent-tab-conversation"],[data-testid="user-input-step"]'));
    const card = input?.closest('.surface-composer-card,[data-testid="agent-input-box"]');
    const picker = card?.querySelector('[data-testid="model-selector-trigger"],button[aria-label^="Select model"]');
    const mode = card?.querySelector('[data-testid="permissions-selector-trigger"],button[aria-label^="Agent permissions"],[data-testid="voice-start-button"],[data-testid="send-button"],[data-testid="input-cancel-button"]');
    let bar = picker?.closest('.agy-composer-footer,[role="toolbar"]');
    if (!bar && picker && mode) {
      bar = picker.parentElement;
      while (bar && bar !== card && !bar.contains(mode)) bar = bar.parentElement;
    }
    if (!bar || bar === card || !mode || !bar.contains(mode) || bar.contains(input)) {
      close(false);
      resize.disconnect();
      entry.remove();
      editor = footer = model = right = anchor = null;
      return;
    }
    let slot = picker;
    while (slot.parentElement !== bar) slot = slot.parentElement;
    if (route !== location.pathname || input !== editor || bar !== footer) close(false);
    route = location.pathname;
    if (input !== editor || bar !== footer || picker !== model || mode !== right) {
      editor = input;
      footer = bar;
      model = picker;
      right = mode;
      anchor = card.closest('[data-testid="agent-input-box"]') || card;
      resize.disconnect();
      for (const el of [model, right, footer, anchor]) resize.observe(el);
    }
    if (entry.parentNode !== bar || slot.nextElementSibling !== entry) bar.insertBefore(entry, slot.nextSibling);
    position();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(reconcile);
  }
  const observer = new MutationObserver(records => {
    if (records.some(r => r.target === document.documentElement)) syncLanguage();
    if (!entry.isConnected || !editor?.isConnected || !model?.isConnected || !right?.isConnected ||
        route !== location.pathname || records.some(r => footer?.contains(r.target) || r.target === anchor)) schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  observer.observe(document.documentElement, { attributeFilter: ['lang'] });
  window.addEventListener('resize', schedule, options);
  window.addEventListener('focus', schedule, options);
  window.addEventListener('popstate', schedule, options);
  document.addEventListener('visibilitychange', schedule, options);
  function stop() {
    clearTimeout(lease);
    observer.disconnect();
    resize.disconnect();
    abort.abort();
    cancelAnimationFrame(frame);
    close();
    entry.remove();
    delete window[key];
  }
  function heartbeat(best, language, scores, taskPause) {
    syncLanguage(language);
    if (typeof taskPause === 'boolean' && data.taskPause !== taskPause) {
      data.taskPause = taskPause;
      if (view) root.getElementById('mg-task-pause').checked = taskPause;
    }
    if (best > data.best) {
      data.best = best;
      const record = root.querySelector('#mg-lobby-best');
      if (record) record.textContent = best;
      if (view?.selected.id === 'snake') root.querySelector('#mg-best').textContent = best;
    }
    if (scores) {
      if (view) view.updateScores(scores);
      else for (const [id, game] of Object.entries(data.games)) game.best = Math.max(game.best, scores[id] ?? 0);
    }
    clearTimeout(lease);
    lease = setTimeout(() => { stop(); delete window.__ptmodMiniSave; }, 30000);
    if (!entry.isConnected || route !== location.pathname) schedule();
    return entry.isConnected && entry.style.display !== 'none' ? 'mounted' : 'waiting';
  }
  window[key] = { stop, heartbeat };
  reconcile();
  return heartbeat();
}
