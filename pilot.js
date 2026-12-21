// The saved seed reproduces the same course after a reload or speed change.
function createPilotGame(wallet){
 const demo=wallet===demoAccount
 const funded=()=>demo||wallet.funded
 const {speeds,plan:flightPlan,sample:instruments,newSeed,elapsed,finishAt,change}=pilotFlight
 const pause=1100
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=x=>'×'+fmt(x/100)
 const cents=n=>Math.round(n*100)/100
 const payout=(bet,x)=>Math.round(Math.round(bet*100)*x/100)/100
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const round=()=>wallet.pilot
 const active=()=>round()
 let bet=5,speed=1,result,ui,scene,stopLoop,timer
 // Preserve completed two-ticket flights and finish any old session once.
 const oldX=x=>Number.isInteger(x)&&x>=100&&x<=10000
 const oldList=t=>Array.isArray(t)&&[1,2].includes(t.length)&&t.every(b=>b&&validBet(b.bet))
 const oldCost=list=>cents(list.reduce((v,t)=>v+t.bet,0))
 const oldTotal=list=>cents(list.reduce((v,t)=>v+payout(t.bet,t.out),0))
 function validRoute(route){
  const legacy=['+1','+2','+5','×2','×3','×5','÷2']
  return Array.isArray(route)&&route.length>=5&&route.length<=8&&route.every(t=>legacy.includes(t))
 }
 function validRound(s){
  if(!s)return false
  if(s.tickets)return Number.isSafeInteger(s.start)&&s.start<=Date.now()+60000&&oldX(s.stop)&&
   oldList(s.tickets)&&s.tickets.some(t=>t.out===null)&&s.tickets.every(t=>
    (t.auto===0||oldX(t.auto)&&t.auto>100&&t.auto<10000)&&(t.out===null||oldX(t.out)&&t.out<s.stop))
  if(!validBet(s.bet)||!Number.isSafeInteger(s.anchor)||s.anchor>Date.now()+60000||
   !Number.isInteger(s.speed)||!speeds[s.speed]||!Number.isFinite(s.offset)||s.offset<0)return false
  if(s.route)return validRoute(s.route)&&typeof s.floats==='boolean'&&typeof s.water==='boolean'
  return Number.isInteger(s.seed)&&s.seed>0&&s.seed<2147483647&&
   [1,2,3,4,pilotFlight.version].includes(s.version??1)&&s.offset<=flightPlan(s.seed,s.version??1).end
 }
 function validHistory(row){
  if(row.tickets)return oldList(row.tickets)&&row.tickets.every(t=>t.out===0||oldX(t.out))&&
   row.cost===oldCost(row.tickets)&&row.payout===oldTotal(row.tickets)
  return validBet(row.bet)&&typeof row.water==='boolean'&&(row.floats===undefined||typeof row.floats==='boolean')&&
   row.cost===cents(row.bet*(row.floats?2:1))&&Number.isInteger(row.x)&&row.x>0&&row.x<=25000&&
   row.payout===(row.water&&!row.floats?0:payout(row.bet,row.x))
 }
 function landing(s){
  return !s.water?'Посадка на остров':s.floats?'Рейс с поплавками':'Падение в воду'
 }
 function history(row,time,price){
  const entry=(label,info,value)=>`<li><img class="art" src="pilot-plane.webp" alt="">
   <div>${label}<small>${info}</small></div>${price(value)}</li>`
  const lines=row.tickets?row.tickets.map(t=>entry(t.out?'Забрал при '+times(t.out):'Самолёт улетел',
   'Ставка '+fmt(t.bet)+' GRAM',payout(t.bet,t.out))).join(''):
   entry(landing(row),times(row.x),row.payout)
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
   wallet.balance=money(wallet.balance+payout(t.bet,t.out))
  }
  delete wallet.pilot
  recordRound({style:'pilot',tickets:s.tickets,at:now,ids:[],cost:oldCost(s.tickets),payout:oldTotal(s.tickets)},demo)
  saveAccount(demo)
 }
 // Honor an already purchased flight under the previous demo's rules once.
 function retireRoute(s,now){
  const {bet,floats,water}=s,x=s.route.reduce((x,item)=>change(x,item,1),100),cost=cents(bet*(floats?2:1))
  const value=water&&!floats?0:payout(bet,x)
  delete wallet.pilot
  wallet.balance=money(wallet.balance+value)
  recordRound({style:'pilot',at:now,cost,bet,floats,water,x,payout:value,ids:[]},demo)
  saveAccount(demo)
 }
 function advance(now){
  if(result&&now>=result.at+pause)result=null
  const s=round()
  if(!s||now<finishAt(s))return
  clearTimeout(timer)
  const at=finishAt(s),{x,water}=flightPlan(s.seed,s.version??1)
  const {bet}=s,value=water?0:payout(bet,x)
  delete wallet.pilot
  wallet.balance=money(wallet.balance+value)
  result=now<at+pause?{...s,x,water,at,cost:bet,value}:null
  recordRound({style:'pilot',at,cost:bet,bet,water,x,payout:value,ids:[]},demo)
  saveAccount(demo)
  if(demoMode===demo)$('[data-act="pilot"] .home-label small')?.remove()
  if(tab===4&&demoMode===demo&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
  if(ui&&demoMode===demo&&!document.hidden)haptic(true)
 }
 function resume(){
  clearTimeout(timer)
  const now=Date.now()
  if(round()?.tickets)return retire(round(),now)
  if(round()?.route)return retireRoute(round(),now)
  advance(now)
  if(round())timer=setTimeout(resume,Math.max(1,finishAt(round())-now+1))
 }
 function state(){
  if(active())return 'flying'
  if(!funded()||(!demo&&wallet.balance<1))return 'fund'
  if(wallet.balance<1)return 'cases'
  if(!validBet(bet))return 'amount'
  if(bet>wallet.balance)return 'short'
  return 'bet'
 }
 function launch(now){
  if(state()!=='bet'||round())return
  result=null
  ui.retryAfter=performance.now()+replayGuardMs
  const boosted=useComeback(wallet)
  const seed=bonusRules.best(newSeed,id=>{
   const route=flightPlan(id)
   return route.water?0:route.x
  },boosted)
  wallet.balance=money(wallet.balance-bet)
  wallet.pilot={anchor:now,offset:0,speed,bet,seed,version:pilotFlight.version,boosted}
  saveAccount(demo)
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
   saveAccount(demo)
   resume()
  }
  paint(now)
 }

 const iconGram=()=>$('#fund svg').outerHTML
 const amount=n=>String(n).replace('.',',')
 function view(){
  const s=active()
  if(s){bet=s.bet;speed=s.speed}
  return `<section class="ice-game polar-game pilot-game" aria-label="Пилот">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>ПИЛОТ</h1>
    <button data-act="air:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit" data-game-motion><div class="orbit-sky">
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
     <label><input class="air-bet" type="text" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Ставка в GRAM" value="${amount(bet)}"><span>GRAM</span>${iconGram()}</label>
     <button data-act="air:half" aria-label="Половина ставки">½</button>
     ${btn('air:add','+1')+btn('air:plus','+5')+btn('air:max','Макс')}
    </div>
    <div class="ice-choices"><span>Скорость</span><div class="ice-track" role="group" aria-label="Скорость полёта" style="--slots:4">
     ${speeds.map((n,i)=>btn('air:speed'+i,fmt(n)+'×')).join('')}
    </div></div>
    <button class="primary ice-action" id="launch-action" data-act="air:launch"></button>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Пилота»',`<div class="flight-rules">
   <p>Поставь от 1 до 2 000 GRAM и нажми «Взлететь». Самолёт пролетит маршрут сам. Скорость можно менять в пути, результат от неё не зависит.</p>
   <p>Самолёт летит по инерции и постепенно снижается. Бонусы при контакте подбрасывают его вверх. Ракета сбивает высоту и делит текущий множитель пополам.</p>
   <p>На старте множитель равен ×1. Золотые монеты прибавляют 1, 2, 5 или 10. Кристаллы умножают на 2, 3, 4 или 5. Предел нового полёта — ×50. Предметы, пролетевшие мимо, не учитываются.</p>
   <p>Если колёса коснутся полосы, получишь ставку, умноженную на итоговый коэффициент. Если самолёт упадёт в море, ставка сгорит.</p>
   <small>Без усиления средний возврат за полёт составляет около 100%. При камбэке в демо из двух маршрутов выбирается маршрут с большей выплатой. Полёт продолжается при переходе в другой раздел.</small>
   ${btn('air:close','Понятно','primary')}</div>`)
 }
 function limit(){
  return Math.min(2000,Math.floor(wallet.balance*100+.00001)/100)
 }
 function mount(){
  resume()
  const root=$('.pilot-game')
  ui={root,track:root.querySelector('.ice-track'),bet:$('.air-bet'),
   fields:root.querySelectorAll('.ice-stakes :is(input,button)'),max:root.querySelector('[data-act="air:max"]'),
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
  stopLoop=startSceneLoop(draw,()=>active()||result)
 }
 function unmount(){
  if(!ui)return
  stopLoop()
  scene.destroy()
  scene=ui=null
 }
 function controls(status,end,stage,guard){
  const locked=status==='flying'
  ui.root.dataset.phase=end?'gone':locked?'flying':'ready'
  ui.root.dataset.result=!end?'':!end.value?'lost':end.value<end.cost?'partial':'won'
  if(end){
   const label=end.value?'Выплата':landing(end)
   const sign=!end.value?'−':end.value>=end.cost?'+':''
   ui.receipt.innerHTML=`${label}<b>${sign}${fmt(end.value||end.cost)}${resultUnit()}</b>`
  }else ui.receipt.textContent=''
  ui.balance.textContent='Доступно '+formatBalance(wallet.balance)+' GRAM'
  ui.fields.forEach(el=>el.disabled=locked)
  ui.max.disabled=locked||!funded()||limit()<1
  ui.bet.classList.toggle('ice-long',ui.bet.value.length>5)
  ui.bet.setAttribute('aria-invalid',!validBet(bet)||status==='short')
  if(!ui.track.classList.contains('pressed'))ui.track.style.setProperty('--pos',speed*100+'%')
  Array.from(ui.track.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===speed))
  const labels={bet:'Взлететь',fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM',flying:stage}
  ui.launch.dataset.state=status
  ui.launch.disabled=guard||!['bet','fund','cases'].includes(status)
  ui.launch.textContent=labels[status]
  if(status==='bet')ui.launch.insertAdjacentHTML('beforeend','<span>'+fmt(bet)+' GRAM'+iconGram()+'</span>')
  ui.note.textContent=status==='cases'?'Демо · Продай подарок из кейса для ставки':demo?'Демо · Без реальных операций':''
 }
 function paint(now){
  const s=active(),end=result,source=s||end
  if(ui.source!==source){
   ui.source=source
   ui.plan=source?flightPlan(source.seed,source.version??1):null
  }
  const plan=ui.plan
  const p=plan?instruments(plan,s?elapsed(s,now):plan.end):{t:0,height:0,meters:0,index:-1,x:100}
  const stage=!s?'':p.t<plan.roll?'Разгон':p.t<plan.roll+700?'Набор высоты':p.t<plan.touch?'В полёте':plan.water?'Падение в воду':'Посадка'
  const guard=!!end&&performance.now()<ui.retryAfter
  const key=[stage,s?.anchor,end?.at,demoMode,wallet.balance,bet,ui.bet.value.length,speed,guard].join(':')
  if(ui.key!==key){
   ui.key=key
   controls(state(),end,stage,guard)
  }
  const meters=Math.round(p.meters),height=Math.round(p.height)
  if(ui.meters!==meters)ui.distance.textContent=(ui.meters=meters)+' м'
  if(ui.alt!==height)ui.height.textContent=(ui.alt=height)+' м'
  const stake=source?.bet??bet
  if(ui.mult!==p.x||ui.stake!==stake){
   ui.stake=stake
   ui.mult=p.x
   ui.x.textContent=times(p.x)
   ui.x.classList.toggle('below-stake',p.x<100)
   ui.value=validBet(stake)?fmt(payout(stake,p.x))+' GRAM':''
  }
  return p
 }
 function draw(stamp){
  const now=Date.now()
  advance(now)
  const point=paint(now)
  scene.draw(stamp,ui.plan,point,ui.value,reduced.matches)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  const now=Date.now()
  advance(now)
  if(v.startsWith('speed'))return setSpeed(Number(v.at(-1)))
  if(active())return
  if(v==='launch'){
   if(ui.launch.disabled)return
   if(state()==='fund')return openTopUp()
   if(state()==='cases')return go(1)
   launch(now)
  }else{
   if(v==='max'&&funded()&&limit()>=1)bet=limit()
   else if(v==='half')bet/=2
   else if(v==='add'||v==='plus')bet+=v==='add'?1:5
   else return
   bet=Math.min(2000,Math.max(1,cents(bet)))
   ui.bet.value=amount(bet)
  }
  paint(now)
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history}
}
