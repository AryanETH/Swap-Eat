const L = globalThis.L; // Leaflet is loaded as a global by the CDN script in index.html
export const pickupRadiusKm = 3;

export function validPoint(point) {
  return Boolean(point) && Number.isFinite(point.lat) && Math.abs(point.lat)<=90 &&
    Number.isFinite(point.lng) && Math.abs(point.lng)<=180;
}

export function inPickupRange(origin, pickup, radiusKm=pickupRadiusKm) {
  return validPoint(origin) && validPoint(pickup) && distance(origin,pickup)<=radiusKm;
}

const radians = degrees => degrees * Math.PI / 180;
export function distance(a,b){
  const h = Math.sin(radians(b.lat-a.lat)/2)**2 +
    Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(radians(b.lng-a.lng)/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
}

export function getCurrentLocation(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation){
      reject(new Error('Location is unavailable on this device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(({coords})=>{
      const point={lat:coords.latitude,lng:coords.longitude};
      if(!validPoint(point)||coords.accuracy>300){
        reject(new Error('GPS is too approximate. Try again or choose a map pin.'));
        return;
      }
      resolve(point);
    },({code})=>reject(new Error(code===1
      ? 'Allow location access in your browser, then try again.'
      : 'Could not find your location. Try again or choose a map pin.')),
    {enableHighAccuracy:true,timeout:12000,maximumAge:0});
  });
}

const mapLibreCdn='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/';
const satelliteTiles='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg';
const streetAttribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const satelliteAttribution='<a href="https://cloudless.eox.at/">Sentinel-2 cloudless</a> by EOX IT Services GmbH (modified Copernicus Sentinel data 2016)';
let labelStyle;

function loadMapScript(src){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=resolve;
    script.onerror=()=>{script.remove();reject(new Error('Map resource unavailable.'));};
    document.head.append(script);
  });
}

function loadSatelliteLabels(){
  if(!labelStyle)labelStyle=(async()=>{
    if(!window.maplibregl)await loadMapScript(mapLibreCdn+'maplibre-gl.js');
    if(!L.maplibreGL)await loadMapScript('https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js');
    if(!document.querySelector('link[data-maplibre]')){
      const css=document.createElement('link');
      css.rel='stylesheet';
      css.href=mapLibreCdn+'maplibre-gl.css';
      css.dataset.maplibre='';
      document.head.append(css);
    }
    const response=await fetch('https://tiles.openfreemap.org/styles/liberty');
    if(!response.ok)throw new Error('Map labels unavailable.');
    const style=await response.json();
    const layers=style.layers.filter(layer=>layer['source-layer']==='boundary'||layer.type==='symbol');
    return {...style,layers:layers.map(layer=>{
      if(layer['source-layer']==='boundary')return {...layer,paint:{...layer.paint,
        'line-color':layer.id==='boundary_3'?'#ffffff':'#ffe59a','line-opacity':.9}};
      if(layer.layout?.['text-field'])return {...layer,paint:{...layer.paint,
        'text-color':'#ffffff','text-halo-color':'#202d28','text-halo-width':1.5}};
      return layer;
    })};
  })().catch(error=>{labelStyle=null;throw error;});
  return labelStyle;
}

function addMapMode(map,street){
  const imagery=L.tileLayer(satelliteTiles,{minZoom:0,maxZoom:22,maxNativeZoom:14,attribution:satelliteAttribution});
  const fallback=L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/overlay_base_3857/default/g/{z}/{y}/{x}.png',{
    maxZoom:22,maxNativeZoom:14,attribution:streetAttribution
  });
  let satellite=false,labels;
  const mode=L.control({position:'topright'});
  mode.onAdd=()=>{
    const container=L.DomUtil.create('div','map-mode-control');
    L.DomEvent.disableClickPropagation(container);
    const button=L.DomUtil.create('button','map-mode-button',container);
    button.type='button';
    button.textContent='Satellite';
    button.setAttribute('aria-pressed','false');
    button.onclick=async()=>{
      satellite=!satellite;
      button.textContent=satellite?'Default map':'Satellite';
      button.setAttribute('aria-pressed',String(satellite));
      if(!satellite){
        imagery.remove();
        fallback.remove();
        labels?.remove();
        labels=null;
        street.addTo(map);
        return;
      }
      street.remove();
      imagery.addTo(map);
      fallback.addTo(map);
      try{
        const style=await loadSatelliteLabels();
        if(!satellite||!button.isConnected)return;
        if(labels)return;
        labels=L.maplibreGL({style,interactive:false,attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · '+streetAttribution}).addTo(map);
        const vectorMap=labels.getMaplibreMap();
        vectorMap.once('idle',()=>{if(satellite&&button.isConnected)fallback.remove();});
      }catch{/* The raster labels remain available on browsers without WebGL. */}
    };
    return container;
  };
  mode.addTo(map);
  map.once('unload',()=>{satellite=false;});
}

export function createMap(element, center, zoom, {onLocate,requestLocation=getCurrentLocation}={}){
  if(!window.L) throw new Error('Map is unavailable. Try reloading.');
  const map=L.map(element,{touchZoom:true,scrollWheelZoom:true,zoomControl:true,maxZoom:22}).setView([center.lat,center.lng],zoom);
  const street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:22,maxNativeZoom:19,attribution:streetAttribution
  }).addTo(map);
  addMapMode(map,street);
  const locator=L.control({position:'bottomright'});
  locator.onAdd=()=>{
    const panel=L.DomUtil.create('div','map-locator');
    L.DomEvent.disableClickPropagation(panel);
    const button=L.DomUtil.create('button','map-locate-button',panel);
    button.type='button';
    button.title='Use current location';
    button.setAttribute('aria-label',button.title);
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>';
    const status=L.DomUtil.create('div','map-locate-status',panel);
    status.setAttribute('role','status');
    const isVisible=()=>panel.isConnected&&!element.hidden&&!element.closest('dialog:not([open])');
    button.onclick=async()=>{
      button.disabled=true;
      status.textContent='Finding location…';
      try{
        const point=await requestLocation();
        status.textContent='';
        if(!point||!isVisible())return;
        if(onLocate)onLocate(point);
        else map.setView(point,Math.max(map.getZoom(),16),{animate:false});
      }catch(error){
        if(isVisible())status.textContent=error.message;
      }finally{button.disabled=false;}
    };
    return panel;
  };
  locator.addTo(map);
  return map;
}

export async function encodePhotos(files){
  const selected=Array.from(files);
  if(selected.length>3) throw new Error('Choose up to three photos.');
  return Promise.all(selected.map(async file=>{
    if(!file.type.startsWith('image/') || file.size>20*1024*1024)
      throw new Error('Choose image files under 20 MB each.');
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();
      image.src=url;
      await image.decode().catch(()=>{throw new Error('Use a browser-supported photo, such as JPEG, PNG or WebP.');});
      const canvas=document.createElement('canvas');
      const context=canvas.getContext('2d');
      for(const limit of [960,720,480,320,200]){
        const scale=Math.min(1,limit/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*scale));
        canvas.height=Math.max(1,Math.round(image.height*scale));
        context.fillStyle='white';
        context.fillRect(0,0,canvas.width,canvas.height);
        context.drawImage(image,0,0,canvas.width,canvas.height);
        const output=canvas.toDataURL('image/jpeg',.72);
        if(output.length<=120000)return output;
      }
      throw new Error('This photo could not be compressed. Choose another one.');
    }finally{ URL.revokeObjectURL(url); }
  }));
}

export function localDateTime(time) {
  const value=new Date(time);
  return new Date(value.getTime()-value.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
export function expiryCountdown(deadline, now=Date.now()) {
  if (!Number.isFinite(deadline)) return 'Expiry unavailable';
  const remaining=Math.ceil((deadline-now)/1000);
  if (remaining<=0) return 'Expired';
  const hours=Math.floor(remaining/3600);
  const minutes=Math.floor(remaining/60)%60;
  const seconds=remaining%60;
  const pad=value=>String(value).padStart(2,'0');
  return 'T−'+pad(hours)+':'+pad(minutes)+':'+pad(seconds);
}

export function defaultPickupDeadline(now=Date.now()) {
  return localDateTime(now+2*60*60*1000);
}

export function parsePickupCoordinates(value) {
  let text=value.trim();
  try {text=decodeURIComponent(text);} catch {}
  const number='([+-]?[0-9]+(?:[.][0-9]+)?)';
  const pair=number+' *, *'+number;
  const marked=text.match(new RegExp('!3d'+number+'!4d'+number));
  const match=marked||text.match(new RegExp('(?:^|@|[?&](?:q|ll|query|destination)=)'+pair+'(?=$|[,&/#?])'));
  const point=match&&{lat:Number(match[1]),lng:Number(match[2])};
  return validPoint(point)?point:null;
}

export function directionsUrl(point) {
  if (!validPoint(point)) return '';
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');
  url.searchParams.set('destination',point.lat+','+point.lng);
  return url.href;
}
