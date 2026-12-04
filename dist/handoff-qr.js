const encoderUrl='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
const decoderUrl='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
const libraries=new Map();
const tag='swap-eat-pickup-v1';

function loadLibrary(url,globalName){
  if(!libraries.has(url)){
    libraries.set(url,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=url;
      script.crossOrigin='anonymous';
      script.onload=()=>typeof window[globalName]==='function'?resolve(window[globalName]):reject(new Error('The QR tool is unavailable.'));
      script.onerror=()=>reject(new Error('The QR tool could not load. Use the four-digit code.'));
      document.head.append(script);
    }).catch(error=>{libraries.delete(url);throw error;}));
  }
  return libraries.get(url);
}

export function readPickupQR(text,requestId){
  try{
    const payload=JSON.parse(text);
    if(Array.isArray(payload)&&payload.length===3&&payload[0]===tag&&payload[1]===requestId&&
       typeof payload[2]==='string'&&/^[0-9]{8}$/.test(payload[2]))return payload[2];
  }catch {}
  return null;
}

export async function drawPickupQR(canvas,requestId,secret){
  const encode=await loadLibrary(encoderUrl,'qrcode');
  const qr=encode(0,'M');
  qr.addData(JSON.stringify([tag,requestId,secret]));
  qr.make();
  const count=qr.getModuleCount();
  const cell=5;
  const quietZone=4;
  canvas.width=canvas.height=(count+quietZone*2)*cell;
  const context=canvas.getContext('2d');
  context.fillStyle='#fff';
  context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle='#151515';
  for(let row=0;row<count;row++){
    for(let col=0;col<count;col++){
      if(qr.isDark(row,col))context.fillRect((col+quietZone)*cell,(row+quietZone)*cell,cell,cell);
    }
  }
}

export function scanPickupQR(video,status,requestId,onCode){
  let running=true,stream,timer;
  function stop(){
    running=false;
    clearTimeout(timer);
    stream?.getTracks().forEach(track=>track.stop());
    video.srcObject=null;
    video.hidden=true;
  }
  async function start(){
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera access is unavailable. Use the four-digit code.');
      status.textContent='Opening QR scanner…';
      const decode=await loadLibrary(decoderUrl,'jsQR');
      if(!running)return;
      const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      if(!running||!video.isConnected){next.getTracks().forEach(track=>track.stop());return;}
      stream=next;
      video.srcObject=stream;
      video.hidden=false;
      await video.play();
      if(!running)return;
      status.textContent='Point the camera at the recipient’s pickup QR.';
      const frame=document.createElement('canvas');
      const context=frame.getContext('2d',{willReadFrequently:true});
      function tick(){
        if(!running)return;
        if(video.videoWidth&&video.videoHeight){
          const factor=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
          const width=Math.round(video.videoWidth*factor),height=Math.round(video.videoHeight*factor);
          if(frame.width!==width||frame.height!==height){frame.width=width;frame.height=height;}
          context.drawImage(video,0,0,width,height);
          const decoded=decode(context.getImageData(0,0,width,height).data,width,height,{inversionAttempts:'dontInvert'});
          if(decoded){
            const code=readPickupQR(decoded.data,requestId);
            if(code){stop();onCode(code);return;}
            status.textContent='This QR is for a different pickup.';
          }
        }
        timer=setTimeout(tick,125);
      }
      tick();
    }catch(error){
      if(running)status.textContent=error.name==='NotAllowedError'?'Allow camera access or type the four-digit code.':error.message;
      stop();
    }
  }
  start();
  return stop;
}
