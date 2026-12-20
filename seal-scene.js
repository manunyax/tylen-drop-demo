// The camera follows a string of separate floating platforms. The sprite
// atlas contains standing, airborne, crouched and surprised poses.
function createSealScene(canvas,target,verdict,repaint){
 const ctx=canvas.getContext('2d',{alpha:false})
 const load=file=>{const img=new Image();img.src=file;return img}
 const sea=load('seal-sea.webp'),ice=load('seal-floe.webp'),pup=load('seal-poses.webp')
 const poses=[[48,6,550,600],[660,3,571,550],[57,722,566,506],[656,627,569,605]]
 const pi=Math.PI,tau=2*pi
 const clamp=u=>Math.min(1,Math.max(0,u)),mix=(a,b,t)=>a+(b-a)*t
 const smooth=u=>{const p=clamp(u);return p*p*(3-2*p)}
 const spray=Array.from({length:42},(_,i)=>({a:i*2.39996,u:(i*17%43)/43,z:(i*11%31)/31}))
 let w,h,wide,scale,t,still,reduced,dirty=true,last='',locationKey=''
 const mark=()=>{dirty=true}
 for(const asset of [sea,ice,pup])asset.onload=mark
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  wide=w>460&&w/h>1.15
  // Supersample the small ice lettering on standard-DPI desktop windows.
  scale=Math.min(2,Math.max(w<600?2:1,window.devicePixelRatio||1))
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
  mark()
 }
 // Resizing clears the canvas. Paint the new view and reposition the tap
 // target before WebKit presents the frame, even when it throttles rAF.
 const observer=new ResizeObserver(()=>{
  resize()
  repaint(performance.now())
 })
 observer.observe(canvas)
 resize()
 function oval(x,y,rx,ry,fill){
  ctx.fillStyle=fill;ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill()
 }
 function glint(x,y,r){
  ctx.beginPath()
  ctx.moveTo(x,y-r*1.35)
  ctx.quadraticCurveTo(x+.1*r,y-.1*r,x+r,y)
  ctx.quadraticCurveTo(x+.1*r,y+.1*r,x,y+r*1.35)
  ctx.quadraticCurveTo(x-.1*r,y+.1*r,x-r,y)
  ctx.quadraticCurveTo(x-.1*r,y-.1*r,x,y-r*1.35)
  ctx.fillStyle='#edffff';ctx.fill()
 }
 function ocean(pan,won){
  ctx.fillStyle='#0560aa';ctx.fillRect(0,0,w,h)
  if(sea.naturalWidth){
   const sw=Math.max(w*1.025,h*1.19)
   ctx.drawImage(sea,(w-sw)*.5+(w-sw)*.12*Math.sin(pan*.26),-h*.013,sw,h*1.05)
  }
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<spray.length;i++){
   const a=spray[i],s=.5+.5*Math.sin(t*1.28+a.a)
   const z=(a.z+pan*.035)%1,y=h*(.287+.745*z)
   const x=w*(a.u+.021*Math.sin(a.a+t*.7))
   ctx.globalAlpha=.16+.55*s
   oval(x,y,(2+w*.024*z)*s,.3+z*.66,'#67dfff')
   if(!won&&i%3===0&&s>.74)glint(x,y,(s-.74)*Math.min(23,w*.041))
  }
  ctx.restore()
 }
 // Mirror each successive floe. The lanes converge towards the horizon.
 const portrait=[[.245,.72,.44],[.26,.545,.382],[.335,.348,.278],[.278,.293,.211],[.435,.257,.122]]
 const landscape=[[.205,.703,.308],[.265,.556,.267],[.434,.414,.194],[.345,.322,.151],[.478,.28,.112]]
 function spot(index,z){
  const row=wide?landscape:portrait
  const i=Math.max(0,Math.min(3,Math.floor(z))),f=z-i
  const v=k=>mix(row[i][k],row[i+1][k],f)
  const lane=v(0)+Math.min(0,z)*.08
  const x=index%2?1-lane:lane
  const bob=still?0:Math.sin(t*1.85+index*2.4)*(reduced ? .55 : 1)
  const width=Math.min(w*v(2),h*(wide ? .52 : .465)*v(2)/row[0][2],h*.54)
  return {x:x*w,y:v(1)*h+width*.013*bob,width,bob}
 }
 function ring(x,y,r,opacity,offset=0){
  ctx.save()
  ctx.translate(x,y)
  ctx.globalAlpha*=opacity
  ctx.lineWidth=Math.max(.8,r*.018)
  for(let i=0;i<4;i++){
   const p=i*pi/2+offset
   ctx.strokeStyle=i%2?'#b9ffff':'#64e5ff'
   ctx.beginPath();ctx.ellipse(0,0,r,r*.224,0,p,p+1.24);ctx.stroke()
  }
  ctx.restore()
 }
 function wake(b,active){
  const {x,y,width:s}=b
  ctx.save()
  oval(x,y+s*.105,s*.55,s*.152,'#01275970')
  oval(x,y+s*.116,s*.51,s*.134,'#19dae63a')
  ring(x,y+s*.103,s*.54,active ? .91 : .52,t*.39)
  for(let i=0;i<2;i++){
   const q=(i*.5+t*.41)%1
   ring(x,y+s*.104,s*(.52+.22*q),(1-q)*.42,t*-.42+i)
  }
  if(active){
   ctx.shadowColor='#65fff9';ctx.shadowBlur=s*.08
   ring(x,y+s*.097,s*.564,.95,t*1.42)
  }
  ctx.restore()
 }
 function slab(s,mirror){
  if(ice.naturalWidth){
   ctx.save()
   if(mirror)ctx.scale(-1,1)
   ctx.drawImage(ice,23,53,794,241,-s*.5,-s*.128,s,s*.362)
   ctx.restore()
  }else{
   oval(0,s*.077,s*.48,s*.15,'#58e7ff')
   oval(0,0,s*.49,s*.132,'#ecfbff')
  }
 }
 // Rounded ice lettering. Lay out a single path per value so the outline and
 // bevel join cleanly and the comma still has space on the smallest floes.
 const glyphs={
  '×':[9.4,'M0 2.8L4.4 7.2M0 7.2L4.4 2.8'],
  ',':[5.9,'M1.5 9.2L.6 11.6'],
  0:[11,'M3.3 0C-1.1 0-1.1 10 3.3 10S7.7 0 3.3 0Z'],
  1:[7.8,'M0 2L2.9 0V10'],
  2:[10.8,'M0 2.1C1.4-1.6 7.8-.2 6 3.8C5.4 5.3 1.2 7.6 0 10H6.5'],
  3:[10.6,'M0 1.3C2-1 6-.2 6 2.3Q6 4.7 2.8 4.7C8.6 4.6 6.4 12.8 0 9'],
  4:[11,'M4 0L0 6.7H7.2M5.5 3.1V10'],
  5:[10.7,'M5.9 0H.6L0 4.7C3.6 2.8 6.4 4.3 6.4 7C6.4 10 2.9 10.9 0 9.2'],
  6:[11,'M5.6 .5C2.4-1.3 0 1.7 0 5.9C0 11.9 6.6 10.6 6.6 7.2S1.5 3.3 0 6'],
  7:[10.5,'M0 0H6.4L1.8 10'],
  8:[11,'M3.3 4.7C-.6 4.7-.6 0 3.3 0S7.2 4.7 3.3 4.7C-1.1 4.7-1.1 10 3.3 10S7.7 4.7 3.3 4.7Z'],
  9:[11,'M1 9.5C4.2 11.3 6.6 8.3 6.6 4.1C6.6-1.9 0-.6 0 2.8S5.1 6.7 6.6 4']
 }
 // Rasterize each multiplier with transparent margins before rotating it with
 // the ice. This keeps small strokes away from clipped texture edges on mobile.
 const lettering=new Map(),density=6
 function makeLabel(label,active){
  const path=new Path2D()
  let width=0
  for(const c of '×'+label){
   const [advance,d]=glyphs[c]
   path.addPath(new Path2D(d),new DOMMatrix().translate(width,0))
   width+=advance
  }
  const image=document.createElement('canvas')
  image.width=Math.ceil((width+6)*density)
  image.height=22*density
  const pen=image.getContext('2d')
  pen.scale(density,density)
  pen.transform(1,0,-.12,1,image.width/(2*density)+2.7-width/2,5)
  pen.lineCap=pen.lineJoin='round'
  const layer=(size,color)=>{
   pen.lineWidth=size;pen.strokeStyle=color;pen.stroke(path)
  }
  layer(5.45,'#074584')
  layer(3.55,active?'#008a7c':'#048bda')
  pen.translate(0,-.35)
  const face=pen.createLinearGradient(0,-1,0,11)
  face.addColorStop(0,active?'#dbfff1':'#fff')
  face.addColorStop(.42,active?'#63ffc2':'#f3ffff')
  face.addColorStop(1,active?'#11e4a0':'#63e4ff')
  layer(2.95,face)
  return {image,width}
 }
 function inscription(s,label,active){
  const key=active?'next'+label:label
  if(!lettering.has(key)){
   // Only the visible floes and the next few steps need cached artwork.
   if(lettering.size>=10)lettering.delete(lettering.keys().next().value)
   lettering.set(key,makeLabel(label,active))
  }
  const {image,width}=lettering.get(key)
  const unit=Math.min(wide?3.5:2.25,s*.014,s*.82/width)
  const span=image.width*unit/density
  oval(0,s*.01,unit*width*.54,s*.038,'#1765b12e')
  ctx.drawImage(image,-span/2,-16*unit,span,22*unit)
 }
 function floe(b,index,label,active,won=false){
  const {x,y,width:s,bob}=b
  wake(b,active)
  ctx.save();ctx.translate(x,y)
  ctx.rotate(bob*.012)
  slab(s,index%2)
  if(label)inscription(s,label,active)
  const pulse=Math.max(0,Math.cos(index*1.6+t*2.5))
  if(!won&&pulse>.28)glint(s*(index%2 ? .404 : -.404),s*.03,s*.036*pulse)
  ctx.restore()
 }
 // Split the actual ice texture along a jagged fracture, then let the halves
 // rotate apart and fall at different rates. Water masks the submerged area.
 const seam=[[-.05,-.3],[.03,-.104],[-.066,-.03],[.053,.032],[-.037,.101],[.032,.139],[-.026,.31]]
 function fracture(b,age){
  const {width:s,x,y}=b
  const q=clamp((age-65)/540)
  if(q===1)return
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  ctx.beginPath();ctx.rect(-1,-.8,2,1.04);ctx.clip()
  for(const direction of [-1,1]){
   ctx.save()
   ctx.translate(direction*q*.44,q*q*.46-.09*Math.sin(pi*q))
   ctx.rotate(direction*q*(direction===1 ? .93 : .67))
   ctx.beginPath()
   ctx.moveTo(direction,-.32)
   for(const [a,b] of seam)ctx.lineTo(a,b)
   ctx.lineTo(direction,.34);ctx.closePath();ctx.clip()
   ctx.globalAlpha=1-q*q
   slab(1,false)
   ctx.lineWidth=.024;ctx.strokeStyle='#044e94';ctx.stroke()
   ctx.restore()
  }
  ctx.restore()
 }
 const sealHeight=()=>Math.min(h*(wide ? .415 : .321),w*(wide ? .288 : .405))
 // Follow the moving floe and leave room for the multiplier at the jump's apex.
 function placeVerdict(b,lift=0){
  const y=Math.max(h*.24,b.y-lift-sealHeight()*.92-h*.025)
  verdict.style.transform=`translate3d(${b.x}px,${y}px,0) translate(-50%,-100%)`
 }
 function traveler(b,pose,dir,angle,lift=0,under=0){
  if(!pup.naturalWidth)return
  const [sx,sy,sw,sh]=poses[pose]
  const height=sealHeight()
  const width=height*(pose===1?(wide ? .92 : 1.04):pose===2?1.02:.918),size=width*sh/sw
  ctx.save();ctx.translate(b.x,b.y)
  if(under){
   // Clip the body at the front of the wake in local floe coordinates.
   const line=b.width*.123
   ctx.beginPath()
   ctx.moveTo(-width,-h);ctx.lineTo(width,-h);ctx.lineTo(width,line)
   ctx.quadraticCurveTo(0,line+b.width*.065,-width,line)
   ctx.closePath();ctx.clip()
  }
  ctx.scale(dir,1)
  ctx.translate(0,-lift+under*height)
  ctx.rotate(angle)
  ctx.drawImage(pup,sx*1040/1254,sy*1040/1254,sw*1040/1254,sh*1040/1254,-width*.535,-size*.953,width,size)
  ctx.restore()
 }
 function splash(b,age,broken){
  if(still)return
  const {x,y,width:s}=b
  const q=clamp(age/(broken?950:560))
  if(q>=1)return
  ring(x,y+.13*s,s*(.25+.84*q),1-q)
  ctx.save()
  for(const a of spray){
   if(reduced&&a.z>.36)continue
   const u=q*(.84+.53*a.z)
   if(u>=1)continue
   const v=(.44+a.u*.67)*(broken?1:.66)
   const dx=Math.cos(a.a)*(.14+u*.88)*s
   const dy=s*(.11+.12*Math.sin(a.a)-v*2.1*u*(1-u))
   ctx.globalAlpha=(1-u*u)*.94
   if(broken&&a.u<.28){
    ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(a.a+q*7)
    ctx.fillStyle=a.z>.4?'#a1f7ff':'#35ccff'
    ctx.beginPath();ctx.moveTo(-s*.074,0);ctx.lineTo(s*.048,-s*.041);ctx.lineTo(s*.028,s*.045);ctx.fill()
    ctx.strokeStyle='#e3ffff';ctx.lineWidth=1;ctx.stroke()
    ctx.restore()
   }else oval(x+dx,y+dy,s*.009*(1+a.z),s*.014*(1+a.z),'#efffff')
  }
  ctx.restore()
 }
 // Start low, spring up with the flippers raised, then settle on the belly.
 // The longer hop uses the rear flippers as its pivot, keeping them over the
 // contact shadow as the floe drifts into the centre of the frame.
 function celebrate(b,steps,age){
  const dir=steps%2?-1:1
  // Keep the same two beats and landing point in every WebView. System
  // motion preferences still calm the water and the moving background.
  const glide=still?0:smooth(age/860)
  b.x=mix(b.x,w*.5,glide)
  const first=clamp((age-175)/660),second=clamp((age-985)/390)
  const big=4*first*(1-first),small=4*second*(1-second)
  const weight=age-835,settle=age-1375
  const dip=ms=>ms>0&&ms<280?Math.sin(tau*ms/280)*(1-ms/280):0
  b.y+=b.width*(dip(weight)*.048+dip(settle)*.029)
  floe(b,steps,'',false,true)
  function ripple(ms){
   if(ms<=0||ms>=590)return
   const q=ms/590
   ring(b.x,b.y+b.width*.11,b.width*(.48+.38*q),.83*(1-q),q*.4)
  }
  ripple(weight)
  ripple(settle)
  const air=big+.46*small
  const lift=big*Math.min(b.width*.39,h*(wide ? .078:.139))+small*b.width*.122
  placeVerdict(b,lift+big*h*.018)
  oval(b.x,b.y+b.width*.025,b.width*(.285-.13*air),b.width*.051,'rgba(4,66,135,'+(.28-.19*air)+')')
  if(big){
   const tilt=-.45-.18*big+.18*(first-.5)
   const pivot=sealHeight()*(wide ? .92:1.04)*.32
   const p={x:b.x+dir*pivot*Math.cos(tilt),y:b.y+pivot*Math.sin(tilt)}
   traveler(p,1,dir,tilt,lift)
  }else if(small){
   traveler(b,0,dir,.12*Math.sin(second*tau),lift)
  }else{
   traveler(b,2,dir,still?0:Math.sin(age*.003)*.022)
  }
 }
 function draw(stamp,level,steps,route,shot,result,quiet,reduceMotion){
  const key=[level,steps,result?.at,shot?.at,shot?.landed,shot?.done].join('/')
  if(!w||!h||quiet&&!dirty&&last===key)return
  last=quiet?key:'';dirty=false
  // Only the explicit in-app opt-out freezes the scene. With reduced motion,
  // keep gameplay cues, calm the water and avoid moving the background.
  still=quiet;reduced=reduceMotion;t=quiet?0:stamp/(reduced?1450:1000)
  const age=shot?stamp-shot.at:0
  const from=shot?shot.from:steps
  const leap=shot?(still?Number(shot.landed):clamp((age-85)/495)):0
  const pan=shot?(still?Number(shot.landed):smooth((age-215)/605)):0
  const pos=from+pan,landed=shot&&shot.landed
  const broken=landed&&!shot.safe
  const base=spot(from,-pan),dest=spot(from+1,1-pan)
  const since=still?2000:Math.max(0,age-580)
  ocean(reduced?0:pos,result?.won)
  const facing=from%2===0?1:-1
  const hit=spot(steps+1,1)
  const id=[steps,w,h].join()
  if(locationKey!==id){
   target.style.left=hit.x+'px';target.style.top=hit.y+'px'
   target.style.width=hit.width+'px';target.style.height=Math.max(44,hit.width*.5)+'px'
   locationKey=id
  }
  // An automatic win still has 240 ms of landing and camera motion to finish.
  const won=result?.won&&!shot
  const winAge=won?Math.max(0,stamp-result.at-(steps===route.length-1?240:0)):0
  const trail=won&&still?0:1-smooth(winAge/335)
  const nearest=won?from+1:from
  for(let i=Math.min(route.length-1,from+4);trail>0&&i>=nearest;i--){
   const z=i-pos
   const b=spot(i,z)
   if(i===from+1&&broken){fracture(b,since);continue}
   if(i===from+1&&landed&&!quiet)b.y+=Math.sin(pi*clamp(since/220))*b.width*.043
   ctx.save()
   ctx.globalAlpha=trail*clamp(1+z)*clamp(4-z)*(z>2?1-.19*(z-2):1)
   const ahead=i>from+Number(!!shot)
   const label=ahead?(route[i]/100).toFixed(2).replace('.',','):''
   floe(b,i,label,!!label&&i===steps+1&&!shot&&!result,result?.won)
   ctx.restore()
  }
  if(won){
   celebrate(base,steps,still?2500:winAge)
   return
  }
  if(broken){
   const under=.57*smooth(since/355)+.31*Math.sin(pi*clamp(since/610))+.018*Math.sin(t*4)
   placeVerdict(dest,-Math.min(.57,under)*sealHeight())
   ring(dest.x,dest.y+dest.width*.126,dest.width*.39,.84,t*.8)
   traveler(dest,3,facing,0,0,under)
   ctx.beginPath()
   ctx.ellipse(dest.x,dest.y+dest.width*.116,dest.width*.32,dest.width*.044,0,.1,pi-.1)
   ctx.lineWidth=Math.max(1.5,dest.width*.018);ctx.strokeStyle='#baf9ff';ctx.stroke()
   splash(dest,since,true)
   return
  }
  if(shot&&!landed){
   const p={x:mix(base.x,dest.x,leap),y:mix(base.y,dest.y,leap)}
   // Leave the multiplier above the crest of the jump, even in a short WebView.
   const lift=4*leap*(1-leap)*Math.min(h*(wide ? .122 : .142),w*.275)*(reduced ? .68 : 1)
   if(!quiet)splash(base,Math.max(0,age-85),false)
   traveler(p,leap>0?1:2,facing,quiet?0:(leap-.5)*.44,lift)
  }else{
   const b=landed?dest:base
   const dir=landed?-facing:facing
   const isLow=landed&&!quiet&&since<153
   if(result?.won)placeVerdict(b)
   oval(b.x,b.y+b.width*.025,b.width*.285,b.width*.051,'#04428745')
   traveler(b,isLow?2:0,dir,Math.sin(t*2.2)*.028)
   if(landed)splash(b,since,false)
  }
 }
 return {draw,destroy(){observer.disconnect();for(const a of [sea,ice,pup])a.onload=null}}
}
