// Local demo. One stake covers the entire series, including unplayed casts.
const fishingGame=(()=>{
 // Keep the original three fish IDs so earlier history remains readable.
 const catches=[
  {name:'Окунь',rate:15,chance:28},
  {name:'Форель',rate:20,chance:13},
  {name:'Золотая рыбка',rate:30,chance:5},
  {name:'Банка',rate:0,chance:33},
  {name:'Сапог',rate:5,chance:20},
  {name:'Сундук',rate:60,chance:1}
 ]
 const order=[3,4,0,1,2,5],counts=[5,10,15]
 const period=2200,biteAt=890,liftAt=1120,revealAt=1390,settleAt=1980
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=i=>'×'+fmt(catches[i].rate/10)
 const gem=()=>$('#fund svg').outerHTML
 const sprite=i=>`<i class="catch-art species-${i}" role="img" aria-label="${catches[i].name} ${times(i)}"></i>`
 const cents=n=>Math.round(n*100)/100
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const validFish=i=>Number.isInteger(i)&&i>=0&&i<3
 const validItems=list=>Array.isArray(list)&&list.every(i=>Number.isInteger(i)&&!!catches[i])
 const legacyText={caught:'Есть улов!',early:'Слишком рано!',late:'Сорвалась!'}
 const round=()=>demoAccount.fishing
 const current=()=>demoMode?round():null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const signed=n=>(n<0?'−':n>0?'+':'')+fmt(Math.abs(n))+' GRAM'
 let ui,bet=5,count=10,frame,timer
 function pick(){
  let roll=Math.random()*100
  for(const i of order){
   roll-=catches[i].chance
   if(roll<0)return i
  }
  return order[order.length-1]
 }
 // Rates are tenths. Round only once, so even 1 GRAM across 15 casts
 // has no lost remainder. Unused portions are returned at face value.
 function payout(stake,n,items){
  const tenths=items.reduce((sum,id)=>sum+catches[id].rate,10*(n-items.length))
  return Math.round(Math.round(stake*100)*tenths/(10*n))/100
 }
 function validRound(s){
  if(!s||!validBet(s.bet))return false
  if(s.items===undefined)return validFish(s.kind)&&Number.isInteger(s.delay)&&s.delay>=1800&&s.delay<=4200&&
   Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<s.delay+[1200,800,500][s.kind]
  return validItems(s.items)&&counts.includes(s.items.length)&&Number.isInteger(s.limit)&&s.limit>=1&&
   s.limit<=s.items.length&&Number.isSafeInteger(s.start)&&s.start>=0&&s.start<=Date.now()+60000
 }
 function validHistory(row){
  if(!validBet(row.cost))return false
  if(row.items===undefined)return validFish(row.kind)&&['caught','early','late'].includes(row.reason)&&
   row.payout===(row.reason==='caught'?payout(row.cost,1,[row.kind]):0)
  return counts.includes(row.count)&&validItems(row.items)&&row.items.length>=1&&row.items.length<=row.count&&
   row.payout===payout(row.cost,row.count,row.items)
 }
 function history(row,time,moneyLabel){
  const body=row.items?`<div>Забросы ${row.items.length} из ${row.count}<small>Итог ${signed(cents(row.payout-row.cost))}</small></div>`:
   `${sprite(row.kind)}<div>${legacyText[row.reason]}<small>${catches[row.kind].name} · ${times(row.kind)}</small></div>`
  return `<li><div class="history-case"><img src="arctic-fishing.webp" alt=""><div>Рыбалка<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${moneyLabel(row.cost)}</div></div>
   <ul><li>${body}${moneyLabel(row.payout)}</li></ul>
   ${row.items?`<div class="lake-history">${row.items.map(sprite).join('')}</div>`:''}</li>`
 }
 const finishAt=s=>s.start+(s.limit-1)*period+settleAt
 function position(s,now){
  const time=Math.max(0,now-s.start)
  const index=Math.min(s.limit-1,Math.floor(time/period))
  const elapsed=time-index*period
  const phase=elapsed>=revealAt?'haul':elapsed>=liftAt?'pull':elapsed>=biteAt?'bite':elapsed>=520?'wait':'cast'
  return {index,elapsed,phase,shown:index+(phase==='haul'?1:0)}
 }
 function settle(now){
  const s=round()
  if(!s||now<finishAt(s))return
  clearTimeout(timer)
  const items=s.items.slice(0,s.limit),n=s.items.length
  const row={style:'fishing',at:finishAt(s),ids:[],cost:s.bet,count:n,items,payout:payout(s.bet,n,items)}
  delete demoAccount.fishing
  demoAccount.balance=money(demoAccount.balance+row.payout)
  if(ui&&demoMode&&now-row.at<3000){
   ui.result=row
   ui.lockUntil=now+650
   if(!document.hidden)haptic(true)
  }
  saveAccount(true)
  saveHistory(row,true)
  $('[data-act="fishing"] .home-label small')?.remove()
  if(tab===4&&demoMode&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
 }
 function resume(){
  clearTimeout(timer)
  // Retire a paid, unfinished round from the previous reaction game once.
  if(round()&&!round().items){
   demoAccount.balance=money(demoAccount.balance+round().bet)
   delete demoAccount.fishing
   saveAccount(true)
  }
  const now=Date.now()
  settle(now)
  if(round())timer=setTimeout(resume,Math.max(1,finishAt(round())-now+1))
 }
 function start(now){
  if(round()||state()!=='ready'||!ui.loaded||now<ui.lockUntil)return
  ui.result=null
  ui.lockUntil=now+420
  // Save the complete draw once. Reopening the game never rerolls the catch.
  demoAccount.fishing={bet,start:now,items:Array.from({length:count},pick),limit:count}
  demoAccount.balance=money(demoAccount.balance-bet)
  saveAccount(true)
  resume()
 }
 function stop(now){
  const s=current()
  if(!s||now<ui.lockUntil)return
  if(now>=finishAt(s))return settle(now)
  // The cast in the water is committed. Never reveal or pay the next one.
  s.limit=position(s,now).index+1
  saveAccount(true)
  resume()
 }
 function view(){
  const s=current()
  if(s){count=s.items.length;bet=s.bet}
  if(!validBet(bet))bet=5
  return `<section class="ice-game polar-game fishing-game" aria-label="Рыбалка">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>РЫБАЛКА</h1>
    <button data-act="cast:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky lake">
    <canvas aria-hidden="true"></canvas>
    <div class="lake-info">
     <div class="lake-prizes" aria-label="Возможный улов">${order.map(i=>`<span>${sprite(i)}${times(i)}</span>`).join('')}</div>
     <div role="status" aria-atomic="true"></div>
    </div>
   </div></div>
   <div class="ice-desk polar-controls fishing-controls">
    <div class="launch-caption">Ставка на серию<small id="lake-balance"></small></div>
    <div class="ice-stakes">
     <label>${gem()}<input aria-label="Ставка на серию в GRAM" id="ice-bet" type="text" inputmode="decimal" maxlength="7" value="${String(bet).replace('.',',')}" autocomplete="off"><span>GRAM</span></label>
     <button data-act="cast:half" aria-label="Половина ставки">½</button>
     ${btn('cast:add','+1')+btn('cast:plus','+5')+btn('cast:max','Макс')}
    </div>
    <div class="ice-choices"><span>Забросы</span><div class="ice-track" role="group" aria-label="Число забросов" style="--slots:3;--pos:${counts.indexOf(count)*100}%">
     ${counts.map((n,i)=>btn('cast:'+i,n)).join('')}
    </div></div>
    <div class="lake-series" hidden>
     <div class="lake-progress"><span></span><strong></strong></div>
     <div class="lake-slots" aria-label="Улов по забросам"></div>
    </div>
    <button class="primary ice-action" id="launch-action" data-act="cast:main"></button>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Рыбалку»',`<div class="flight-rules lake-rules">
   <p>Выбери 5, 10 или 15 забросов и ставку от 1 до 2 000 GRAM на всю серию. Нажми «Закинуть удочку». Тюлень сам ловит и вытягивает улов.</p>
   <p>Ставка делится поровну. При ставке 10 GRAM на 5 забросов на каждый приходится 2 GRAM. Банка принесёт 0, а форель — 4 GRAM.</p>
   ${order.map(i=>`<div>${sprite(i)}${catches[i].name}<span>${catches[i].chance}%</span><b>${times(i)}</b></div>`).join('')}
   <p>Каждый заброс независим. Сумма округляется один раз в конце серии. Больше ставки потерять нельзя.</p>
   <p>«Закончить» останавливает серию после текущего заброса. Получишь улов и неиспользованную часть ставки. При выходе из игры серия продолжается.</p>
   ${btn('cast:close','Понятно','primary')}</div>`)
 }
 function state(){
  if(!demoMode)return 'fund'
  if(account().balance<1)return 'cases'
  if(!validBet(bet))return 'amount'
  return bet>account().balance?'short':'ready'
 }
 function tone(delta){return delta<0?'lost':delta>0?'won':''}
 function progress(s,pos){
  const n=s.items.length
  const total=payout(s.bet,n,s.items.slice(0,pos.shown))
  const diff=cents(total-s.bet)
  const k=s.items[pos.index],revealed=pos.phase==='haul'
  const heading=revealed?catches[k].name+' '+times(k):pos.phase==='bite'||pos.phase==='pull'?'Клюёт!':'К выплате'
  ui.status.innerHTML=heading+'<strong>'+fmt(total)+' GRAM</strong>'
  ui.root.dataset.result=revealed?tone(catches[k].rate-10):''
  ui.number.textContent='Заброс '+(pos.index+1)+' из '+n
  ui.delta.textContent=signed(diff)
  ui.delta.dataset.tone=tone(diff)
  if(ui.shown!==pos.shown||ui.index!==pos.index||ui.slots.childElementCount!==n){
   ui.slots.style.setProperty('--count',n)
   ui.slots.innerHTML=s.items.map((id,i)=>i<pos.shown?sprite(id):
    `<i class="empty-slot${i===pos.index?' next':''}" aria-hidden="true"></i>`).join('')
   ui.index=pos.index
   ui.shown=pos.shown
  }
  const last=pos.index+1===s.limit
  ui.button.disabled=last||Date.now()<ui.lockUntil
  ui.button.textContent=last?'Завершаем…':'Закончить'
  ui.note.textContent=last&&s.limit<n?'Остановка после этого заброса':'Демо · Ставка '+fmt(s.bet)+' GRAM'
 }
 function refresh(){
  if(!ui)return
  const s=current(),now=Date.now(),pos=s?position(s,now):null,r=ui.result
  const {root,button,track,input}=ui
  root.dataset.phase=pos?pos.phase:r?'result':'idle'
  root.dataset.result=''
  ui.series.hidden=!s
  ui.stakes.hidden=ui.choices.hidden=!!s
  ui.prizes.hidden=!!(s||r)
  ui.fields.forEach(el=>el.disabled=!!s)
  ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
  if(s)return progress(s,pos)
  ui.shown=ui.index=-1
  const type=state()
  const labels={fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM',ready:'Закинуть удочку'}
  ui.max.disabled=!demoMode||account().balance<1
  input.classList.toggle('ice-long',input.value.length>5)
  input.setAttribute('aria-invalid',['amount','short'].includes(type))
  if(!track.classList.contains('pressed'))track.style.setProperty('--pos',counts.indexOf(count)*100+'%')
  Array.from(track.children).forEach((el,i)=>el.setAttribute('aria-pressed',counts[i]===count))
  if(r){
   const diff=cents(r.payout-r.cost)
   root.dataset.result=tone(diff)
   ui.status.innerHTML='Выплата '+fmt(r.payout)+' GRAM<strong>'+(diff===0?'Без изменений':signed(diff))+'</strong>'
  }else ui.status.textContent=''
  button.disabled=now<ui.lockUntil||!ui.loaded||['short','amount'].includes(type)
  button.innerHTML=!ui.loaded?'Загрузка…':labels[type]+(type==='ready'?'<span>'+gem()+fmt(bet)+' GRAM</span>':'')
  ui.note.textContent=r?'Завершено забросов '+r.items.length+' из '+r.count:
   type==='cases'?'Демо · Продай подарок из кейса для ставки':(demoMode?'Демо · ':'')+'Ставка на всю серию'
 }
 function tick(){
  const now=Date.now()
  settle(now)
  const s=current(),pos=s?position(s,now):null
  const unlock=ui.lockUntil&&now>=ui.lockUntil
  const expired=ui.result&&now-ui.result.at>=3000
  if(unlock)ui.lockUntil=0
  if(expired)ui.result=null
  if(unlock||expired||pos&&(pos.phase!==ui.root.dataset.phase||pos.index!==ui.index)){
   if(pos?.phase==='haul'&&pos.shown!==ui.shown&&!document.hidden)haptic()
   refresh()
  }
  const r=ui.result,phase=ui.root.dataset.phase
  const still=motionPref.off||reduced.matches,stamp=performance.now()
  if(ui.loaded&&!document.hidden&&(phase!==ui.lastPhase||stamp-ui.lastDraw>=(still?120:s||r?15:32))){
   const id=pos?s.items[pos.index]:r?r.items[r.items.length-1]:0
   const age=pos?Math.max(0,pos.elapsed-liftAt):r?now-r.at+settleAt-liftAt:0
   const release=pos&&pos.index+1<s.limit&&!still?Math.max(0,1-(period-pos.elapsed)/220):0
   ui.scene.draw(stamp,phase,id,pos?.elapsed||0,biteAt,age,still,release)
   if(!ui.lastPhase)ui.root.classList.add('lake-ready')
   ui.lastPhase=phase
   ui.lastDraw=stamp
  }
  frame=requestAnimationFrame(tick)
 }
 function choose(i){
  if(!ui||current()||!Number.isInteger(i)||!counts[i])return
  ui.result=null
  count=counts[i]
  refresh()
 }
 function mount(){
  resume()
  const root=$('.fishing-game'),input=$('#ice-bet'),track=root.querySelector('.ice-track'),button=$('#launch-action')
  ui={root,input,track,button,balance:$('#lake-balance'),note:root.querySelector('.launch-note'),
   status:root.querySelector('[role=status]'),prizes:$('.lake-prizes'),max:root.querySelector('[data-act="cast:max"]'),
   series:$('.lake-series'),slots:$('.lake-slots'),number:$('.lake-progress span'),delta:$('.lake-progress strong'),
   stakes:root.querySelector('.ice-stakes'),choices:root.querySelector('.ice-choices'),
   fields:root.querySelectorAll('.ice-stakes input,.ice-stakes button,.ice-track button'),lockUntil:0,lastDraw:0}
  const owner=ui
  ui.scene=createFishingScene(root.querySelector('canvas'),()=>{if(ui===owner){ui.loaded=true;refresh()}})
  bindLens(track,()=>counts.indexOf(count),choose)
  input.onfocus=()=>input.select()
  input.oninput=()=>{
   ui.result=null
   bet=/^\d+(?:[.,]\d{0,2})?$/.test(input.value)?Number(input.value.replace(',','.')):0
   refresh()
  }
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  button.onkeydown=e=>{if(e.repeat)e.preventDefault()}
  // A press that began on "Finish" cannot start another series on release.
  let pressed
  button.onpointerdown=()=>{pressed=current()}
  button.onclick=e=>{if(e.detail&&pressed!==current())e.stopPropagation()}
  refresh()
  tick()
 }
 function unmount(){
  if(!ui)return
  cancelAnimationFrame(frame)
  ui.scene.destroy()
  ui=null
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui||dialog.open)return
  if(v==='rules')return rules()
  if(v==='main'){
   if(ui.button.disabled||document.hidden)return
   if(current())return stop(Date.now())
   if(state()==='fund')return openTopUp()
   if(state()==='cases')return go(1)
   return start(Date.now())
  }
  if(current())return
  if(counts[Number(v)])return choose(Number(v))
  const amounts={half:bet/2,add:bet+1,plus:bet+5,max:Math.floor(account().balance*100+.00001)/100}
  if(!Number.isFinite(amounts[v]))return
  ui.result=null
  bet=Math.min(2000,Math.max(1,cents(amounts[v])))
  ui.input.value=String(bet).replace('.',',')
  refresh()
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history,refresh}
})()
