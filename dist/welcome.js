import {mountGame} from './game.js?v=catch-1';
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
  main.innerHTML=`
    <div class="swap-landing video-landing">
      <video class="hero-video" autoplay muted loop playsinline preload="auto" disablepictureinpicture
        aria-hidden="true" tabindex="-1" data-testid="landing-hero-video"
        src="https://customer-assets-jai6qajn.emergentagent.net/job_swap-and-eat--0xgkmi11/artifacts/e1d5970a64d807e0_1214%281%29.mp4"></video>
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="video-landing-top">
        <a class="landing-wordmark" href="#home" aria-label="Swap Eat home" data-testid="landing-wordmark-link"><img src="./swap-eat-logo.png" alt="" width="36" height="36">Swap<span>Eat</span></a>
        <div class="landing-nav">
          <button type="button" class="welcome-game" data-testid="landing-game-button" aria-label="Play the Swap Eat catch game"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:17px;height:17px;vertical-align:-3px;margin-right:6px"><path d="M6 9h12a4 4 0 0 1 4 4v2.5a3.5 3.5 0 0 1-6.4 1.96L14.6 16H9.4l-1 1.46A3.5 3.5 0 0 1 2 15.5V13a4 4 0 0 1 4-4zm1.5 3v1.5H6V15h1.5v1.5H9V15h1.5v-1.5H9V12H7.5zm9.25 1a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm-3 2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z" fill="currentColor" stroke="none"/></svg>Play</button>
          <button type="button" class="welcome-leaderboard" data-action="leaderboard" data-testid="landing-leaderboard-button">Impact leaderboard</button>
        </div>
      </div>
      <div class="video-landing-bottom">
        <h1 id="swap-landing-title" tabindex="-1">Good food.<br><em>Closer to home.</em></h1>
        <div class="landing-account-buttons">
          <button type="button" class="primary" data-route="create-account" data-testid="landing-create-account-button">Create account</button>
          <button type="button" class="secondary" data-auth="signin" data-testid="landing-login-button">Log in</button>
        </div>
      </div>
    </div>`;
  const video=main.querySelector('.hero-video');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>{if(reducedMotion.matches){video.pause();video.removeAttribute('autoplay');}else video.play().catch(()=>{});};
  reducedMotion.addEventListener('change',sync);
  sync();
  let game=null;
  const gameBtn=main.querySelector('[data-testid="landing-game-button"]');
  if(gameBtn)gameBtn.onclick=()=>{if(!game)game=mountGame(main.querySelector('.video-landing'),{onExit:()=>{game.cleanup();game=null;}});};
  return ()=>{reducedMotion.removeEventListener('change',sync);game&&game.cleanup();game=null;};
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
        <a class="account-home-link" href="#home" data-testid="account-back-link">Back to Swap Eat</a>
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
