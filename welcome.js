const stories=[
  ['Find food around you','See extra portions from kitchens and neighbours nearby.','Two neighbours share a yellow Swap Eat tiffin at the door'],
  ['Choose how to share','Offer a free portion, arrange a swap, or find a paid deal.','Roti, dal, vegetables and rice in yellow Swap Eat takeaway boxes'],
  ['Arrange the pickup','Agree on the pickup details with the person sharing the food.','A baker hands over fresh buns in a yellow Swap Eat bag'],
  ['Confirm the handoff','Use the pickup code or QR when the food changes hands.','Neighbours share dinner around a table with a yellow Swap Eat food box'],
];
const categories=['Home-cooked meals','Fresh bakes','Vegetables','Snacks','Fruit','Ready-to-share portions'];
const storyDuration=5000;

const storySlides=()=>stories.map(([, ,alt],index)=>
  `<div class="landing-scene" data-scene="${index}" ${index?'hidden':''}><div class="landing-scene-photo image-loading" role="img" aria-label="${alt}"></div></div>`).join('');
const storyDots=()=>stories.map((_,index)=>`<button type="button" data-story="${index}" aria-label="Show photo ${index+1}"></button>`).join('');

export function googleAccountButton(){
  return '<button type="button" class="secondary google-auth" data-action="google"><img src="./google-g.svg" width="18" height="18" alt="">Continue with Google</button>';
}


export function mountWelcome(main){
  const categoryList=categories.map(category=>`<li>${category}</li>`).join('');
  main.innerHTML=`
    <div class="swap-landing">
      <div class="landing-top">
        <a class="landing-wordmark" href="#home" aria-label="Swap Eat home"><img src="./swap-eat-logo.png" alt="" width="36" height="36">Swap<span>Eat</span></a>
        <div class="landing-nav">
          <button type="button" data-welcome-scroll>How it works</button>
          <button type="button" class="welcome-leaderboard" data-action="leaderboard">Impact leaderboard</button>
        </div>
      </div>
      <section class="landing-main-hero" aria-labelledby="swap-landing-title">
        <div class="landing-hero-copy">
          <h1 id="swap-landing-title">Good food.<br><em>Closer to home.</em></h1>
          <p>Find extra portions from neighbouring homes, cafés and kitchens. Share a meal, make a swap, or pick up a deal.</p>
          <div class="landing-account-buttons">
            <button type="button" class="primary" data-route="create-account">Create account</button>
            <button type="button" class="secondary" data-auth="signin">Log in</button>
          </div>
        </div>
        <div class="landing-bag-stage">
          <div class="landing-bag-layer"><img class="landing-main-bag" src="./swapeat-hero-bag.webp" alt="" width="676" height="740" fetchpriority="high"></div>
          <img class="landing-accent-bag" src="./swapeat-bakery-bag.webp" alt="" width="457" height="500">
        </div>
      </section>
      <section class="landing-strip" aria-label="Food you can find">
        <div class="landing-ticker">
          <ul>${categoryList}</ul>
        </div>
      </section>
      <section class="landing-guide-section" aria-labelledby="landing-guide-title">
        <div class="landing-guide-head" data-landing-reveal>
          <h2 id="landing-guide-title" tabindex="-1">From someone’s kitchen<br>to your table.</h2>
          <p>Here’s how sharing and collecting food works on Swap Eat.</p>
        </div>
        <div class="landing-guide-card" data-landing-reveal>
          <div class="landing-scenes" aria-label="Food sharing photos">
            ${storySlides()}
          </div>
          <div class="landing-scene-copy">
            <div class="landing-scene-description" data-story-copy>
              <h3></h3><p></p>
            </div>
            <div class="landing-scene-controls">
              <button type="button" class="landing-arrow" data-landing-prev aria-label="Previous step">&#8592;</button>
              <div class="landing-scene-dots">${storyDots()}</div>
              <button type="button" class="landing-arrow" data-landing-next aria-label="Next step">&#8594;</button>
            </div>
          </div>
        </div>
      </section>
      <section class="landing-share-panel" data-landing-reveal>
        <div>
          <h2>Have a little extra?</h2>
          <p>List a meal from your household, restaurant, or store and choose where people can pick it up.</p>
          <button type="button" class="primary" data-route="create-account">Create account</button>
        </div>
        <img src="./swapeat-bakery-bag.webp" alt="" width="457" height="500" loading="lazy" decoding="async">
      </section>
      <footer class="landing-bottom">
        <span>Swap Eat</span>
        <a href="mailto:swapeatmail@gmail.com">Support</a>
      </footer>
    </div>`;

  const root=main.firstElementChild;
  const guide=root.querySelector('.landing-guide-card');
  const deck=mountStoryDeck(guide);
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===guide)deck.setVisible(entry.isIntersecting);
      if(entry.isIntersecting){
        entry.target.classList.add('is-revealed');
        if(entry.target!==guide)observer.unobserve(entry.target);
      }
    }
  },{threshold:.18});
  root.querySelectorAll('[data-landing-reveal]').forEach(section=>observer.observe(section));
  root.querySelector('[data-welcome-scroll]').onclick=()=>{
    const title=root.querySelector('#landing-guide-title');
    title.focus({preventScroll:true});
    title.scrollIntoView({behavior:deck.reducedMotion.matches?'instant':'smooth',block:'start'});
  };
  return ()=>{observer.disconnect();deck.stop();};
}

export function mountAccountWelcome(main){
  main.innerHTML=`
    <section class="account-welcome" aria-labelledby="accountWelcomeTitle">
      <div class="account-welcome-visual">
        <div class="landing-scenes" aria-label="Swap Eat food sharing photos">${storySlides()}</div>
        <div class="account-caption">
          <div data-story-copy><h3></h3><p></p></div>
          <div class="landing-scene-controls">
            <div class="landing-scene-dots">${storyDots()}</div>
            <button type="button" class="landing-arrow" data-landing-next aria-label="Next photo">&#8594;</button>
          </div>
        </div>
      </div>
      <div class="account-welcome-panel">
        <a class="account-home-link" href="#home">Back to Swap Eat</a>
        <div class="account-welcome-content">
          <img src="./swap-eat-logo.png" alt="" width="58" height="58">
          <h1 id="accountWelcomeTitle" tabindex="-1">Welcome to <span>Swap Eat</span></h1>
          <p>Join Swap Eat to share or pick up surplus meals in your neighbourhood.</p>
          <div class="account-welcome-actions">
            <button type="button" class="primary" data-auth="signup">Create account</button>
            ${googleAccountButton()}
            <button type="button" class="secondary" data-auth="signin">Log in</button>
          </div>
          <p class="error" role="alert"></p>
        </div>
      </div>
    </section>`;
  const deck=mountStoryDeck(main.querySelector('.account-welcome-visual'),true);
  deck.setVisible(true);
  return ()=>deck.stop();
}

function mountStoryDeck(root,account=false){
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const phone=account?matchMedia('(max-width: 680px)'):null;
  const scenes=[...root.querySelectorAll('.landing-scene')];
  const photos=scenes.map(scene=>scene.firstElementChild);
  const dots=[...root.querySelectorAll('[data-story]')];
  const gallery=root.querySelector('.landing-scenes');
  const heading=root.querySelector('[data-story-copy] h3');
  const description=root.querySelector('[data-story-copy] p');
  const canHover=matchMedia('(hover: hover)');
  let index=0,inView=false,timer,zoom,outgoingZoom,transition,swipeStart;
  const loadPhoto=new Image();
  loadPhoto.onload=loadPhoto.onerror=()=>photos.forEach(photo=>photo.classList.remove('image-loading'));
  loadPhoto.src='./welcome-scenes-yellow.webp';

  function show(next,direction=1){
    const previous=index;
    index=(next+stories.length)%stories.length;
    const moving=!reducedMotion.matches&&inView;
    const crossfade=phone?.matches&&moving&&previous!==index;
    outgoingZoom?.cancel();
    outgoingZoom=crossfade?zoom:null;
    if(crossfade)outgoingZoom?.pause();else zoom?.cancel();
    transition?.cancel();
    scenes.forEach((scene,i)=>{
      scene.hidden=i!==index&&!(crossfade&&i===previous);
      scene.style.zIndex=crossfade&&i===index?'1':'';
    });
    dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));
    [heading.textContent,description.textContent]=stories[index];
    if(moving){
      if(crossfade){
        transition=scenes[index].animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-in-out'});
        transition.onfinish=()=>{
          scenes[previous].hidden=true;
          scenes[index].style.zIndex='';
          outgoingZoom?.cancel();
          outgoingZoom=null;
        };
      }else if(previous!==index)transition=scenes[index].animate(
        [{opacity:0,translate:(direction*8)+'% 0'},{opacity:1,translate:'0 0'}],
        {duration:480,easing:'cubic-bezier(.2,.7,.25,1)'});
      zoom=photos[index].animate([{scale:1},{scale:phone?.matches?1.04:1.055}],{duration:storyDuration,fill:'forwards'});
    }
  }
  function schedule(){
    clearInterval(timer);
    const running=inView&&!reducedMotion.matches&&!document.hidden&&
      !(canHover.matches&&root.matches(':hover'))&&!root.querySelector(':focus-visible');
    if(running){
      zoom?.play();
      timer=setInterval(()=>show(index+1),storyDuration);
    }else zoom?.pause();
  }
  function refresh(){
    show(index);
    schedule();
  }
  const select=(next,direction)=>{show(next,direction);schedule();};
  dots.forEach((dot,i)=>dot.onclick=()=>select(i,i<index?-1:1));
  const previous=root.querySelector('[data-landing-prev]');
  if(previous)previous.onclick=()=>select(index-1,-1);
  root.querySelector('[data-landing-next]').onclick=()=>select(index+1,1);
  gallery.onpointerdown=event=>{swipeStart=[event.clientX,event.clientY];};
  gallery.onpointercancel=()=>{swipeStart=null;};
  gallery.onpointerup=event=>{
    if(!swipeStart)return;
    const dx=event.clientX-swipeStart[0],dy=event.clientY-swipeStart[1];
    swipeStart=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)select(index-Math.sign(dx),-Math.sign(dx));
  };
  root.addEventListener('pointerenter',schedule);
  root.addEventListener('pointerleave',schedule);
  root.addEventListener('focusin',schedule);
  root.addEventListener('focusout',()=>queueMicrotask(schedule));
  reducedMotion.addEventListener('change',refresh);
  phone?.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',schedule);
  refresh();
  return {
    reducedMotion,
    setVisible(visible){inView=visible;refresh();},
    stop(){
      inView=false;
      clearInterval(timer);
      zoom?.cancel();
      outgoingZoom?.cancel();
      transition?.cancel();
      reducedMotion.removeEventListener('change',refresh);
      phone?.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',schedule);
    }
  };
}
