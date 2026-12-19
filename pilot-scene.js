// The mountain plate, drifting cloud banks, propeller and instrument tape
// share a flight clock. The game decides the outcome independently of frames.
function createPilotScene(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
 const [sky,plane,cloud]=['sky','plane','cloud'].map(name=>{
  const image=new Image()
  image.src='pilot-'+name+'.webp'
  return image
 })
 let w=0,h=0,last,stillKey='',sprite=plane
 // Pre-filter a large sprite once for small WebView canvases. Bilinear
 // sampling of the full texture makes the wires shimmer as the plane banks.
 function prepareSprite(){
  sprite=plane
  const width=Math.min(canvas.width*.75,canvas.height*.8)
  if(!width||!plane.naturalWidth)return
  while(sprite.width>width*1.7){
   const next=document.createElement('canvas')
   next.width=sprite.width/2;next.height=sprite.height/2
   next.getContext('2d').drawImage(sprite,0,0,next.width,next.height)
   sprite=next
  }
 }
 function resize(){
  const ratio=Math.min(2,window.devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  prepareSprite()
  stillKey=''
  if(last)draw(...last)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 sky.onload=plane.onload=cloud.onload=e=>{
  if(e.target===plane)prepareSprite()
  stillKey='';if(last)draw(...last)
 }
 resize()
 function clouds(t,d,near){
  if(!cloud.naturalWidth)return
  const n=near?3:6
  for(let i=0;i<n;i++){
   const k=i*7%5/5,span=(near?.64:.23)*w*(.8+.55*k)
   const pos=(i/n+.09+t*.008+d*(near?.31:.12)*(1+.2*k))%1
   const x=w-pos*(w+span)
   const y=h*((near?.86:.33)+k*(near?.08:.35)+pos*.12)
   ctx.globalAlpha=(near?.87:.42+.25*k)*Math.min(1,pos*8,(1-pos)*8)
   ctx.drawImage(cloud,x,y-span/3,span,span*2/3)
  }
  ctx.globalAlpha=1
 }
 function skyway(t,d,rise,quiet){
  ctx.fillStyle='#1354be';ctx.fillRect(0,0,w,h)
  if(sky.naturalWidth){
   const zoom=quiet?0:Math.tanh(d*.22)
   const width=Math.max(w*1.14,h*1.18)
   ctx.drawImage(sky,(w-width)*(.35+zoom*.52),h*(-.12+zoom*.095),width,h*1.13)
  }
  clouds(t,d,false)
  if(quiet||!rise)return
  // Small streaks slip past on the same shallow diagonal as the clouds.
  ctx.strokeStyle='#e3faff';ctx.lineCap='round'
  for(let i=0;i<18;i++){
   const k=i*13%19/19,p=(k+(1.1+k)*d*.69)%1
   const x=w*(1.15-p*1.4),y=h*(.22+(i*.3819)%1*.6+p*.16)
   const length=w*(.026+.11*k)
   ctx.lineWidth=.55+k
   ctx.globalAlpha=rise*(.08+k*.26)*Math.sin(pi*p)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+length,y-length*.115);ctx.stroke()
  }
  ctx.globalAlpha=1
 }
 // The shaft in the artwork points slightly towards the viewer. Foreshorten
 // the rotor disc in this plane, then spin the paired blades inside it.
 function rotor(angle,still){
  ctx.save()
  ctx.translate(1043,633)
  ctx.rotate(-.08);ctx.scale(.71,1)
  const sheen=ctx.createRadialGradient(0,0,45,0,0,323)
  sheen.addColorStop(0,'#e0fdff00')
  sheen.addColorStop(.52,'#d7f0ff28')
  sheen.addColorStop(.97,'#e5faff3a')
  sheen.addColorStop(1,'#e5faff00')
  if(!still){
   ctx.fillStyle=sheen;ctx.beginPath();ctx.arc(0,0,325,0,2*pi);ctx.fill()
  }
  ctx.rotate(angle)
  for(let j=0;j<2;j++){
   if(!still){
    for(let i=0;i<7;i++){
     ctx.fillStyle='rgba(225,247,255,'+(.03+.018*i)+')'
     ctx.beginPath()
     ctx.arc(0,0,312,-.78+i*.11,-.66+i*.11)
     ctx.lineTo(0,0);ctx.fill()
    }
    ctx.lineWidth=5;ctx.strokeStyle='#e5fbffb0'
    ctx.beginPath();ctx.arc(0,0,311,-.36,.06);ctx.stroke()
   }
   const metal=ctx.createLinearGradient(0,-28,0,24)
   metal.addColorStop(0,'#325391');metal.addColorStop(.38,'#d7eeff')
   metal.addColorStop(.61,'#ffffff');metal.addColorStop(1,'#4567a5')
   ctx.fillStyle=metal;ctx.globalAlpha=still?1:.63
   ctx.beginPath();ctx.moveTo(0,-9)
   ctx.bezierCurveTo(98,-17,224,-57,302,-19)
   ctx.quadraticCurveTo(328,4,300,12)
   ctx.quadraticCurveTo(212,30,0,9);ctx.fill()
   ctx.globalAlpha=1;ctx.rotate(pi)
  }
  ctx.restore()
  const hub=ctx.createRadialGradient(1055,614,2,1040,633,43)
  hub.addColorStop(0,'#ffffff');hub.addColorStop(.56,'#aacbff');hub.addColorStop(.96,'#192a5e');hub.addColorStop(1,'#d4efff')
  ctx.fillStyle=hub;ctx.beginPath();ctx.ellipse(1043,633,36,43,0,0,2*pi);ctx.fill()
 }
 function aircraft(t,seconds,rise,rush,down,still,quiet){
  if(!plane.naturalWidth||rush>=1)return
  const size=Math.min(w*.75,h*.8)*(1-rise*.115)
  const bob=still?0:Math.sin(t*2.35)*(quiet?.008:.019)
  const x=w*(.54+.04*rise+1.02*rush*rush)
  const y=h*(.566+bob-.018*rise+(down?.78:-.69*rush)*rush*rush)
  const bank=still?0:.044*Math.sin(t*1.87)-.125*rise+(down?.96:-.65)*rush
  ctx.save()
  ctx.translate(x,y);ctx.rotate(bank)
  ctx.scale(size/1536,size/1536);ctx.translate(-768,-512)
  if(rise&&!quiet){
   for(const [a,b] of [[95,625],[46,749]]){
    const trail=ctx.createLinearGradient(a-1400,b,a,b)
    trail.addColorStop(0,'#efffff00');trail.addColorStop(1,'#eeffffce')
    ctx.fillStyle=trail;ctx.globalAlpha=rise*.74
    ctx.beginPath();ctx.moveTo(a,b)
    ctx.quadraticCurveTo(a-600,b+50,a-1450,b+20)
    ctx.lineTo(a-1460,b+100);ctx.quadraticCurveTo(a-600,b+78,a,b+9);ctx.fill()
   }
   ctx.globalAlpha=1
  }
  ctx.drawImage(sprite,0,0,1536,1024)
  rotor(still?-.83:t*(quiet?10:21)+seconds*14,still)
  ctx.restore()
 }
 // Logarithmic tape: equal distances represent equal flight times.
 function tape(value,targets){
  const mid=h*.55,step=h*.35
  const y=x=>mid-step*Math.log2(x/value)
  const width=Math.max(9,Math.min(17,w*.029)),font=Math.min(16,Math.max(11,w*.029))
  ctx.save()
  ctx.fillStyle='#dcf5ff';ctx.font='650 '+font+'px Inter, sans-serif'
  ctx.textBaseline='middle'
  ctx.shadowColor='#002054';ctx.shadowBlur=4
  ctx.lineWidth=2.2;ctx.strokeStyle='#03235699';ctx.lineJoin='round'
  const pin=Array.from(new Set(targets)).sort((a,b)=>a-b)
  const labels=[]
  function mark(x,auto){
   const cy=y(x)
   if(cy<h*.16||cy>h*.88||labels.some(p=>Math.abs(p-cy)<font*1.45))return
   labels.push(cy)
   ctx.globalAlpha=auto?1:.9
   ctx.fillStyle=auto?'#ffeb91':'#effaff'
   ctx.fillRect(0,cy-1,width+2,2)
   const text='×'+String(x/100).replace('.',',')
   ctx.strokeText(text,width+7,cy)
   ctx.fillText(text,width+7,cy)
  }
  for(const x of pin)mark(x,true)
  const base=Math.floor(Math.log2(value/100))
  for(let i=Math.max(0,base-1);i<=base+1;i++){
   const n=100*2**i
   for(let j=0;j<12;j++){
    const x=n*(1+j/12),cy=y(x)
    if(cy<h*.18||cy>h*.9||x>10000)continue
    ctx.globalAlpha=.6
    ctx.fillStyle='#eafaff';ctx.fillRect(0,cy,width*.58,1)
    if(j===0||j===6)mark(x,false)
   }
  }
  ctx.globalAlpha=1;ctx.fillStyle='#ffdc78'
  ctx.beginPath();ctx.moveTo(0,mid-5);ctx.lineTo(width,mid);ctx.lineTo(0,mid+5);ctx.fill()
  ctx.restore()
 }
 function draw(stamp,elapsed,after,down,value,targets,still,quiet){
  if(!w||!h)return
  last=[stamp,elapsed,after,down,value,targets,still,quiet]
  const key=still?[after!==null,elapsed>0,value,...targets].join('/'):''
  if(key&&key===stillKey)return
  stillKey=key
  const t=still?0:stamp/1000,seconds=still?0:elapsed/1000
  const rise=1-Math.exp(-seconds*1.55)
  const rush=after===null?0:still?1:clamp(after/820)
  const d=seconds*(quiet?.37:1)+rush*.35
  skyway(t,d,rise,quiet)
  aircraft(t,seconds,rise,rush,down,still,quiet)
  clouds(t,d,true)
  const shade=ctx.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'#0214406b');shade.addColorStop(.32,'#07155700')
  shade.addColorStop(.7,'#06195700');shade.addColorStop(1,'#001040c9')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  if(after===null)tape(value,targets)
 }
 return {draw,destroy(){observer.disconnect();sky.onload=plane.onload=cloud.onload=null;last=null}}
}
