// Local demo table. Only an undecided hand belongs to the saved wallet.
const blackjackGame=(()=>{
 const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
 const suits=['пик','червей','треф','бубен']
 const value=id=>Math.min(id%13+1,10)
 const cents=n=>Math.round(n*100)/100
 const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const validBet=n=>Number.isFinite(n)&&n>=1&&n<=2000&&cents(n)===n
 const current=()=>demoMode?demoAccount.blackjack:null
 let bet=5,ui,result,busy=false,timer,unlock
 function total(cards){
  const low=cards.reduce((sum,id)=>sum+value(id),0)
  return low<=11&&cards.some(id=>value(id)===1)?low+10:low
 }
 const natural=cards=>cards.length===2&&total(cards)===21
 const cost=s=>cents(s.hands.reduce((sum,h)=>sum+h.bet,0))
 function outcome(s,h){
  const dealer=total(s.dealer),points=total(h.cards)
  const blackjack=s.hands.length===1&&natural(h.cards)
  if(points>21)return {label:'Перебор',payout:0}
  if(natural(s.dealer)&&!blackjack)return {label:'Блэкджек у дилера',payout:0}
  if(blackjack&&!natural(s.dealer))return {label:'Блэкджек!',payout:Math.round(Math.round(h.bet*100)*2.5)/100}
  if(points===dealer)return {label:'Ничья',payout:h.bet}
  if(dealer>21||points>dealer)return {label:'Победа!',payout:cents(2*h.bet)}
  return {label:'Дилер выиграл',payout:0}
 }
 const payment=s=>cents(s.hands.reduce((sum,h)=>sum+outcome(s,h).payout,0))
 function validCards(s,active){
  if(!s||!validBet(s.bet)||!Array.isArray(s.hands)||![1,2].includes(s.hands.length)||
   !Array.isArray(s.dealer)||s.dealer.length<2||s.dealer.length>12||
   !s.hands.every(h=>h&&[s.bet,cents(s.bet*2)].includes(h.bet)&&Array.isArray(h.cards)&&
    h.cards.length>=2&&h.cards.length<=12&&(h.bet===s.bet||h.cards.length===3)))return false
  // Keep old history readable and let a two-hand game already paid for finish.
  if(s.hands.length===2&&value(s.hands[0].cards[0])!==value(s.hands[1].cards[0]))return false
  const ids=s.dealer.concat(...s.hands.map(h=>h.cards),active?s.deck:[])
  return (!active||ids.length===52)&&new Set(ids).size===ids.length&&
   ids.every(n=>Number.isInteger(n)&&n>=0&&n<52)
 }
 function validRound(s){
  if(!s||!Array.isArray(s.deck)||!validCards(s,true)||s.dealer.length!==2||natural(s.dealer)||
   !Number.isInteger(s.index)||!s.hands[s.index])return false
  const h=s.hands[s.index]
  return h.bet===s.bet&&total(h.cards)<21&&(s.hands.length===1||value(h.cards[0])!==1)
 }
 function validHistory(row){
  return validCards(row,false)&&row.cost===cost(row)&&row.payout===payment(row)
 }
 function history(row,time,price){
  const lines=row.hands.map(h=>{
   const r=outcome(row,h)
   return `<li><img class="art" src="arctic-blackjack.webp" alt=""><div>${r.label}
    <small>Вы ${total(h.cards)} · Дилер ${total(row.dealer)}</small></div>${price(r.payout)}</li>`
  }).join('')
  return `<li><div class="history-case"><img src="arctic-blackjack.webp" alt=""><div>Блэкджек<time>${time.format(row.at)}</time></div>
   <div class="history-price"><small>Ставка</small>${price(row.cost)}</div></div><ul>${lines}</ul></li>`
 }
 // Draw without replacement. Deals never share a deck.
 const draw=s=>s.deck.splice(Math.floor(Math.random()*s.deck.length),1)[0]
 function deal(){
  const s={bet,deck:Array.from({length:52},(_,i)=>i),dealer:[],hands:[{cards:[],bet}],index:0}
  result=null
  demoAccount.balance=money(demoAccount.balance-bet)
  for(let i=0;i<2;i++){
   s.hands[0].cards.push(draw(s))
   s.dealer.push(draw(s))
  }
  demoAccount.blackjack=s
  if(natural(s.dealer)||natural(s.hands[0].cards))s.index++
  commit(s,'deal')
 }
 function allowed(s,move){
  const h=s.hands[s.index]
  if(move==='hit'||move==='stand')return true
  return move==='double'&&h.cards.length===2&&demoAccount.balance>=h.bet
 }
 function play(s,move){
  if(!allowed(s,move))return
  const played=s.index,h=s.hands[played]
  if(move==='double'){
   demoAccount.balance=money(demoAccount.balance-h.bet)
   h.bet=cents(2*h.bet)
  }
  if(move!=='stand')h.cards.push(draw(s))
  if(move!=='hit')s.index++
  while(s.index<s.hands.length&&total(s.hands[s.index].cards)>=21)s.index++
  commit(s,move,played)
 }
 function commit(s,move,played=0){
  // Settle before animating. A reload or leaving the table cannot repeat a payout.
  if(s.index===s.hands.length){
   const playerBlackjack=s.hands.length===1&&natural(s.hands[0].cards)
   if(!playerBlackjack&&s.hands.some(h=>total(h.cards)<=21)){
    while(total(s.dealer)<17)s.dealer.push(draw(s))
   }
   result={style:'blackjack',at:Date.now(),ids:[],bet:s.bet,hands:s.hands,dealer:s.dealer,cost:cost(s),payout:payment(s)}
   demoAccount.balance=money(demoAccount.balance+result.payout)
   delete demoAccount.blackjack
   saveHistory(result,true)
  }
  // An immediate result (including reduced motion) must not turn a double tap into a second bet.
  if(result){
   unlock=setTimeout(()=>{unlock=null;refresh()},420)
  }
  saveAccount(true)
  show(move,played)
 }
 const paths=[
  'M12 1C9 6 2 9 2 14a5.5 5.5 0 0 0 9 4l-2 5h6l-2-5a5.5 5.5 0 0 0 9-4C22 9 15 6 12 1Z',
  'M12 22C9 18 1 13 1 7.8 1 2 8 0 12 5 16 0 23 2 23 7.8 23 13 15 18 12 22Z',
  'M12 1a5.5 5.5 0 0 0-4 9.3A5.4 5.4 0 1 0 11 18l-2 5h6l-2-5a5.4 5.4 0 1 0 3-7.7A5.5 5.5 0 0 0 12 1Z',
  'M12 0 22 12 12 24 2 12Z'
 ]
 const pip=(suit,attrs='')=>`<svg viewBox="0 0 24 24" fill="currentColor" ${attrs}><path d="${paths[suit]}"/></svg>`
 function spots(n,suit){
  const grid=n<4?[[50,28],[50,112]]:[]
  if(n>=4)for(const y of n<6?[28,112]:n<9?[28,70,112]:[28,56,84,112])grid.push([34,y],[66,y])
  if([3,5,9].includes(n))grid.push([50,70])
  if([7,8,10].includes(n))grid.push([50,n===10?42:49])
  if(n===8||n===10)grid.push([50,n===10?98:91])
  const size=n>=8?19:n>=4?21:26
  return '<svg class="bj-spots" viewBox="0 0 100 140">'+grid.map(([x,y])=>
   pip(suit,`x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}"${y>70?' transform="rotate(180 '+x+' '+y+')"':''}`)).join('')+'</svg>'
 }
 const back='<span class="bj-back"><svg viewBox="-30 -30 60 60" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">'+
  Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="M0 0V-25M-6-18l6 6 6-6M-5-8h10"/>').join('')+'</svg></span>'
 function card(id,effect='',delay=0){
  const attr=`class="bj-card ${effect}" style="--delay:${delay}ms" role="img"`
  if(id===null)return `<div ${attr} aria-label="Закрытая карта">${back}</div>`
  const suit=Math.floor(id/13),rank=ranks[id%13]
  const corner=`<span class="bj-corner${rank==='10'?' ten':''}">${rank}${pip(suit)}</span>`
  const face='JQKA'.includes(rank)?`<span class="bj-face face-${rank}"></span>`:spots(value(id),suit)
  return `<div ${attr} aria-label="${rank} ${suits[suit]}">${effect.includes('turn')?back:''}
    <div class="bj-front${suit%2?' bj-red':''}">${corner}${face}${corner}</div></div>`
 }
 function idle(){
  return `<div class="bj-intro">
   <div class="bj-fan">${[36,24,51,0].map(id=>card(id)).join('')}</div>
   <div class="bj-odds"><strong>Блэкджек платит 3 к 2</strong>Дилер останавливается на 17</div>
  </div>`
 }
 function row(label,count,points,html,active,detail=''){
  return `<div class="bj-hand${active?' playing':''}">
   <div class="bj-points">${label}<b>${points}</b>${detail}</div>
   <div class="bj-cards" style="--count:${count}">${html}</div></div>`
 }
 function banner(s){
  if(busy)return result?'Открываем карты…':'Раздача…'
  if(!result)return s.hands.length===2?'Ход руки '+(s.index+1):'Ваш ход'
  const diff=cents(s.payout-s.cost)
  const title=s.hands.length===1?outcome(s,s.hands[0]).label:diff>0?'Победа!':diff<0?'Проигрыш':'Ничья'
  const value=diff===0?'Возврат '+fmt(s.cost):(diff>0?'+'+fmt(diff):'−'+fmt(-diff))
  return `<span class="${diff===0?'push':diff>0?'win':'loss'}">${title} · ${value} GRAM</span>`
 }
 // One slot per visible or face-down card. Only the space between cards contracts.
 const slot=html=>'<div class="bj-slot">'+html+'</div>'
 const step=145,arrival=310,dealEnd=3*step+arrival,turnTime=360
 function table(s,move,played){
  const reveal=!!result&&busy
  const opening=move==='deal'
  const flipAt=opening?dealEnd:move==='stand'?0:arrival
  const dealer=s.dealer.map((id,i)=>{
   if(i===1&&reveal)return card(id,opening?'turn opening':'turn',flipAt)
   if(i>1&&reveal)return card(id,'slide',flipAt+turnTime+(i-2)*arrival)
   return card(i===1&&!result?null:id,opening?'slide':'',step*(1+i*2))
  }).map(slot).join('')
  const legacy=s.hands.length===2
  const hands=s.hands.map((h,i)=>{
   const drawing=(move==='hit'||move==='double')&&i===played
   const html=h.cards.map((id,j)=>{
    if(opening)return card(id,'slide',j*2*step)
    if(drawing&&j===h.cards.length-1)return card(id,'slide')
    return card(id)
   }).map(slot).join('')
   const paid=legacy&&result&&!busy?outcome(s,h).payout:null
   const detail=paid===null?'':' · '+(paid===0?'Проигрыш':paid===h.bet?'Ничья':'Победа')
   return row(legacy?'Рука '+(i+1):'Вы',h.cards.length,opening?'…':total(h.cards),html,!result&&i===s.index,detail)
  }).join('')
  const score=opening?'…':total(result&&!busy?s.dealer:s.dealer.slice(0,1))
  ui.table.innerHTML=`<div class="bj-layout" style="--arrival:${arrival}ms;--last-card:${3*step}ms;--half-turn:${turnTime/2}ms">
   ${row('Дилер',s.dealer.length,score,dealer,false)}
   <div class="bj-banner" role="status">${banner(s)}</div>
   <div class="bj-player${legacy?' legacy':''}">${hands}</div></div>`
  return reveal?flipAt+turnTime+(s.dealer.length-2)*arrival:flipAt
 }
 function show(move='',played=0){
  const s=current()||result
  busy=!!move&&!motionPref.off
  if(!s)ui.table.innerHTML=idle()
  else{
   const ms=table(s,busy?move:'',played)
   if(busy&&ms){
    timer=setTimeout(()=>{show();if(result)haptic(true)},ms)
   }else if(busy){
    busy=false
    table(s,'',played)
   }
  }
  refresh()
 }
 const gram=()=>$('#fund svg').outerHTML
 const amount=n=>String(n).replace('.',',')
 function view(){
  if(current())bet=current().bet
  if(!validBet(bet))bet=5
  return `<section class="ice-game polar-game blackjack-game" aria-label="Блэкджек">
   <div class="ice-heading">
    <button data-act="caseBack" aria-label="Назад к играм"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <h1>БЛЭКДЖЕК</h1>
    <button data-act="bj:rules" aria-label="Как играть" aria-haspopup="dialog">?</button>
   </div>
   <div class="orbit"><div class="orbit-sky bj-table"></div></div>
   <div class="ice-desk polar-controls bj-controls">
    <div class="launch-caption">Ставка<small id="bj-balance"></small></div>
    <div class="ice-stakes">
     <label>${gram()}<input id="ice-bet" type="text" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Ставка в GRAM" value="${amount(bet)}"><span>GRAM</span></label>
     <button data-act="bj:half" aria-label="Половина ставки">½</button>
     ${btn('bj:add','+1')+btn('bj:plus','+5')+btn('bj:max','Макс')}
    </div>
    <button class="primary ice-action" id="launch-action" data-act="bj:deal"></button>
    <div class="bj-wager" hidden>На столе <strong>${gram()}<span></span></strong></div>
    <div class="bj-actions" hidden>
     ${btn('bj:hit','Ещё')+btn('bj:stand','Хватит')+btn('bj:double','Удвоить')}
    </div>
    <div class="launch-note"></div>
   </div>
  </section>`
 }
 function rules(){
  popup('Как играть в «Блэкджек»',`<div class="flight-rules">
   <p>Поставь от 1 до 2 000 GRAM. Ты и дилер получаете по две карты. Одна карта дилера закрыта.</p>
   <p>Нужно набрать больше очков, чем дилер, и не превысить 21.</p>
   <p>В колоде 52 карты. Валет, дама и король дают 10 очков, туз — 1 или 11. Остальные карты считаются по номиналу.</p>
   <p>«Ещё» даёт одну карту. «Хватит» завершает ход.</p>
   <p>«Удвоить» увеличивает ставку вдвое. Ты получаешь ровно одну карту, и ход переходит к дилеру. Доступно только до первого добора.</p>
   <p>Дилер берёт карты до 17 очков и останавливается на любых 17. При ничьей ставка возвращается.</p>
   <p>Обычная победа оплачивается 1 к 1. Блэкджек — 21 с первых двух карт. Он платит 3 к 2 и сильнее обычного 21.</p>
   ${btn('bj:close','Понятно','primary')}</div>`)
 }
 function mount(){
  const root=$('.blackjack-game')
  ui={table:$('.bj-table'),bet:$('#ice-bet'),deal:$('#launch-action'),balance:$('#bj-balance'),
   stakes:root.querySelector('.ice-stakes'),wager:$('.bj-wager'),actions:$('.bj-actions'),note:root.querySelector('.launch-note')}
  ui.bet.onfocus=e=>e.target.select()
  ui.bet.onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  ui.bet.oninput=e=>{
   const text=e.target.value
   bet=/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(text)?Number(text.replace(',','.')):0
   refresh()
  }
  root.onkeydown=e=>{if(e.repeat&&e.target.closest('button'))e.preventDefault()}
  show()
 }
 function unmount(){
  clearTimeout(timer)
  clearTimeout(unlock)
  unlock=null
  busy=false
  result=ui=null
 }
 function state(){
  if(!demoMode)return 'fund'
  if(account().balance<1)return 'cases'
  if(!validBet(bet))return 'amount'
  return bet>account().balance?'short':'bet'
 }
 function refresh(){
  if(!ui)return
  const s=current(),playing=!!s||busy
  ui.stakes.hidden=ui.deal.hidden=playing
  ui.wager.hidden=ui.actions.hidden=!playing
  ui.balance.textContent='Доступно '+fmt(account().balance)+' GRAM'
  if(playing){
   const round=s||result
   for(const b of ui.actions.children){
    const move=b.dataset.act.slice(3)
    b.hidden=move==='double'&&round.hands[s?.index??0].cards.length!==2
    b.disabled=busy||!s||!allowed(s,move)
   }
   ui.wager.querySelector('span').textContent=fmt(cost(round))+' GRAM'
   ui.note.textContent='Демо · Тестовые коэффициенты'
  }else{
   const status=state()
   const labels={bet:'Раздать',fund:'Пополнить баланс',cases:'Перейти к кейсам',amount:'Ставка от 1 до 2 000 GRAM',short:'Недостаточно GRAM'}
   ui.bet.classList.toggle('ice-long',ui.bet.value.length>5)
   ui.bet.setAttribute('aria-invalid',status==='amount'||status==='short')
   $('[data-act="bj:max"]').disabled=!demoMode||account().balance<1
   ui.deal.disabled=!!unlock||['amount','short'].includes(status)
   ui.deal.innerHTML=labels[status]+(status==='bet'?'<span>'+gram()+fmt(bet)+' GRAM</span>':'')
   ui.note.textContent=status==='cases'?'Демо · Продай подарок из кейса для ставки':demoMode?'Демо · Тестовые коэффициенты':''
  }
 }
 function action(v){
  if(v==='close')return dismissModal(dialog)
  if(!ui)return
  if(v==='rules')return rules()
  if(busy)return
  if(current())return play(current(),v)
  if(v==='deal'){
   if(unlock)return
   if(state()==='cases')return go(1)
   if(state()==='fund')return openTopUp()
   if(state()==='bet')deal()
   return
  }
  const shortcuts={half:bet/2,add:bet+1,plus:bet+5,max:Math.floor(account().balance*100+.00001)/100}
  if(!Number.isFinite(shortcuts[v]))return
  bet=Math.min(2000,Math.max(1,cents(shortcuts[v])))
  ui.bet.value=amount(bet)
  refresh()
 }
 return {view,mount,unmount,action,validRound,validHistory,history,refresh}
})()
