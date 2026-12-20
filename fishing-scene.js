// The shore, character and ice are painted once per size. The rod, line,
// water, float, catch and spray share a single set of world coordinates.
function createFishingScene(canvas,onReady){
 const c=canvas.getContext('2d',{alpha:false})
 const plate=document.createElement('canvas'),b=plate.getContext('2d')
 const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
 const ease=t=>1-(1-clamp(t))**3
 let w,h,pixel,u,x,y,rx,ry,px,py,dirty=true,disposed=false
 const resolution=()=>Math.min(2.5,Math.max(1.5,devicePixelRatio||1))
 const [lake,seal,atlas]=['lake','seal','catches'].map(name=>{
  const image=new Image()
  image.src='angler-'+name+'.webp'
  return image
 })
 const loaded=img=>img.complete&&img.naturalWidth>0
 Promise.all([lake,seal,atlas].map(img=>img.decode().catch(()=>{}))).then(()=>{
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
 // The far edge is a cut through the ice. Behind the surface we can see
 // submerged stone, shafts of refracted light and the underside of the lip.
 function ice(){
  let seed=127
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const point=(a,r,dy=0)=>[x+Math.cos(a)*rx*r,y+(Math.sin(a)*r+dy)*ry]
  const poly=(points,fill)=>{
   b.beginPath()
   for(const p of points)b.lineTo(...p)
   b.closePath();b.fillStyle=fill;b.fill()
  }
  glow(b,x,y+ry*.35,rx*1.52,ry*1.6,'#001337d9')
  glow(b,x,y,rx*1.41,ry*1.55,'#56f6ff99')
  const count=38,lip=[],edge=[],bank=[],cut=[]
  for(let i=0;i<count;i++){
   const a=tau*(i+.22*rand())/count
   lip.push(point(a,.986+.029*rand()))
   edge.push(point(a,1.052+.072*rand(),-.05-rand()*.08))
   bank.push(point(a,1.125+.076*rand(),.048))
   cut.push(point(a,.945,.35+.12*rand()))
  }
  for(let i=0;i<15;i++){
   const a=tau*(i+rand())/15
   b.beginPath();b.moveTo(...point(a,1.03));b.lineTo(...point(a+.06,1.2))
   b.lineTo(...point(a-.02,1.25));b.lineTo(...point(a+.035,1.28+rand()*.16))
   b.strokeStyle='#c9faff7a';b.lineWidth=.006*rx;b.stroke()
  }
  poly(bank,'#4594e1')
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   poly([edge[i],edge[j],bank[j],bank[i]],gradient(b,0,edge[i][1],0,bank[i][1],['#e3ffff','#60d8ff','#0766c8']))
   poly([edge[i],bank[i],bank[j]],'#a5faff77')
  }
  poly(edge,'#cff7ff')
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   poly([edge[i],edge[j],lip[j],lip[i]],['#ffffff','#aff0ff','#edffff','#89daff'][i%4])
   poly([edge[i],lip[j],lip[i]],'#ffffff8a')
  }
  b.save()
  poly(lip,gradient(b,x,y-ry,x,y+ry,['#10739e','#0f516f','#118fa4','#5eeadf']))
  b.clip()
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   poly([lip[i],lip[j],cut[j],cut[i]],gradient(b,0,y-ry,0,y-ry*.46,['#96f1ff','#3496d1','#10588b']))
   poly([lip[i],cut[j],cut[i]],i%3?'#dafaff40':'#10479240')
  }
  for(let i=0;i<78;i++){
   const p=point(Math.PI*(1+rand()),1)
   b.beginPath();b.moveTo(...p);b.lineTo(p[0]+rx*.01,p[1]+ry*(.05+.31*rand()))
   b.strokeStyle=i%3?'#90e4ff66':'#eaffff99';b.lineWidth=rx*(.004+.008*rand());b.stroke()
  }
  // Draw the lake bed once and let the moving reflections pass over it.
  b.beginPath();b.ellipse(x,y+ry*.21,rx*.995,ry*.925,0,0,tau);b.clip()
  b.fillStyle=gradient(b,x,y-ry,x,y+ry,['#0f567b','#063b64','#108fab','#63e9dc'])
  b.fillRect(x-1.1*rx,y-ry,2.2*rx,2.2*ry)
  for(let i=0;i<70;i++){
   const a=rand()*tau,[dx,dy]=point(a,.54+.44*rand(),.22)
   const r=(.015+.084*rand())*rx
   oval(b,dx,dy+.09*r,r,.52*r,'#042d5f73')
   oval(b,dx,dy,r*.95,r*.45,gradient(b,dx,dy-r*.6,dx,dy+r*.43,['#a4faff9c','#2687a19c','#04396799']))
   oval(b,dx-.21*r,dy-.22*r,.53*r,r*.12,'#b4ffff4d')
  }
  for(let i=0;i<7;i++){
   const a=x+rx*(rand()*1.8-1),d=rx*(.035+rand()*.12)
   poly([[a,y-ry],[a+d,y-ry],[a+d*3-rx*.63,y+ry],[a-rx*.63,y+ry]],
    gradient(b,x,y-ry,x,y+ry,['#abfaff44','#65ffff20','#dffeff00']))
  }
  glow(b,x-rx*.27,y+.7*ry,rx*.85,ry*.57,'#68ffef66')
  b.restore()
  b.beginPath()
  for(const p of lip)b.lineTo(...p)
  b.closePath();b.lineWidth=.016*rx;b.strokeStyle='#e2ffff';b.stroke()
  for(let i=0;i<110;i++){
   const a=tau*rand(),[dx,dy]=point(a,1.115+.073*rand(),-.05)
   const s=rx*(.006+.04*rand())
   if(Math.sin(a)>.6&&rand()>.42)continue
   oval(b,dx,dy,s,s*.57,'#9bdefb')
   oval(b,dx,dy-s*.21,s*.93,s*.5,'#f2feff')
  }
  for(let i=0;i<140;i++){
   const p=point(tau*rand(),1.18+.16*rand()),s=rx*(.003+.012*rand())
   oval(b,...p,s,s*.62,'#d7faffc4')
  }
 }
 function cache(){
  dirty=false
  w=Math.max(canvas.clientWidth,1);h=Math.max(canvas.clientHeight,1)
  pixel=resolution()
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
  x=w*.5-Math.min(w*.228,h*.317)
  y=foot+.02*u
  rx=Math.min(w*.207,h*.252);ry=rx*.408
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
 function splash(t,power){
  if(t<0||t>600)return
  const p=t/600
  c.save()
  c.globalAlpha=1-p*p
  c.translate(x,y+ry*.15);c.scale(power,power)
  for(let i=0;i<22;i++){
   const vx=Math.sin(i*2.4)*.21,vy=.27+(i%7)*.078
   const dy=(-vy*p+.89*p*p)*u
   if(dy>0)continue
   const dx=vx*p*u,k=(.004+(i%4)*.0018)*u*(1-p*.45)
   oval(c,dx,dy,k,k*1.3,i%3?'#a2f6ff':'#ffffff')
   oval(c,dx-k*.3,dy-k*.4,k*.42,k*.48,'#ffffff')
  }
  c.restore()
 }
 // The painted bed stays visible through the surface. Shadows here are
 // ambient fish only; they never encode what will be caught.
 function water(t,disturbance){
  c.save()
  c.translate(x,y+ry*.19);c.scale(rx,ry)
  c.beginPath();c.ellipse(0,0,.967,.886,0,0,tau);c.clip()
  for(let i=0;i<3;i++){
   const dir=i===1?-1:1,cycle=(t*(.105+i*.026)+.3+i*.32)%1
   const fx=dir*(cycle*2.7-1.35),fy=-.39+i*.31+.12*Math.sin(t*1.6+i)
   c.save();c.translate(fx,fy);c.scale(dir*(1-i*.16),1-i*.16)
   c.globalAlpha=.53-.085*i-.15*disturbance
   const beat=Math.sin(t*6+i)*.06
   c.fillStyle='#002f55'
   c.beginPath();c.moveTo(.16,0)
   c.quadraticCurveTo(.1,-.15,-.13,beat*.48)
   c.lineTo(-.205,beat-.07);c.lineTo(-.19,beat);c.lineTo(-.205,beat+.07)
   c.lineTo(-.13,beat*.48);c.quadraticCurveTo(.1,.15,.16,0);c.fill()
   oval(c,.032,-.041,.068,.013,'#93ffed9c')
   c.restore()
  }
  c.fillStyle=gradient(c,0,-.92,0,.87,['#0384ac94','#2fd6e332','#71fffa41','#bdefff6e'])
  c.fillRect(-1,-1,2,2)
  for(let i=0;i<18;i++){
   const a=i*2.399+t*.24,dist=.64+.17*Math.sin(i*12+t)
   const sx=Math.cos(a)*dist,sy=Math.sin(a)*dist*.8
   const length=.035+.116*(.5+.5*Math.cos(t*2.2+i))
   c.beginPath();c.moveTo(sx-length,sy);c.quadraticCurveTo(sx,sy+.028,sx+length,sy)
   c.lineWidth=.016;c.strokeStyle=i%3?'#acffff77':'#f0ffffb0';c.stroke()
  }
  for(let i=1;i<=8;i++){
   const p=(t*.48+i*.319)%1,r=.017*Math.sin(Math.PI*p)
   const sx=.62*Math.sin(i*17)+.038*Math.sin(i+t*2.8),sy=.63-1.26*p
   oval(c,sx,sy,r,r*2.32,'#063d8a40')
   oval(c,sx-r*.3,sy-r,r*.64,r*1.12,'#eaffffd9')
  }
  c.restore()
 }
 // Slim lacquered balsa float. The line meets the brass eye at y = -2.32.
 function float(ax,ay,r,angle){
  c.save()
  c.translate(ax,ay);c.rotate(angle);c.scale(r,r)
  c.strokeStyle='#632e2e';c.lineWidth=.16
  c.beginPath();c.arc(0,-2.32,.12,0,tau);c.stroke()
  c.strokeStyle='#ffdc70';c.lineWidth=.09;c.stroke()
  c.fillStyle='#001d47';c.fillRect(-.12,-2.19,.24,4.35)
  c.fillStyle='#ff5535';c.fillRect(-.135,-2.2,.27,.68)
  c.fillStyle='#fff5bd';c.fillRect(-.135,-1.82,.27,.16)
  c.fillStyle='#ffc45f';c.fillRect(-.115,-1.38,.23,.17)
  const bead=gradient(c,-.29,0,.29,0,['#ce1938','#ff9842','#ff3424','#a40a24'])
  oval(c,0,-2.12,.21,.17,bead)
  oval(c,-.056,-2.18,.065,.044,'#fffbd3')
  c.beginPath()
  c.moveTo(0,-1.24);c.bezierCurveTo(.47,-1.18,1,-.88,1,-.22)
  c.bezierCurveTo(1,.72,.24,1.05,0,1.62)
  c.bezierCurveTo(-.24,1.05,-1,.72,-1,-.22)
  c.bezierCurveTo(-1,-.88,-.47,-1.18,0,-1.24)
  c.closePath()
  c.strokeStyle='#1c2444';c.lineWidth=.105;c.stroke()
  c.clip()
  function band(at,colors){
   c.fillStyle=gradient(c,-1,0,1,0,colors)
   c.beginPath();c.moveTo(-1.1,at)
   c.quadraticCurveTo(0,at+.55,1.1,at)
   c.lineTo(1.1,1.75);c.lineTo(-1.1,1.75);c.fill()
  }
  band(-1.65,['#c51a37','#ff7350','#ff3824','#ed1932','#8e0b36'])
  band(-.55,['#b85c16','#fff6a2','#ffcb59','#d56b17'])
  band(-.43,['#4a8fcb','#ebfdff','#fff','#cdf1ff','#3673b9'])
  band(.21,['#031741','#097ebf','#124f96','#031846'])
  band(.34,['#7b390a','#fff2ab','#ffb42c','#af5a1f'])
  band(.46,['#093358','#2275bb','#021a58'])
  c.rotate(.36)
  oval(c,-.71,-.53,.125,.27,'#fff4d8e6')
  oval(c,-.44,-.87,.095,.073,'#fffbc8ba')
  oval(c,.59,-.48,.055,.23,'#ffd9a65e')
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
  const royal=kind===7,label=royal?'×10':'+'+extra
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
  tile(kind,-side*(royal?.5:.61),-side*.47,side)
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
 // All sprites share one transparent atlas with the rules and catch history.
 function tile(id,left,top,size){
  if(loaded(atlas))c.drawImage(atlas,id%3*256,Math.floor(id/3)*256,256,256,left,top,size,size)
 }
 function haul(id,age,swing,still,extra){
  c.imageSmoothingQuality='high'
  if(id===6||id===7)return prize(age,still,id,extra)
  if(id<3){
   // Suspend the fish by its lip. A live catch kicks and then settles.
   const kick=still?0:Math.sin(age*.031)*Math.exp(-age/700)
   const size=u*(.245+.012*id)
   c.rotate(1.34+.20*kick+.18*swing)
   tile(id,-.053*size,-.49*size,size)
  }else{
   const size=u*(id===5?.235:id===8?.218:.19)
   const pin=id===3?.67:id===4?.61:.5
   if(id===5)glow(c,0,size*.38,size*.92,size*.86,'#ffec8b9c')
   tile(id,-pin*size,-.034*size,size)
  }
 }
 function draw(now,phase,kind,elapsed,delay,age,still,release,extra){
  if(dirty||pixel!==resolution())cache()
  c.setTransform(1,0,0,1,0,0)
  c.drawImage(plate,0,0)
  c.setTransform(pixel,0,0,pixel,0,0)
  const t=still?0:now/1000
  const bite=phase==='bite',caught=['pull','haul','result'].includes(phase)
  const biteAge=elapsed-delay
  const cast=phase==='cast'&&!still?clamp(elapsed/520):0
  const arc=4*cast*(1-cast),wind=Math.sin(cast*tau)*arc
  const dive=still?Number(bite):bite?ease(biteAge/185):caught?1-ease(age/180):0
  const settle=release*release*(3-2*release)
  const lift=caught?(still?1:ease(age/545)*(1-settle)):0
  const tickle=phase==='wait'&&!still?Math.sin((elapsed-520)*.017)**2:0
  const wobble=Math.sin(t*2.35)
  const tipX=x+u*(.008*wobble+.072*arc+.084*wind+.047*lift)
  const tipY=py-u*(.146+.008*wobble+.135*arc+.078*wind+.192*lift-.078*dive-.013*tickle)
  const r=.034*u
  const surface=y+.15*ry
  const angle=wobble*.12+tickle*.16-.54*wind-dive*.21
  const fx=x+u*(.014*wobble+.018*dive+.11*arc*(1-cast))
  const fy=surface-r*(.32+.125*wobble-.31*tickle)+dive*2.97*r-u*.216*arc
  water(t,dive)
  const guide=rod(tipX,tipY,.054*dive-.04*lift+.04*wind,.9+lift*6+arc*3)
  const swing=still?0:Math.sin(age*.012)*Math.exp(-age/680)
  const mouthX=x+u*lift*(.057+.066*swing),mouthY=surface-.392*u*lift
  // Keep the float on the same line through the bite, lift and return.
  const ax=mouthX+(guide[0]-mouthX)*.35*lift+(fx-x)*(1-lift)
  const ay=mouthY+(guide[1]-mouthY)*.35*lift+(fy-surface)*(1-lift)
  const tilt=angle*(1-lift)+Math.atan2(guide[0]-mouthX,mouthY-guide[1])*lift
  const size=r*(1-.46*lift)
  c.save()
  c.beginPath();c.ellipse(x,y+.21*ry,rx*.97,ry*.86,0,0,tau);c.clip()
  for(let i=0;i<3;i++)ripple((t*.46+i/3)%1,bite?.69:.36)
  if(!still){
   if(phase==='wait')ripple(clamp((elapsed-520)/460),.95)
   if(bite)ripple(clamp(biteAge/230),.91)
   if(caught)ripple(clamp(age/510),.96)
  }
  if(ay+size*2.2>surface){
   // The rest of the float remains visible below the waterline.
   c.save();c.beginPath();c.rect(x-rx,surface,2*rx,ry);c.clip()
   c.globalAlpha=.46
   float(ax,ay,size,tilt)
   c.fillStyle='#39d8ef50';c.fillRect(ax-size*1.1,surface,size*2.2,size*2.5)
   c.restore()
   for(let j=0;j<4;j++)oval(c,ax+Math.sin(j*3+t*4)*r*.19,surface+r*(.17+.18*j),r*(.8-.13*j),r*.048,j%2?'#ff8b614e':'#ffe6c75e')
  }
  c.restore()
  const lineX=ax+Math.sin(tilt)*size*2.32
  const lineY=Math.min(surface,ay-Math.cos(tilt)*size*2.32)
  c.strokeStyle='#e6feff';c.lineWidth=Math.max(.88,.0033*u)
  c.beginPath();c.moveTo(...guide)
  c.quadraticCurveTo((lineX+guide[0])*.5+u*(.03*wind+.004*wobble),(guide[1]+lineY)*.5+u*.026*arc,lineX,lineY)
  if(caught&&release<.5)c.lineTo(mouthX,mouthY)
  c.stroke()
  c.save()
  c.beginPath();c.rect(0,0,w,surface+.002*u);c.clip()
  float(ax,ay,size,tilt)
  if(caught&&release<.5){
   c.translate(mouthX,mouthY)
   c.rotate(-.11+.36*swing)
   c.globalAlpha=clamp(1-2*release)
   oval(c,0,0,.008*u,.009*u,'#ffe091')
   haul(kind,age,swing,still,extra)
  }
  c.restore()
  if(!bite&&Math.abs(ay-surface)<size){
   c.lineWidth=Math.max(1,u*.0036);c.strokeStyle='#e7ffff'
   c.beginPath();c.ellipse(ax,surface,size*1.11,size*.17,0,0,tau*.5);c.stroke()
  }
  if(!still){
   if(bite)splash(biteAge,.46)
   else if(caught)splash(age,1)
   else if(phase==='wait')splash(elapsed-520,.57)
   for(let i=0;i<24;i++){
    const dx=((i*.618+t*.006)%1)*w+.024*u*Math.sin(i+t)
    const dy=(i*.373+t*(.034+.008*(i%4)))%1*h
    const radius=.5+(i%5)*u*.00065
    oval(c,dx,dy,radius,radius,'#eeffff99')
   }
  }
 }
 return {draw,destroy(){disposed=true;resize.disconnect();plate.width=plate.height=0}}
}
