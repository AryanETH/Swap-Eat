export function mountRequestPhotos(gallery,title,sources){
  const track=document.createElement('div');
  track.className='request-photo-track';
  track.setAttribute('aria-label',title+' photos');
  const images=sources.map((source,index)=>{
    const image=new Image();
    image.alt=title+' photo '+(index+1);
    image.decoding='async';
    image.src=source;
    return image;
  });
  track.append(...images);
  gallery.replaceChildren(track);
  if(images.length<2)return;

  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reducedMotion.matches;
  const controls=document.createElement('div');
  controls.className='request-photo-controls';
  controls.innerHTML='<button type="button" aria-label="Previous photo">&lsaquo;</button>'+
    '<span class="request-photo-count">1 / '+images.length+'</span>'+
    '<button type="button" aria-label="Next photo">&rsaquo;</button>'+
    '<button type="button" class="request-photo-pause"></button>';
  gallery.append(controls);
  const [previous,next,toggle]=controls.querySelectorAll('button');
  const count=controls.querySelector('.request-photo-count');
  const active=()=>Math.round(track.scrollLeft/track.clientWidth)||0;
  const shift=delta=>{
    const current=active();
    const index=(current+delta+images.length)%images.length;
    const wraps=Math.abs(current-index)>1||(delta===1&&index===0)||(delta===-1&&current===0);
    track.scrollTo({left:track.clientWidth*index,behavior:reducedMotion.matches||wraps?'instant':'smooth'});
  };
  previous.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);
  track.addEventListener('scroll',()=>{count.textContent=(active()+1)+' / '+images.length;},{passive:true});
  track.tabIndex=0;
  const updateToggle=()=>{
    toggle.textContent=paused?'Play':'Pause';
    toggle.setAttribute('aria-label',paused?'Play photo slideshow':'Pause photo slideshow');
  };
  toggle.onclick=()=>{paused=!paused;updateToggle();};
  updateToggle();
  const timer=setInterval(()=>{
    if(!gallery.isConnected){clearInterval(timer);return;}
    if(!paused&&!reducedMotion.matches&&!document.hidden&&!gallery.matches(':hover, :focus-within'))shift(1);
  },4500);
}
