'use strict';

const failedSourcePhotos = new Set();
const sourceGalleryDialog = document.createElement('dialog');
sourceGalleryDialog.className = 'source-gallery-dialog';
document.body.append(sourceGalleryDialog);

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
  const frames = inline.map(photo => {
    const caption = coverEscape(photo.caption[lang]);
    const index = gallery.photos.indexOf(photo);
    return '<button class="gallery-frame" type="button" data-gallery="'+key+'" data-photo="'+index+
      '" aria-label="'+tr('Besarkan foto','Enlarge photo')+' · '+caption+'"><img data-original-photo src="'+
      coverEscape(photo.file)+'" alt="'+caption+'"></button>';
  }).join('');
  const grid = frames ? '<div class="gallery-grid gallery-count-'+inline.length+'">'+frames+'</div>' : '';
  return (frames ? '' : fallback)+'<figure class="original-photo">'+grid+details+'</figure>';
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
