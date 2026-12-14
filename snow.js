// One transparent layer behind the UI. Draw the soft flakes and ice stars once.
function startSnow(host,illustrated,reduceMotion){
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 host.append(canvas)
 function sprite(star){
  const tile=document.createElement('canvas')
  tile.width=tile.height=48
  const pen=tile.getContext('2d')
  pen.translate(24,24)
  if(star){
   pen.strokeStyle='#e7faff'
   pen.lineCap='round'
   pen.lineWidth=3.1
   for(let i=0;i<6;i++){
    pen.moveTo(0,0);pen.lineTo(0,21)
    pen.moveTo(-5,15);pen.lineTo(0,10);pen.lineTo(5,15)
    pen.rotate(Math.PI/3)
   }
   pen.stroke()
  }else{
   const light=pen.createRadialGradient(0,0,0,0,0,24)
   light.addColorStop(0,'#ffffff')
   light.addColorStop(illustrated ? .52 : .32,'#e1f6fff0')
   light.addColorStop(.76,'#d7efff40')
   light.addColorStop(1,'#d7efff00')
   pen.fillStyle=light
   pen.fillRect(-24,-24,48,48)
  }
  return tile
 }
 const dot=sprite(false),star=illustrated&&sprite(true)
 let width,height,flakes,frame,last=0,elapsed=0
 function resize(){
  width=canvas.clientWidth
  height=canvas.clientHeight
  const scale=Math.min(devicePixelRatio||1,1.5)
  canvas.width=Math.round(width*scale)
  canvas.height=Math.round(height*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
  // Repeatable distribution keeps the snow stable when Telegram changes its viewport.
  let seed=127
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const count=Math.min(210,Math.ceil(width*height/(illustrated?4200:2900)))
  flakes=Array.from({length:count},(_,i)=>{
   const depth=random()**1.45
   const crystal=illustrated&&i%11===0
   return {x:random(),y:random(),phase:random()*Math.PI*2,
    speed:18+depth*47+random()*11,drift:5+random()*9,
    size:crystal?10+random()*6:1.9+depth*(illustrated?5:6),
    alpha:crystal ? .82 : .35+random()*.52,crystal}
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
    ctx.drawImage(star,-s/2,-s/2,s,s)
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
  if(document.hidden||reduceMotion.matches)return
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
