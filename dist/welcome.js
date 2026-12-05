const stories=[
  ['Find food around you','See extra portions from kitchens and neighbours nearby.','Two neighbours share a yellow Swap Eat tiffin at the door'],
  ['Choose how to share','Offer a free portion, arrange a swap, or find a paid deal.','Roti, dal, vegetables and rice in yellow Swap Eat takeaway boxes'],
  ['Arrange the pickup','Agree on the pickup details with the person sharing the food.','A baker hands over fresh buns in a yellow Swap Eat bag'],
  ['Confirm the handoff','Use the pickup code or QR when the food changes hands.','Neighbours share dinner around a table with a yellow Swap Eat food box'],
];
const categories=['Home-cooked meals','Fresh bakes','Vegetables','Snacks','Fruit','Ready-to-share portions'];
const storyDuration=5000;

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
            <button type="button" class="primary" data-auth="signup">Create account</button>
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
          <div class="landing-ticker-track"><ul>${categoryList}</ul><ul aria-hidden="true">${categoryList}</ul></div>
        </div>
        <button type="button" class="landing-motion-toggle">Pause motion</button>
      </section>
      <section class="landing-guide-section" aria-labelledby="landing-guide-title">
        <div class="landing-guide-head" data-landing-reveal>
          <h2 id="landing-guide-title" tabindex="-1">From someone’s kitchen<br>to your table.</h2>
          <p>Here’s how sharing and collecting food works on Swap Eat.</p>
        </div>
        <div class="landing-guide-card" data-landing-reveal>
          <div class="landing-scenes" aria-label="Food sharing photos">
            ${stories.map(([, ,alt],i)=>`<div class="landing-scene" data-scene="${i}" ${i?'hidden':''}><div class="landing-scene-photo image-loading" role="img" aria-label="${alt}"></div></div>`).join('')}
          </div>
          <div class="landing-scene-copy">
            <div class="landing-scene-description">
              <h3></h3><p></p>
            </div>
            <div class="landing-scene-controls">
              <button type="button" class="landing-arrow" data-landing-prev aria-label="Previous step">&#8592;</button>
              <div class="landing-scene-dots">${stories.map((_,i)=>`<button type="button" data-story="${i}" aria-label="Show step ${i+1}"></button>`).join('')}</div>
              <button type="button" class="landing-arrow" data-landing-next aria-label="Next step">&#8594;</button>
            </div>
          </div>
        </div>
      </section>
      <section class="landing-share-panel" data-landing-reveal>
        <div>
          <h2>Have a little extra?</h2>
          <p>List a meal from your household, restaurant, or store and choose where people can pick it up.</p>
          <button type="button" class="primary" data-auth="signup">Create account</button>
        </div>
        <img src="./swapeat-bakery-bag.webp" alt="" width="457" height="500" loading="lazy" decoding="async">
      </section>
      <footer class="landing-bottom">
        <span>Swap Eat</span>
        <a href="mailto:swapeatmail@gmail.com">Support</a>
      </footer>
    </div>`;

  const root=main.firstElementChild;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,paused=false,inView=false,timer,zoom,transition,swipeStart;
  const scenes=[...root.querySelectorAll('.landing-scene')];
  const photos=scenes.map(scene=>scene.firstElementChild);
  const dots=[...root.querySelectorAll('[data-story]')];
  const guide=root.querySelector('.landing-guide-card');
  const gallery=root.querySelector('.landing-scenes');
  const copy=root.querySelector('.landing-scene-description');
  const heading=copy.querySelector('h3'),description=copy.querySelector('p');
  const toggle=root.querySelector('.landing-motion-toggle');
  const motionOff=()=>paused||media.matches;
  const loadPhoto=new Image();
  loadPhoto.onload=loadPhoto.onerror=()=>photos.forEach(photo=>photo.classList.remove('image-loading'));
  loadPhoto.src='./welcome-scenes-yellow.webp';

  function show(next,direction=1){
    const previous=index;
    index=(next+stories.length)%stories.length;
    zoom?.cancel();
    transition?.cancel();
    scenes.forEach((scene,i)=>{scene.hidden=i!==index;});
    dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));
    [heading.textContent,description.textContent]=stories[index];
    if(!motionOff()&&inView){
      if(previous!==index)transition=scenes[index].animate(
        [{opacity:0,translate:(direction*8)+'% 0'},{opacity:1,translate:'0 0'}],
        {duration:480,easing:'cubic-bezier(.2,.7,.25,1)'});
      zoom=photos[index].animate([{scale:1},{scale:1.055}],{duration:storyDuration,fill:'forwards'});
    }
  }

  function schedule(){
    clearInterval(timer);
    if(!motionOff()&&inView&&!document.hidden)timer=setInterval(()=>show(index+1),storyDuration);
  }
  function setMotion(){
    root.classList.toggle('motion-off',motionOff());
    toggle.textContent=motionOff()?'Play motion':'Pause motion';
    toggle.hidden=media.matches;
    show(index);
    schedule();
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===guide){
        inView=entry.isIntersecting;
        if(inView)show(index);else zoom?.cancel();
        schedule();
      }
      if(entry.isIntersecting&&entry.target.hasAttribute('data-landing-reveal')){
        entry.target.classList.add('is-revealed');
        if(entry.target!==guide)observer.unobserve(entry.target);
      }
    }
  },{threshold:.18});
  root.querySelectorAll('[data-landing-reveal]').forEach(section=>observer.observe(section));
  root.querySelector('[data-welcome-scroll]').onclick=()=>{
    const title=root.querySelector('#landing-guide-title');
    title.focus({preventScroll:true});
    title.scrollIntoView({behavior:motionOff()?'instant':'smooth',block:'start'});
  };
  const select=(next,direction)=>{show(next,direction);schedule();};
  dots.forEach((dot,i)=>dot.onclick=()=>select(i,i<index?-1:1));
  root.querySelector('[data-landing-prev]').onclick=()=>select(index-1,-1);
  root.querySelector('[data-landing-next]').onclick=()=>select(index+1,1);
  gallery.onpointerdown=event=>{swipeStart=[event.clientX,event.clientY];};
  gallery.onpointercancel=()=>{swipeStart=null;};
  gallery.onpointerup=event=>{
    if(!swipeStart)return;
    const dx=event.clientX-swipeStart[0],dy=event.clientY-swipeStart[1];
    swipeStart=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)select(index-Math.sign(dx),-Math.sign(dx));
  };
  toggle.onclick=()=>{paused=!paused;setMotion();};
  media.addEventListener('change',setMotion);
  document.addEventListener('visibilitychange',schedule);
  setMotion();
  return ()=>{
    clearInterval(timer);
    observer.disconnect();
    zoom?.cancel();
    transition?.cancel();
    media.removeEventListener('change',setMotion);
    document.removeEventListener('visibilitychange',schedule);
  };
}
