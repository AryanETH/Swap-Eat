const searchEndpoint = 'https://photon.komoot.io/api/';
const cache = new Map();
let nextListId = 0;

export function addressSuggestions(response) {
  const choices=[];
  const seen=new Set();
  for (const feature of response?.features||[]) {
    const [lng,lat]=feature.geometry?.coordinates||[];
    if (!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)continue;
    const {name,housenumber,street,district,city,county,state,postcode,country}=feature.properties||{};
    const road=[housenumber,street].filter(Boolean).join(' ');
    const label=[...new Set([name,road,district,city||county,state,postcode,country].filter(Boolean))].join(', ');
    if (!label || seen.has(label))continue;
    seen.add(label);
    choices.push({label,point:{lat,lng}});
  }
  return choices;
}

async function searchAddresses(query,signal) {
  const key=query.toLocaleLowerCase();
  if (cache.has(key))return cache.get(key);
  const url=new URL(searchEndpoint);
  url.searchParams.set('q',query);
  url.searchParams.set('limit','6');
  const response=await fetch(url,{signal});
  if (!response.ok)throw new Error('Address search is unavailable.');
  const suggestions=addressSuggestions(await response.json());
  if (!signal.aborted) {
    cache.set(key,suggestions);
    if(cache.size>30)cache.delete(cache.keys().next().value);
  }
  return suggestions;
}

export function bindAddressSuggestions(input,onSelect) {
  const panel=document.createElement('div');
  panel.className='address-suggestions';
  panel.hidden=true;
  const list=document.createElement('div');
  list.id='address-options-'+(++nextListId);
  list.setAttribute('role','listbox');
  list.setAttribute('aria-label','Address suggestions');
  const status=document.createElement('div');
  status.setAttribute('role','status');
  const credit=document.createElement('small');
  credit.textContent='Photon / OpenStreetMap address search';
  panel.append(list,status,credit);
  input.closest('label').after(panel);
  input.setAttribute('role','combobox');
  input.setAttribute('aria-controls',list.id);
  input.setAttribute('aria-expanded','false');
  input.setAttribute('aria-autocomplete','list');
  let suggestions=[],active=-1,timer,controller;
  function close(){
    clearTimeout(timer);
    controller?.abort();
    panel.hidden=true;
    list.replaceChildren();
    suggestions=[];active=-1;
    input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
  }
  function choose(choice){
    input.value=choice.label.slice(0,input.maxLength>0?input.maxLength:180);
    close();
    onSelect(choice.point);
  }
  function move(index){
    active=index;
    for(const [i,option] of [...list.children].entries())
      option.setAttribute('aria-selected',String(i===active));
    input.setAttribute('aria-activedescendant',list.children[active].id);
  }
  input.addEventListener('input',()=>{
    close();
    const query=input.value.trim().replace(/\s+/g,' ');
    if(query.length<3)return;
    const request=new AbortController();
    controller=request;
    timer=setTimeout(async()=>{
      try {
        const found=await searchAddresses(query,request.signal);
        if(request.signal.aborted||!input.isConnected)return;
        suggestions=found;
        status.textContent=found.length?'':'No matches. You can enter the address and set the pin manually.';
        panel.hidden=false;
        input.setAttribute('aria-expanded',String(Boolean(found.length)));
        for (const [index,choice] of found.entries()) {
          const option=document.createElement('div');
          option.id=list.id+'-'+index;
          option.textContent=choice.label;
          option.setAttribute('role','option');
          option.setAttribute('aria-selected','false');
          option.onpointerdown=event=>event.preventDefault();
          option.onclick=()=>choose(choice);
          list.append(option);
        }
      } catch {
        if(request.signal.aborted||!input.isConnected)return;
        panel.hidden=false;
        status.textContent='Address search is unavailable. You can still set the pin manually.';
      }
    },450);
  });
  input.addEventListener('blur',close);
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden){event.preventDefault();event.stopPropagation();close();}
    else if(event.key==='Enter'&&active>=0){event.preventDefault();choose(suggestions[active]);}
    else if(suggestions.length&&['ArrowDown','ArrowUp'].includes(event.key)){
      event.preventDefault();
      move(active<0?(event.key==='ArrowDown'?0:suggestions.length-1):
        (active+(event.key==='ArrowDown'?1:-1)+suggestions.length)%suggestions.length);
    }
  });
  return close;
}

const localityLookups=new Map();
export function lookupPlaceName(point){
  const lat=point.lat.toFixed(2),lon=point.lng.toFixed(2);
  const key=lat+','+lon;
  if(!localityLookups.has(key)){
    const url=new URL('https://photon.komoot.io/reverse');
    url.search=new URLSearchParams({lat,lon,limit:'1'});
    localityLookups.set(key,fetch(url).then(response=>response.ok?response.json():null).then(result=>{
      const place=result?.features?.[0]?.properties;
      return place?.city||place?.district||place?.county||place?.state||'';
    }).catch(()=>'')); 
    if(localityLookups.size>25)localityLookups.delete(localityLookups.keys().next().value);
  }
  return localityLookups.get(key);
}
