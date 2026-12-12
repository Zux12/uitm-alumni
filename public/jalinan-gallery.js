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
  if (count === 1 && inline[0].width > 0 && inline[0].width < inline[0].height) {
    const caption = coverEscape(inline[0].caption[lang]);
    const credit = '<a href="'+coverEscape(gallery.source)+'" target="_blank" rel="noopener noreferrer">'+coverEscape(gallery.credit)+'</a>';
    return {portrait:true, opening:wrap(frame(0), '<figcaption>'+caption+'<br>'+credit+'</figcaption>'), later:''};
  }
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

const photoView = document.createElement('dialog');
photoView.id='photo-view';
photoView.innerHTML='<button type="button" class="photo-close" autofocus></button><figure><img alt=""><figcaption></figcaption></figure>';
let zoomOrigin=null, zoomClosing=false, zoomAnimation=null;

function photoTransform(origin,image){
  const from=origin.getBoundingClientRect(), to=image.getBoundingClientRect();
  if(!from.width || !to.width)return null;
  return 'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+from.width/to.width+','+from.height/to.height+')';
}

function openReaderPhoto(origin,description,credit){
  const image=photoView.querySelector('img');
  zoomOrigin=origin;zoomClosing=false;
  image.src=origin.currentSrc || origin.src;image.alt=description;
  photoView.querySelector('figcaption').textContent=[description,credit].filter(Boolean).join(' · ');
  photoView.querySelector('button').textContent=tr('Tutup','Close')+' ×';
  photoView.setAttribute('aria-label',tr('Paparan foto','Photo viewer'));
  (document.fullscreenElement || $('reader-view').open && $('reader-view') || document.body).appendChild(photoView);
  photoView.showModal();
  image.decode().catch(()=>{}).then(()=>{
    if(!photoView.open || zoomClosing || zoomOrigin!==origin || !readerMotionAllowed())return;
    const transform=photoTransform(origin,image);
    if(transform)zoomAnimation=image.animate([{transform},{transform:'none'}],{duration:300,easing:'cubic-bezier(.22,.78,.25,1)'});
  });
}

async function closeReaderPhoto(){
  if(zoomClosing)return;
  zoomClosing=true;
  zoomAnimation?.cancel();
  const image=photoView.querySelector('img');
  const transform=zoomOrigin?.isConnected && readerMotionAllowed() && photoTransform(zoomOrigin,image);
  if(transform){
    zoomAnimation=image.animate([{transform:'none'},{transform}],{duration:210,easing:'ease-in',fill:'forwards'});
    await zoomAnimation.finished.catch(()=>{});
  }
  photoView.close();zoomAnimation?.cancel();zoomAnimation=null;zoomOrigin=null;
}
photoView.querySelector('button').onclick=closeReaderPhoto;
photoView.oncancel=e=>{e.preventDefault();closeReaderPhoto();};
photoView.onclick=e=>{if(e.target===photoView)closeReaderPhoto();};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-gallery]');
  if (!button) {
    const image=event.target.closest('#book .portal-photo img,#book .page-gap-art img[data-original-photo]');
    if(image)openReaderPhoto(image,image.alt,image.closest('figure').querySelector('figcaption')?.textContent);
    return;
  }
  const story = weeklyIssue?.stories.find(item => item.key === button.dataset.gallery);
  if (!story?.sourceGallery) return;
  const gallery = story.sourceGallery;
  const photos = gallery.photos;
  if(button.matches('.gallery-frame')){
    const photo=photos[Number(button.dataset.photo)];
    openReaderPhoto(button.querySelector('img'),photo.caption[lang],gallery.credit);
    return;
  }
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
