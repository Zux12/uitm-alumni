'use strict';
const sections = ['cover', 'profiles', 'giving', 'campus', 'opportunities', 'followup'];
const day = 86400000;
function insist(ok, message) { if (!ok) throw new Error(message); }
function date(value) {
  insist(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    new Date(value + 'T12:00Z').toISOString().slice(0, 10) === value, 'Invalid edition date');
  return value;
}
function monday(value) {
  const ms = Date.parse(date(value) + 'T12:00Z');
  return new Date(ms - ((new Date(ms).getUTCDay()+6)%7)*day).toISOString().slice(0,10);
}
function text(value, max) {
  insist(typeof value === 'string' && value.trim() && value.length <= max, 'Missing or oversized editorial text');
}
function sourceKey(value) {
  const u = new URL(value);
  insist(u.protocol === 'https:' && !u.username && !u.password, 'An HTTPS source link is required');
  u.hash = '';
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  return u.href.replace(/\/$/,'');
}
function validateStory(story) {
  insist(/^[a-z0-9][a-z0-9-]{3,99}$/.test(story.key) && sections.includes(story.section),'Invalid story key or section');
  for (const lang of ['ms','en']) {
    const copy = story[lang];
    text(copy.title,100);
    insist(Array.isArray(copy.body) && copy.body.length >= 1 && copy.body.length <= 8,'Missing article paragraphs');
    copy.body.forEach(p=>text(p,1100));
  }
  insist(Array.isArray(story.sources) && story.sources.length > 0 && story.sources.length <= 5,'Missing story sources');
  for (const s of story.sources) { text(s.label,120); sourceKey(s.url); date(s.date); }
  if (story.photo) insist(/^[0-9a-f]{24}$/.test(story.photo), 'Invalid cleared photo');
}
function validateCatalog(catalog) {
  insist(catalog.version===1 && Array.isArray(catalog.issues),'Invalid JALINAN archive');
  date(catalog.checked);
  const keys=new Set(), links=new Set(), weeks=new Set();
  let previous='2026-11-12';
  catalog.issues.forEach((issue,i)=>{
    date(issue.published);
    const week=monday(issue.published);
    insist(issue.number===i+2 && issue.published>previous && issue.published<=catalog.checked && !weeks.has(week),'Out-of-order or duplicate edition');
    previous=issue.published; weeks.add(week);
    insist(Array.isArray(issue.stories) && issue.stories.length>=1 && issue.stories.length<=5,'Publish one to five verified stories');
    const photos=new Set();
    for (const story of issue.stories) {
      validateStory(story);
      insist(!keys.has(story.key),'Story already published'); keys.add(story.key);
      if (story.photo) { insist(!photos.has(story.photo),'Photo already used in this issue'); photos.add(story.photo); }
      for(const s of story.sources) {
        const k=sourceKey(s.url);
        insist(s.date<=issue.published && !links.has(k),'Future or previously published source');
        links.add(k);
      }
    }
  });
  return catalog;
}
function advance(catalog, checked, stories) {
  validateCatalog(catalog); date(checked);
  insist(checked>=catalog.checked,'A newer check already exists');
  const issues=[...catalog.issues];
  if(stories.length) issues.push({number:issues.length+2,published:checked,stories});
  return validateCatalog({...catalog,checked,issues});
}
module.exports={advance,validateCatalog,validateStory,monday};
