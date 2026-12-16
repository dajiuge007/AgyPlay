// Verify the local debugger and select eligible Antigravity windows.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export function selectPages(list, port) {
  return list.filter(t => {
    const url = URL.parse(t.url);
    return t.type === 'page' && /^[A-F0-9]{32}$/i.test(t.id)
      && t.webSocketDebuggerUrl === 'ws://127.0.0.1:' + port + '/devtools/page/' + t.id
      && url?.protocol === 'http:' && url.hostname === '127.0.0.1' && url.port
      && !url.username && !url.password && /^\/(?:c\/[\w-]+\/?)?$/.test(url.pathname)
      && /(?:^| - )Antigravity(?: \([^)]+\))?$/.test(t.title);
  }).map(t => ({ endpoint: t.webSocketDebuggerUrl, origin: new URL(t.url).origin }));
}

export async function discover() {
  const file = join(process.env.APPDATA, 'Antigravity', 'DevToolsActivePort');
  const [port, browser] = (await readFile(file, 'utf8')).trim().split(/\r?\n/);
  if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535 ||
      !/^\/devtools\/browser\/[a-f0-9-]{36}$/i.test(browser)) throw Error('Invalid DevToolsActivePort');
  async function request(which) {
    const response = await fetch('http://127.0.0.1:' + port + '/json/' + which,
      { redirect: 'error', signal: AbortSignal.timeout(2500) });
    if (!response.ok) throw Error('CDP unavailable');
    return response.json();
  }
  const version = await request('version');
  if (!/\bAntigravity\/\d+.* Electron\/\d+/.test(version['User-Agent']) ||
      version.webSocketDebuggerUrl !== 'ws://127.0.0.1:' + port + browser) {
    throw Error('Not Antigravity Desktop');
  }
  return selectPages(await request('list'), port);
}

export async function connect({ endpoint, origin }, onSave) {
  if (!/^ws:\/\/127\.0\.0\.1:\d{1,5}\/devtools\/page\/[a-f0-9]{32}$/i.test(endpoint)
      || !/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(origin)) throw Error('Untrusted target');
  const ws = new WebSocket(endpoint);
  const pending = new Map();
  let seq = 0;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { reject(Error('CDP connect timeout')); ws.close(); }, 4000);
    ws.onopen = () => { clearTimeout(timer); resolve(); };
    ws.onerror = ws.onclose = () => {
      clearTimeout(timer);
      reject(Error('CDP disconnected'));
      for (const task of pending.values()) task.finish(Error('CDP disconnected'));
    };
    ws.onmessage = ({ data }) => {
      let reply;
      try { reply = JSON.parse(data); } catch { return; }
      if (reply.method === 'Runtime.bindingCalled' && reply.params.name === '__ptmodMiniSave') {
        if (reply.params.payload.length < 100) {
          let value;
          try { value = JSON.parse(reply.params.payload); } catch { return; }
          onSave?.(value);
        }
        return;
      }
      const task = pending.get(reply.id);
      if (!task) return;
      const result = reply.result;
      if (reply.error || result?.exceptionDetails) task.finish(Error('CDP evaluation failed'));
      else task.finish(null, result?.result?.value);
    };
  });
  function send(method, params) {
    return new Promise((resolve, reject) => {
      if (ws.readyState !== WebSocket.OPEN) return reject(Error('Socket closed'));
      const id = ++seq;
      const timer = setTimeout(() => finish(Error('CDP timeout')), 5000);
      function finish(error, value) {
        clearTimeout(timer);
        pending.delete(id);
        if (error) reject(error);
        else resolve(value);
      }
      pending.set(id, { finish });
      try {
        ws.send(JSON.stringify({ id, method, params }));
      } catch (error) { finish(error); }
    });
  }
  if (onSave) {
    try {
      await send('Runtime.addBinding', { name: '__ptmodMiniSave' });
    } catch (error) { ws.close(); throw error; }
  }
  return {
    close: () => ws.close(),
    evaluate(code) {
      const expression = 'location.origin===' + JSON.stringify(origin)
        + ' && navigator.userAgent.includes(" Antigravity/") && (' + code + ')';
      return send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    }
  };
}
