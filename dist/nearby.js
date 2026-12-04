export const pickupRadiusKm = 3;

export function validPoint(point) {
  return Boolean(point) && Number.isFinite(point.lat) && Math.abs(point.lat)<=90 &&
    Number.isFinite(point.lng) && Math.abs(point.lng)<=180;
}

export function inPickupRange(origin, pickup) {
  return validPoint(origin) && validPoint(pickup) && distance(origin,pickup)<=pickupRadiusKm;
}

const radians = degrees => degrees * Math.PI / 180;
export function distance(a,b){
  const h = Math.sin(radians(b.lat-a.lat)/2)**2 +
    Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(radians(b.lng-a.lng)/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));
}

export function createMap(element, center, zoom){
  if(!window.L) throw new Error('Map is unavailable. Try reloading.');
  const map=L.map(element,{touchZoom:true,scrollWheelZoom:true,zoomControl:true}).setView([center.lat,center.lng],zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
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

export async function lookupDeviceAddress(point) {
  if (!validPoint(point)) return '';
  const url=new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
  url.searchParams.set('latitude',point.lat);
  url.searchParams.set('longitude',point.lng);
  url.searchParams.set('localityLanguage','en');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6500);
  try {
    const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});
    if (!response.ok) throw new Error('Address lookup is unavailable.');
    const data=await response.json();
    const parts=[data.locality,data.city,data.postcode]
      .filter(value=>typeof value==='string'&&value.trim()).map(value=>value.trim());
    return [...new Set(parts)].join(', ').slice(0,90);
  } finally {
    clearTimeout(timeout);
  }
}
