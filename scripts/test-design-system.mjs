import { URL } from "node:url";
import { Buffer } from "node:buffer";
import console from "node:console";
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const luminance = rgb => rgb.map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
let count = 0;
for (const selector of [':root', ':root.dark']) {
  const block = css.split(selector + ' {')[1].split('}')[0];
  const tokens = Object.fromEntries([...block.matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map(([, key, ...rgb]) => [key, rgb.map(Number)]));
  for (const surface of ['canvas', 'surface', 'raised']) {
    for (const text of ['ink', 'muted', 'action-text', 'success', 'warning', 'danger']) {
      const result = ratio(tokens[text], tokens[surface]);
      assert.ok(result >= 4.5, `${selector} ${text}/${surface}: ${result.toFixed(2)} < 4.5`); count++;
    }
    for (const border of ['line-strong', 'focus']) {
      assert.ok(ratio(tokens[border], tokens[surface]) >= 3, `${selector} ${border}/${surface}`); count++;
    }
  }
  for (const bg of ['action', 'action-hover']) {
    assert.ok(ratio(tokens['action-on'], tokens[bg]) >= 4.5, `${selector} action-on/${bg}`); count++;
  }
}
const { outputText } = ts.transpileModule(readFileSync(new URL('../src/utils/theme.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { resolveTheme } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
for (const [saved, dark, expected] of [['light', true, 'light'], ['dark', false, 'dark'], [null, true, 'dark'], ['invalid', false, 'light']]) {
  assert.equal(resolveTheme(saved, dark), expected);
}
console.log(`PASS: ${count} contrast pairs and 4 theme preference cases`);
