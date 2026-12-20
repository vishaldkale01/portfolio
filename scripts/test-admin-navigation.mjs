import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/adminNavigation.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { getAdminTabs, resolveAdminTab } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

test('all seven existing admin destinations remain available by default', () => {
  const tabs = getAdminTabs(true, true);
  assert.deepEqual(tabs.map(tab => tab.id), ['skills','projects','project-types','experiences','contacts','settings','learning']);
  for (const tab of tabs) assert.equal(resolveAdminTab(tab.id, tabs), tab);
});
test('visibility controls preserve existing behavior and select a valid fallback', () => {
  const tabs = getAdminTabs(false, false);
  assert.ok(!tabs.some(tab => ['settings','learning'].includes(tab.id)));
  assert.equal(resolveAdminTab('learning', tabs).id, 'skills');
  assert.equal(resolveAdminTab('settings', tabs).id, 'skills');
  assert.ok(getAdminTabs(false,true).some(tab => tab.id === 'learning'));
  assert.ok(getAdminTabs(true,false).some(tab => tab.id === 'settings'));
});
