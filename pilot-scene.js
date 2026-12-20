// The runway, aircraft and rewards share one coordinate system in metres.
function createPilotScene(canvas){
 const c=canvas.getContext('2d',{alpha:false})
 const lossInk=getComputedStyle(canvas).getPropertyValue('--loss-ink').trim()
 const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
 const assets=['fjord','skipper','cloud','airstrip','pickups'].map(name=>{
  const image=new Image()
  image.src='pilot-'+name+'.webp'
  return image
 })
 const [sky,plane,cloud,strip,icons]=assets
 let w,h,unit,last,sprite,smallPlane,atlas,stillKey=''
 // Prefilter the sprites for WebViews which downsample with only four taps.
 function scaled(image,width){
  while(image.width>2*width){
   const next=document.createElement('canvas')
   next.width=image.width/2;next.height=image.height/2
   next.getContext('2d').drawImage(image,0,0,next.width,next.height)
   image=next
  }
  return image
 }
 function resize(){
  const ratio=Math.min(2,window.devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  unit=Math.min(w,1.42*h)
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  sprite=scaled(plane,unit*.39*ratio)
  smallPlane=scaled(sprite,unit*.20*ratio)
  atlas=scaled(icons,Math.max(108,unit*.285*ratio))
  stillKey=''
  if(last)draw(...last)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 for(const image of assets)image.onload=resize
 resize()
 function ellipse(x,y,rx,ry,fill){
  c.fillStyle=fill
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,pi*2)
  c.fill()
 }
 function polygon(color,...coords){
  c.fillStyle=color
  c.beginPath()
  c.moveTo(coords[0],coords[1])
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath()
  c.fill()
 }
 function scenery(t,meters,quiet,scroll){
  const horizon=h+scroll
  const width=Math.max(w*1.35,h*1.6)
  const drift=meters/2260
  if(sky.naturalWidth)c.drawImage(sky,-(width-w)*(.18+.64*drift),0,width,horizon)
  else{
   const gradient=c.createLinearGradient(0,0,0,h)
   gradient.addColorStop(0,'#092577');gradient.addColorStop(.79,'#55ccff');gradient.addColorStop(.8,'#0051a9')
   c.fillStyle=gradient;c.fillRect(0,0,w,h)
  }
  if(cloud.naturalWidth)for(let i=0;i<7;i++){
   const k=i*7%5/5,span=unit*(.25+.28*k)
   const pos=(i/7+.027+t*.006+drift*(.5+.32*k))%1
   const x=w-pos*(w+span),y=h*(.25+k*.45)+scroll*.48
   c.globalAlpha=(.28+.28*k)*Math.min(1,pos*8,(1-pos)*8)
   c.drawImage(cloud,x,y-span/4,span,span*2/3)
  }
  c.globalAlpha=1
  if(quiet||scroll>h*.25)return
  // Different scrolling rates give the scattered pieces of sea ice depth.
  for(let i=0;i<27;i++){
   const k=(i*17%27)/27
   const move=meters*unit*(.0007+k*.0034)
   const x=w+unit*.15-((w+unit*.3)*((i*.381)%1)+move+t*unit*.006)%(w+unit*.3)
   const y=horizon*(.815+.19*k)+Math.sin(i+t*2)*h*.003
   const len=unit*(.015+.05*k)*(1+.4*Math.sin(i*3))
   if(i%4){
    ellipse(x,y,len,unit*.0014,'#a6f6ff72')
   }else{
    polygon('#217cd5',x-len,y,x+len,y,x+len*.75,y+len*.14,x-len*.65,y+len*.18)
    polygon('#c1f4ff',x-len,y,x-len*.55,y-len*.08,x+len*.5,y-len*.12,x+len,y,x-len*.5,y+len*.04)
   }
  }
 }
 function island(x,deck,size,t){
  if(x>w||x+size<0||!strip.naturalWidth)return
  const top=deck-size*.258
  c.drawImage(strip,x,top,size,size*.5)
  ellipse(x+size*.755,top+size*.085,size*.011,size*.011,'rgba(255,235,174,'+(.45+.44*Math.sin(t*5))+')')
 }
 function propeller(t){
  c.save()
  c.translate(.472,.085)
  c.scale(.18,1)
  c.fillStyle='#bcf5ff24'
  ellipse(0,0,.233,.233,'#b3f1ff22')
  c.rotate(t*22)
  for(let j=0;j<2;j++){
   c.rotate(pi)
   ellipse(0,.122,.034,.116,'#071e5d')
   ellipse(-.01,.12,.02,.111,'#9bcaef')
   ellipse(-.002,.214,.026,.023,'#ffb631')
  }
  c.restore()
 }
 function airplane(x,y,size,angle,t){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(size,size)
  const texture=size<unit*.235?smallPlane:sprite
  if(texture.width)c.drawImage(texture,-.5,-1/3,1,2/3)
  propeller(t)
  ellipse(.48,.085,.014,.028,'#e1fbff')
  c.restore()
 }
 function lettering(text,x,y,size,color,outline){
  c.font='900 '+size+'px Inter, Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.lineJoin='round';c.lineWidth=size*.23;c.strokeStyle=outline
  c.strokeText(text,x,y)
  c.fillStyle=color;c.fillText(text,x,y)
 }
 // One transparent atlas. Draw type separately so the small numbers stay crisp.
 function token(symbol,x,y,r){
  const rocket=symbol==='÷2',coin=symbol.startsWith('+')
  if(atlas.width){
   const k=atlas.width/768
   if(rocket)c.drawImage(atlas,55*k,0,690*k,232*k,x-1.6*r,y-.58*r,3.54*r,1.19*r)
   else if(coin)c.drawImage(atlas,57*k,237*k,266*k,264*k,x-r,y-r,2*r,2*r)
   else c.drawImage(atlas,434*k,238*k,281*k,256*k,x-r*1.14,y-r,2.28*r,2.08*r)
  }else if(rocket){
   lettering(symbol,x,y,r,'#fff','#b51a38')
   return
  }else ellipse(x,y,r,r,coin?'#ffc42e':'#08788c')
  if(rocket)return
  const size=Math.max(11,r*(symbol.length===3 ? .73 : .91))
  c.font='900 '+size+'px Inter, Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=coin?'#713101':'#dfffff'
  c.fillText(symbol,x,y+size*.055,r*1.6)
 }
 function splash(x,y,size,wet,skip){
  if(skip)return
  ellipse(x,y,size*.58,size*.032,'#59e3ff')
  ellipse(x-size*.055,y,size*.5,size*.013,'#edfdff')
  for(let i=0;i<30;i++){
   const k=(i*.382)%1,side=i%2?1:-1
   const age=clamp(wet*1.7-k*.69)
   const height=age*(1-age)*4
   if(height<=0)continue
   const px=x+side*size*(.16+age*(.15+k*.55))
   const py=y-height*size*(.08+.5*k)
   ellipse(px,py,size*.025,size*(.027+.026*k),i%3?'#daffff':'#55e4ff')
  }
 }
 function draw(stamp,plan,p,value,still,quiet){
  if(!w||!h)return
  last=[stamp,plan,p,value,still,quiet]
  const key=still?[p.t,value,plan?.seed].join('/'):''
  if(key&&key===stillKey)return
  stillKey=key
  const time=still||quiet?0:stamp/1000
  const {meters,height,t}=p
  const {touch,water,brake,objects,hits,islands}=plan||{}
  const wet=water?clamp((t-touch)/brake):0
  const base=Math.min(unit*.385,h*.438)
  const px=unit*.00545,stripSize=(plan?.runway??166)*px
  // Pull the camera back once on departure. Keep this scale through touchdown.
  const airborne=plan?ease((t-plan.roll)/820):0
  const flightSize=unit*.193
  const size=base+(flightSize-base)*airborne
  const x=Math.max(base*.62,w*.25)+unit*.063*ease(t/2180)
  const angle=(p.pitch||0)*(plan&&!water&&t>touch-350?ease((touch-t)/350):1)
  // Track altitude with a soft camera. The plane and every object use the
  // same projection, so neither the framing nor the scale can steer a pickup.
  const sea=h*.858
  const deck=h*.807
  const climb=px*height
  const range=deck-flightSize*.331-h*.416
  const scroll=climb-range*Math.tanh(climb/range)
  const ground=deck+scroll
  const y=ground-size*.331-climb+(water?(sea-deck)*ease(wet*3.2)+size*.93*ease(wet*1.36):0)
  const r=Math.max(13,Math.min(unit*.044,h*.063))
  const drawX=m=>x+(m-meters)*px
  const drawY=a=>ground-flightSize*.331-a*px+unit*.011
  const camera=h*.405*(1-Math.exp(-scroll/h*2.7))
  scenery(time,meters,quiet||still,camera)
  island(x-meters*px-stripSize*.223,ground,stripSize,time)
  if(plan)for(const m of islands)island(drawX(m)-stripSize/2,ground,stripSize,time)
  if(height<45&&!wet){
   c.globalAlpha=clamp(1-height/45)
   ellipse(x,ground,size*.405,size*.031,'#00133778')
   c.globalAlpha=1
  }
  const label=Math.max(11,Math.min(unit*.039,h*.046,unit*.435/(value.length*.64)))
  const lx=x-size*.13
  const ly=y-size*.395-label*.72
  if(plan&&t<touch+240){
   const fade=clamp((t-plan.roll)/550)*clamp(1-(t-touch)/240)
   for(const item of objects){
    if(item.at&&t>=item.at)continue
    const ix=drawX(item.meters),iy=drawY(item.height)
    if(ix>w+2*r)break
    if(ix<-2*r||iy<h*.14||iy>h+r)continue
    // Keep the amount legible while objects pass behind it.
    const overlap=clamp(1.7-Math.abs(iy-ly)/r)*clamp(1.5-(Math.abs(ix-lx)-label*value.length*.25)/r)
    c.globalAlpha=fade*clamp((iy/h-.15)*13)*(1-overlap*.44)
    token(item.symbol,ix,iy,r)
   }
   c.globalAlpha=1
  }
  if(airborne>.3&&!quiet&&t<touch){
   let i=hits.length-1
   while(i>=0&&hits[i].at>t)i--
   const smoke=hits[i]?.symbol==='÷2'&&t-hits[i].at<850
   c.beginPath()
   for(let j=0;j<=18;j++){
    const u=j/18,past=pilotFlight.sample(plan,Math.max(plan.roll,t-u*660))
    const tx=drawX(past.meters)-size*.38,ty=drawY(past.height)-Math.sin(past.pitch)*size*.38
    if(smoke){
     const radius=size*(.047+.056*u)
     c.globalAlpha=(1-u)*airborne*.42
     ellipse(tx,ty+r*.17*Math.sin(10*u+time*11),radius,radius,'#25334d')
    }else c.lineTo(tx,ty)
   }
   if(!smoke){
    const trail=c.createLinearGradient(x-size*.38,0,x-size*1.54,0)
    trail.addColorStop(0,'#e1ffffc9');trail.addColorStop(1,'#e1ffff00')
    c.lineWidth=Math.max(1.6,size*.027);c.strokeStyle=trail
    c.globalAlpha=airborne;c.stroke()
   }
   c.globalAlpha=1
  }
  c.save()
  if(wet){c.beginPath();c.rect(0,0,w,sea);c.clip()}
  airplane(x,y,size,angle,still?0:stamp/1000)
  c.restore()
  if(wet&&wet<1)splash(x,sea,size,wet,still||quiet)
  if(!plan||t>=touch)return
  lettering(value,lx,ly,label,p.x<100?lossInk:'#fff',p.x<100?'#430820':'#05245b')
  let row=0
  for(let i=hits.length-1;i>=0;i--){
   const hit=hits[i],k=(t-hit.at)/690
   if(k<0)continue
   if(k>1||row>=2)break
   const down=hit.symbol==='÷2',color=down?'#ff7970':hit.symbol[0]==='+'?'#b4ffce':'#70ffdc'
   c.globalAlpha=clamp(2-2*k)
   if(!quiet&&k<.42){
    const ix=drawX(hit.meters),iy=drawY(hit.height)
    const pulse=r*(.5+k*3)
    c.save()
    c.globalAlpha=1-k/.42
    const glow=c.createRadialGradient(ix,iy,0,ix,iy,pulse)
    glow.addColorStop(0,'#fff');glow.addColorStop(.33,color);glow.addColorStop(1,color+'00')
    ellipse(ix,iy,pulse,pulse,glow)
    c.restore()
   }
   lettering(hit.symbol,lx,ly-label*(1.34+.5*k+row*1.22),label*1.13,color,'#092767')
   c.globalAlpha=1
   row++
  }
 }
 return {draw,destroy(){
  observer.disconnect()
  for(const image of assets)image.onload=null
  last=null
 }}
}
