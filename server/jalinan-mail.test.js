'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {buildEmail} = require('./jalinan-email-template');
const {addSubscriber} = require('./jalinan-mail');
const issue = require('../public/jalinan/editions.json').issues.find(i=>i.number===4);
test('email retains editorial lead, original credit, both languages and article deep link',()=>{
  const {subject,html} = buildEmail(issue);
  assert.match(subject,/Sofyank/); assert.match(html,/article=5/); assert.match(html,/Sofyank \(@sofyank96\)/);
  assert.match(html,/UiTM Tapah/); assert.match(html,/Tom Cruise/); assert.match(html,/RESEND_UNSUBSCRIBE_URL/);
  assert.doesNotMatch(buildEmail(issue,{preview:true}).html,/RESEND_UNSUBSCRIBE_URL/);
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
