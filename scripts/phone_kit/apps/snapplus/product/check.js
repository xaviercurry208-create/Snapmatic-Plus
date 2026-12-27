// Runs only on demand. No remote resources. One CPU thread, no game hook or real camera input.
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.simd=true;
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
async function read(url){
 const response=await fetch(url);
 if(!response.ok)throw Error('Unavailable resource '+url);
 return response;
}
async function prepare(){
 const {labels,matrix}=await (await read('catalog.json')).json();
 const vecs=new Float32Array(Uint8Array.from(atob(matrix),c=>c.charCodeAt(0)).buffer);
 const weights=new Uint8Array(await (await read('vision.onnx')).arrayBuffer());
 const model=await ort.InferenceSession.create(weights,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 return {labels,vecs,model};
}
let bundle;
self.onmessage=async({data})=>{
 try{
  bundle=bundle||prepare();
  const {labels,vecs,model}=await bundle;
  const out=await model.run({pixel_values:new ort.Tensor('float32',data.pixels,[1,3,224,224])});
  const img=out.image_embeds.data,scale=Math.hypot(...img);
  if(!(scale>0)||img.length!==512)throw Error('No visual features');
  const scores={};
  labels.forEach((name,i)=>{
   let sim=0;for(let k=0;k<512;k++)sim+=vecs[i*512+k]*img[k]/scale;
   (scores[name]??=[]).push(sim);
  });
  const ranks=Object.entries(scores).map(([name,a])=>{
   a.sort((x,y)=>y-x);
   return [name,Math.round((.65*a[0]+.25*a[1]+.1*a[2])*10000)/10000];
  }).sort((a,b)=>b[1]-a[1]);
  self.postMessage({id:data.id,ranks});
 }catch(e){self.postMessage({id:data.id,error:String(e.message).slice(0,140)})}
};
