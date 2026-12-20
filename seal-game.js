// A crossing belongs to this tab's demo account. Only a deliberate jump risks it.
const sealGame=(()=>{
 const levels=[
  {name:'Лёгкий',length:12,first:90,drop:1},
  {name:'Средний',length:10,first:80,drop:2},
  {name:'Сложный',length:10,first:68,drop:3}
 ]
 const chance=(level,index)=>levels[level].first-index*levels[level].drop
 // Build a single table in hundredths for the ice labels, cash-out and history.
 const routes=levels.map((mode,level)=>{
  const table=[100]
  let survival=1
  for(let i=0;i<mode.length;i++){
   survival*=chance(level,i)/100
   table.push(Math.round(100/survival))
  }
  return table
 })
 // Saved rounds and history from the eight-floe route have no total field.
 const oldHard=routes[2].slice(0,9)
 const routeFor=(level,round)=>level===2&&round&&round.total===undefined?oldHard:routes[level]
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const times=x=>'×'+(x/100).toFixed(2).replace('.',',')
 const cents=n=>Math.round(n*100)/100
 const payout=(bet,level,steps)=>Math.round(Math.round(bet*100)*routes[level][steps]/100)/100
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&n===cents(n)
 const validStep=r=>Number.isInteger(r.level)&&!!levels[r.level]&&Number.isInteger(r.steps)&&r.steps>=0&&
  (r.total===undefined||r.total===levels[r.level].length)&&r.steps<routeFor(r.level,r).length
 const current=()=>demoMode?demoAccount.crossing:null
 const gem=()=>$('#fund svg').outerHTML
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let level=0,bet=5,ui,scene,frame,timer,lastFrame=0
 function validRound(r){
  return !!r&&validBet(r.bet)&&validStep(r)&&r.steps<routeFor(r.level,r).length-1&&
   (typeof r.pending==='boolean'||r.pending===null&&r.steps>0)
 }
 function validHistory(row){
  const {cost,level,steps,payout:value}=row
  return validBet(cost)&&validStep(row)&&(value===0?steps<routeFor(level,row).length-1:
   steps>0&&value===payout(cost,level,steps))
 }
 function history(row,time,price){
  const x=routes[row.level][row.steps]
  return `<li><div class="history-case"><img src="arctic-seal.webp" alt=""><div>Тюлень<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${price(row.cost)}</div></div>
   <ul><li><img class="art" src="arctic-seal.webp" alt=""><div>${row.payout?'Выиграл при '+times(x):'Лёд треснул'}<small>${levels[row.level].name} · ${row.steps} из ${routeFor(row.level,row).length-1}</small></div>${price(row.payout)}</li></ul></li>`
 }
 function view(){
  const r=current()
  if(r){level=r.level;bet=r.bet}
  return `<section class="ice-game polar-game seal-game" aria-label="Тюлень">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>ТЮЛЕНЬ</h1>
    <button data-act="hop:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky">
    <canvas aria-hidden="true"></canvas>
    <div class="crossing-count"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5zM2 9v6l10 5 10-5V9M12 14v6"/></svg><span></span></div>
    <div class="crossing-chance"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5zM8 11l3 3 5-5"/></svg><span></span></div>
    <div class="orbit-readout"><strong id="orbit-x"></strong></div>
    <button class="next-floe" data-act="hop:next" hidden></button>
    <div class="flight-total">
     <div class="orbit-payout" hidden><strong></strong>${gem()}</div>
     <div class="orbit-receipt" role="status" hidden><span></span>${resultUnit()}</div>
     <strong class="orbit-verdict"></strong>
    </div>
   </div></div>
   <div class="ice-desk polar-controls seal-controls">
    <div class="launch-caption">Ставка<small id="seal-balance"></small></div>
    <div class="ice-stakes">
     <label><input aria-label="Ставка в GRAM" id="seal-bet" type="text" inputmode="decimal" title="От 1 до 2000 GRAM" autocomplete="off" maxlength="12" value="${bet}" placeholder="Ставка"><span>GRAM</span>${gem()}</label>
     ${btn('hop:half','½')+btn('hop:add1','+1')+btn('hop:add5','+5')+btn('hop:max','Макс')}
    </div>
    <div class="launch-caption">Сложность</div>
    <div class="ice-choices">
     <div class="ice-track" role="group" aria-label="Сложность" style="--slots:3;--pos:${level*100}%">
      ${levels.map((l,i)=>btn('hop:'+i,l.name)).join('')}
     </div>
    </div>
    <div class="launch-status"><span></span><strong></strong></div>
    <div class="seal-buttons">
     <button class="primary ice-action" id="launch-action" data-act="hop:main"></button>
     <button class="primary ice-action" id="seal-collect" data-act="hop:collect" hidden>Забрать</button>
    </div>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 // Resolve a committed jump exactly once, including a reload during its animation.
 function finish(r,won){
  const value=won?payout(r.bet,r.level,r.steps):0
  delete demoAccount.crossing
  demoAccount.balance=money(demoAccount.balance+value)
  saveAccount(true)
  saveHistory({style:'seal',at:Date.now(),cost:r.bet,level:r.level,total:r.total,steps:r.steps,payout:value,ids:[]},true)
  if(ui){
   ui.result={won,value,bet:r.bet,total:r.total,steps:r.steps,at:performance.now()}
   if(!ui.shot)ui.retryAfter=ui.result.at+replayGuardMs
  }
 }
 function resume(){
  const r=demoAccount.crossing
  if(!r||r.pending===null)return
  const safe=r.pending
  r.pending=null
  if(!safe)return finish(r,false)
  if(++r.steps===routeFor(r.level,r).length-1)return finish(r,true)
  saveAccount(true)
 }
 function unmount(){
  if(!ui)return
  clearInterval(timer)
  cancelAnimationFrame(frame)
  scene.destroy()
  scene=ui=null
  resume()
 }
 function clearResult(){
  ui.result=null
  ui.shot=null
 }
 function changeLevel(i){
  if(current()||ui.shot&&!ui.shot.done||!levels[i])return
  clearResult()
  level=i
  paint()
 }
 function animating(){
  return ui.shot||ui.result?.won&&!motionPref.off
 }
 function mount(){
  const root=$('.seal-game')
  ui={root,input:$('#seal-bet'),main:$('#launch-action'),collect:$('#seal-collect'),next:$('.next-floe'),
   track:root.querySelector('.ice-track'),fields:root.querySelectorAll('.ice-stakes :is(input,button),.ice-track button'),
   x:$('#orbit-x'),verdict:$('.orbit-verdict'),payout:$('.orbit-payout'),receipt:$('.orbit-receipt'),
   shot:null,result:null}
  bindLens(ui.track,()=>level,changeLevel)
  ui.input.onfocus=()=>ui.input.select()
  ui.input.onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  ui.input.oninput=e=>{
   const text=e.target.value.trim().replace(',','.')
   bet=/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(text)?Number(text):0
   paint()
  }
  for(const button of [ui.main,ui.collect,ui.next]){
   const intent=()=>{ui.intent={round:current()||null,steps:current()?.steps,state:state()}}
   button.onpointerdown=intent
   button.onpointercancel=()=>{delete ui.intent}
   button.onkeydown=e=>{
    if(!['Enter',' '].includes(e.key))return
    if(e.repeat)e.preventDefault()
    else intent()
   }
  }
  scene=createSealScene(root.querySelector('canvas'),ui.next,drawScene)
  paint()
  lastFrame=-Infinity
  tick(performance.now())
  // Keep the jump visible in desktop WebViews that throttle animation frames.
  timer=setInterval(()=>{
   const now=performance.now()
   if(!document.hidden&&now-lastFrame>(animating()?48:120))update(now)
  },50)
 }
 function state(){
  if(current())return 'jump'
  if(account().balance<1)return 'fund'
  if(!demoMode)return demoAccount.crossing||demoAccount.balance>=1?'demo':'fund'
  if(!validBet(bet))return 'invalid'
  if(bet>demoAccount.balance)return 'short'
  return 'start'
 }
 function paint(){
  const r=current(),result=ui.result,busy=!!ui.shot&&!ui.shot.done
  const steps=r?.steps??result?.steps??0,xs=routeFor(level,r||result),total=xs.length-1
  const lost=result&&!result.won,next=steps+1,odds=chance(level,Math.min(steps,total-1))
  const status=state(),lock=!!r||busy
  ui.root.dataset.phase=result?'gone':r?'playing':'ready'
  ui.root.dataset.result=result?(lost?'lost':'won'):''
  ui.verdict.textContent=result?(lost?'Поражение!':'Победа!'):''
  ui.root.style.setProperty('--places',String(Math.floor(validBet(bet)?bet:5)).length+2)
  orbitDigits(ui.x,times(lost?0:xs[steps]))
  ui.x.classList.toggle('long-multiplier',!lost&&xs[steps]>=10000)
  const count=$('.crossing-count'),shield=$('.crossing-chance')
  count.querySelector('span').textContent=steps+' / '+total
  count.setAttribute('aria-label','Пройдено льдинок '+steps+' из '+total)
  shield.querySelector('span').textContent=odds+'%'
  shield.title='Шанс, что лёд выдержит, — '+odds+'%'
  shield.setAttribute('aria-label',shield.title)
  shield.hidden=!!result
  ui.payout.hidden=!r||!steps
  if(r&&steps)ui.payout.querySelector('strong').textContent=fmt(payout(bet,level,steps))+' GRAM'
  ui.receipt.hidden=!result
  if(result)ui.receipt.querySelector('span').textContent=lost?'−'+fmt(result.bet):'+'+fmt(result.value)
  ui.input.classList.toggle('ice-long',ui.input.value.length>5)
  ui.input.setAttribute('aria-invalid',['invalid','short'].includes(status))
  ui.fields.forEach(el=>el.disabled=lock)
  ui.track.style.setProperty('--pos',level*100+'%')
  Array.from(ui.track.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===level))
  $('[data-act="hop:max"]').disabled=lock||!demoMode||demoAccount.balance<1
  ui.balance=account().balance
  $('#seal-balance').textContent='Доступно '+fmt(ui.balance)+' GRAM'
  $('.seal-controls .launch-status span').textContent=result?'Пройдено льдинок':'Шанс на успех'
  $('.seal-controls .launch-status strong').textContent=result?steps+' из '+total:odds+'%'
  ui.main.dataset.state=status
  ui.main.disabled=busy||!!ui.retryAfter||['invalid','short'].includes(status)
  ui.collect.hidden=!r
  ui.collect.disabled=busy||!steps
  ui.next.hidden=!r||busy
  if(r)ui.next.setAttribute('aria-label','Прыгнуть на льдинку '+times(xs[next])+'. Шанс на успех '+odds+'%')
  const labels={start:'Начать игру',jump:'Прыгнуть',invalid:'Ставка от 1 до 2000 GRAM',short:'Недостаточно GRAM',fund:'Пополнить баланс',demo:'Включить демо'}
  ui.main.textContent=labels[status]
  if(status==='start')ui.main.insertAdjacentHTML('beforeend','<span>'+fmt(bet)+' GRAM'+gem()+'</span>')
  $('.seal-controls .launch-note').textContent=result?
   (lost?'Льдинка не выдержала':steps===total?'Финиш! Выигрыш зачислен автоматически':'Выигрыш зачислен на демобаланс'):
   r?'Следующая льдина · '+fmt(payout(bet,level,next))+' GRAM':
   status==='fund'?'':'Демо · Первый прыжок при старте'
 }
 function jump(){
  let r=current()
  if(!r){
   if(state()!=='start')return
   clearResult()
   demoAccount.balance=money(demoAccount.balance-bet)
   r=demoAccount.crossing={bet,level,total:levels[level].length,steps:0,pending:null}
  }
  if(r.pending!==null)return
  r.pending=Math.random()*100<chance(level,r.steps)
  saveAccount(true)
  ui.shot={at:performance.now(),from:r.steps,safe:r.pending,done:false,landed:false}
  paint()
 }
 function update(stamp){
  lastFrame=stamp
  const still=motionPref.off,shot=ui.shot
  if(shot&&!shot.done){
   const elapsed=stamp-shot.at
   if(!shot.landed&&elapsed>=(still?100:580)){
    shot.landed=true
    resume()
    haptic(true)
    paint()
   }
   if(elapsed>=(still?250:820)){
    shot.done=true
    if(shot.safe)ui.shot=null
    paint()
   }
  }
  if(ui.retryAfter&&stamp>=ui.retryAfter){
   ui.retryAfter=0
   paint()
  }
  if(ui.result&&stamp-ui.result.at>=1800){
   clearResult()
   paint()
  }
  if(ui.balance!==account().balance)paint()
  drawScene(stamp)
 }
 function drawScene(stamp){
  const round=current()||ui.result
  scene.draw(stamp,level,round?.steps??0,routeFor(level,round),ui.shot,ui.result,motionPref.off,reduced.matches)
 }
 function tick(stamp){
  frame=requestAnimationFrame(tick)
  if(stamp-lastFrame>=(animating()?15:32))update(stamp)
 }
 function rules(){
  popup('Как играть в «Тюленя»',`<div class="flight-rules">
   <p>Выбери ставку от 1 до 2000 GRAM и сложность. «Начать игру» списывает ставку и сразу отправляет тюленёнка на первую льдинку.</p>
   <p>Число рядом со щитом показывает шанс, что следующая льдинка выдержит. С каждым прыжком растут риск и множитель.</p>
   <p>Нажми «Прыгнуть» или коснись следующей льдинки. Если лёд треснет, ставка и незабранный выигрыш сгорят.</p>
   <p>После удачного прыжка «Забрать» зачисляет сумму с учётом ставки. На последней льдинке она зачислится автоматически.</p>
   <small>Это демо с тестовыми коэффициентами. Раунд сохраняется в этой вкладке.</small>
   ${btn('hop:close','Понятно','primary')}</div>`)
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  if(ui.shot&&!ui.shot.done)return
  const r=current()
  if(['main','collect','next'].includes(v)){
   const pressed=ui.intent
   delete ui.intent
   if(pressed&&(pressed.round!==(r||null)||pressed.steps!==r?.steps||pressed.state!==state()))return
   if(r){
    if(v==='collect'&&r.steps){finish(r,true);paint();drawScene(ui.result.at);haptic(true)}
    else if(v!=='collect')jump()
    return
   }
   if(v!=='main'||ui.main.disabled)return
   const status=state()
   if(status==='fund')return openTopUp()
   if(status==='demo'){setMode(true);return render()}
   if(status==='start')jump()
   return
  }
  if(r)return
  if(['0','1','2'].includes(v))return changeLevel(+v)
  if(v==='half')bet/=2
  else if(v==='add1'||v==='add5')bet+=v==='add1'?1:5
  else if(v==='max'&&demoAccount.balance>=1)bet=Math.floor(demoAccount.balance*100+.00001)/100
  else return
  bet=Math.min(2000,Math.max(1,cents(bet)))
  ui.input.value=bet
  paint()
 }
 return {view,mount,unmount,action,resume,validRound,validHistory,history}
})()
