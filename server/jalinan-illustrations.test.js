'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const publicDir = path.join(__dirname,'../public');
const script = file => fs.readFileSync(path.join(publicDir,file),'utf8');
const pool = vm.createContext({});
vm.runInContext(script('jalinan-illustrations.js'),pool);
const reader = script('jalinan.js');
vm.runInContext(reader.slice(reader.indexOf('const storyImages='),reader.indexOf('function art(')),pool);
const catalog = vm.runInContext('({...storyImages})',pool);
const plan = (issue,archive) => pool.featureIllustrations(issue,archive);
const story = key => ({key,section:'profiles',ms:{title:'',body:['']},en:{title:'Creative arts',body:['']}});

test('all 34 fallback scenes exist as individual images',()=>{
  assert.equal(Object.keys(catalog).length,34);
  assert.equal(new Set(Object.values(catalog)).size,34);
  for (const file of Object.values(catalog)) {
    assert.equal(fs.readFileSync(path.join(publicDir,file)).toString('ascii',8,12),'WEBP');
  }
});

test('artwork rotates between editions, independent of archive order',()=>{
  const editions = [2,3,4,5,6].map(number=>({number,stories:[story('arts')]}));
  const picks = editions.map(issue=>plan(issue,[...editions].reverse()).get('arts'));
  assert.ok(picks.every(key=>key.startsWith('arts-')));
  assert.equal(new Set(picks.slice(0,4)).size,4);
  assert.equal(picks[4],picks[0]);
});

test('a backup for an original photo does not use up a turn in the rotation',()=>{
  const first = {number:2,stories:[{...story('photo'),sourceGallery:{photos:[{file:'a.webp'}]}}]};
  const next = {number:3,stories:[story('feature')]};
  assert.equal(plan(first,[first]).get('photo'),plan(next,[first,next]).get('feature'));
});

test('honours an editorial selection and avoids repeated artwork within an issue',()=>{
  const issue = {number:2,stories:Array.from({length:6},(_,i)=>story('story-'+i))};
  issue.stories[1].illustration = 'arts-film';
  const picks = plan(issue,[issue]);
  assert.equal(picks.get('story-1'),'arts-film');
  assert.equal(new Set(picks.values()).size,6);
});
