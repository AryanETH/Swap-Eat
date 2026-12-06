import {firebaseConfig} from './firebase-config.js';
import {landfillImpactMg} from './impact.js?v=pickup-impact-1';

export const isDemo = !firebaseConfig;
const demoItems = [
  ['Veg biryani','Meals','Share','Lalghati',4,0,'1546833999-b9f581a1996d'],
  ['Grilled veggie sandwiches','Meals','Swap','Karond',3,0,'1528735602780-2552fd46c7af'],
  ['Fresh sourdough loaf','Bakery','Deal','Gandhi Nagar',2,65,'1509440159596-0249088772ff'],
  ['Market-fresh bananas','Produce','Share','Karond',6,0,'1571771894821-ce9b6c11b08e'],
  ['Mixed garden greens','Produce','Swap','Lalghati',3,0,'1512621776951-a57141f2eefd'],
  ['Chocolate muffins','Bakery','Deal','Gandhi Nagar',5,40,'1607958996333-41aef7caefaa']
];
const hour = 3600000;
const demoLocations = [
  {lat:23.2781,lng:77.3669},{lat:23.3023,lng:77.4090},
  {lat:23.2929,lng:77.3454},{lat:23.3004,lng:77.4111},
  {lat:23.2798,lng:77.3647},{lat:23.2948,lng:77.3475}
];
const freshDemo = () => ({listings: demoItems.map(([title, category, mode, area, servings, price, photo], i) => ({
  id:'sample-'+i,title,category,mode,area,servings,price,photo,owner:'sample',provider:mode==='Deal'?'Restaurant':i%2?'Kitchen':'Community',
  pickup:new Date(Date.now()+(3+i)*hour).toISOString(),createdAt:Date.now()-i*60000,
  ingredients:['Rice, vegetables, spices','Wheat bread, vegetables, cheese','Wheat flour, yeast, salt','Bananas','Mixed leafy greens','Wheat, milk, eggs, cocoa'][i],
  status:'available',location:demoLocations[i],diet:'Veg'
})), requests:[]});
function demoRead(){
  try {
    const saved=JSON.parse(localStorage.getItem('swap-eat-demo-v1'));
    if (!saved) return freshDemo();
    for (const item of saved.listings) {
      const match=/^sample-([0-5])$/.exec(item.id);
      if (match && !item.location) item.location=demoLocations[Number(match[1])];
    }
    return saved;
  }
  catch { return freshDemo(); }
}
let cache = isDemo ? demoRead() : null;
const emit = () => listener?.(cache.listings, cache.requests);
function demoSave(){
  try { localStorage.setItem('swap-eat-demo-v1', JSON.stringify(cache)); } catch {}
  emit();
}
let listener, report, authListener, verificationListener, auth, db, A, F, stopRequests = [];
let currentUser = isDemo ? {uid:'demo', email:'Preview account'} : null;
let activeRequests = {sent:[],received:[]};
let liveListings = [];
let listingsLoaded = false;
const loadedRequests=new Set();
let initialization;
const list = (name) => F.collection(db,name);
const ref = (name,id) => F.doc(db,name,id);
function liveEmit(){
  listener?.(liveListings,[...activeRequests.sent,...activeRequests.received],
    {listings:listingsLoaded,requests:!currentUser||loadedRequests.size===2});
}

export function start(onData,onUser,onError,onVerified){
  listener=onData; report=onError; authListener=onUser; verificationListener=onVerified;
  if(isDemo){ emit(); authListener(currentUser); return; }
  initialization = connect();
  initialization.catch(report);
}
async function connect(){
  const cdn='https://www.gstatic.com/firebasejs/11.10.0/';
  const [app, authModule, firestore] = await Promise.all([
    import(cdn+'firebase-app.js'),import(cdn+'firebase-auth.js'),import(cdn+'firebase-firestore.js')
  ]);
  A=authModule;
  F=firestore;
  const project=app.initializeApp(firebaseConfig);
  auth=A.getAuth(project);
  db=F.getFirestore(project);
  F.onSnapshot(list('listings'),snap=>{
    liveListings=snap.docs.map(d=>({...d.data(),id:d.id}));
    listingsLoaded=true;
    liveEmit();
  },report);
  F.onSnapshot(F.query(list('providerReviews'),F.where('status','==','approved')),
    snapshot=>verificationListener?.(new Set(snapshot.docs.map(doc=>doc.id))),report);
  A.onAuthStateChanged(auth, user=>{
    stopRequests.forEach(stop=>stop());
    stopRequests=[];
    currentUser=user;
    activeRequests={sent:[],received:[]};
    loadedRequests.clear();
    authListener(user);
    liveEmit();
    if(!user) return;
    for(const [key,field] of [['sent','buyer'],['received','owner']]){
      const query=F.query(list('requests'),F.where(field,'==',user.uid));
      stopRequests.push(F.onSnapshot(query,snap=>{
        activeRequests[key]=snap.docs.map(d=>({...d.data(),id:d.id}));
        loadedRequests.add(key);
        liveEmit();
      },report));
    }
  },report);
}
export async function authenticate(mode,email,password,name){
  await initialization;
  if(mode==='reset') return A.sendPasswordResetEmail(auth,email);
  if(mode==='google') return A.signInWithPopup(auth,new A.GoogleAuthProvider());
  if(mode==='signup'){
    const result=await A.createUserWithEmailAndPassword(auth,email,password);
    await A.updateProfile(result.user,{displayName:name});
    return result;
  }
  return A.signInWithEmailAndPassword(auth,email,password);
}
export async function updateName(name){
  await initialization;
  await A.updateProfile(auth.currentUser,{displayName:name});
}
export async function getProfile(){
  const snapshot=await F.getDoc(ref('profiles',currentUser.uid));
  return snapshot.exists()?snapshot.data():null;
}
export async function saveProfile(name,phone,providerInfo={}){
  phone=phone.trim();
  if(phone.length>20 || !/^\+?[0-9]{7,15}$/.test(phone.replace(/[ ()-]/g,'')))throw new Error('Enter a valid phone number.');
  await F.setDoc(ref('profiles',currentUser.uid),{name,phone,...providerInfo},{merge:true});
  await A.updateProfile(auth.currentUser,{displayName:name});
}
export async function registerProvider(profile, documents) {
  if (!currentUser || isDemo) throw new Error('Sign in to save your registration.');
  const phone=profile.phone.trim();
  if (phone.length>20 || !/^\+?[0-9]{7,15}$/.test(phone.replace(/[ ()-]/g,'')))
    throw new Error('Enter a valid phone number.');
  const account=ref('profiles',currentUser.uid);
  const batch=F.writeBatch(db);
  batch.set(account,{...profile,phone,registered:true},{merge:true});
  batch.set(F.doc(account,'registration','private'),{...documents,submittedAt:F.serverTimestamp()});
  if(documents.kind==='business')
    batch.set(ref('providerReviews',currentUser.uid),{status:'pending',updatedAt:F.serverTimestamp()});
  await batch.commit();
  await A.updateProfile(auth.currentUser,{displayName:profile.name});
}

export function watchProviderAccess(uid,onOwn,onAdmin,onError) {
  if(isDemo)return ()=>{};
  const callbacks=[
    F.onSnapshot(ref('providerReviews',uid),snapshot=>onOwn(snapshot.exists()?snapshot.data():null),onError),
    F.onSnapshot(ref('adminUsers',uid),snapshot=>onAdmin(snapshot.data()?.role==='business-review'),onError),
  ];
  return ()=>callbacks.forEach(close=>close());
}
export async function readBusinessRegistrations(){
  const query=F.query(list('profiles'),F.where('provider','in',['Restaurant','Store']),F.limit(50));
  const users=await F.getDocs(query);
  return Promise.all(users.docs.map(async profile=>{
    const [documents,decision]=await Promise.all([
      F.getDoc(F.doc(profile.ref,'registration','private')).catch(error=>{if(error.code!=='permission-denied')throw error;}),
      F.getDoc(ref('providerReviews',profile.id)),
    ]);
    return {id:profile.id,profile:profile.data(),documents:documents?.data(),decision:decision.data()};
  }));
}
export async function decideBusiness(uid,status,submission){
  if(!['approved','rejected'].includes(status))throw new Error('Choose a review decision.');
  await F.setDoc(ref('providerReviews',uid),{status,updatedAt:F.serverTimestamp(),submission});
}
export async function submitListingReview(item,stars,feedback){
  if(!Number.isInteger(stars)||stars<1||stars>5||feedback.length>350)throw new Error('Enter a rating from one to five.');
  const reviewRef=F.doc(ref('listings',item.listing),'reviews',item.id);
  return F.setDoc(reviewRef,{stars,feedback,createdAt:F.serverTimestamp()});
}
export async function readListingReviews(id){
  if(isDemo)return [];
  const query=F.query(F.collection(ref('listings',id),'reviews'),F.orderBy('createdAt','desc'),F.limit(20));
  return (await F.getDocs(query)).docs.map(doc=>doc.data());
}
export async function logout(){ await initialization; return A.signOut(auth); }
export function signedInUser(){ return auth?.currentUser; }
export async function publish(values){
  const {photos=[],...details}=values;
  const entry={...details,photoCount:photos.length,owner:currentUser.uid,status:'available',createdAt:Date.now()};
  if(!isDemo){
    const listingRef=F.doc(list('listings'));
    const batch=F.writeBatch(db);
    batch.set(listingRef,entry);
    if(photos.length) batch.set(F.doc(listingRef,'media','photos'),{photos});
    return batch.commit();
  }
  entry.photos=photos;
  cache.listings.unshift({...entry,id:crypto.randomUUID()});
  demoSave();
}
export async function updateListing(id,details,photos) {
  function edited(original) {
    if (!original || original.owner!==currentUser.uid || original.status!=='available' || Date.parse(original.pickup)<=Date.now())
      throw new Error('Only your available listings can be edited. Repost an expired listing.');
    return {...details,owner:original.owner,status:original.status,createdAt:original.createdAt,updatedAt:Date.now(),
      photoCount:photos?photos.length:original.photoCount||0};
  }
  if (isDemo) {
    const index=cache.listings.findIndex(item=>item.id===id);
    const original=cache.listings[index];
    const entry=edited(original);
    cache.listings[index]={...entry,id,photos:photos||original.photos||[],...(photos?{}:{photo:original.photo})};
    demoSave();
    return;
  }
  return F.runTransaction(db,async tx=>{
    const listingRef=ref('listings',id);
    const snapshot=await tx.get(listingRef);
    const entry=edited(snapshot.exists()?snapshot.data():null);
    tx.set(listingRef,entry);
    if (photos?.length) tx.set(F.doc(listingRef,'media','photos'),{photos});
  });
}
export async function getPhotos(item){
  if(isDemo || !item.photoCount) return item.photos || [];
  const snapshot=await F.getDoc(F.doc(ref('listings',item.id),'media','photos'));
  return snapshot.exists()?snapshot.data().photos:[];
}
const canRequestListing=listing=>listing?.status==='available'&&Date.parse(listing.pickup)>Date.now();
export const isBusinessProvider=provider=>['Restaurant','Store','Café'].includes(provider);
export const offerModes=provider=>isBusinessProvider(provider)?['Share','Deal']:['Share','Swap'];
export const canOfferMeal=(listing,uid)=>canRequestListing(listing)&&listing.owner===uid&&
  ['Community','Kitchen'].includes(listing.provider)&&['Share','Swap'].includes(listing.mode);
function checkSwapOffer(listing,offeredId,offered,buyer){
  if(!offerModes(listing.provider).includes(listing.mode))throw new Error('This offer needs to be updated by its provider.');
  if(listing.mode==='Swap'){
    if(!['Community','Kitchen'].includes(listing.provider)||!offeredId||!canOfferMeal(offered,buyer))
      throw new Error('Choose one of your available household meal listings to offer in return.');
  }else if(offeredId){
    throw new Error('This listing is no longer offered as a swap.');
  }
}
export async function request(item,message,buyerPhone,offeredListing='',identity={}){
  const id=item.id+'_'+currentUser.uid;
  const name=String(identity.name||currentUser.displayName||'').trim().slice(0,60)||'Swap Eat member';
  const photo=String(identity.avatar||currentUser.photoURL||'');
  const avatar=photo.length<=120000&&(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$|^https:\/\/lh3\.googleusercontent\.com\/[^\s]+$/).test(photo)?photo:'';
  const entry={listing:item.id,title:item.title,owner:item.owner,buyer:currentUser.uid,pickup:item.pickup,message,status:'pending',createdAt:Date.now(),requestedMode:item.mode,
    requester:{name,avatar},...(offeredListing?{offeredListing}:{})};
  if(isDemo){
    if(cache.requests.some(r=>r.id===id)) throw new Error('You already requested this listing.');
    const listing=cache.listings.find(l=>l.id===item.id);
    if(!canRequestListing(listing)||listing.mode!==item.mode)throw new Error('This listing has changed. Open it again.');
    checkSwapOffer(listing,offeredListing,cache.listings.find(l=>l.id===offeredListing),entry.buyer);
    cache.requests.unshift({...entry,id});
    demoSave();
    return;
  }
  return F.runTransaction(db,async tx=>{
    const listingRef=ref('listings',item.id);
    const requestRef=ref('requests',id);
    const listing=(await tx.get(listingRef)).data();
    if(!canRequestListing(listing)||listing.mode!==item.mode)throw new Error('This listing has changed. Open it again.');
    const offered=offeredListing?(await tx.get(ref('listings',offeredListing))).data():null;
    checkSwapOffer(listing,offeredListing,offered,entry.buyer);
    tx.set(requestRef,{...entry,title:listing.title,pickup:listing.pickup});
    tx.set(F.doc(requestRef,'contacts',currentUser.uid),{phone:buyerPhone});
  });
}
export async function respond(item,status,pickupNote='',ownerPhone=''){
  const update={status,pickupNote};
  if(isDemo){
    const original=cache.requests.find(r=>r.id===item.id);
    if(original?.status!=='pending')throw new Error('This request is already closed.');
    if(status==='accepted'){
      const listing=cache.listings.find(l=>l.id===original.listing);
      const offered=cache.listings.find(l=>l.id===original.offeredListing);
      if(!canRequestListing(listing)||(original.requestedMode&&original.requestedMode!==listing.mode))
        throw new Error('The listing is no longer available on the requested terms.');
      checkSwapOffer(listing,original.offeredListing,offered,original.buyer);
      const reservation={status:'reserved',acceptedRequest:item.id};
      Object.assign(listing,reservation);
      if(offered)Object.assign(offered,reservation);
      update.title=listing.title;
      update.pickup=listing.pickup;
    }
    Object.assign(original,update);
    demoSave();
    return;
  }
  return F.runTransaction(db,async tx=>{
    const requestRef=ref('requests',item.id);
    const original=(await tx.get(requestRef)).data();
    if(original?.status!=='pending') throw new Error('This request is already closed.');
    if(status==='accepted'){
      const listingRef=ref('listings',original.listing);
      const listing=(await tx.get(listingRef)).data();
      if(!canRequestListing(listing)||(original.requestedMode&&original.requestedMode!==listing.mode))
        throw new Error('The listing is no longer available on the requested terms.');
      const offeredRef=original.offeredListing?ref('listings',original.offeredListing):null;
      const offered=offeredRef?(await tx.get(offeredRef)).data():null;
      checkSwapOffer(listing,original.offeredListing,offered,original.buyer);
      const reservation={status:'reserved',acceptedRequest:item.id};
      tx.update(listingRef,reservation);
      if(offeredRef)tx.update(offeredRef,reservation);
      tx.set(F.doc(requestRef,'contacts',currentUser.uid),{phone:ownerPhone});
      update.title=listing.title;
      update.pickup=listing.pickup;
    }
    tx.update(requestRef,update);
  });
}
export async function withdraw(item){
  const uid=currentUser?.uid;
  const validate=listing=>{
    if(!uid||listing?.owner!==uid||listing.status!==item.status||
      !['available','reserved'].includes(listing.status)||Date.parse(listing.pickup)<=Date.now()||
      listing.acceptedRequest!==item.acceptedRequest)throw new Error('The listing changed. Review it before delisting.');
  };
  const validatePickup=pickup=>{
    if(pickup?.status!=='accepted'||pickup.listing!==item.id||pickup.owner!==uid)
      throw new Error('The pickup changed. Review the listing before delisting.');
    if(pickup.offeredListing)throw new Error('Cancel the swap in Requests before delisting.');
  };
  if(isDemo){
    const listing=cache.listings.find(row=>row.id===item.id);
    validate(listing);
    if(listing.status==='reserved'){
      const pickup=cache.requests.find(row=>row.id===listing.acceptedRequest);
      validatePickup(pickup);
      Object.assign(pickup,{status:'declined',pickupNote:''});
    }
    listing.status='removed';
    demoSave();
    return;
  }
  const target=ref('listings',item.id);
  return F.runTransaction(db,async tx=>{
    const listing=(await tx.get(target)).data();
    validate(listing);
    if(listing.status==='reserved'){
      const pickupRef=ref('requests',listing.acceptedRequest);
      validatePickup((await tx.get(pickupRef)).data());
      tx.update(pickupRef,{status:'declined',pickupNote:''});
    }
    tx.update(target,{status:'removed'});
  });
}

export async function release(item){
  const validate=(request,listing,offered)=>{
    if(request?.status!=='accepted'||!(request.offeredListing?[request.owner,request.buyer].includes(currentUser.uid):request.owner===currentUser.uid)||
       !reservedFor(listing,item.id)||(request.offeredListing&&!reservedFor(offered,item.id)))
      throw new Error('This request is already closed.');
  };
  const reopened=listing=>Date.parse(listing.pickup)>Date.now()?'available':'expired';
  if (isDemo) {
    const request=cache.requests.find(entry=>entry.id===item.id);
    const listing=cache.listings.find(entry=>entry.id===item.listing);
    const offered=cache.listings.find(entry=>entry.id===request?.offeredListing);
    validate(request,listing,offered);
    Object.assign(request,{status:'declined',pickupNote:''});
    for(const meal of [listing,offered].filter(Boolean)){
      meal.status=reopened(meal);
      if(meal.status==='available')delete meal.acceptedRequest;
    }
    demoSave();
    return;
  }
  return F.runTransaction(db,async tx=>{
    const requestRef=ref('requests',item.id);
    const request=(await tx.get(requestRef)).data();
    if(!request)throw new Error('This request is already closed.');
    const listingRef=ref('listings',request.listing);
    const listing=(await tx.get(listingRef)).data();
    const offeredRef=request.offeredListing?ref('listings',request.offeredListing):null;
    const offered=offeredRef?(await tx.get(offeredRef)).data():null;
    validate(request,listing,offered);
    tx.update(requestRef,{status:'declined',pickupNote:''});
    for(const [meal,path] of [[listing,listingRef],[offered,offeredRef]]){
      if(meal?.status==='reserved'){
        const status=reopened(meal);
        tx.update(path,status==='available'?{status,acceptedRequest:F.deleteField()}:{status});
      }
    }
  });
}
const reservedFor=(meal,id)=>meal?.acceptedRequest===id&&['reserved','expired'].includes(meal.status);

export async function matchedPhone(item){
  if (isDemo) return '';
  const other=currentUser.uid===item.owner?item.buyer:item.owner;
  const snapshot=await F.getDoc(F.doc(ref('requests',item.id),'contacts',other));
  return snapshot.exists()?snapshot.data().phone:'';
}

const expiring = new Set();
export function expireListings(items){
  if(isDemo || !db)return;
  for(const item of items){
    if(!['available','reserved'].includes(item.status) || !(item.pickupAt<=Date.now()) || expiring.has(item.id)) continue;
    expiring.add(item.id);
    F.updateDoc(ref('listings',item.id),{status:'expired'})
      .catch(()=>{}).finally(()=>expiring.delete(item.id));
  }
}

export function watchPickupMessages(item, onData, onError, count=50) {
  if (isDemo) {
    onData((cache.messages?.[item.id] || []).slice(-count));
    return () => {};
  }
  const messages = F.collection(ref('requests',item.id),'messages');
  const query = F.query(messages,F.orderBy('sentAt','desc'),F.limit(count));
  return F.onSnapshot(query,snapshot => onData(snapshot.docs.map(doc => doc.data()).reverse()),onError);
}

export async function sendPickupMessage(item,text) {
  const sender = currentUser?.uid;
  if (!sender || ![item.owner,item.buyer].includes(sender)) throw new Error('Pickup chat is unavailable.');
  text = text.trim();
  if (!text || text.length > 500) throw new Error('Enter a message up to 500 characters.');
  if (isDemo) {
    const original = cache.requests.find(request => request.id === item.id);
    if (original?.status !== 'accepted' || Date.parse(original.pickup) <= Date.now())
      throw new Error('This pickup chat is closed.');
    cache.messages ??= {};
    (cache.messages[item.id] ??= []).push({sender,text});
    demoSave();
    return;
  }
  return F.addDoc(F.collection(ref('requests',item.id),'messages'),{sender,text,sentAt:F.serverTimestamp()});
}

export function watchLeaderboardProfiles(onData,onError){
  if(isDemo){onData([]);return ()=>{};}
  const query=F.query(list('leaderboardProfiles'),F.where('public','==',true));
  return F.onSnapshot(query,snapshot=>onData(snapshot.docs.map(doc=>{
    const {name,avatar}=doc.data();
    return {id:doc.id,name,avatar};
  })),onError);
}

const syncingWeights=new Set();
export function syncCollectedWeights(listings,requests,uid){
  if(isDemo||!uid)return;
  const foodById=new Map(listings.map(food=>[food.id,food]));
  for(const pickup of requests){
    if(pickup.owner!==uid||pickup.status!=='collected'||!Number.isInteger(pickup.impactGrams))continue;
    const listing=foodById.get(pickup.listing);
    if(listing?.status!=='collected'||listing.acceptedRequest!==pickup.id||
      listing.impactGrams!==undefined||syncingWeights.has(listing.id))continue;
    syncingWeights.add(listing.id);
    F.updateDoc(ref('listings',listing.id),{impactGrams:pickup.impactGrams})
      .catch(()=>{}).finally(()=>syncingWeights.delete(listing.id));
  }
}

export async function getLeaderboardProfile(uid=currentUser?.uid){
  if(isDemo||!currentUser||!uid)return null;
  const snap=await F.getDoc(ref('leaderboardProfiles',uid));
  const profile=snap.data();
  return uid===currentUser?.uid||profile?.public===true?profile||null:null;
}

export async function saveLeaderboardProfile(publicProfile){
  if(isDemo)throw new Error('Sign in to share a leaderboard profile.');
  const target=ref('leaderboardProfiles',currentUser.uid);
  if(publicProfile)await F.setDoc(target,publicProfile);
  else await F.deleteDoc(target);
}

function addImpact(previous, listing, requestId, grams) {
  return {
    name:listing.providerName || 'Swap Eat member',
    swaps:(previous?.swaps || 0) + 1,
    foodGrams:(previous?.foodGrams || 0) + grams,
    co2eMg:(previous?.co2eMg || 0) + landfillImpactMg(listing.category, grams),
    lastRequest:requestId,
  };
}

const pickupCodeMinutes = 15;
const pickupCodePattern = /^[0-9]{8}$/;
const pickupPinPattern = /^[0-9]{4}$/;
const pickupAttemptLimit = 5;
const pickupAttemptWindowMs = 15*60000;

function randomPickupCode() {
  const draw = new Uint32Array(1);
  do { crypto.getRandomValues(draw); } while (draw[0] >= 4200000000);
  return String(draw[0] % 100000000).padStart(8,'0');
}

export async function revealPickupCode(item) {
  if (!currentUser || currentUser.uid !== item.buyer)
    throw new Error('Only the recipient can get the pickup code.');
  if (isDemo) {
    const request=cache.requests.find(row=>row.id===item.id);
    if (request?.status!=='accepted') throw new Error('This pickup is already closed.');
    cache.pickupCodes ??= {};
    const previous=cache.pickupCodes[item.id];
    if (previous?.expiresAt>Date.now()) return previous;
    const next={code:randomPickupCode(),expiresAt:Date.now()+pickupCodeMinutes*60000};
    cache.pickupCodes[item.id]=next;
    demoSave();
    return next;
  }
  const requestRef=ref('requests',item.id);
  const codeRef=F.doc(requestRef,'handoff','code');
  const code=randomPickupCode();
  const issued=await F.runTransaction(db,async tx=>{
    const pickup=(await tx.get(requestRef)).data();
    if (pickup?.buyer!==currentUser?.uid || pickup.status!=='accepted')
      throw new Error('This pickup is already closed.');
    const saved=(await tx.get(codeRef)).data();
    const expiresAt=saved?.issuedAt?.toMillis()+pickupCodeMinutes*60000;
    if (expiresAt>Date.now()) return {code:saved.code,expiresAt};
    tx.set(codeRef,{code,issuedAt:F.serverTimestamp()});
    return null;
  });
  if (issued) return issued;
  const saved=(await F.getDocFromServer(codeRef)).data();
  return {code:saved.code,expiresAt:saved.issuedAt.toMillis()+pickupCodeMinutes*60000};
}

async function recordPickupAttempt(item,pin){
  const target=ref('requests',item.id);
  const attempt=F.doc(target,'handoff','manualAttempt');
  await F.runTransaction(db,async tx=>{
    const pickup=(await tx.get(target)).data();
    if(pickup?.owner!==currentUser?.uid||pickup.status!=='accepted')throw new Error('This pickup is already closed.');
    const last=(await tx.get(attempt)).data();
    const sameWindow=last?.windowStart?.toMillis()+pickupAttemptWindowMs>Date.now();
    if(sameWindow&&last.count>=pickupAttemptLimit)throw new Error('Too many guesses. Scan the pickup QR or try again after 15 minutes.');
    tx.set(attempt,{pin,count:sameWindow?last.count+1:1,windowStart:sameWindow?last.windowStart:F.serverTimestamp(),attemptedAt:F.serverTimestamp()});
  });
}

export async function completePickup(item, code, grams = null) {
  const manual=pickupPinPattern.test(code);
  if (!manual&&!pickupCodePattern.test(code)) throw new Error('Enter the recipient’s four-digit pickup code or scan their QR.');
  if (isDemo) {
    const original = cache.requests.find(request => request.id === item.id);
    if (original?.owner !== currentUser.uid || original.status !== 'accepted')
      throw new Error('This pickup is already closed.');
    const secret=cache.pickupCodes?.[item.id];
    if(manual){
      cache.pickupAttempts??={};
      const previous=cache.pickupAttempts[item.id];
      const sameWindow=previous?.windowStart+pickupAttemptWindowMs>Date.now();
      if(sameWindow&&previous.count>=pickupAttemptLimit)throw new Error('Too many guesses. Scan the pickup QR or try again after 15 minutes.');
      cache.pickupAttempts[item.id]={windowStart:sameWindow?previous.windowStart:Date.now(),count:sameWindow?previous.count+1:1};
      try{localStorage.setItem('swap-eat-demo-v1',JSON.stringify(cache));}catch{}
    }
    const expected=manual?secret?.code?.slice(0,4):secret?.code;
    if (expected!==code || secret.expiresAt<=Date.now()) throw new Error('Pickup code is incorrect or expired.');
    const listing=cache.listings.find(entry=>entry.id===original.listing);
    const offered=cache.listings.find(entry=>entry.id===original.offeredListing);
    if(!reservedFor(listing,item.id)||(original.offeredListing&&!reservedFor(offered,item.id)))
      throw new Error('The meals are no longer reserved for this pickup.');
    if (grams !== null) {
      if (listing?.mode !== 'Swap' || listing.owner !== currentUser.uid ||
          !['reserved','expired'].includes(listing.status))
        throw new Error('This pickup is no longer eligible for leaderboard credit.');
      cache.impactScore=addImpact(cache.impactScore,listing,item.id,grams);
      original.impactGrams=grams;
    }
    if (listing) Object.assign(listing,{status:'collected',...(grams===null?{}:{impactGrams:grams})});
    if(offered)offered.status='collected';
    original.status='collected';
    delete cache.pickupCodes[item.id];
    if(cache.pickupAttempts)delete cache.pickupAttempts[item.id];
    demoSave();
    return;
  }
  if(manual)await recordPickupAttempt(item,code);
  return F.runTransaction(db,async tx => {
    const target = ref('requests',item.id);
    const original = (await tx.get(target)).data();
    if (original?.owner !== currentUser?.uid || original.status !== 'accepted')
      throw new Error('This pickup is already closed.');
    const listingRef=ref('listings',original.listing);
    const listing=(await tx.get(listingRef)).data();
    const offeredRef=original.offeredListing?ref('listings',original.offeredListing):null;
    const offered=offeredRef?(await tx.get(offeredRef)).data():null;
    if (!reservedFor(listing,item.id)||listing.owner!==original.owner||
        (offeredRef&&(!reservedFor(offered,item.id)||offered.owner!==original.buyer)))
      throw new Error('The meals are no longer reserved for this pickup.');
    if (grams !== null) {
      if (listing.mode!=='Swap') throw new Error('This pickup is no longer eligible for leaderboard credit.');
      const scoreRef = ref('impactLeaderboard',original.owner);
      const score = (await tx.get(scoreRef)).data();
      tx.set(scoreRef,addImpact(score,listing,item.id,grams));
    }
    tx.update(listingRef,{status:'collected',...(grams===null?{}:{impactGrams:grams})});
    if(offeredRef)tx.update(offeredRef,{status:'collected'});
    tx.set(F.doc(target,'handoff','confirmation'),{code,acknowledgedAt:F.serverTimestamp()});
    tx.update(target,{status:'collected',...(grams===null?{}:{impactGrams:grams})});
  });
}
