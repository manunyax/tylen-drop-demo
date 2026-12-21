function createFishingGame(wallet){
 const demo=wallet===demoAccount
 const funded=()=>demo||wallet.funded
 // Stable IDs keep history readable. Multipliers are tenths, weights are basis points.
 const catches=[
  {name:'Окунь',rate:15,single:1480,bonus:1250},
  {name:'Форель',rate:20,single:180,bonus:1200},
  {name:'Золотая рыбка',rate:30,single:55,bonus:10},
  {name:'Банка',rate:10,single:1200,bonus:5220},
  {name:'Сапог',rate:5,single:4220,bonus:1846},
  {name:'Сундук',rate:50,single:345,bonus:5},
  {name:'Золотая уточка',rate:0,single:0,bonus:200},
  {name:'Ледяная корона',rate:100,single:165,bonus:9},
  {name:'Плюшевый хаски',rate:2,single:2350,bonus:260},
  {name:'Золотая корона',rate:200,single:5,bonus:0}
 ]
 const perch=0,trout=1,gold=2,can=3,boot=4,chest=5,duck=6,crown=7,husky=8,goldCrown=9
 const extra=5,pack=15,speeds=[1,2,5],version=4,scale=10000
 const maxBet=200,maxBonus=2000,legacyMaxBet=2000
 const order=[husky,boot,can,perch,trout,gold,chest,crown,goldCrown,duck]
 // This order controls which prizes share a stratum. Keep it independent of the UI.
 const bonusOrder=[husky,crown,boot,trout,gold,perch,chest,can,duck]
 const period=2200,biteAt=890,liftAt=1120,revealAt=1390,settleAt=1980,resultTime=1600
 const fmt=n=>n.toLocaleString('ru-RU',Math.abs(n)>=1e15?{notation:'scientific',maximumSignificantDigits:6}:{maximumFractionDigits:2})
 const cents=n=>Math.round(n*100)/100
 const cost=(stake,n)=>n===pack?Math.min(maxBonus,cents(stake*pack)):stake
 // A saved series and its history keep the price charged when it began.
 const roundCost=s=>s.version>=3?cost(s.bet,s.count):cents(s.bet*(s.count??1))
 function rate(i,v){
  if(i===can&&(v??1)<4)return 0
  if(i===chest&&v===undefined)return 60
  return catches[i].rate
 }
 const extraFor=v=>v===undefined?2:extra
 const times=(i,v)=>i===duck?'+'+extraFor(v):'×'+fmt(rate(i,v)/10)
 const gem=()=>$('#fund svg').outerHTML
 const gram=n=>fmt(n)+' GRAM'+gem()
 const sprite=(i,v)=>`<i class="catch-art species-${i}" role="img" aria-label="${catches[i].name} ${times(i,v)}${i===duck?(v===undefined?' заброса':' забросов'):''}"></i>`
 const validBet=(n,limit=maxBet)=>Number.isFinite(n)&&n>=1&&n<=limit&&cents(n)===n
 const validStake=s=>validBet(s.bet,s.version>=3?maxBet:legacyMaxBet)
 const validFish=i=>Number.isInteger(i)&&i>=0&&i<3
 const validItems=list=>Array.isArray(list)&&list.every(i=>Number.isInteger(i)&&!!catches[i])
 const legacyText={caught:'Есть улов!',early:'Слишком рано!',late:'Сорвалась!'}
 const round=()=>wallet.fishing
 const current=()=>round()
 const signed=n=>(n<0?'−':n>0?'+':'')+fmt(Math.abs(n))+' GRAM'
 let ui,bet=5,speed=1,stopLoop,timer,seenOffer
 const offerKey=()=>'tylen.fishing.offer.v2.'+(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||'guest')
 function firstOffer(){
  const key=offerKey()
  if(seenOffer===key)return false
  try{if(localStorage.getItem(key)==='1')return false}catch{}
  return true
 }
 // One uniform draw per equal part of the weighted table. Shuffling preserves
 // the published odds at each position while limiting repeated losses.
 function pick(n,index,roll=gameMath.index(scale)){
  let ticket=index*scale+roll
  for(const id of n===1?order:bonusOrder){
   ticket-=n*(n===1?catches[id].single:catches[id].bonus)
   if(ticket<0)return n===extra&&id===duck?perch:id
  }
  throw new Error('Incomplete fishing weights')
 }
 function draw(n){
  const items=Array.from({length:n},(_,i)=>pick(n,i))
  for(let i=n-1;i>0;i--){
   const j=gameMath.index(i+1)
   const item=items[i]
   items[i]=items[j]
   items[j]=item
  }
  return items
 }
 const extraCount=(list,v)=>list.filter(id=>id===duck).length*extraFor(v)
 function validDraw(s){
  const {count:n,items:list}=s
  if(!validItems(list)||![undefined,2,3,version].includes(s.version))return false
  if((s.version===undefined&&list.includes(crown))||(s.version!==version&&list.includes(husky)))return false
  if(list.includes(goldCrown)&&(s.version!==version||n!==1))return false
  return n===1?list.length===1&&list[0]!==duck:
   n===pack&&list.length===pack+extraCount(list.slice(0,pack),s.version)&&!list.includes(duck,pack)
 }
 // Only the purchase price leaves the wallet. Round each cast to the amount
 // shown on screen, then use that balance for the next multiplier.
 function payout(s,items=s.items){
  const stake=Math.round(s.bet*100)
  if(s.version===undefined){
   const tenths=items.reduce((sum,id)=>sum+rate(id,s.version),0)
   return Math.round(stake*tenths/10)/100
  }
  if(s.count===1)return items.length?Math.round(stake*rate(items[0],s.version)/10)/100:0
  let balance=Math.round(roundCost(s)*100)
  for(const id of items){
   const multiplier=rate(id,s.version)
   if(multiplier>0&&multiplier!==10)balance=Math.round(balance*multiplier/10)
  }
  return balance/100
 }
 // Previous versions split the price between casts and refunded unused parts.
 function legacyPayout(stake,n,items){
  const tenths=items.reduce((sum,id)=>sum+rate(id),10*(n-items.length))
  return Math.round(Math.round(stake*100)*tenths/(10*n))/100
 }
 const legacyItems=items=>validItems(items)&&items.every(i=>i<duck)
 const length=s=>s.limit??s.items.length
 const duration=s=>(length(s)-1)*period+settleAt
 const elapsed=(s,now)=>(s.offset??0)+Math.max(0,now-s.start)*(s.speed??1)
 const finishAt=s=>s.start+Math.ceil((duration(s)-(s.offset??0))/(s.speed??1))
 function validRound(s){
  if(!s||!validStake(s))return false
  if(s.items===undefined)return validFish(s.kind)&&Number.isInteger(s.delay)&&s.delay>=1800&&s.delay<=4200&&
   Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<s.delay+[1200,800,500][s.kind]
  if(!Number.isSafeInteger(s.start)||s.start<0||s.start>Date.now()+60000)return false
  const valid=s.count===undefined?
   legacyItems(s.items)&&[5,10,15].includes(s.items.length)&&Number.isInteger(s.limit)&&s.limit>=1&&s.limit<=s.items.length:
   s.limit===undefined&&validDraw(s)
  return valid&&speeds.includes(s.speed??1)&&Number.isSafeInteger(s.offset??0)&&(s.offset??0)>=0&&(s.offset??0)<duration(s)
 }
 function validHistory(row){
  if(row.bet!==undefined)return validStake(row)&&validDraw(row)&&
   row.cost===roundCost(row)&&row.payout===payout(row)
  if(!validBet(row.cost,legacyMaxBet))return false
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
   ${row.items?`<div class="lake-history">${row.items.map(i=>sprite(i,row.version)).join('')}</div>`:''}</li>`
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
   row.version=s.version
   row.count=s.count
   row.cost=roundCost(row)
   row.payout=payout(row)
  }
  delete wallet.fishing
  wallet.balance=money(wallet.balance+row.payout)
  if(ui&&demoMode===demo&&now-row.at<resultTime){
   ui.result=row
   if(!document.hidden)haptic(true)
  }
  recordRound(row,demo)
  saveAccount(demo)
  if(demoMode===demo)$('[data-act="fishing"] .home-label small')?.remove()
  if(tab===4&&demoMode===demo&&$('#profile-stats'))$('#profile-stats').innerHTML=profileStats()
 }
 function resume(){
  clearTimeout(timer)
  // Retire a paid, unfinished round from the previous reaction game once.
  if(round()&&!round().items){
   wallet.balance=money(wallet.balance+round().bet)
   delete wallet.fishing
   saveAccount(demo)
  }
  const now=Date.now()
  settle(now)
  if(round())timer=setTimeout(resume,Math.max(1,finishAt(round())-now+1))
 }
 function catchList(n){
  const items=draw(n)
  const extras=extraCount(items,version)
  for(let i=0;i<extras;i+=extra)items.push(...draw(extra))
  return items
 }
 function start(n){
  const now=Date.now()
  if(round()||state()!=='ready'||!ui.loaded||cost(bet,n)>wallet.balance)return
  ui.result=null
  const boosted=useComeback(wallet)
  const items=bonusRules.best(()=>catchList(n),list=>payout({version,bet,count:n},list),boosted)
  wallet.fishing={version,bet,count:n,start:now,offset:0,speed,items,boosted}
  wallet.balance=money(wallet.balance-cost(bet,n))
  saveAccount(demo)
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
   saveAccount(demo)
   resume()
  }else refresh()
 }
 function view(){
  const s=current()
  if(s){speed=s.speed??1;bet=Math.min(maxBet,s.bet)}
  if(!validBet(bet))bet=5
  return `<section class="ice-game polar-game fishing-game" aria-label="Рыбалка">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>РЫБАЛКА</h1>
    <button data-act="cast:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit" data-game-motion><div class="orbit-sky lake">
    <canvas aria-hidden="true"></canvas>
    <div class="lake-info">
     <div class="lake-prizes" aria-label="Возможный улов за один заброс">${order.filter(i=>i!==duck).map(i=>`<span>${sprite(i,version)}${times(i,version)}</span>`).join('')}</div>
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
    <div class="lake-progress" data-game-motion hidden><span></span><strong></strong></div>
    <div class="ice-choices"><span>Скорость</span><div class="ice-track" role="group" aria-label="Скорость рыбалки" style="--slots:3">
     ${speeds.map((n,i)=>btn('cast:speed'+i,n+'×')).join('')}
    </div></div>
    <div class="lake-actions">
     <button class="ice-action" id="launch-action" data-act="cast:main"></button>
     <button class="ice-action" data-act="cast:bonus" aria-haspopup="dialog"></button>
    </div>
    <div class="lake-slots" data-game-motion aria-label="Улов по забросам" hidden></div>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function table(){
  return `<div class="lake-odds">
   <div><span>Предмет</span><span>Один</span><span>Бонус</span><span>Улов</span></div>
   ${order.map(i=>`<div><span>${sprite(i,version)}${catches[i].name}</span><span>${i===duck?'—':fmt(catches[i].single/100)+'%'}</span><span>${fmt(catches[i].bonus/100)}%</span><b>${times(i,version)}</b></div>`).join('')}
  </div>`
 }
 const packRules=`<p>В обычном раунде средний возврат за серию составляет около 100% её цены. В редких случаях можно потерять почти всю цену бонуса.</p>
   <p>Таблица описывает один вариант улова. При камбэке в демо игра выбирает более дорогой из двух вариантов за одну ставку.</p>
   <p>Улов перемешивается перед стартом. За первые 15 забросов сапог выпадает до четырёх раз, хаски и уточка — максимум по одному разу.</p>
   <p>В таблице указаны шансы на один заброс до начала серии. По мере вылова предметов шансы меняются.</p>`
 const duckRules=`<p>В ${fmt(pack*catches[duck].bonus/100)}% серий попадается уточка. Она сохраняет сумму и даёт ещё ${extra} забросов. В них вместо уточки выпадает окунь. Его шанс растёт до ${fmt((catches[perch].bonus+catches[duck].bonus)/100)}%, остальные шансы — как в колонке «Бонус».</p>`
 function rules(buy=false){
  const total=cost(bet,pack)
  const enough=wallet.balance>=total
  if(buy)return popup('Бонус на 15 забросов',`<div class="flight-rules lake-rules lake-offer">
   ${sprite(duck,version)}
   <p>${total===maxBonus?'Максимальная цена бонуса —':pack+' × '+fmt(bet)+' GRAM ='} <b>${fmt(total)} GRAM</b></p>
   <p>Серия начнётся с <b>${fmt(total)} GRAM</b>. Банка ×1 сохраняет сумму, сапог оставляет половину, хаски — пятую часть. Уточка даёт <b>+5 забросов</b>.</p>
   <details><summary>Предметы и шансы</summary>${packRules}${table()}${duckRules}</details>
   <small>В конце серии вернём всю оставшуюся сумму. В следующий раз кнопка бонуса сразу запустит покупку по указанной цене.</small>
   <button data-act="cast:buy" class="primary" ${enough?'':'disabled'}>${enough?'Купить за '+gram(total):'Недостаточно GRAM'}</button>
   ${btn('cast:close','Отмена','lake-cancel')}</div>`)
  popup('Как играть в «Рыбалку»',`<div class="flight-rules lake-rules">
   <p>Один заброс стоит от 1 до ${maxBet} GRAM. Бонус даёт ${pack} забросов и стоит ${pack} ставок, но не больше ${fmt(maxBonus)} GRAM.</p>
   <p>В одиночной игре приз умножает ставку. В бонусе начинаешь с цены покупки. Каждый заброс умножает текущую сумму с округлением до сотых.</p>
   <p>Банка ×1 сохраняет сумму. Сапог ×0,5 оставляет половину, хаски ×0,2 — пятую часть. Например, из 75 GRAM после хаски останется 15 GRAM.</p>
   ${packRules}${table()}${duckRules}
   <p>Цена списывается один раз. В конце весь остаток вернётся на баланс, даже если он меньше цены покупки.</p>
   <p>Серия идёт до конца даже при выходе из режима. Скорость можно менять в любой момент.</p>
   ${btn('cast:close','Понятно','primary')}</div>`)
 }
 function state(){
  if(!funded()||(!demo&&wallet.balance<1))return 'fund'
  if(wallet.balance<1)return 'cases'
  if(!validBet(bet))return 'amount'
  return bet>wallet.balance?'short':'ready'
 }
 function tone(delta){return delta<0?'lost':delta>0?'won':''}
 function showAmount(heading,amount,sign=''){
  const label=sign+fmt(amount)
  ui.status.style.setProperty('--chars',label.length)
  ui.status.innerHTML=heading+'<strong>'+label+resultUnit()+'</strong>'
 }
 function progress(s,pos){
  const visible=s.items.slice(0,pos.shown),bonus=s.count===pack
  const added=extraCount(visible,s.version),n=s.count===undefined?s.limit:s.count+added
  const total=s.count===undefined?legacyPayout(s.bet,s.items.length,visible):payout(s,visible)
  const k=s.items[pos.index],revealed=pos.phase==='haul'
  const rolling=bonus&&s.version!==undefined
  let heading=pos.phase==='bite'||pos.phase==='pull'?'Клюёт!':rolling?'Баланс бонуса':'К выплате'
  if(revealed){
   if(k===duck)heading=s.version===undefined?'Уточка · +2 заброса':'Уточка · +5 забросов'
   else if(k===can&&rolling)heading='Банка '+times(k,s.version)+' · Без изменений'
   else if(rolling)heading=catches[k].name+' · '+fmt(payout(s,visible.slice(0,-1)))+' '+times(k,s.version)
   else heading=catches[k].name+' '+times(k,s.version)
  }
  showAmount(heading,total)
  ui.root.dataset.result=revealed?(k===duck?'extra':rolling&&k===can?'':tone(rate(k,s.version)-10)):''
  ui.number.textContent='Заброс '+(pos.index+1)+' из '+n
  ui.price.innerHTML=(bonus?'Бонус':'Ставка')+' · '+gram(roundCost(s))
  if(ui.shown!==pos.shown||ui.index!==pos.index||ui.slots.childElementCount!==n){
   const previous=ui.slots.childElementCount
   const rows=n>30?3:n>15?2:1
   ui.slots.style.setProperty('--cols',Math.ceil(n/rows))
   ui.slots.style.setProperty('--rows',rows)
   // Keep the five new slots mounted across the next cast, even at 5×.
   if(n<previous||pos.shown<ui.shown)ui.slots.replaceChildren()
   while(ui.slots.childElementCount<n){
    const free=bonus&&ui.slots.childElementCount>=pack
    ui.slots.insertAdjacentHTML('beforeend','<i class="empty-slot'+(free?' free':'')+'" aria-hidden="true"></i>')
   }
   for(let i=0;i<pos.shown;i++){
    const slot=ui.slots.children[i]
    if(slot.classList.contains('empty-slot'))slot.outerHTML=sprite(s.items[i],s.version)
   }
   ui.slots.querySelector('.next')?.classList.remove('next')
   if(!revealed)ui.slots.children[pos.index]?.classList.add('next')
   if(previous&&n>previous&&bonus){
    // Keep the award legible even when the next cast starts at 5×.
    ui.number.animate([
     {color:'#ffdf76',textShadow:'0 0 12px #ffae00',transform:'scale(1.06)'},
     {color:'#fff3ae',offset:.65},{color:'#f1fcff',transform:'scale(1)'}
    ],{duration:940,easing:'ease-out'})
    const slots=Array.from(ui.slots.children).slice(-extraFor(s.version))
    slots.forEach((slot,i)=>slot.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.45)',offset:.62},{transform:'scale(1)',opacity:1}],
     {duration:340,delay:50*i,fill:'backwards',easing:'ease-out'}))
   }
   ui.index=pos.index
   ui.shown=pos.shown
  }
  ui.note.textContent=added?'Дополнительные забросы · +'+added:(demo?'Демо · ':'')+(bonus?'Бонусная серия':'Рыбалка')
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
  ui.balance.textContent='Доступно '+formatBalance(wallet.balance)+' GRAM'
  if(!track.classList.contains('pressed'))track.style.setProperty('--pos',speeds.indexOf(speed)*100+'%')
  Array.from(track.children).forEach((el,i)=>el.setAttribute('aria-pressed',speeds[i]===speed))
  if(s)return progress(s,pos)
  ui.shown=ui.index=-1
  if(ui.slots.childElementCount)ui.slots.replaceChildren()
  const type=state()
  const labels={fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до '+maxBet+' GRAM',short:'Недостаточно GRAM',ready:'Закинуть удочку'}
  ui.max.disabled=!funded()||wallet.balance<1
  input.classList.toggle('ice-long',input.value.length>5)
  input.setAttribute('aria-invalid',['amount','short'].includes(type))
  if(r){
   const diff=cents(r.payout-r.cost)
   root.dataset.result=tone(diff)
   if(diff<0)showAmount('Не повезло!',-diff,'−')
   else if(diff===0)showAmount('Ничья · Возврат',r.cost)
   else showAmount('Хороший улов!',r.payout,'+')
  }else ui.status.textContent=''
  button.disabled=!ui.loaded||['short','amount'].includes(type)
  button.innerHTML=!ui.loaded?'Загрузка…':labels[type]+(type==='ready'?'<span>'+gram(bet)+'</span>':'')
  bonus.hidden=type==='fund'||type==='cases'
  const shortBonus=type==='ready'&&cost(bet,pack)>wallet.balance
  bonus.disabled=button.disabled||shortBonus
  bonus.innerHTML='Бонус · 15 забросов'+(validBet(bet)?'<span>'+gram(cost(bet,pack))+'</span>':'')
  ui.note.textContent=r?'Забросов выполнено · '+r.items.length:
   type==='cases'?'Демо · Продай подарок из кейса для ставки':shortBonus?'Недостаточно GRAM для бонуса':
   type==='fund'?'':(demo?'Демо · ':'')+'Уточка в бонусе даёт +5 забросов'
 }
 function update(stamp){
  const now=Date.now()
  settle(now)
  const s=current(),pos=s?position(s,now):null
  const expired=ui.result&&now-ui.result.at>=resultTime
  if(expired)ui.result=null
  if(expired||pos&&(pos.phase!==ui.root.dataset.phase||pos.index!==ui.index)){
   if(pos?.phase==='haul'&&pos.shown!==ui.shown&&!document.hidden)haptic()
   refresh()
  }
  const r=ui.result,phase=ui.root.dataset.phase
  if(ui.loaded){
   const id=pos?s.items[pos.index]:r?r.items.at(-1):0
   const age=pos?Math.max(0,pos.elapsed-liftAt):r?now-r.at+settleAt-liftAt:0
   const left=pos&&pos.index+1<length(s)?period-pos.elapsed:r?resultTime-(now-r.at):Infinity
   const release=Math.max(0,1-left/220)
   ui.scene.draw(stamp,phase,id,pos?.elapsed||0,biteAt,age,release,extraFor((s||r)?.version))
   if(!ui.painted)ui.root.classList.add('lake-ready')
   ui.painted=true
  }
 }
 function mount(){
  resume()
  const root=$('.fishing-game'),input=$('#ice-bet'),track=root.querySelector('.ice-track'),button=$('#launch-action')
  ui={root,input,track,button,balance:$('#lake-balance'),note:root.querySelector('.launch-note'),
   status:root.querySelector('[role=status]'),prizes:$('.lake-prizes'),max:root.querySelector('[data-act="cast:max"]'),
   actions:$('.lake-actions'),bonus:root.querySelector('[data-act="cast:bonus"]'),
   progress:$('.lake-progress'),slots:$('.lake-slots'),number:$('.lake-progress span'),price:$('.lake-progress strong'),
   stakes:root.querySelector('.ice-stakes'),fields:root.querySelectorAll('.ice-stakes input,.ice-stakes button,.lake-actions button'),
   painted:false}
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
  stopLoop=startSceneLoop(update,()=>current()||ui.result)
 }
 function unmount(){
  if(!ui)return
  stopLoop()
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
  if(v==='bonus'&&!ui.bonus.disabled&&state()==='ready'){
   if(!firstOffer())return start(pack)
   rules(true)
   seenOffer=offerKey()
   try{localStorage.setItem(seenOffer,'1')}catch{}
   return
  }
  if(v==='main'){
   if(ui.button.disabled)return
   if(state()==='fund')return openTopUp()
   if(state()==='cases')return go(1)
   return start(1)
  }
  const amounts={half:bet/2,add:bet+1,plus:bet+5,max:Math.floor(wallet.balance*100+.00001)/100}
  if(!Number.isFinite(amounts[v]))return
  ui.result=null
  bet=Math.min(maxBet,Math.max(1,cents(amounts[v])))
  ui.input.value=String(bet).replace('.',',')
  refresh()
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history,refresh}
}
