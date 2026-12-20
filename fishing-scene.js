// The shore, character and ice are painted once per size. The rod, line,
// water, float, catch and spray share a single set of world coordinates.
function createFishingScene(canvas,onReady){
 const c=canvas.getContext('2d',{alpha:false})
 const plate=document.createElement('canvas'),b=plate.getContext('2d')
 const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
 const ease=t=>1-(1-clamp(t))**3
 let w,h,pixel,u,x,y,rx,ry,px,py,dirty=true,disposed=false
 const [lake,seal,fish]=['lake','seal','fish'].map(name=>{
  const image=new Image()
  image.src='angler-'+name+'.webp'
  return image
 })
 const loaded=img=>img.complete&&img.naturalWidth>0
 Promise.all([lake,seal,fish].map(img=>img.decode().catch(()=>{}))).then(()=>{
  if(!disposed){dirty=true;onReady()}
 })
 const resize=new ResizeObserver(()=>{dirty=true})
 resize.observe(canvas)
 function oval(ctx,x,y,a,b,fill){
  ctx.fillStyle=fill
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);ctx.fill()
 }
 function gradient(ctx,x,y,x2,y2,colors){
  const g=ctx.createLinearGradient(x,y,x2,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function glow(ctx,x,y,a,b,color){
  ctx.save()
  ctx.translate(x,y);ctx.scale(a,b)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  oval(ctx,0,0,1,1,g)
  ctx.restore()
 }
 function ice(){
  let seed=127
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const frost=gradient(b,x,y-ry*1.5,x,y+ry*1.45,['#82e1ff','#ebffff','#52aaff','#c0f6ff','#4992ff'])
  glow(b,x,y+.42*ry,rx*1.75,ry*2.15,'#031658cc')
  oval(b,x,y,rx*1.13,ry*1.31,frost)
  // Chipped facets around the lip, in perspective.
  for(let i=0;i<1050;i++){
   const a=tau*rand(),r=1.02+rand()*.16,k=rx*(.005+.042*rand())
   const ax=x+Math.cos(a)*rx*r,ay=y+Math.sin(a)*ry*r*1.12
   oval(b,ax,ay,k,k*.66,['#6fc4ffd1','#cbf8ff','#ffffffc9','#8be7ffed','#4ba1ffb0'][i%5])
  }
  oval(b,x,y,rx*1.018,ry*1.04,'#d7ffff')
  oval(b,x,y,rx,ry,gradient(b,x,y-ry,x,y+ry,['#016fc7','#052a6d','#001d4a','#5daaff']))
  b.save()
  b.beginPath();b.ellipse(x,y,rx,ry,0,0,tau);b.clip()
  for(let i=0;i<145;i++){
   const dx=rx*(rand()*2-1)
   b.fillStyle=['#86edff77','#1c92df8a','#87caff55','#1740bf69'][i%4]
   b.fillRect(x+dx,y-ry,rx*(.005+.051*rand()),ry*1.3)
  }
  b.fillStyle=gradient(b,x,y-ry,x,y,['#d5ffffa6','#24abff1f','#001649a1'])
  b.fillRect(x-rx,y-ry,rx*2,ry)
  const sea=b.createRadialGradient(x,y+.22*ry,0,x,y,rx)
  sea.addColorStop(0,'#0069a6');sea.addColorStop(.58,'#003061');sea.addColorStop(.95,'#000f3d')
  oval(b,x,y+.36*ry,rx,ry*1.02,sea)
  glow(b,x,y+.72*ry,rx*1.2,ry*.5,'#00dafea0')
  b.restore()
  for(let i=0;i<1200;i++){
   const a=tau*rand(),r=1.06+rand()**3*.4
   oval(b,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r*1.13,rx*(.004+rand()*.012),rx*.009,'#eeffff85')
  }
 }
 function cache(){
  dirty=false
  w=Math.max(canvas.clientWidth,1);h=Math.max(canvas.clientHeight,1)
  pixel=Math.min(2.5,devicePixelRatio||1)
  canvas.width=plate.width=Math.round(w*pixel)
  canvas.height=plate.height=Math.round(h*pixel)
  b.setTransform(pixel,0,0,pixel,0,0)
  b.imageSmoothingQuality='high'
  b.fillStyle='#09417f';b.fillRect(0,0,w,h)
  if(loaded(lake)){
   const bw=Math.max(w,h*1.5),bh=bw/1.5
   b.drawImage(lake,Math.min(0,Math.max(w-bw,w*.19-bw*.33)),(h-bh)*.5,bw,bh)
  }
  u=Math.min(w,h*.93)
  const size=Math.min(.69*w,.602*h)
  const cx=w*.5+Math.min(w*.219,h*.311)
  const foot=Math.min(.824*h,.65*h+.2*u),sx=cx-.5*size,sy=foot-size
  px=sx+size*.385;py=sy+size*.692
  x=w*.5-Math.min(w*.233,h*.327)
  y=foot+.031*u
  rx=Math.min(w*.184,h*.221);ry=rx*.305
  glow(b,cx,foot-.035*size,.52*size,.115*size,'#000f54ef')
  if(loaded(seal)){
   b.save()
   b.globalAlpha=.135;b.translate(0,foot*2);b.scale(1,-1)
   b.drawImage(seal,sx,sy,size,size)
   b.restore()
   b.drawImage(seal,sx,sy,size,size)
  }
  ice()
 }
 function ripple(k,energy){
  c.save()
  c.strokeStyle='#8effff';c.lineWidth=Math.max(.65,u*.0036)*(1-k*.63)
  c.globalAlpha=energy*(1-k*k)
  c.beginPath();c.ellipse(x,y+ry*.17,rx*(.12+k*.86),ry*(.1+k*.65),0,0,tau);c.stroke()
  c.restore()
 }
 function splash(t){
  if(t<0||t>600)return
  const p=t/600
  c.save()
  c.globalAlpha=1-p*p
  for(let i=0;i<22;i++){
   const vx=Math.sin(i*2.4)*.21,vy=.27+(i%7)*.078
   const dy=(-vy*p+.89*p*p)*u
   if(dy>0)continue
   const dx=vx*p*u,k=(.004+(i%4)*.0018)*u*(1-p*.45)
   oval(c,x+dx,y+dy,k,k*1.3,i%3?'#a2f6ff':'#ffffff')
   oval(c,x+dx-k*.3,y+dy-k*.4,k*.42,k*.48,'#ffffff')
  }
  c.restore()
 }
 function float(ax,ay,r,angle){
  c.save()
  c.translate(ax,ay);c.rotate(angle)
  c.fillStyle='#a7111a';c.fillRect(-r*.15,-r*1.6,r*.3,r)
  oval(c,0,-r*1.58,r*.17,r*.1,'#ffb967')
  const ball=c.createRadialGradient(-r*.28,-r*.54,r*.06,0,0,r)
  ball.addColorStop(0,'#ffb9a2');ball.addColorStop(.26,'#ff4632')
  ball.addColorStop(.8,'#ef0721');ball.addColorStop(1,'#8e0223')
  oval(c,0,0,r,r,ball)
  c.fillStyle=gradient(c,0,0,0,r,['#ffffff','#d5edff','#5797de'])
  c.beginPath();c.arc(0,0,r,0,Math.PI);c.quadraticCurveTo(0,r*.17,r,0);c.fill()
  oval(c,-r*.35,-r*.55,r*.18,r*.115,'#fff')
  c.restore()
 }
 function rod(tipX,tipY,bend){
  const span=px-tipX
  const ax=px-span*.42,ay=py-u*.083
  const bx=tipX+span*.245,by=tipY-u*(.093+bend)
  c.lineCap='round'
  // Keep the handle clear of the seal's face while the tip bends.
  const point=t=>{
   const v=1-t
   return [v**3*px+3*v*v*t*ax+3*v*t*t*bx+t**3*tipX,v**3*py+3*v*v*t*ay+3*v*t*t*by+t**3*tipY]
  }
  for(const [color,offset,thick] of [['#472037',0,.007],['#ce7331',-.001,.003],['#ffce7e',-.005,-.004]]){
   c.strokeStyle=color
   let prev=[px,py]
   for(let i=1;i<=26;i++){
    const p=point(i/26)
    c.beginPath();c.moveTo(prev[0],prev[1]+u*offset);c.lineTo(p[0],p[1]+u*offset)
    c.lineWidth=u*(.017-.011*i/26+thick);c.stroke()
    prev=p
   }
  }
  for(const t of [.09,.33,.68,.94]){
   const [a,d]=point(t)
   c.strokeStyle='#ffe494';c.lineWidth=u*.006
   c.beginPath();c.moveTo(a-.003*u,d+.006*u);c.lineTo(a+.003*u,d-.008*u);c.stroke()
  }
  oval(c,tipX,tipY,.012*u,.013*u,'#fbba4c')
  oval(c,tipX,tipY,.006*u,.007*u,'#482526')
 }
 function draw(now,phase,kind,elapsed,delay,reason,age,still){
  if(dirty||pixel!==Math.min(2.5,devicePixelRatio||1))cache()
  c.setTransform(1,0,0,1,0,0)
  c.drawImage(plate,0,0)
  c.setTransform(pixel,0,0,pixel,0,0)
  const t=still||phase==='paused'?0:now/1000
  const bite=phase==='bite',caught=reason==='caught',late=reason==='late'
  const biteAge=elapsed-delay
  const dive=bite?(still?1:ease(biteAge/130)):0
  const raise=phase==='cast'&&!still?Math.sin(Math.PI*elapsed/520):0
  const lift=caught?(still?1:ease(age/510)):0
  const tug=reason&&!caught&&!still?Math.sin(Math.PI*clamp(age/480)):0
  const tickle=phase==='wait'&&!still?Math.sin(t*5)*Math.max(0,Math.sin(t*4))**6:0
  const wobble=Math.sin(t*2.4)
  const tipX=x+u*(.008*wobble+.10*raise+.058*lift+.04*tug)
  const tipY=py-u*(.146+.008*wobble+.135*raise+.184*lift+.09*tug-.081*dive-.012*tickle)
  const r=.043*u
  const water=y+.16*ry
  const fx=x+u*(.011*wobble+.018*dive+.052*raise+.024*tug)
  const fy=water-r*(.51+.105*wobble-.23*tickle)+dive*2.7*r-u*(.145*raise+.104*tug)
  const pinned=phase==='paused'
  c.save()
  c.beginPath();c.ellipse(x,y+.22*ry,rx*.97,ry*.79,0,0,tau);c.clip()
  glow(c,x,water,.19*u,.053*u,bite?'#51fffccf':'#00e7f58c')
  for(let i=0;i<3;i++)ripple((t*(bite?1.6:.49)+i/3)%1,bite?1:.7)
  if(loaded(fish)&&!still&&(phase==='wait'||bite||late)){
   const approach=bite?1:late?1+age/380:clamp(1-(delay-elapsed)/1450)
   if(approach>0&&approach<2){
    c.save()
    c.translate(x+(approach-1)*rx*1.5,water+ry*(.23+.14*Math.sin(t*7)))
    c.rotate(1.46+.12*Math.sin(t*11))
    c.globalAlpha=.44*clamp(approach*3)*clamp(2-approach)
    c.drawImage(fish,kind*256,0,256,512,-rx*.2,-rx*.095,rx*.36,rx*.72)
    c.restore()
   }
  }
  if(!bite&&!caught&&raise<.1)glow(c,fx,water+r*.43,r*.71,r*1.3,'#ff526ea3')
  c.restore()
  rod(tipX,tipY,.045*dive-.042*lift)
  const swing=still?0:Math.sin(age*.013)*Math.exp(-age/750)
  const mouthX=x+u*lift*(.057+.058*swing),mouthY=water-.367*u*lift
  const lineX=caught?mouthX:fx,lineY=caught?mouthY:Math.min(water,fy-r*1.56)
  c.strokeStyle='#e6feff';c.lineWidth=Math.max(.88,.0033*u)
  c.beginPath();c.moveTo(tipX,tipY)
  c.quadraticCurveTo((lineX+tipX)*.5+u*.012*(raise+wobble*.33),(tipY+lineY)*.5,lineX,lineY);c.stroke()
  c.save()
  c.beginPath();c.rect(0,0,w,water+(caught?.028:.002)*u);c.clip()
  if(caught&&loaded(fish)){
   float((tipX+mouthX)/2,(tipY+mouthY)/2,r*.52,0)
   c.translate(mouthX,mouthY);c.rotate(-.16+.42*swing)
   const length=u*(.259+.018*kind)
   // Each sprite has a different nose position in its 256 by 512 frame.
   const nose=[139,123,113][kind]
   oval(c,0,0,.008*u,.009*u,'#ffe091')
   c.imageSmoothingQuality='high'
   c.drawImage(fish,kind*256,0,256,512,-nose*length/512,-length*.047,length*.5,length)
  }else if(!caught)float(fx,fy,r,wobble*.075+tickle*.16)
  c.restore()
  if(!still&&!pinned){
   if(bite)splash(biteAge)
   else if(reason)splash(age)
   else if(phase==='wait'&&elapsed<1120)splash(elapsed-520)
   for(let i=0;i<28;i++){
    const dx=((i*.618+t*.006)%1)*w+.024*u*Math.sin(i+t)
    const dy=(i*.373+t*(.034+.008*(i%4)))%1*h
    const radius=.5+(i%5)*u*.00065
    oval(c,dx,dy,radius,radius,'#eeffff99')
   }
  }
 }
 return {draw,destroy(){disposed=true;resize.disconnect();plate.width=plate.height=0}}
}
