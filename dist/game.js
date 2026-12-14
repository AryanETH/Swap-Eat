const FOODS=[
  {src:'./game/food-samosa.png',points:10},
  {src:'./game/food-mango.png',points:15},
  {src:'./game/food-croissant.png',points:10},
  {src:'./game/food-bowl.png',points:20},
];
const HAZARDS=['./game/hazard-stone.png','./game/hazard-phone.png'];
const BAG_SRC='./swapeat-hero-bag.webp';
const BEST_KEY='swapeat-catch-best';
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.3 1.1 4.3 2.6h4C15 6.1 16.3 5 18.3 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.3 12 21 12 21z" fill="currentColor" transform="scale(.92) translate(1,1)"/></svg>';

export function mountGame(host,{onExit}={}){
  const root=document.createElement('div');
  root.className='catch-game';
  root.setAttribute('data-testid','game-overlay');
  root.innerHTML=`
    <div class="catch-hud">
      <div class="catch-lives" data-testid="game-lives" aria-label="Lives left"></div>
      <button type="button" class="catch-exit" data-testid="game-exit-button" aria-label="Back to landing">&#8592; Exit</button>
      <div class="catch-score-panel" data-testid="game-score-panel">
        <span class="catch-score-label">Score</span>
        <strong class="catch-score" data-testid="game-score-value">0</strong>
        <span class="catch-best" data-testid="game-best-value">Best 0</span>
      </div>
    </div>
    <div class="catch-field" data-testid="game-field">
      <div class="catch-bag" data-testid="game-collector" role="img" aria-label="Swap Eat bag"></div>
    </div>
    <div class="catch-message" data-testid="game-start-screen">
      <div class="catch-message-card">
        <img src="${BAG_SRC}" alt="" width="84" height="92">
        <h2>Catch the good food</h2>
        <p>Slide the Swap Eat bag to catch samosas, mangoes, croissants and dal. Every catch scores. Stones and broken phones cost a life &mdash; you have three.</p>
        <button type="button" class="catch-start primary" data-testid="game-start-button">Play</button>
        <button type="button" class="catch-quit secondary" data-testid="game-back-button">Back to Swap Eat</button>
      </div>
    </div>`;
  host.appendChild(root);

  const field=root.querySelector('.catch-field');
  const bag=root.querySelector('.catch-bag');
  const scoreEl=root.querySelector('.catch-score');
  const bestEl=root.querySelector('.catch-best');
  const livesEl=root.querySelector('.catch-lives');
  const message=root.querySelector('.catch-message');
  bag.style.backgroundImage=`url('${BAG_SRC}')`;

  const state={
    running:false,over:false,score:0,lives:3,
    bagX:.5,speed:170,spawnIn:0,elapsed:0,
    items:[],raf:0,last:0,hiddenPause:false,
  };
  let best=Number(localStorage.getItem(BEST_KEY)||0);
  bestEl.textContent='Best '+best;

  const drawLives=()=>{
    livesEl.innerHTML=[0,1,2].map(i=>`<span class="catch-heart${i<state.lives?'':' lost'}" data-testid="game-life-${i+1}">${HEART}</span>`).join('');
  };
  const drawScore=()=>{scoreEl.textContent=state.score;};

  const bagRect=()=>{
    const w=field.clientWidth,h=field.clientHeight;
    const bagW=Math.min(120,Math.max(86,w*.09));
    const bagH=bagW*1.05;
    return {x:state.bagX*w-bagW/2,y:h-bagH-18,w:bagW,h:bagH};
  };
  const renderBag=()=>{
    const r=bagRect();
    bag.style.width=r.w+'px';bag.style.height=r.h+'px';
    bag.style.transform=`translate(${r.x}px,${r.y}px)`;
  };

  function spawn(){
    const w=field.clientWidth;
    const hazard=Math.random()<Math.min(.44,.2+state.elapsed/90);
    const pick=hazard?{src:HAZARDS[Math.random()*HAZARDS.length|0],points:0,hazard:true}
                     :FOODS[Math.random()*FOODS.length|0];
    const el=document.createElement('div');
    el.className='catch-item'+(pick.hazard?' hazard':'');
    el.style.backgroundImage=`url('${pick.src}')`;
    const size=Math.max(44,Math.min(70,w*.055));
    el.style.width=size+'px';el.style.height=size+'px';
    const x=(Math.random()*.84+.08)*w;
    el.style.transform=`translate(${x}px,${-size}px)`;
    field.appendChild(el);
    state.items.push({el,x,w:size,h:size,y:-size,vx:(Math.random()-.5)*26,spin:Math.random()*40-20});
  }

  function float(text,bad,cx,cy){
    const pop=document.createElement('span');
    pop.className='catch-float'+(bad?' bad':' good');
    pop.textContent=text;
    pop.style.left=cx+'px';pop.style.top=cy+'px';
    field.appendChild(pop);
    pop.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -46px'}],{duration:700,easing:'ease-out'}).onfinish=()=>pop.remove();
  }

  function hit(item){
    const cx=item.x+item.w/2,r=bagRect();
    if(item.hazard){
      state.lives--;drawLives();
      float('-1 life',true,cx,r.y);
      bag.animate([{translate:'0 0'},{translate:'-7px 0'},{translate:'7px 0'},{translate:'0 0'}],{duration:260});
      field.animate([{filter:'none'},{filter:'brightness(1.6) saturate(.7) hue-rotate(-25deg)'},{filter:'none'}],{duration:220});
      if(state.lives<=0)gameOver();
    }else{
      state.score+=item.points||10;
      drawScore();
      float('+'+(item.points||10),false,cx,r.y);
      bag.animate([{scale:1},{scale:1.08},{scale:1}],{duration:180,easing:'ease-out'});
    }
  }

  function step(now){
    if(!state.running)return;
    const dt=Math.min(.05,(now-state.last)/1000)||0;
    state.last=now;
    state.elapsed+=dt;
    state.speed=170+state.elapsed*9;
    state.spawnIn-=dt;
    if(state.spawnIn<=0){
      spawn();
      state.spawnIn=Math.max(.38,.95-state.elapsed*.011);
    }
    const r=bagRect();
    for(let i=state.items.length-1;i>=0;i--){
      const it=state.items[i];
      it.y+=state.speed*dt;
      it.x+=it.vx*dt;
      it.el.style.transform=`translate(${it.x}px,${it.y}px) rotate(${it.spin*state.elapsed}deg)`;
      const cy=it.y+it.h/2,cx=it.x+it.w/2;
      if(cy>=r.y&&cy<=r.y+r.h&&cx>=r.x-10&&cx<=r.x+r.w+10){
        it.el.remove();state.items.splice(i,1);hit(it);continue;
      }
      if(it.y>field.clientHeight){it.el.remove();state.items.splice(i,1);}
    }
    state.raf=requestAnimationFrame(step);
  }

  function start(){
    message.style.display='none';
    state.running=true;state.over=false;state.hiddenPause=false;state.last=performance.now();
    state.raf=requestAnimationFrame(step);
  }

  function gameOver(){
    state.running=false;state.over=true;
    cancelAnimationFrame(state.raf);
    state.items.forEach(it=>it.el.remove());state.items=[];
    if(state.score>best){best=state.score;localStorage.setItem(BEST_KEY,String(best));}
    bestEl.textContent='Best '+best;
    message.innerHTML=`
      <div class="catch-message-card">
        <img src="${BAG_SRC}" alt="" width="84" height="92">
        <h2>Out of lives!</h2>
        <p>You rescued <strong>${state.score}</strong> points of good food.<br>Best so far: <strong>${best}</strong>.</p>
        <button type="button" class="catch-start primary" data-testid="game-again-button">Play again</button>
        <button type="button" class="catch-quit secondary" data-testid="game-back-button">Back to Swap Eat</button>
      </div>`;
    message.style.display='grid';
  }

  function reset(){
    state.score=0;state.lives=3;state.speed=170;state.spawnIn=0;state.elapsed=0;
    state.items.forEach(it=>it.el.remove());state.items=[];
    drawScore();drawLives();
  }

  function stop(){state.running=false;cancelAnimationFrame(state.raf);}

  const pauseForHide=()=>{
    if(document.hidden&&state.running){stop();state.hiddenPause=true;}
    else if(!document.hidden&&state.hiddenPause){state.hiddenPause=false;state.last=performance.now();state.raf=requestAnimationFrame(step);}
  };

  const onPointer=e=>{
    if(!state.running)return;
    const rect=field.getBoundingClientRect();
    state.bagX=Math.min(.96,Math.max(.04,(e.clientX-rect.left)/rect.width));
    renderBag();
  };
  const onKey=e=>{
    if(!state.running)return;
    if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){state.bagX=Math.max(.04,state.bagX-.06);renderBag();e.preventDefault();}
    else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){state.bagX=Math.min(.96,state.bagX+.06);renderBag();e.preventDefault();}
  };

  root.addEventListener('pointermove',onPointer);
  root.addEventListener('pointerdown',onPointer);
  window.addEventListener('keydown',onKey);
  document.addEventListener('visibilitychange',pauseForHide);
  window.addEventListener('resize',renderBag);

  message.addEventListener('click',e=>{
    if(e.target.closest('.catch-start')){reset();start();}
    else if(e.target.closest('.catch-quit')){stop();cleanup();onExit&&onExit();}
  });

  function cleanup(){
    stop();
    root.removeEventListener('pointermove',onPointer);
    root.removeEventListener('pointerdown',onPointer);
    window.removeEventListener('keydown',onKey);
    document.removeEventListener('visibilitychange',pauseForHide);
    window.removeEventListener('resize',renderBag);
    root.remove();
  }

  drawScore();drawLives();renderBag();
  return {cleanup};
}
