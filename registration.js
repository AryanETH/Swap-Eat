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

export async function captureProfilePhoto(video) {
  if (!video.videoWidth || !video.videoHeight) throw new Error('Wait for the camera preview.');
  const canvas=document.createElement('canvas');
  const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
  canvas.width=Math.round(video.videoWidth*scale);
  canvas.height=Math.round(video.videoHeight*scale);
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
  const detector=await getDetector().catch(()=>{throw new Error('Face detection could not load. Check your connection and try again.');});
  const faces=detector.detect(canvas).detections;
  const face=faces[0]?.boundingBox;
  if (faces.length!==1 || !face || face.width<canvas.width*.18 || face.height<canvas.height*.18)
    throw new Error('Move closer and keep exactly one face clearly visible.');
  for (const quality of [.78,.64,.5,.36]) {
    const photo=canvas.toDataURL('image/jpeg',quality);
    if (photo.length<=120000) return photo;
  }
  throw new Error('The photo could not be saved. Try again in even light.');
}
