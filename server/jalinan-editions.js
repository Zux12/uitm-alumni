'use strict';
const sections = ['cover', 'profiles', 'giving', 'campus', 'opportunities', 'followup', 'guide'];
const slots = [['cover'], ['profiles'], ['campus','giving'], ['followup','opportunities','guide']];
const formats = {
  cover: ['report','archive','explainer'], profiles: ['report','archive','career'],
  campus: ['report','archive','practice'], giving: ['report','archive','practice'],
  followup: ['report','archive'], opportunities: ['report'], guide: ['guide']
};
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
// Print order of the features in the inaugural reader.
const inauguralSources = [
  'https://kelantan.uitm.edu.my/index.php/ms/events/3412-alumni-uitmck-kongsi-perjalanan-dari-kampus-ke-kerjaya-bersama-pelajar-baharu-perakaunan',
  'https://library.uitm.edu.my/news/reliving-memories',
  'https://news.uitm.edu.my/2026/08/alumni-fakulti-perakaunan-uitm-dominasi-anugerah-kecemerlangan-micpa-x-ca-anz-2026/',
  'https://konvokesyen.uitm.edu.my/v2/index.php/istiadat-konvokesyen',
  'https://www.abpbh.com.my/berita/abpbh-pentas-awal-bina-nama-rizman-ruzaini-1706968',
];
function revisitSources(story, issue, catalog) {
  if (story.format !== 'revisit') return new Set();
  const original = story.revisit;
  insist(original && Number.isInteger(original.issue) && original.issue >= 1 && original.issue < issue.number,
    'A Revisit must point to an earlier issue');
  const earlier = original.issue === 1 ? null : catalog.issues[original.issue - 2];
  const count = earlier ? earlier.stories.length : inauguralSources.length;
  insist(Number.isInteger(original.article) && original.article >= 1 && original.article <= count, 'Original article does not exist');
  insist(original.date === (earlier?.published || '2026-11-12'), 'Incorrect original publication date');
  const article = earlier?.stories[original.article - 1];
  insist(article?.format !== 'revisit', 'Link directly to the original feature');
  const urls = article ? article.sources.map(s=>s.url) : [inauguralSources[original.article - 1]];
  const allowed = new Set(urls.map(sourceKey));
  insist(story.sources.some(s=>allowed.has(sourceKey(s.url))), 'Cite the original feature’s evidence');
  return allowed;
}
function validateStory(story) {
  insist(/^[a-z0-9][a-z0-9-]{3,99}$/.test(story.key) && sections.includes(story.section),'Invalid story key or section');
  if (story.format !== undefined) {
    insist(story.format === 'revisit' || formats[story.section].includes(story.format),'Choose an editorial format for this section');
    if (story.format === 'archive') insist(Number.isInteger(story.year) && story.year >= 1900,'An archive feature needs its original year');
  }
  insist(story.format === 'revisit' || story.revisit === undefined, 'A Revisit needs an explicit label');
  for (const lang of ['ms','en']) {
    if (story.format === 'revisit') text(story.revisit?.note?.[lang], 700);
    const copy = story[lang];
    text(copy.title,100);
    insist(Array.isArray(copy.body) && copy.body.length >= 1 && copy.body.length <= 8,'Missing article paragraphs');
    copy.body.forEach(p=>text(p,1100));
  }
  insist(Array.isArray(story.sources) && story.sources.length > 0 && story.sources.length <= 5,'Missing story sources');
  for (const s of story.sources) { text(s.label,120); sourceKey(s.url); date(s.date); }
  if (story.sourceGallery) {
    const {source,credit,photos}=story.sourceGallery;
    insist(story.sources.some(item=>item.url===source),'Gallery must cite a source for this story');
    text(credit,150);
    insist(Array.isArray(photos) && photos.length>0,'Missing source photos');
    if (story.sourceGallery.embed !== undefined) {
      insist(story.sourceGallery.embed === 'facebook-post' &&
        /^https:\/\/www\.facebook\.com\/[a-z0-9.]+\/posts\/\d+$/i.test(source) &&
        photos.length === 1 && photos[0].original === source, 'Invalid embedded photo post');
      for (const lang of ['ms','en']) text(photos[0].caption?.[lang],250);
    }
    const seen=new Set();
    for (const photo of photos) {
      const original=sourceKey(photo.original);
      insist(!seen.has(original),'Repeated source photo');
      seen.add(original);
      if (photo.file !== undefined) {
        insist(/^\/jalinan\/photos\/[a-z0-9-]+\.(?:jpg|jpeg|png|webp)$/.test(photo.file),'Invalid published photo path');
        for (const lang of ['ms','en']) text(photo.caption?.[lang],250);
      }
    }
  }
  if (story.photo) insist(/^[0-9a-f]{24}$/.test(story.photo), 'Invalid cleared photo');
}
function validateFullIssue(issue) {
  insist(issue.stories.length >= slots.length && slots.every((choices,i)=>choices.includes(issue.stories[i]?.section)),
    'Required order: cover story, alumni spotlight, alumni in action, then follow-up/opportunity/guide');
  for(const extra of issue.stories.slice(slots.length)){
    insist(issue.revised && ['profiles','opportunities'].includes(extra.section) && extra.format==='report',
      'Additional coverage must be a reported profile or opportunity in a revised edition');
  }
  for (const lang of ['ms','en']) {
    text(issue.letter?.[lang],1800);
    const titles=issue.stories.map(s=>s[lang]?.title?.trim().toLocaleLowerCase());
    insist(new Set(titles).size===issue.stories.length,'Each section needs a distinct story');
  }
  insist(issue.stories.filter(s=>s.format==='revisit').length <= 1, 'Only one JALINAN Revisit is allowed per issue');
  for (const s of issue.stories) if(s.photo) text(s.photoCredit,150);
}
function validateCatalog(catalog) {
  insist(catalog.version===1 && Array.isArray(catalog.issues),'Invalid JALINAN archive');
  date(catalog.checked);
  const keys=new Set(), links=new Set(inauguralSources.map(sourceKey)), weeks=new Set();
  let previous='2026-11-12';
  catalog.issues.forEach((issue,i)=>{
    date(issue.published);
    const week=monday(issue.published);
    insist(issue.number===i+2 && issue.published>previous && issue.published<=catalog.checked && !weeks.has(week),'Out-of-order or duplicate edition');
    const after=previous;
    previous=issue.published; weeks.add(week);
    insist(Array.isArray(issue.stories),'Missing edition stories');
    if(issue.revised !== undefined) {
      date(issue.revised);
      insist(issue.revised >= issue.published && issue.revised <= catalog.checked, 'Invalid revision date');
    }
    if(issue.number>=3 || issue.letter !== undefined || issue.revised !== undefined) validateFullIssue(issue);
    else insist(issue.stories.length>=1 && issue.stories.length<=5,'Invalid archived issue size');
    if(issue.briefs !== undefined){
      insist(Array.isArray(issue.briefs),'Invalid news briefs');
      for(const brief of issue.briefs){
        insist(typeof brief.key==='string' && /^[a-z0-9][a-z0-9-]{3,99}$/.test(brief.key) && !keys.has(brief.key),'Duplicate or invalid brief key');
        for(const language of ['ms','en']){
          text(brief[language]?.title,100);
          text(brief[language]?.summary,450);
        }
        const source=brief.source;
        text(source?.label,100);
        const url=sourceKey(source.url);
        const published=date(source.date);
        insist(published>after && published<=issue.published,'Brief is outside its reporting period');
        insist(!links.has(url),'Brief source already published');
        keys.add(brief.key);
        links.add(url);
      }
    }
    const photos=new Set(), issueLinks=new Set();
    for (const story of issue.stories) {
      validateStory(story);
      if (story.format === 'archive') insist(story.year <= Number(issue.published.slice(0,4)), 'Archive year is in the future');
      insist(!keys.has(story.key),'Story already published'); keys.add(story.key);
      if (story.photo) { insist(!photos.has(story.photo),'Photo already used in this issue'); photos.add(story.photo); }
      const allowed = revisitSources(story,issue,catalog);
      for(const s of story.sources) {
        const k=sourceKey(s.url);
        const cutoff = s.dateType === 'accessed' && issue.revised ? issue.revised : issue.published;
        insist(s.date <= cutoff && !issueLinks.has(k) && (!links.has(k) || allowed.has(k)), 'Future or previously published source');
        issueLinks.add(k); links.add(k);
      }
    }
  });
  if(catalog.review!==undefined){
    insist(['published','quiet','held'].includes(catalog.review),'Invalid editorial review outcome');
    const latest=catalog.issues.at(-1)?.published || '2026-11-12';
    insist(catalog.review==='published' ? (catalog.checked===latest || catalog.issues.some(issue=>issue.revised===catalog.checked)) : catalog.checked>latest,'Review outcome and edition date disagree');
  }
  return catalog;
}
// A null explicitly requests a reserve. Never replace a supplied or malformed story.
function fillWeeklySlots(catalog, stories, reserve) {
  insist(Array.isArray(stories) && stories.length === slots.length, 'Supply four story slots. Use null to request a reserve.');
  const takenKeys = new Set(), takenLinks = new Set(inauguralSources.map(sourceKey));
  function remember(story) {
    takenKeys.add(story.key);
    for (const source of story.sources) takenLinks.add(sourceKey(source.url));
  }
  for (const issue of catalog.issues) {
    issue.stories.forEach(remember);
    for(const brief of issue.briefs || []){
      takenKeys.add(brief.key);
      takenLinks.add(sourceKey(brief.source.url));
    }
  }
  stories.forEach((story, i) => {
    if (story === null) return;
    validateStory(story);
    insist(slots[i].includes(story.section), 'Story is in the wrong section');
    remember(story);
  });
  return stories.map((story, i) => {
    if (story !== null) return story;
    const candidate = reserve.find(item => slots[i].includes(item.section) && item.format && item.format !== 'report' && item.format !== 'revisit' &&
      !takenKeys.has(item.key) && item.sources.every(source => !takenLinks.has(sourceKey(source.url))));
    insist(candidate, 'Write a new sourced alternative for ' + slots[i].join('/') + ' or replenish its reserve');
    validateStory(candidate);
    remember(candidate);
    return candidate;
  });
}
function advance(catalog, checked, draft, reserve = []) {
  validateCatalog(catalog); date(checked);
  insist(checked>=catalog.checked,'A newer check already exists');
  insist(draft?.outcome === 'published','A quiet news week needs a full edition with section alternatives');
  const stories = fillWeeklySlots(catalog, draft.stories, reserve);
  const issue={number:catalog.issues.length+2,published:checked,letter:draft.letter,stories};
  const issues=[...catalog.issues,issue];
  if(draft.briefs !== undefined){
    insist(Array.isArray(draft.briefs),'Supply news briefs as an array');
    for(const brief of draft.briefs){
      const published=date(brief.source?.date);
      const index=issues.findIndex(entry=>published<=entry.published);
      insist(index>=0 && published>'2026-11-12','No weekly edition covers the brief date');
      const target=issues[index];
      issues[index]={...target,briefs:[...(target.briefs||[]),brief],
        ...(index<issues.length-1 ? {revised:checked} : {})};
    }
  }
  return validateCatalog({...catalog,checked,review:'published',issues});
}
module.exports={advance,fillWeeklySlots,validateCatalog,validateStory,monday};
