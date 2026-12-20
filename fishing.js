// Local skill game. The only random value is the time until a visible bite.
const fishingGame=(()=>{
 const fish=[
  {name:'Окунь',rate:15,window:1200},
  {name:'Форель',rate:20,window:800},
  {name:'Золотая',rate:30,window:500}
 ]
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const clock=i=>fmt(fish[i].window/1000)+' с'
 const times=i=>'×'+fmt(fish[i].rate/10)
 const gem=()=>$('#fund svg').outerHTML
 const sprite=i=>`<i class="catch-art species-${i}" aria-hidden="true"></i>`
 const cents=n=>Math.round(n*100)/100
 const price=(n,i)=>Math.round(Math.round(n*100)*fish[i].rate/10)/100
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const validFish=i=>Number.isInteger(i)&&i>=0&&i<fish.length
 const current=()=>demoMode?demoAccount.fishing:null
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const resultText={caught:'Есть улов!',early:'Слишком рано!',late:'Сорвалась!'}
 let ui,bet=5,kind=0,frame
 function validRound(s){
  return !!s&&validBet(s.bet)&&validFish(s.kind)&&Number.isInteger(s.delay)&&s.delay>=1800&&s.delay<=4200&&
   Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<s.delay+fish[s.kind].window
 }
 function validHistory(row){
  return validBet(row.cost)&&validFish(row.kind)&&['caught','early','late'].includes(row.reason)&&
   row.payout===(row.reason==='caught'?price(row.cost,row.kind):0)
 }
 function history(row,time,moneyLabel){
  const k=row.kind
  return `<li><div class="history-case"><img src="arctic-fishing.webp" alt=""><div>Рыбалка<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${moneyLabel(row.cost)}</div></div>
   <ul><li>${sprite(k)}<div>${resultText[row.reason]}<small>${fish[k].name} · ${times(k)}</small></div>${moneyLabel(row.payout)}</li></ul></li>`
 }
 function view(){
  const s=current()
  if(s){kind=s.kind;bet=s.bet}
  if(!validBet(bet))bet=5
  return `<section class="ice-game polar-game fishing-game" aria-label="Рыбалка">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>РЫБАЛКА</h1>
    <button data-act="cast:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky lake">
    <canvas aria-hidden="true"></canvas>
    <div class="lake-info"><div role="status" aria-atomic="true"></div>
     <div class="catch-time" aria-hidden="true"><i></i></div></div>
   </div></div>
   <div class="ice-desk polar-controls fishing-controls">
    <div class="launch-caption">Ставка<small id="lake-balance"></small></div>
    <div class="ice-stakes">
     <label>${gem()}<input aria-label="Ставка в GRAM" id="ice-bet" type="text" inputmode="decimal" maxlength="7" value="${String(bet).replace('.',',')}" autocomplete="off"><span>GRAM</span></label>
     <button data-act="cast:half" aria-label="Половина ставки">½</button>
     ${btn('cast:add','+1')+btn('cast:plus','+5')+btn('cast:max','Макс')}
    </div>
    <div class="launch-caption">Рыба<small id="lake-time"></small></div>
    <div class="ice-choices"><div class="ice-track" role="group" aria-label="Выбери рыбу" style="--slots:3;--pos:${kind*100}%">
     ${fish.map((f,i)=>btn('cast:'+i,sprite(i)+'<span>'+f.name+'<small>'+times(i)+'</small></span>')).join('')}
    </div></div>
    <button class="primary ice-action" id="launch-action" data-act="cast:main"></button>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Рыбалку»',`<div class="flight-rules lake-rules">
   <p>Выбери рыбу, поставь от 1 до 2 000 GRAM и забрось удочку.</p>
   <p>Поплавок слегка качается. Когда он нырнёт и появится «Клюёт!», нажми «Подсечь» или пробел. Если нажмёшь раньше или опоздаешь, ставка сгорит.</p>
   ${fish.map((f,i)=>`<div>${sprite(i)}${f.name}<span>${clock(i)}</span><b>${times(i)}</b></div>`).join('')}
   <p>Успел — получишь ставку, умноженную на коэффициент рыбы. Например, за окуня при ставке 10 GRAM получишь 15 GRAM.</p>
   <p>При выходе в меню или сворачивании игры рыбалка встанет на паузу.</p>
   ${btn('cast:close','Понятно','primary')}</div>`)
 }
 function state(){
  if(!demoMode)return 'fund'
  if(account().balance<1)return 'cases'
  if(!validBet(bet))return 'amount'
  return bet>account().balance?'short':'ready'
 }
 function phase(){
  const s=current()
  if(!s)return ui.result?'result':'idle'
  if(ui.paused)return 'paused'
  return s.elapsed>=s.delay?'bite':s.elapsed<520?'cast':'wait'
 }
 function refresh(){
  if(!ui)return
  const p=phase(),r=ui.result,playing=!!current(),type=state()
  const labels={fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM',ready:'Забросить'}
  const {root,button,track,input}=ui
  root.dataset.phase=p
  root.dataset.result=r?r.payout?'won':'lost':''
  ui.fields.forEach(el=>el.disabled=playing)
  ui.max.disabled=playing||!demoMode||account().balance<1
  input.classList.toggle('ice-long',input.value.length>5)
  input.setAttribute('aria-invalid',!playing&&['amount','short'].includes(type))
  ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
  ui.time.textContent='Множитель '+times(kind)
  if(!track.classList.contains('pressed'))track.style.setProperty('--pos',kind*100+'%')
  Array.from(track.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===kind))
  const waiting=p==='cast'||p==='wait'
  const value=validBet(bet)?fmt(price(bet,kind))+' GRAM':'—'
  ui.status.innerHTML=p==='paused'?'<strong>Пауза</strong>':p==='bite'?'<strong>Клюёт!</strong>':
   waiting?'<strong>Ждём поклёвку</strong>':r?`${resultText[r.reason]}<strong>${r.payout?'+'+fmt(r.payout):'−'+fmt(r.cost)} GRAM</strong>`:
   'За улов<strong>'+value+'</strong>'
  button.disabled=playing?p==='cast':!ui.loaded||!!ui.lock||['short','amount'].includes(type)
  button.innerHTML=playing?(p==='paused'?'Продолжить':'Подсечь'):
   (!ui.loaded?'Загрузка…':ui.lock?'Забросить':labels[type]+(type==='ready'?'<span>'+gem()+fmt(bet)+' GRAM</span>':''))
  ui.note.textContent=playing?(p==='paused'?'Ставка сохранена · '+fmt(bet)+' GRAM':
   p==='bite'?'Подсекай сейчас!':'Дождись сигнала «Клюёт!»'):
   type==='cases'?'Демо · Продай подарок из кейса для ставки':(demoMode?'Демо · ':'')+'На подсечку '+clock(kind)
 }
 function clearResult(){
  clearTimeout(ui.lock)
  clearTimeout(ui.reset)
  ui.lock=null
  ui.result=null
 }
 function cast(now){
  if(current()||state()!=='ready'||ui.lock||!ui.loaded)return
  clearResult()
  demoAccount.balance=money(demoAccount.balance-bet)
  demoAccount.fishing={bet,kind,delay:1800+Math.floor(Math.random()*2401),elapsed:0}
  ui.lastTick=now
  ui.paused=false
  saveAccount(true)
 }
 function finish(reason,now){
  const s=current()
  if(!s)return
  const payout=reason==='caught'?price(s.bet,s.kind):0
  const row={style:'fishing',ids:[],at:Date.now(),cost:s.bet,kind:s.kind,reason,payout}
  delete demoAccount.fishing
  demoAccount.balance=money(demoAccount.balance+payout)
  ui.result={...row,at:now}
  ui.lock=setTimeout(()=>{ui.lock=null;refresh()},900)
  ui.reset=setTimeout(()=>{clearResult();refresh()},2500)
  saveAccount(true)
  saveHistory(row,true)
  haptic(true)
 }
 // Don't charge the player for a stalled frame. Use the same clock for input and paint.
 const elapsedAt=(s,now)=>s.elapsed+Math.min(100,Math.max(0,now-ui.lastTick))
 function advance(now){
  const s=current()
  if(!s||ui.paused)return
  const before=phase()
  const elapsed=elapsedAt(s,now)
  ui.lastTick=now
  // Start the reaction window on the first frame that displays the bite.
  if(s.elapsed<s.delay&&elapsed>=s.delay){
   s.elapsed=s.delay
   saveAccount(true)
   haptic(true)
  }else if(elapsed>=s.delay+fish[s.kind].window)finish('late',now)
  else{
   s.elapsed=elapsed
   if(phase()!==before)refresh()
  }
 }
 function hook(){
  const s=current()
  if(!s||ui.paused||dialog.open||document.hidden||s.elapsed<520)return
  const now=performance.now()
  finish(s.elapsed<s.delay?'early':elapsedAt(s,now)<s.delay+fish[s.kind].window?'caught':'late',now)
 }
 function pause(){
  if(!ui||!current()||ui.paused)return
  ui.paused=true
  saveAccount(true)
 }
 function tick(){
  const now=performance.now()
  if(dialog.open||document.hidden)pause()
  advance(now)
  const p=phase(),s=current(),r=ui.result
  if(p==='bite')ui.bar.style.transform='scaleX('+(1-(s.elapsed-s.delay)/fish[kind].window)+')'
  const still=motionPref.off||reduced.matches
  if(!document.hidden&&(p!==ui.lastPhase||now-ui.lastDraw>=(still?120:s||r?15:32))){
   ui.scene.draw(now,p,kind,s?.elapsed||0,s?.delay||0,r?.reason,r?now-r.at:0,still)
   ui.lastPhase=p
   ui.lastDraw=now
  }
  frame=requestAnimationFrame(tick)
 }
 function choose(i){
  if(!ui||current()||ui.lock||!validFish(i))return
  clearResult()
  kind=i
  refresh()
 }
 function hotkey(e){
  if(e.code!=='Space'||!current()||ui.paused||dialog.open||e.target.matches('input')||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  if(!e.repeat)hook()
 }
 function mount(){
  const root=$('.fishing-game'),input=$('#ice-bet'),track=root.querySelector('.ice-track'),button=$('#launch-action')
  ui={root,input,track,button,balance:$('#lake-balance'),time:$('#lake-time'),note:root.querySelector('.launch-note'),
   status:root.querySelector('[role=status]'),bar:root.querySelector('.catch-time i'),max:root.querySelector('[data-act="cast:max"]'),
   fields:root.querySelectorAll('.ice-stakes input,.ice-stakes button,.ice-track button'),paused:!!current(),lastDraw:0}
  const owner=ui
  ui.scene=createFishingScene(root.querySelector('canvas'),()=>{if(ui===owner){ui.loaded=true;refresh()}})
  bindLens(track,()=>kind,choose)
  input.onfocus=()=>input.select()
  input.oninput=()=>{
   clearResult()
   bet=/^\d+(?:[.,]\d{0,2})?$/.test(input.value)?Number(input.value.replace(',','.')):0
   refresh()
  }
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  button.onkeydown=e=>{if(e.repeat)e.preventDefault()}
  // Judge a hook at first contact. The matching release must never start another cast.
  let hooked=false
  button.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   hooked=!!current()&&!ui.paused&&!button.disabled
   if(hooked)hook()
  }
  button.onclick=e=>{
   if(hooked&&e.detail)e.stopPropagation()
   hooked=false
  }
  document.addEventListener('keydown',hotkey)
  document.addEventListener('visibilitychange',pause)
  window.addEventListener('pagehide',pause)
  refresh()
  tick()
 }
 function unmount(){
  if(!ui)return
  pause()
  cancelAnimationFrame(frame)
  clearResult()
  document.removeEventListener('keydown',hotkey)
  document.removeEventListener('visibilitychange',pause)
  window.removeEventListener('pagehide',pause)
  ui.scene.destroy()
  ui=null
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules'){pause();return rules()}
  if(v==='main'){
   if(ui.button.disabled||dialog.open||document.hidden)return
   if(current()){
    if(!ui.paused)return hook()
    ui.lastTick=performance.now()
    ui.paused=false
    refresh()
    return
   }
   if(state()==='fund')return openTopUp()
   if(state()==='cases')return go(1)
   return cast(performance.now())
  }
  if(current()||ui.lock)return
  if(validFish(Number(v)))return choose(Number(v))
  const amounts={half:bet/2,add:bet+1,plus:bet+5,max:Math.floor(account().balance*100+.00001)/100}
  if(!Number.isFinite(amounts[v]))return
  clearResult()
  bet=Math.min(2000,Math.max(1,cents(amounts[v])))
  ui.input.value=String(bet).replace('.',',')
  refresh()
 }
 return {view,mount,unmount,action,validRound,validHistory,history,refresh}
})()
