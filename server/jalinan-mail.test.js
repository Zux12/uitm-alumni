'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {buildEmail} = require('./jalinan-email-template');
const {addSubscriber} = require('./jalinan-mail');
const issue = require('../public/jalinan/editions.json').issues.find(i=>i.number===4);
test('each issue uses the same bilingual invitation and links to its own website edition',()=>{
  for (const number of [4,5]) {
    const {subject,html} = buildEmail({...issue,number});
    assert.deepEqual(buildEmail({number}),{subject,html});
    assert.match(subject,new RegExp('Issue '+number));
    assert.ok(html.includes('Baca Bil. '+number+' / Read Issue '+number));
    assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(match=>match[1]),[
      'https://uitm-alumni.com/jalinan.html?issue='+number,'{{{RESEND_UNSUBSCRIBE_URL}}}'
    ]);
    assert.doesNotMatch(buildEmail({number},{preview:true}).html,/RESEND_UNSUBSCRIBE_URL/);
  }
});
test('confirming only adds existing active contacts to the selected segment',async()=>{
  for (const unsubscribed of [false,true]) {
    const calls=[];
    await addSubscriber('a@example.com','j',async(path,method)=>{
      calls.push([path,method]); return {id:'contact',unsubscribed};
    });
    assert.equal(calls.length,unsubscribed?1:2);
    if (!unsubscribed) assert.deepEqual(calls[1],['/contacts/contact/segments/j','POST']);
  }
});
test('new confirmed contacts are created with a segment',async()=>{
  const calls=[];
  await addSubscriber('a@example.com','j',async(path,method,body)=>{
    if (!method) throw Object.assign(Error(),{status:404}); calls.push(body);
  });
  assert.deepEqual(calls,[{email:'a@example.com',segments:[{id:'j'}]}]);
});
