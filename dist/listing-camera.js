import {encodePhotos} from './nearby.js?v=provider-1';

export function bindListingCamera(root) {
  const video=root.querySelector('video');
  const open=root.querySelector('[data-camera-open]');
  const capture=root.querySelector('[data-camera-capture]');
  const stopButton=root.querySelector('[data-camera-stop]');
  const status=root.querySelector('[role="status"]');
  const previews=root.querySelector('.listing-captures');
  const photos=[];
  let stream,attempt=0;
  function stop(){
    attempt++;
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    video.srcObject=null;
    video.hidden=capture.hidden=stopButton.hidden=true;
    open.hidden=photos.length>=3;
  }
  async function openCamera(){
    if(open.disabled||stream||photos.length>=3)return;
    if(!navigator.mediaDevices?.getUserMedia){status.textContent='A camera is required to take a listing photo.';return;}
    const token=++attempt;
    open.disabled=true;
    status.textContent='Opening camera…';
    try{
      const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      if(!root.isConnected||token!==attempt){
        next.getTracks().forEach(track=>track.stop());return;
      }
      stream=next;
      video.srcObject=stream;
      video.hidden=false;
      await video.play();
      if(token!==attempt)return;
      open.hidden=true;
      capture.hidden=stopButton.hidden=false;
      status.textContent='Frame the food and take a photo.';
    }catch(error){
      if(token===attempt){
        stop();
        status.textContent=error.name==='NotAllowedError'?'Allow camera access to take a food photo.':'The camera could not start.';
      }
    }finally{open.disabled=false;}
  }
  open.onclick=openCamera;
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
