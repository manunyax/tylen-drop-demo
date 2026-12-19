// Local, single-tab crash demo. Multipliers are integer hundredths; animation
// frames are never used as the clock for accepting bets or settling a flight.
const rocketGame=(()=>{
 const wait=5000, pause=2500, scale=7600
 const cents=n=>Math.round(n*100)/100
 const numbers=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2})
 const fmt=n=>numbers.format(n)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const times=x=>'×'+(x/100).toFixed(2).replace('.',',')
 const amount=(bet,x)=>Math.round(bet*100*x/100)/100
 const duration=x=>Math.ceil(scale*Math.log(x/100))
 const nowX=(s,now)=>Math.floor(100*Math.exp(Math.max(0,now-s.start)/scale))
 const validX=x=>Number.isInteger(x)&&x>=100&&x<=10000
 const validBet=n=>Number.isFinite(n)&&n>=.01&&n===cents(n)&&n<=999999999.99
 const validTarget=n=>Number.isInteger(n)&&n>=101&&n<=9999
 const validTicket=t=>t===null||!!t&&validBet(t.bet)&&typeof t.practice==='boolean'&&
  (t.auto===0||validTarget(t.auto))&&(t.out===null||t.out===0||validX(t.out))
 function validHistory(row){
  return validBet(row.cost)&&Number.isFinite(row.payout)&&(row.out===0||validX(row.out))&&row.payout===amount(row.cost,row.out)
 }
 function validState(s){
  return !!s&&Number.isSafeInteger(s.start)&&s.start<=Date.now()+60000&&validX(s.stop)&&
   typeof s.done==='boolean'&&validTicket(s.ticket)&&validTicket(s.next)&&
   Array.isArray(s.log)&&s.log.length<=30&&s.log.every(r=>Number.isSafeInteger(r.at)&&validX(r.stop)&&validTicket(r.ticket))
 }
 const current=()=>demoAccount.flight
 const open=t=>t?.out===null
 const pending=()=>open(current()?.ticket)||open(current()?.next)
 let scene,ui,frame,wake,lastFrame=0
 let bet=5,target=200,automatic=false,practice=false
 const fresh=(now,log=[],ticket=null)=>({
  // Illustrative random stop, unrelated to the stake or cash-out setting.
  start:now+wait,stop:Math.min(10000,Math.floor(100/(1-Math.random()))),
  ticket,next:null,done:false,log
 })
 const stopTime=s=>s.start+duration(s.stop)
 const phase=(s,now)=>s.done?'gone':now<s.start?'ready':'flying'
 function persist(){
  saveAccount(true)
  const badge=$('[data-act="rocket"] .home-label small')
  if(badge&&!pending())badge.remove()
  if(tab===4&&demoMode&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
 }
 function settle(ticket,out,at){
  if(!open(ticket))return
  ticket.out=out
  const payout=amount(ticket.bet,out)
  if(!ticket.practice){
   demoAccount.balance=money(demoAccount.balance+payout)
   saveHistory({style:'rocket',at,cost:ticket.bet,out,payout,ids:[]},true)
  }
  if(ui&&!document.hidden)haptic(true)
 }
 // On wake, settle a missed target before checking the later crash. A queued
 // ticket belongs to exactly one flight, even if the whole flight was hidden.
 function advance(now){
  let s=current(),changed=false
  if(!s)return
  for(;;){
   const t=s.ticket,end=stopTime(s)
   if(open(t)&&t.auto&&t.auto<s.stop&&now>=s.start+duration(t.auto)){
    settle(t,t.auto,s.start+duration(t.auto))
    changed=true
   }
   if(now<end)break
   if(!s.done){
    if(open(t))settle(t,0,end)
    s.done=true
    s.log=[{at:end,stop:s.stop,ticket:t},...s.log].slice(0,30)
    changed=true
   }
   if(now<end+pause||!ui&&!s.next)break
   const next=s.next
   s=demoAccount.flight=fresh(next?end+pause:now,s.log,next)
   changed=true
  }
  if(changed)persist()
 }
 // Keep outstanding demo tickets running outside the game without rendering.
 function schedule(){
  clearTimeout(wake)
  if(!pending())return
  const s=current(),t=s.ticket
  const when=s.done?stopTime(s)+pause:open(t)&&t.auto&&t.auto<s.stop?s.start+duration(t.auto):stopTime(s)
  wake=setTimeout(()=>{advance(Date.now());schedule()},Math.max(1,when-Date.now()+1))
 }
 function resume(){
  if(!current())return
  advance(Date.now())
  schedule()
 }
 function unmount(){
  if(!ui)return
  cancelAnimationFrame(frame)
  scene.destroy()
  scene=ui=null
  schedule()
 }
 function history(row,time,price){
  return `<li><div class="history-case"><img src="arctic-rocket.webp" alt=""><div>Ракета<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${price(row.cost)}</div></div>
   <ul><li><img class="art" src="rocket-rider.webp" alt=""><div>${row.out?'Забрано при '+times(row.out):'Ракета улетела'}</div>${price(row.payout)}</li></ul></li>`
 }
 function view(){
  return `<section class="ice-game rocket-game" aria-label="Ракета">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>РАКЕТА</h1>
    <button data-act="flight:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit">
    <div class="orbit-sky">
     <canvas aria-hidden="true"></canvas>
     <div class="orbit-readout"><span id="orbit-phase" role="status"></span><strong id="orbit-x"></strong>
      <div class="orbit-timer"><i></i></div></div>
     <div class="orbit-receipt" role="status" hidden></div>
    </div>
    <button class="orbit-log" data-act="flight:log" aria-label="История полётов" aria-haspopup="dialog">
     ${icon('history')}<span></span><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m6 3 5 5-5 5"/></svg>
    </button>
   </div>
   <div class="ice-desk rocket-controls">
    <div class="launch-caption">Ставка<small id="launch-balance"></small></div>
    <div class="ice-stakes">
     <label>${$('#fund svg').outerHTML}<input id="flight-bet" type="text" inputmode="decimal" maxlength="12" aria-label="Ставка в GRAM" value="${bet}" placeholder="Ставка"><span>GRAM</span></label>
     ${btn('flight:half','½')+btn('flight:add1','+1')+btn('flight:add5','+5')+btn('flight:max','Макс')}
    </div>
    <div class="launch-auto">
     <button id="auto-toggle" data-act="flight:toggle" role="switch" aria-checked="${automatic}"><span class="switch"></span>Автовывод</button>
     <label>×<input id="flight-target" type="text" inputmode="decimal" maxlength="5" aria-label="Коэффициент автовывода" value="${times(target).slice(1)}"></label>
     ${btn('flight:150','1,5')+btn('flight:200','2')+btn('flight:300','3')}
    </div>
    <div class="launch-estimate"><span>При автовыводе</span><strong></strong></div>
    <button class="primary ice-action" id="launch-action" data-act="flight:play"></button>
    <div class="launch-note"><span></span><button data-act="flight:practice"></button></div>
   </div>
  </section>`
 }
 function mount(){
  if(!current())demoAccount.flight=fresh(Date.now())
  const root=$('.rocket-game')
  ui={root,bet:$('#flight-bet'),target:$('#flight-target'),toggle:$('#auto-toggle'),button:$('#launch-action'),
   x:$('#orbit-x'),label:$('#orbit-phase'),progress:$('.orbit-timer i'),receipt:$('.orbit-receipt'),
   log:$('.orbit-log span'),note:$('.launch-note span'),practice:$('.launch-note button'),estimate:$('.launch-estimate'),
   fields:[...root.querySelectorAll('.ice-stakes :is(input,button),.launch-auto :is(input,button)')]}
  advance(Date.now())
  const s=current(),ticket=s.next||(open(s.ticket)?s.ticket:null)
  if(ticket){
   bet=ticket.bet;automatic=!!ticket.auto;target=ticket.auto||200;practice=ticket.practice
   ui.bet.value=bet;ui.target.value=times(target).slice(1)
  }
  const parse=text=>/^\d*([.,]\d{0,2})?$/.test(text)?Number(text.replace(',','.'))||0:0
  // Capture what was underneath the finger when the press began. The same
  // button can become "next flight" before a held cash-out tap is released.
  const intent=()=>{ui.press=[current().start,ui.button.dataset.state]}
  ui.button.onpointerdown=intent
  ui.button.onpointercancel=()=>{ui.press=null}
  ui.button.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))intent()}
  for(const field of [ui.bet,ui.target]){
   field.onfocus=()=>field.select()
   field.onkeydown=e=>{if(e.key==='Enter')field.blur()}
   field.oninput=()=>{
    if(field===ui.bet)bet=parse(field.value)
    else {target=Math.round(parse(field.value)*100);automatic=true}
    refresh()
   }
  }
  scene=createRocketScene(root.querySelector('canvas'))
  refresh()
  tick(performance.now())
 }
 function tick(stamp){
  if(!ui)return
  frame=requestAnimationFrame(tick)
  const still=motionPref.off||reduced.matches
  if(stamp-lastFrame<(still?65:ui.root.dataset.phase==='ready'?30:16))return
  lastFrame=stamp
  const now=Date.now()
  advance(now)
  paint(now)
  const s=current()
  scene.draw(stamp,phase(s,now),now-s.start,now-stopTime(s),still)
 }
 function refresh(){
  const now=Date.now()
  advance(now)
  schedule()
  if(ui){ui.key=null;paint(now)}
 }
 const tone=x=>x>=500?'high':x>=200?'mid':'low'
 function showLog(log){
  ui.log.innerHTML=log.length?log.slice(0,5).map(r=>`<b class="${tone(r.stop)}">${times(r.stop)}</b>`).join(''):'История полётов'
 }
 function actionState(s,p){
  if(s.next||p==='ready'&&s.ticket)return 'cancel'
  if(p==='flying'&&open(s.ticket))return 'take'
  if(!practice&&!demoMode&&demoAccount.balance>=.01)return 'demo'
  if(!practice&&(!demoMode||demoAccount.balance<.01))return 'fund'
  if(!validBet(bet))return 'amount'
  if(!practice&&bet>demoAccount.balance)return 'short'
  if(automatic&&!validTarget(target))return 'target'
  return p==='ready'?'bet':'queue'
 }
 function paint(now){
  const s=current(),p=phase(s,now),t=s.ticket
  const x=p==='gone'?s.stop:Math.min(s.stop-1,nowX(s,now))
  const state=actionState(s,p),locked=state==='cancel'||state==='take'
  const key=[s.start,p,state,t?.out,bet,automatic,target,practice].join('/')
  if(ui.key!==key){
   ui.key=key
   ui.root.dataset.phase=p
   ui.button.dataset.state=state
   ui.label.textContent=p==='ready'?'До старта':p==='flying'?'В полёте':'Ракета улетела'
   showLog(s.log)
   ui.fields.forEach(el=>el.disabled=locked)
   ui.root.querySelector('[data-act="flight:max"]').disabled=locked||practice||!demoMode||demoAccount.balance<.01
   ui.bet.classList.toggle('ice-long',ui.bet.value.length>5)
   ui.bet.setAttribute('aria-invalid',['amount','short'].includes(state))
   ui.toggle.setAttribute('aria-checked',automatic)
   ui.toggle.classList.toggle('on',automatic)
   ui.target.setAttribute('aria-invalid',automatic&&!validTarget(target))
   for(const b of ui.root.querySelectorAll('.launch-auto>button:not(#auto-toggle)')){
    b.setAttribute('aria-pressed',automatic&&+b.dataset.act.split(':')[1]===target)
   }
   $('#launch-balance').textContent=practice?'Тренировка':'Доступно '+fmt(account().balance)+' GRAM'
   ui.estimate.querySelector('strong').textContent=automatic&&validTarget(target)&&validBet(bet)?fmt(amount(bet,target))+' GRAM':'—'
   ui.estimate.firstChild.textContent=automatic?'При автовыводе':'Автовывод выключен'
   ui.receipt.hidden=!t||open(t)
   if(!ui.receipt.hidden){
    ui.receipt.className='orbit-receipt '+(t.out?'won':'lost')
    ui.receipt.textContent=(t.out?'+'+fmt(amount(t.bet,t.out))+' GRAM · '+times(t.out):'−'+fmt(t.bet)+' GRAM')
   }
   const labels={bet:'Поставить',queue:'На следующий полёт',cancel:'Отменить',take:'Забрать',fund:'Пополнить баланс',demo:'Включить демо',amount:'Проверь сумму ставки',target:'Укажи от ×1,01 до ×99,99',short:'Недостаточно GRAM'}
   ui.button.disabled=['amount','target','short'].includes(state)
   ui.button.textContent=labels[state]
   ui.value=null
   if(['bet','queue','cancel','take'].includes(state)){
    ui.button.insertAdjacentHTML('beforeend','<span>'+$('#fund svg').outerHTML+'<b></b></span>')
    ui.value=ui.button.querySelector('b')
   }
   ui.practice.hidden=locked||(!practice&&state!=='fund')
   ui.practice.textContent=practice?'Выйти':'Попробовать без баланса'
   ui.note.textContent=locked?(practice?'Тренировка · ':'')+(state==='take'?(t.auto?'Автовывод при '+times(t.auto):'Забери до конца полёта'):s.next?'Ставка на следующий полёт':'Ставка принята'):
    practice?'Тренировка · Без списаний':state==='fund'?'':'Демо · Тестовые коэффициенты'
  }
  const title=p==='ready'?((s.start-now)/1000).toFixed(1).replace('.',',')+' с':times(x)
  if(ui.x.textContent!==title)ui.x.textContent=title
  if(p==='ready')ui.progress.style.transform='scaleX('+Math.min(1,(s.start-now)/wait)+')'
  if(ui.value){
   const n=state==='take'?amount(t.bet,x):state==='cancel'?(s.next||t).bet:bet
   if(ui.value.amount!==n){
    ui.value.amount=n
    ui.value.textContent=fmt(n)+' GRAM'
   }
  }
 }
 function play(){
  const [start,before]=ui.press||[current().start,ui.button.dataset.state],now=Date.now()
  ui.press=null
  advance(now)
  const s=current(),p=phase(s,now),state=actionState(s,p)
  // Never reinterpret a late tap on the cash-out button as a new stake.
  if(s.start!==start||before!==state||state!=='take'&&now<(ui.blockUntil||0))return refresh()
  if(state==='fund')return openTopUp()
  if(state==='demo'){setMode(true);return refresh()}
  if(state==='take'){
   settle(s.ticket,Math.min(s.stop-1,nowX(s,now)),now)
  }else if(state==='cancel'){
   const t=s.next||s.ticket
   if(!t.practice)demoAccount.balance=money(demoAccount.balance+t.bet)
   if(s.next)s.next=null
   else s.ticket=null
  }else if(state==='bet'||state==='queue'){
   const ticket={bet,auto:automatic?target:0,practice,out:null}
   if(!practice)demoAccount.balance=money(demoAccount.balance-bet)
   if(state==='bet')s.ticket=ticket
   else s.next=ticket
  }else return
  ui.blockUntil=now+320
  persist()
  refresh()
 }
 function rules(){
  popup('Как играть в «Ракету»',`<div class="flight-rules">
   <p>Пока идёт отсчёт, выбери сумму и нажми «Поставить». До взлёта ставку можно отменить.</p>
   <p>Множитель растёт от ×1,00. Нажми «Забрать» до того, как ракета улетит. При ставке 5 GRAM и ×1,50 ты получишь 7,5 GRAM с учётом ставки.</p>
   <p>Автовывод сработает, только если цель достигнута раньше конца полёта. Если ракета улетела первой или точно на цели, ставка сгорает.</p>
   <p>Во время полёта можно поставить на следующий. После выхода раунд продолжится, в том числе с автовыводом.</p>
   <small>Локальное демо. В тренировке баланс и статистика профиля не меняются.</small>
   ${btn('flight:close','Понятно','primary')}</div>`)
 }
 function log(){
  const time=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
  const rows=current().log.map(({at,stop,ticket:t})=>{
   const note=t?(t.practice?'Тренировка · ':'')+(t.out?'+'+fmt(amount(t.bet,t.out)):'−'+fmt(t.bet))+' GRAM':'Без ставки'
   return `<li><time>${time.format(at)}</time><b class="${tone(stop)}">${times(stop)}</b><span>${note}</span></li>`
  }).join('')
  popup('История полётов',rows?'<ul class="flight-history">'+rows+'</ul>':'<p>Здесь появятся результаты завершённых полётов.</p>')
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  if(v==='log')return log()
  if(v==='play')return play()
  if(pending())return
  if(v==='practice')practice=!practice
  if(v==='toggle')automatic=!automatic
  if(['150','200','300'].includes(v)){
   target=+v;automatic=true
   ui.target.value=times(target).slice(1)
  }
  if(['half','add1','add5','max'].includes(v)){
   if(v==='half')bet=Math.max(.01,cents(bet/2))
   if(v==='add1'||v==='add5')bet=cents(bet+(v==='add1'?1:5))
   if(v==='max')bet=Math.floor(demoAccount.balance*100+.00001)/100
   ui.bet.value=bet
  }
  refresh()
 }
 return {view,mount,unmount,resume,action,pending,validState,history,validHistory}
})()
