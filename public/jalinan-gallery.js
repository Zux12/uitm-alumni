'use strict';

const failedSourcePhotos = new Set();
const sourceGalleryDialog = document.createElement('dialog');
sourceGalleryDialog.className = 'source-gallery-dialog';
document.body.append(sourceGalleryDialog);

const measuredPhotos = new Map();
let galleryResizeFrame;
document.addEventListener('load', event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-measure-photo') || !img.naturalHeight) return;
  const file = img.getAttribute('src');
  if (measuredPhotos.has(file)) return;
  measuredPhotos.set(file, img.naturalWidth / img.naturalHeight);
  cancelAnimationFrame(galleryResizeFrame);
  galleryResizeFrame = requestAnimationFrame(() => { builtLanguage = ''; render(); });
}, true);

function sourceGalleryFigure(story, fallback) {
  const gallery = story.sourceGallery;
  const photos = gallery.photos.filter(photo => photo.file && !failedSourcePhotos.has(photo.file));
  const count = gallery.photos.length;
  const key = coverEscape(story.key);
  const sourceLink = '<a target="_blank" rel="noopener noreferrer" href="'+coverEscape(gallery.source)+'">'+
    tr('Sumber','Source')+' ↗︎</a>';
  if (gallery.embed === 'facebook-post' && /^https:\/\/www\.facebook\.com\/[a-z0-9.]+\/posts\/\d+$/i.test(gallery.source)) {
    const caption = coverEscape(gallery.photos[0].caption[lang]);
    const url = new URL('https://www.facebook.com/plugins/post.php');
    url.search = new URLSearchParams({href: gallery.source, width: '460', show_text: 'false'});
    const frame = '<iframe class="facebook-photo-post" width="460" height="365" loading="lazy" '+
      'title="'+caption+'" src="'+coverEscape(url.href)+'"></iframe>';
    return {opening:'<figure class="original-photo">'+frame+'<figcaption>'+caption+
      ' <span class="gallery-details"><span>'+coverEscape(gallery.credit)+'</span>'+sourceLink+
      '</span></figcaption></figure>', later:''};
  }
  const open = '<button type="button" class="gallery-open" data-gallery="'+key+'">'+
    tr('Lihat semua foto','View all photos')+' ('+count+')</button>';
  const details = '<figcaption class="gallery-details"><span>'+coverEscape(gallery.credit)+'</span>'+
    sourceLink+open+'</figcaption>';
  const inline = photos.slice(0,3);
  const ratios = inline.map(p => p.width > 0 && p.height > 0 ? p.width/p.height : measuredPhotos.get(p.file) || 1.5);
  function frame(i, withCaption = false) {
    const photo = inline[i];
    const caption = coverEscape(photo.caption[lang]);
    const index = gallery.photos.indexOf(photo);
    const button = '<button class="gallery-frame" type="button" data-gallery="'+key+'" data-photo="'+index+
      '" aria-label="'+tr('Besarkan foto','Enlarge photo')+' · '+caption+'"><img data-original-photo '+
      'style="aspect-ratio:'+ratios[i]+'" '+(photo.width && photo.height ? '' : 'data-measure-photo ')+'src="'+coverEscape(photo.file)+'" alt="'+caption+'"></button>';
    return withCaption ? '<figure class="captioned-photo">'+button+'<figcaption>'+caption+'</figcaption></figure>' : button;
  }
  function row(indices) {
    const columns = indices.map(i=>ratios[i]+'fr').join(' ');
    return '<div class="photo-pair" style="grid-template-columns:'+columns+'">'+
      indices.map(i=>frame(i,true)).join('')+'</div>';
  }
  const wrap = (content, footer = '') => '<figure class="original-photo">'+content+footer+'</figure>';
  if (!inline.length) return {opening:fallback+wrap('',details), later:''};
  if (inline.length < 3) return {opening:wrap(row(inline.map((_,i)=>i)),details), later:''};

  // The A4 sheet has 464 design pixels of usable width. Solve for a common
  // outer edge with one lead and two stacked frames, including the gutter.
  const gap = 6, width = 464;
  const sideRatio = 1/(1/ratios[1] + 1/ratios[2]);
  const height = (width-gap+sideRatio*gap)/(ratios[0]+sideRatio);
  const leadWidth = height*ratios[0];
  if (height > 217 || width-gap-leadWidth < 125 || ratios.some(r => r < 1 || r > 2.4)) {
    return {opening:wrap(row([0,1]),details), later:wrap('<div class="photo-feature">'+frame(2,true)+'</div>')};
  }
  const gridStyle = '--lead:'+leadWidth+'fr;--side:'+(width-gap-leadWidth)+'fr;--upper:'+(1/ratios[1])+
    'fr;--lower:'+(1/ratios[2])+'fr;--height:'+height+'px;--lead-ratio:'+ratios[0]+
    ';--pair-columns:'+ratios[1]+'fr '+ratios[2]+'fr';
  return {opening:wrap('<div class="gallery-mosaic" style="'+gridStyle+'">'+inline.map((p,i)=>frame(i)).join('')+'</div>',details),later:''};
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-gallery]');
  if (!button) return;
  const story = weeklyIssue?.stories.find(item => item.key === button.dataset.gallery);
  if (!story?.sourceGallery) return;
  const gallery = story.sourceGallery;
  const photos = gallery.photos;
  sourceGalleryDialog.setAttribute('aria-label',story[lang].title);
  sourceGalleryDialog.innerHTML = '<form method="dialog"><button autofocus>'+tr('Tutup','Close')+
    ' ×</button></form><h2>'+coverEscape(story[lang].title)+'</h2><p>'+coverEscape(gallery.credit)+'</p>'+photos.map((photo,index) => {
      if (!photo.file || failedSourcePhotos.has(photo.file)) {
        return '<p><a target="_blank" rel="noopener noreferrer" href="'+coverEscape(photo.original)+'">'+
          tr('Buka foto asal','Open original photo')+' '+(index+1)+' ↗</a></p>';
      }
      const file = coverEscape(photo.file), caption = coverEscape(photo.caption[lang]);
      return '<figure data-gallery-index="'+index+'"><a href="'+coverEscape(photo.original)+'" target="_blank" rel="noopener"><img src="'+file+'" alt="'+caption+
        '"></a><figcaption>'+caption+' · '+coverEscape(gallery.credit)+'</figcaption></figure>';
    }).join('');
  (document.fullscreenElement || document.body).append(sourceGalleryDialog);
  sourceGalleryDialog.showModal();
  const selected = sourceGalleryDialog.querySelector('[data-gallery-index="'+Number(button.dataset.photo)+'"]');
  if (selected) selected.scrollIntoView({block:'center'});
  else sourceGalleryDialog.scrollTop = 0;
});

document.addEventListener('error',event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-original-photo')) return;
  const file = img.getAttribute('src');
  if (failedSourcePhotos.has(file)) return;
  failedSourcePhotos.add(file);
  builtLanguage = '';
  render();
},true);
