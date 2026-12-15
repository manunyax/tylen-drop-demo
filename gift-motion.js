// TGS is Telegram's gzip-compressed Lottie format. Only fetch the actual drops.
const giftMotion=(()=>{
 const scripts=new Map()
 function library(file){
  if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='vendor/'+file
   script.onload=()=>resolve()
   script.onerror=()=>{scripts.delete(file);reject(new Error(file))}
   document.head.append(script)
  }))
  return scripts.get(file)
 }
 async function load(key,signal){
  const [response]=await Promise.all([
   fetch('case-animations/'+key+'.tgs',{signal}),
   library('lottie_light.min.js')
  ])
  if(!response.ok)throw new Error('Missing animation '+key)
  if(window.DecompressionStream&&response.body){
   return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text()
  }
  await library('fflate.min.js')
  return new TextDecoder().decode(fflate.gunzipSync(new Uint8Array(await response.arrayBuffer())))
 }
 return files=>{
  const local=location.protocol==='file:'
  const controller=new AbortController()
  const sources=new Map(),positions=new Map()
  const keys=files.map(file=>file?.replace(/\.webp$/,''))
  for(const key of keys){
   if(key&&!local&&!sources.has(key)){
    sources.set(key,load(key,controller.signal).catch(()=>null))
   }
  }
  // Two copies of one model share the download, but each plays once independently.
  let active
  function stop(){
   if(!active)return
   const {clip,index,layer}=active
   active=null
   if(clip){
    positions.set(index,clip.currentRawFrame)
    clip.destroy()
   }
   layer.remove()
  }
  async function play(index,host){
   stop()
   const key=keys[index]
   if(!key||positions.get(index)===Infinity||controller.signal.aborted)return
   const layer=document.createElement('span')
   layer.className='gift-motion'
   layer.setAttribute('aria-hidden','true')
   const current=active={index,layer}
   // Direct HTML previews cannot fetch local TGS files. The offline GIFs have no loop.
   if(local){
    const img=new Image()
    img.onload=()=>{
     if(active!==current||!host.isConnected)return
     positions.set(index,Infinity)
     layer.classList.add('playing')
     layer.append(img)
     host.append(layer)
    }
    img.src='../telegram-gifts/Case-GIF/'+key+'.gif'
    return
   }
   const raw=await sources.get(key)
   if(!raw||active!==current||!host.isConnected)return
   try{
    host.append(layer)
    // SVG keeps the opacity stops and clipping paths of translucent Telegram gifts.
    const clip=current.clip=lottie.loadAnimation({
     container:layer,renderer:'svg',loop:false,autoplay:false,
     animationData:JSON.parse(raw),rendererSettings:{preserveAspectRatio:'xMidYMid meet'}
    })
    clip.setSubframe(false)
    const start=()=>{
     if(active!==current)return
     clip.goToAndPlay(positions.get(index)||0,true)
     layer.classList.add('playing')
    }
    clip.addEventListener('complete',()=>{
     if(active!==current)return
     stop()
     positions.set(index,Infinity)
    })
    clip.addEventListener('error',()=>{if(active===current)stop()})
    if(clip.isLoaded)start()
    else clip.addEventListener('DOMLoaded',start)
   }catch{stop()} // Keep the static poster and all actions available.
  }
  function destroy(){
   stop()
   controller.abort()
   sources.clear()
  }
  return {play,destroy}
 }
})()
