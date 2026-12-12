'use strict';

// Each scene has a stable filename, bilingual alternative text and a subject cue.
const illustrationThemes = {
  arts: {
    topic: /\b(arts?|artis\w*|seni|reka bentuk|design\w*|vfx|film\w*|cinema|fashion|fesyen|tekstil|textile|gallery|galeri|pameran|exhibit\w*|batik|creative|kreatif|animasi|animation|visual effects)\b/i,
    scenes: [
      ['vfx','Seorang pengkarya menyunting kesan visual di studio','A compositor adjusts visual effects at a workstation',/vfx|visual effects|kesan visual|animat/i],
      ['film','Kru filem menyediakan kamera untuk penggambaran','A film crew prepares a camera for a shot',/film|camera|kamera|penggambaran/i],
      ['textile','Pereka tekstil meneliti sampel batik','A textile designer examines a batik sample',/textile|fashion|fesyen|batik|tekstil/i],
      ['gallery','Seorang seniman menyusun karya di galeri','An artist positions a print in a gallery',/gallery|galeri|exhibit|pameran|paint|lukis/i]
    ]
  },
  science: {
    topic: /\b(engineer\w*|kejuruteraan|jurutera|sains|scien\w*|technolog\w*|teknologi|robot\w*|calibrat\w*|instrumentation|microscop\w*|makmal|laborator\w*|metrolog\w*|penyelidik\w*)\b/i,
    scenes: [
      ['calibration','Juruteknik menentukur tolok tekanan di bengkel','A technician calibrates a pressure gauge at a bench',/calibrat|instrument|pressure|metrolog|tentukur/i],
      ['robotics','Pelajar menguji prototaip robot beroda','Students test a small wheeled robot',/robot|prototype|prototaip/i],
      ['microscope','Penyelidik menggunakan mikroskop di makmal','A researcher uses a laboratory microscope',/microsc|mikrosk|biolog|makmal/i],
      ['inspection','Pengukuran komponen logam dengan angkup digital','A metal component is measured with digital calipers',/inspect|pemeriksaan|machin|mekanikal/i]
    ]
  },
  career: {
    topic: /\b(paycheque|gaji|career\w*|kerjaya|industr\w*|interview\w*|temu duga|portfolio|workplace|employ\w*|pekerja\w*|mentor\w*|architect\w*|arkitek|internship\w*|latihan industri)\b/i,
    scenes: [
      ['interview','Dua peserta berlatih untuk temu duga','Two participants practise for a job interview',/interview|temu duga|career|kerjaya/i],
      ['induction','Penyelia memberi taklimat di bengkel kepada pekerja baharu','A supervisor briefs new hires in a workshop',/induction|taklimat|workshop|safety/i],
      ['portfolio','Seorang mentor dan pereka meneliti portfolio','A mentor and a designer review a portfolio',/mentor|portfolio/i],
      ['drawings','Dua rakan sekerja meneliti lukisan seni bina','Colleagues review an architectural drawing',/architect|arkitek|seni bina|drawing/i]
    ]
  },
  business: {
    topic: /\b(entrepreneur\w*|business\w*|usahawan|keusahawanan|perniagaan|enterprise|founder\w*|startup\w*|pasaran|market\w*|product\w*|produk|niaga)\b/i,
    scenes: [
      ['shipment','Seorang usahawan membungkus produk untuk dihantar','A founder packs products for shipment',/ship|hantar|pack|bungkus/i],
      ['orders','Dua usahawan menyemak pesanan di kedai','Two business owners review orders in a shop',/order|pesanan|market|pasaran/i],
      ['food','Usahawan makanan memeriksa bungkusan produk','A food entrepreneur inspects a sealed package',/food|makanan|kitchen|dapur/i],
      ['prototype','Pasukan produk meneliti prototaip dan sampel bahan','A product team examines a prototype and material samples',/prototype|prototaip|product|produk/i]
    ]
  },
  community: {
    topic: /\b(volunteer\w*|sukarelawan|kesukarelawanan|bakti|giving|give|menyumbang|donat\w*|sumbangan|derma|banjir|flood\w*|relief|charit\w*|community|komuniti|tutor\w*|bantuan)\b/i,
    scenes: [
      ['school','Sukarelawan menyusun bekalan persekolahan','Volunteers sort school supplies',/school|sekolah|supplies/i],
      ['workshop','Sukarelawan mengendalikan bengkel membaiki peralatan','Volunteers lead a practical repair workshop',/workshop|bengkel|repair/i],
      ['tutor','Sukarelawan membimbing seorang pelajar','A volunteer tutors a learner',/tutor|bimbing|teach|kelas/i],
      ['relief','Sukarelawan membungkus barangan bantuan banjir','Volunteers pack essentials for flood relief',/flood|banjir|relief|bencana/i]
    ]
  },
  campus: {
    topic: /\b(campus|kampus|reunion\w*|heritage|warisan|convocation|konvokesyen|graduat\w*|graduan|memories|kenangan|classmates|nostalgia|pertemuan semula)\b/i,
    scenes: [
      ['walkway','Laluan berbumbung di kampus selepas hujan','A covered campus walkway after rain',/walkway|campus|kampus/i],
      ['reunion','Sekumpulan alumni melihat foto kelas semasa pertemuan semula','Alumni look at a class photograph during a reunion',/reunion|pertemuan semula/i],
      ['robes','Graduan membantu membetulkan jubah sebelum majlis','Graduates adjust academic robes before a ceremony',/graduat|graduan|convocation|konvokesyen/i],
      ['album','Dua generasi meneliti album foto universiti','Two generations leaf through a university photo album',/heritage|album|warisan|nostalgia/i]
    ]
  }
};

const illustrationDetails = {};
for (const [theme, {scenes}] of Object.entries(illustrationThemes)) {
  for (const [name, ms, en, cue] of scenes) {
    const key = theme+'-'+name;
    illustrationDetails[key] = {theme, ms, en, cue, file:'jalinan/illustrations/'+key+'.webp'};
  }
}

function weeklyCoverImage(number) {
  return [number===2?'jalinan-future.webp':'jalinan-editor.webp','jalinan-career.webp','jalinan-heritage.webp','jalinan-learning.webp'][(number-1)%4];
}

function illustrationChoices(story) {
  const title = [story.en.title,story.ms.title].join(' ');
  const intro = [story.en.body[0],story.ms.body[0]].join(' ');
  const fallbackTheme = {giving:'community',opportunities:'career',campus:'campus'}[story.section];
  const themes = Object.entries(illustrationThemes).map(([theme,group]) => {
    const matches = text => (text.match(new RegExp(group.topic.source,'gi')) || []).length;
    return {theme,score:3*matches(title)+matches(intro)};
  });
  themes.sort((a,b)=>b.score-a.score);
  const theme = themes[0].score ? themes[0].theme : fallbackTheme;
  const relevant = Object.keys(illustrationDetails).filter(key=>illustrationDetails[key].theme===theme);
  const legacy = Object.keys(storyImages).filter(key=>!illustrationDetails[key]);
  return {relevant, legacy, text:title+' '+intro};
}

// Replay the published archive so every reader gets the same rotation, even on a direct link.
function featureIllustrations(issue, archive) {
  const lastUsed = new Map();
  for (const edition of [...archive].filter(item=>item.number<=issue.number).sort((a,b)=>a.number-b.number)) {
    const used = new Set([weeklyCoverImage(edition.number)]);
    const picks = new Map();
    const hasOriginal = story => Boolean(story.photo || story.sourceGallery?.photos.some(photo=>photo.file));
    const assign = (story,key) => {
      picks.set(story.key,key);
      used.add(storyImages[key]);
      if (!hasOriginal(story)) lastUsed.set(key,edition.number);
    };
    const ordered = [...edition.stories].sort((a,b)=>Number(hasOriginal(a))-Number(hasOriginal(b)));
    for (const story of ordered) {
      if (Object.hasOwn(storyImages,story.illustration) && !used.has(storyImages[story.illustration])) assign(story,story.illustration);
    }
    for (const story of ordered) {
      if (picks.has(story.key)) continue;
      const {relevant,legacy,text} = illustrationChoices(story);
      const age = key => lastUsed.get(key) || 0;
      const cue = key => Number(Boolean(illustrationDetails[key]?.cue.test(text)));
      const rank = (a,b) => age(a)-age(b) || cue(b)-cue(a);
      const specific = relevant.filter(key=>cue(key));
      const choices = [...specific.sort(rank),...relevant.sort(rank),...legacy.sort(rank),...Object.keys(illustrationDetails).sort(rank)];
      assign(story,choices.find(key=>!used.has(storyImages[key])) || choices[0]);
    }
    if (edition.number===issue.number) return picks;
  }
}
