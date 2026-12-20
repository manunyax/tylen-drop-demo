// The shore, character and ice are painted once per size. The rod, line,
// water, float, catch and spray share a single set of world coordinates.
function createFishingScene(canvas,onReady){
 const c=canvas.getContext('2d',{alpha:false})
 const plate=document.createElement('canvas'),b=plate.getContext('2d')
 const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
 const ease=t=>1-(1-clamp(t))**3
 let w,h,pixel,u,x,y,rx,ry,px,py,dirty=true,disposed=false
 const [lake,seal,fish,loot]=['lake','seal','fish','loot'].map(name=>{
  const image=new Image()
  image.src='angler-'+name+'.webp'
  return image
 })
 const duck=new Image()
 duck.src='angler-duck.svg'
 const crown=new Image()
 crown.src='angler-crown.svg'
 const loaded=img=>img.complete&&img.naturalWidth>0
 Promise.all([lake,seal,fish,loot,duck,crown].map(img=>img.decode().catch(()=>{}))).then(()=>{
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
 // Cache a chipped, foreshortened rim with a translucent cut wall and dark water.
 function ice(){
  let seed=127
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const poly=(points,fill)=>{
   b.beginPath()
   for(const [a,d] of points)b.lineTo(a,d)
   b.closePath();b.fillStyle=fill;b.fill()
  }
  const point=(a,r,dy=0)=>[x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r+dy*ry]
  glow(b,x,y+.53*ry,rx*1.52,ry*1.78,'#001135ef')
  glow(b,x,y+.13*ry,rx*1.49,ry*1.59,'#27caff99')
  const count=38,lip=[],edge=[],bank=[]
  for(let i=0;i<count;i++){
   const a=tau*(i+.58*rand())/count
   lip.push(point(a,.99+rand()*.041))
   edge.push(point(a,1.10+rand()*.08,-.06-rand()*.08))
   bank.push(point(a,1.19+rand()*.074,.05+rand()*.095))
  }
  // Fine fractures refract the light from the edge.
  b.save()
  for(let i=0;i<18;i++){
   const a=tau*i/18+rand()*.2
   b.beginPath();b.moveTo(...point(a,1.08));b.lineTo(...point(a+.06,1.27))
   b.lineTo(...point(a-.04,1.34));b.lineTo(...point(a-.025,1.4+rand()*.22))
   b.strokeStyle='#a5eaff66';b.lineWidth=.004*rx;b.stroke()
  }
  poly(bank,'#55bcfb')
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   poly([edge[i],edge[j],bank[j],bank[i]],gradient(b,0,edge[i][1],0,bank[i][1],['#e3ffff','#60d8ff','#0766c8']))
   poly([edge[i],bank[i],bank[j]],'#a5faff77')
  }
  poly(edge,'#cff7ff')
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   poly([edge[i],edge[j],lip[j],lip[i]],['#f5feff','#adf0ff','#edffff','#89daff'][i%4])
   poly([edge[i],lip[j],lip[i]],'#ffffff8a')
  }
  // Irregular snow on the shoulders, with a few crystals catching the light.
  for(let i=0;i<66;i++){
   const a=tau*rand(),p=point(a,1.14+rand()*.13,-.07),s=rx*(.015+.059*rand())
   if(Math.sin(a)>.53&&rand()>.42)continue
   const [dx,dy]=p
   poly([[dx-s,dy],[dx-s*.47,dy-.57*s],[dx+s*.47,dy-.65*s],[dx+s,dy],[dx,dy+.28*s]],'#9ee5ff')
   poly([[dx-s,dy],[dx-s*.47,dy-.57*s],[dx+s*.47,dy-.65*s],[dx+s*.32,dy-.15*s]],'#fbffff')
  }
  b.beginPath()
  for(const p of lip)b.lineTo(...p)
  b.closePath();b.clip()
  b.fillStyle=gradient(b,x,y-ry,x,y+ry,['#5ed8ff','#0571bb','#061751','#05458e'])
  b.fillRect(x-1.1*rx,y-1.1*ry,rx*2.2,ry*2.2)
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   const down=p=>[x+(p[0]-x)*.90,p[1]+ry*(.5+.34*rand())]
   poly([lip[i],lip[j],down(lip[j]),down(lip[i])],['#befbff55','#3ebdfd4a','#03155533','#1275a544'][i%4])
  }
  for(let i=0;i<165;i++){
   const a=Math.PI*(1+rand()),p=point(a,1)
   b.beginPath();b.moveTo(...p);b.lineTo(p[0]+rx*.013,p[1]+ry*(.1+.65*rand()))
   b.strokeStyle=i%3?'#7ce4ff40':'#c6fbff99';b.lineWidth=rx*(.002+.008*rand());b.stroke()
  }
  const water=gradient(b,x,y-.56*ry,x,y+ry,['#041752','#053481','#005e9a','#03a9b5','#074f94'])
  oval(b,x,y+.48*ry,rx*1.016,ry*1.04,water)
  glow(b,x,y+.35*ry,rx*.9,ry*1.1,'#021540e0')
  for(let i=0;i<35;i++){
   const a=tau*rand(),p=point(a,.79+.19*rand(),.4)
   oval(b,...p,rx*(.01+.12*rand()),ry*.011,'#6fedff59')
  }
  b.restore()
  b.beginPath()
  for(const p of lip)b.lineTo(...p)
  b.closePath();b.lineWidth=.02*rx;b.strokeStyle='#b9ffff';b.stroke()
  for(let i=0;i<410;i++){
   const a=tau*rand(),p=point(a,1.23+.23*rand()),s=rx*(.003+.012*rand())
   oval(b,...p,s,s*.62,'#d7faffae')
   const q=point(a,1.03+.20*rand(),-.05)
   oval(b,...q,s*1.6,s,i%4?'#eeffffcc':'#92e2ff99')
  }
 }
 function cache(){
  dirty=false
  w=Math.max(canvas.clientWidth,1);h=Math.max(canvas.clientHeight,1)
  pixel=Math.min(2.5,Math.max(w<580?1.5:1,devicePixelRatio||1))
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
 // The coloured antenna remains visible just before the bobber dives.
 function float(ax,ay,r,angle){
  c.save()
  c.translate(ax,ay);c.rotate(angle);c.scale(r,r)
  c.lineWidth=.11;c.strokeStyle='#ffdc70'
  c.beginPath();c.arc(0,-1.89,.115,0,tau);c.stroke()
  c.fillStyle='#192959';c.fillRect(-.105,-1.8,.21,2.7)
  c.fillStyle='#ff511a';c.fillRect(-.13,-1.78,.26,.45)
  c.fillStyle='#ffef93';c.fillRect(-.14,-1.41,.28,.13)
  c.beginPath()
  c.moveTo(0,-1.18);c.bezierCurveTo(.36,-1.18,.88,-.62,.88,-.08)
  c.bezierCurveTo(.88,.63,.36,1.02,0,1.17)
  c.bezierCurveTo(-.36,1.02,-.88,.63,-.88,-.08)
  c.bezierCurveTo(-.88,-.62,-.36,-1.18,0,-1.18)
  c.closePath()
  c.strokeStyle='#6d1d39';c.lineWidth=.09;c.stroke()
  c.clip()
  c.fillStyle=gradient(c,-.91,0,.91,0,['#a00425','#ff282d','#ff5546','#f61210','#9c001e'])
  c.fillRect(-1,-1.2,2,2.5)
  function band(at,fill){
   c.fillStyle=fill;c.beginPath();c.moveTo(-1,at)
   c.quadraticCurveTo(0,at+.41,1,at);c.lineTo(1,1.3);c.lineTo(-1,1.3);c.fill()
  }
  band(-.5,'#ffb537')
  band(-.415,gradient(c,-1,0,1,0,['#4983cc','#eeffff','#fff','#cdf1ff','#2859a9']))
  band(.055,'#163775')
  band(.15,'#ffad17')
  band(.23,'#f71126')
  oval(c,-.33,-.74,.146,.114,'#fff3df')
  oval(c,.54,-.58,.056,.14,'#ffc59c')
  c.restore()
 }
 function rod(tipX,tipY,bend,turn){
  const span=px-tipX
  const ax=px-span*.405,ay=py-u*.048
  const bx=tipX+span*.245,by=tipY-u*(.103+bend)
  const point=t=>{
   const v=1-t
   return [v**3*px+3*v*v*t*ax+3*v*t*t*bx+t**3*tipX,v**3*py+3*v*v*t*ay+3*v*t*t*by+t**3*tipY]
  }
  c.save()
  c.lineCap='round'
  const stroke=(a,b,color,width)=>{
   c.strokeStyle=color;c.lineWidth=width*u
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  const metal=gradient(c,px,py,tipX,tipY,['#021338','#2a71c7','#05234f','#2092d6','#001542'])
  // Tapered lacquered blank, cork grip, a reflected edge and gold ferrules.
  for(const [color,offset,weight] of [['#021338',0,.007],[metal,0,.003],['#75eaff',-.004,-.003]]){
   for(let i=0;i<32;i++){
    const a=point(i/32),b=point((i+1)/32)
    a[1]+=offset*u;b[1]+=offset*u
    stroke(a,b,color,.012-.009*i/32+weight)
   }
  }
  const a=point(.015),d=point(.195)
  const angle=Math.atan2(d[1]-a[1],d[0]-a[0])
  const normal=[-Math.sin(angle)*u*.015,Math.cos(angle)*u*.015]
  const sleeve=colors=>gradient(c,a[0]+normal[0],a[1]+normal[1],a[0]-normal[0],a[1]-normal[1],colors)
  const cork=sleeve(['#693217','#e18c46','#ffd78a','#d78336','#763312','#311727'])
  const gold=sleeve(['#975325','#fffad1','#ffe185','#dd861f','#733510'])
  stroke(a,d,'#241228',.034)
  stroke(a,d,cork,.029)
  c.lineCap='butt'
  for(const t of [.043,.064,.086,.108,.13,.152]){
   stroke(point(t),point(t+.003),'#612b2159',.029)
  }
  for(const t of [.021,.17,.204,.337,.519,.695,.85,.965]){
   const width=t<.21?.033:.016
   stroke(point(t),point(t+.017),'#3b1b15',width)
   stroke(point(t+.002),point(t+.015),t<.21?gold:'#ffd36d',width)
   stroke(point(t+.003),point(t+.007),'#fff9c9',width*.82)
  }
  c.lineCap='round'
  // The line threads the same moving guides as the blank.
  const [mx,my]=point(.155),reelY=my+.04*u
  let prev=[mx,reelY]
  for(const t of [.34,.52,.7,.85,1]){
   const [gx,gy]=point(t),r=u*(.014-.007*t),ey=gy+r+.004*u
   stroke(prev,[gx,ey],'#ddf8ffcc',.002)
   oval(c,gx,ey,r,r,'#021436')
   oval(c,gx,ey,r*.85,r*.85,'#ffd977')
   oval(c,gx,ey,r*.5,r*.5,'#093160')
   prev=[gx,ey]
  }
  stroke([mx,my],[mx,reelY],'#e9ad54',.012)
  const r=.031*u
  const brass=gradient(c,mx-r,reelY-r,mx+r,reelY+r,['#8f4311','#fffcc9','#ffb82c','#883207','#fee9a2','#cf7115'])
  const reel=gradient(c,mx-r,reelY-r,mx+r,reelY+r,['#a5eaff','#0876d2','#001647','#266ac9'])
  for(const [k,fill] of [[1.12,'#00163b'],[1,brass],[.86,'#06215b'],[.77,reel],[.56,'#031e5d'],[.38,brass]]){
   oval(c,mx,reelY,k*r,k*r,fill)
  }
  for(let i=0;i<7;i++){
   const a=turn+tau*i/7
   oval(c,mx+.67*r*Math.cos(a),reelY+.67*r*Math.sin(a),.084*r,.084*r,'#91e6ff')
  }
  const crank=[mx+r*.69*Math.cos(turn),reelY+r*.69*Math.sin(turn)]
  stroke([mx,reelY],crank,brass,.007)
  oval(c,...crank,r*.23,r*.23,'#021c3b')
  oval(c,...crank,r*.19,r*.19,brass)
  c.restore()
  return prev
 }
 function prize(age,still,kind,extra){
  const royal=kind===7,art=royal?crown:duck,label=royal?'×10':'+'+extra
  const k=still?1:clamp((age-160)/490),pulse=still?0:Math.sin(k*Math.PI)
  const side=u*(.22+.032*pulse)
  c.save()
  c.translate(0,side*.44)
  glow(c,0,0,side*1.04,side*.97,royal?'#33ecffde':'#ffb909db')
  if(!still){
   c.save()
   c.rotate(age*.0017)
   for(let i=0;i<12;i++){
    c.rotate(tau/12)
    c.fillStyle=gradient(c,0,0,0,side,royal?['#ecffffdb','#45bfff44','#0284ff00']:['#fff6b8d9','#ffce3510','#f7a20a00'])
    c.beginPath();c.moveTo(0,0);c.lineTo(-.13*side,side);c.lineTo(.13*side,side);c.fill()
   }
   c.restore()
   for(let i=0;i<10;i++){
    const a=tau*i/10,d=side*(.4+.42*k+.08*Math.sin(i*12))
    const dx=Math.cos(a)*d,dy=Math.sin(a)*d
    const radius=side*(.025+.055*pulse)
    c.fillStyle=i%3?'#fffbd2':royal?'#8effff':'#ffe755'
    c.beginPath()
    for(let j=0;j<8;j++){
     const rr=j%2?radius*.3:radius
     c.lineTo(dx+rr*Math.cos(j*tau/8),dy+rr*Math.sin(j*tau/8)*1.3)
    }
    c.fill()
   }
  }
  if(loaded(art))c.drawImage(art,-side*(royal?.5:.54),-side*.44,side,side)
  if(age>225||still){
   c.translate(side*(royal?.23:.39),side*(royal?.41:.36-.13*k))
   c.scale(1+.25*pulse,1+.25*pulse)
   c.font='900 '+side*(royal?.26:.295)+'px Inter, Arial, sans-serif'
   c.textAlign='center';c.textBaseline='middle'
   c.strokeStyle=royal?'#002157':'#542500';c.lineJoin='round';c.lineWidth=side*.048
   c.strokeText(label,0,0);c.fillStyle=royal?'#bdffff':'#ffef98';c.fillText(label,0,0)
  }
  c.restore()
 }
 function draw(now,phase,kind,elapsed,delay,age,still,release,quiet,extra){
  if(dirty||pixel!==Math.min(2.5,Math.max(w<580?1.5:1,devicePixelRatio||1)))cache()
  c.setTransform(1,0,0,1,0,0)
  c.drawImage(plate,0,0)
  c.setTransform(pixel,0,0,pixel,0,0)
  const t=still?0:now/1000
  const bite=phase==='bite',caught=['pull','haul','result'].includes(phase)
  const biteAge=elapsed-delay
  const dive=still?Number(bite):bite?ease(biteAge/130):caught?1-ease(age/170):0
  const raise=phase==='cast'&&!still?Math.sin(Math.PI*elapsed/520):0
  const lift=caught?(still?1:ease(age/480)*(1-release)):0
  const tickle=phase==='wait'&&!still?Math.sin(t*5)*Math.max(0,Math.sin(t*4))**6:0
  const wobble=Math.sin(t*2.4)
  const tipX=x+u*(.008*wobble+.10*raise+.058*lift)
  const tipY=py-u*(.146+.008*wobble+.135*raise+.184*lift-.081*dive-.012*tickle)
  const r=.041*u
  const water=y+.16*ry
  const fx=x+u*(.011*wobble+.018*dive+.052*raise)
  const fy=water-r*(.51+.105*wobble-.23*tickle)+dive*2.7*r-u*.145*raise
  c.save()
  c.beginPath();c.ellipse(x,y+.22*ry,rx*.97,ry*.79,0,0,tau);c.clip()
  glow(c,x,water,.19*u,.053*u,bite?'#51fffccf':'#00e7f58c')
  for(let i=0;i<3;i++)ripple((t*(bite?1.6:.49)+i/3)%1,bite?1:.7)
  if(!bite&&!caught&&raise<.1){
   glow(c,fx,water+r*.43,r*1.04,r*1.36,'#ff526ea3')
   for(let j=0;j<4;j++)oval(c,fx+Math.sin(j*3+t*4)*r*.16,water+r*(.11+.18*j),r*(.74-.13*j),r*.065,j%2?'#ff7b596e':'#ffe6c762')
  }
  c.restore()
  const guide=rod(tipX,tipY,.045*dive-.042*lift,.9+lift*6+raise*3)
  const swing=still?0:Math.sin(age*.013)*Math.exp(-age/750)
  const mouthX=x+u*lift*(.057+.058*swing),mouthY=water-.367*u*lift
  const lineX=caught?mouthX:fx,lineY=caught?mouthY:Math.min(water,fy-r*1.89)
  c.strokeStyle='#e6feff';c.lineWidth=Math.max(.88,.0033*u)
  c.beginPath();c.moveTo(...guide)
  c.quadraticCurveTo((lineX+tipX)*.5+u*.012*(raise+wobble*.33),(tipY+lineY)*.5,lineX,lineY);c.stroke()
  c.save()
  c.beginPath();c.rect(0,0,w,water+(caught?.028:.002)*u);c.clip()
  if(caught){
   float((tipX+mouthX)/2,(tipY+mouthY)/2,r*(.52+.48*release),0)
   c.translate(mouthX,mouthY);c.rotate(-.16+.42*swing)
   c.globalAlpha=clamp(1-2*release)
   oval(c,0,0,.008*u,.009*u,'#ffe091')
   c.imageSmoothingQuality='high'
   if(kind<3&&loaded(fish)){
    const length=u*(.259+.018*kind)
    const nose=[139,123,113][kind]
    c.drawImage(fish,kind*256,0,256,512,-nose*length/512,-length*.047,length*.5,length)
   }else if(kind===6||kind===7){
    prize(age,still,kind,extra)
   }else if(kind>=3&&kind<6&&loaded(loot)){
    const id=kind-3,size=u*[.193,.202,.232][id]
    // Anchor the line to the lid, boot collar or chest, respectively.
    const pin=[.605,.637,.59][id]
    if(id===2)glow(c,0,size*.38,size*.92,size*.86,'#ffec8bcc')
    c.drawImage(loot,id*320,0,320,320,-pin*size,-size*.078,size,size)
   }
  }else float(fx,fy,r,wobble*.095+tickle*.21+raise*.30)
  c.restore()
  if(!caught&&!bite&&raise<.08){
   c.lineWidth=Math.max(1,u*.0036);c.strokeStyle='#c8fdff'
   c.beginPath();c.ellipse(fx,water,r*1.02,r*.134,0,0,tau*.5);c.stroke()
  }
  if(!still){
   if(bite)splash(biteAge)
   else if(caught)splash(age)
   else if(phase==='wait'&&elapsed<1120)splash(elapsed-520)
   if(!quiet)for(let i=0;i<28;i++){
    const dx=((i*.618+t*.006)%1)*w+.024*u*Math.sin(i+t)
    const dy=(i*.373+t*(.034+.008*(i%4)))%1*h
    const radius=.5+(i%5)*u*.00065
    oval(c,dx,dy,radius,radius,'#eeffff99')
   }
  }
 }
 return {draw,destroy(){disposed=true;resize.disconnect();plate.width=plate.height=0}}
}
