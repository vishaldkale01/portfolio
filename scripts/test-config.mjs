import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/config.ts', import.meta.url), 'utf8');
async function withEnv(env) {
  const code = source.replaceAll('import.meta.env', JSON.stringify(env));
  const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
}

test('API defaults use the deployed Worker and isolated staging explicitly overrides it', async () => {
  assert.equal((await withEnv({ DEV: false })).getApiUrl('/health'), 'https://portfolio-migration-staging.vishaldkale01.workers.dev/api/health');
  assert.equal((await withEnv({ DEV: true })).getApiUrl('skills'), 'http://localhost:5000/api/skills');
  const env = readFileSync(new URL('../.env.staging.example', import.meta.url), 'utf8');
  const stagingUrl = env.match(/^VITE_API_URL=(.+)$/m)[1];
  assert.equal(stagingUrl, 'https://portfolio-admin-test.vishaldkale01.workers.dev/api');
  assert.match(env, /^VITE_PUBLIC_DATA_URL=https:\/\/portfolio-admin-test\.vishaldkale01\.workers\.dev\/data\/public\.json$/m);
  assert.equal((await withEnv({ DEV: false, VITE_API_URL: stagingUrl })).getApiUrl('/skills'), stagingUrl + '/skills');
});
