import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const sessionSource = readFileSync(new URL('../src/utils/adminSession.ts', import.meta.url), 'utf8');
const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 };
const sessionUrl = 'data:text/javascript;base64,' + Buffer.from(ts.transpileModule(sessionSource, { compilerOptions }).outputText).toString('base64');
const sessions = await import(sessionUrl);

// Compile the actual client with a deterministic test URL. No production calls.
const source = readFileSync(new URL('../src/utils/api.ts', import.meta.url), 'utf8')
  .replace("import { getApiUrl } from './config';", "const getApiUrl = (endpoint: string) => 'https://example.test/api' + endpoint;")
  .replace(/import \{[^}]+\} from '\.\/publicSnapshot';/, 'const snapshotEnabled = false;')
  .replace("from './adminSession'", 'from ' + JSON.stringify(sessionUrl));
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { api } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

test('GET retries transient HTTP failures, never retries auth errors or writes, and aborts timeouts', async () => {
  const fetchOriginal = globalThis.fetch;
  const timeoutOriginal = globalThis.setTimeout;
  const storageOriginal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const windowOriginal = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const customEventOriginal = Object.getOwnPropertyDescriptor(globalThis, 'CustomEvent');
  if (!globalThis.CustomEvent) Object.defineProperty(globalThis, 'CustomEvent', { configurable: true, value: class extends globalThis.Event {} });
  const tokenStore = new Map([['adminToken', 'test-token']]);
  const events = new globalThis.EventTarget();
  let expired = 0;
  events.addEventListener('auth:expired', () => expired++);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => tokenStore.get(key) ?? null,
    setItem: (key, value) => tokenStore.set(key, value),
    removeItem: (key) => tokenStore.delete(key),
  } });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: events });
  // Shorten only this client's timeout/retry delays; fetch still respects abort.
  globalThis.setTimeout = (callback, ms, ...args) => timeoutOriginal(callback, Math.min(ms, 5), ...args);
  const json = (body, status = 200) => new globalThis.Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  });
  try {
    let calls = 0;
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      return ++calls === 1 ? json({ error: 'unavailable' }, 503) : json([{ name: 'Node.js' }]);
    };
    assert.deepEqual(await api.get('/skills'), { data: [{ name: 'Node.js' }] });
    assert.equal(calls, 2);

    calls = 0;
    globalThis.fetch = async () => { calls++; return json({ error: 'unauthorized' }, 401); };
    assert.equal((await api.get('/settings')).status, 401);
    assert.equal(calls, 1);
    assert.equal(expired, 1);
    assert.equal(tokenStore.has('adminToken'), false);

    // A late response for a previous session must not expire the current one.
    for (const request of [
      () => api.get('/skills'),
      () => api.put('/skills/test', {}),
      () => api.delete('/skills/test'),
    ]) {
      sessions.setAdminToken('old-token');
      let resolve;
      globalThis.fetch = (_url, options) => {
        assert.equal(options.headers.Authorization, 'Bearer old-token');
        return new Promise(done => { resolve = done; });
      };
      const pending = request();
      sessions.setAdminToken('new-token');
      resolve(json({ error: 'unauthorized' }, 401));
      assert.equal((await pending).status, 401);
      assert.equal(tokenStore.get('adminToken'), 'new-token');
      assert.equal(expired, 1);
    }

    sessions.setAdminToken(null);
    globalThis.fetch = async () => json({ error: 'unauthorized' }, 401);
    assert.equal((await api.post('/admin/login', {})).status, 401);
    assert.equal(expired, 1, 'anonymous login error is not session expiry');

    // The same JWT can be issued twice in one second; logout invalidates its epoch.
    sessions.setAdminToken('same-token');
    const staleRefresh = sessions.captureAdminSession();
    sessions.setAdminToken(null);
    assert.equal(sessions.replaceAdminToken(staleRefresh, 'refreshed-token'), false);
    assert.equal(tokenStore.has('adminToken'), false);
    sessions.setAdminToken('same-token');
    assert.equal(sessions.replaceAdminToken(staleRefresh, 'refreshed-token'), false);
    assert.equal(sessions.expireAdminSession(staleRefresh), false);
    assert.equal(sessions.replaceAdminToken(sessions.captureAdminSession(), 'refreshed-token'), true);
    assert.equal(tokenStore.get('adminToken'), 'refreshed-token');

    // Do not retry a previous session's GET with a newly signed-in account.
    calls = 0;
    globalThis.fetch = async () => {
      calls++;
      sessions.setAdminToken('another-token');
      return json({ error: 'unavailable' }, 503);
    };
    assert.equal((await api.get('/skills')).status, 503);
    assert.equal(calls, 1);

    for (const write of [
      () => api.post('/contact', { message: 'test' }),
      () => api.put('/learning/tasks/test', { status: 'completed' }),
      () => api.delete('/learning/tasks/test'),
    ]) {
      calls = 0;
      globalThis.fetch = async () => { calls++; return json({ error: 'unavailable' }, 503); };
      assert.equal((await write()).status, 503);
      assert.equal(calls, 1);
    }

    calls = 0;
    globalThis.fetch = async (_url, options) => {
      calls++;
      return new Promise((_resolve, reject) => {
        options.signal.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
      });
    };
    assert.equal((await api.get('/skills')).status, 408);
    assert.equal(calls, 2);
    calls = 0;
    const writeTimeout = await api.post('/contact', { message: 'test' });
    assert.equal(writeTimeout.status, 408);
    assert.match(writeTimeout.error, /Check whether/);
    assert.equal(calls, 1);

    calls = 0;
    globalThis.fetch = async () => { calls++; return json({ error: 'not found' }, 404); };
    assert.equal((await api.get('/missing')).status, 404);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = fetchOriginal;
    globalThis.setTimeout = timeoutOriginal;
    if (storageOriginal) Object.defineProperty(globalThis, 'localStorage', storageOriginal);
    else delete globalThis.localStorage;
    if (windowOriginal) Object.defineProperty(globalThis, 'window', windowOriginal);
    else delete globalThis.window;
    if (customEventOriginal) Object.defineProperty(globalThis, 'CustomEvent', customEventOriginal);
    else delete globalThis.CustomEvent;
  }
});
