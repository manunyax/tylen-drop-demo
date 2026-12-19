// The planet, stars, exhaust, pilot, and light from the cabin move independently.
// Coordinates on the rider are fractions of the original square sprite.
function createRocketScene(canvas,resultDuration){
 const ctx=canvas.getContext('2d',{alpha:false})
 const planet=new Image(),pilot=new Image()
 planet.src='rocket-orbit.webp'
 pilot.src='rocket-rider.webp'
 const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x))
 const stars=Array.from({length:98},(_,i)=>({
  x:(i*.61803399)%1,y:(i*.34713+i*i*.103)%1,z:.18+.82*(i*11%31)/30
 }))
 const sparks=stars.slice(0,34)
 let w=0,h=0,last='',dirty=true
 function resize(){
  const ratio=Math.min(2,window.devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  dirty=true
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 resize()
 planet.onload=pilot.onload=()=>{dirty=true}
 function halo(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function gleam(x,y,r){
  ctx.beginPath()
  ctx.moveTo(x-r,y)
  ctx.quadraticCurveTo(x,y-r*.05,x,y-r*1.35)
  ctx.quadraticCurveTo(x,y-r*.05,x+r,y)
  ctx.quadraticCurveTo(x,y+r*.05,x,y+r*1.35)
  ctx.quadraticCurveTo(x,y+r*.05,x-r,y)
  ctx.fillStyle='#edffff';ctx.fill()
 }
 function sky(t,distance,speed,quiet){
  ctx.fillStyle='#031038';ctx.fillRect(0,0,w,h)
  // Ease the camera before a long flight exposes the edge of the sky.
  const drift=quiet?0:.68*Math.tanh(distance*.125)
  if(planet.naturalWidth)ctx.drawImage(planet,-w*(.03+.048*drift),h*(-.035+.05*drift),w*1.11,h*1.12)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<stars.length;i++){
   const a=stars[i],flicker=.62+.35*Math.cos(t*2.7+i)
   const x=((a.x+30-distance*a.z*.48)%1)*w
   const y=((a.y+distance*a.z*.46)%1)*h
   const r=.3+a.z*w/580
   ctx.globalAlpha=flicker*a.z
   if(i%11===0&&y<h*.8){
    halo(x,y,r*9,'#219aff')
    gleam(x,y,r*4.2)
   }else{
    const streak=speed*a.z*a.z*w*.025
    ctx.strokeStyle='#b9edff';ctx.lineWidth=r*1.2
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.7+streak,y-.6-streak*.85);ctx.stroke()
   }
  }
  ctx.restore()
 }
 // Tapered plasma stream. Its axis intersects the centre of the nozzle.
 function engine(t,size,power){
  ctx.save()
  ctx.translate(-.23*size,.335*size)
  ctx.rotate(-.64)
  const jet=size*(.18+.43*power)*(.94+.05*Math.sin(t*46)+.03*Math.sin(t*77))
  const width=size*(.046+.022*power)
  ctx.globalCompositeOperation='lighter'
  halo(-size*.07,0,size*.23,'#f9681888')
  for(let j=0;j<3;j++){
   const r=width*(1.55-j*.5),reach=jet*(1-j*.21)
   const plume=ctx.createLinearGradient(-reach,0,3,0)
   plume.addColorStop(0,'#ff440000')
   plume.addColorStop(.4,j?'#ff8b258a':'#f3591933')
   plume.addColorStop(1,j===2?'#ffffff':'#ffb631da')
   ctx.fillStyle=plume
   ctx.beginPath();ctx.moveTo(-reach,0)
   ctx.quadraticCurveTo(-reach*.36,-r*1.13,3,-r*.78)
   ctx.lineTo(3,r*.78)
   ctx.quadraticCurveTo(-reach*.36,r*1.13,-reach,0)
   ctx.fill()
  }
  for(const a of sparks){
   const age=(a.x+t*(1.3+a.z*2.4))%1
   const x=-jet*age*1.4,y=(a.y-.5)*width*(1+4*age)
   ctx.globalAlpha=(1-age)*(.38+power*.6)
   ctx.strokeStyle=a.x>.4?'#ffbc5f':'#fffbd1'
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-jet*.062,y*(1+age*.12));ctx.stroke()
  }
  ctx.restore()
 }
 // Draw the two eyelids in the pilot's local coordinates, inside the goggles
 // and whiskers. The blink is independent of the motion of the rocket.
 function blink(t,size){
  const progress=(t+2.9)%4.7
  if(progress>.22)return
  const amount=Math.sin(pi*progress/.22)
  ctx.save()
  ctx.scale(size/1254,size/1254)
  ctx.translate(-627,-627)
  for(const [x,y,angle,width] of [[539,325,-.2,1],[737,278,-.18,.83]]){
   ctx.save()
   ctx.translate(x,y);ctx.rotate(angle);ctx.scale(width,width)
   ctx.beginPath()
   ctx.moveTo(-83,-50);ctx.quadraticCurveTo(-8,-98,83,-52)
   ctx.lineTo(78,55);ctx.quadraticCurveTo(8,39,-68,52);ctx.closePath()
   ctx.clip()
   const lid=ctx.createRadialGradient(0,0,30,0,0,93)
   lid.addColorStop(0,'#faf9ff');lid.addColorStop(.61,'#f1f0ff');lid.addColorStop(1,'#efeaff00')
   const edge=-85+amount*158
   ctx.fillStyle=lid
   ctx.beginPath();ctx.moveTo(-90,-100);ctx.lineTo(90,-100)
   ctx.lineTo(90,edge);ctx.quadraticCurveTo(0,edge-13,-90,edge);ctx.fill()
   ctx.strokeStyle='#191030';ctx.lineWidth=10;ctx.lineCap='round'
   const line=Math.min(23,edge-9)
   ctx.beginPath();ctx.moveTo(-51,line);ctx.quadraticCurveTo(0,line-29,52,line);ctx.stroke()
   ctx.restore()
  }
  ctx.restore()
 }
 function rider(t,x,y,size,tilt,power){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(tilt)
  engine(t,size,power)
  if(pilot.naturalWidth){
   ctx.drawImage(pilot,-size/2,-size/2,size,size)
   blink(t,size)
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   halo(size*.1,size*.12,size*.105,'rgba(39,184,255,'+(.35+.18*Math.sin(t*6))+')')
   gleam(size*.105,size*.085,size*(.023+.015*Math.sin(t*6)))
   // Highlights travel over the curved goggles as the rocket banks.
   const glint=(t*.55)%1
   if(glint<.47){
    const u=glint/.47
    gleam(size*(-.2+.102*u),size*(-.37-.05*u),size*.052*Math.sin(pi*u))
   }
   if((t+2.9)%4.7>.22)for(const [a,b] of [[-.052,-.253],[.079,-.29]]){
    gleam(size*a,size*b,size*(.013+.006*Math.cos(t*4.8)))
   }
   ctx.restore()
  }
  ctx.restore()
 }
 function draw(stamp,phase,elapsed,after,still,quiet){
  if(!w||!h||still&&!dirty&&phase===last)return
  dirty=false;last=still?phase:''
  // System reduced motion keeps the pilot alive without sweeping the scenery.
  const t=still?0:stamp/(quiet?1450:1000)
  const flight=phase!=='ready',gone=phase==='gone'
  // Elapsed includes the result screen. Only returning to ready stops
  // the star field, independently of the rocket's short exit animation.
  const seconds=flight&&!still?Math.max(0,elapsed)/1000:0
  const rise=still?Number(flight):1-Math.exp(-seconds*.76)
  const rush=still?0:clamp(after/540)
  const speed=still?0:rise*.86+Math.sin(pi*rush)*1.5
  const distance=still?0:seconds*.65+rise*.35+rush*.45
  sky(t,quiet?seconds*.14:distance,quiet?0:speed,quiet)
  // Idle hover, lift-off, level flight, then a short acceleration out of frame.
  const rock=still?0:Math.sin(t*2.05)*(quiet ? .53 : 1)
  const size=Math.min(w*.56,h*.55)*(1-.17*rise)
  const x=w*(.48+(quiet ? .092 : .17)*rise+Math.sin(t*1.54)*.018+(quiet?0:rush*rush*.66))
  const y=h*(.60-.073*rise+.019*rock-(quiet?0:.49*rush*rush))
  const tilt=still?0:.052*rock+.17*rise-(quiet?0:.28*rush)
  if(flight&&(!gone||after<1050)&&!still){
   const nx=x-size*(.23*Math.cos(tilt)+.335*Math.sin(tilt))
   const ny=y+size*(.335*Math.cos(tilt)-.23*Math.sin(tilt))
   ctx.save()
   ctx.globalAlpha=rise*(gone?1-clamp((after-260)/790):1)
   const ribbon=ctx.createLinearGradient(0,h,nx,ny)
   ribbon.addColorStop(0,'#58caff00');ribbon.addColorStop(.6,'#61f6ff');ribbon.addColorStop(1,'#fffad4')
   ctx.strokeStyle=ribbon;ctx.shadowColor='#12daff';ctx.shadowBlur=12
   ctx.beginPath();ctx.moveTo(-4,h*.94)
   ctx.bezierCurveTo(nx*.38,h*.92,nx*.78,ny+nx*.115,nx,ny)
   ctx.lineWidth=w*.015;ctx.stroke()
   ctx.lineWidth=w*.005;ctx.strokeStyle='#defeff';ctx.stroke()
   ctx.restore()
  }
  if(!gone||rush<1&&!still){
   ctx.save()
   if(quiet)ctx.globalAlpha=1-rush
   rider(t,x,y,size,tilt,.25+.75*rise)
   ctx.restore()
  }
  if(gone&&!still&&!quiet){
   const age=clamp(after/resultDuration)
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=(1-age)*Math.sin(clamp(after/340)*pi/2)
   for(const a of sparks){
    const r=(.04+.41*age*(2-age))*w*a.z,angle=a.x*pi*2
    gleam(w*.7+Math.cos(angle)*r,h*.52+Math.sin(angle)*r+h*age*age*.52,w*.012*a.z)
   }
   ctx.restore()
  }
 }
 return {draw,destroy(){observer.disconnect();pilot.onload=planet.onload=null}}
}
