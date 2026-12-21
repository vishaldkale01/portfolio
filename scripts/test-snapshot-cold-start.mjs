import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import ts from 'typescript';

test('concurrent cold-start readers share storage and failed fallback while remote is pending', async () => {
  const originalFetch = globalThis.fetch;
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const win = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const event = Object.getOwnPropertyDescriptor(globalThis, 'CustomEvent');
  let reads = 0;
  let writes = 0;
  let resolveRemote;
  const calls = [];
  const snapshot = { schemaVersion: 1, revision: 1, generatedAt: '2026-01-01T00:00:00Z', projects: [], experience: [], skills: [], learning: { plans: [], phases: [], tasks: [], progress: [] } };
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem() { reads++; return null; }, setItem() { writes++; } } });
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new globalThis.EventTarget() });
    if (!globalThis.CustomEvent) Object.defineProperty(globalThis, 'CustomEvent', { configurable: true, value: class extends globalThis.Event {} });
    globalThis.fetch = async (url) => {
      calls.push(url);
      if (url === 'https://example.test/public.json') return new Promise(resolve => { resolveRemote = resolve; });
      throw new Error('bundled fallback unavailable');
    };
    const source = readFileSync(new URL('../src/utils/publicSnapshot.ts', import.meta.url), 'utf8').replaceAll('import.meta.env', JSON.stringify({ VITE_PUBLIC_DATA_URL: 'https://example.test/public.json', BASE_URL: '/portfolio/' }));
    const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
    const module = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
    const first = module.getPublicSnapshot();
    await new Promise(resolve => globalThis.setTimeout(resolve, 0));
    const second = module.getPublicSnapshot();
    const third = module.getPublicSnapshot();
    assert.equal(reads, 1);
    assert.deepEqual(calls, ['https://example.test/public.json', '/portfolio/data/public.json']);
    resolveRemote(new globalThis.Response(JSON.stringify(snapshot)));
    assert.deepEqual(await Promise.all([first, second, third]), [snapshot, snapshot, snapshot]);
    assert.equal(writes, 1);
    assert.deepEqual(await module.getPublicSnapshot(), snapshot);
    assert.equal(calls.length, 2);
    assert.equal(module.validateSnapshot({ ...snapshot, projects: [{ nested: { notes: 'private' } }] }), false);
  } finally {
    if (resolveRemote) resolveRemote(new globalThis.Response(JSON.stringify(snapshot)));
    globalThis.fetch = originalFetch;
    for (const [key, descriptor] of [['localStorage', storage], ['window', win], ['CustomEvent', event]]) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
