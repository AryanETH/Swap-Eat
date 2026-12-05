let worker;
const key=uid=>'swap-eat-web-alerts:'+uid;

export function alertsEnabled(uid){
  try{return !!uid&&typeof Notification!=='undefined'&&Notification.permission==='granted'&&localStorage.getItem(key(uid))==='yes';}
  catch{return false;}
}

export async function changeAlerts(uid){
  if(!uid || typeof Notification==='undefined' || !navigator.serviceWorker)
    throw new Error('This browser does not support Swap Eat alerts.');
  if(alertsEnabled(uid)){
    localStorage.removeItem(key(uid));
    return false;
  }
  const permission=await Notification.requestPermission();
  if(permission!=='granted')throw new Error('Allow notifications in your browser to receive alerts.');
  await registration();
  localStorage.setItem(key(uid),'yes');
  return true;
}

function registration(){
  if(!worker)worker=navigator.serviceWorker.register('./alerts-worker.js').then(()=>navigator.serviceWorker.ready)
    .catch(error=>{worker=null;throw error;});
  return worker;
}

export async function showAlert(uid,title,body,tag){
  if(!alertsEnabled(uid))return;
  try{
    const active=await registration();
    if(alertsEnabled(uid))await active.showNotification(title,{body,tag,icon:'./swap-eat-logo.png'});
  }catch {}
}
