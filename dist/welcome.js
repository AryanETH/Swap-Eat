const stories=[
  ['Share a little extra','Offer a portion from your kitchen to someone nearby.','Two neighbours share a yellow Swap Eat tiffin at the door'],
  ['Find food nearby','Pick up surplus meals from local kitchens and cafés.','Roti, dal, vegetables and rice in yellow Swap Eat takeaway boxes'],
  ['Give fresh bakes a second chance','Discover surplus from bakeries and shops in your area.','A baker hands over fresh buns in a yellow Swap Eat bag'],
  ['Bring neighbours together','Share, swap, and make the most of good food.','Neighbours share dinner around a table with a yellow Swap Eat food box'],
];
const storyDuration=5000;
export function mountWelcome(main,registration) {
  main.innerHTML='<section class="welcome-shell">'+
    '<section class="welcome-story" aria-label="Ways to use Swap Eat"><div class="welcome-photo"><div class="welcome-image image-loading" role="img"></div></div>'+
    '<div class="welcome-story-inner"><h2></h2><p class="welcome-description"></p>'+
    '<div class="welcome-controls"><div class="welcome-pages">'+stories.map((_,i)=>
      '<button type="button" data-story="'+i+'" aria-label="Show story '+(i+1)+'"></button>').join('')+
    '</div><button class="welcome-pause" type="button"></button></div></div></section>'+
    '<section class="welcome-intro"><div class="welcome-brand"><img src="./swap-eat-logo.png" alt="" width="42" height="42"> Swap<span>Eat</span></div>'+
    '<h1>Good food.<br>Closer to home.</h1><p>Find, share, and pick up surplus food from kitchens in your neighbourhood.</p>'+
    '<div class="welcome-buttons"><button type="button" class="primary" '+(registration?'data-route="profile"':'data-auth="signup"')+'>Create account</button>'+
    '<button type="button" class="secondary" '+(registration?'data-action="switch-login"':'data-auth="signin"')+'>Log in</button></div>'+
    '<button type="button" class="welcome-leaderboard" data-action="leaderboard">Impact leaderboard</button>'+
    '</section></section>';
  const photo=main.querySelector('.welcome-image');
  const preload=new Image();
  preload.onload=()=>photo.classList.remove('image-loading');
  preload.onerror=()=>photo.classList.remove('image-loading');
  preload.src='./welcome-scenes-yellow.webp';
  const headline=main.querySelector('.welcome-story h2');
  const description=main.querySelector('.welcome-description');
  const dots=[...main.querySelectorAll('[data-story]')];
  const toggle=main.querySelector('.welcome-pause');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let slide=0,timer,zoom,paused=reducedMotion.matches;
  function show(index){
    slide=index;
    zoom?.cancel();
    zoom=null;
    photo.dataset.slide=String(index);
    [headline.textContent,description.textContent]=stories[index];
    photo.setAttribute('aria-label',stories[index][2]);
    dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));
    if(!reducedMotion.matches){
      zoom=photo.animate([{scale:1},{scale:1.055}],{duration:storyDuration,fill:'forwards'});
      if(paused)zoom.pause();
    }
  }
  function schedule(){
    clearInterval(timer);
    toggle.textContent=paused?'Play':'Pause';
    toggle.setAttribute('aria-label',paused?'Play stories':'Pause stories');
    if(paused)zoom?.pause();
    else{
      zoom?.play();
      timer=setInterval(()=>show((slide+1)%stories.length),storyDuration);
    }
  }
  dots.forEach((dot,index)=>dot.onclick=()=>{show(index);schedule();});
  toggle.onclick=()=>{paused=!paused;schedule();};
  show(0);
  schedule();
  return ()=>{clearInterval(timer);zoom?.cancel();};
}
