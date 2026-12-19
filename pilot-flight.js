// Pilot demo physics. Coordinates use metres and the same clock on every screen.
// A seed fixes the scenery, not the landing. Only overlap changes the flight.
const pilotFlight=(()=>{
 const step=20,roll=1500,rate=.064,runway=166,gravity=31
 const speeds=[.5,1,5,10]
 const clamp=x=>Math.max(0,Math.min(1,x))
 const position=t=>rate*(t<roll?t*t/(2*roll):t-roll/2)
 const elapsed=(s,now)=>s.offset+Math.max(0,now-s.anchor)*speeds[s.speed]
 const finishAt=s=>s.anchor+Math.ceil((plan(s.seed).end-s.offset)/speeds[s.speed])
 const newSeed=()=>1+Math.floor(Math.random()*2147483646)
 function change(x,symbol){
  if(symbol==='÷2')return Math.max(1,Math.round(x/2))
  const n=Number(symbol.slice(1))
  return Math.min(25000,symbol[0]==='+'?x+100*n:x*n)
 }
 function field(seed){
  // Generate the whole sky before the first physics step. The object generator
  // has no access to the current or future position of the aircraft.
  const rand=()=>((seed=seed*48271%2147483647)-1)/2147483646
  const islands=[],objects=[]
  const launch=76+rand()*13
  for(let m=306+rand()*224;m<2600;m+=runway+110+rand()*180)islands.push(m)
  for(let meters=122;meters<1700;meters+=27+rand()*20){
   const shift=rand()*33
   for(let lane=0;lane<5;lane++){
    if(rand()>.47)continue
    const height=12+shift+lane*45+rand()*7
    const r=rand()
    const symbol=r<.53?'÷2':r<.77?'+1':r<.87?'+2':r<.9?'+5':r<.91?'+10':
     r<.97?'×2':r<.988?'×3':r<.996?'×4':'×5'
    objects.push({meters:meters+rand()*6,height,symbol})
   }
  }
  return {islands,objects,launch}
 }
 function simulate({islands,objects,launch}){
  const frames=[],hits=[]
  let height=0,vy=0,pitch=0,x=100,cursor=0,t=0
  for(;;t+=step){
   const meters=position(t)
   if(t>roll){
    const dt=step/1000
    if(t===roll+step)vy=launch
    vy=Math.max(-54,vy-gravity*dt)
    height+=vy*dt
    if(height<=0)break
    // Test the plane's silhouette in world space. A fast display or skipped
    // animation frame can never bypass a collision or apply one twice.
    while(cursor<objects.length&&objects[cursor].meters<meters-30)cursor++
    for(let i=cursor;i<objects.length;i++){
     const item=objects[i],dx=item.meters-meters
     if(dx>30)break
     if(item.at)continue
     const rocket=item.symbol==='÷2'
     const dy=item.height-height
     if((dx/(rocket?26:23))**2+(dy/(rocket?13:15))**2>1)continue
     item.at=t
     x=change(x,item.symbol)
     hits.push({at:t,meters:item.meters,height:item.height,symbol:item.symbol,x})
     // Change vertical momentum only AFTER a collision. Uncollected objects
     // keep moving past the plane, including during a climb or a dive.
     if(rocket)vy=Math.max(-54,Math.min(-16,vy*.55-40))
     else vy=Math.min(Math.sqrt(2*gravity*Math.max(0,210-height)),Math.max(42,vy*.5+37))
    }
   }
   const target=t<=roll?-.24*clamp((t-roll+260)/260):-Math.atan(vy/105)*.55
   pitch+=(target-pitch)*.17
   frames.push({height,pitch,x})
  }
  const touch=t,stop=position(touch)
  const island=islands.find(m=>Math.abs(m-stop)<=runway*.45)
  const water=island===undefined
  const brake=water?1080:Math.min(1140,(island+runway*.47-stop)*2/rate)
  const end=touch+Math.ceil(brake)
  frames.push({height:0,pitch,x})
  return {frames,hits,objects,islands,water,x,roll,touch,end,runway,brake,stop}
 }
 let cached
 function plan(seed){
  if(cached?.seed!==seed)cached={seed,...simulate(field(seed))}
  return cached
 }
 function sample(plan,ms){
  const t=Math.max(0,Math.min(ms,plan.end))
  const {frames,touch,stop,brake,water}=plan
  if(t>=touch){
   const k=clamp((t-touch)/brake)
   const meters=stop+rate*brake*(k-k*k/2)
   const pitch=frames.at(-1).pitch*(1-k)+(water?k*.96:0)
   return {t,meters,height:0,pitch,x:plan.x}
  }
  const i=Math.floor(t/step),a=frames[i],b=frames[i+1],f=t/step-i
  return {t,meters:position(t),x:a.x,height:a.height+(b.height-a.height)*f,pitch:a.pitch+(b.pitch-a.pitch)*f}
 }
 return {speeds,plan,sample,newSeed,elapsed,finishAt,change}
})()
