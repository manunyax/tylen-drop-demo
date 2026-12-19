// The runway, aircraft and rewards share one coordinate system in metres.
function createPilotScene(canvas){
 const c=canvas.getContext('2d',{alpha:false})
 const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
 const assets=['fjord','skipper','cloud','airstrip'].map(name=>{
  const image=new Image()
  image.src='pilot-'+name+'.webp'
  return image
 })
 const [sky,plane,cloud,strip]=assets
 let w,h,unit,last,sprite=plane,stillKey=''
 // Prefilter the plane on small displays to keep the fine details stable.
 function resize(){
  const ratio=Math.min(2,window.devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  unit=Math.min(w,1.42*h)
  canvas.width=Math.round(w*ratio)
  canvas.height=Math.round(h*ratio)
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  sprite=plane
  while(sprite.width>unit*.84*ratio){
   const next=document.createElement('canvas')
   next.width=sprite.width/2;next.height=sprite.height/2
   next.getContext('2d').drawImage(sprite,0,0,next.width,next.height)
   sprite=next
  }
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
 function scenery(t,meters,quiet){
  const width=Math.max(w*1.35,h*1.6)
  const drift=meters/900
  if(sky.naturalWidth)c.drawImage(sky,-(width-w)*(.18+.64*drift),0,width,h)
  else{
   const gradient=c.createLinearGradient(0,0,0,h)
   gradient.addColorStop(0,'#092577');gradient.addColorStop(.79,'#55ccff');gradient.addColorStop(.8,'#0051a9')
   c.fillStyle=gradient;c.fillRect(0,0,w,h)
  }
  if(cloud.naturalWidth)for(let i=0;i<7;i++){
   const k=i*7%5/5,span=unit*(.25+.28*k)
   const pos=(i/7+.027+t*.006+drift*(.5+.32*k))%1
   const x=w-pos*(w+span),y=h*(.25+k*.45)
   c.globalAlpha=(.28+.28*k)*Math.min(1,pos*8,(1-pos)*8)
   c.drawImage(cloud,x,y-span/4,span,span*2/3)
  }
  c.globalAlpha=1
  if(quiet)return
  // Different scrolling rates give the scattered pieces of sea ice depth.
  for(let i=0;i<27;i++){
   const k=(i*17%27)/27
   const move=meters*unit*(.0007+k*.0034)
   const x=w+unit*.15-((w+unit*.3)*((i*.381)%1)+move+t*unit*.006)%(w+unit*.3)
   const y=h*(.815+.19*k)+Math.sin(i+t*2)*h*.003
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
 function pontoon(near){
  c.save()
  c.translate(near?-.035:.045,near?.356:.296)
  const metal=c.createLinearGradient(0,-.045,0,.052)
  metal.addColorStop(0,'#ffb22f')
  metal.addColorStop(.21,'#fff6b8')
  metal.addColorStop(.36,'#ffcb36')
  metal.addColorStop(.68,'#ed7717')
  metal.addColorStop(.71,'#e1f4ff')
  metal.addColorStop(.8,'#2e77cc')
  metal.addColorStop(1,'#062050')
  c.fillStyle=metal;c.strokeStyle='#0a2b61';c.lineWidth=.007
  c.beginPath()
  c.moveTo(-.306,-.031)
  c.bezierCurveTo(-.43,-.025,-.36,.055,-.205,.052)
  c.lineTo(.215,.052)
  c.bezierCurveTo(.324,.05,.43,-.063,.362,-.053)
  c.bezierCurveTo(.21,-.02,-.1,-.04,-.306,-.031)
  c.fill();c.stroke()
  for(const mount of [-.18,.21]){
   polygon('#11365f',mount-.025,-.032,mount+.025,-.032,mount+.03,.02,mount-.018,.02)
   ellipse(mount,0,.008,.008,'#d7f0ff')
  }
  c.restore()
 }
 function airplane(x,y,size,angle,t,floats){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(size,size)
  if(floats)pontoon(false)
  if(sprite.width)c.drawImage(sprite,-.5,-1/3,1,2/3)
  propeller(t)
  ellipse(.48,.085,.014,.028,'#e1fbff')
  if(floats)pontoon(true)
  c.restore()
 }
 function lettering(text,x,y,size,color,outline){
  c.font='900 '+size+'px Inter, Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.lineJoin='round';c.lineWidth=size*.23;c.strokeStyle=outline
  c.strokeText(text,x,y)
  c.fillStyle=color;c.fillText(text,x,y)
 }
 function token(symbol,x,y,r,t){
  const danger=symbol==='÷2',gold=symbol.startsWith('+')
  const border=danger?'#8b1832':gold?'#9c4811':'#00616d'
  const rim=danger?'#ffd4c5':gold?'#fff5b4':'#c3fff2'
  const fill=c.createLinearGradient(x,y-r,x,y+r)
  fill.addColorStop(0,danger?'#ff8b67':gold?'#fffca4':'#a6ffd4')
  fill.addColorStop(.52,danger?'#fc3642':gold?'#ffc133':'#17e8ac')
  fill.addColorStop(1,danger?'#c20235':gold?'#ed750a':'#008a7e')
  c.save()
  c.shadowBlur=r*.45;c.shadowColor='#02255fa6';c.shadowOffsetY=r*.12
  if(danger){
   polygon('#ff8725',x+r,y-r*.28,x+r*(2.15+.16*Math.sin(t*21)),y,x+r,y+r*.28)
   polygon('#fff7a4',x+r,y-r*.19,x+r*1.8,y,x+r,y+r*.19)
   polygon(border,x,y,x+r*1.25,y-r*1.12,x+r,y,x+r*1.25,y+r*1.12)
   polygon('#f44041',x,y,x+r*1.13,y-r*.98,x+r*.9,y,x+r*1.13,y+r*.98)
   ellipse(x+r,y,r*.2,r*.46,'#b3e4ff')
   ellipse(x-r*.16,y,r*1.4,r*.76,border)
   c.shadowColor='transparent'
   ellipse(x-r*.16,y-r*.05,r*1.35,r*.70,fill)
   ellipse(x-r*.15,y-r*.56,r*.62,r*.06,rim)
   x-=r*.16
  }else{
   ellipse(x,y+r*.06,r,r,border)
   c.shadowColor='transparent'
   ellipse(x,y-r*.035,r,r,rim)
   ellipse(x,y,r*.923,r*.923,fill)
   ellipse(x,y,r*.79,r*.78,border)
   ellipse(x,y+r*.052,r*.76,r*.73,fill)
   ellipse(x-r*.15,y-r*.84,r*.22,r*.05,'#fff')
  }
  lettering(symbol,x,y+r*.06,Math.max(13,r*.89),'#fff',border)
  c.restore()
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
 function draw(stamp,plan,p,value,floats,still,quiet){
  if(!w||!h)return
  last=[stamp,plan,p,value,floats,still,quiet]
  const key=still?[p.t,value,floats,plan?.water].join('/'):''
  if(key&&key===stillKey)return
  stillKey=key
  const time=still||quiet?0:stamp/1000
  const {meters,height,index,t}=p
  const {roll,events,spacing,touch,water,brake}=plan||{}
  const takeoff=plan?ease((t-roll)/1750):0
  const approach=plan?ease((t-touch+1300)/1300):0
  const airborne=takeoff*(1-approach)
  const wet=plan&&water?clamp((t-touch)/brake):0
  const lost=water&&!floats
  const px=unit*.00545,stripSize=unit*.96
  const deck=h*.807
  const base=Math.min(unit*.385,h*.438)
  const size=base*(1-.28*airborne)
  const center=Math.max(base*.62,w*.25)
  const x=center+unit*(plan ? .08*ease(t/2400)+.075*ease((t-touch+1650)/2200) : 0)
  const wheel=floats?.406:.331
  const sea=h*.893
  const high=Math.max(h*.34,h*.214+base*.32+18)
  const cruise=deck-base*.72*wheel
  const atHeight=m=>cruise-(cruise-high)*m/197
  const y=deck+(water?sea-deck:0)*approach-size*wheel-(cruise-high)*height/197
     +(lost?size*.84*ease(wet*1.4):floats&&wet?Math.sin(time*4)*size*.012:0)
  const nose=x+base*.72*.45
  const hit=events?.[index]
  let angle=plan?-.255*Math.sin(clamp((t-roll+190)/2190)*pi):0
  if(hit){
   angle+=Math.max(-.24,Math.min(.3,(hit.height-hit.next)*.004))*Math.sin(clamp((t-hit.at)/spacing)*pi)
   angle+=(lost?.47:.19)*Math.sin(clamp((t-touch+1300)/1300)*pi*(lost?.65:1))
   if(lost)angle+=wet*.55
  }
  scenery(time,meters,quiet||still)
  island(x-stripSize*.225-meters*px,deck,stripSize,time)
  if(plan&&!water)island(x-stripSize*.364+(plan.meters-meters)*px,deck,stripSize,time)
  if(height<45&&!wet){
   c.globalAlpha=clamp(1-height/45)
   ellipse(x,deck+(water?sea-deck:0)*approach,size*.43,size*.036,'#00133778')
   c.globalAlpha=1
  }
  const r=Math.max(15,Math.min(unit*.055,h*.074))
  if(plan)for(const e of events){
   if(t>=e.at)continue
   const tx=nose+(e.meters-meters)*px
   if(tx>w+2*r)break
   token(e.symbol,tx,atHeight(e.height)+base*.06,r,time)
  }
  if(airborne>.5&&!quiet){
   for(let j=0;j<12;j++){
    const u=(t/520+j/12)%1
    ellipse(x-size*(.38+.48*u),y+size*(.105-angle*.63+Math.sin(j*23+time)*.025),
     size*.06,size*.009,'rgba(200,245,255,'+(.55*(1-u))+')')
   }
  }
  c.save()
  if(wet){c.beginPath();c.rect(0,0,w,sea);c.clip()}
  airplane(x,y,size,angle,still?0:stamp/1000,floats)
  c.restore()
  if(wet&&(!lost||wet<1))splash(x,sea,size,wet,still||quiet)
  if(plan&&t<touch-750){
   const label=Math.max(11,Math.min(unit*.045,h*.054,unit*.455/(value.length*.64)))
   const ly=y-size*.375-label*.56
   lettering(value,x,ly,label,'#fff','#05245b')
  }
  if(hit&&t-hit.at<650){
   const k=(t-hit.at)/650,down=hit.symbol==='÷2'
   const color=down?'#ff3448':hit.symbol[0]==='+'?'#ffcd42':'#43ffd8'
   c.globalAlpha=clamp(2-2*k)
   if(!quiet){
    c.strokeStyle=color;c.lineWidth=r*.16*(1-k)
    c.beginPath();c.arc(nose,atHeight(hit.height)+base*.06,r*(1+1.15*k),0,pi*2);c.stroke()
   }
   lettering(hit.symbol,nose+1.6*r,atHeight(hit.height)-r*(.8+k),r*1.18,color,'#092767')
   c.globalAlpha=1
  }
 }
 return {draw,destroy(){
  observer.disconnect()
  for(const image of assets)image.onload=null
  last=null
 }}
}
