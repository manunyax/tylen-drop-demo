// One transparent layer behind the UI. Draw the soft flakes and ice stars once.
function startSnow(host,mode,reduceMotion){
 const mono=mode==='fall'||mode==='still'
 const illustrated=mode==='tale'||mono
 const canvas=document.createElement('canvas')
 if(mono)canvas.className='mono'
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 host.append(canvas)
 function sprite(star,lace=false){
  const tile=document.createElement('canvas')
  tile.width=tile.height=48
  const pen=tile.getContext('2d')
  pen.translate(24,24)
  if(star){
   pen.strokeStyle=mono?'#fff':'#e7faff'
   pen.lineCap='round'
   pen.lineWidth=lace?2.2:3.1
   for(let i=0;i<6;i++){
    pen.moveTo(0,0);pen.lineTo(0,21)
    pen.moveTo(-5,15);pen.lineTo(0,10);pen.lineTo(5,15)
    if(lace){
     pen.moveTo(-3.5,19);pen.lineTo(0,15.5);pen.lineTo(3.5,19)
     pen.moveTo(0,6);pen.lineTo(-5.2,3)
    }
    pen.rotate(Math.PI/3)
   }
   pen.stroke()
  }else{
   const light=pen.createRadialGradient(0,0,0,0,0,24)
   light.addColorStop(0,'#ffffff')
   light.addColorStop(illustrated ? .52 : .32,mono?'#fffffff0':'#e1f6fff0')
   light.addColorStop(.76,mono?'#ffffff40':'#d7efff40')
   light.addColorStop(1,mono?'#ffffff00':'#d7efff00')
   pen.fillStyle=light
   pen.fillRect(-24,-24,48,48)
  }
  return tile
 }
 const dot=sprite(false),star=illustrated&&sprite(true),lace=mono&&sprite(true,true)
 let width,height,flakes,frame,last=0,elapsed=0
 function resize(){
  width=canvas.clientWidth
  height=canvas.clientHeight
  const scale=Math.min(devicePixelRatio||1,mono?2:1.5)
  canvas.width=Math.round(width*scale)
  canvas.height=Math.round(height*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
  // Repeatable distribution keeps the snow stable when Telegram changes its viewport.
  let seed=127
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  // Place the main crystals in jittered cells so the static artwork has no clumps.
  const cols=Math.max(2,Math.min(12,Math.round(width/102)))
  const rows=Math.max(3,Math.min(10,Math.round(height/112)))
  const count=mono?cols*rows*3:Math.min(210,Math.ceil(width*height/(illustrated?4200:2900)))
  flakes=Array.from({length:count},(_,i)=>{
   const depth=random()**1.45
   const crystal=illustrated&&i%(mono?3:11)===0
   if(mono){
    // Both black wallpapers share the exact same pattern at time zero.
    const cell=i/3
    const x=crystal?((cell%cols+.18+random()*.64)*width/cols+24)/(width+48):random()
    const y=crystal?((Math.floor(cell/cols)+.16+random()*.68)*height/rows+12)/(height+24):random()
    return {x,y,phase:random()*Math.PI*2,
     speed:13+depth*36,drift:4+random()*11,
     size:crystal?12+depth*16:1.6+depth*3.2,
     alpha:crystal ? .62+depth*.36 : .26+depth*.48,
     crystal,art:crystal&&cell%3===0?lace:star}
   }
   return {x:random(),y:random(),phase:random()*Math.PI*2,
    speed:18+depth*47+random()*11,drift:5+random()*9,
    size:crystal?10+random()*6:1.9+depth*(illustrated?5:6),
    alpha:crystal ? .82 : .35+random()*.52,crystal,art:star}
  })
  draw()
 }
 function draw(){
  ctx.clearRect(0,0,width,height)
  for(const f of flakes){
   const wave=elapsed*.82+f.phase
   const x=(f.x*(width+48)+elapsed*f.drift)%(width+48)-24+Math.sin(wave)*f.drift
   const y=(f.y*(height+24)+elapsed*f.speed)%(height+24)-12
   const s=f.size
   ctx.globalAlpha=f.alpha*(.87+.13*Math.cos(wave*1.6))
   if(f.crystal){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(f.phase+elapsed*.31)
    ctx.drawImage(f.art,-s/2,-s/2,s,s)
    ctx.restore()
   }else ctx.drawImage(dot,x-s/2,y-s/2,s,s)
  }
 }
 function tick(now){
  if(now-last>=32){
   elapsed+=Math.min(now-last,80)/1000
   last=now
   draw()
  }
  frame=requestAnimationFrame(tick)
 }
 function playback(){
  cancelAnimationFrame(frame)
  if(mode==='still'||document.hidden||reduceMotion.matches)return
  last=performance.now()
  frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 document.addEventListener('visibilitychange',playback)
 reduceMotion.addEventListener('change',playback)
 resize()
 playback()
 return ()=>{
  cancelAnimationFrame(frame)
  observer.disconnect()
  document.removeEventListener('visibilitychange',playback)
  reduceMotion.removeEventListener('change',playback)
  canvas.remove()
 }
}
