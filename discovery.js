const KEY = 'swap-eat-discovery-v1';
const photoPattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const currency = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:2});
const photosById = new Map();
const foodOutlines=[
  'M25 57c-10 0-14-13-6-19-3-10 7-16 14-13 1-11 16-13 22-5 8-7 20-2 21 8 10 0 15 10 11 18 7 8 0 20-10 20H30m5-8c3 18 9 23 19 27 11-5 17-16 18-26M53 84V62m0 14-13-13m13 12 11-11',
  'M63 36c-10-7-22-1-27 9L20 79c-2 5 1 8 6 5l36-19c10-5 15-18 7-25m-7-7c-1-9 1-15 6-20m0 23c5-10 12-14 20-16m-15 20c6-4 12-4 18-2M44 42l8 8m-17 8 7 7m15-10 8 6',
  'M27 51c-19-4-18-20-8-26 16-11 52-11 67 0 11 8 10 22-7 26v27c0 5-3 8-8 8H35c-5 0-8-3-8-8zm13-13 9-8m3 10 9-8m4 9 9-8',
  'M18 45h64c0 23-12 37-32 37S18 68 18 45zm19 37h26m-27-49c-9-9 7-10 0-19m14 19c-8-8 7-11 0-19m14 19c-8-8 7-11 0-19'
];

function restore() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return {
      saved: new Set(Array.isArray(value?.saved) ? value.saved : []),
      basket: new Set(Array.isArray(value?.basket) ? value.basket : [])
    };
  } catch {
    return {saved: new Set(), basket: new Set()};
  }
}

export function createDiscovery({escape, icon, getPhotos, onChange, available, dietBadge, mapDirections, listingExpiry, cookedTime, publicContact, shareListingButton, verifiedBadge}) {
  const {saved, basket} = restore();
  const passed = new Set();
  const history = [];
  let photoIndex = 0;
  let presentation = '';
  let activeCard = null;

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify({saved:[...saved], basket:[...basket]}));
    } catch {}
  }

  function decide(item, action) {
    history.push({id:item.id, saved:saved.has(item.id), basket:basket.has(item.id)});
    passed.add(item.id);
    if (action === 'save') saved.add(item.id);
    if (action === 'basket') basket.add(item.id);
    photoIndex = 0;
    persist();
    onChange(action === 'save' ? 'Saved for later.' : action === 'basket' ? 'Added to your pickup basket.' : '');
  }

  function rewind() {
    const previous = history.pop();
    if (!previous) return;
    passed.delete(previous.id);
    if (!previous.saved) saved.delete(previous.id);
    if (!previous.basket) basket.delete(previous.id);
    persist();
    photoIndex = 0;
    onChange('Previous listing restored.');
  }

  function clearRequested(id) {
    if (basket.delete(id)) persist();
  }

  function price(item) {
    return item.mode === 'Deal' ? currency.format(item.price) : item.mode === 'Swap' ? 'Swap' : 'Free';
  }

  function swipeActions(active){
    return '<div class="swipe-dock" aria-label="Listing actions">'+
      [['rewind','rewind','Undo',history.length],['skip','pass','Pass',active],['save','save','Save',active],['basket','bag','Basket',active]]
        .map(([action,glyph,label,enabled])=>'<button type="button" class="swipe-action" data-swipe="'+action+'" '+(enabled?'':'disabled')+
          '><span class="swipe-action-icon">'+icon(glyph)+'</span>'+label+'</button>').join('')+'</div>';
  }

  function savedPhotos(root,items){
    const byId=new Map(items.map(item=>[item.id,item]));
    root.querySelectorAll('[data-saved-photo]').forEach(row=>{
      const item=byId.get(row.dataset.savedPhoto),target=row.querySelector('.media');
      if(!target||!item?.photoCount&&!item?.photos?.length)return;
      target.classList.add('thumbnail-loading');
      getPhotos(item).then(sources=>{
        if(!target.isConnected)return;
        const source=Array.isArray(sources)&&sources.find(photo=>photoPattern.test(photo));
        if(!source){target.classList.remove('thumbnail-loading');return;}
        const image=new Image();
        image.alt=item.title;
        const done=()=>target.classList.remove('thumbnail-loading');
        image.addEventListener('load',done,{once:true});
        image.addEventListener('error',done,{once:true});
        image.src=source;
        target.querySelector('img')?.remove();
        target.prepend(image);
        if(image.complete)done();
      }).catch(()=>target.classList.remove('thumbnail-loading'));
    });
  }

  function deck(root, items, user, requests, distanceLabel) {
    const candidates = items.filter(item => available(item) && item.owner !== user?.uid &&
      !requests.some(request => request.listing === item.id && request.buyer === user?.uid));
    const pending = candidates.filter(item => !passed.has(item.id));
    const item = pending[0];
    const signature = JSON.stringify([pending.length, candidates.length, history.length, item, item && distanceLabel(item), item && verifiedBadge(item)]);
    if (activeCard === root && signature === presentation && root.querySelector('.swipe-shell, .swipe-empty')) return;
    if (activeCard !== root || root.dataset.listing !== item?.id) photoIndex = 0;
    activeCard = root;
    presentation = signature;
    root.dataset.listing = item?.id || '';
    if (!item) {
      root.innerHTML = `<section class="swipe-empty swipe-finished">
        <button class="empty-deck-art" type="button" data-swipe="next-illustration" aria-label="Show another food illustration">
          <span></span><span></span><span class="empty-food-front" aria-hidden="true">${foodOutlines.map(path=>'<svg viewBox="0 0 100 100"><path d="'+path+'"/></svg>').join('')}</span>
        </button>
        <h2>A surplus meal once lived here.</h2>
        <button class="primary" type="button" data-empty-deck-cta data-action="browser-alerts">Notify me about updates</button>
        ${candidates.length ? '<button class="secondary" data-swipe="restart">Review again</button>' : ''}
      </section>`;
      root.onclick = event => {
        const action = event.target.closest('[data-swipe]')?.dataset.swipe;
        if (action === 'next-illustration') {
          const front=root.querySelector('.empty-food-front');
          const art=[...front.children];
          const current=art.reduce((best,node)=>Number(getComputedStyle(node).opacity)>Number(getComputedStyle(best).opacity)?node:best);
          const next=(art.indexOf(current)+1)%art.length;
          front.replaceChildren(...[...art.slice(next),...art.slice(0,next)].map(node=>node.cloneNode(true)));
        }
        if (action === 'restart') {
          passed.clear();
          history.length = 0;
          onChange();
        }
        if (action === 'rewind') rewind();
      };
      return;
    }

    const id = escape(item.id);
    const place = [item.providerName || item.provider, item.area, distanceLabel(item)].filter(Boolean).map(escape).join(' · ');
    root.innerHTML = `<div class="swipe-shell">
      <p class="swipe-count" aria-live="polite">${pending.length} ${pending.length === 1 ? 'listing' : 'listings'} nearby</p>
      <article class="swipe-card" tabindex="0" aria-labelledby="swipe-title" aria-describedby="swipe-hint">
        <div class="swipe-photo${item.photoCount||item.photos?.length?' thumbnail-loading':''}">${icon('food')}</div>
        <div class="swipe-progress" role="img" hidden></div>
        <button class="swipe-photo-key prev" data-swipe="photo-prev" aria-label="Previous photo">‹</button>
        <button class="swipe-photo-key next" data-swipe="photo-next" aria-label="Next photo">›</button>
        <span class="swipe-stamp" aria-hidden="true"></span>
        <div class="swipe-caption">
          <div class="swipe-tags"><span class="swipe-tag">${escape(price(item))}</span>${dietBadge(item.diet)}</div>
          <h2 id="swipe-title">${escape(item.title)}</h2>
          <p class="swipe-place">${icon('pin')}${place}${verifiedBadge(item)}</p>
          <div class="swipe-pickup-meta">${listingExpiry(item)}${cookedTime(item)}<span>${icon('food')} ${escape(item.servings)} ${escape(item.unit || 'servings')}</span></div>
          <div class="swipe-links"><button class="swipe-details" data-item="${id}">Food details ${icon('arrow')}</button>
          ${mapDirections(item,'swipe-details')}${publicContact(item,'swipe-details')}${shareListingButton(item,'swipe-details')}</div>
        </div>
      </article>
      ${swipeActions(true)}
      <p id="swipe-hint">Swipe left to pass, right to save, or up to add to your pickup basket.</p>
    </div>`;

    const card = root.querySelector('.swipe-card');
    const stamp = card.querySelector('.swipe-stamp');
    const imageWell = card.querySelector('.swipe-photo');
    let photos = /^[\d-]+[a-f\d-]*$/i.test(item.photo || '')
      ? ['https://images.unsplash.com/photo-' + item.photo + '?auto=format&fit=crop&w=1000&q=85']
      : [];

    function showPhoto(step = 0) {
      photoIndex = photos.length ? (photoIndex + step + photos.length) % photos.length : 0;
      imageWell.querySelector('img')?.remove();
      if (photos.length) {
        const image = new Image();
        image.alt = item.title + ' · photo ' + (photoIndex + 1) + ' of ' + photos.length;
        image.draggable = false;
        image.src = photos[photoIndex];
        imageWell.append(image);
      }
      const progress = card.querySelector('.swipe-progress');
      progress.hidden = photos.length < 2;
      progress.setAttribute('aria-label','Photo '+(photoIndex+1)+' of '+photos.length);
      progress.innerHTML = photos.map((_, index) =>
        '<span' + (index === photoIndex ? ' class="current"' : '') + '></span>').join('');
      card.querySelectorAll('.swipe-photo-key').forEach(button => {button.hidden = photos.length < 2;});
    }

    showPhoto();
    if (item.photoCount || item.photos?.length) {
      const key = item.id + ':' + (item.updatedAt||0) + ':' + item.photoCount;
      if (!photosById.has(key)) {
        photosById.set(key, getPhotos(item).catch(() => {
          photosById.delete(key);
          return [];
        }));
      }
      photosById.get(key).then(sources => {
        if (!card.isConnected) return;
        const uploaded = (Array.isArray(sources) ? sources : []).filter(source => photoPattern.test(source));
        if (uploaded.length) {
          photos = uploaded;
          showPhoto();
        }
        imageWell.classList.remove('thumbnail-loading');
      });
    }

    let gesture;
    let animating = false;
    function finish(action, focusControl = false) {
      if (animating) return;
      animating = true;
      const focused = document.activeElement;
      const control = focused?.dataset?.swipe;
      card.classList.remove('dragging');
      card.classList.add('leaving');
      card.style.transform = action === 'basket' ? 'translateY(-80%) scale(.92)' :
        `translateX(${action === 'skip' ? '-125%' : '125%'}) rotate(${action === 'skip' ? -14 : 14}deg)`;
      setTimeout(() => {
        decide(item, action);
        if (focusControl && root.isConnected) {
          (root.querySelector(`[data-swipe="${control}"]`) || root.querySelector('.swipe-card, button'))?.focus({preventScroll:true});
        }
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
    }

    root.onclick = event => {
      const action = event.target.closest('[data-swipe]')?.dataset.swipe;
      if (!action || animating) return;
      if (action === 'rewind') {
        rewind();
        (root.querySelector('[data-swipe="rewind"]:enabled') || root.querySelector('.swipe-card'))?.focus({preventScroll:true});
      } else if (action === 'photo-prev' || action === 'photo-next') {
        showPhoto(action === 'photo-next' ? 1 : -1);
      } else {
        finish(action, event.detail === 0);
      }
    };
    card.onkeydown = event => {
      if (event.target !== card || event.altKey || event.ctrlKey || event.metaKey) return;
      const action = {ArrowLeft:'skip', ArrowRight:'save', ArrowUp:'basket'}[event.key];
      if (!action) return;
      event.preventDefault();
      finish(action, true);
    };
    card.onpointerdown = event => {
      if (event.button !== 0 || !event.isPrimary || animating || event.target.closest('button,a')) return;
      gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
      card.setPointerCapture(event.pointerId);
    };
    function classify(dx, dy) {
      if (dy < -20 && -dy > Math.abs(dx) * 1.2) return 'basket';
      return dx < 0 ? 'skip' : 'save';
    }
    card.onpointermove = event => {
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      const action = classify(dx, dy);
      card.classList.add('dragging');
      card.style.transform = `translate(${dx * .86}px,${Math.min(30, dy) * .7}px) rotate(${dx / 24}deg)`;
      stamp.textContent = {skip:'Pass', save:'Save', basket:'Basket'}[action];
      stamp.dataset.direction = action;
      stamp.style.opacity = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - 16) / 75));
    };
    function resetGesture() {
      gesture = null;
      card.classList.remove('dragging');
      card.style.transform = '';
      stamp.style.opacity = '0';
    }
    card.onpointerup = event => {
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      resetGesture();
      const action = classify(dx, dy);
      if (action === 'basket' ? dy < -80 : Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * .65) finish(action);
      else if (Math.hypot(dx, dy) <= 8 && photos.length > 1) {
        const rect = card.getBoundingClientRect();
        showPhoto(event.clientX < rect.left + rect.width / 2 ? -1 : 1);
      }
    };
    card.onpointercancel = resetGesture;
    card.onlostpointercapture = () => {if (gesture) resetGesture();};
  }

  function collection(root, items, user, requests, media, inRange) {
    const ready = item => available(item) && inRange(item) && item.owner !== user?.uid &&
      !requests.some(request => request.listing === item.id && request.buyer === user?.uid);
    const listingById = new Map(items.map(item => [item.id, item]));
    const activeBasket = [...basket].map(id => listingById.get(id)).filter(item => item && ready(item));
    const total = activeBasket.filter(item => item.mode === 'Deal').reduce((sum, item) => sum + Number(item.price || 0), 0);

    function rows(ids, isBasket) {
      return [...ids].map(id => {
        const item = listingById.get(id);
        const canRequest = item && ready(item);
        return `<article class="saved-row" data-saved-photo="${escape(id)}">
          ${item ? media(item, 'saved-image') : '<div class="saved-image"></div>'}
          <div class="saved-copy"><h3>${escape(item?.title || 'Listing unavailable')}</h3>
          <p>${item ? escape(item.area + ' · ' + price(item)) : 'This listing is no longer in the feed.'}</p>
          ${item ? '<div class="listing-status-strip">'+dietBadge(item.diet)+listingExpiry(item)+cookedTime(item)+'</div>' : ''}
          <div class="actions">${item ? `<button class="secondary" data-item="${escape(id)}">Details</button>` : ''}
          ${canRequest ? isBasket ? `<button class="primary" data-request="${escape(id)}">Review pickup</button>`
            : `<button class="primary" data-save-action="add" data-listing="${escape(id)}" ${basket.has(id) ? 'disabled' : ''}>${basket.has(id) ? 'In basket' : 'Add to basket'}</button>`
            : '<span class="muted">'+(item && available(item) && !inRange(item) ? 'Outside your search radius' : 'Unavailable to request')+'</span>'}
          <button class="secondary" data-save-action="${isBasket ? 'remove-basket' : 'remove-saved'}" data-listing="${escape(id)}">Remove</button></div></div></article>`;
      }).join('');
    }

    root.innerHTML = `<div class="saved-page">
      <div class="section-head"><h1>Saved &amp; basket</h1><button class="secondary" data-route="dashboard">Discover food</button></div>
      <div class="saved-columns"><section aria-labelledby="basket-title"><h2 id="basket-title">Pickup basket <small>${basket.size}</small></h2>
      ${basket.size ? `<div class="basket-summary"><strong>Deal subtotal ${currency.format(total)}</strong><p>Review each pickup with its provider. Deal payment is arranged at pickup.</p></div>${rows(basket, true)}`
        : '<div class="empty">Add a listing to review its pickup.</div>'}</section>
      <section aria-labelledby="saved-title"><h2 id="saved-title">Saved food <small>${saved.size}</small></h2>
      ${saved.size ? rows(saved, false) : '<div class="empty">Listings you save will appear here.</div>'}</section></div></div>`;
    savedPhotos(root,items);
    root.querySelector('.saved-page').onclick = event => {
      const button = event.target.closest('[data-save-action]');
      if (!button) return;
      const {saveAction, listing} = button.dataset;
      if (saveAction === 'add') basket.add(listing);
      if (saveAction === 'remove-basket') basket.delete(listing);
      if (saveAction === 'remove-saved') saved.delete(listing);
      persist();
      onChange(saveAction === 'add' ? 'Added to pickup basket.' : 'Listing removed.');
    };
  }

  function clearCollected(items) {
    let changed=false;
    for(const item of items){
      if(item.status!=='collected')continue;
      if(saved.delete(item.id))changed=true;
      if(basket.delete(item.id))changed=true;
    }
    if(changed)persist();
  }
  return {deck, collection, clearRequested, clearCollected, get count() {return basket.size;}};
}
