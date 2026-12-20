// A paid demo round owns its whole catch list, including any free casts.
const fishingGame=(()=>{
 // Stable IDs keep old catches and unfinished trips readable. Rates are tenths.
 const catches=[
  {name:'Окунь',rate:15,chance:28},
  {name:'Форель',rate:20,chance:13,bonusChance:8},
  {name:'Золотая рыбка',rate:30,chance:5},
  {name:'Банка',rate:0,chance:33},
  {name:'Сапог',rate:5,chance:20},
  {name:'Сундук',rate:60,chance:1},
  {name:'Золотая уточка',rate:0,chance:0,bonusChance:5}
 ]
 const duck=6,extra=2,pack=15,speeds=[1,2,5]
 const order=[3,4,0,1,2,5,duck]
 const period=2200,biteAt=890,liftAt=1120,revealAt=1390,settleAt=1980
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const cents=n=>Math.round(n*100)/100
 const cost=(stake,n)=>cents(stake*(n??1))
 const times=i=>i===duck?'+'+extra:'×'+fmt(catches[i].rate/10)
 const gem=()=>$('#fund svg').outerHTML
 const gram=n=>fmt(n)+' GRAM'+gem()
 const sprite=i=>`<i class="catch-art species-${i}" role="img" aria-label="${catches[i].name} ${times(i)}${i===duck?' заброса':''}"></i>`
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const validFish=i=>Number.isInteger(i)&&i>=0&&i<3
 const validItems=list=>Array.isArray(list)&&list.every(i=>Number.isInteger(i)&&!!catches[i])
 const legacyText={caught:'Есть улов!',early:'Слишком рано!',late:'Сорвалась!'}
 const round=()=>demoAccount.fishing
 const current=()=>demoMode?round():null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const signed=n=>(n<0?'−':n>0?'+':'')+fmt(Math.abs(n))+' GRAM'
 let ui,bet=5,speed=1,frame,timer,watchdog
 function pick(bonus){
  let roll=Math.random()*100
  for(const id of order){
   const item=catches[id]
   roll-=bonus?(item.bonusChance??item.chance):item.chance
   if(roll<0)return id
  }
  return bonus?duck:5
 }
 const extraCount=list=>list.filter(id=>id===duck).length*extra
 function validDraw(n,list){
  return validItems(list)&&(n===1?list.length===1&&list[0]!==duck:
   n===pack&&list.length===pack+extraCount(list.slice(0,pack))&&!list.includes(duck,pack))
 }
 function payout(stake,items){
  const tenths=items.reduce((sum,id)=>sum+catches[id].rate,0)
  return Math.round(Math.round(stake*100)*tenths/10)/100
 }
 // Previous versions split the price between casts and refunded unused parts.
 function legacyPayout(stake,n,items){
  const tenths=items.reduce((sum,id)=>sum+catches[id].rate,10*(n-items.length))
  return Math.round(Math.round(stake*100)*tenths/(10*n))/100
 }
 const legacyItems=items=>validItems(items)&&!items.includes(duck)
 const length=s=>s.limit??s.items.length
 const duration=s=>(length(s)-1)*period+settleAt
 const elapsed=(s,now)=>(s.offset??0)+Math.max(0,now-s.start)*(s.speed??1)
 const finishAt=s=>s.start+Math.ceil((duration(s)-(s.offset??0))/(s.speed??1))
 function validRound(s){
  if(!s||!validBet(s.bet))return false
  if(s.items===undefined)return validFish(s.kind)&&Number.isInteger(s.delay)&&s.delay>=1800&&s.delay<=4200&&
   Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<s.delay+[1200,800,500][s.kind]
  if(!Number.isSafeInteger(s.start)||s.start<0||s.start>Date.now()+60000)return false
  const valid=s.count===undefined?
   legacyItems(s.items)&&[5,10,15].includes(s.items.length)&&Number.isInteger(s.limit)&&s.limit>=1&&s.limit<=s.items.length:
   s.limit===undefined&&validDraw(s.count,s.items)
  return valid&&speeds.includes(s.speed??1)&&Number.isSafeInteger(s.offset??0)&&(s.offset??0)>=0&&(s.offset??0)<duration(s)
 }
 function validHistory(row){
  if(row.bet!==undefined)return validBet(row.bet)&&validDraw(row.count,row.items)&&
   row.cost===cost(row.bet,row.count)&&row.payout===payout(row.bet,row.items)
  if(!validBet(row.cost))return false
  if(row.items===undefined)return validFish(row.kind)&&['caught','early','late'].includes(row.reason)&&
   row.payout===(row.reason==='caught'?legacyPayout(row.cost,1,[row.kind]):0)
  return [5,10,15].includes(row.count)&&legacyItems(row.items)&&row.items.length>=1&&row.items.length<=row.count&&
   row.payout===legacyPayout(row.cost,row.count,row.items)
 }
 function history(row,time,moneyLabel){
  const bonus=row.bet!==undefined&&row.count===pack
  const label=row.bet===undefined?'Забросы '+row.items?.length+' из '+row.count:
   (bonus?'Бонус':'Заброс')+' · '+row.count+(row.items.length>row.count?' + '+(row.items.length-row.count):'')
  const body=row.items?`<div>${label}<small>Итог ${signed(cents(row.payout-row.cost))}</small></div>`:
   `${sprite(row.kind)}<div>${legacyText[row.reason]}<small>${catches[row.kind].name} · ${times(row.kind)}</small></div>`
  return `<li><div class="history-case"><img src="arctic-fishing.webp" alt=""><div>Рыбалка<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>${bonus?'Цена бонуса':'Ставка'}</small>${moneyLabel(row.cost)}</div></div>
   <ul><li>${body}${moneyLabel(row.payout)}</li></ul>
   ${row.items?`<div class="lake-history">${row.items.map(sprite).join('')}</div>`:''}</li>`
 }
 function position(s,now){
  const time=elapsed(s,now)
  const index=Math.min(length(s)-1,Math.floor(time/period))
  const ms=time-index*period
  const phase=ms>=revealAt?'haul':ms>=liftAt?'pull':ms>=biteAt?'bite':ms>=520?'wait':'cast'
  return {index,elapsed:ms,phase,shown:index+(phase==='haul'?1:0)}
 }
 function settle(now){
  const s=round()
  if(!s||now<finishAt(s))return
  clearTimeout(timer)
  const row={style:'fishing',at:finishAt(s),ids:[],items:s.items.slice(0,length(s))}
  if(s.count===undefined){
   row.cost=s.bet
   row.count=s.items.length
   row.payout=legacyPayout(s.bet,row.count,row.items)
  }else{
   row.bet=s.bet
   row.count=s.count
   row.cost=cost(s.bet,s.count)
   row.payout=payout(s.bet,row.items)
  }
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
 function start(n){
  const now=Date.now()
  if(round()||state()!=='ready'||!ui.loaded||now<ui.lockUntil||cost(bet,n)>demoAccount.balance)return
  ui.result=null
  const items=Array.from({length:n},()=>pick(n===pack))
  const extras=extraCount(items)
  for(let i=0;i<extras;i++)items.push(pick(false))
  demoAccount.fishing={bet,count:n,start:now,offset:0,speed,items}
  demoAccount.balance=money(demoAccount.balance-cost(bet,n))
  saveAccount(true)
  resume()
 }
 function changeSpeed(index){
  if(!speeds[index]||!ui)return
  const now=Date.now()
  settle(now)
  const s=current()
  speed=speeds[index]
  if(s&&s.speed!==speed){
   // Anchor to the current animation frame before changing the time scale.
   s.offset=elapsed(s,now)
   s.start=now
   s.speed=speed
   saveAccount(true)
   resume()
  }else refresh()
 }
 function view(){
  const s=current()
  if(s){speed=s.speed??1;bet=s.bet}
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
     <div class="lake-prizes" aria-label="Возможный улов за один заброс">${order.filter(i=>i!==duck).map(i=>`<span>${sprite(i)}${times(i)}</span>`).join('')}</div>
     <div role="status" aria-atomic="true"></div>
    </div>
   </div></div>
   <div class="ice-desk polar-controls fishing-controls">
    <div class="launch-caption">Ставка<small id="lake-balance"></small></div>
    <div class="ice-stakes">
     <label><input aria-label="Ставка в GRAM" id="ice-bet" type="text" inputmode="decimal" maxlength="7" value="${String(bet).replace('.',',')}" autocomplete="off"><span>GRAM</span>${gem()}</label>
     <button data-act="cast:half" aria-label="Половина ставки">½</button>
     ${btn('cast:add','+1')+btn('cast:plus','+5')+btn('cast:max','Макс')}
    </div>
    <div class="lake-progress" hidden><span></span><strong></strong></div>
    <div class="ice-choices"><span>Скорость</span><div class="ice-track" role="group" aria-label="Скорость рыбалки" style="--slots:3">
     ${speeds.map((n,i)=>btn('cast:speed'+i,n+'×')).join('')}
    </div></div>
    <div class="lake-actions">
     <button class="ice-action" id="launch-action" data-act="cast:main"></button>
     <button class="ice-action" data-act="cast:bonus" aria-haspopup="dialog"></button>
    </div>
    <div class="lake-slots" aria-label="Улов по забросам" hidden></div>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function table(){
  return `<div class="lake-odds">
   <div><span>Предмет</span><span>Один</span><span>Бонус</span><span>Улов</span></div>
   ${order.map(i=>`<div><span>${sprite(i)}${catches[i].name}</span><span>${i===duck?'—':catches[i].chance+'%'}</span><span>${catches[i].bonusChance??catches[i].chance}%</span><b>${times(i)}</b></div>`).join('')}
  </div>`
 }
 function rules(buy=false){
  const total=cost(bet,pack)
  const enough=demoAccount.balance>=total
  if(buy)return popup('Бонус на 15 забросов',`<div class="flight-rules lake-rules lake-offer">
   ${sprite(duck)}
   <p>${pack} × ${fmt(bet)} GRAM = <b>${fmt(total)} GRAM</b></p>
   <p>Каждая золотая уточка даёт <b>+2 заброса</b> без доплаты. В дополнительных забросах уточек нет.</p>
   <details><summary>Предметы и шансы</summary>${table()}</details>
   <small>Серия пройдёт автоматически до конца. Весь улов зачислим одной выплатой.</small>
   <button data-act="cast:buy" class="primary" ${enough?'':'disabled'}>${enough?'Купить за '+gram(total):'Недостаточно GRAM'}</button>
   ${btn('cast:close','Отмена','lake-cancel')}</div>`)
  popup('Как играть в «Рыбалку»',`<div class="flight-rules lake-rules">
   <p>Выбери ставку от 1 до 2 000 GRAM. «Закинуть удочку» запускает один заброс. Бонус стоит ${pack} ставок и даёт ${pack} забросов с шансом на дополнительные.</p>
   <p>Улов умножает ставку за один заброс. Выплаты складываются и зачисляются в конце.</p>
   ${table()}
   <p>Золотая уточка выпадает только в первых ${pack} забросах бонуса. Вместо GRAM она даёт два бесплатных заброса с шансами из колонки «Один».</p>
   <p>Серия идёт до конца даже при выходе из режима. Скорость можно менять в любой момент.</p>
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
  const visible=s.items.slice(0,pos.shown),bonus=s.count===pack
  const added=extraCount(visible),n=s.count===undefined?s.limit:s.count+added
  const total=s.count===undefined?legacyPayout(s.bet,s.items.length,visible):payout(s.bet,visible)
  const k=s.items[pos.index],revealed=pos.phase==='haul'
  const heading=revealed?(k===duck?'Уточка · +2 заброса':catches[k].name+' '+times(k)):
   pos.phase==='bite'||pos.phase==='pull'?'Клюёт!':'К выплате'
  ui.status.innerHTML=heading+'<strong>'+gram(total)+'</strong>'
  ui.root.dataset.result=revealed?(k===duck?'extra':tone(catches[k].rate-10)):''
  ui.number.textContent='Заброс '+(pos.index+1)+' из '+n
  ui.price.innerHTML=(bonus?'Бонус':'Ставка')+' · '+gram(cost(s.bet,s.count))
  if(ui.shown!==pos.shown||ui.index!==pos.index||ui.slots.childElementCount!==n){
   const previous=ui.slots.childElementCount
   const rows=n>30?3:n>15?2:1
   ui.slots.style.setProperty('--cols',Math.ceil(n/rows))
   ui.slots.style.setProperty('--rows',rows)
   ui.slots.innerHTML=Array.from({length:n},(_,i)=>i<pos.shown?sprite(s.items[i]):
    `<i class="empty-slot${i===pos.index?' next':''}${bonus&&i>=pack?' free':''}" aria-hidden="true"></i>`).join('')
   if(previous&&n>previous&&bonus&&!motionPref.off){
    // Keep the award legible even when the next cast starts at 5×.
    ui.number.animate([
     {color:'#ffdf76',textShadow:'0 0 12px #ffae00',transform:'scale(1.06)'},
     {color:'#fff3ae',offset:.65},{color:'#f1fcff',transform:'scale(1)'}
    ],{duration:940,easing:'ease-out'})
    const slots=Array.from(ui.slots.children).slice(-extra)
    slots.forEach((slot,i)=>slot.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.45)',offset:.62},{transform:'scale(1)',opacity:1}],
     {duration:420,delay:90*i,fill:'backwards',easing:'ease-out'}))
   }
   ui.index=pos.index
   ui.shown=pos.shown
  }
  ui.note.textContent=added?'Дополнительные забросы · +'+added:bonus?'Демо · Бонусная серия':'Демо · Рыбалка'
 }
 function refresh(){
  if(!ui)return
  const s=current(),now=Date.now(),pos=s?position(s,now):null,r=ui.result
  const {root,button,track,input,bonus}=ui
  root.dataset.phase=pos?pos.phase:r?'result':'idle'
  root.dataset.result=''
  ui.progress.hidden=ui.slots.hidden=!s
  ui.stakes.hidden=ui.actions.hidden=!!s
  ui.prizes.hidden=!!(s||r)
  ui.fields.forEach(el=>el.disabled=!!s)
  ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
  if(!track.classList.contains('pressed'))track.style.setProperty('--pos',speeds.indexOf(speed)*100+'%')
  Array.from(track.children).forEach((el,i)=>el.setAttribute('aria-pressed',speeds[i]===speed))
  if(s)return progress(s,pos)
  ui.shown=ui.index=-1
  if(ui.slots.childElementCount)ui.slots.replaceChildren()
  const type=state()
  const labels={fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM',ready:'Закинуть удочку'}
  ui.max.disabled=!demoMode||account().balance<1
  input.classList.toggle('ice-long',input.value.length>5)
  input.setAttribute('aria-invalid',['amount','short'].includes(type))
  if(r){
   const diff=cents(r.payout-r.cost)
   root.dataset.result=tone(diff)
   ui.status.innerHTML=diff<0?'<strong>−'+gram(-diff)+'</strong>':
    diff===0?'Ничья · Возврат<strong>'+gram(r.cost)+'</strong>':'Победа!<strong>+'+gram(r.payout)+'</strong>'
  }else ui.status.textContent=''
  button.disabled=now<ui.lockUntil||!ui.loaded||['short','amount'].includes(type)
  button.innerHTML=!ui.loaded?'Загрузка…':labels[type]+(type==='ready'?'<span>'+gram(bet)+'</span>':'')
  bonus.hidden=!demoMode||type==='cases'
  bonus.disabled=button.disabled
  bonus.innerHTML='Бонус · 15 забросов'+(validBet(bet)?'<span>'+gram(cost(bet,pack))+'</span>':'')
  ui.note.textContent=r?'Забросов выполнено · '+r.items.length:
   type==='cases'?'Демо · Продай подарок из кейса для ставки':demoMode?'Демо · Уточка в бонусе даёт +2 заброса':''
 }
 function update(stamp){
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
  const r=ui.result,phase=ui.root.dataset.phase,still=motionPref.off
  if(ui.loaded&&!document.hidden&&(phase!==ui.lastPhase||stamp-ui.lastDraw>=(still?90:s||r?15:32))){
   const id=pos?s.items[pos.index]:r?r.items.at(-1):0
   const age=pos?Math.max(0,pos.elapsed-liftAt):r?now-r.at+settleAt-liftAt:0
   const release=pos&&pos.index+1<length(s)&&!still?Math.max(0,1-(period-pos.elapsed)/220):0
   ui.scene.draw(stamp,phase,id,pos?.elapsed||0,biteAt,age,still,release,reduced.matches)
   if(!ui.lastPhase)ui.root.classList.add('lake-ready')
   ui.lastPhase=phase
   ui.lastDraw=stamp
  }
 }
 function tick(stamp){
  frame=requestAnimationFrame(tick)
  update(stamp)
 }
 function mount(){
  resume()
  const root=$('.fishing-game'),input=$('#ice-bet'),track=root.querySelector('.ice-track'),button=$('#launch-action')
  ui={root,input,track,button,balance:$('#lake-balance'),note:root.querySelector('.launch-note'),
   status:root.querySelector('[role=status]'),prizes:$('.lake-prizes'),max:root.querySelector('[data-act="cast:max"]'),
   actions:$('.lake-actions'),bonus:root.querySelector('[data-act="cast:bonus"]'),
   progress:$('.lake-progress'),slots:$('.lake-slots'),number:$('.lake-progress span'),price:$('.lake-progress strong'),
   stakes:root.querySelector('.ice-stakes'),fields:root.querySelectorAll('.ice-stakes input,.ice-stakes button,.lake-actions button'),
   lockUntil:0,lastDraw:0}
  const owner=ui
  ui.scene=createFishingScene(root.querySelector('canvas'),()=>{if(ui===owner){ui.loaded=true;refresh()}})
  bindLens(track,()=>speeds.indexOf(speed),changeSpeed)
  input.onfocus=()=>input.select()
  input.oninput=()=>{
   ui.result=null
   bet=/^\d+(?:[.,]\d{0,2})?$/.test(input.value)?Number(input.value.replace(',','.')):0
   refresh()
  }
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  ui.actions.onkeydown=e=>{if(e.repeat)e.preventDefault()}
  refresh()
  tick(performance.now())
  // Some desktop WebViews throttle rAF even in the foreground.
  watchdog=setInterval(()=>{
   const now=performance.now()
   if(!document.hidden&&now-ui.lastDraw>(current()?48:120))update(now)
  },50)
 }
 function unmount(){
  if(!ui)return
  cancelAnimationFrame(frame)
  clearInterval(watchdog)
  ui.scene.destroy()
  ui=null
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui||document.hidden)return
  if(v==='buy'&&dialog.open&&dialog.querySelector('[data-act="cast:buy"]:enabled')){
   const owner=ui
   return dismissModal(dialog,()=>{if(ui===owner&&!document.hidden)start(pack)})
  }
  if(dialog.open)return
  if(v==='rules')return rules()
  if(v.startsWith('speed'))return changeSpeed(Number(v.slice(5)))
  if(current())return
  if(v==='bonus'&&!ui.bonus.disabled&&state()==='ready')return rules(true)
  if(v==='main'){
   if(ui.button.disabled)return
   if(state()==='fund')return openTopUp()
   if(state()==='cases')return go(1)
   return start(1)
  }
  const amounts={half:bet/2,add:bet+1,plus:bet+5,max:Math.floor(account().balance*100+.00001)/100}
  if(!Number.isFinite(amounts[v]))return
  ui.result=null
  bet=Math.min(2000,Math.max(1,cents(amounts[v])))
  ui.input.value=String(bet).replace('.',',')
  refresh()
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history,refresh}
})()
