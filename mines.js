function createMinesGame(wallet){
 const demo=wallet===demoAccount
 const funded=()=>demo||wallet.funded
 const size=25, presets=[1,3,5,7,10,15,24], minBet=1, maxBet=2000
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=n=>'×'+n.toFixed(2).replace('.',',')
 const cents=n=>Math.round(n*100)/100
 const sprite=kind=>`<span class="ice-art ${kind}" aria-hidden="true"></span>`
 const diamond=()=>$('#fund svg').outerHTML
 const round=()=>wallet.mines
 let count=3, amount=5, result=null

 // Keep the price promised by a saved board until that round settles.
 function multiplier(mines,hits){
  if(!hits)return 1
  const board=round()
  if(board&&!board.math)return cents(1+hits*mines*.05)
  const survival=gameMath.safeChance(mines,Math.min(hits,size-mines))
  return (board?.math===2?Math.round(99/survival):gameMath.cashout(survival))/100
 }
 const payout=(bet,mines,hits)=>Math.round(Math.round(bet*100)*Math.round(multiplier(mines,hits)*100)/100)/100
 const enough=()=>wallet.balance>=amount
 const validAmount=n=>Number.isFinite(n)&&n>=.01&&n===cents(n)
 const validBet=n=>validAmount(n)&&n>=minBet&&n<=maxBet
 const indices=a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>=0&&n<size)
 function validRound(r){
  // Rounds already paid for before the limit changed can still be finished.
  return !!r&&validAmount(r.bet)&&indices(r.mines)&&r.mines.length>0&&r.mines.length<size&&
   indices(r.hits)&&r.hits.length<size-r.mines.length&&new Set([...r.mines,...r.hits]).size===r.mines.length+r.hits.length&&
   (r.backup===undefined||demo&&r.boosted===true&&indices(r.backup)&&r.backup.length===r.mines.length&&
    new Set([...r.backup,...r.hits]).size===r.backup.length+r.hits.length)
 }
 // Keep the stored fish count compatible with earlier demo history.
 function validHistory(row){
  return Number.isInteger(row.count)&&row.count>=1&&row.count<size&&Number.isInteger(row.fish)&&
   row.fish>=0&&row.fish<=size-row.count&&Number.isFinite(row.payout)&&row.payout>=0
 }
 function history(row,time,price){
  return `<li><div class="history-case"><img src="arctic-mines.webp" alt=""><div>Мины<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${price(row.cost)}</div></div>
   <ul><li>${sprite(row.payout?'seal':'bomb')}<div>${row.payout?'Выигрыш':'Мина'}<small>Тюленей — ${row.fish} · Мин — ${row.count}</small></div>${price(row.payout)}</li></ul></li>`
 }
 function view(){
  const r=round()
  if(r){count=r.mines.length;amount=r.bet}
  else if(!presets.includes(count))count=3
  result=null
  return `<section class="ice-game" aria-label="Мины">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <button data-act="ice:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="ice-water">
    <h1>МИНЫ${sprite('mascot')}</h1>
    <div class="ice-field" role="group" aria-label="Поле 5 на 5">
     ${Array.from({length:size},(_,i)=>`<button class="ice-cell" data-act="ice:${i}" disabled>${sprite('floe')}</button>`).join('')}
    </div>
    <div class="ice-score">
     <span>${sprite('seal')}<b id="ice-seals"></b></span>
     <strong id="ice-outcome" role="status"></strong>
     <span><b id="ice-count"></b>${sprite('bomb')}</span>
    </div>
   </div>
   <div class="ice-desk">
    <div class="ice-options">
     <label class="ice-caption" for="ice-bet">Ставка <small id="ice-available"></small></label>
     <div class="ice-stakes">
      <label><input aria-label="Ставка в GRAM" title="От ${minBet} до ${fmt(maxBet)} GRAM" id="ice-bet" type="text" inputmode="decimal" autocomplete="off" maxlength="12" value="${amount}" placeholder="Ставка"><span>GRAM</span>${diamond()}</label>
      ${btn('ice:half','½')+btn('ice:add1','+1')+btn('ice:add5','+5')+btn('ice:max','Макс')}
     </div>
     <div class="ice-caption">Количество мин</div>
     <div class="ice-choices" role="group" aria-label="Количество мин">
      <span>Мины</span>
      <div class="ice-track" style="--slots:${presets.length};--pos:${presets.indexOf(count)*100}%">
       ${presets.map(n=>`<button data-act="iceCount:${n}">${n}</button>`).join('')}
      </div>
     </div>
    </div>
    <div class="ice-preview"><div class="ice-caption">Следующие шаги</div><div id="ice-steps"></div></div>
    <div class="ice-footer">
     ${btn('ice:action','','primary ice-action')}
     <div class="ice-hint"></div>
    </div>
   </div>
  </section>`
 }
 function mount(){
  bindLens($('.ice-track'),()=>presets.indexOf(count),i=>choose(presets[i]))
  const input=$('#ice-bet')
  input.oninput=()=>{
   const value=input.value.trim().replace(',','.')
   amount=/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(value)?Number(value):0
   updateOptions()
  }
  input.onfocus=()=>input.select()
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  paint()
 }
 function paint(last=-1){
  const active=round(), r=active||result
  const cells=$('.ice-field').children
  for(let i=0;i<size;i++){
   const cell=cells[i], found=r?.hits.includes(i), mine=r?.mines.includes(i)
   const kind=found||result?(mine?'bomb':'seal'):'floe'
   const played=found||result?.lostAt===i
   cell.disabled=!active||found
   cell.classList.toggle('unpicked',!!result&&!played)
   cell.classList.toggle('hit-mine',result?.lostAt===i)
   cell.setAttribute('aria-label',`${kind==='bomb'?'Мина':kind==='seal'?'Тюлень':'Льдинка'} ${i+1}`)
   if(!cell.firstChild.classList.contains(kind)){
    cell.innerHTML=sprite(kind)
    if(i===last)cell.firstChild.classList.add('surfaced')
   }
  }
  controls()
 }
 function controls(){
  const r=round(), hits=(r||result)?.hits.length||0
  const current=multiplier(count,hits), next=multiplier(count,hits+1)
  const playedCount=result?.mines.length??count
  const score=$('#ice-outcome')
  $('.ice-preview .ice-caption').textContent=result?'В следующей игре':'Следующие шаги'
  $('#ice-seals').textContent=hits+' / '+(size-playedCount)
  $('#ice-seals').setAttribute('aria-label','Найдено тюленей '+hits+' из '+(size-playedCount))
  $('#ice-count').setAttribute('aria-label','Мин на поле '+playedCount)
  $('#ice-count').textContent=playedCount
  score.className=result?(result.payout?'win':'loss'):''
  if(result){
   const signed=result.payout?'+'+fmt(result.payout):'−'+fmt(result.bet)
   score.innerHTML=(result.payout?'Повезло! ':'Мина! ')+'<span>'+signed+resultUnit()+'</span>'
   score.setAttribute('aria-label',(result.payout?'Выигрыш ':'Проигрыш ')+fmt(result.payout||result.bet)+' GRAM')
  }else{
   score.removeAttribute('aria-label')
   if(next>=1000){
    score.classList.add('long-odds')
    score.innerHTML=times(current)+'<em>→ '+times(next)+'</em>'
   }else score.innerHTML=times(current)+'<span>→</span><em>'+times(next)+'</em>'
  }
  $('#ice-available').textContent='Доступно '+formatBalance(wallet.balance)+' GRAM'
  $('.ice-options').querySelectorAll('input,button').forEach(el=>el.disabled=!!r)
  const track=$('.ice-track')
  track.style.setProperty('--pos',presets.indexOf(count)*100+'%')
  track.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',presets[i]===count))
  $('[data-act="ice:max"]').disabled=!!r||wallet.balance<minBet
  const start=r?hits:0
  $('#ice-steps').innerHTML=Array.from({length:Math.min(3,size-count-start)},(_,i)=>{
   const step=start+i+1
   return `<div><span>${sprite('seal')}${step}</span><b>${times(multiplier(count,step))}</b><strong>${r||validBet(amount)?fmt(payout(amount,count,step))+' GRAM':'—'}</strong></div>`
  }).join('')
  const action=$('.ice-action'), hint=$('.ice-hint')
  const stake=$('#ice-bet')
  stake.classList.toggle('ice-long',stake.value.length>5)
  stake.setAttribute('aria-invalid',!r&&(!validBet(amount)||(wallet.balance>=minBet&&!enough())))
  action.disabled=!!result?.guarded
  hint.classList.toggle('next-catch',!!r)
  hint.textContent=demo?'Демо · Без реальных операций':''
  const value=n=>`<span>${fmt(n)} GRAM${diamond()}</span>`
  if(!r&&(!funded()||wallet.balance<minBet)){
   action.textContent=demo?'Перейти к кейсам':'Пополнить баланс'
   hint.textContent=demo?'Демо · Продай подарок из кейса для ставки':''
  }else if(r){
   action.disabled=!hits
   action.innerHTML=hits?'Забрать '+value(payout(amount,count,hits)):'Выбери льдинку'
   hint.innerHTML='Шанс '+fmt(100*(size-count-hits)/(size-hits))+'% · <b>'+fmt(payout(amount,count,hits+1))+' GRAM</b>'
  }else if(!validBet(amount)||!enough()){
   action.disabled=true
   action.textContent=!validBet(amount)?'Ставка от '+minBet+' до '+fmt(maxBet)+' GRAM':'Недостаточно GRAM'
  }else action.innerHTML=(result?'Сыграть ещё':'Начать игру')+value(amount)
 }
 function updateOptions(){
  if(!result)return controls()
  result=null
  paint()
 }
 function choose(n){
  if(round()||!presets.includes(n))return
  count=n
  updateOptions()
 }
 function changeBet(n){
  amount=Math.min(maxBet,Math.max(minBet,cents(n)))
  $('#ice-bet').value=amount
  updateOptions()
 }
 function board(){
  const cells=Array.from({length:size},(_,i)=>i)
  const mines=[]
  for(let i=0;i<count;i++)mines.push(cells.splice(gameMath.index(cells.length),1)[0])
  return mines
 }
 function start(){
  if(!funded()||round()||!presets.includes(count)||!validBet(amount)||!enough())return
  const boosted=useComeback(wallet)
  result=null
  wallet.mines={math:3,bet:amount,mines:board(),hits:[],boosted}
  if(boosted)wallet.mines.backup=board()
  wallet.balance=money(wallet.balance-amount)
  saveAccount(demo)
  paint()
 }
 function finish(lostAt,last=-1){
  const r=round()
  if(!r||(lostAt===null&&!r.hits.length))return
  const value=lostAt===null?payout(r.bet,r.mines.length,r.hits.length):0
  // A saved game from the previous 1–24 picker can still be finished.
  if(!presets.includes(count))count=3
  result={...r,lostAt,payout:value,guarded:true}
  if(!validBet(amount)){
   amount=Math.min(maxBet,Math.max(minBet,amount))
   $('#ice-bet').value=amount
  }
  delete wallet.mines
  wallet.balance=money(wallet.balance+value)
  recordRound({style:'mines',at:Date.now(),cost:r.bet,count:r.mines.length,fish:r.hits.length,payout:value,ids:[]},demo)
  saveAccount(demo)
  paint(last)
  haptic(true)
  // Two quick taps on "Забрать" must not place another bet.
  const button=$('.ice-action')
  const shown=result
  setTimeout(()=>{
   if(!button.isConnected||result!==shown)return
   shown.guarded=false
   controls()
  },440)
  // A new bet, a changed option or leaving this screen invalidates the reveal.
  setTimeout(()=>{
   if(!button.isConnected||result!==shown||round())return
   result=null
   paint()
  },2500)
 }
 function openCell(i){
  const r=round()
  if(!r||!Number.isInteger(i)||i<0||i>=size||r.hits.includes(i))return
  // Both boards are fixed at launch. Discard a board on its first mine.
  if(r.backup){
   if(r.backup.includes(i))delete r.backup
   else if(r.mines.includes(i)){
    r.mines=r.backup
    delete r.backup
   }
  }
  if(r.mines.includes(i))return finish(i,i)
  r.hits.push(i)
  if(r.hits.length===size-r.mines.length)return finish(null,i)
  saveAccount(demo)
  paint(i)
 }
 function rules(){
  popup('Как играть в «Мины»',`<div class="ice-rules">
   <p>${sprite('floe')}<span>Выбери ставку от ${minBet} до ${fmt(maxBet)} GRAM и количество мин на поле 5 × 5. Нажми «Начать игру» и открой льдинку.</span></p>
   <p>${sprite('seal')}<span>Каждый найденный тюлень увеличивает выигрыш. Можешь забрать его сразу или открыть ещё одну льдинку.</span></p>
   <p>${sprite('bomb')}<span>Подорвался на мине — ставка сгорает. Если найдёшь всех тюленей, выигрыш зачислится автоматически.</span></p>
   <small>В обычном раунде шанс следующего шага равен доле безопасных клеток среди закрытых. Множитель равен единице, делённой на вероятность пройти выбранное число шагов на одном поле. В камбэке действуют два поля. Игра продолжается, пока хотя бы на одном поле все открытые клетки безопасны.</small>
   ${btn('ice:close','Понятно','primary')}</div>`)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(v==='rules')return rules()
  if(v==='action'){
   if(round())return finish(null)
   if(!funded()||wallet.balance<minBet)return demo?go(1):openTopUp()
   return start()
  }
  if(round())return openCell(Number(v))
  if(v==='half')changeBet(amount/2)
  if(v==='add1')changeBet(amount+1)
  if(v==='add5')changeBet(amount+5)
  if(v==='max'&&wallet.balance>=minBet){
   const available=wallet.balance
   changeBet(Math.floor(available*100+.00001)/100)
  }
 }
 function balanceChanged(){
  if($('#ice-available'))controls()
 }
 return {view,mount,action,choose,history,validRound,validHistory,balanceChanged}
}
