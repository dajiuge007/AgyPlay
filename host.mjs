// Run one host per user, reconnect to windows and persist game data.
import { createConnection, createServer } from 'node:net';
import { once } from 'node:events';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, lstatSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, discover } from './cdp.mjs';
import { loadSuite, mergeSuite, script } from './runtime.mjs';

const id = 'agy-powertools-mods-mini-games';
const directory = join(homedir(), '.gemini', 'antigravity', 'plugin_data', id);
const file = join(directory, 'snake.json');
const pipe = '\\\\.\\pipe\\' + id + '-' + createHash('sha256').update(directory).digest('hex').slice(0, 16);
const log = message => console.log(new Date().toLocaleTimeString(), message);
let data = loadSuite();

function checkStorage() {
  for (const path of [directory, file]) {
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (stat && (stat.isSymbolicLink() || (path === file && (!stat.isFile() || stat.nlink !== 1)))) {
      throw Error('Unsafe settings path');
    }
  }
}

let pendingWrite;
function flush() {
  clearTimeout(pendingWrite);
  pendingWrite = null;
  try {
    checkStorage();
    mkdirSync(directory, { recursive: true });
    writeFileSync(file, JSON.stringify(data) + '\n', { mode: 0o600 });
  } catch { log('Unable to write snake.json. Check the plugin data directory.'); }
}

function save(change) {
  const previous = JSON.stringify(data);
  mergeSuite(data, change);
  if (!pendingWrite && previous !== JSON.stringify(data)) pendingWrite = setTimeout(flush, 300);
}

async function start() {
  const clients = new Map();
  const shutdown = new AbortController();
  const stop = () => shutdown.abort();
  let stopRequest;
  const server = createServer(socket => {
    socket.on('error', () => {});
    socket.setTimeout(12000, () => socket.destroy());
    socket.once('data', request => {
      if (request.toString() !== 'stop' || stopRequest) return socket.end();
      stopRequest = socket;
      stop();
    });
  });
  server.on('error', e => {
    log(e.code === 'EADDRINUSE' ? 'Mini Games is already running.' : 'Cannot create control pipe.');
    if (e.code !== 'EADDRINUSE') process.exitCode = 1;
    stop();
  });
  server.listen(pipe);
  try { await once(server, 'listening'); } catch { return; }
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  try {
    checkStorage();
    const saved = JSON.parse(readFileSync(file, 'utf8'));
    data = loadSuite(saved);
    if (saved?.themeVersion == null && [data, ...Object.values(data.games)].some(game => game.theme === 'retro')) {
      flush();
    }
  } catch (e) { if (e.code !== 'ENOENT') log('Cannot load snake.json. Using defaults.'); }
  let status;
  async function remove(endpoint) {
    const client = clients.get(endpoint);
    if (!client) return;
    clients.delete(endpoint);
    try { await client.evaluate('window.__ptmodMiniGames?.stop(), delete window.__ptmodMiniSave'); }
    catch { log('Window disconnected. Stale controls expire automatically.'); }
    client.close();
  }
  while (!shutdown.signal.aborted) {
    let message;
    try {
      const pages = await discover();
      let mounted = 0;
      for (const endpoint of clients.keys()) {
        if (!pages.some(p => p.endpoint === endpoint)) await remove(endpoint);
      }
      for (const page of pages) {
        if (shutdown.signal.aborted) break;
        const key = page.endpoint;
        let client = clients.get(key);
        try {
          let state;
          if (client && client.origin === page.origin) {
            const scores = Object.fromEntries(Object.entries(data.games).map(([id, game]) => [id, game.best]));
            state = await client.evaluate('typeof window.__ptmodMiniSave === "function" && window.__ptmodMiniGames?.heartbeat(' + data.best + ',' + JSON.stringify(data.language) + ',' + JSON.stringify(scores) + ',' + data.taskPause + ')');
          }
          if (!state) {
            await remove(key);
            client = await connect(page, save);
            client.origin = page.origin;
            clients.set(key, client);
            state = await client.evaluate(script(data));
          }
          if (state === 'mounted') mounted++;
        } catch {
          await remove(key);
          log('CDP session interrupted. Retrying.');
        }
      }
      message = pages.length ? 'Mini Games ready in ' + mounted + '/' + pages.length + ' windows.'
        : 'Waiting for an Antigravity conversation window.';
    } catch {
      message = 'Waiting for CDP. Quit Antigravity (Ctrl+Q) when safe and run Start.ps1 -Launch.';
    }
    if (message !== status) log(status = message);
    await delay(2500, undefined, { signal: shutdown.signal }).catch(() => {});
  }
  await Promise.all([...clients.keys()].map(remove));
  if (pendingWrite) flush();
  stopRequest?.end('stopped');
  server.close();
  log('Mini Games stopped.');
}

if (process.argv[2] === 'stop') {
  const socket = createConnection(pipe, () => socket.write('stop'));
  socket.setTimeout(15000, () => socket.destroy(Error('Timeout')));
  let confirmed = false;
  socket.on('data', reply => {
    confirmed = reply.toString() === 'stopped';
    if (confirmed) log('Mini Games stopped.');
  });
  socket.on('end', () => {
    if (!confirmed) { log('Stop request was not acknowledged.'); process.exitCode = 1; }
  });
  socket.on('error', e => {
    if (e.code === 'ENOENT') log('Mini Games is not running.');
    else { log('Could not confirm shutdown: ' + (e.code || 'timeout')); process.exitCode = 1; }
  });
} else if (process.argv[2] === 'check') {
  const deadline = Date.now() + 15000;
  while (true) {
    try {
      await discover();
      log('Antigravity Desktop CDP verified.');
      break;
    } catch {
      if (Date.now() >= deadline) {
        log('No verified Antigravity Desktop CDP endpoint.');
        process.exitCode = 1;
        break;
      }
      await delay(500);
    }
  }
} else if (process.argv[2] === 'start') await start();
else { console.error('Usage: node host.mjs start|stop|check'); process.exitCode = 1; }
