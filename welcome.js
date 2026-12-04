const stories=[
  ['Good food belongs on a table','Find meals shared by local kitchens and cafés.'],
  ['A little extra goes a long way','Share surplus from your kitchen with someone nearby.'],
  ['Good food brings neighbours together','Discover what’s available and arrange a local pickup.'],
  ['Give today’s bakes a second chance','Put unsold food to use before the day ends.'],
];
export function mountWelcome(main,registration) {
  main.innerHTML='<section class="welcome-shell">'+
    '<section class="welcome-story" aria-label="Ways to use Swap Eat"><div class="welcome-image" aria-hidden="true"></div>'+
    '<div class="welcome-story-inner"><p class="welcome-story-label">THE LOCAL FOOD SHARE</p><h2></h2><p class="welcome-description"></p>'+
    '<div class="welcome-controls"><div class="welcome-pages">'+stories.map((_,i)=>
      '<button type="button" data-story="'+i+'" aria-label="Show story '+(i+1)+'"></button>').join('')+
    '</div><button class="welcome-pause" type="button"></button></div></div></section>'+
    '<section class="welcome-intro"><div class="welcome-brand"><img src="./swap-eat-logo.png" alt="" width="42" height="42"> Swap<span>Eat</span></div>'+
    '<h1>Good food.<br>Closer to home.</h1><p>Find, share, and pick up surplus food from kitchens in your neighbourhood.</p>'+
    (registration?'<div class="welcome-buttons"><button type="button" class="primary" data-route="profile">Finish registration</button>'+
      '<button type="button" class="secondary" data-action="logout">Sign out</button></div>':
      '<div class="welcome-buttons"><button type="button" class="primary" data-auth="signup">Create account</button>'+
      '<button type="button" class="secondary" data-auth="signin">Log in</button></div>')+
    '</section></section>';
  const photo=main.querySelector('.welcome-image');
  const headline=main.querySelector('.welcome-story h2');
  const description=main.querySelector('.welcome-description');
  const dots=[...main.querySelectorAll('[data-story]')];
  const toggle=main.querySelector('.welcome-pause');
  let slide=0,timer,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(index){
    slide=index;
    photo.dataset.slide=String(index);
    [headline.textContent,description.textContent]=stories[index];
    dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));
  }
  function schedule(){
    clearInterval(timer);
    toggle.textContent=paused?'Play':'Pause';
    toggle.setAttribute('aria-label',paused?'Play stories':'Pause stories');
    if(!paused)timer=setInterval(()=>show((slide+1)%stories.length),5000);
  }
  dots.forEach((dot,index)=>dot.onclick=()=>{show(index);schedule();});
  toggle.onclick=()=>{paused=!paused;schedule();};
  show(0);
  schedule();
  return ()=>clearInterval(timer);
}
