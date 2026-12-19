// Local, single-tab arctic flight. The route is drawn once, before takeoff.
// The same event timeline drives the aircraft, instruments and final payout.
const pilotGame=(()=>{
 const speeds=[.5,1,2,4],roll=1550,first=3550,spacing=1150,brake=1150,pause=2500
 const cruiseRate=.064 // metres per millisecond
 const symbols=['+1','+2','+5','×2','×3','×5','÷2']
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=x=>'×'+fmt(x/100)
 const cents=n=>Math.round(n*100)/100
 const payout=(bet,x)=>Math.round(Math.round(bet*100)*x/100)/100
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const round=()=>demoAccount.pilot
 const active=()=>demoMode?round():null
 const clamp=t=>Math.max(0,Math.min(1,t))
 const ease=t=>t*t*(3-2*t)
 const duration=n=>first+(n-1)*spacing+2450+brake
 const elapsed=(s,now)=>s.offset+Math.max(0,now-s.anchor)*speeds[s.speed]
 const finishAt=s=>s.anchor+Math.ceil((duration(s.route.length)-s.offset)/speeds[s.speed])
 let bet=5,speed=1,floats=false,result,ui,scene,frame,timer,watchdog,lastFrame
 function change(x,symbol){
  if(symbol==='÷2')return Math.round(x/2)
  const n=Number(symbol.slice(1))
  return symbol[0]==='+'?x+100*n:x*n
 }
 function generate(){
  const route=[],length=5+Math.floor(Math.random()*4)
  let x=100
  for(let i=0;i<length;i++){
   const r=Math.random()
   let token=r<.59?'÷2':r<.82?'+1':r<.91?'+2':r<.92?'+5':r<.98?'×2':r<.995?'×3':'×5'
   // Don't schedule a hit that would display a zero or an oversized multiplier.
   if(x<=25&&token==='÷2')token='+1'
   if(change(x,token)>25000)token='÷2'
   if(i===length-1&&route.every(t=>t!=='÷2'))token='÷2'
   route.push(token)
   x=change(x,token)
  }
  return route
 }
 function flightPlan(s){
  const events=[]
  let x=100,height=100
  for(const [index,symbol] of s.route.entries()){
   const at=first+spacing*index
   x=change(x,symbol)
   const next=symbol==='÷2'?Math.max(28,height*.51):Math.min(197,height*.69+73+Number(symbol[1])*6)
   events.push({at,meters:cruiseRate*(at-roll/2),height,next,symbol,x})
   height=next
  }
  const end=duration(events.length)
  return {events,end,touch:end-brake,roll,spacing,brake,meters:cruiseRate*(end-roll/2-brake/2),water:s.water,floats:s.floats}
 }
 function instruments(plan,ms){
  const {events,touch,end}=plan
  const t=Math.max(0,Math.min(ms,end))
  // Acceleration and braking are integrated so the wheels roll with the strip.
  const slow=Math.max(0,t-touch)
  const meters=cruiseRate*(t<roll?t*t/(2*roll):t-roll/2-slow*slow/(2*brake))
  const index=Math.max(-1,Math.min(events.length-1,Math.floor((t-first)/spacing)))
  const hit=events[index]
  let height=0
  if(!hit)height=100*ease(clamp((t-roll)/(first-roll)))
  else{
   height=hit.height+(hit.next-hit.height)*ease(clamp((t-hit.at)/spacing))
   const descent=clamp((t-touch+1300)/1300)
   height*=1-(plan.water&&!plan.floats?descent*descent:ease(descent))
  }
  return {t,meters,height,index,x:hit?.x??100}
 }
 // Preserve completed two-ticket flights and finish any old session once.
 const oldX=x=>Number.isInteger(x)&&x>=100&&x<=10000
 const oldList=t=>Array.isArray(t)&&[1,2].includes(t.length)&&t.every(b=>b&&validBet(b.bet))
 const oldCost=list=>cents(list.reduce((v,t)=>v+t.bet,0))
 const oldTotal=list=>cents(list.reduce((v,t)=>v+payout(t.bet,t.out),0))
 function validRoute(route){
  if(!Array.isArray(route)||route.length<5||route.length>8)return false
  let x=100
  for(const symbol of route){
   if(!symbols.includes(symbol))return false
   x=change(x,symbol)
   if(x<1||x>25000)return false
  }
  return true
 }
 function validRound(s){
  if(!s)return false
  if(s.tickets)return Number.isSafeInteger(s.start)&&s.start<=Date.now()+60000&&oldX(s.stop)&&
   oldList(s.tickets)&&s.tickets.some(t=>t.out===null)&&s.tickets.every(t=>
    (t.auto===0||oldX(t.auto)&&t.auto>100&&t.auto<10000)&&(t.out===null||oldX(t.out)&&t.out<s.stop))
  return validBet(s.bet)&&typeof s.floats==='boolean'&&typeof s.water==='boolean'&&
   Number.isSafeInteger(s.anchor)&&s.anchor<=Date.now()+60000&&Number.isInteger(s.speed)&&!!speeds[s.speed]&&
   validRoute(s.route)&&Number.isFinite(s.offset)&&s.offset>=0&&s.offset<=duration(s.route.length)
 }
 function validHistory(row){
  if(row.tickets)return oldList(row.tickets)&&row.tickets.every(t=>t.out===0||oldX(t.out))&&
   row.cost===oldCost(row.tickets)&&row.payout===oldTotal(row.tickets)
  return validBet(row.bet)&&typeof row.water==='boolean'&&typeof row.floats==='boolean'&&
   row.cost===cents(row.bet*(row.floats?2:1))&&Number.isInteger(row.x)&&row.x>0&&row.x<=25000&&
   row.payout===(row.water&&!row.floats?0:payout(row.bet,row.x))
 }
 function landing(s){
  return !s.water?'Посадка на остров':s.floats?'Посадка на воду':'Падение в воду'
 }
 function history(row,time,price){
  const entry=(label,info,value)=>`<li><img class="art" src="pilot-plane.webp" alt="">
   <div>${label}<small>${info}</small></div>${price(value)}</li>`
  const lines=row.tickets?row.tickets.map(t=>entry(t.out?'Забрал при '+times(t.out):'Самолёт улетел',
   'Ставка '+fmt(t.bet)+' GRAM',payout(t.bet,t.out))).join(''):
   entry(landing(row),times(row.x)+(row.floats?' · С поплавками':''),row.payout)
  return `<li><div class="history-case"><img src="arctic-pilot.webp" alt=""><div>Пилот<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Всего поставлено</small>${price(row.cost)}</div></div><ul>${lines}</ul></li>`
 }
 function retire(s,now){
  // Already credited tickets are never paid twice. Return any still-open
  // manual stake since the new flight no longer has a cash-out control.
  for(const t of s.tickets){
   if(t.out!==null)continue
   const goal=t.auto&&t.auto<s.stop?t.auto:s.stop
   const due=s.start+Math.ceil(6200*Math.log(goal/100))
   t.out=now<due?100:goal===s.stop?0:goal
   demoAccount.balance=money(demoAccount.balance+payout(t.bet,t.out))
  }
  delete demoAccount.pilot
  saveHistory({style:'pilot',tickets:s.tickets,at:now,ids:[],cost:oldCost(s.tickets),payout:oldTotal(s.tickets)},true)
  saveAccount(true)
 }
 function advance(now){
  if(result&&now>=result.at+pause)result=null
  const s=round()
  if(!s||now<finishAt(s))return
  clearTimeout(timer)
  const at=finishAt(s),x=s.route.reduce(change,100)
  const {bet,floats,water}=s,cost=cents(bet*(floats?2:1)),value=water&&!floats?0:payout(bet,x)
  delete demoAccount.pilot
  demoAccount.balance=money(demoAccount.balance+value)
  result=now<at+pause?{...s,x,at,cost,value}:null
  saveHistory({style:'pilot',at,cost,bet,floats,water,x,payout:value,ids:[]},true)
  saveAccount(true)
  $('[data-act="pilot"] .home-label small')?.remove()
  if(tab===4&&demoMode&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
  if(ui&&demoMode&&!document.hidden)haptic(true)
 }
 function resume(){
  clearTimeout(timer)
  const now=Date.now()
  if(round()?.tickets)return retire(round(),now)
  advance(now)
  if(round())timer=setTimeout(resume,Math.max(1,finishAt(round())-now+1))
 }
 function cost(){return cents(bet*(floats?2:1))}
 function state(){
  if(active())return 'flying'
  if(!demoMode||account().balance<1)return 'fund'
  if(!validBet(bet))return 'amount'
  if(cost()>account().balance)return 'short'
  return 'bet'
 }
 function launch(now){
  if(state()!=='bet'||round()||result)return
  const water=Math.random()<.5,route=generate()
  demoAccount.balance=money(demoAccount.balance-cost())
  demoAccount.pilot={anchor:now,offset:motionPref.off?duration(route.length):0,speed,bet,floats,water,route}
  saveAccount(true)
  resume()
 }
 function setSpeed(i){
  if(!speeds[i])return
  if(i===speed){ui.track.style.setProperty('--pos',i*100+'%');return}
  const now=Date.now()
  advance(now)
  speed=i
  const s=active()
  if(s){
   s.offset=elapsed(s,now)
   s.anchor=now;s.speed=i
   saveAccount(true)
   resume()
  }
  paint(now)
 }

 const iconGram=()=>$('#fund svg').outerHTML
 const amount=n=>String(n).replace('.',',')
 function view(){
  const s=active()
  if(s){bet=s.bet;speed=s.speed;floats=s.floats}
  return `<section class="ice-game polar-game pilot-game" aria-label="Пилот">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>ПИЛОТ</h1>
    <button data-act="air:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky">
    <canvas aria-hidden="true"></canvas>
    <div class="air-stats">
     <div>Высота<strong id="air-height"></strong></div>
     <div>Дистанция<strong id="air-distance"></strong></div>
     <div>Множитель<strong id="air-mult"></strong></div>
    </div>
    <div class="air-result" role="status"></div>
   </div></div>
   <div class="ice-desk polar-controls pilot-controls">
    <div class="launch-caption">Ставка<small id="air-balance"></small></div>
    <div class="ice-stakes">
     <label>${iconGram()}<input class="air-bet" type="text" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Ставка в GRAM" value="${amount(bet)}"><span>GRAM</span></label>
     <button data-act="air:half" aria-label="Половина ставки">½</button>
     ${btn('air:add','+1')+btn('air:plus','+5')+btn('air:max','Макс')}
    </div>
    <div class="ice-choices"><span>Скорость</span><div class="ice-track" role="group" aria-label="Скорость полёта" style="--slots:4">
     ${speeds.map((n,i)=>btn('air:speed'+i,fmt(n)+'×')).join('')}
    </div></div>
    <button class="air-floats" role="switch" data-act="air:floats">
     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="#fff9e6" stroke-width="6"/>
      <circle cx="12" cy="12" r="8" stroke="#ff7141" stroke-width="6" stroke-dasharray="6.28 6.28" stroke-dashoffset="3.14"/>
      <circle cx="12" cy="12" r="10.5" stroke="#ffce77"/><circle cx="12" cy="12" r="5.5" stroke="#9e501d" stroke-opacity=".4"/>
     </svg>
     Посадка на воду<small></small><span class="switch"></span>
    </button>
    <button class="primary ice-action" id="launch-action" data-act="air:launch"></button>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Пилота»',`<div class="flight-rules">
   <p>Поставь от 1 до 2 000 GRAM и нажми «Взлететь». Самолёт пролетит маршрут сам. Скорость можно менять в пути, результат от неё не зависит.</p>
   <p>Стартовый множитель равен ×1. Золотые жетоны прибавляют к нему число, зелёные умножают. Красная ракета делит множитель пополам и снижает высоту.</p>
   <p>На острове получишь ставку, умноженную на итоговый коэффициент. При падении в воду ставка сгорает. В демо оба исхода равновероятны.</p>
   <p>«Посадка на воду» добавляет поплавки за ещё одну ставку. Тогда выплата будет и на воде. Она считается от одной ставки и может быть меньше общей суммы списания.</p>
   <small>Демо с тестовыми коэффициентами. Полёт продолжается при переходе в другой раздел.</small>
   ${btn('air:close','Понятно','primary')}</div>`)
 }
 function limit(){
  return Math.min(2000,Math.floor(demoAccount.balance*100/(floats?2:1)+.00001)/100)
 }
 function mount(){
  resume()
  const root=$('.pilot-game')
  ui={root,track:root.querySelector('.ice-track'),bet:$('.air-bet'),toggle:$('.air-floats'),
   fields:root.querySelectorAll('.ice-stakes :is(input,button),.air-floats'),max:root.querySelector('[data-act="air:max"]'),
   note:root.querySelector('.launch-note'),launch:$('#launch-action'),balance:$('#air-balance'),
   height:$('#air-height'),distance:$('#air-distance'),x:$('#air-mult'),receipt:$('.air-result')}
  bindLens(ui.track,()=>speed,setSpeed)
  ui.bet.onfocus=e=>e.target.select()
  ui.bet.onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  ui.bet.oninput=e=>{
   const v=e.target.value
   bet=/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(v)?Number(v.replace(',','.')):0
   paint(Date.now())
  }
  ui.launch.onkeydown=e=>{if(e.repeat)e.preventDefault()}
  scene=createPilotScene(root.querySelector('canvas'))
  lastFrame=-Infinity
  tick(performance.now())
  watchdog=setInterval(()=>{
   const now=performance.now()
   if(!document.hidden&&now-lastFrame>110)draw(now)
  },100)
 }
 function unmount(){
  if(!ui)return
  cancelAnimationFrame(frame)
  clearInterval(watchdog)
  scene.destroy()
  scene=ui=null
 }
 function controls(status,end,stage){
  const locked=status==='flying'||!!end
  ui.root.dataset.phase=end?'gone':locked?'flying':'ready'
  ui.root.dataset.result=!end?'':!end.value?'lost':end.value<end.cost?'partial':'won'
  ui.receipt.innerHTML=end?`${landing(end)}<b>${end.value?'Выплата '+fmt(end.value):'−'+fmt(end.cost)} GRAM</b>`:''
  ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
  ui.fields.forEach(el=>el.disabled=locked)
  ui.max.disabled=locked||!demoMode||limit()<1
  ui.bet.classList.toggle('ice-long',ui.bet.value.length>5)
  ui.bet.setAttribute('aria-invalid',!validBet(bet)||status==='short')
  ui.toggle.classList.toggle('on',floats)
  ui.toggle.setAttribute('aria-checked',floats)
  ui.toggle.querySelector('small').textContent=validBet(bet)?'+'+fmt(bet)+' GRAM':''
  if(!ui.track.classList.contains('pressed'))ui.track.style.setProperty('--pos',speed*100+'%')
  Array.from(ui.track.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===speed))
  const labels={bet:'Взлететь',fund:'Пополнить баланс',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM',flying:stage}
  ui.launch.dataset.state=end?'ended':status
  ui.launch.disabled=locked||!['bet','fund'].includes(status)
  ui.launch.textContent=end?'Рейс завершён':labels[status]
  if(!end&&status==='bet')ui.launch.insertAdjacentHTML('beforeend','<span>'+iconGram()+fmt(cost())+' GRAM</span>')
  ui.note.textContent=!demoMode?'':floats&&validBet(bet)?'Демо · Выплата по ставке '+fmt(bet)+' GRAM':'Демо · Тестовые коэффициенты'
 }
 function paint(now){
  const s=active(),end=demoMode&&result,source=s||end
  if(ui.source!==source){
   ui.source=source
   ui.plan=source?flightPlan(source):null
  }
  const plan=ui.plan
  const p=plan?instruments(plan,s?elapsed(s,now):plan.end):{t:0,height:0,meters:0,index:-1,x:100}
  const stage=!s?'':p.t<roll?'Разгон':p.t<first?'Набор высоты':p.t<plan.touch-1300?'В полёте':'Посадка'
  const key=[stage,s?.anchor,end?.at,demoMode,account().balance,bet,ui.bet.value.length,speed,floats].join(':')
  if(ui.key!==key){
   ui.key=key
   controls(state(),end,stage)
  }
  const meters=Math.round(p.meters),height=Math.round(p.height)
  if(ui.meters!==meters)ui.distance.textContent=(ui.meters=meters)+' м'
  if(ui.alt!==height)ui.height.textContent=(ui.alt=height)+' м'
  if(ui.mult!==p.x||ui.stake!==bet){
   ui.stake=bet
   ui.mult=p.x
   ui.x.textContent=times(p.x)
   ui.value=validBet(bet)?fmt(payout(bet,p.x))+' GRAM':''
  }
  return p
 }
 function draw(stamp){
  lastFrame=stamp
  const now=Date.now()
  advance(now)
  const point=paint(now)
  scene.draw(stamp,ui.plan,point,ui.value,floats,motionPref.off,reduced.matches)
 }
 function tick(stamp){
  if(!ui)return
  frame=requestAnimationFrame(tick)
  if(stamp-lastFrame>=(motionPref.off?90:active()?15:32))draw(stamp)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  const now=Date.now()
  advance(now)
  if(v.startsWith('speed'))return setSpeed(Number(v.at(-1)))
  if(active()||demoMode&&result)return
  if(v==='launch'){
   if(state()==='fund')return openTopUp()
   launch(now)
  }else if(v==='floats')floats=!floats
  else{
   if(v==='max'&&demoMode&&limit()>=1)bet=limit()
   else if(v==='half')bet/=2
   else if(v==='add'||v==='plus')bet+=v==='add'?1:5
   else return
   bet=Math.min(2000,Math.max(1,cents(bet)))
   ui.bet.value=amount(bet)
  }
  paint(now)
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history}
})()
