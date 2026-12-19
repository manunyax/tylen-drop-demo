// A flight is local to the demo session. All multipliers are hundredths.
// A collected ticket stays in the round until the other ticket has settled.
const pilotGame=(()=>{
 const scale=6200,pause=2500
 const round=()=>demoAccount.pilot
 const active=()=>demoMode?round():null
 const pending=t=>t.out===null
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=x=>'×'+(x/100).toFixed(2).replace('.',',')
 const cents=n=>Math.round(n*100)/100
 const payout=(bet,x)=>Math.round(Math.round(bet*100)*x/100)/100
 const sum=tickets=>cents(tickets.reduce((n,t)=>n+t.bet,0))
 const total=tickets=>cents(tickets.reduce((n,t)=>n+payout(t.bet,t.out),0))
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const validX=x=>Number.isInteger(x)&&x>=100&&x<=10000
 const target=x=>validX(x)&&x>100&&x<10000
 const validList=list=>Array.isArray(list)&&[1,2].includes(list.length)&&list.every(t=>t&&validBet(t.bet))
 const at=(s,x)=>s.start+Math.ceil(scale*Math.log(x/100))
 const currentX=(s,now)=>Math.min(s.stop-1,Math.floor(100*Math.exp(Math.max(0,now-s.start)/scale)))
 const deadline=(s,t)=>at(s,t.auto&&t.auto<s.stop?t.auto:s.stop)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const settings=[{bet:5,auto:false,x:150},{bet:5,auto:false,x:250}]
 let count=1,result,ui,scene,frame,timer,watchdog,lastFrame
 function validRound(s){
  return !!s&&Number.isSafeInteger(s.start)&&s.start<=Date.now()+60000&&validX(s.stop)&&
   validList(s.tickets)&&s.tickets.some(pending)&&s.tickets.every(t=>
    (t.auto===0||target(t.auto))&&(pending(t)||validX(t.out)&&t.out<s.stop))
 }
 function validHistory(row){
  return validList(row.tickets)&&row.tickets.every(t=>t.out===0||validX(t.out))&&
   row.cost===sum(row.tickets)&&row.payout===total(row.tickets)
 }
 function history(row,time,price){
  const lines=row.tickets.map(t=>`<li><img class="art" src="pilot-plane.webp" alt="">
   <div>${t.out?'Забрал при '+times(t.out):'Самолёт улетел'}<small>Ставка ${fmt(t.bet)} GRAM</small></div>
   ${price(payout(t.bet,t.out))}</li>`).join('')
  return `<li><div class="history-case"><img src="arctic-pilot.webp" alt=""><div>Пилот<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Всего поставлено</small>${price(row.cost)}</div></div><ul>${lines}</ul></li>`
 }
 function schedule(){
  clearTimeout(timer)
  const s=round()
  if(!s)return
  const next=Math.min(...s.tickets.filter(pending).map(t=>deadline(s,t)))
  // Timers can wake late in a hidden WebView. Use the actual deadlines.
  timer=setTimeout(()=>{if(!advance(Date.now()))schedule()},Math.max(1,next-Date.now()+1))
 }
 function launch(now){
  const tickets=settings.slice(0,count).map(t=>({bet:t.bet,auto:t.auto?t.x:0,out:null}))
  const cost=sum(tickets)
  if(!demoMode||round()||cost>demoAccount.balance||state()!=='bet')return
  const stop=Math.min(10000,Math.floor(100/(1-Math.random())))
  demoAccount.balance=money(demoAccount.balance-cost)
  demoAccount.pilot={start:now,stop,tickets}
  result=null
  saveAccount(true)
  if(!advance(now))schedule()
 }
 function advance(now,pick=-1){
  if(result&&now>=result.at+pause)result=null
  const s=round()
  if(!s)return false
  let settled=0
  for(const [i,t] of s.tickets.entries()){
   if(!pending(t))continue
   const due=deadline(s,t)
   if(now>=due){
    t.out=t.auto<s.stop?t.auto:0
    settled=Math.max(settled,due)
   }else if(pick===i){
    t.out=currentX(s,now)
    settled=now
   }else continue
   demoAccount.balance=money(demoAccount.balance+payout(t.bet,t.out))
  }
  if(!settled)return false
  if(!s.tickets.some(pending)){
   const tickets=s.tickets
   const lost=tickets.some(t=>!t.out)
   const x=lost?s.stop:Math.max(...tickets.map(t=>t.out))
   result=now<settled+pause?{...s,at:settled,lost,x,payout:total(tickets)}:null
   delete demoAccount.pilot
   saveHistory({style:'pilot',at:settled,cost:sum(tickets),payout:total(tickets),tickets,ids:[]},true)
   $('[data-act="pilot"] .home-label small')?.remove()
   if(tab===4&&demoMode&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
  }
  saveAccount(true)
  schedule()
  if(ui&&demoMode&&!document.hidden)haptic(true)
  return true
 }
 function resume(){
  if(!advance(Date.now()))schedule()
 }
 function state(){
  if(active())return 'take'
  if(!demoMode||account().balance<1)return 'fund'
  const chosen=settings.slice(0,count)
  if(!chosen.every(t=>validBet(t.bet)))return 'amount'
  if(chosen.some(t=>t.auto&&!target(t.x)))return 'target'
  if(sum(chosen)>demoAccount.balance)return 'short'
  return 'bet'
 }
 const iconGram=()=>$('#fund svg').outerHTML
 const actions=(i,key,label,aria)=>`<button data-act="air:${key}${i}" aria-label="${aria}, ставка ${i+1}">${label}</button>`
 function panel(t,i){
  return `<div class="pilot-ticket" role="group" aria-label="Ставка ${i+1}">
   <div class="ice-stakes">
    <label>${iconGram()}<input class="air-bet" type="text" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Ставка ${i+1} в GRAM" value="${t.bet}"><span>GRAM</span></label>
    ${actions(i,'half','½','Половина')+actions(i,'add','+1','Добавить 1')+actions(i,'plus','+5','Добавить 5')+actions(i,'max','Макс','Максимум')}
   </div>
   <div class="pilot-auto">
    <button class="air-toggle" data-act="air:toggle${i}" role="switch" aria-label="Автовывод ставки ${i+1}"><span class="switch"></span><span>Авто<span class="air-long">вывод</span></span></button>
    <label>×<input class="air-target" type="text" inputmode="decimal" autocomplete="off" maxlength="5" aria-label="Коэффициент автовывода ставки ${i+1}" value="${times(t.x).slice(1)}"></label>
    ${[150,200,500].map(x=>actions(i,'set'+x+'-',fmt(x/100),'Автовывод при '+times(x))).join('')}
   </div>
  </div>`
 }
 function view(){
  const s=active()
  if(s){
   count=s.tickets.length
   s.tickets.forEach((t,i)=>{settings[i]={bet:t.bet,auto:!!t.auto,x:t.auto||settings[i].x}})
  }
  return `<section class="ice-game polar-game pilot-game" aria-label="Пилот">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>ПИЛОТ</h1>
    <button data-act="air:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky">
    <canvas aria-hidden="true"></canvas>
    <div class="orbit-readout"><span id="orbit-phase" role="status"></span><strong id="orbit-x"></strong></div>
    <div class="orbit-payout" hidden>${iconGram()}<strong></strong></div>
    <div class="orbit-receipt" role="status" hidden></div>
   </div></div>
   <div class="ice-desk polar-controls pilot-controls">
    <div class="launch-caption">Ставка<small id="air-balance"></small></div>
    <div class="ice-choices"><div class="ice-track" role="group" aria-label="Количество ставок" style="--slots:2">
     ${btn('air:one','Одна ставка')+btn('air:two','Две ставки')}
    </div></div>
    <div class="pilot-bets">${settings.map(panel).join('')}</div>
    <button class="primary ice-action" id="launch-action" data-act="air:launch"></button>
    <div class="air-collect" hidden>${[0,1].map(i=>`<button class="primary ice-action" data-act="air:take${i}"><b></b><small></small></button>`).join('')}</div>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Пилота»',`<div class="flight-rules">
   <p>Выбери одну или две ставки от 1 до 2 000 GRAM каждая. При взлёте спишется их общая сумма.</p>
   <p>Множитель растёт с ×1,00. Нажми «Забрать» до того, как самолёт улетит. Выплата равна ставке, умноженной на текущий коэффициент.</p>
   <p>У двух ставок один полёт. Забирай каждую отдельно или включи для неё автовывод. Когда одна ставка сыграла, вторая остаётся в полёте.</p>
   <p>Если самолёт улетит до выбранного множителя или точно на нём, эта ставка сгорит. Уже полученная выплата останется на балансе.</p>
   <small>Демо с тестовыми коэффициентами. Полёт продолжается при выходе из игры в этой вкладке.</small>
   ${btn('air:close','Понятно','primary')}</div>`)
 }
 function setCount(index){
  if(active()||count===index+1)return
  count=index+1
  paint(Date.now())
 }
 function limit(i){
  const other=count===2?settings[1-i].bet:0
  return Math.min(2000,Math.floor((demoAccount.balance-other)*100+.00001)/100)
 }
 function bindTicket(root,i){
  const t=settings[i],bet=root.querySelector('.air-bet'),x=root.querySelector('.air-target')
  const toggle=root.querySelector('.air-toggle')
  const presets=Array.from(root.querySelectorAll('[data-act^="air:set"]'))
  const max=root.querySelector('[data-act^="air:max"]')
  const parse=v=>/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(v)?Number(v.replace(',','.')):0
  for(const field of [bet,x]){
   field.onfocus=()=>field.select()
   field.onkeydown=e=>{if(e.key==='Enter')field.blur()}
   field.oninput=()=>{
    if(field===bet)t.bet=parse(bet.value)
    else{t.auto=true;t.x=Math.round(parse(x.value)*100)}
    paint(Date.now())
   }
  }
  let drag
  toggle.onpointerdown=e=>{
   if(e.isPrimary&&e.button===0&&!toggle.disabled){
    drag=e.clientX
    toggle.setPointerCapture(e.pointerId)
   }
  }
  toggle.onpointercancel=()=>{drag=undefined}
  toggle.onclick=e=>{
   if(e.detail&&drag!==undefined&&Math.abs(e.clientX-drag)>8){
    e.stopPropagation()
    if(!active()){t.auto=e.clientX>drag;paint(Date.now())}
   }
   drag=undefined
  }
  return {root,bet,x,toggle,presets,max}
 }
 function mount(){
  resume()
  const root=$('.pilot-game')
  ui={root,track:root.querySelector('.ice-track'),panels:Array.from(root.querySelectorAll('.pilot-ticket'),bindTicket),
   fields:Array.from(root.querySelectorAll('.ice-track button,.pilot-bets :is(input,button)')),
   note:root.querySelector('.launch-note'),launch:$('#launch-action'),group:$('.air-collect'),
   take:Array.from(root.querySelectorAll('.air-collect button')),balance:$('#air-balance'),
   label:$('#orbit-phase'),x:$('#orbit-x'),payout:$('.orbit-payout'),value:$('.orbit-payout strong'),receipt:$('.orbit-receipt')}
  bindLens(ui.track,()=>count-1,setCount)
  for(const b of [ui.launch,...ui.take]){
   const remember=()=>{ui.press={button:b,flight:active(),state:state()}}
   b.onpointerdown=remember
   b.onpointercancel=()=>{ui.press=null}
   b.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){
     if(e.repeat)e.preventDefault()
     else remember()
    }
   }
  }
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
 function paint(now){
  const s=active(),end=demoMode&&result,locked=!!s
  const p=locked?'flying':end?'gone':'ready'
  const x=s?currentX(s,now):end?end.x:100
  const key=[p,count,s?.start,s?.tickets.map(t=>t.out).join('/'),end?.at,demoMode,account().balance,
   ...settings.flatMap(t=>[t.bet,t.x,t.auto])].join(':')
  if(key!==ui.key){
   ui.key=key
   const status=state(),chosen=settings.slice(0,count)
   ui.root.dataset.phase=p
   ui.root.dataset.count=count
   ui.root.dataset.result=!end?'':!end.payout?'lost':end.lost?'partial':'won'
   ui.label.textContent=s?'В полёте':!end?'':!end.payout?'Самолёт улетел':end.lost?'Забрана 1 из 2':'Выиграл'
   ui.receipt.hidden=!end
   if(end)ui.receipt.textContent=(end.payout?(end.lost?'Выплата ':'+')+fmt(end.payout):'−'+fmt(sum(end.tickets)))+' GRAM'
   ui.payout.hidden=!s
   ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
   ui.fields.forEach(el=>el.disabled=locked)
   ui.track.style.setProperty('--pos',(count-1)*100+'%')
   Array.from(ui.track.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===count-1))
   ui.markers=[]
   ui.panels.forEach(({root,bet,x,toggle,presets,max},i)=>{
    const t=settings[i]
    root.hidden=i>=count
    bet.classList.toggle('ice-long',bet.value.length>5)
    bet.setAttribute('aria-invalid',!validBet(t.bet)||status==='short')
    x.setAttribute('aria-invalid',t.auto&&!target(t.x))
    toggle.classList.toggle('on',t.auto)
    toggle.setAttribute('aria-checked',t.auto)
    max.disabled=locked||!demoMode||limit(i)<1
    presets.forEach((b,j)=>b.setAttribute('aria-pressed',t.auto&&[150,200,500][j]===t.x))
    if(i<count&&t.auto&&target(t.x)&&(!s||pending(s.tickets[i])))ui.markers.push(t.x)
    const b=ui.take[i],ticket=s?.tickets[i]
    b.hidden=!ticket
    if(!ticket)return
    b.disabled=!pending(ticket)
    b.querySelector('b').textContent=ticket.out?'Забрано':'Забрать'
    if(count===2)b.setAttribute('aria-label',(ticket.out?'Забрана ставка ':'Забрать ставку ')+(i+1))
   })
   const labels={bet:'Взлететь',fund:'Пополнить баланс',amount:'Ставка от 1 до 2000 GRAM',target:'Укажи от ×1,01 до ×99,99',short:'Недостаточно GRAM'}
   ui.group.hidden=!locked
   ui.launch.hidden=locked
   ui.launch.dataset.state=status
   ui.launch.disabled=!!end||!['bet','fund'].includes(status)
   ui.launch.textContent=labels[status]||''
   if(status==='bet')ui.launch.insertAdjacentHTML('beforeend','<span>'+iconGram()+fmt(sum(chosen))+' GRAM</span>')
   ui.note.textContent=locked?(count===2?'Ставки можно забрать по отдельности':
    s.tickets[0].auto?'Автовывод при '+times(s.tickets[0].auto):'Забери до конца полёта'):
    status==='fund'?'':'Демо · Тестовые коэффициенты'
   ui.prev=null
  }
  if(ui.prev===x)return
  ui.prev=x
  ui.x.textContent=times(x)
  if(s){
   let value=0
   s.tickets.forEach((t,i)=>{
    const n=payout(t.bet,t.out||x)
    value+=n
    ui.take[i].querySelector('small').textContent=fmt(n)+' GRAM'
   })
   ui.value.textContent=(count===2?'Всего ':'')+fmt(cents(value))+' GRAM'
  }
 }
 function draw(stamp){
  lastFrame=stamp
  const now=Date.now()
  advance(now)
  paint(now)
  const end=demoMode&&result,s=active()||end
  scene.draw(stamp,s?Math.max(0,now-s.start):0,end?now-end.at:null,end?.lost,ui.prev,ui.markers,motionPref.off,reduced.matches)
 }
 function tick(stamp){
  if(!ui)return
  frame=requestAnimationFrame(tick)
  if(stamp-lastFrame>=(motionPref.off?64:active()||result?15:32))draw(stamp)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  const now=Date.now()
  advance(now)
  if(v==='launch'||v==='take0'||v==='take1'){
   const press=ui.press
   ui.press=null
   if(press&&(press.flight!==active()||press.state!==state()||press.button.dataset.act!=='air:'+v))return paint(now)
   if(demoMode&&result)return paint(now)
   if(v==='launch'){
    if(state()==='fund')return openTopUp()
    if(state()==='bet')launch(now)
   }else if(active())advance(now,Number(v.at(-1)))
   return paint(now)
  }
  if(active())return
  if(v==='one'||v==='two')return setCount(v==='one'?0:1)
  const i=Number(v.at(-1)),t=settings[i]
  if(!t||i>=count)return
  const op=v.slice(0,-1)
  if(op==='toggle')t.auto=!t.auto
  else if(op.startsWith('set')){
   t.x=Number(op.slice(3,-1));t.auto=true
   ui.panels[i].x.value=times(t.x).slice(1)
  }else{
   if(op==='max'&&demoMode&&limit(i)>=1)t.bet=limit(i)
   else if(op==='half')t.bet/=2
   else if(op==='add'||op==='plus')t.bet+=op==='add'?1:5
   else return
   t.bet=Math.min(2000,Math.max(1,cents(t.bet)))
   ui.panels[i].bet.value=String(t.bet).replace('.',',')
  }
  paint(now)
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history}
})()
