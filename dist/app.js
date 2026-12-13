const L = globalThis.L; // Leaflet is loaded as a global by the CDN script in index.html
import * as data from './data.js?v=request-identity-1';
import {alertsEnabled,changeAlerts,showAlert} from './web-alerts.js?v=community-1';
import {findAddress,lookupPlaceName} from './address-search.js?v=onboarding-map-1';
import {mountWelcome,mountAccountWelcome,googleAccountButton} from './welcome.js?v=phone-polish-1';
import {bindListingCamera} from './listing-camera.js?v=household-swap-1';
import {foodNames,impactSource,landfillImpactMg,listedFoodGrams,pickupImpact,rankPickupImpact} from './impact.js?v=public-impact-1';
import {createMap,getCurrentLocation,distance,encodePhotos,inPickupRange,validPoint,localDateTime,parsePickupCoordinates,defaultPickupDeadline,directionsUrl,expiryCountdown} from './nearby.js?v=onboarding-map-1';
import {mountRequestPhotos} from './request-photos.js?v=public-impact-1';
import {createDiscovery} from './discovery.js?v=listing-cta-1';

const paths={
  bell:'M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12a2 2 0 0 0 4 0',
  swap:'M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4',
  pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M12 10h.01',
  search:'M21 21l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  explore:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  inbox:'M4 4h16v16H4zM4 13h5l1 3h4l1-3h5',
  bag:'M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4',
  list:'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5',
  plus:'M12 5v14M5 12h14',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0',
  food:'M4 14h16m-15 0a7 7 0 0 1 14 0M2 18h20m-10-11V5',
  time:'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  chevron:'m6 9 6 6 6-6',
  navigation:'M3 11 21 3l-8 18-2-8-8-2Z',
  share:'M12 15V3m-4 4 4-4 4 4M7 11H4v10h16V11h-3',
  trophy:'M8 21h8m-4-5v5M8 4h8v7a4 4 0 1 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4',
  leaf:'M20 4c-8 0-13 3-13 9a4 4 0 0 0 4 4c6 0 9-5 9-13ZM4 20l9-9',
  plate:'M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm3 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  store:'M3 9l2-5h14l2 5v3H3V9Zm2 3v8h14v-8M9 20v-5h6v5',
  filter:'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4',
  rewind:'M8 6 4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3',
  pass:'m6 6 12 12M18 6 6 18',
  save:'M12 20 4 12a4.8 4.8 0 0 1 7-6l1 1 1-1a4.8 4.8 0 0 1 7 6Z',
  sort:'M8 4v16m-3-3 3 3 3-3m4-13h5m-5 5h4m-4 5h2',
  mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6',
  phone:'M6 3h4l2 5-3 2c1 2 3 4 5 5l2-3 5 2v4c0 2-2 3-4 3C9 20 4 15 3 7c0-2 1-4 3-4Z',
  camera:'M4 7h4l2-2h4l2 2h4v12H4ZM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  locate:'M12 2v4m0 12v4M2 12h4m12 0h4M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
const $=(id)=>document.getElementById(id);
const escape=(value)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const categories=['Meals','Bakery','Produce'];
const modes=['Share','Swap','Deal'];
const diets=['Veg','Non-veg'];
const dashboardCategories=[
  ['Meals','Meals','1546833999-b9f581a1996d'],
  ['Bakery','Bakery','1509440159596-0249088772ff'],
  ['Produce','Produce','1512621776951-a57141f2eefd'],
  ['Share','Free food','1571771894821-ce9b6c11b08e'],
  ['Swap','Swaps','1528735602780-2552fd46c7af'],
  ['Deal','Deals','1607958996333-41aef7caefaa']
];
const gridPresentation=new WeakMap();
const nav=[['home','Home','food'],['dashboard','Discover','explore'],['saved','Saved','save'],['requests','Requests','inbox'],['listings','My listings','list']];
const modeText={Share:'Free',Swap:'Swap',Deal:'Deal'};
const dialog=$('dialog');
const fmt=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short'});
const date=(value)=>fmt.format(new Date(value));
const labels={pending:'Pending',accepted:'Accepted',collected:'Collected',declined:'Declined',cancelled:'Cancelled',available:'Available',reserved:'Already requested',expired:'Expired',removed:'Delisted'};
let listings=[], requests=[], user=null, view='', category='All', search='', sort='new', requestTab='sent', toastTimer;
const indiaCenter = {lat:22.5,lng:79};
const locationKey = 'swap-eat-saved-locations-v1';
let profile=null,profileLoading=false,profileResume=null,stopRegistrationCamera=null;
let initialPinPrompted=false,onboardingAddress=null,providerKind=null;
let publicLeaderboardProfile=null,stopLeaderboard=null,refreshPersonalImpact=null;
let alertListingIds=null,alertRequestStates=null,providerStatusSeen=false;
let authReady=false,listingsReady=false,requestsReady=false,stopPickupScanner=null;
let marketMap, mapPins, radius, radiusOutline, userMarker, showMap=true, picker;
let listingCamera=null,welcomeCleanup=null,welcomeKind=null,placeLookupKey='',displayPlace='';
let listingDetailsId;
const collectedListingIds=new Set();
const collectedPickupIds=new Set();
let radiusMeters=3000, draggingRadius=false, fitRadius=true;
let providerReview=null, verifiedProviders=new Set(), adminAllowed=false, stopPrivateUpdates=()=>{};
let position, selectedAddressId=null, gpsLocation=false, gpsAttempt=0;
let placeDraft;
const savedAddresses=readAddresses();

function readAddresses(){
  try {
    const stored=JSON.parse(localStorage.getItem(locationKey));
    if (!stored || !Array.isArray(stored.addresses)) return [];
    selectedAddressId=stored.selected;
    return stored.addresses.filter(entry=>typeof entry?.id==='string' && typeof entry.label==='string' && validPoint(entry.point));
  } catch {return [];}
}

function saveAddresses(){
  try {
    localStorage.setItem(locationKey,JSON.stringify({selected:selectedAddressId,addresses:savedAddresses}));
  } catch {
    toast('This browser could not save the address for next time.');
  }
}

const selectedAddress=()=>savedAddresses.find(entry=>entry.id===selectedAddressId);
const pickupAddress=()=>profile?.address||onboardingAddress;
const onboardingKey=uid=>'swap-eat-pickup-draft:'+uid;
function readPickupDraft(uid){
  try{
    const address=JSON.parse(localStorage.getItem(onboardingKey(uid)));
    return validPoint(address?.point)&&address.label?address:null;
  }catch{return null;}
}
function savePickupDraft(address){
  onboardingAddress=address;
  try{localStorage.setItem(onboardingKey(user.uid),JSON.stringify(address));}catch{}
}
function clearPickupDraft(){
  onboardingAddress=null;
  try{localStorage.removeItem(onboardingKey(user.uid));}catch{}
}
position=selectedAddress()?.point;
function locationLabel(){
  const selected=selectedAddress();
  if(selected&&!unnamedLocation(selected.label))return selected.label;
  const registeredAddress=!selected&&!gpsLocation&&pickupAddress();
  if(registeredAddress?.label&&!unnamedLocation(registeredAddress.label))return registeredAddress.label;
  return displayPlace || (gpsLocation?'Current location':selected||registeredAddress?'Saved location':'Choose location');
}
function unnamedLocation(label){
  return label==='Pinned location'||/^[-+]?\d+(?:\.\d+)?\s*,\s*[-+]?\d+(?:\.\d+)?$/.test(label);
}
function resolveHeaderPlace(){
  const selected=selectedAddress();
  const address=selected||pickupAddress();
  const point=gpsLocation?position:address&&unnamedLocation(address.label)?address.point:null;
  const key=point?point.lat+','+point.lng:'';
  if(key===placeLookupKey)return;
  placeLookupKey=key;displayPlace='';
  if(!validPoint(point))return;
  lookupPlaceName(point).then(place=>{
    if(key!==placeLookupKey||!place)return;
    displayPlace=place;
    updateLocationHeader();
    const location=$('marketLocation');
    if(location)location.textContent='Within '+radiusText()+' · '+place;
  });
}
const browseView=()=>view==='home'||view==='dashboard';
const verifiedBadge=item=>item && ['Restaurant','Store'].includes(item.provider) && verifiedProviders.has(item.owner)
  ? '<span class="verified-provider" title="Documents reviewed by Swap Eat" aria-label="Verified provider">✓</span>' : '';
const nearbyListing=item=>inPickupRange(position,item?.location,radiusMeters/1000);
const withinPickupLimit=item=>inPickupRange(position,item?.location);

function updateLocationHeader(){
  const button=$('location');
  resolveHeaderPlace();
  const place=locationLabel();
  button.innerHTML=icon('pin')+'<span class="location-name">'+escape(place.split(',').slice(0,2).join(','))+'</span>'+icon('chevron');
  button.title=place;
  button.setAttribute('aria-label','Change search location: '+place);
}

function changeLocation(point){
  position=point;
  fitRadius=true;
  render();
}

function chooseAddress(entry){
  if (!entry) return;
  gpsAttempt++;gpsLocation=false;
  selectedAddressId=entry.id;
  saveAddresses();
  dialog.close();
  changeLocation(entry.point);
}

async function requestSearchLocation(){
  const attempt=++gpsAttempt;
  try{
    const point=await getCurrentLocation();
    return attempt===gpsAttempt?point:null;
  }catch(error){
    if(attempt===gpsAttempt)throw error;
    return null;
  }
}
function useSearchPoint(point){
  gpsLocation=true;
  selectedAddressId=null;
  showMap=true;
  if(!browseView())go('home');
  changeLocation(point);
}
async function useCurrentSearchLocation(button){
  const status=$('searchLocationStatus');
  button.disabled=true;
  status.textContent='Finding location…';
  try{
    const point=await requestSearchLocation();
    status.textContent='';
    if(!point||!button.isConnected||!dialog.open)return;
    dialog.close();
    useSearchPoint(point);
  }catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
}

function openLocation(){
  modal('Choose location','<div class="location-menu">'+
    '<button class="location-choice" data-action="add-address">'+icon('pin')+
    '<span><strong>Set a location on the map</strong></span></button>'+
    '<button class="location-choice" data-action="current-search-location">'+icon('locate')+
    '<span><strong>Use current location</strong></span></button><div id="searchLocationStatus" role="status"></div>'+

    (selectedAddress()?'<button class="location-choice" data-action="rename-pin">'+icon('pin')+
      '<span><strong>Rename selected pin</strong></span></button>':'')+
    (savedAddresses.length?'<h3>Saved addresses</h3>':'')+
    savedAddresses.map(entry=>'<button class="location-choice" data-location-id="'+escape(entry.id)+'">'+icon('pin')+
    '<span><strong>'+escape(entry.label)+'</strong><small>'+
    (entry.id===selectedAddressId?'Selected':'Browse within 3 km')+'</small></span></button>').join('')+'</div>');
}

function renamePin(){
  const entry=selectedAddress();
  if (!entry) return;
  form('Name this location','<label>Location name<input name="label" required maxlength="90" value="'+
    escape(entry.label==='Pinned location'?'':entry.label)+'"></label>','Save location name',async({label})=>{
    label=label.trim();
    if (!label) throw new Error('Enter a location name.');
    entry.label=label;
    saveAddresses();
    dialog.close();
    render();
  });
}
function openMapLocation({title,address,onSave,confirm='Use map pin'}){
  placeDraft=null;
  form(title,
    '<div id="addressMap" class="map picker" aria-label="Location map"><div class="pickup-pin-marker" aria-hidden="true"><span></span></div></div>'+
    '<div class="pin-picker-fields"><div class="pin-search"><label>Address or place name<input name="label" type="text" maxlength="180" autocomplete="off" placeholder="e.g. New Market, Bhopal" value="'+
    escape(address?.label||'')+'"></label><button class="secondary" type="button" data-action="find-map-address">Find</button></div>'+
    '<p class="pin-picker-row" id="addressStatus" role="status">Move the map to line up your location with the pin.</p>'+
    '<details class="pin-coordinates"><summary>Enter coordinates</summary>'+coordinatePicker('browse-coordinates')+'</details></div>',
    confirm,async values=>{
      const point=picker?picker.getCenter().wrap():placeDraft;
      if(!validPoint(point))throw new Error('Pick a location on the map.');
      const label=values.label.trim()||'Pinned location';
      await onSave({label,point:{lat:point.lat,lng:point.lng}});
    });
  dialog.classList.add('pin-dialog');
  const start=address?.point||position;
  if(!window.L){
    $('addressMap').hidden=true;
    $('addressStatus').textContent='Map unavailable. Enter coordinates to set your location.';
    placeDraft=address?.point||null;
    return;
  }
  picker=createMap($('addressMap'),start||indiaCenter,start?16:5,{onLocate(point){
    picker.setView(point,Math.max(picker.getZoom(),17),{animate:false});
    setAddressPin(point);
  }});
  const map=picker;
  map.on('moveend',()=>setAddressPin(map.getCenter().wrap()));
  requestAnimationFrame(()=>{if(picker===map)map.invalidateSize({pan:false});});
}

async function findMapAddress(button){
  const input=button.closest('.pin-search').querySelector('input');
  const status=$('addressStatus');
  const query=input.value.trim();
  if(query.length<3){status.textContent='Enter at least three characters to search.';input.focus();return;}
  const map=picker;
  button.disabled=true;
  status.textContent='Searching for the address.';
  try{
    const choice=await findAddress(query);
    if(!button.isConnected||!dialog.open||map!==picker||input.value.trim()!==query)return;
    if(!choice){status.textContent='Address not found. You can still place a pin on the map.';return;}
    if(map)map.setView([choice.point.lat,choice.point.lng],16,{animate:false});
    setAddressPin(choice.point);
  }catch{
    if(button.isConnected)status.textContent='Address search unavailable. You can still place a pin on the map.';
  }finally{button.disabled=false;}
}

function addAddress(){
  openMapLocation({title:'Choose search location',onSave:address=>{
    const entry={id:crypto.randomUUID(),...address};
    savedAddresses.push(entry);
    chooseAddress(entry);
  }});
}

function selectPickupLocation(onSave,existing=pickupAddress()){
  openMapLocation({title:'Set your pickup location',address:existing,confirm:'Confirm location',onSave});
}

function startPickupOnboarding(resume){
  initialPinPrompted=true;
  selectPickupLocation(async address=>{
    if(!user)return;
    if(profile?.registered&&profile.name&&profile.phone){
      await data.saveProfile(profile.name,profile.phone,{address});
      profile={...profile,address};
      clearPickupDraft();
    }else savePickupDraft(address);
    selectedAddressId=null;
    gpsLocation=false;
    saveAddresses();
    dialog.close();
    changeLocation(address.point);
    if(resume)resume();
    else if(!profile?.registered)chooseProviderType();
  });
}

function chooseProviderType(){
  modal('How will you share food?',
    '<div class="provider-choices"><button class="secondary" data-onboarding-provider="household">'+icon('user')+' Household</button>'+
    '<button class="secondary" data-onboarding-provider="business">'+icon('store')+' Restaurant or store</button>'+
    '<button class="secondary" data-action="close">Browse food</button></div>');
}
function setAddressPin({lat,lng}){
  if (!$('addressStatus') || !validPoint({lat,lng})) return;
  placeDraft={lat,lng};
  $('addressStatus').textContent=picker?'Pin set. Move the map to adjust.':'Pin set from coordinates.';
}

function coordinatePicker(action) {
  return '<div class="coordinate-picker"><label>Exact location<input class="map-coordinates" type="text" autocomplete="off" placeholder="Latitude, longitude or full Google Maps link"></label>'+
    '<button class="secondary" type="button" data-action="'+action+'">Set exact pin</button></div>';
}
function placeExactPin(button,setPin) {
  const input=button.closest('.coordinate-picker').querySelector('input');
  const point=parsePickupCoordinates(input.value);
  if (!point) {
    toast('Enter latitude and longitude, or paste a full Google Maps link with coordinates.');
    input.focus();
    return;
  }
  picker?.setView([point.lat,point.lng],17,{animate:false});
  setPin(point);
}
function dietBadge(diet){
  const variant=diet==='Veg'?'veg':diet==='Non-veg'?'nonveg':'unknown';
  const label=variant==='unknown'?'Diet not specified':diet;
  return '<span class="diet-badge diet-'+variant+'"><span class="diet-symbol" aria-hidden="true"></span>'+escape(label)+'</span>';
}
function mapDirections(item,styling=''){
  const url=directionsUrl(item?.location);
  return url?'<a class="pickup-directions '+styling+'" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+
    icon('navigation')+' Directions</a>':'';
}
function publicContact(item,styling=''){
  const phone=item?.publicPhone;
  if (typeof phone!=='string' || !/^\+?[0-9]{7,15}$/.test(phone)) return '';
  return '<a class="pickup-contact '+styling+'" href="tel:'+phone+'">'+icon('phone')+' '+escape(phone)+'</a>';
}
function shareListingButton(item,style='secondary'){
  return '<button type="button" class="listing-share '+style+'" data-share-listing="'+escape(item.id)+'">'+icon('share')+' Share</button>';
}
async function shareListing(item){
  if (!item || !available(item)) return toast('This listing is no longer available.');
  const url=new URL(location.href);
  url.hash='listing/'+encodeURIComponent(item.id);
  try {
    if (navigator.share) await navigator.share({title:item.title,text:'See this listing on Swap Eat',url:url.href});
    else {
      await navigator.clipboard.writeText(url.href);
      toast('Listing link copied');
    }
  } catch (error) {
    if (error.name!=='AbortError') toast('Could not share the link.');
  }
}
function listingExpiry(item){
  if (item.status==='expired') return '<span class="listing-expiry">'+icon('time')+' Expired</span>';
  if (['removed','collected'].includes(item.status)) return '';
  const deadline=Number.isFinite(item.pickupAt)?item.pickupAt:Date.parse(item.pickup);
  if (!Number.isFinite(deadline)) return '';
  return '<span class="listing-expiry" title="Expires '+escape(shortTime(deadline))+'">'+icon('time')+
    '<span class="expiry-countdown" data-expiry-at="'+deadline+'">'+
    escape(expiryLabel(deadline))+'</span></span>';
}
function cookedTime(item){
  if (!Number.isFinite(item.cookedAt) || item.cookedAt<=0) return '';
  const time=new Date(item.cookedAt);
  if (!Number.isFinite(time.getTime())) return '';
  return '<span class="listing-cooked">'+icon('food')+' <time datetime="'+time.toISOString()+'">Cooked '+
    escape(shortTime(time))+'</time></span>';
}
function expiryLabel(deadline,now=Date.now()){
  const remaining=expiryCountdown(deadline,now);
  return remaining==='Expired'?remaining:'Expiry '+remaining;
}
function tickExpiryCountdowns(){
  const now=Date.now();
  for (const clock of document.querySelectorAll('[data-expiry-at]')) {
    const label=expiryLabel(Number(clock.dataset.expiryAt),now);
    if (clock.textContent!==label) clock.textContent=label;
  }
  if(marketMap)updateMapExpiryRings(now);
}
const find=(id)=>listings.find(l=>l.id===id);
const available=(item)=>item?.status==='available' && Date.parse(item.pickup)>Date.now();
const money=(item)=>item.mode==='Deal'?'₹'+item.price:modeText[item.mode];
let dietFilter = '';
let offerFilter = '';
const sortLabels={new:'Newest',near:'Nearest',soon:'Pickup soon',price:'Lowest price'};
let recognition;
const matchQueue = [];
let stopChat;
let chatRequestId;
const discovery = createDiscovery({
  escape, icon, getPhotos:loadListingPhotos, available, dietBadge, mapDirections, listingExpiry, cookedTime, publicContact, shareListingButton, verifiedBadge,
  onChange(message) {
    if (browseView()) results();
    if (view === 'saved') renderSaved();
    tabs();
    if (message) toast(message);
  }
});
function syncCollectedListings(items,pickups){
  for(const item of items){
    if(item.status==='collected')collectedListingIds.add(item.id);
  }
  for(const pickup of pickups){
    if(pickup.status==='collected'){
      collectedListingIds.add(pickup.listing);
      collectedPickupIds.add(pickup.id);
    }
  }
  listings=items.map(item=>collectedListingIds.has(item.id)&&item.status!=='collected'
    ? {...item,status:'collected'} : item);
  requests=pickups.map(pickup=>collectedPickupIds.has(pickup.id)&&pickup.status!=='collected'
    ? {...pickup,status:'collected'} : pickup);
  discovery.clearCollected(listings);
  if(dialog.open&&collectedListingIds.has(listingDetailsId))dialog.close();
}
const options=(items,val='')=>items.map(x=>'<option'+(x===val?' selected':'')+'>'+escape(x)+'</option>').join('');
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',4200);}
function fail(e){
  const map={'auth/invalid-credential':'Email or password is incorrect.','auth/wrong-password':'Email or password is incorrect.','auth/user-not-found':'No account uses this email.','auth/email-already-in-use':'An account already uses this email.','auth/weak-password':'Use a password with at least six characters.','auth/invalid-email':'Enter a valid email address.','auth/network-request-failed':'Connection failed. Check your internet and try again.','auth/too-many-requests':'Too many attempts. Wait a minute and try again.','auth/operation-not-allowed':'This sign-in method is not enabled yet. Ask the owner to enable it in Firebase.','auth/unauthorized-domain':"This app can't sign in from this domain yet. The owner must add it in Firebase Auth settings.",'auth/popup-blocked':'Your browser blocked the sign-in window. Allow popups and try again.','auth/popup-closed-by-request':'Sign-in window closed before finishing.','auth/cancelled-popup-request':'Another sign-in window is already open.','auth/admin-restricted-operation':'Sign-up is restricted by the app owner.','auth/app-not-authorized':'App is not authorized to use Firebase Auth from this domain.','permission-denied':'This action is unavailable or has already been completed.','unavailable':'The service is briefly unavailable. Try again.','resource-exhausted':'The service is busy. Try again shortly.','deadline-exceeded':'The service took too long to respond. Try again.'};
  return map[e.code] || (e.code?e.message+' ('+e.code+')':e.message);
}
const listingPhotoRequests=new Map();
const listingPhotoPattern=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
function loadListingPhotos(item){
  const key=item.id+':'+(item.updatedAt||0);
  if(!listingPhotoRequests.has(key)){
    listingPhotoRequests.set(key,data.getPhotos(item).then(photos=>Array.isArray(photos)?photos:[]).catch(()=>{
      listingPhotoRequests.delete(key);
      return [];
    }));
  }
  return listingPhotoRequests.get(key);
}
function listingStockPhoto(item,width){
  return /^[\d-]+[a-f\d-]*$/i.test(item.photo||'')
    ? 'https://images.unsplash.com/photo-'+item.photo+'?auto=format&fit=crop&w='+width+'&q=82' : '';
}
function media(item,extra=''){
  const photo=listingStockPhoto(item,720);
  const pending=!extra && (photo || item.photoCount);
  return '<div class="media '+extra+(pending?' thumbnail-loading':'')+'">'+icon('food')+(photo?'<img alt="" loading="lazy" src="'+photo+'">':'')+'<span class="badge">'+escape(item.category)+'</span></div>';
}
function rowTitle(title,count=''){
  return '<div class="section-head"><h1>'+title+'</h1>'+count+'</div>';
}
function tabs(){
  const pending=requests.filter(r=>r.owner===user?.uid && r.status==='pending' && available(find(r.listing))).length;
  const tabHtml=nav.map(([route,label,name])=>'<button data-route="'+route+'"'+(view===route?' aria-current="page"':'')+'>'+icon(name)+label+(route==='requests'&&pending?' ('+pending+')':route==='saved'&&discovery.count?' ('+discovery.count+')':'')+'</button>').join('');
  $('desktop').innerHTML=tabHtml;
  $('bottom').innerHTML=tabHtml;
  const bell=$('notificationBell'),notificationCount=$('notificationCount');
  if (!bell.querySelector('svg'))bell.prepend(document.createRange().createContextualFragment(icon('bell')));
  notificationCount.hidden=!providerReview&&!requests.length;
  if(view==='notifications')bell.setAttribute('aria-current','page');else bell.removeAttribute('aria-current');
  updateLocationHeader();
  $('account').innerHTML=icon('user')+' '+(data.isDemo?'Demo':user?'Account':'Sign in');
}
function dashboardCategoryPicker(){
  return '<section class="dashboard-categories" aria-labelledby="category-heading"><div class="dashboard-section-head">'+
    '<h2 id="category-heading">Explore by category</h2><button class="chip" data-filter="All" aria-pressed="true">All food</button></div>'+
    '<div class="dashboard-category-row">'+dashboardCategories.map(([key,label,photo])=>
      '<button class="dashboard-category" data-filter="'+key+'" aria-pressed="false"><span class="category-art">'+
      icon('food')+'<img src="https://images.unsplash.com/photo-'+photo+'?auto=format&amp;fit=crop&amp;w=256&amp;q=80" alt="" loading="lazy"></span>'+
      '<span>'+label+'</span></button>').join('')+'</div></section>';
}
function dashboard(){
  const explore=view==='dashboard';
  $('main').innerHTML='<section id="market"'+(explore?' class="discover-market"':'')+'><div class="section-head"><h1>'+(view==='home'?'Food near you':'Explore nearby food')+'</h1><span id="count" class="count"></span>'+(data.isDemo?'<button class="chip demo" data-action="demo">Demo mode</button>':'')+'</div>'+
  (explore?'':'<details class="home-browse-tools"><summary>'+icon('filter')+' Search and filters</summary><div class="home-browse-body">')+
  '<div class="browse-search"><label class="search">'+icon('search')+'<input type="search" id="search" aria-label="Search listings" placeholder="Search food or area"></label>'+
  ((window.SpeechRecognition||window.webkitSpeechRecognition)?'<button class="chip voice-button" data-action="voice" aria-label="Voice search" aria-pressed="false">'+icon('mic')+'</button>':'')+
  '<button class="veg-switch" type="button" data-action="veg-only" role="switch" aria-checked="false" aria-label="Veg only">'+
  '<span class="diet-symbol" aria-hidden="true"></span><span>Veg only</span><span class="veg-track" aria-hidden="true"></span></button></div>'+
  '<div class="browse-actions">'+
  '<button class="chip browse-filter" data-action="filters" id="filterButton" aria-haspopup="dialog">'+icon('filter')+' Filters</button>'+
  '<button class="chip" data-action="sort-sheet" id="quickSort" aria-haspopup="dialog">'+icon('sort')+' Sort by</button></div>'+
  '<div class="chips browse-location"><button class="chip" data-action="choose-location" id="marketLocation"></button></div>'+
  (explore?'':'</div></details>')+
  (explore?'<section id="radiusTools" class="radius-tools" hidden><label for="radiusSlider">Search radius</label>'+
  '<input id="radiusSlider" type="range" min="100" max="3000" step="100" value="'+radiusMeters+'">'+
  '<output for="radiusSlider" id="radiusValue">'+radiusText()+'</output>'+
  '<button type="button" class="chip radius-toggle" data-action="map" id="mapToggle" aria-controls="liveMap"></button></section>'+
  '<div id="liveMap" class="map" aria-label="Live food pickup map"></div>'+dashboardCategoryPicker():'')+
  '<div id="results"></div></section>';
  $('search').value=search;
  $('search').oninput=e=>{search=e.target.value;results();};
  if(explore){
    const slider=$('radiusSlider');
    slider.oninput=()=>{
      radiusMeters=Number(slider.value);
      draggingRadius=true;
      showMap=true;
      results();
    };
    const settle=()=>{
      if (!draggingRadius) return;
      draggingRadius=false;
      updateRadiusStroke();
    };
    slider.onchange=settle;slider.onblur=settle;slider.onpointercancel=settle;slider.onpointerup=settle;
    slider.onkeyup=settle;
  }
  results();
}
function activeMapMeal(item){
  return Date.parse(item.pickup)>Date.now() && ['available','reserved'].includes(item.status) && validPoint(item.location);
}
function listMatches(filters){
  const term=search.trim().toLowerCase();
  const [offerType,providerType]=(filters.offer||'').split(':');
  return listings.filter(item=>activeMapMeal(item)
    && nearbyListing(item)
    && (filters.category==='All'||filters.category===item.category)
    && (!offerType||offerType===item.mode)
    && (!providerType||data.isBusinessProvider(item.provider)===(providerType==='business'))
    && (!filters.diet||filters.diet===item.diet)
    && [item.title,item.area,item.provider,item.providerName,item.ingredients].join(' ').toLowerCase().includes(term));
}
function browseFilters(){
  return {category,offer:offerFilter,diet:dietFilter,order:sort};
}
function filterActive(value){
  return value==='All'?category==='All'&&!offerFilter:modes.includes(value)?offerFilter===value:category===value;
}
function openFilters(focusSort=false){
  const current=browseFilters();
  const dietOptions=[['','Any'],['Veg','Veg'],['Non-veg','Non-veg']];
  modal('Filters and sorting','<form id="browseFilterForm" class="filter-sheet-form">'+
    '<div class="filter-options">'+
      '<section class="filter-group"><label for="filterOrder">Sort by</label><select id="filterOrder" name="order">'+
      Object.entries(sortLabels).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></section>'+
      '<fieldset class="filter-group filter-diet"><legend>Food type</legend><div class="diet-options">'+
      dietOptions.map(([key,label])=>'<label class="filter-choice"><input type="radio" name="diet" value="'+key+'">'+
      (key?dietBadge(key):label)+'</label>').join('')+'</div></fieldset>'+
      '<section class="filter-group filter-pair"><label>Category<select name="category">'+options(['All',...categories])+'</select></label>'+
      '<label>Provider and offer<select name="offer"><option value="">Any provider and offer</option>'+
      '<option value="Share">All free meals</option><option value="Swap">All swaps</option><option value="Deal">All paid meals</option>'+
      '<optgroup label="Household"><option value="Share:household">Household · Free</option><option value="Swap:household">Household · Swap</option></optgroup>'+
      '<optgroup label="Restaurant or store"><option value="Share:business">Restaurant or store · Free</option><option value="Deal:business">Restaurant or store · Paid</option></optgroup></select></label></section>'+
    '</div><div class="filter-footer"><button type="button" class="secondary" id="clearFilters">Clear all</button><button class="primary" type="submit" id="applyBrowseFilters">Show results</button></div></form>');
  const sheet=$('browseFilterForm');
  const defaults={category:'All',offer:'',diet:'',order:'new'};
  const updateCount=()=>{
    const matches=listMatches(Object.fromEntries(new FormData(sheet))).length;
    $('applyBrowseFilters').textContent=position?'Show '+matches+' '+(matches===1?'result':'results'):'Show results';
  };
  const setFields=values=>{
    const {diet,...fields}=values;
    Object.entries(fields).forEach(([key,value])=>{sheet.elements[key].value=value;});
    Array.from(sheet.elements.diet).forEach(option=>{option.checked=option.value===diet;});
    updateCount();
  };
  setFields(current);
  sheet.onchange=updateCount;
  $('clearFilters').onclick=()=>setFields(defaults);
  sheet.onsubmit=event=>{
    event.preventDefault();
    const next=Object.fromEntries(new FormData(sheet));
    category=next.category;offerFilter=next.offer;dietFilter=next.diet;sort=next.order;
    dialog.close();
    results();
  };
  if(focusSort)$('filterOrder').focus();
}
function radiusText(){
  return radiusMeters<1000?radiusMeters+' m':(radiusMeters/1000).toLocaleString('en-IN')+' km';
}
function results(){
  const filters=browseFilters();
  const items=listMatches(filters);
  const comparisons={new:(a,b)=>b.createdAt-a.createdAt,soon:(a,b)=>Date.parse(a.pickup)-Date.parse(b.pickup),price:(a,b)=>a.price-b.price,near:(a,b)=>distance(position,a.location)-distance(position,b.location)};
  items.sort(comparisons[sort]);
  const mapEl=$('liveMap');
  if(mapEl){
    mapEl.hidden=!showMap;
    $('radiusTools').hidden=false;
    $('radiusSlider').disabled=!position;
    $('radiusValue').value=radiusText();
    $('mapToggle').textContent=showMap?'Hide map':'Show map';
    $('mapToggle').setAttribute('aria-pressed',String(showMap));
    if(showMap && window.L) renderMap(listings.filter(activeMapMeal),mapEl);
  }
  $('marketLocation').textContent=position?'Within '+radiusText()+' · '+locationLabel():'Set pickup search location';
  $('market').querySelectorAll('[data-filter]').forEach(button=>{
    button.setAttribute('aria-pressed',String(filterActive(button.dataset.filter)));
  });
  $('market').querySelector('[data-action="veg-only"]').setAttribute('aria-checked',String(dietFilter==='Veg'));
  const activeFilters=Number(category!=='All')+Number(Boolean(offerFilter))+Number(Boolean(dietFilter));
  $('filterButton').innerHTML=icon('filter')+' Filters'+(activeFilters?' <span class="active-filter-count">'+activeFilters+'</span>':'');
  $('quickSort').innerHTML=icon('sort')+' '+(sort==='new'?'Sort by':sortLabels[sort]);
  $('quickSort').setAttribute('aria-label','Sort by: '+sortLabels[sort]);
  $('count').textContent=items.length+' '+(items.length===1?'listing':'listings');
  const output = $('results');
  if (!position) {
    gridPresentation.delete(output);
    output.classList.remove('swipe-results');
    output.onclick=null;
    output.innerHTML='<div class="swipe-empty"><h2>Choose a search location</h2><button class="primary" data-action="choose-location">'+
      icon('pin')+' Choose location</button></div>';
    return;
  }
  if (view === 'home') {
    gridPresentation.delete(output);
    if (!output.classList.contains('swipe-results')) output.replaceChildren();
    output.classList.add('swipe-results');
    discovery.deck(output, items, user, requests, item => position && item.location
      ? distance(position,item.location).toFixed(1)+' km' : '');
    updateAlertButtons();
    return;
  }
  output.classList.remove('swipe-results');
  output.onclick=null;
  renderPickupGrid(output,items);
}
function pickupCard(item,explore) {
  const km=distance(position,item.location).toFixed(1)+' km';
  if (!explore) {
    return '<article class="card"><button class="card-open" data-item="'+escape(item.id)+'">'+media(item)+
      '<div class="card-body"><h3>'+escape(item.title)+'</h3><span class="line">'+icon('pin')+
      escape(item.area)+' · '+escape(item.providerName||item.provider)+' · '+km+'</span><div class="card-bottom">'+
      '<span class="price">'+(item.status==='reserved'?'Already requested':money(item))+'</span></div>'+
      '<div class="listing-status-strip">'+dietBadge(item.diet)+listingExpiry(item)+cookedTime(item)+'</div></div></button>'+
      mapDirections(item,'card-directions')+publicContact(item,'card-contact')+shareListingButton(item,'card-contact')+'</article>';
  }
  const status=item.status==='reserved'?'Already requested':money(item);
  return '<article class="card dashboard-card"><button class="card-open" data-item="'+escape(item.id)+'">'+media(item)+
    '<span class="card-body">'+dietBadge(item.diet)+'<strong class="dashboard-card-title">'+escape(item.title)+'</strong>'+
    '<span class="dashboard-card-place"><span>'+verifiedBadge(item)+escape(item.providerName||item.provider)+' · '+escape(item.area)+'</span><strong>'+km+'</strong></span>'+
    '<span class="dashboard-card-meta"><strong class="pickup-offer">'+escape(status)+'</strong></span>'+
    listingExpiry(item)+cookedTime(item)+'</span></button>'+mapDirections(item,'card-directions')+publicContact(item,'card-contact')+shareListingButton(item,'card-contact')+'</article>';
}
function renderPickupGrid(output,items){
  const explore=view==='dashboard';
  const signature=JSON.stringify([explore,items.map(item=>[verifiedProviders.has(item.owner),item.id,item.title,item.area,item.provider,item.providerName,item.photo,item.photoCount,item.updatedAt,item.status,item.mode,item.price,item.diet,item.publicPhone,item.pickup,item.location.lat,item.location.lng,distance(position,item.location).toFixed(1)])]);
  if (gridPresentation.get(output)===signature) return;
  gridPresentation.set(output,signature);
  const previousRail=$('pickupRail')?.scrollLeft||0;
  const focus=document.activeElement?.closest('button');
  const focusedListing=output.contains(focus)?focus?.dataset.item:null;
  const ready=items.filter(available);
  const featured=explore && ready.length>=3
    ? ready.sort((a,b)=>Date.parse(a.pickup)-Date.parse(b.pickup)).slice(0,6) : [];
  const card=(item)=>pickupCard(item,explore);
  output.innerHTML=(featured.length?'<section class="dashboard-featured" aria-labelledby="pickup-soon-heading">'+
    '<div class="dashboard-section-head"><h2 id="pickup-soon-heading">Pickup soon</h2><div class="dashboard-arrows">'+
    '<button class="chip" data-rail-step="-1" aria-label="Previous pickup listings" aria-controls="pickupRail">←</button>'+
    '<button class="chip" data-rail-step="1" aria-label="Next pickup listings" aria-controls="pickupRail">→</button></div></div>'+
    '<div id="pickupRail" class="dashboard-rail" tabindex="0" aria-label="Pickup soon listings">'+featured.map(card).join('')+'</div></section>':'')+
    (items.length?(explore?'<div class="dashboard-section-head dashboard-results-heading"><h2>All nearby pickups</h2></div>':'')+
    '<div class="grid">'+items.map(card).join('')+'</div>':'<div class="empty">No nearby food matches your filters.</div>');
  const rail=$('pickupRail');
  if (rail) {
    rail.scrollLeft=previousRail;
    const previous=output.querySelector('[data-rail-step="-1"]');
    const next=output.querySelector('[data-rail-step="1"]');
    const updateArrows=()=>{
      previous.disabled=rail.scrollLeft<=1;
      next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
    };
    rail.addEventListener('scroll',updateArrows,{passive:true});
    const scroll=(direction)=>rail.scrollBy({left:direction*rail.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    previous.onclick=()=>scroll(-1);
    next.onclick=()=>scroll(1);
    requestAnimationFrame(updateArrows);
  }
  if (focusedListing) Array.from(output.querySelectorAll('[data-item]')).find(button=>button.dataset.item===focusedListing)?.focus({preventScroll:true});
  const cards=output.querySelectorAll('.card .media');
  [...featured,...items].forEach((item,index)=>{
    const target=cards[index];
    if(!target?.classList.contains('thumbnail-loading'))return;
    const stop=()=>target.classList.remove('thumbnail-loading');
    const watch=img=>{
      img.addEventListener('load',stop,{once:true});
      img.addEventListener('error',stop,{once:true});
      if(img.complete && img.getAttribute('src'))stop();
    };
    const existing=target.querySelector('img');
    if(existing){watch(existing);return;}
    loadListingPhotos(item).then(photos=>{
      if(!target.isConnected)return;
      if(!listingPhotoPattern.test(photos[0]||'')){stop();return;}
      const img=new Image();
      img.alt='';
      watch(img);
      img.src=photos[0];
      target.prepend(img);
      if(img.complete)stop();
    });
  });
}
function updateRadiusStroke(){
  const style={dashArray:draggingRadius?'8 8':null};
  radiusOutline?.setStyle(style);
  radius?.setStyle(style);
}
function observeMapPhotos(element,map){
  const items=new WeakMap();
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      const item=items.get(target);
      if(item&&target.isConnected)showMapPhoto(item,target);
    }
  },{root:element});
  map.once('unload',()=>observer.disconnect());
  return {
    observe(target,item){items.set(target,item);observer.observe(target);},
    unobserve(target){observer.unobserve(target);},
    reset(){observer.disconnect();}
  };
}
async function showMapPhoto(item,target){
  const [photo]=await loadListingPhotos(item);
  const source=listingPhotoPattern.test(photo||'')?photo:listingStockPhoto(item,128);
  if(!target.isConnected||!source)return;
  const image=new Image();
  image.alt='';
  image.onload=()=>{if(target.isConnected)target.replaceChildren(image);};
  image.src=source;
}
function updateMapExpiryRings(now){
  for(const [marker,{deadline,start}] of mapPins.expiries){
    const pin=marker.getElement();
    if(deadline<=now){
      mapPins.photos.unobserve(pin.querySelector('.map-meal-photo'));
      mapPins.removeLayer(marker);
      mapPins.expiries.delete(marker);
      continue;
    }
    const remaining=deadline-now;
    const degrees=360*Math.min(1,remaining/(deadline-start));
    pin.style.setProperty('--meal-expiry-angle',degrees+'deg');
    pin.classList.toggle('food-map-marker-ending',remaining<=15*60*1000);
  }
}
function renderMap(items,element){
  if(!marketMap){
    marketMap=createMap(element,position||indiaCenter,position?13:5,{onLocate:useSearchPoint,requestLocation:requestSearchLocation});
    mapPins=L.layerGroup().addTo(marketMap);
    mapPins.photos=observeMapPhotos(element,marketMap);
    mapPins.expiries=new Map();
  }
  marketMap.invalidateSize();
  if(!position){
    radiusOutline?.remove();radius?.remove();userMarker?.remove();
    radius=null;radiusOutline=null;userMarker=null;
  }else if(!radius){
    radiusOutline=L.circle(position,{radius:radiusMeters,color:'#fff',weight:8,opacity:1,
      fill:false,interactive:false,className:'radius-outline'}).addTo(marketMap);
    radius=L.circle(position,{radius:radiusMeters,color:'#0c6240',weight:4,opacity:1,fillOpacity:.12,
      interactive:false,className:'radius-boundary'}).addTo(marketMap);
    userMarker=L.circleMarker(position,{radius:6,color:'#fff',weight:2,fillColor:'#236da8',fillOpacity:1,interactive:false}).addTo(marketMap);
    fitRadius=true;
  }else{
    radiusOutline.setLatLng(position);
    radius.setLatLng(position);
    userMarker.setLatLng(position);
  }
  radiusOutline?.setRadius(radiusMeters);
  radius?.setRadius(radiusMeters);
  updateRadiusStroke();
  if (radius && (draggingRadius || fitRadius)) {
    marketMap.fitBounds(radius.getBounds(),{padding:[30,30],maxZoom:19,animate:false});
    fitRadius=false;
  }
  const signature=JSON.stringify([position,items.map(item=>[item.id,item.status,item.location.lat,item.location.lng,item.updatedAt,item.pickup,item.createdAt])]);
  if(mapPins.signature===signature)return;
  mapPins.signature=signature;
  mapPins.photos.reset();
  mapPins.expiries.clear();
  mapPins.clearLayers();
  const now=Date.now();
  for(const item of items){
    const deadline=Date.parse(item.pickup);
    if(deadline<=now)continue;
    const start=Number.isFinite(item.createdAt)&&item.createdAt<deadline?item.createdAt:deadline-2*60*60*1000;
    const inRange=withinPickupLimit(item);
    const className='food-map-marker'+(inRange?'':' food-map-marker-distant');
    const marker=L.marker(item.location,{interactive:inRange,keyboard:inRange,zIndexOffset:inRange?1000:0,
      title:inRange?item.title:'',alt:item.title,
      icon:L.divIcon({className,html:'<span class="map-meal-photo" aria-hidden="true">🍽</span><span class="map-meal-ring" aria-hidden="true"></span>',
        iconSize:[52,52],iconAnchor:[26,26]})});
    if(inRange){
      const title=escape(item.title);
      const provider=escape(item.providerName||item.provider);
      marker.bindTooltip(title+' · '+provider)
        .bindPopup(()=>'<strong>'+title+'</strong><br>'+provider+' · '+money(item)+
          '<br><span data-expiry-at="'+deadline+'">'+expiryLabel(deadline)+'</span><br>'+
          '<button class="map-listing" data-item="'+escape(item.id)+'">View food</button> '+mapDirections(item));
    }
    marker.addTo(mapPins);
    mapPins.photos.observe(marker.getElement().querySelector('.map-meal-photo'),item);
    mapPins.expiries.set(marker,{deadline,start});
  }
  updateMapExpiryRings(now);
}
function shortTime(value){
  const pickup=new Date(value);
  const today=new Date().toDateString()===pickup.toDateString();
  return (today?'Today, ':pickup.toLocaleDateString('en-IN',{day:'numeric',month:'short'})+', ')+pickup.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
}
function noAccount(){return '<div class="empty"><button class="primary" data-action="auth">Sign in</button></div>';}
function expiredListing(item) {
  return item?.status==='expired'||(['available','reserved'].includes(item?.status)&&Date.parse(item.pickup)<=Date.now());
}
function canRepost(item){
  return expiredListing(item)||['removed','collected'].includes(item?.status);
}
function canDelist(item){
  return available(item)||(item?.status==='reserved'&&!expiredListing(item)&&Boolean(item.acceptedRequest)&&
    !requests.some(r=>r.id===item.acceptedRequest&&r.offeredListing));
}
function myListings(){
  const own=user?listings.filter(item=>item.owner===user.uid).sort((a,b)=>b.createdAt-a.createdAt):[];
  const card=item=>{
    const id=escape(item.id);
    const actions=canRepost(item)?'<button class="primary" data-repost="'+id+'">Repost</button>':
      (available(item)?'<button class="secondary" data-edit="'+id+'">Edit</button>':'')+
      (canDelist(item)?'<button class="secondary" data-withdraw="'+id+'">Delist</button>':'');
    return '<div class="row"><div><strong>'+escape(item.title)+'</strong><p class="muted">'+escape(item.area)+' &middot; '+
      (expiredListing(item)?'Expired':labels[item.status])+'</p><div class="listing-status-strip">'+
      cookedTime(item)+listingExpiry(item)+'</div></div><div class="actions"><button class="secondary" data-item="'+id+'">View</button>'+actions+'</div></div>';
  };
  const active=own.filter(item=>!canRepost(item));
  const past=own.filter(canRepost);
  $('main').innerHTML=rowTitle('My listings','<button class="primary" data-action="post">+ List food</button>')+
    (!user?noAccount():!own.length?'<div class="empty">Your published listings will appear here.</div>':
      active.map(card).join('')+(past.length?'<section class="listing-history"><h2>Past listings</h2>'+past.map(card).join('')+'</section>':''));
}
function delistMeal(item){
  if(!canDelist(item)||item.owner!==user?.uid){toast('This listing is no longer available to delist.');return;}
  form('Delist meal','<p><strong>'+escape(item.title)+'</strong></p><p class="muted">'+
    (item.status==='reserved'?'This will remove the meal from the feed and cancel the confirmed pickup.':
      'This will remove the meal from the feed. You can repost it from Past listings.')+'</p>',
    'Delist meal',async()=>{
      await data.withdraw(item);
      dialog.close();
      toast('Meal delisted');
    });
}
function pickupDetails(request){
  if(!request.pickupNote)return '';
  const note=request.pickupNote.replace(/\nPickup code: [0-9]{4}$/,'');
  return '<p><strong>Pickup</strong> '+escape(note)+'</p>';
}
function matchDetails(request) {
  if (!request || request.status !== 'accepted' || request.buyer !== user?.uid) return;
  modal('Pickup matched', '<div class="pickup-match"><div class="match-symbol" aria-hidden="true">✓</div><h3>'+escape(request.title)+'</h3>'+
    (request.offeredListing?'<p>Your swap was accepted. Bring '+escape(find(request.offeredListing)?.title||'your offered meal')+
      ' and exchange both meals at the pickup.</p>':'<p>The provider accepted your request. Your pickup details are ready.</p>')+
    pickupDetails(request)+'<div class="actions"><button class="primary" data-pickup-code="'+escape(request.id)+'">Get pickup code</button><button class="primary" data-action="view-pickup">View request</button>'+
    '<button class="secondary" data-action="close">Continue browsing</button></div></div>');
}
function pickupProgress(status) {
  if (!['pending','accepted','collected'].includes(status)) return '';
  return '<ol class="pickup-steps" aria-label="Pickup progress"><li'+(status==='pending'?' aria-current="step"':'')+
    '>Request sent</li><li'+(status==='accepted'?' aria-current="step"':'')+'>Pickup confirmed</li><li'+(status==='collected'?' aria-current="step"':'')+'>'+(status==='collected'?'Collected':'Collect food')+'</li></ol>';
}
function renderSaved() {
  discovery.collection($('main'), listings, user, requests, media, nearbyListing);
}
function renderRequestPhotos(main){
  for(const gallery of main.querySelectorAll('[data-request-listing]')){
    const listing=find(gallery.dataset.requestListing);
    if(!listing?.photoCount&&!listing?.photos?.length)continue;
    const placeholder=gallery.querySelector('.media');
    placeholder?.classList.add('thumbnail-loading');
    loadListingPhotos(listing).then(photos=>{
      if(!gallery.isConnected)return;
      placeholder?.classList.remove('thumbnail-loading');
      const images=[...new Set(photos.filter(photo=>listingPhotoPattern.test(photo)))];
      if(images.length)mountRequestPhotos(gallery,listing.title,images);
    });
  }
}
function requesterMarkup(identity){
  const name=identity?.name||'Swap Eat member';
  return avatarMarkup(name,identity?.avatar)+'<div><small>Requested by</small><strong>'+escape(name)+'</strong></div>';
}
const previousRequesterProfiles=new Map();
function loadPreviousRequesters(content){
  for(const identity of content.querySelectorAll('[data-previous-requester]')){
    const uid=identity.dataset.previousRequester;
    if(!previousRequesterProfiles.has(uid)){
      previousRequesterProfiles.set(uid,data.getLeaderboardProfile(uid).catch(()=>{
        previousRequesterProfiles.delete(uid);
        return null;
      }));
    }
    previousRequesterProfiles.get(uid).then(profile=>{
      if(profile?.name&&identity.isConnected)identity.innerHTML=requesterMarkup(profile);
    });
  }
}
let requestPresentation='';
function myRequests(){
  const main=$('main');
  const received=requestTab==='received';
  const items=user?requests.filter(r=>r[received?'owner':'buyer']===user.uid).sort((a,b)=>b.createdAt-a.createdAt):[];
  const markup=rowTitle('Requests')+(!user?noAccount():'<div class="chips">'+['sent','received'].map(x=>'<button class="chip" aria-pressed="'+(requestTab===x)+'" data-tab="'+x+'">'+(x==='sent'?'Sent':'Received')+'</button>').join('')+'</div>'+
  (items.length?items.map(r=>{
    const listing=find(r.listing);
    const offer=find(r.offeredListing);
    const closed=r.status==='pending' && (!available(listing)||
      (r.requestedMode&&r.requestedMode!==listing.mode)||
      (listing.mode==='Swap'? !data.canOfferMeal(offer,r.buyer):Boolean(r.offeredListing)));
    const status=closed?'Unavailable':labels[r.status];
    const id=escape(r.id);
    const quantity=listing?.servings>0?listing.servings+' '+(listing.unit||'servings'):'';
    const summary=listing?[listing.area,quantity,money(listing)].filter(Boolean).join(' · '):'';
    return '<article class="row request-card'+(listing?' with-photos':'')+'">'+
      (listing?'<div class="request-photos" data-request-listing="'+escape(listing.id)+'">'+media(listing,'request-photo')+'</div>':'')+
      '<div class="request-card-body"><strong>'+escape(r.status==='pending'&&listing?listing.title:r.title)+'</strong>'+
      (received?'<div class="request-identity"'+(!r.requester?' data-previous-requester="'+escape(r.buyer)+'"':'')+'>'+
        requesterMarkup(r.requester)+'</div>':'')+
      (summary?'<p class="muted">'+escape(summary)+'</p>':'')+
      (r.offeredListing?'<p><strong>'+ (received?'Offered in return':'Your meal in return')+'</strong> '+
        (offer?'<button class="chip" data-item="'+escape(offer.id)+'">'+escape(offer.title)+'</button>':'Meal unavailable')+'</p>':'')+
      '<p class="muted">Pickup by '+date(offer?Math.min(Date.parse(listing?.pickup||r.pickup),Date.parse(offer.pickup)):
        r.status==='pending'&&listing?listing.pickup:r.pickup)+'</p>'+
      (r.message&&r.message.trim()!==r.pickupNote?.trim()?'<p>'+escape(r.message)+'</p>':'')+
      pickupProgress(closed?'unavailable':r.status)+pickupDetails(r)+
      (r.status==='accepted'?'<p class="match-phone muted" data-request-phone="'+id+'">Loading contact…</p>':'')+
      '<div class="actions"><span class="badge">'+status+'</span>'+
    (['accepted','collected'].includes(r.status)?'<button class="secondary" data-chat="'+id+'">Pickup chat</button>':'')+
    (!data.isDemo&&r.status==='collected'&&!received&&['Swap','Deal'].includes(listing?.mode)?
      '<button class="secondary" data-rate-pickup="'+id+'">Rate pickup</button>':'')+
    (r.status==='accepted' && received?'<button class="primary" data-collected="'+id+'">'+(offer?'Confirm exchange':'Mark collected')+'</button>':'')+
    (r.status==='accepted' && !received?'<button class="primary" data-pickup-code="'+id+'">Get pickup code</button><button class="secondary" data-match="'+id+'">View pickup</button>'+mapDirections(listing,'secondary'):'')+
    (r.status==='accepted' && (received||r.offeredListing)?'<button class="secondary" data-release="'+id+'">'+(r.offeredListing?'Cancel swap':'Reopen listing')+'</button>':'')+(r.status==='pending'?(received?(!closed?'<button class="primary" data-accept="'+id+'">Accept</button>':'')+'<button class="secondary" data-response="declined" data-id="'+id+'">Decline</button>':'<button class="secondary" data-response="cancelled" data-id="'+id+'">Cancel</button>'):'')+'</div></div></article>';
  }).join(''):'<div class="empty">No '+requestTab+' requests.</div>'));
  if(main.querySelector('.request-content')&&requestPresentation===markup)return;
  requestPresentation=markup;
  const content=document.createElement('section');
  content.className='request-content';
  content.addEventListener('error',event=>{
    if(event.target.matches?.('.request-identity img'))event.target.remove();
  },true);
  content.innerHTML=markup;
  main.replaceChildren(content);
  renderRequestPhotos(content);
  if(received)loadPreviousRequesters(content);
}
function closeChatSubscription() {
  stopChat?.();
  stopChat = undefined;
  chatRequestId = undefined;
}
function pickupChat(item) {
  if (!item || !['accepted','collected'].includes(item.status) ||
      ![item.owner,item.buyer].includes(user?.uid)) return;
  const canSend = item.status === 'accepted' && Date.parse(item.pickup) > Date.now();
  modal('Pickup chat', '<div class="pickup-chat"><p class="muted">'+escape(item.title)+'</p>'+
    '<div class="pickup-transcript" role="log" aria-label="Messages" tabindex="0"></div>'+
    (canSend ? '<div class="actions pickup-prompts"><button class="secondary" data-prompt="I’m on my way.">I’m on my way</button>'+
      '<button class="secondary" data-prompt="Where should we meet?">Where should we meet?</button></div>'+
      '<form class="stack"><label>Your message<textarea name="text" maxlength="500" rows="2" required></textarea></label>'+
      '<button class="primary" type="submit">Send message</button></form>' : '<p class="muted">This pickup chat is closed.</p>')+
    '<p class="error" role="alert"></p><a href="mailto:swapeatmail@gmail.com">Report a pickup issue</a></div>');
  chatRequestId = item.id;
  const chat = $('modal').querySelector('.pickup-chat');
  const transcript = chat.querySelector('.pickup-transcript');
  const alert = chat.querySelector('.error');
  function update(messages) {
    transcript.innerHTML = messages.length ? messages.map(message => '<p class="pickup-message'+
      (message.sender===user?.uid?' sent':'')+'"><span>'+ (message.sender===user?.uid?'You':'Pickup partner')+
      '</span>'+escape(message.text)+'</p>').join('') : '<p class="muted">Start by confirming your pickup time.</p>';
    transcript.scrollTop=transcript.scrollHeight;
  }
  stopChat = data.watchPickupMessages(item,update,err=>{alert.textContent=fail(err);});
  const chatForm=chat.querySelector('form');
  if (!chatForm) return;
  chat.querySelector('.pickup-prompts').onclick = event => {
    const prompt=event.target.closest('[data-prompt]')?.dataset.prompt;
    if (prompt) {chatForm.elements.text.value=prompt;chatForm.elements.text.focus();}
  };
  chatForm.onsubmit = async event => {
    event.preventDefault();
    const send=chatForm.querySelector('[type=submit]');
    send.disabled=true;
    alert.textContent='';
    try {
      await data.sendPickupMessage(item,chatForm.elements.text.value);
      chatForm.reset();
      if (data.isDemo) data.watchPickupMessages(item,update,()=>{});
    } catch (error) {alert.textContent=fail(error);}
    finally {send.disabled=false;}
  };
}
function loadMatchedPhones(){
  document.querySelectorAll('[data-request-phone]').forEach(node=>{
    const item=requests.find(r=>r.id===node.dataset.requestPhone);
    if(!item)return;
    const publicPhone=item.buyer===user?.uid?find(item.listing)?.publicPhone:null;
    data.matchedPhone(item).catch(()=>null).then(phone=>{
      if (!node.isConnected) return;
      const contact=[phone,publicPhone].find(value=>typeof value==='string'&&/^\+?\d{7,20}$/.test(value.replace(/[^+0-9]/g,'')));
      if(!contact){node.textContent='Phone number unavailable';return;}
      const link = document.createElement('a');
      link.href='tel:'+contact.replace(/[^+0-9]/g,'');
      link.textContent='Call '+contact;
      node.replaceChildren(link);
    });
  });
}
function ratePickup(item){
  if(!item||item.buyer!==user?.uid||item.status!=='collected'||!['Swap','Deal'].includes(find(item.listing)?.mode))return;
  form('Rate pickup','<label>Rating<select name="stars" required><option value="">Choose stars</option>'+
    [5,4,3,2,1].map(stars=>'<option value="'+stars+'">'+stars+' / 5</option>').join('')+'</select></label>'+
    '<label>Public feedback<textarea name="feedback" rows="3" maxlength="350"></textarea></label>','Post rating',async values=>{
      try{await data.submitListingReview(item,Number(values.stars),values.feedback.trim());}
      catch(error){if(error.code==='permission-denied')throw new Error('This pickup already has a rating or is no longer eligible.');throw error;}
      dialog.close();toast('Rating posted');
    });
}

function adminDocument(value,label){
  return typeof value==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value)
    ? '<figure><img src="'+value+'" alt="'+label+'" loading="lazy"><figcaption>'+label+'</figcaption></figure>' : '';
}
let reviewedSubmissions=new Map();
function renderAdmin(force=false){
  const main=$('main');
  if (!adminAllowed) {
    main.innerHTML=rowTitle('Admin review')+'<p class="empty">A designated Swap Eat admin account is required.</p>';
    return;
  }
  if (!force&&$('adminReviews'))return;
  main.innerHTML=rowTitle('Business verification')+'<div id="adminReviews" aria-live="polite">Loading registrations…</div>';
  const panel=$('adminReviews');
  data.readBusinessRegistrations().then(entries=>{
    if(!panel.isConnected||!adminAllowed)return;
    const rows=entries.filter(entry=>entry.documents?.kind==='business').sort((a,b)=>
      Number(a.decision?.status==='approved')-Number(b.decision?.status==='approved'));
    reviewedSubmissions=new Map(rows.map(row=>[row.id,row.documents.submittedAt||null]));
    panel.innerHTML=rows.map(({id,profile,documents,decision})=>
      '<section class="profile-panel"><h2>'+escape(profile.providerName)+'</h2><p>'+
      escape(profile.provider)+' · '+escape(decision?.status||'pending')+'</p>'+
      '<p>FSSAI '+escape(documents.fssai)+'</p><p>'+escape(profile.address?.label||'')+'</p>'+
      '<div class="review-documents">'+adminDocument(documents.photo,'Business photo')+
      adminDocument(documents.licence,'FSSAI certificate')+adminDocument(documents.supporting,'Supporting document')+'</div>'+
      '<div class="actions"><button type="button" class="primary" data-review-business="approved" data-id="'+escape(id)+'"'+
      (decision?.status==='approved'?' disabled':'')+'>Approve</button>'+
      '<button type="button" class="secondary" data-review-business="rejected" data-id="'+escape(id)+'"'+
      (decision?.status==='rejected'?' disabled':'')+'>Request resubmission</button></div></section>').join('')||
      '<p class="empty">No business registrations available for review.</p>';
  }).catch(e=>{if(panel.isConnected)panel.textContent=fail(e);});
}
function reviewBusiness(uid,status){
  if(!adminAllowed||!reviewedSubmissions.has(uid))return;
  const submission=reviewedSubmissions.get(uid);
  const approving=status==='approved';
  form(approving?'Approve documents':'Request resubmission',
    '<p>'+ (approving?'Confirm that you reviewed the submitted business documents.':'Ask the business to submit its documents again.')+'</p>',
    approving?'Approve':'Request resubmission',async()=>{
      await data.decideBusiness(uid,status,submission);dialog.close();renderAdmin(true);toast('Decision saved');
    });
}
let notificationStops=[],notificationSignature='';
const messageNotices=new Map();
function clearNotificationListeners(){
  notificationStops.forEach(stop=>stop());notificationStops=[];
  notificationSignature='';messageNotices.clear();
}
function renderNotifications(){
  const main=$('main');
  if(!user){main.innerHTML=rowTitle('Notifications')+noAccount();return;}
  const pickups=[...requests].sort((a,b)=>b.createdAt-a.createdAt).slice(0,24);
  const chats=pickups.filter(row=>['accepted','collected'].includes(row.status)).slice(0,12);
  const signature=user.uid+':'+chats.map(row=>row.id+row.status).join(',');
  if(signature!==notificationSignature){
    clearNotificationListeners();
    notificationSignature=signature;
    for(const pickup of chats){
      notificationStops.push(data.watchPickupMessages(pickup,messages=>{
        const incoming=messages.filter(message=>message.sender!==user?.uid);
        messageNotices.set(pickup.id,incoming.at(-1));
        if(view==='notifications')updateNotifications(pickups);
      },()=>{},5));
    }
  }
  if(!$('notificationItems'))main.innerHTML=rowTitle('Notifications')+
    '<div class="notification-settings"><button type="button" class="secondary" data-action="browser-alerts">Notify me about updates</button>'+
    '<p class="muted">Browser alerts are delivered while Swap Eat is open.</p></div><section id="notificationItems"></section>';
  updateNotifications(pickups);
  updateAlertButtons();
}
function updateNotifications(pickups){
  const target=$('notificationItems');
  if(!target)return;
  const meals=listings.filter(item=>item.owner!==user?.uid&&available(item)&&nearbyListing(item))
    .sort((a,b)=>b.createdAt-a.createdAt).slice(0,8);
  const news=(providerReview?'<div class="row"><div><strong>Swap Eat</strong><p>'+escape(reviewStatus())+'</p></div>'+
    '<button class="secondary" data-route="profile">Profile</button></div>':'')+
    pickups.map(pickup=>{
      const message=messageNotices.get(pickup.id);
      return '<div class="row"><div><strong>'+escape(pickup.title)+'</strong><p>'+escape(labels[pickup.status])+'</p>'+
        (message?'<p>'+escape(message.text)+'</p>':'')+'</div>'+
        (message?'<button class="secondary" data-chat="'+escape(pickup.id)+'">Open chat</button>':
          '<button class="secondary" data-route="requests">Requests</button>')+'</div>';
    }).join('')+
    meals.map(item=>'<div class="row"><div><strong>'+escape(item.title)+'</strong><p>New nearby listing</p></div>'+
      '<button class="secondary" data-item="'+escape(item.id)+'">View food</button></div>').join('');
  target.innerHTML=news||'<p class="empty">No notifications yet.</p>';
}
function updateAlertButtons(){
  const enabled=alertsEnabled(user?.uid);
  const listingAction=document.querySelector('[data-empty-deck-cta]');
  if(listingAction){
    listingAction.textContent=enabled?'I got something':'Notify me about updates';
    listingAction.dataset.action=enabled?'post':'browser-alerts';
  }
  const toggle=document.querySelector('.notification-settings [data-action="browser-alerts"]');
  if(toggle){
    toggle.textContent=enabled?'Turn off browser alerts':'Notify me about updates';
    toggle.setAttribute('aria-pressed',String(enabled));
  }
}
async function toggleAlerts(button){
  button.disabled=true;
  try{
    const enabled=await changeAlerts(user?.uid);
    updateAlertButtons();
    toast(enabled?'Alerts enabled while Swap Eat is open.':'Browser alerts turned off.');
  }catch(error){toast(error.message);}
  finally{button.disabled=false;}
}
function checkBrowserUpdates(ready){
  if(!user)return;
  const uid=user.uid;
  if(ready?.listings!==false){
    const active=listings.filter(available);
    const added=alertListingIds?active.filter(item=>!alertListingIds.has(item.id)&&item.owner!==uid&&nearbyListing(item)):[];
    alertListingIds=new Set(active.map(item=>item.id));
    if(added.length)void showAlert(uid,'New surplus food nearby',added.length===1?added[0].title:added.length+' new listings','nearby-food');
  }
  if(ready?.requests!==false){
    const mine=requests.filter(pickup=>pickup.buyer===uid||pickup.owner===uid);
    for(const pickup of mine){
      const previous=alertRequestStates?.get(pickup.id);
      if(alertRequestStates&&previous!==pickup.status&&(previous||pickup.owner===uid)){
        void showAlert(uid,pickup.status==='pending'?'New pickup request':'Pickup update',
          (labels[pickup.status]||'Updated')+' · '+pickup.title,'pickup-'+pickup.id);
      }
    }
    alertRequestStates=new Map(mine.map(pickup=>[pickup.id,pickup.status]));
  }
}
function renderLoading(){
  if(!$('main').querySelector('.page-skeleton'))$('main').innerHTML=
    '<section class="page-skeleton" role="status" aria-label="Loading Swap Eat"><span></span><span></span><div></div><span></span></section>';
}
function render(){
  if(!authReady&&!data.isDemo){renderLoading();return;}
  document.body.classList.remove('booting');
  const showWelcome=!data.isDemo&&!user;
  document.body.classList.toggle('welcome-mode',Boolean(showWelcome));
  if(showWelcome){
    const main=$('main');
    const signup=location.hash==='#create-account';
    const kind=signup?'signup':'guest';
    if(welcomeKind!==kind||!main.querySelector(signup?'.account-welcome':'.swap-landing')){
      welcomeCleanup?.();
      marketMap?.remove();marketMap=null;radius=null;radiusOutline=null;
      welcomeCleanup=signup?mountAccountWelcome(main):mountWelcome(main);
      welcomeKind=kind;
      window.scrollTo(0,0);
      if(signup){
        clearTimeout(toastTimer);
        $('toast').textContent='';
        $('accountWelcomeTitle').focus({preventScroll:true});
      }
    }
    if(location.hash==='#leaderboard')openSharedListing();
    return;
  }
  if(welcomeCleanup){welcomeCleanup();welcomeCleanup=null;welcomeKind=null;$('main').replaceChildren();window.scrollTo(0,0);}
  if(!data.isDemo&&user&&(profileLoading||(!listingsReady&&['home','dashboard','saved','listings','requests'].includes(view))||
    (!requestsReady&&['home','requests'].includes(view)))){
    renderLoading();
    return;
  }
  tabs();
  if(browseView()){if($('results'))results();else dashboard();}
  else if(view==='saved') renderSaved();
  else if(view==='listings') myListings();
  else if(view==='profile') renderProfile();
  else if(view==='admin') renderAdmin();
  else if(view==='notifications') renderNotifications();
  else {myRequests();loadMatchedPhones();}
  openSharedListing();
  if(user&&!data.isDemo&&view==='home'&&!dialog.open&&!profileLoading&&
    !initialPinPrompted&&!validPoint(pickupAddress()?.point))startPickupOnboarding();
}
function navigate(){
  const route=location.hash.slice(1);
  const next=route==='explore'?'dashboard':['profile','admin','notifications'].includes(route)||nav.some(n=>n[0]===route)?route:'home';
  if(next!==view){clearNotificationListeners();stopRegistrationCamera?.();marketMap?.remove();marketMap=null;radius=null;radiusOutline=null;draggingRadius=false;view=next;$('main').replaceChildren();window.scrollTo(0,0);}
  render();
}
let lastSharedHash='';
function openSharedListing(){
  const hash=location.hash;
  if(hash==='#leaderboard'){
    if(hash!==lastSharedHash&&!dialog.open){lastSharedHash=hash;leaderboard();}
    return;
  }
  if (!hash.startsWith('#listing/')) {lastSharedHash='';return;}
  if (hash===lastSharedHash || dialog.open) return;
  const item=listings.find(row=>encodeURIComponent(row.id)===hash.slice(9));
  if (!available(item)) return;
  lastSharedHash=hash;
  details(item);
}
function go(route){if(location.hash==='#'+route) navigate();else location.hash=route;}
function closeLeaderboard(){
  stopLeaderboard?.();
  stopLeaderboard=null;
  refreshPersonalImpact=null;
}
function modal(title,html){
  closeLeaderboard();
  stopPickupScanner?.();
  stopPickupScanner=null;
  listingCamera?.stop();
  listingCamera=null;
  listingDetailsId=undefined;
  closeChatSubscription();
  dialog.classList.remove('pin-dialog');
  dialog.classList.toggle('listing-dialog',['List food','Edit listing','Repost listing'].includes(title));
  dialog.classList.toggle('filter-dialog',title==='Filters and sorting');
  dialog.classList.toggle('impact-dialog',title==='Impact leaderboard');
  picker?.remove();
  picker=null;
  $('modal').innerHTML='<div class="modal-head"><h2 id="modalTitle">'+escape(title)+'</h2><button class="close" data-action="close" aria-label="Close">×</button></div>'+html;
  if(!dialog.open) dialog.showModal();
}
function form(title,fields,submit,fn,extra=''){
  modal(title,'<form class="stack">'+fields+'<p class="error" role="alert"></p><button class="primary" type="submit">'+submit+'</button>'+extra+'</form>');
  const node=$('modal').querySelector('form');
  node.classList.toggle('listing-form',['List food','Edit listing','Repost listing'].includes(title));
  dialog.classList.toggle('listing-dialog',['List food','Edit listing','Repost listing'].includes(title));
  node.onsubmit=async e=>{
    e.preventDefault();
    const button=node.querySelector('button[type=submit]');
    button.disabled=true;
    node.querySelector('.error').textContent='';
    try {await fn(Object.fromEntries(new FormData(node)));}
    catch(err){node.querySelector('.error').textContent=fail(err);}
    finally{button.disabled=false;}
  };
}
const impactNumber=new Intl.NumberFormat('en-IN',{maximumFractionDigits:3});
function foodWeight(grams) {
  return impactNumber.format(grams/1000)+' kg';
}
function co2Weight(mg) {
  if (mg>0 && mg<1000) return '<0.001 kg CO₂e';
  return impactNumber.format(mg/1000000)+' kg CO₂e';
}
const communityImage=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$|^https:\/\/lh3\.googleusercontent\.com\/[^\s]+$/;
function avatarMarkup(name,avatar){
  const initials=String(name||'Swap Eat').trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]||'').join('').toUpperCase();
  return '<span class="community-avatar" aria-hidden="true"><span>'+escape(initials)+'</span>'+
    (communityImage.test(avatar||'')?'<img src="'+escape(avatar)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'</span>';
}
function leaderboardPodium(leaders,uid){
  if(!leaders.length)return '';
  return '<ol class="impact-podium" role="list" aria-label="Top three">'+
    [0,1,2].map(index=>{
      const leader=leaders[index];
      const own=leader?.id===uid&&Boolean(leader);
      return '<li class="podium-place'+(own?' podium-you':'')+'" data-slot="'+(index+1)+'" data-rank="'+(leader?.rank||index+1)+'">'+
        (leader?'<div class="podium-member">'+avatarMarkup(leader.name,leader.avatar)+
          '<strong>'+escape(leader.name)+(own?' (you)':'')+'</strong>'+
          '<span>'+escape(co2Weight(leader.co2eMg))+'</span></div>':
          '<div class="podium-member podium-vacant"><span class="podium-avatar-placeholder">'+icon('leaf')+'</span>'+
          '<span>Open spot</span></div>')+
        '<div class="podium-step"><span class="podium-number" aria-label="Rank '+(leader?.rank||index+1)+'">'+
        (leader?.rank||index+1)+'</span></div></li>';
    }).join('')+'</ol>';
}

function leaderboard(){
  const uid=user?.uid;
  modal('Impact leaderboard',
    '<p class="impact-period">All-time top 50 <span aria-hidden="true">&middot;</span> CO&#8322;e avoided</p>'+
    '<div id="impactResults" aria-live="polite"><p class="muted">Loading leaderboard.</p></div>'+
    (uid?'<div id="personalImpact"></div>':'')+
    '<details class="impact-method"><summary>How we estimate CO₂e</summary>'+
    '<p>We multiply the food weight by a U.S. EPA WARM v16 net landfill factor. We use verified pickup weights where available and estimate portions for supported food names.</p>'+
    '<ul><li>Meals (mixed food) &middot; 0.551 kg CO₂e per kg</li><li>Bakery (bread proxy) &middot; 1.091 kg CO₂e per kg</li>'+
    '<li>Produce (fruit and vegetables) &middot; 0.254 kg CO₂e per kg</li></ul>'+
    '<p>The estimate assumes the food would have gone to landfill. It excludes pickup travel and food production.</p>'+
    '<a href="'+impactSource+'" target="_blank" rel="noopener noreferrer">EPA WARM, Exhibit 1-10</a></details>'+
    (uid?'<button type="button" class="secondary impact-back" data-action="profile">Back to profile</button>':''));
  const result=$('impactResults'),personal=$('personalImpact');
  let people,shownMarkup;
  refreshPersonalImpact=()=>{
    if(personal){
      const impact=pickupImpact(listings,requests,uid);
      personal.innerHTML='<div class="impact-summary"><strong>Your pickup credit</strong><span>'+
        escape(co2Weight(impact.co2eMg))+'</span><small>'+impact.pickups+' '+(impact.pickups===1?'pickup':'pickups')+
        ' &middot; '+foodWeight(impact.foodGrams)+' rescued</small></div>';
    }
    if(!people||!listingsReady)return;
    let rank=0;
    const entries=rankPickupImpact(listings,people);
    const ranked=entries.map((entry,index)=>{
      if(!index||entry.co2eMg!==entries[index-1].co2eMg)rank=index+1;
      return {...entry,rank};
    });
    const podium=ranked.slice(0,3).filter(entry=>entry.co2eMg>0);
    const rows=ranked.slice(podium.length).map(entry=>{
      const own=entry.id===uid;
      return '<li class="impact-rank'+(own?' impact-you':'')+'"><span class="impact-position">'+entry.rank+'</span>'+
        avatarMarkup(entry.name,entry.avatar)+'<div><strong>'+escape(entry.name)+(own?' (you)':'')+'</strong>'+
        '<small>'+entry.pickups+' '+(entry.pickups===1?'pickup':'pickups')+'</small></div>'+
        '<strong>'+escape(co2Weight(entry.co2eMg))+'</strong></li>';
    }).join('');
    const markup=entries.length?leaderboardPodium(podium,uid)+
      (rows?'<ol class="impact-ranks community-ranks" role="list" aria-label="Leaderboard rankings">'+rows+'</ol>':''):
      '<p class="empty">Community members and collected meals will appear here.</p>';
    if(shownMarkup!==markup)result.innerHTML=shownMarkup=markup;
  };
  refreshPersonalImpact();
  stopLeaderboard=data.watchLeaderboardProfiles(profiles=>{
    if(!result.isConnected||user?.uid!==uid)return;
    people=profiles;
    refreshPersonalImpact();
  },()=>{
    people=null;
    shownMarkup=null;
    if(result.isConnected)result.innerHTML='<p role="status">Leaderboard unavailable. <button type="button" class="secondary" data-action="leaderboard">Try again</button></p>';
  });
}
const foodRoleNotice='Swap Eat connects the parties. Each party is responsible for their role in the handoff. Your rights under applicable law still apply.';

function showPickupCode(item){
  if (!item || item.status!=='accepted' || item.buyer!==user?.uid) return;
  form('Get pickup code',
    (item.offeredListing?'<p><strong>Exchange both meals before sharing the pickup code.</strong></p>':'')+
    '<p class="handoff-notice">Only share this code at pickup after inspecting the food. By sharing it, you confirm that you received and accepted the food. You are responsible for deciding whether to accept it and for safe handling and storage after pickup.</p>'+
    '<p class="muted">'+foodRoleNotice+'</p><label class="handoff-check"><input name="ack" type="checkbox" required> I understand and am ready to accept the food.</label>',
    'Reveal code and QR',async({ack})=>{
      if (ack!=='on') throw new Error('Confirm the acknowledgement to reveal the code.');
      const {code,expiresAt}=await data.revealPickupCode(item);
      if (!dialog.open || !$('modal').querySelector('[name="ack"]')) return;
      modal('Pickup code','<p>Give this four-digit code to the provider, or let them scan the QR at handoff.</p>'+
        '<p class="handoff-code"><code>'+escape(code.slice(0,4))+'</code></p>'+
        '<div class="handoff-qr"><canvas id="handoffQR" role="img" aria-label="Pickup verification QR" hidden></canvas>'+
        '<p id="handoffQRStatus" class="muted" role="status">Loading pickup QR…</p></div>'+
        '<p class="muted">Valid until '+escape(shortTime(new Date(expiresAt).toISOString()))+'. Reveal a new code if it expires.</p>'+
        '<button class="secondary" data-action="close">Done</button>');
      const canvas=$('handoffQR'),status=$('handoffQRStatus');
      try{
        const {drawPickupQR}=await import('./handoff-qr.js?v=pickup-impact-1');
        if(!canvas.isConnected)return;
        await drawPickupQR(canvas,item.id,code);
        canvas.hidden=false;
        status.textContent='';
      }catch(error){if(status.isConnected)status.textContent=error.message;}
    });
}

function confirmCollection(item) {
  if (!item || item.owner!==user?.uid) return;
  const listing=find(item.listing);
  const scores=listing?.mode==='Swap' && ['reserved','expired'].includes(listing.status);
  const ready=listedFoodGrams(listing);
  let scannedCode;
  form('Confirm collection',
    '<p class="handoff-notice">By confirming the recipient’s code, you confirm that you handed over '+escape(item.title)+
    '. You are responsible for the food you offered, including its safety, storage before handoff, and accurate ingredient and allergen information.</p>'+
    (item.offeredListing?'<p>Confirm only after you have also received '+escape(find(item.offeredListing)?.title||'the other meal')+'.</p>':'')+
    '<p class="muted">'+foodRoleNotice+'</p>'+
    '<label>Recipient’s four-digit pickup code<input name="pickupCode" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>'+
    '<button type="button" class="secondary" id="scanPickupQR">'+icon('camera')+' Scan pickup QR</button>'+
    '<video id="pickupScanVideo" class="handoff-qr-video" playsinline muted hidden></video><p id="pickupScanStatus" class="muted" role="status"></p>'+
    '<label class="handoff-check"><input name="ack" type="checkbox" required> I confirm the handoff and understand my responsibilities.</label>'+
    (scores?'<label>Food collected (kg)<input name="foodWeight" type="number" inputmode="decimal" min="0.001" max="10000" step="0.001" required value="'+
      (ready===null?'':ready/1000)+'"></label><p class="muted">Enter the food weight without the packaging. Your swap and its estimated impact will appear with your provider name.</p>'+
      '<p id="collectionImpact" class="impact-preview" aria-live="polite"></p>':''),
    'Mark collected',async values=>{
      const grams=scores?Math.round(Number(values.foodWeight)*1000):null;
      if (values.ack!=='on') throw new Error('Confirm the provider acknowledgement.');
      stopPickupScanner?.();
      try { await data.completePickup(item,scannedCode||values.pickupCode.trim(),grams); }
      catch (error) {
        if (error.code==='permission-denied') throw new Error('Pickup code is incorrect, expired, or already used.');
        throw error;
      }
      collectedListingIds.add(item.listing);
      collectedPickupIds.add(item.id);
      syncCollectedListings(listings.map(food=>food.id===item.listing&&grams!==null?{...food,impactGrams:grams}:food),
        requests.map(row=>row.id===item.id&&grams!==null?{...row,impactGrams:grams}:row));
      dialog.close();
      render();
      toast(scores||ready?'Pickup collected. Estimated CO₂e credit added.':'Pickup marked as collected.');
    });
  const scan=$('scanPickupQR'),video=$('pickupScanVideo'),scanStatus=$('pickupScanStatus');
  const manual=$('modal').querySelector('[name="pickupCode"]');
  manual.oninput=()=>{scannedCode=null;manual.required=true;scanStatus.textContent='';};
  scan.onclick=async()=>{
    stopPickupScanner?.();
    scan.disabled=true;
    scanStatus.textContent='Loading QR scanner…';
    try{
      const {scanPickupQR}=await import('./handoff-qr.js?v=pickup-impact-1');
      if(!scan.isConnected||!dialog.open)return;
      stopPickupScanner=scanPickupQR(video,scanStatus,item.id,code=>{
        scannedCode=code;
        manual.value='';
        manual.required=false;
        scanStatus.textContent='QR scanned. Confirm the handoff to finish.';
      });
    }catch(error){if(scan.isConnected)scanStatus.textContent=error.message;}
    finally{scan.disabled=false;}
  };
  if (scores) {
    const weight=$('modal').querySelector('[name="foodWeight"]');
    const preview=$('collectionImpact');
    const refresh=()=>{
      preview.textContent=weight.value&&weight.validity.valid
        ?co2Weight(landfillImpactMg(listing.category,Math.round(Number(weight.value)*1000)))+' estimated avoided'
        :'Enter the food weight to see its estimated impact.';
    };
    weight.addEventListener('input',refresh);
    refresh();
  }
}
function businessProfile(){return ['Restaurant','Store'].includes(profile?.provider);}
function reviewStatus(){
  return ({approved:'Verified by Swap Eat',rejected:'Documents need resubmission',pending:'Awaiting document review'})[providerReview?.status]||
    'Awaiting document review';
}
function profileOverview(){
  const name=publicLeaderboardProfile?.name||profile?.name||user.displayName||'Swap Eat member';
  const avatar=publicLeaderboardProfile?.avatar||user.photoURL;
  const impact=pickupImpact(listings,requests,user.uid);
  const listed=listings.filter(item=>item.owner===user.uid&&available(item)).length;
  return '<div class="profile-identity">'+avatarMarkup(name,avatar)+'<div><h2>'+escape(name)+'</h2>'+
    '<p>'+escape(profile?.provider||'Swap Eat member')+'</p></div></div>'+
    '<dl class="profile-stats"><div><dt>Active listings</dt><dd>'+listed+'</dd></div>'+
    '<div><dt>Verified pickups</dt><dd>'+impact.pickups+'</dd></div>'+
    '<div><dt>Estimated pickup credit</dt><dd>'+escape(co2Weight(impact.co2eMg))+'</dd></div></dl>'+
    '<div class="profile-overview-actions">'+
    '<button type="button" class="secondary impact-profile" data-action="leaderboard">'+icon('trophy')+' Impact leaderboard</button>'+
    (data.isDemo?'':'<button type="button" class="secondary" data-action="edit-community-profile">Leaderboard profile</button>')+
    '</div>';
}
function refreshProfileOverview(){
  const overview=$('profileOverview');
  if(!overview||!user)return;
  const markup=profileOverview();
  if(overviewMarkup===markup)return;
  overview.innerHTML=overviewMarkup=markup;
}
let overviewMarkup='';
function editCommunityProfile(){
  if(!user||data.isDemo)return;
  const uid=user.uid;
  const current=publicLeaderboardProfile;
  const googlePhoto=communityImage.test(user.photoURL||'')?user.photoURL:'';
  const name=current?.name||user.displayName||profile?.name||'';
  form('Leaderboard profile',
    '<p class="muted">If you publish this profile, anyone can see your display name and photo on the leaderboard.</p>'+
    '<label>Display name<input name="displayName" required maxlength="60" value="'+escape(name)+'"></label>'+
    '<label>Profile photo<input type="file" name="avatar" accept="image/*"></label>'+
    (googlePhoto?'<label class="toggle"><input type="checkbox" name="useGooglePhoto"> Use my Google photo</label>':'')+
    (current?.avatar?'<label class="toggle"><input type="checkbox" name="clearPhoto"> Remove current photo</label>':''),
    'Publish leaderboard profile',async values=>{
      const displayName=values.displayName.trim();
      if(!displayName)throw new Error('Enter a display name.');
      const [upload]=values.avatar?.size?await encodePhotos([values.avatar]):[];
      const avatar=upload||(values.useGooglePhoto?googlePhoto:values.clearPhoto?'':current?.avatar||'');
      if(user?.uid!==uid)return;
      const next={name:displayName,avatar,public:true};
      await data.saveLeaderboardProfile(next);
      if(user?.uid!==uid)return;
      publicLeaderboardProfile=next;
      dialog.close();
      refreshProfileOverview();
      toast('Leaderboard profile saved.');
    },current?'<button type="button" class="secondary" data-action="remove-community-profile">Remove leaderboard profile</button>':'');
}
async function removeCommunityProfile(){
  if(!user||!publicLeaderboardProfile)return;
  const uid=user.uid;
  await data.saveLeaderboardProfile(null);
  if(user?.uid!==uid)return;
  publicLeaderboardProfile=null;
  dialog.close();
  refreshProfileOverview();
  toast('Leaderboard profile removed.');
}
function renderProfile(){
  const main=$('main');
  const key=[user?.uid||'guest',profileLoading,Boolean(profile?.registered),providerReview?.status||'',adminAllowed,profile?.address?.label||''].join(':');
  if (main.querySelector('.profile-page')?.dataset.profileKey===key) {refreshProfileOverview();return;}
  stopRegistrationCamera?.();
  main.innerHTML='<section class="profile-page" data-profile-key="'+escape(key)+'">'+rowTitle('Profile')+'</section>';
  const page=main.firstElementChild;
  if (profileLoading) {page.insertAdjacentHTML('beforeend','<p role="status">Loading profile…</p>');return;}
  if (!user) {page.insertAdjacentHTML('beforeend',noAccount());return;}
  page.insertAdjacentHTML('beforeend',
    '<section class="profile-overview" id="profileOverview" aria-label="Your Swap Eat profile"></section>'+
    '<div class="profile-columns"><section class="profile-panel"><h2>Account details</h2>'+
    (data.isDemo?'<p class="muted">Demo data stays in this browser.</p>':
      '<form class="stack" id="profileDetails">'+
      '<label>Legal name<input name="name" autocomplete="name" required maxlength="60" value="'+escape(profile?.name||user.displayName||'')+'"></label>'+
      '<label>Phone number<input name="phone" type="tel" autocomplete="tel" maxlength="20" required value="'+escape(profile?.phone||'')+'"></label>'+
      '<label>Email<input type="email" value="'+escape(user.email||'')+'" readonly></label>'+
      '<p class="error" role="alert"></p><button class="primary" type="submit">Save profile</button></form>'+
      (profile?.name&&profile?.phone?'<button class="secondary" data-action="edit-profile-address">'+icon('pin')+' Edit address</button>':''))+
    '</section><section class="profile-panel"><h2>Your activity</h2><div class="stack">'+
    '<button type="button" class="secondary" data-route="notifications">Notifications</button>'+
    (adminAllowed?'<button type="button" class="secondary" data-route="admin">Admin review</button>':'')+
    '<a class="secondary support-link" href="mailto:swapeatmail@gmail.com">Contact support</a>'+
    (data.isDemo?'':'<button type="button" class="secondary" data-action="logout">Sign out</button>')+
    '</div></section></div>');
  overviewMarkup='';
  refreshProfileOverview();
  if (data.isDemo) return;
  const form=$('profileDetails');
  form.onsubmit=async event=>{
    event.preventDefault();
    const name=form.elements.name.value.trim(),phone=form.elements.phone.value.trim();
    const button=form.querySelector('[type="submit"]'),error=form.querySelector('.error');
    error.textContent='';
    if (!name) {error.textContent='Enter your name.';return;}
    button.disabled=true;
    try {
      await data.saveProfile(name,phone);
      profile={...profile,name,phone};
      refreshProfileOverview();
      toast('Profile updated');
      if (profileResume) {
        const next=profileResume;profileResume=null;next();
      }
    } catch (err) {error.textContent=fail(err);}
    finally {button.disabled=false;}
  };
  page.insertAdjacentHTML('beforeend','<section class="profile-panel registration-panel" id="registrationStart" tabindex="-1"><h2>Provider registration</h2>'+
    (profile?.registered && providerReview?.status!=='rejected' ?
      '<p>'+escape(profile.provider)+' · '+escape(businessProfile()?reviewStatus():'Registration complete')+'</p>' :
      '<p class="muted">Choose how you offer food.</p><div class="registration-types">'+
      (profile?.registered&&businessProfile()?'':'<button type="button" class="secondary" data-kind="household">'+icon('user')+' Household</button>')+
      '<button type="button" class="secondary" data-kind="business">'+icon('store')+' Restaurant or store</button></div>'+
      '<div id="registrationFields"></div>')+'</section>');
  const registrationTypes=page.querySelector('.registration-types');
  if(registrationTypes){
    const select=kind=>{
      page.querySelectorAll('[data-kind]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.kind===kind)));
      openRegistration(kind,form);
    };
    registrationTypes.onclick=event=>{
      const button=event.target.closest('[data-kind]');
      if(button)select(button.dataset.kind);
    };
    if(providerKind){
      const kind=providerKind;
      providerKind=null;
      select(kind);
      $('registrationStart').focus();
    }
  }
}

function editProfileAddress(){
  if(!user||!profile?.name||!profile?.phone)return toast('Save your legal name and phone number first.');
  selectPickupLocation(async address=>{
    await data.saveProfile(profile.name,profile.phone,{address});
    profile={...profile,address};
    clearPickupDraft();
    if(!selectedAddressId)position=address.point;
    dialog.close();
    render();
    toast('Address saved');
  });
}

function openRegistration(kind,accountForm){
  stopRegistrationCamera?.();
  const business=kind==='business';
  const box=$('registrationFields');
  box.innerHTML='<form class="stack registration-form '+kind+'"><h3>'+(business?'Restaurant or store':'Household provider')+'</h3>'+
    (business?'<label>Business type<select name="provider">'+options(profile?.registered?[profile.provider]:['Restaurant','Store'],profile?.provider)+'</select></label>':'')+
    '<label>'+(business?'Legal business name':'Legal name')+'<input name="providerName" required maxlength="60" value="'+escape(profile?.providerName||(business?'':accountForm.elements.name.value))+'"></label>'+
    '<div class="registration-location"><strong>Pickup location</strong><p class="muted" data-registration-address></p>'+
    '<button type="button" class="secondary" data-registration-pin>'+icon('pin')+' Set location on map</button></div>'+
    (business?
      '<label>Business photo<input name="photo" type="file" accept="image/*" required></label>'+
      '<label>FSSAI licence or registration number<input name="fssai" inputmode="numeric" pattern="[0-9]{14}" maxlength="14" required></label>'+
      '<label>FSSAI certificate photo<input name="licence" type="file" accept="image/*" required></label>'+
      '<label>Supporting permit or certificate photo (if applicable)<input name="supporting" type="file" accept="image/*"></label>'+
      '<p class="muted">Use clear photos. Documents are private and submitted details are not an official FSSAI verification. Check applicable documents on <a href="https://foscos.fssai.gov.in/" target="_blank" rel="noopener noreferrer">FoSCoS</a>.</p>':
      '<p class="muted">Face the camera against a plain background in good, even light. Your photo is checked on this device and saved privately with your registration.</p>'+
      '<div class="face-guide" hidden><video class="registration-camera" playsinline muted></video><span class="face-oval" aria-hidden="true"></span></div>'+
      '<img class="face-preview" alt="Captured registration photo" hidden><p class="camera-status" role="status"></p>'+
      '<button class="secondary" type="button" name="camera">'+icon('camera')+' Open camera</button>'+
      '<button class="secondary" type="button" name="capture" hidden>'+icon('camera')+' Capture photo</button>'+
      '<button class="secondary" type="button" name="switchCamera" hidden>'+icon('rewind')+' Change camera</button>'+
      '<button class="secondary" type="button" name="retake" hidden>Retake photo</button>')+
    '<label class="handoff-check"><input type="checkbox" name="showPublicPhone"> Show my phone number on new listings.</label>'+
    '<p class="error" role="alert"></p><button class="primary" type="submit">Save registration</button></form>';
  const form=box.firstElementChild;
  const error=form.querySelector('.error');
  let photo,stopCamera=()=>{},address=pickupAddress();
  const updateAddress=()=>{form.querySelector('[data-registration-address]').textContent=address?.label||'Choose where pickups happen.';};
  updateAddress();
  form.querySelector('[data-registration-pin]').onclick=()=>selectPickupLocation(value=>{
    address=value;
    savePickupDraft(value);
    updateAddress();
    dialog.close();
  },address);
  const cleanup=()=>{stopCamera();if(stopRegistrationCamera===cleanup)stopRegistrationCamera=null;};
  stopRegistrationCamera=cleanup;
  if (!business) {
    form.elements.camera.disabled=true;
    import('./registration.js?v=location-1').then(({bindRegistrationCamera})=>{
      if (form.isConnected && stopRegistrationCamera===cleanup) {
        stopCamera=bindRegistrationCamera(form,value=>{photo=value;});
        form.elements.camera.disabled=false;
      }
    }).catch(()=>{if(form.isConnected)error.textContent='Unable to load the camera controls.';});
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    const button=form.querySelector('[type="submit"]');
    error.textContent='';
    const name=accountForm.elements.name.value.trim(),phone=accountForm.elements.phone.value.trim();
    const providerName=form.elements.providerName.value.trim();
    if (!name || !phone || !providerName) {error.textContent='Enter your legal name and phone number.';return;}
    if(!validPoint(address?.point)){error.textContent='Set your pickup location on the map.';return;}
    if (!business && !photo) {error.textContent='Capture your photo before saving your registration.';return;}
    button.disabled=true;
    try {
      const documents={kind,photo};
      if (business) {
        const files=[...form.elements.photo.files,...form.elements.licence.files,...form.elements.supporting.files];
        const [businessPhoto,licence,supporting]=await encodePhotos(files);
        if (!businessPhoto || !licence) throw new Error('Add a photo and the FSSAI certificate.');
        Object.assign(documents,{photo:businessPhoto,licence,fssai:form.elements.fssai.value.trim()});
        if (supporting) documents.supporting=supporting;
      }
      const updated={name,phone,providerName,address,provider:business?form.elements.provider.value:'Community',
        showPublicPhone:form.elements.showPublicPhone.checked};
      await data.registerProvider(updated,documents);
      profile={...profile,...updated,registered:true};
      clearPickupDraft();
      if(!selectedAddressId)position=address.point;
      stopRegistrationCamera?.();
      toast('Registration saved');
      const next=profileResume;
      profileResume=null;
      go('home');
      if(next)next();
    } catch (err) {error.textContent=fail(err);}
    finally {button.disabled=false;}
  };
}
let authPending=false;
async function authenticateAccount(mode,values={}){
  if(authPending)throw new Error('An account request is already in progress.');
  authPending=true;
  try{
    await data.authenticate(mode,values.email?.trim(),values.password,values.name?.trim());
    dialog.close();
    if(mode!=='reset')go('home');
    toast(mode==='reset'?'If this email has an account, a reset link will be sent.':'Signed in');
  }finally{authPending=false;}
}
function account(mode='signin'){
  if(user||data.isDemo){
    if(dialog.open)dialog.close();
    go('home');
    return;
  }
  const reset=mode==='reset',sign=mode==='signin';
  const title=reset?'Reset password':sign?'Sign in':'Create account';
  form(title,(!reset&&!sign?'<label>Name<input name="name" autocomplete="name" maxlength="60" required></label>':'')+'<label>Email<input name="email" type="email" autocomplete="email" required></label>'+
  (reset?'':'<label>Password<input name="password" type="password" autocomplete="'+(sign?'current-password':'new-password')+'" minlength="6" required></label>'),
  reset?'Send reset link':title,async values=>{
    if(mode==='signup'&&!values.name.trim())throw new Error('Enter your name.');
    await authenticateAccount(mode,values);
  },(sign?'<button type="button" class="secondary" data-route="create-account">Create account</button>':
    '<button type="button" class="secondary" data-auth="signin">Back to sign in</button>')+
    (!reset?googleAccountButton():'')+(sign?'<button type="button" class="secondary" data-auth="reset">Forgot password?</button>':''));
}
function setupProvider(resume=post){
  if(data.isDemo){toast('Sign in to set up a provider registration.');return;}
  profileResume=resume;
  if(!validPoint(pickupAddress()?.point)){startPickupOnboarding(chooseProviderType);return;}
  chooseProviderType();
}
function askPickupContact(resume){
  form('Add pickup contact',
    '<label>Name<input name="name" autocomplete="name" required maxlength="60" value="'+escape(profile?.name||user.displayName||'')+'"></label>'+
    '<label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="20"></label>',
    'Save and continue',async values=>{
      const name=values.name.trim(),phone=values.phone.trim();
      if(!name)throw new Error('Enter your name.');
      await data.saveProfile(name,phone);
      profile={...profile,name,phone};
      dialog.close();
      resume();
    });
}
function post(source=null,operation='new'){
  const resume=()=>post(source,operation);
  if(!user){account();return;}
  if(source && (source.owner!==user.uid || (operation==='edit'?!available(source):!canRepost(source)))) {
    toast('This listing can no longer be '+(operation==='edit'?'edited.':'reposted.'));
    return;
  }
  if(!data.isDemo && profileLoading){toast('Profile is loading. Try again in a moment.');return;}
  if(!profile?.registered||!profile?.providerName||!profile?.phone){setupProvider(resume);return;}
  if(!validPoint(profile.address?.point)||!profile.address?.label){startPickupOnboarding(resume);return;}
  if(businessProfile()&&providerReview?.status!=='approved'){toast(reviewStatus());go('profile');return;}
  const pickupAddress=profile.address;
  const editing=operation==='edit';
  const allowedOffers=data.offerModes(profile.provider);
  const business=allowedOffers.includes('Deal');
  const title=editing?'Edit listing':source?'Repost listing':'List food';
  form(title,'<div class="listing-media"><section id="listingCamera" class="listing-camera"><h3>Food photos</h3>'+
  '<div class="listing-camera-screen"><video playsinline muted hidden></video><button type="button" class="listing-camera-switch" data-camera-switch aria-label="Switch front or rear camera" title="Switch front or rear camera" hidden>'+
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 11-1l3 6M18 17a7 7 0 0 1-11 1l-3-6"/></svg></button></div>'+
  '<button type="button" data-camera-open class="secondary">'+icon('camera')+' Open camera</button>'+
  '<button type="button" data-camera-capture class="primary" hidden>Take photo</button>'+
  '<button type="button" data-camera-stop class="secondary" hidden>Close camera</button>'+
  '<div class="listing-captures"></div><p class="muted" role="status">'+
    (editing&&source?.photoCount?'Existing photos are kept unless you take new ones.':source?'Take a photo of the food for this new listing.':'Take up to 3 photos.')+'</p></section>'+
  '<div class="listing-pickup"><strong>Pickup location</strong><p>'+escape(pickupAddress.label)+'</p>'+
  '<small class="muted">From the address you saved during registration.</small></div></div>'+
  '<div class="listing-fields"><label><span class="field-label">'+icon('food')+' Food name</span><input name="title" required maxlength="70" placeholder="e.g. Vegetable biryani" list="foodSuggestions"></label><datalist id="foodSuggestions">'+foodNames.map(name=>'<option value="'+escape(name)+'"></option>').join('')+'</datalist>'+
  '<label>Meal description<textarea name="description" rows="3" maxlength="400" placeholder="Describe the meal for the person picking it up."></textarea></label>'+
  '<p id="listingImpactEstimate" class="impact-preview" role="status"></p>'+
  '<div class="pair"><label>Category<select name="category">'+options(categories)+'</select></label><label>Offer<select name="mode">'+
  allowedOffers.map(mode=>'<option value="'+mode+'">'+(mode==='Deal'?'Paid':modeText[mode])+'</option>').join('')+'</select></label></div>'+
  '<label><span class="field-label">'+icon('plate')+' Food type</span><select name="diet" required><option value="">Select Veg or Non-veg</option>'+
    options(diets)+'</select></label>'+
  '<div class="pair"><label>Quantity<input type="number" name="servings" required min="0.01" max="10000" step="0.01" value="1"></label><label>Unit<select name="unit"><option>servings</option><option>pieces</option><option>kg</option><option>g</option><option>litres</option><option>ml</option></select></label></div>'+
  (business?'<label data-price-field hidden>Price in ₹<input type="number" inputmode="decimal" name="price" min="0.01" max="10000" step="0.01" disabled></label>':'')+
  '<label><span class="field-label">'+icon('food')+' Cooked at</span><input type="datetime-local" name="cookedAt" max="'+
    localDateTime(Date.now())+'" '+(!editing||source?.cookedAt?'required':'')+'>'+
    '</label>'+
  '<label><span class="field-label">'+icon('time')+' Listing expiry</span><input type="datetime-local" name="pickup" required value="'+defaultPickupDeadline()+'">'+
    '</label></div>',
  editing?'Save changes':source?'Publish new listing':'Publish listing',async values=>{
    const pickup=new Date(values.pickup);
    if(!values.title.trim()) throw new Error('Enter a food name.');
    if(!diets.includes(values.diet))throw new Error('Choose Veg or Non-veg.');
    if(!Number.isFinite(pickup.getTime())||pickup.getTime()<=Date.now()) throw new Error('Choose a future pickup deadline.');
    const {cookedAt:cookedInput,...listingValues}=values;
    const cookedAt=cookedInput?new Date(cookedInput).getTime():null;
    if ((!editing||source?.cookedAt) && cookedAt===null) throw new Error('Enter the date and time the food was cooked.');
    if (cookedAt!==null && (!Number.isFinite(cookedAt)||cookedAt<=0||cookedAt>Date.now()||cookedAt>=pickup.getTime()))
      throw new Error('Choose a cooked time in the past and before the listing expiry.');
    const mode=values.mode;
    if(!allowedOffers.includes(mode))throw new Error('Choose an offer type available for your provider.');
    const price=mode==='Deal'?Number(values.price):0;
    if(!Number.isFinite(price)||(mode==='Deal'&&(price<=0||price>10000)))throw new Error('Enter a price from ₹0.01 to ₹10,000.');
    const approvedPhone=editing?source.publicPhone:profile.showPublicPhone?profile.phone:null;
    const normalizedPhone=(approvedPhone||'').replace(/[ ()-]/g,'');
    const publicPhone=/^\+?[0-9]{7,15}$/.test(normalizedPhone)?normalizedPhone:'';
    const captured=listingCamera?.photos()||[];
    if(!editing&&!captured.length)throw new Error('Take a food photo before publishing.');
    const photos=captured.length?captured:undefined;
    const entry={...listingValues,...(cookedAt===null?{}:{cookedAt}),...(publicPhone?{publicPhone}:{}),mode,
      location:pickupAddress.point,area:pickupAddress.label.slice(0,90),
      provider:profile.provider,providerName:profile.providerName,title:values.title.trim(),ingredients:source?.ingredients||'',description:values.description.trim(),
      servings:Number(values.servings),price,pickup:pickup.toISOString(),pickupAt:pickup.getTime()};
    if (editing) await data.updateListing(source.id,entry,photos);
    else await data.publish({...entry,photos});
    dialog.close();go('listings');toast(editing?'Listing updated':source?'Listing reposted':'Listing published');
  });
  const listingForm=$('modal').querySelector('form');
  const fields=listingForm.elements;
  fields.cookedAt.addEventListener('focus',()=>{fields.cookedAt.max=localDateTime(Date.now());});
  if (source) {
    for (const key of ['title','category','mode','diet','servings','unit','price','description']) {
      if (fields[key]&&source[key]!=null&&(key!=='mode'||allowedOffers.includes(source.mode))) fields[key].value=source[key];
    }
    if (editing) fields.pickup.value=localDateTime(Date.parse(source.pickup));
    if (editing&&Number.isFinite(source.cookedAt)&&source.cookedAt>0) fields.cookedAt.value=localDateTime(source.cookedAt);
  }
  if(fields.price){
    const syncPrice=()=>{
      const paid=fields.mode.value==='Deal';
      fields.price.closest('[data-price-field]').hidden=!paid;
      fields.price.disabled=!paid;
      fields.price.required=paid;
    };
    fields.mode.addEventListener('change',syncPrice);
    syncPrice();
  }
  listingCamera=bindListingCamera($('listingCamera'));
  const estimate=$('listingImpactEstimate');
  const updateEstimate=()=>{
    const food={title:fields.title.value,category:fields.category.value,servings:fields.servings.value,unit:fields.unit.value};
    const grams=listedFoodGrams(food);
    estimate.textContent=grams?co2Weight(landfillImpactMg(food.category,grams))+' estimated credit after pickup':'';
  };
  listingForm.addEventListener('input',updateEstimate);
  updateEstimate();
  if(!editing)listingCamera.open();
}
function details(item){
  if(!item||item.status==='collected')return;
  const own=item.owner===user?.uid;
  const inRange=withinPickupLimit(item);
  const outsideMessage=position?'Outside your 3 km pickup range':'Choose a location to check pickup range';
  const requested=requests.some(r=>r.listing===item.id && r.buyer===user?.uid);
  const call=available(item)&&inRange&&!own
    ? requested?'<span class="badge">Request sent</span>':'<button class="primary" data-request="'+escape(item.id)+'">'+(item.mode==='Swap'?'Offer a swap':'Request food')+'</button>'
    : '<span class="badge">'+(available(item)&&own?'Your listing':available(item)?outsideMessage:'Unavailable')+'</span>';
  modal(item.title,media(item,'modal-photo')+'<div id="listingPhotos" class="photo-gallery"></div><div class="stack"><div class="line">'+icon('pin')+escape(item.area)+' · '+escape(item.providerName||item.provider)+verifiedBadge(item)+(item.providerName?' · '+escape(item.provider):'')+'</div><div class="listing-status-strip">'+dietBadge(item.diet)+listingExpiry(item)+cookedTime(item)+'</div><div class="line">'+icon('food')+item.servings+' '+escape(item.unit||'servings')+' · '+money(item)+'</div><div class="actions">'+call+
    (inRange||own?mapDirections(item,'secondary')+publicContact(item,'secondary')+shareListingButton(item):'')+'</div></div>');
  const gallery=$('listingPhotos');
  listingDetailsId=item.id;
  const cover=gallery.previousElementSibling;
  if(item.photoCount||item.photos?.length)cover.classList.add('thumbnail-loading');
  if(item.description)gallery.insertAdjacentHTML('afterend','<p class="meal-description">'+escape(item.description)+'</p>');
  if(item.mode!=='Share'){
    const section=document.createElement('section');
    section.className='listing-reviews';
    $('modal').append(section);
    data.readListingReviews(item.id).then(reviews=>{
      if (!section.isConnected || !reviews.length) return;
      const average=(reviews.reduce((sum,review)=>sum+review.stars,0)/reviews.length).toFixed(1);
      section.innerHTML='<h3>Recent pickup ratings · '+average+' / 5</h3>'+reviews.map(review=>
        '<p><strong>'+review.stars+' / 5</strong>'+(review.feedback?' · '+escape(review.feedback):'')+'</p>').join('');
    }).catch(()=>{});
  }
  loadListingPhotos(item).then(photos=>{
    if(!gallery.isConnected)return;
    cover.classList.remove('thumbnail-loading');
    for(const [i,src] of photos.entries()){
      if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src))continue;
      const img=new Image();
      img.src=src;
      img.alt=item.title+' photo '+(i+1);
      gallery.append(img);
    }
    if(gallery.children.length)gallery.previousElementSibling.hidden=true;
  }).catch(err=>{if(gallery.isConnected)gallery.textContent=fail(err);});
}
function requestPickup(item){
  if(!item || !available(item))return toast('This listing is no longer available.');
  if(!withinPickupLimit(item))return toast('Pickups are limited to 3 km from your selected location.');
  if(!user){account();return;}
  if (item.owner===user.uid || requests.some(r=>r.listing===item.id && r.buyer===user.uid)) return toast('You cannot request this listing again.');
  if(!data.offerModes(item.provider).includes(item.mode))return toast('This offer needs to be updated by its provider.');
  const swap=item.mode==='Swap';
  const offers=swap?listings.filter(meal=>data.canOfferMeal(meal,user.uid)):[];
  if(swap&&!offers.length){
    modal('Offer a swap','<p>Publish a household meal or make one of your meals available to offer it in return.</p>'+
      (businessProfile()?'':'<button class="primary" data-action="post">List food</button>'));
    return;
  }
  if (!data.isDemo && !profile?.phone) {askPickupContact(()=>requestPickup(find(item.id)));return;}
  const summary = '<div class="basket-summary"><strong>'+escape(item.title)+'</strong><p>'+escape(item.area+' · '+shortTime(item.pickup))+
    '</p><p>'+escape(item.servings+' '+(item.unit||'servings')+' · '+money(item))+'</p>'+
    (item.mode==='Deal'?'<p>Arrange payment at pickup.</p>':'')+'</div>';
  const choice=swap?'<label>Your meal to offer<select name="offeredListing" required><option value="">Choose one of your listings</option>'+
    offers.map(meal=>'<option value="'+escape(meal.id)+'">'+escape(meal.title+' · '+meal.servings+' '+(meal.unit||'servings')+' · '+shortTime(meal.pickup))+'</option>').join('')+'</select></label>':'';
  form(swap?'Offer a swap':'Request food',summary+choice+'<label>Pickup note (optional)<textarea name="message" rows="3" maxlength="350"></textarea></label>'+
    '<p class="muted">The provider can see your display name and profile photo.</p>','Send request',async values=>{
    const note=values.message.trim();
    if(swap&&!data.canOfferMeal(find(values.offeredListing),user.uid))throw new Error('Choose one of your available household listings.');
    if(!withinPickupLimit(find(item.id))) throw new Error('Pickups are limited to 3 km from your selected location.');
    const requester={
      name:publicLeaderboardProfile?.name||profile?.name||user.displayName,
      avatar:publicLeaderboardProfile?.avatar||user.photoURL
    };
    await data.request(item,note,profile?.phone,values.offeredListing,requester);
    discovery.clearRequested(item.id);
    dialog.close();requestTab='sent';go('requests');toast('Request sent');
  });
}
function accept(item){
  if(!item)return;
  const offered=find(item.offeredListing);
  if(item.offeredListing&&!data.canOfferMeal(offered,item.buyer))return toast('The meal offered in return is no longer available.');
  if (!data.isDemo && !profile?.phone) {askPickupContact(()=>accept(requests.find(request=>request.id===item.id)));return;}
  form(offered?'Accept swap':'Accept request',
    (offered?'<p>Exchange <strong>'+escape(item.title)+'</strong> for <strong>'+escape(offered.title)+'</strong> at one pickup. Both meals will be reserved.</p>':'')+
    '<label>Pickup instructions<textarea name="note" rows="3" maxlength="332" required placeholder="Public pickup point and time"></textarea></label>',offered?'Accept swap':'Accept request',async values=>{
    if(!values.note.trim())throw new Error('Enter pickup instructions.');
    await data.respond(item,'accepted',values.note.trim(),profile?.phone);dialog.close();toast('Request accepted');
  });
}
function startVoice(button) {
  if (recognition) return recognition.stop();
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const instance = new Speech();
  recognition = instance;
  instance.lang = 'en-IN';
  instance.onresult = event => {
    if (!browseView() || !$('search')) return;
    search = event.results[0][0].transcript;
    $('search').value = search;
    results();
  };
  instance.onerror = () => toast('Voice search is unavailable. You can type your search.');
  instance.onend = () => {
    recognition = null;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label','Voice search');
  };
  try {
    instance.start();
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label','Stop listening');
  } catch (error) {
    recognition = null;
    throw error;
  }
}
function showQueuedMatch() {
  if (dialog.open || !matchQueue.length) return;
  const id = matchQueue.shift();
  matchDetails(requests.find(request=>request.id===id));
}
document.addEventListener('click',async e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  try{
    if(btn.id==='account') go('profile');
    if(d.action==='current-search-location')useCurrentSearchLocation(btn);
    if(btn.id==='location'||d.action==='choose-location') openLocation();
    if(d.locationId) chooseAddress(savedAddresses.find(entry=>entry.id===d.locationId));
    if(d.action==='add-address') addAddress();
    if(d.action==='rename-pin') renamePin();
    if(d.action==='browse-coordinates') placeExactPin(btn,setAddressPin);
    if(d.action==='find-map-address')await findMapAddress(btn);
    if(d.onboardingProvider){
      providerKind=d.onboardingProvider;
      dialog.close();
      if(view==='profile'){
        const choice=$('registrationStart')?.querySelector('[data-kind="'+providerKind+'"]');
        providerKind=null;
        choice?.click();
      }else go('profile');
    }
    if(d.route){
      if(d.route==='requests'&&requests.some(r=>r.owner===user?.uid&&r.status==='pending'))requestTab='received';
      if(d.route==='create-account'&&dialog.open)dialog.close();
      go(d.route);
    }
    if(d.filter){
      if(d.filter==='All'){category='All';offerFilter='';}
      else if(modes.includes(d.filter)) offerFilter=offerFilter===d.filter?'':d.filter;
      else category=category===d.filter?'All':d.filter;
      results();
    }
    if(d.action==='veg-only'){dietFilter=dietFilter==='Veg'?'':'Veg';results();}
    if(d.action==='filters'||d.action==='sort-sheet') openFilters(d.action==='sort-sheet');
    if(d.tab){requestTab=d.tab;myRequests();loadMatchedPhones();}
    if(d.ratePickup) ratePickup(requests.find(row=>row.id===d.ratePickup));
    if(d.reviewBusiness) reviewBusiness(d.id,d.reviewBusiness);
    if (d.chat) pickupChat(requests.find(request=>request.id===d.chat));
    if(d.shareListing) await shareListing(find(d.shareListing));
    if(d.pickupCode)showPickupCode(requests.find(request=>request.id===d.pickupCode));
    if (d.collected) confirmCollection(requests.find(request=>request.id===d.collected));
    if (d.action==='leaderboard') leaderboard();
    if (d.action==='browser-alerts') await toggleAlerts(btn);
    if (d.action==='edit-community-profile') editCommunityProfile();
    if (d.action==='remove-community-profile') await removeCommunityProfile();
    if (d.action==='profile') {dialog.close();go('profile');}
    if (d.match) matchDetails(requests.find(request=>request.id===d.match));
    if (d.action==='voice') startVoice(btn);
    if (d.action==='view-pickup') {dialog.close();requestTab='sent';go('requests');}
    if(d.item)details(find(d.item));
    if(d.edit||d.repost){
      const item=find(d.edit||d.repost);
      if(item) post(item,d.edit?'edit':'repost');
      else toast('This listing is no longer available.');
    }
    if(d.request)requestPickup(find(d.request));
    if(d.auth)account(d.auth);
    if(d.accept)accept(requests.find(r=>r.id===d.accept));
    if(d.release){
      const request=requests.find(r=>r.id===d.release);
      if(request?.offeredListing){
        form('Cancel swap','<p>Both meals will become available again if they are still within their pickup deadlines.</p>','Cancel swap',async()=>{
          await data.release(request);dialog.close();toast('Swap cancelled');
        });
      }else if(request){await data.release(request);toast('Listing reopened');}
    }
    if(d.withdraw)delistMeal(find(d.withdraw));
    if(d.response){
      btn.disabled=true;
      try{await data.respond(requests.find(r=>r.id===d.id),d.response);toast(labels[d.response]);}finally{btn.disabled=false;}
    }
    if(d.action==='demo'||d.action==='auth')account();
    if(d.action==='post')post();
    if(d.action==='browse')go('dashboard');
    if(d.action==='map' && view==='dashboard'){
      if(!window.L){toast('Map is unavailable. Try reloading.');return;}
      showMap=!showMap;if(showMap)fitRadius=true;results();
    }
    if(d.action==='edit-profile-address')editProfileAddress();
    if(d.action==='google'){
      const message=btn.closest('form,.account-welcome-panel')?.querySelector('.error');
      if(message)message.textContent='';
      btn.disabled=true;
      try{await authenticateAccount('google');}
      catch(err){if(message?.isConnected)message.textContent=fail(err);else toast(fail(err));}
      finally{btn.disabled=false;}
    }
    if(d.action==='close')dialog.close();
    if(d.action==='logout'){profileResume=null;stopRegistrationCamera?.();await data.logout();dialog.close();toast('Signed out');}
  }catch(err){toast(fail(err));}
});
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  closeLeaderboard();
  stopPickupScanner?.();
  stopPickupScanner=null;
  picker?.remove();
  picker=null;
  listingCamera?.stop();
  listingCamera=null;
  listingDetailsId=undefined;
  closeChatSubscription();
  showQueuedMatch();
});
const watchImage=image=>{
  if(!image.matches('img[src]')||image.classList.contains('leaflet-tile'))return;
  image.classList.toggle('image-loading',!image.complete);
};
function watchImages(root){
  if(root instanceof HTMLImageElement)watchImage(root);
  else if(root instanceof Element)root.querySelectorAll('img').forEach(watchImage);
}
new MutationObserver(records=>{
  for(const record of records){
    if(record.type==='attributes')watchImages(record.target);
    else record.addedNodes.forEach(watchImages);
  }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
document.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement)event.target.classList.remove('image-loading');},true);
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)e.target.remove();},true);
window.addEventListener('hashchange',navigate);
navigate();
data.start((l,r,ready)=>{
  listingsReady=ready?.listings??true;
  requestsReady=ready?.requests??true;
  const pending = new Set(requests.filter(request=>request.status==='pending' && request.buyer===user?.uid).map(request=>request.id));
  for (const request of r) {
    if (request.status==='accepted' && pending.has(request.id)) matchQueue.push(request.id);
  }
  syncCollectedListings(l,r);
  if(listingsReady&&requestsReady)data.syncCollectedWeights(l,r,user?.uid);
  checkBrowserUpdates(ready);
  refreshPersonalImpact?.();
  if (chatRequestId) {
    const updated = requests.find(request => request.id === chatRequestId);
    if (!updated || !['accepted','collected'].includes(updated.status)) dialog.close();
    else if (updated.status === 'collected' && $('modal').querySelector('.pickup-chat form')) pickupChat(updated);
  }
  data.expireListings(listings);
  render();
  showQueuedMatch();
},who=>{
  stopRegistrationCamera?.();
  stopPrivateUpdates();
  if(stopLeaderboard&&dialog.open)dialog.close();
  closeLeaderboard();
  clearNotificationListeners();
  providerReview=null;adminAllowed=false;providerStatusSeen=false;
  authReady=true;
  if(user?.uid!==who?.uid){profileResume=null;providerKind=null;}
  user=who;profile=null;publicLeaderboardProfile=null;alertListingIds=alertRequestStates=null;profileLoading=Boolean(who&&!data.isDemo);
  previousRequesterProfiles.clear();
  initialPinPrompted=false;
  onboardingAddress=who?readPickupDraft(who.uid):null;
  if(!gpsLocation)position=selectedAddress()?.point||onboardingAddress?.point;
  if(who&&!data.isDemo)stopPrivateUpdates=data.watchProviderAccess(who.uid,value=>{
    if(user?.uid!==who.uid)return;
    const updated=providerStatusSeen&&value?.status&&value.status!==providerReview?.status;
    providerStatusSeen=true;
    providerReview=value;
    if(updated)void showAlert(who.uid,'Provider registration update',reviewStatus(),'provider-review');
    render();
  },allowed=>{
    if(user?.uid===who.uid){adminAllowed=allowed;render();}
  },err=>toast(fail(err)));
  if(who&&!data.isDemo) data.getLeaderboardProfile().then(value=>{
    if(user?.uid===who.uid){publicLeaderboardProfile=value;render();}
  }).catch(()=>{});
  if (profileLoading) data.getProfile().then(value=>{
    if (user?.uid===who.uid) {
      profile=value;
      if(!selectedAddressId&&!gpsLocation&&validPoint(profile?.address?.point)) position=profile.address.point;
    }
  }).catch(err=>toast(fail(err))).finally(()=>{
    if (user?.uid===who.uid) {profileLoading=false;render();}
  });
  render();
},err=>{
  authReady=listingsReady=requestsReady=true;
  render();
  toast(fail(err));
},ids=>{verifiedProviders=ids;render();});
setInterval(tickExpiryCountdowns,1000);
setInterval(()=>{data.expireListings(listings);if(!dialog.open)render();},15000);
