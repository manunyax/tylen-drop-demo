// Check a short run of foreground frames, never a single load/resize spike.
let samplingFrames=false,slowFrameMs=0
function checkPaintBudget(){
 const root=document.documentElement
 if(samplingFrames)return
 samplingFrames=true
 let last,count=0,smooth=0
 const gaps=[]
 function sample(now){
  if(document.hidden||count++>=20){samplingFrames=false;return}
  if(last!==undefined)gaps.push(now-last)
  if(gaps.length===5){
   // Some WebViews deliver two callbacks together after a delayed paint.
   slowFrameMs=gaps.slice().sort((a,b)=>a-b)[2]
   if(slowFrameMs>70)root.classList.add('light-paint')
   smooth=slowFrameMs<25?smooth+1:0
   if(smooth===10)root.classList.remove('light-paint')
   gaps.shift()
  }
  last=now
  requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample)
}

// Scenes and scrolling use the display clock. Game state and rewards keep their own clocks.
function startSceneLoop(draw,active=()=>false){
 let frame,watchdog,lastSignal,next,period,lastPaint=-Infinity,stopped=false
 function paint(now){
  if(now<=lastPaint)return
  const interval=1000/(active()?60:30)
  // Carry fractional frames across paints, including 90, 120 and 144 Hz displays.
  if(interval!==period||now-next>=interval)next=now
  if(now+1<next)return
  period=interval
  lastPaint=now
  next+=interval
  draw(now)
 }
 function tick(stamp){
  if(stopped||document.hidden)return
  frame=requestAnimationFrame(tick)
  lastSignal=performance.now()
  paint(stamp)
 }
 function pause(){
  cancelAnimationFrame(frame)
  clearInterval(watchdog)
 }
 function sync(){
  pause()
  if(stopped||document.hidden)return
  period=0
  tick(performance.now())
  // Only draw from the timer when a visible WebView has stopped delivering frames.
  if(stopped)return
  watchdog=setInterval(()=>{
   const now=performance.now()
   if(!stopped&&!document.hidden&&now-lastSignal>40)paint(now)
  },1000/30)
 }
 document.addEventListener('visibilitychange',sync)
 sync()
 return ()=>{
  stopped=true
  pause()
  document.removeEventListener('visibilitychange',sync)
 }
}
