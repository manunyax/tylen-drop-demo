// Pilot demo physics. Coordinates use metres and the same clock on every screen.
// A seed fixes the scenery, not the landing. Only overlap changes the flight.
const pilotFlight=(()=>{
 const step=20,roll=1500,rate=.064,runway=166,gravity=23
 const version=5,courseCount=20000
 const speeds=[.5,1,5,10]
 const clamp=x=>Math.max(0,Math.min(1,x))
 const position=t=>rate*(t<roll?t*t/(2*roll):t-roll/2)
 const elapsed=(s,now)=>s.offset+Math.max(0,now-s.anchor)*speeds[s.speed]
 const finishAt=s=>s.anchor+Math.ceil((plan(s.seed,s.version??1).end-s.offset)/speeds[s.speed])
 const courseSeed=i=>1+((i+1)*104729)%2147483646
 const newSeed=()=>courseSeed(gameMath.index(courseCount))
 function change(x,symbol,revision=version){
  if(symbol==='÷2')return Math.max(1,Math.round(x/2))
  const n=Number(symbol.slice(1))
  return Math.min(revision<3?25000:5000,symbol[0]==='+'?x+100*n:x*n)
 }
 function field(seed,revision){
  const legacy=revision===1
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
    const symbol=revision>=4?
     (r<(revision===4?.6883:.6884)?'÷2':r<.85?'+1':r<.865?'+2':r<(revision===4?.885:.882)?'+5':r<.947?'+10':
      r<.958?'×2':r<.97?'×3':r<.982?'×4':'×5'):
     revision===3?
     (r<.508?'÷2':r<.84?'+1':r<.92?'+2':r<.93?'+5':r<.935?'+10':
      r<.985?'×2':r<.994?'×3':r<.998?'×4':'×5'):
     r<.53?'÷2':r<.77?'+1':r<.87?'+2':r<.9?'+5':r<.91?'+10':
     r<.97?'×2':r<.988?'×3':r<.996?'×4':'×5'
    objects.push({meters:meters+rand()*6,height,symbol})
   }
  }
  if(!legacy){
   // Low passes over open water. Leave the runway and other items clear.
   const low=objects.filter(o=>o.height<32)
   for(let meters=152;meters<1900;meters+=32+rand()*12){
    if(islands.some(m=>Math.abs(meters-m)<runway/2+8))continue
    const height=2+rand()*7
    if(low.some(o=>Math.abs(o.meters-meters)<30&&o.height-height<21))continue
    const symbol=rand()<.5?'÷2':rand()<.75?'+1':'+2'
    objects.push({meters,height,symbol})
   }
   objects.sort((a,b)=>a.meters-b.meters)
  }
  return {islands,objects,launch,legacy,revision}
 }
 function simulate({islands,objects,launch,legacy,revision}){
  const frames=[],hits=[]
  const dt=step/1000
  let height=0,vy=0,impulse=0,pitch=0,x=100,cursor=0,t=0
  for(;;t+=step){
   const meters=position(t)
   if(t>roll){
    if(legacy){
     // Preserve the original outcome for flights already underway at update.
     if(t===roll+step)vy=launch
     vy=Math.max(-54,vy-31*dt)
    }else{
     // Ease into a climb, then let air resistance turn the dive into a glide.
     // Apply each impulse over several steps instead of reversing instantly.
     if(t===roll+step)impulse=launch
     const lift=impulse*(1-Math.exp(-dt/.115))
     impulse-=lift
     const drag=vy*Math.abs(vy)*(vy>0?.0021:.0108)
     vy+=lift-(gravity+drag)*dt
    }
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
     x=change(x,item.symbol,revision)
     hits.push({at:t,meters:item.meters,height:item.height,symbol:item.symbol,x})
     // Change vertical momentum only AFTER a collision. Uncollected objects
     // keep moving past the plane, including during a climb or a dive.
     if(legacy){
      vy=rocket?Math.max(-54,Math.min(-16,vy*.55-40)):
       Math.min(Math.sqrt(62*Math.max(0,210-height)),Math.max(42,vy*.5+37))
     }else{
      const climb=Math.min(56,Math.sqrt(2*gravity*Math.max(0,215-height)))
      const speed=rocket?Math.max(-53,Math.min(-19,vy*.47-36)):
       Math.min(climb,Math.max(39,vy*.46+34))
      impulse=speed-vy
     }
    }
   }
   const target=t<=roll?-.19*clamp((t-roll+290)/290):-Math.atan((vy+impulse*.44)/82)*.62
   pitch+=(target-pitch)*.13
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
 function plan(seed,revision=version){
  if(cached?.seed!==seed||cached.version!==revision)cached={seed,version:revision,...simulate(field(seed,revision))}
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
 return {speeds,plan,sample,courseCount,courseSeed,newSeed,elapsed,finishAt,change,version}
})()
