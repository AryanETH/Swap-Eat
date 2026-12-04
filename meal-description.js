const version='3.8.1';
const model='Xenova/vit-gpt2-image-captioning';
let modelPromise;

export async function describeMeal(photo){
  if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))throw new Error('Take a meal photo first.');
  if(!modelPromise){
    modelPromise=import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@'+version).then(({pipeline,env})=>{
      env.allowLocalModels=false;
      env.backends.onnx.wasm.numThreads=1;
      return pipeline('image-to-text',model,{device:'wasm',dtype:'q8'});
    }).catch(error=>{modelPromise=null;throw error;});
  }
  const captioner=await modelPromise;
  const result=await captioner(photo,{max_new_tokens:32});
  const caption=String(result?.[0]?.generated_text||'').trim().replace(/\s+/g,' ');
  if(!caption)throw new Error('AI could not describe this photo. Try a clear photo of the meal.');
  return (caption[0].toUpperCase()+caption.slice(1)).slice(0,400);
}
