let loading;
async function getDetector() {
  loading ??= (async()=>{
    const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
    const {FaceDetector,FilesetResolver}=await import(base+'/vision_bundle.mjs');
    return FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
      baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},
      runningMode:'IMAGE',minDetectionConfidence:0.65,
    });
  })().catch(error=>{loading=undefined;throw error;});
  return loading;
}

function frame(video) {
  const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(video.videoWidth*scale);
  canvas.height=Math.round(video.videoHeight*scale);
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
  return canvas;
}

const sampleWidth=40,sampleHeight=30;
function sampleFrame(canvas,small,face){
  const context=small.getContext('2d',{willReadFrequently:true});
  context.drawImage(canvas,0,0,sampleWidth,sampleHeight);
  const {data}=context.getImageData(0,0,sampleWidth,sampleHeight);
  const pixels=new Uint8Array(sampleWidth*sampleHeight);
  let faceLight=0,count=0;
  const bounds={x:face.originX/canvas.width,y:face.originY/canvas.height,
    width:face.width/canvas.width,height:face.height/canvas.height};
  for(let i=0;i<pixels.length;i++){
    const value=Math.round(.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2]);
    pixels[i]=value;
    const x=(i%sampleWidth+.5)/sampleWidth,y=(Math.floor(i/sampleWidth)+.5)/sampleHeight;
    if(x>=bounds.x+bounds.width*.2&&x<=bounds.x+bounds.width*.8&&
       y>=bounds.y+bounds.height*.18&&y<=bounds.y+bounds.height*.8){
      faceLight+=value;count++;
    }
  }
  return {pixels,bounds,light:count?faceLight/count:0};
}

export function cameraQuality(current,anchor) {
  if(current.light<52)return 'dark';
  if(current.light>233)return 'bright';
  if(!anchor)return 'moving';
  const a=current.bounds,b=anchor.bounds;
  const displacement=Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2);
  const scaleShift=Math.max(Math.abs(a.width-b.width),Math.abs(a.height-b.height));
  let changes=0;
  for(let i=0;i<current.pixels.length;i++)changes+=Math.abs(current.pixels[i]-anchor.pixels[i]);
  return displacement>.032||scaleShift>.065||changes/current.pixels.length>13?'moving':'steady';
}

function photoFrom(canvas) {
  for (const quality of [.78,.64,.5,.36]) {
    const image=canvas.toDataURL('image/jpeg',quality);
    if (image.length<=120000) return image;
  }
  throw new Error('The photo could not be saved.');
}

export function bindRegistrationCamera(form,onCapture) {
  const video=form.querySelector('video'), guide=form.querySelector('.face-guide');
  const preview=form.querySelector('.face-preview'),status=form.querySelector('.camera-status');
  const {camera,capture,retake,switchCamera}=form.elements;
  const small=document.createElement('canvas');
  small.width=sampleWidth;small.height=sampleHeight;
  let generation=0, timer, stream, facing='user', readyFrame, readySince, anchor;
  const resetCapture=()=>{readyFrame=undefined;readySince=undefined;capture.hidden=true;};
  const report=(value,state='')=>{
    if(status.textContent!==value)status.textContent=value;
    guide.dataset.face=state;
  };
  const stop=()=>{
    generation++;
    clearTimeout(timer);timer=undefined;
    stream?.getTracks().forEach(track=>track.stop());
    stream=undefined;video.srcObject=null;anchor=undefined;resetCapture();
    guide.hidden=true;switchCamera.hidden=true;
  };
  function take(){
    if (!readyFrame) return;
    try {
      const image=photoFrom(readyFrame);
      stop();
      preview.src=image;preview.hidden=false;
      onCapture(image);
      camera.hidden=true;retake.hidden=false;
      report('Photo captured');
    } catch(error) {report(error.message);}
  }
  async function open(){
    stop();
    const active=generation;
    if (!navigator.mediaDevices?.getUserMedia) {report('Camera unavailable in this browser.');return;}
    camera.disabled=true;retake.disabled=true;
    report('Starting camera');
    try {
      const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing}},audio:false});
      if (active!==generation||!video.isConnected) {next.getTracks().forEach(track=>track.stop());return;}
      stream=next;video.srcObject=stream;
      video.classList.toggle('mirrored',facing==='user');
      guide.hidden=false;switchCamera.hidden=false;
      await video.play();
      const detector=await getDetector();
      if (active!==generation) return;
      function scan(){
        if (active!==generation||!video.isConnected)return;
        if(video.videoWidth && video.videoHeight) {
          const canvas=frame(video);
          const faces=detector.detect(canvas).detections;
          const face=faces[0]?.boundingBox;
          const x=face&&(face.originX+face.width/2)/canvas.width;
          const y=face&&(face.originY+face.height/2)/canvas.height;
          const fit=faces.length===1 && face && face.width>=canvas.width*.18 &&
            face.height>=canvas.height*.20 && face.height<=canvas.height*.72 &&
            x>=.34 && x<=.66 && y>=.25 && y<=.72;
          if(fit){
            const current=sampleFrame(canvas,small,face);
            const quality=cameraQuality(current,anchor);
            if(quality==='steady'){
              readySince??=performance.now();
              const steadyFor=performance.now()-readySince;
              if(steadyFor>=450){
                readyFrame=canvas;
                capture.hidden=false;
                report('Steady. Hold still for the photo.','ready');
                if(steadyFor>=1250){take();return;}
              }else report('Keep the camera still.','search');
            }else{
              resetCapture();
              anchor=current;
              report(({dark:'Move into better, even light.',bright:'Turn away from harsh light.',moving:'Hold the camera still.'})[quality],'search');
            }
          } else {
            resetCapture();anchor=undefined;
            report('Center one face inside the oval against a plain background.','search');
          }
        }
        timer=setTimeout(()=>{
          try {scan();}catch {stop();camera.hidden=false;report('Face detection could not continue. Try again.');}
        },180);
      }
      scan();
    } catch(error) {
      if (active!==generation) return;
      stop();camera.hidden=false;
      report(error.name==='NotAllowedError'?'Allow camera access to take a photo.':'Camera or face detection unavailable. Try again.');
    } finally {camera.disabled=false;retake.disabled=false;}
  }
  camera.onclick=open;
  capture.onclick=take;
  switchCamera.onclick=()=>{facing=facing==='user'?'environment':'user';open();};
  retake.onclick=()=>{
    onCapture(undefined);preview.hidden=true;preview.removeAttribute('src');retake.hidden=true;camera.hidden=false;open();
  };
  return stop;
}
