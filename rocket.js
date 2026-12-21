// Shared by Rocket and Seal. Keep the sign and each digit in fixed cells
// even on WebViews that ignore the font's tabular figures.
function orbitDigits(node,text){
 if(node.lastValue===text)return
 if(node.childElementCount!==text.length){
  node.replaceChildren(...Array.from(text,char=>{
   const cell=document.createElement('span')
   if(char===',')cell.className='decimal'
   cell.textContent=char
   return cell
  }))
 }else{
  for(let i=0;i<text.length;i++)if(text[i]!==node.lastValue[i])node.children[i].textContent=text[i]
 }
 node.lastValue=text
}
// Local, single-tab crash demo. Multipliers are integer hundredths; animation
// frames are never used as the clock for accepting bets or settling a flight.
function createRocketGame(wallet){
 const demo=wallet===demoAccount
 const funded=()=>demo||wallet.funded
 const pause=1500, scale=7600, minBet=1, maxBet=2000
 const cents=n=>Math.round(n*100)/100
 const numbers=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2})
 const fmt=n=>numbers.format(n)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const times=x=>'×'+(x/100).toFixed(2).replace('.',',')
 const amount=(bet,x)=>Math.round(Math.round(bet*100)*x/100)/100
 const duration=x=>Math.ceil(scale*Math.log(x/100))
 const nowX=(s,now)=>Math.floor(100*Math.exp(Math.max(0,now-s.start)/scale))
 const validX=x=>Number.isInteger(x)&&x>=100&&x<=10000
 // Previously accepted bets can still settle and appear in the profile.
 const validAmount=n=>Number.isFinite(n)&&n>=.01&&n===cents(n)&&n<=999999999.99
 const validBet=n=>validAmount(n)&&n>=minBet&&n<=maxBet
 const limit=n=>Math.min(maxBet,Math.max(minBet,cents(n)))
 const validTarget=n=>Number.isInteger(n)&&n>=101&&n<=9999
 const validTicket=t=>t===null||!!t&&validAmount(t.bet)&&typeof t.practice==='boolean'&&
  (t.auto===0||validTarget(t.auto))&&(t.out===null||t.out===0||validX(t.out))
 function validHistory(row){
  if(!validAmount(row.cost)||!Number.isFinite(row.payout)||!(row.out===0||validX(row.out)))return false
  // Older entries rounded the product before normalizing the stake to cents.
  return row.payout===amount(row.cost,row.out)||row.payout===Math.round(row.cost*100*row.out/100)/100
 }
 function validState(s){
  return !!s&&Number.isSafeInteger(s.start)&&s.start<=Date.now()+60000&&validX(s.stop)&&
   validTicket(s.ticket)&&(s.next===undefined||validTicket(s.next))
 }
 const current=()=>wallet.flight
 const open=t=>t?.out===null
 // Settle hidden flights only in the wallet that launched them.
 const running=()=>open(current()?.ticket)
 const pending=()=>demoMode===demo&&running()
 let scene,ui,stopLoop,wake,result=null
 let bet=5,target=200,automatic=false
 // A flight only exists once the player has pressed Launch.
 function launch(now){
  const ticket={bet,auto:automatic?target:0,practice:false,out:null}
  const boosted=useComeback(wallet)
  const stop=bonusRules.best(gameMath.crash,x=>x,boosted)
  wallet.balance=money(wallet.balance-bet)
  result=null
  wallet.flight={start:now,stop,ticket,boosted}
  persist()
  schedule()
 }
 const autoWins=s=>s.ticket.auto>0&&s.ticket.auto<s.stop
 const endTime=s=>s.start+duration(autoWins(s)?s.ticket.auto:s.stop)
 function persist(){
  saveAccount(demo)
  const badge=$('[data-act="rocket"] .home-label small')
  if(badge&&demoMode===demo&&!pending())badge.remove()
  if(tab===4&&demoMode===demo&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
 }
 function settle(out,at){
  const s=current()
  if(!running())return
  clearTimeout(wake)
  const t=s.ticket
  t.out=out
  const payout=amount(t.bet,out)
  // A training flight saved before the update must never credit the demo wallet.
  if(!t.practice){
   wallet.balance=money(wallet.balance+payout)
   recordRound({style:'rocket',at,cost:t.bet,out,payout,ids:[]},demo)
  }
  result={...s,at}
  delete wallet.flight
  if(ui&&demoMode===demo&&!document.hidden)haptic(true)
  persist()
 }
 function advance(now){
  const s=current()
  if(s&&now>=endTime(s))settle(autoWins(s)?s.ticket.auto:0,endTime(s))
  if(result&&now>=result.at+pause)result=null
 }
 // A backgrounded WebView can suspend animation frames for the whole round.
 function schedule(){
  clearTimeout(wake)
  if(!running())return
  wake=setTimeout(()=>{advance(Date.now());schedule()},Math.max(1,endTime(current())-Date.now()+1))
 }
 function resume(){
  const s=current()
  if(!s)return
  const now=Date.now()
  // Retire old spectator sessions and return unlaunched, prepaid tickets once.
  if('next' in s||'log' in s||!running()){
   const refund=t=>{if(open(t)&&!t.practice)wallet.balance=money(wallet.balance+t.bet)}
   refund(s.next)
   if(s.start>now)refund(s.ticket)
   if(!running()||s.start>now)delete wallet.flight
   else wallet.flight={start:s.start,stop:s.stop,ticket:s.ticket}
   persist()
  }
  advance(now)
  schedule()
 }
 function unmount(){
  if(!ui)return
  stopLoop()
  scene.destroy()
  scene=ui=null
 }
 function history(row,time,price){
  return `<li><div class="history-case"><img src="arctic-rocket.webp" alt=""><div>Ракета<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${price(row.cost)}</div></div>
   <ul><li><img class="art" src="rocket-rider.webp" alt=""><div>${row.out?'Выиграл при '+times(row.out):'Ракета улетела'}</div>${price(row.payout)}</li></ul></li>`
 }
 function view(){
  return `<section class="ice-game polar-game rocket-game" aria-label="Ракета">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>РАКЕТА</h1>
    <button data-act="flight:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit" data-game-motion>
    <div class="orbit-sky">
     <canvas aria-hidden="true"></canvas>
     <div class="orbit-readout"><strong id="orbit-x"></strong></div>
     <div class="flight-total">
      <div class="orbit-payout" hidden><strong id="flight-value"><span id="flight-amount"></span> GRAM</strong>${$('#fund svg').outerHTML}</div>
      <div class="orbit-receipt" role="status" hidden><span></span>${resultUnit()}</div>
      <strong class="orbit-verdict"></strong>
     </div>
    </div>
   </div>
   <div class="ice-desk polar-controls rocket-controls">
    <div class="launch-caption">Ставка<small id="launch-balance"></small></div>
    <div class="ice-stakes">
     <label><input id="flight-bet" title="От 1 до 2000 GRAM" type="text" inputmode="decimal" maxlength="12" aria-label="Ставка в GRAM" value="${bet}" placeholder="Ставка"><span>GRAM</span>${$('#fund svg').outerHTML}</label>
     ${btn('flight:half','½')+btn('flight:add1','+1')+btn('flight:add5','+5')+btn('flight:max','Макс')}
    </div>
    <div class="launch-auto">
     <button id="auto-toggle" data-act="flight:toggle" role="switch" aria-checked="${automatic}"><span class="switch"></span>Автовывод</button>
     <label>×<input id="flight-target" type="text" inputmode="decimal" maxlength="5" aria-label="Коэффициент автовывода" value="${times(target).slice(1)}"></label>
     ${btn('flight:200','2')+btn('flight:500','5')+btn('flight:1000','10')}
    </div>
    <div class="launch-status"></div>
    <button class="primary ice-action" id="launch-action" data-act="flight:play"></button>
    <div class="launch-note"><span></span><span class="launch-mode"></span></div>
   </div>
  </section>`
 }
 // Allow both a tap and a horizontal swipe on the auto cash-out switch.
 function bindToggle(button){
  const track=button.querySelector('.switch')
  let drag,swiped=false
  button.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||button.disabled)return
   swiped=false
   const travel=parseFloat(getComputedStyle(track).getPropertyValue('--travel'))
   drag={id:e.pointerId,x:e.clientX,travel}
   button.setPointerCapture(e.pointerId)
  }
  button.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x
   if(!swiped&&Math.abs(dx)<4)return
   swiped=true
   drag.pos=Math.max(0,Math.min(drag.travel,(automatic?drag.travel:0)+dx))
   track.style.setProperty('--thumb',drag.pos+'px')
   button.classList.add('sliding')
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return
   button.classList.remove('sliding')
   track.style.removeProperty('--thumb')
   if(swiped&&e.type==='pointerup'&&!button.disabled){
    automatic=drag.pos>=drag.travel/2
    refresh()
   }
   drag=null
  }
  button.onclick=e=>{
   if(swiped&&e.detail)e.stopPropagation()
   swiped=false
  }
 }
 function mount(){
  const root=$('.rocket-game')
  ui={root,bet:$('#flight-bet'),target:$('#flight-target'),toggle:$('#auto-toggle'),button:$('#launch-action'),
   x:$('#orbit-x'),verdict:$('.orbit-verdict'),receipt:$('.orbit-receipt'),
   sky:$('.orbit-sky'),payout:$('.orbit-payout'),value:$('#flight-amount'),note:$('.launch-note span'),mode:$('.launch-mode'),status:$('.launch-status'),
   fields:[...root.querySelectorAll('.ice-stakes :is(input,button),.launch-auto :is(input,button)')]}
  advance(Date.now())
  const ticket=current()?.ticket
  if(ticket){
   bet=limit(ticket.bet);automatic=!!ticket.auto;target=ticket.auto||200
   ui.bet.value=bet;ui.target.value=times(target).slice(1)
  }
  const parse=text=>/^\d*([.,]\d{0,2})?$/.test(text)?Number(text.replace(',','.'))||0:0
  // A held cash-out tap must not launch a new flight after landing.
  const intent=()=>{ui.press=[current(),ui.button.dataset.state]}
  ui.button.onpointerdown=intent
  ui.button.onpointercancel=()=>{ui.press=null}
  ui.button.onkeydown=e=>{
   if(![' ','Enter'].includes(e.key))return
   if(e.repeat)e.preventDefault()
   else intent()
  }
  for(const field of [ui.bet,ui.target]){
   field.onfocus=()=>field.select()
   field.onkeydown=e=>{if(e.key==='Enter')field.blur()}
   field.oninput=()=>{
    if(field===ui.bet)bet=parse(field.value)
    else {target=Math.round(parse(field.value)*100);automatic=true}
    refresh()
   }
  }
  bindToggle(ui.toggle)
  scene=createRocketScene(root.querySelector('canvas'))
  refresh()
  stopLoop=startSceneLoop(draw,()=>running()||result)
 }
 function draw(stamp){
  const now=Date.now()
  advance(now)
  paint(now)
  const s=current()||result
  scene.draw(stamp,ui.root.dataset.phase,s?now-s.start:0,result?now-result.at:0,reduced.matches)
 }
 function refresh(){
  const now=Date.now()
  advance(now)
  if(ui){ui.key=null;paint(now)}
 }
 function actionState(){
  if(pending())return 'take'
  if(!funded()||wallet.balance<minBet)return demo?'cases':'fund'
  if(!validBet(bet))return 'amount'
  if(bet>wallet.balance)return 'short'
  if(automatic&&!validTarget(target))return 'target'
  return 'bet'
 }
 function paint(now){
  const s=current(),end=result,t=s?.ticket||end?.ticket
  const state=actionState(),locked=state==='take'
  const p=locked?'flying':end?'gone':'ready'
  const x=s?Math.min(s.stop-1,nowX(s,now)):end?t.out||end.stop:100
  const guard=!!end&&performance.now()<ui.retryAfter
  const key=[s?.start,end?.at,p,state,bet,automatic,target,guard,wallet.balance].join('/')
  if(ui.key!==key){
   ui.key=key
   ui.root.dataset.phase=p
   ui.button.dataset.state=state
   ui.root.dataset.result=end?(t.out?'won':'lost'):''
   ui.verdict.textContent=end?(t.out?'Победа!':'Поражение!'):''
   if(t)ui.sky.style.setProperty('--places',String(Math.floor(t.bet)).length+2)
   ui.lastX=null
   ui.payout.hidden=!locked
   ui.receipt.hidden=!end
   if(end){
    ui.receipt.className='orbit-receipt '+(t.out?'won':'lost')
    ui.receipt.querySelector('span').textContent=t.out?'+'+fmt(amount(t.bet,t.out)):'−'+fmt(t.bet)
   }
   ui.fields.forEach(el=>el.disabled=locked)
   ui.root.querySelector('[data-act="flight:max"]').disabled=locked||!funded()||wallet.balance<minBet
   ui.bet.classList.toggle('ice-long',ui.bet.value.length>5)
   ui.bet.setAttribute('aria-invalid',['amount','short'].includes(state))
   ui.toggle.setAttribute('aria-checked',automatic)
   ui.toggle.classList.toggle('on',automatic)
   ui.target.setAttribute('aria-invalid',automatic&&!validTarget(target))
   for(const b of ui.root.querySelectorAll('.launch-auto>button:not(#auto-toggle)')){
    b.setAttribute('aria-pressed',automatic&&+b.dataset.act.split(':')[1]===target)
   }
   const training=locked&&t.practice
   $('#launch-balance').textContent=training?'Тренировка':'Доступно '+formatBalance(wallet.balance)+' GRAM'
   ui.status.textContent=automatic?'Автовывод включён':'Автовывод выключен'
   const labels={bet:'Запустить',take:'Забрать',fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2000 GRAM',target:'Укажи от ×1,01 до ×99,99',short:'Недостаточно GRAM'}
   ui.button.disabled=guard||['amount','target','short'].includes(state)
   ui.button.textContent=labels[state]
   if(state==='bet')ui.button.insertAdjacentHTML('beforeend','<span>'+fmt(bet)+' GRAM'+$('#fund svg').outerHTML+'</span>')
   const mode=training?'Тренировка · Без списаний':state==='fund'?'':state==='cases'?'Демо · Продай подарок из кейса для ставки':demo?'Демо · Без реальных операций':''
   ui.mode.textContent=locked&&t.auto?mode:''
   ui.note.textContent=locked?(t.practice?'Тренировка · ':'')+(t.auto?'Автовывод при '+times(t.auto):'Забери до конца полёта'):mode
  }
  orbitDigits(ui.x,times(x))
  if(locked&&ui.lastX!==x){
   ui.lastX=x
   orbitDigits(ui.value,amount(t.bet,x).toFixed(2).replace('.',','))
  }
 }
 function play(){
  const [pressed,before]=ui.press||[current(),ui.button.dataset.state],now=Date.now()
  ui.press=null
  advance(now)
  const s=current(),state=actionState()
  if(pressed!==s||before!==state||ui.button.disabled)return refresh()
  if(state==='fund')return openTopUp()
  if(state==='cases')return go(1)
  ui.retryAfter=performance.now()+replayGuardMs
  if(state==='take')settle(Math.min(s.stop-1,nowX(s,now)),now)
  else if(state==='bet')launch(now)
  refresh()
 }
 function rules(){
  popup('Как играть в «Ракету»',`<div class="flight-rules">
   <p>Выбери ставку от 1 до 2000 GRAM и нажми «Запустить». Ракета взлетит сразу.</p>
   <p>Внизу поля видно, сколько GRAM можно забрать с учётом ставки. Нажми «Забрать» до того, как ракета улетит. Например, при ставке 5 GRAM и ×2,00 получишь 10 GRAM.</p>
   <p>Для автовывода выбери ×2, ×5, ×10 или введи свой множитель. Если ракета улетит раньше или точно на выбранном множителе, ставка сгорит.</p>
   <p>При выходе начатый полёт продолжится. Новый полёт начнётся только по нажатию «Запустить».</p>
   <small>Базовый шанс автовывода при ×2 составляет 50%, при ×5 — 20%, при ×10 — 10%, при ×20 — 5%. При камбэке в демо игра выбирает более длинный из двух полётов. Для тех же целей шансы составляют 75%, 36%, 19% и 9,75%.</small>
   ${btn('flight:close','Понятно','primary')}</div>`)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  if(v==='play')return play()
  if(pending())return
  if(v==='toggle')automatic=!automatic
  if(['200','500','1000'].includes(v)){
   target=+v;automatic=true
   ui.target.value=times(target).slice(1)
  }
  if(['half','add1','add5','max'].includes(v)){
   if(v==='half')bet=limit(bet/2)
   if(v==='add1'||v==='add5')bet=limit(bet+(v==='add1'?1:5))
   if(v==='max'&&wallet.balance>=minBet)bet=limit(Math.floor(wallet.balance*100+.00001)/100)
   ui.bet.value=bet
  }
  refresh()
 }
 function balanceChanged(){if(ui)paint(Date.now())}
 return {view,mount,unmount,resume,action,pending,validState,history,validHistory,balanceChanged}
}
