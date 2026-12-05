const searchEndpoint = 'https://photon.komoot.io/api/';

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

export async function findAddress(query){
  const url=new URL(searchEndpoint);
  url.searchParams.set('q',query);
  url.searchParams.set('limit','1');
  url.searchParams.set('countrycode','IN');
  const response=await fetch(url,{signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error('Address search unavailable. You can still place a pin on the map.');
  return addressSuggestions(await response.json())[0]||null;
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
