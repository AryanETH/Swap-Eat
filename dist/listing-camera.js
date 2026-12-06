import {encodePhotos} from './nearby.js?v=provider-1';

export function bindListingCamera(root) {
  const video=root.querySelector('video');
  const open=root.querySelector('[data-camera-open]');
  const capture=root.querySelector('[data-camera-capture]');
  const stopButton=root.querySelector('[data-camera-stop]');
  const switchButton=root.querySelector('[data-camera-switch]');
  const status=root.querySelector('[role="status"]');
  const previews=root.querySelector('.listing-captures');
  const photos=[];
  let stream,attempt=0,facing='environment';
  function stop(){
    attempt++;
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    video.srcObject=null;
    video.hidden=capture.hidden=stopButton.hidden=switchButton.hidden=true;
    open.hidden=photos.length>=3;
  }
  async function openCamera(requested=facing,exact=false){
    if(open.disabled||stream||photos.length>=3)return;
    if(!navigator.mediaDevices?.getUserMedia){status.textContent='A camera is required to take a listing photo.';return;}
    const token=++attempt;
    open.disabled=true;
    status.textContent=exact?'Switching camera…':'Opening camera…';
    try{
      const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:exact?{exact:requested}:{ideal:requested}}});
      if(!root.isConnected||token!==attempt){
        next.getTracks().forEach(track=>track.stop());return;
      }
      stream=next;
      video.srcObject=stream;
      video.hidden=false;
      await video.play();
      if(token!==attempt)return;
      open.hidden=true;
      facing=next.getVideoTracks()[0]?.getSettings().facingMode||requested;
      capture.hidden=stopButton.hidden=switchButton.hidden=false;
      status.textContent='Frame the food and take a photo.';
    }catch(error){
      if(token===attempt){
        stop();
        status.textContent=error.name==='NotAllowedError'?'Allow camera access to take a food photo.':'The camera could not start.';
        return false;
      }
      return;
    }finally{open.disabled=false;}
    return true;
  }
  open.onclick=()=>openCamera();
  switchButton.onclick=async()=>{
    const previous=facing;
    stop();
    const token=attempt+1;
    const switched=await openCamera(previous==='environment'?'user':'environment',true);
    if(switched!==false||!root.isConnected||attempt!==token+1)return;
    if(await openCamera(previous))status.textContent='The other camera is unavailable.';
  };
  capture.onclick=async()=>{
    if(!video.videoWidth||!video.videoHeight||photos.length===3)return;
    const token=attempt;
    capture.disabled=true;
    try{
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,960/Math.max(video.videoWidth,video.videoHeight));
      canvas.width=Math.round(video.videoWidth*scale);
      canvas.height=Math.round(video.videoHeight*scale);
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
      const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.85));
      if(!image)throw new Error('The photo could not be captured.');
      const [photo]=await encodePhotos([image]);
      if(token!==attempt||!root.isConnected)return;
      photos.push(photo);
      const preview=document.createElement('figure');
      const thumb=new Image();
      thumb.src=photo;thumb.alt='Captured food photo';
      const remove=document.createElement('button');
      remove.type='button';remove.className='secondary';remove.textContent='Remove';
      remove.onclick=()=>{
        photos.splice(photos.indexOf(photo),1);preview.remove();
        if(!stream)open.hidden=false;
        status.textContent=photos.length+' of 3 photos captured.';
      };
      preview.append(thumb,remove);previews.append(preview);
      status.textContent=photos.length+' of 3 photos captured.';
      if(photos.length===3)stop();
    }catch(error){status.textContent=error.message;}
    finally{capture.disabled=false;}
  };
  stopButton.onclick=()=>{stop();status.textContent=photos.length+' of 3 photos captured.';};
  return {open:openCamera,photos:()=>photos.slice(),stop};
}
