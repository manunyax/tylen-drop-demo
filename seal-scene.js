// The camera follows a string of separate floating platforms. The sprite
// atlas contains standing, airborne, crouched and surprised poses.
function createSealScene(canvas,target){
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
 const observer=new ResizeObserver(resize)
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
 function ocean(pan){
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
   if(i%3===0&&s>.74)glint(x,y,(s-.74)*Math.min(23,w*.041))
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
 // Set the number into a blue recess, with a smaller, separately aligned ×.
 function inscription(s,label,active,final){
  let fs=Math.min(wide?33:22,Math.max(11,s*.148))
  ctx.font='750 '+fs+'px Inter, Arial, sans-serif'
  const units=ctx.measureText(label).width/fs
  fs=Math.min(fs,s*.86/(units+1.55))
  const width=fs*(units+1.55),r=fs*.715,d=width/2-r
  ctx.save()
  ctx.translate(0,-s*.026)
  const ink=ctx.createLinearGradient(0,-r,0,r)
  ink.addColorStop(0,active?'#1272b8':'#346b9d')
  ink.addColorStop(1,active?'#05275c':'#103968')
  ctx.beginPath()
  ctx.arc(d,0,r,-pi/2,pi/2);ctx.arc(-d,0,r,pi/2,pi*1.5);ctx.closePath()
  ctx.shadowColor='#06366b63';ctx.shadowBlur=fs*.16*scale;ctx.shadowOffsetY=fs*.07*scale
  ctx.fillStyle=ink;ctx.fill()
  ctx.shadowColor='transparent'
  ctx.lineWidth=Math.max(.85,fs*.069)
  ctx.strokeStyle=final?'#ffe898':active?'#86f9ff':'#ddf8ff'
  ctx.stroke()
  ctx.font='750 '+fs+'px Inter, Arial, sans-serif'
  ctx.textAlign='left';ctx.textBaseline='alphabetic'
  ctx.fillStyle=final?'#fff1b7':'#f6fcff'
  ctx.fillText(label,-width/2+fs*1.09,fs*.345)
  ctx.translate(-width/2+fs*.735,-fs*.01)
  ctx.strokeStyle=final?'#ffd66a':'#94ecff';ctx.lineWidth=fs*.12;ctx.lineCap='round'
  const a=fs*.16
  ctx.beginPath();ctx.moveTo(-a,-a);ctx.lineTo(a,a);ctx.moveTo(-a,a);ctx.lineTo(a,-a);ctx.stroke()
  ctx.restore()
 }
 function floe(b,index,label,active,final){
  const {x,y,width:s,bob}=b
  wake(b,active)
  ctx.save();ctx.translate(x,y)
  ctx.rotate(bob*.012)
  slab(s,index%2)
  if(label){
   inscription(s,label,active,final)
   if(active){
    ctx.save()
    ctx.translate(0,-s*.205+Math.sin(t*3)*s*.016)
    ctx.lineJoin='round';ctx.lineCap='round'
    ctx.strokeStyle='#003f9c';ctx.lineWidth=s*.054
    ctx.beginPath();ctx.moveTo(-s*.055,-s*.036);ctx.lineTo(0,0);ctx.lineTo(s*.055,-s*.036);ctx.stroke()
    ctx.lineWidth=s*.029;ctx.strokeStyle=final?'#ffeb89':'#f2ffff'
    ctx.shadowColor='#63faff';ctx.shadowBlur=6;ctx.stroke()
    ctx.restore()
   }
  }
  const pulse=Math.max(0,Math.cos(index*1.6+t*2.5))
  if(pulse>.28)glint(s*(index%2 ? .404 : -.404),s*.03,s*.036*pulse)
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
 function traveler(b,pose,dir,angle,lift=0,under=0){
  if(!pup.naturalWidth)return
  const [sx,sy,sw,sh]=poses[pose]
  const height=Math.min(h*(wide ? .415 : .321),w*(wide ? .288 : .405))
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
 function celebrate(b,age){
  if(still||age>1700)return
  const q=clamp(age/1700)
  ctx.save()
  ctx.globalAlpha=Math.min(1,(1-q)*2)
  for(const a of spray.slice(0,24)){
   const r=(.17+q*.69)*b.width
   glint(b.x+Math.cos(a.a)*r,b.y-b.width*.35+Math.sin(a.a)*r+q*q*34,(1+a.z)*b.width*.023)
  }
  ctx.restore()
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
  ocean(reduced?0:pos)
  const facing=from%2===0?1:-1
  const hit=spot(steps+1,1)
  const id=[steps,w,h].join()
  if(locationKey!==id){
   target.style.left=hit.x+'px';target.style.top=hit.y+'px'
   target.style.width=hit.width+'px';target.style.height=Math.max(44,hit.width*.5)+'px'
   locationKey=id
  }
  for(let i=Math.min(route.length-1,from+4);i>=from;i--){
   const z=i-pos
   const b=spot(i,z)
   if(i===from+1&&broken){fracture(b,since);continue}
   if(i===from+1&&landed&&!quiet)b.y+=Math.sin(pi*clamp(since/220))*b.width*.043
   ctx.save()
   ctx.globalAlpha=clamp(1+z)*clamp(4-z)*(z>2?1-.19*(z-2):1)
   const ahead=i>from+Number(!!shot)
   const label=ahead?(route[i]/100).toFixed(2).replace('.',','):''
   floe(b,i,label,!!label&&i===steps+1&&!shot&&!result,i===route.length-1)
   ctx.restore()
  }
  if(broken){
   const under=.57*smooth(since/355)+.31*Math.sin(pi*clamp(since/610))+.018*Math.sin(t*4)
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
   oval(b.x,b.y+b.width*.025,b.width*.285,b.width*.051,'#04428745')
   traveler(b,isLow?2:0,dir,Math.sin(t*2.2)*.028)
   if(landed)splash(b,since,false)
   if(result?.won)celebrate(b,stamp-result.at)
  }
 }
 return {draw,destroy(){observer.disconnect();for(const a of [sea,ice,pup])a.onload=null}}
}
