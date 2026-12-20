import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

async function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
}
const { filterProjects, getProjectFilters, findPublicProject, projectPath, caseStudyPath, projectLinks, formatProjectDate } = await load('../src/utils/projectPresentation.ts');
const { caseStudies } = await load('../src/constants/caseStudies.ts');
const fixtures = [
  {_id:'visible',projectTypes:['backend','custom'],title:'Visible'},
  {_id:'hidden',projectTypes:['hidden-category'],isVisible:false},
  {_id:'private',projectTypes:['backend'],isPublic:false},
];

test('catalog, filters and detail omit hidden and private projects', () => {
  assert.deepEqual(filterProjects(fixtures, 'all').map(p=>p._id),['visible']);
  assert.equal(filterProjects(fixtures,'custom').length,1);
  assert.equal(filterProjects(fixtures,'mobile').length,0);
  assert.ok(getProjectFilters(fixtures).includes('custom'));
  assert.ok(!getProjectFilters(fixtures).includes('hidden-category'));
  assert.equal(findPublicProject(fixtures,'hidden'),undefined);
  assert.equal(findPublicProject(fixtures,'private'),undefined);
  assert.equal(findPublicProject(fixtures,'missing'),undefined);
  assert.equal(findPublicProject(fixtures,'visible'),fixtures[0]);
  assert.equal(projectPath({_id:'a/b'}),'/projects/a%2Fb');
});
test('project links accept actual legacy fields and reject executable protocols', () => {
  assert.deepEqual(projectLinks({githubUrl:'javascript:alert(1)',githubLink:'https://github.com/example',demoLink:'https://example.com'}),[
    {label:'View code',href:'https://github.com/example'},
    {label:'Live demo',href:'https://example.com/'},
  ]);
  assert.deepEqual(projectLinks({githubUrl:'data:text/html,x',liveUrl:'/local'}),[]);
  assert.equal(formatProjectDate('invalid'),undefined);
  assert.equal(formatProjectDate('2025-09-02T00:00:00Z'),'Sep 2025');
});
test('case routes are unique and editorial content contains explicit limitations', () => {
  assert.equal(new Set(caseStudies.map(study=>caseStudyPath(study))).size,caseStudies.length);
  assert.ok(caseStudies.every(study=>study.architecture.length && study.decisions.length && study.outcomes.length && study.limitations));
  assert.match(caseStudies[0].limitations,/paper\/virtual research only/);
  assert.match(caseStudies[1].limitations,/not been provided/);
});
