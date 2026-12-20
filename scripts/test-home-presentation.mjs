import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/homePresentation.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { resolveHero, engineeringHero, getSocialProfiles, groupSkills } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

test('editorial defaults replace only legacy fields, preserving custom admin copy', () => {
  assert.deepEqual(resolveHero(), engineeringHero);
  assert.deepEqual(resolveHero({ title: 'Welcome to My Portfolio', subtitle: 'Full Stack Developer', description: 'I build modern web applications with cutting-edge technologies' }), engineeringHero);
  const custom = { title: 'Custom title', subtitle: 'Custom subtitle', description: 'Custom description' };
  assert.deepEqual(resolveHero(custom), custom);
  assert.equal(resolveHero({ ...custom, subtitle: 'Full Stack Developer' }).title, custom.title);
});

test('social links respect empty values and reject executable URLs', () => {
  assert.deepEqual(getSocialProfiles(), []);
  assert.deepEqual(getSocialProfiles({ github: '', linkedin: 'javascript:alert(1)', twitter: 'https://example.com/' }), [{ label: 'Twitter', href: 'https://example.com/' }]);
});

test('skills are de-duplicated per category without changing data', () => {
  const skills = [
    { _id: 'one', name: 'Git', category: 'Tools', proficiency: 10 },
    { _id: 'two', name: 'git', category: 'Tools', proficiency: 20 },
    { _id: 'three', name: 'Git', category: '__proto__', proficiency: 30 },
  ];
  const groups = groupSkills(skills);
  assert.equal(groups.Tools.length, 1);
  assert.equal(groups.__proto__.length, 1);
  assert.equal(skills.length, 3);
});
