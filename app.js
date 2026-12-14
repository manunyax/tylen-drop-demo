const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const tabs=['Игры','Кейсы','Апгрейд','Инвентарь']
// Shared two-tone glass fills. Keep paths in a 28×28 grid.
const icons = {
  games: `<path class="glass-fill" fill-rule="evenodd" d="M8.2 5.3c-3.1 0-5.3 2-6 5.7L.95 18.5c-.74 4.77 3.64 6.46 6.42 3.46l2.2-2.27c.48-.5 1-.7 1.77-.7h5.32c.77 0 1.29.2 1.77.7l2.2 2.27c2.78 3 7.16 1.31 6.42-3.46L25.8 11c-.7-3.7-2.9-5.7-6-5.7C17 5.3 16.4 6 14 6s-3-.7-5.8-.7Z"/>
  <path class="shine" d="M3.3 11Q4.6 5 10 6.6M18 6.6q5.4-1.6 6.7 4.4"/>
  <path class="carve" d="M6 12.6h5.4M8.7 9.9v5.4"/>
  <circle class="hole" cx="18" cy="13.8" r="1.45"/><circle class="hole" cx="21" cy="10.6" r="1.45"/>`,
  gift: `<path class="wire" d="M14 9C10-3 1 4.8 8.3 7.7Q10 8.5 14 9C18-3 27 4.8 19.7 7.7Q18 8.5 14 9"/>
  <rect x="3.8" y="11.6" width="20.4" height="13.5" rx="3.1" class="glass-fill"/>
  <rect x="2" y="8.2" width="24" height="5.8" rx="2.1" class="glass-fill"/>
  <path class="carve" d="M14 9v15.3"/>
  <path class="shine" d="M3.3 10.7q0-1.4 1.6-1.4h6.6M5 16v5"/>`,
  up: `<g class="glass-fill"><path d="M4.6 18.8 12.3 12c1-.9 2.4-.9 3.4 0l7.7 6.8c2.8 2.6-.7 6.4-3.5 4L14 17.6l-5.9 5.2c-2.8 2.4-6.3-1.4-3.5-4Z"/>
  <path d="M4.6 9.9 12.3 3c1-.9 2.4-.9 3.4 0l7.7 6.9c2.8 2.6-.7 6.4-3.5 4L14 8.7l-5.9 5.2c-2.8 2.4-6.3-1.4-3.5-4Z"/></g>
  <path class="shine" d="M5 11 13 4q.8-.7 1.8-.3M5 20l8-7q.8-.7 1.8-.3"/>`,
  bag: `<path class="wire" d="M10 7V5c0-4.1 8-4.1 8 0v2"/>
  <path class="glass-fill" d="M3.7 14.5Q3.7 5.6 14 5.6t10.3 8.9v7.2c0 2.4-1.5 3.8-4 3.8H7.7c-2.5 0-4-1.4-4-3.8Z"/>
  <path class="carve" d="M12 10h4M8.2 21v-2.6q0-2 2.1-2h7.4q2.1 0 2.1 2V21"/>
  <path class="shine" d="M5 16Q4 7 13 6.8M9.8 18h6"/>`,
  heart: `<path class="glass-fill" d="M14 25C10 22 2 17 2 10a6.7 6.7 0 0 1 12-4 6.7 6.7 0 0 1 12 4c0 7-8 12-12 15Z"/><path class="shine" d="M4 10Q4 5 9 5"/>`,
  plus: '<path class="wire" d="M5 14h18M14 5v18"/>',
  close: '<path class="wire" d="M6.5 6.5 21.5 21.5M21.5 6.5l-15 15"/>',
  sort: '<path class="glass-fill" d="M8 2 1 10h5v13a2 2 0 0 0 4 0V10h5ZM20 26l7-8h-5V5a2 2 0 0 0-4 0v13h-5Z"/>',
  bolt: '<path class="glass-fill" d="M17 1.5 4 15q-1 1.8 1.2 1.8h7.3L10.7 26q.7 1 1.8 0l12-14q.7-1.6-1-1.6H16L18.6 2Z"/>',
  wallet: '<rect class="glass-fill" x="2.2" y="5" rx="4" width="23.6" height="18"/><path class="carve" d="M24.5 12h-5a2 2 0 0 0 0 4h5"/><path class="shine" d="M4 10q0-3.4 4-3.4h9"/>'
}
const icon = name => '<svg class="symbol" aria-hidden="true" viewBox="0 0 28 28">'+icons[name]+'</svg>'
const tabIcons = ['games','gift','up','bag']
$('#close').innerHTML=icon('close')
const names=['Plush Pepe','Durov’s Cap','Heart Locket','Diamond Ring']
const games=['Rocket','Mines','Рыбалка']
let tab=0,tg,selected=[null,null],favorite=false,reverse=false,fast=false,byBalance=false,mult=0
const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>'
const art=i=>i>=4?rewardArt(i):'<span class="art" style="--x:'+(i%2?89:12)+'%;--y:'+(i<2?24:56.2)+'%"></span>'
const note='<div class="note">Демоверсия · без реальных операций</div>'
function backState(){if(tg?.isVersionAtLeast('6.1'))tg.BackButton[dialog.open||tab||!picker.hidden?'show':'hide']()}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
function popup(title,body=''){
 dialog.classList.toggle('inventory-popup',tab===3)
 dialog.querySelector('article').innerHTML='<h2>'+title+'</h2>'+body
 dialog.showModal()
 backState()
}
// Keep the modal on the top layer until its exit finishes, including Escape and Telegram Back.
function dismissModal(modal,after,delay=0){
 if(!modal.open||modal.classList.contains('closing'))return
 let exit
 const finish=()=>{
  modal.close()
  exit?.cancel()
  modal.classList.remove('closing')
  after?.()
 }
 if(reduceMotion.matches||(modal===dialog&&!modal.classList.contains('inventory-popup')))return finish()
 modal.classList.add('closing')
 const panel=modal.querySelector('.reward-box')||modal
 exit=panel.animate([{opacity:0,transform:'translateY(7px) scale(.978)'}],
  {duration:160,delay,fill:'forwards',easing:'cubic-bezier(.4,0,.7,1)'})
 exit.onfinish=finish
}
function inventoryPress(button){
 if(reduceMotion.matches)return
 button.animate([
  {transform:'scale(.965)',opacity:.82},
  {transform:'scale(1)',opacity:1}
 ],{duration:190,easing:'cubic-bezier(.2,.7,.25,1)'})
}
function go(i){rolling?.cancel();rolling=null;prize=null;currentCase=null;tab=i;dialog.close();render();scrollTo(0,0)}
function render(){
 updateDemoBalance()
 if(currentCase!==null)return
 const bar=$('nav')
 bar.style.setProperty('--pos',Math.min(3,tab)*100+'%')
 bar.classList.toggle('away',tab===4)
 if(!bar.children.length)bar.innerHTML=tabs.map((name,i)=>btn('tab:'+i,icon(tabIcons[i])+'<span>'+name+'</span>')).join('')
 bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
 bar.children[tab]?.setAttribute('aria-current','page')
 main.innerHTML=[home,cases,upgrade,inventory,profile][tab]()
 const user=tg?.initDataUnsafe?.user
 const label=user?.username?'@'+user.username:user?.first_name||'@polar_guest'
 if(tab===4)$('#user').textContent=label
 $('#account').classList.toggle('selected',tab===4)
 document.querySelectorAll('.portrait').forEach(el=>{
   const fallback=()=>{el.textContent=Array.from(user?.first_name||user?.username||'')[0]?.toUpperCase()||''}
   fallback()
   if(user?.photo_url?.startsWith('https://')){
     const img=new Image()
     img.alt=''
     img.referrerPolicy='no-referrer'
     img.onerror=fallback
     el.replaceChildren(img)
     img.src=user.photo_url
   }
 })
 backState()
}
const caseList=[
 {title:'Бесплатный',image:'free-kiss.webp',style:'free',price:0},
 {title:'Телеграм',image:'telegram-space.webp',style:'telegram',price:200},
 {title:'Богатый',image:'rich-bag.webp',style:'rich',price:100},
 {title:'Ангел',image:'angel-rev3.webp',style:'angel',price:11},
 {title:'Демон',image:'demon-gifts.webp',style:'demon',price:66},
 {title:'Космический',image:'space-rev3.webp',style:'space',price:25},
 {title:'Новогодний',image:'new-year-duo.webp',style:'holiday',price:20.27},
 {title:'Призрак',image:'ghost-rev3.webp',style:'ghost',price:20},
 {title:'Рыбак',image:'fisher-gifts.webp',style:'fisher',price:10},
 {title:'Вор',image:'thief-gifts.webp',style:'thief',price:10},
 {title:'Ледяной',image:'ice-short.webp',style:'ice',price:10},
 {title:'Бедный',image:'poor-compact.webp',style:'poor',price:5,currency:'GRAM'},
 {title:'Фарм',image:'farm-v1.png',style:'farm',price:0.1}
]
const caseArt=c=>'<img class="case-art" src="'+c.image+'" alt="'+c.title+'">'
let currentCase=null, rolling=null, prize=null, reelStart
// see.tg model floors, 2026-12-12: Bavaria, Bluebird, Valentine, Goldfinger
const demoValues=[58000,509,2650,66]
const gifts=[]
const money=n=>Math.round(n*10000)/10000
// Append new pools in catalog order to preserve saved inventory IDs.
for(const plan of giftCatalog){
 const c=caseList.find(c=>c.title===plan.name)
 const items=plan.items.slice()
 if(plan.cash)for(const x of [.25,.5,.75])items.push(['GRAM','На баланс',money(x*c.price),null])
 c.pool=items.map(([group,model,value,file])=>{
  model=model.replace(/\bTON\b/g,'GRAM')
  const id=names.length
  names.push(file?group+' · '+model:value+' GRAM')
  demoValues.push(value)
  gifts[id]={group,model,file}
  return id
 })
}
// Append after existing rewards so inventory IDs remain stable.
const emptyId=names.length
names.push('Ничего')
demoValues.push(0)
gifts[emptyId]={empty:true}
caseList.find(c=>c.style==='farm').pool.push(emptyId)
const isCash=id=>id!==emptyId&&id>=4&&!gifts[id].file
function rewardArt(id){
 const g=gifts[id]
 if(g.empty)return '<span class="art nft gram-drop"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3"><circle cx="24" cy="24" r="20" opacity=".45"/><path d="M14 24h20" stroke-linecap="round"/></svg></span>'
 return g.file?'<img class="art nft" src="case-gifts/'+g.file+'" alt="">':'<span class="art nft gram-drop">' + $('#fund svg').outerHTML + '<b>'+demoValues[id]+'</b></span>'
}
function contents(c){
 const sorted=c.pool.slice().sort((a,b)=>demoValues[b]-demoValues[a])
 return '<div class="gift-grid">'+sorted.map(id=>{
  const g=gifts[id]
  if(g.empty)return '<div class="empty-gift pool-item">'+art(id)+'<strong>Ничего</strong></div>'
  return '<div class="empty-gift pool-item">'+art(id)+'<small>'+g.group+'</small><strong>'+g.model+'</strong><b>'+demoValues[id]+' GRAM</b></div>'
 }).join('')+'</div>'
}
let demo={kept:[],balance:0}
try{
 const saved=JSON.parse(sessionStorage.casePool1||'null')
 if(saved){
  // Old favorites were model-wide. Preserve one mark per previously starred model.
  const legacy=new Set()
  try{for(const id of JSON.parse(localStorage.tylenStars||'[]'))legacy.add(id)}catch{}
  demo={balance:saved.balance,kept:saved.kept.map(item=>
   typeof item==='number'?{id:item,starred:legacy.delete(item)}:item
  ).filter(item=>item.id>=4)}
 }
}catch{}

function saveDemo(){
 try{sessionStorage.casePool1=JSON.stringify(demo)}catch{}
 updateDemoBalance()
}
function updateDemoBalance(){
 const fund=$('#fund')
 fund.lastChild.textContent=demo.balance+' GRAM'
 fund.setAttribute('aria-label','Демобаланс '+demo.balance+' GRAM, пополнить')
}
function enterCase(i){
 currentCase=i
 main.innerHTML='<div class="case-head"><h1>'+caseList[i].title+'</h1></div>'+
 '<div id="reels"></div>'+
 '<div id="spin-actions" aria-live="polite"></div>'+
 '<h2>Содержимое кейса</h2>'+contents(caseList[i])
 prepareRows()
 scrollTo(0,0)
}
function fillStrip(strip,ids,index){
 strip.innerHTML=ids.map(id=>'<div class="reel-slot">'+art(id)+'</div>').join('')
 strip.style.transform='translateX(-'+(index*100+50)+'%)'
 return strip
}
let quantity=1, quick=false
function prepareRows(){
 const area=$('#reels')
 area.className=quantity>1?'multiple':''
 area.style.setProperty('--size',[0,31,26,22,20,20][quantity]+'%')
 area.innerHTML='<section class="reel panel"><div class="strip" aria-hidden="true"></div></section>'.repeat(quantity)
 reelStart=Array.from(area.children,(el,n)=>{
  const pool=caseList[currentCase].pool
  const ids=Array.from({length:5},(_,k)=>pool[(k+5*n)%pool.length])
  fillStrip(el.firstChild,ids,2)
  return ids
 })
 spinReady()
}
function spinReady(){
 const modes=[1,2,3,4,5].map(n=>btn('count:'+n,'×'+n,n===quantity?'on':'')).join('')
 const toggle=btn('quick','Быстро <span class="switch"></span>',quick?'on':'')
 const label='Крутить'+(quantity>1?' ×'+quantity:'')+' · '+money(caseList[currentCase].price*quantity)+' GRAM'
 $('#spin-actions').innerHTML='<div class="spin-options"><div class="row">'+modes+'</div>'+toggle+'</div>'+
 btn('spin',label,'primary spin-btn')
 document.querySelectorAll('.spin-options button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')))
}
function spin(){
 if(rolling||prize!==null||currentCase===null)return
 document.querySelectorAll('#spin-actions button').forEach(b=>b.disabled=true)
 $('.spin-btn').textContent='Крутим…'
 const reduced=reduceMotion.matches
 const animations=[]
 let hold
 const batch=rolling={cancel:()=>{
  clearTimeout(hold)
  animations.forEach(a=>a.cancel())
 }}
 const pool=caseList[currentCase].pool
 const winners=[]
 let remaining=quantity
 document.querySelectorAll('#reels .strip').forEach((strip,n)=>{
  const last=quick?10:28
  const ids=Array.from({length:last+3},(_,i)=>reelStart[n][i]??pool[Math.floor(Math.random()*pool.length)])
  for(let j=5;j<ids.length;j++){
   if(j===last)continue
   while(ids[j]===ids[j-1]||(j===last-1&&ids[j]===ids[last]))ids[j]=pool[(pool.indexOf(ids[j])+1)%pool.length]
  }
  fillStrip(strip,ids,2)
  const frame=(index,offset,easing='linear')=>({transform:'translateX('+(-100*index-50)+'%)',offset,easing})
  const frames=[
   frame(2,0,'cubic-bezier(.42,0,.7,.42)'),frame(quick?3:5,.10),
   frame(quick?6:15,.27,'cubic-bezier(.25,.78,.55,1)'),
   frame(last+.08,.96,'ease-out'),frame(last,1)
  ]
  strip.parentElement.classList.add('spinning')
  const anim=strip.animate(frames,{duration:quick?850:5000,delay:n*(quick?45:110),fill:'forwards'})
  animations.push(anim)
  anim.onfinish=()=>{
   if(rolling!==batch||!strip.isConnected)return
   strip.style.transform=frames[4].transform
   anim.cancel()
   strip.parentElement.classList.remove('spinning')
   const winner=strip.children[last]
   if(quick)winner.style.animationDuration='160ms'
   winner.classList.add('landed')
   reelStart[n]=ids.slice(last-2)
   winners[n]=ids[last]
   if(--remaining)return
   // Let the last highlighted tile finish settling before covering the reels.
   const landings=[...document.querySelectorAll('#reels .landed')].flatMap(tile=>tile.getAnimations()).filter(anim=>anim.animationName==='win')
   Promise.allSettled(landings.map(a=>a.finished)).then(()=>{
    if(rolling!==batch)return
    hold=setTimeout(()=>{
     if(rolling===batch&&strip.isConnected)revealRewards(winners,reduced)
    },quick?100:220)
   })
  }
 })
}
function rewardActions(id,index){
 const key=index===undefined?'':':'+index
 if(id===emptyId)return btn('sell'+key,'Закрыть')
 if(isCash(id))return btn('sell'+key,'На баланс')
 return btn('keep'+key,'Оставить')+btn('sell'+key,'Продать · '+demoValues[id]+' GRAM')
}
function selectReward(index){
 const id=prize[index]
 if(id==null)return
 const stage=$('.reward-stage')
 stage.querySelectorAll('.reward-slot').forEach((el,i)=>{
  el.setAttribute('aria-pressed',i===index)
  el.disabled=prize[i]===null
 })
 stage.querySelector('.reward-info').innerHTML='<small>Подарок '+(index+1)+' из '+prize.length+'</small><h2>'+names[id]+
  '</h2><div class="row">'+rewardActions(id,index)+'</div>'
}
function revealRewards(ids,reduced){
 const many=ids.length>1
 const stage=document.createElement('dialog')
 stage.className='reward-stage'+(many?' batch':'')
 stage.setAttribute('aria-label','Результат открытия')
 const slots=ids.map((id,i)=>{
  const content='<span class="reward-art">'+art(id)+'</span>'
  return many?'<button class="reward-slot" aria-label="'+names[id]+'" data-act="reward:'+i+'">'+content+'</button>':'<div class="reward-slot">'+content+'</div>'
 }).join('')
 stage.innerHTML='<section class="reward-box" inert><div class="reward-line">'+slots+'</div><div class="reward-info" aria-live="polite"></div></section>'
 main.append(stage)
 stage.oncancel=e=>e.preventDefault()
 prize=many?ids:ids[0]
 if(many)selectReward(Math.max(0,ids.findIndex(id=>id!==emptyId)))
 else stage.querySelector('.reward-info').innerHTML='<small>'+(prize===emptyId?'Результат':'Ваш подарок')+'</small><h2>'+names[prize]+'</h2><div class="row">'+rewardActions(prize)+'</div>'
 // The whole line shares one timeline. No viewport-dependent flight paths or layout reads.
 const duration=quick?420:700
 stage.style.setProperty('--reveal',duration+'ms')
 stage.showModal()
 const settle=()=>{
  stage.classList.add('settled')
  stage.querySelector('section').removeAttribute('inert')
 }
 if(reduced){
  rolling=null
  return settle()
 }
 const line=stage.querySelector('.reward-line')
 const motion=rolling=line.animate([
  {opacity:0,transform:'translate3d(0,22px,0) scale(.82)',easing:'cubic-bezier(.22,.62,.34,1)'},
  {opacity:1,transform:'translate3d(0,-3px,0) scale(1.018)',offset:.62,easing:'cubic-bezier(.35,0,.25,1)'},
  {opacity:1,transform:'translate3d(0,0,0) scale(1)'}
 ],{duration})
 motion.onfinish=()=>{
  if(rolling!==motion||!stage.isConnected)return
  rolling=null
  settle()
 }
}
function resolvePrize(keep,index){
 const stage=$('.reward-stage')
 if(prize===null||rolling||!stage||stage.classList.contains('closing'))return
 const multiple=Array.isArray(prize)
 const id=multiple?prize[index]:prize
 if(id==null)return
 if(id!==emptyId){
  if(keep&&!isCash(id)){
   demo.kept.unshift({id,starred:false})
  }else{
   demo.balance=money(demo.balance+demoValues[id])
  }
  saveDemo()
 }
 if(multiple){
  prize[index]=null
  const next=prize.findIndex(v=>v!==null&&v!==emptyId)
  if(next>=0)return selectReward(next)
 }
 dismissModal(stage,()=>{
  stage.remove()
  prize=null
  spinReady()
 })
}
function cases(){
 const gram=$('#fund svg').outerHTML
 const cards=caseList.map((c,i)=>btn('case:'+i,'<span class="case-pattern" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'+caseArt(c)+(c.style==='free'?'<span class="free-title">'+c.title+'</span>':'')+'<span class="case-price">'+(c.price==null?c.title:c.price+gram)+'</span>','case-card '+c.style))
 return '<h1>Кейсы</h1><div class="grid">'+cards.join('')+'</div>'+note
}
function home(){return '<div class="grid games" role="group" aria-label="Соло-игры">'+games.map((g,i)=>'<button aria-label="'+g+'" class="game g'+i+'" data-act="game:'+i+'"></button>').join('')+'</div>'+note}
function tile(value,action){
 const index=action==='item'?value:null
 const i=index===null?value:demo.kept[index].id
 const details='<div class="owned-details">'+art(i)+'<span>'+names[i]+'</span></div>'
 if(action!=='item')return '<div class="tile">'+btn(action+':'+i,art(i)+names[i]+'<br>'+demoValues[i]+' GRAM')+'</div>'
 return '<div class="tile owned" data-copy="'+index+'">'+details+
  '<button aria-label="Избранное" aria-pressed="'+demo.kept[index].starred+'" data-act="star:'+index+'" class="heart">'+icon('heart')+'</button>'+
  '<b>'+demoValues[i]+' GRAM</b>'+btn('resell:'+index,'Продать')+btn('use:'+i,'Апгрейд')+'</div>'
}
function tiles(ids,action){return '<div class="grid">'+ids.map(i=>tile(i,action)).join('')+'</div>'}
function inventoryTotal(){
 return money(demo.kept.reduce((sum,item)=>sum+demoValues[item.id],0))
}
function inventory(){
 const ids=demo.kept.map((_,index)=>index).filter(index=>!favorite||demo.kept[index].starred).sort((a,b)=>(demoValues[demo.kept[a].id]-demoValues[demo.kept[b].id])*(reverse?-1:1))
 const label=(favorite?'Избранные':'Цена')+(reverse?' ↓':' ↑')
 return '<div class="row inventory-head" role="group" aria-label="Инвентарь, подарков: '+ids.length+'">'+
  (ids.length?btn('sellInventory','Продать все · '+inventoryTotal()+' GRAM','inventory-sale'):'')+
  '<button data-act="sort" aria-label="Сортировка: '+label+'" aria-haspopup="dialog">'+icon('sort')+'</button></div>'+
  (ids.length?tiles(ids,'item'):'<p class="inventory-empty">'+(favorite?'Нажми на сердечко рядом с подарком, чтобы добавить его сюда.':'Инвентарь пока пуст.')+'</p>')+note
}
function showSortedInventory(){
 render()
 if(reduceMotion.matches)return
 const items=main.querySelector('.grid,.inventory-empty')
 items?.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
  {duration:185,easing:'ease-out'})
}
function sortOptions(){
 popup('Сортировка','<div class="sort-options">'+btn('order:0','Сначала дешевле',reverse?'':'on')+
  btn('order:1','Сначала дороже',reverse?'on':'')+
  btn('fav',(favorite?'Показать все':'Только избранные'),favorite?'on':'')+'</div>')
}
function animateInventorySale(index){
 const grid=main.querySelector('.grid')
 const bulk=index===undefined
 const leaving=bulk?grid:grid?.querySelector('[data-copy="'+index+'"]')
 if(!leaving||reduceMotion.matches){
  render()
  if(bulk)scrollTo(0,0)
  return
 }
 // The sale is already saved. Only the outgoing inventory has stale button indices.
 for(const el of main.children)el.inert=true
 const empty=bulk||grid.childElementCount===1
 const exit={duration:230,fill:'forwards',easing:'cubic-bezier(.36,0,.65,1)'}
 const enter={duration:310,easing:'cubic-bezier(.2,.72,.24,1)'}
 // Match in display order, so duplicate models and filtered favorites stay independent.
 const cards=empty?[]:[...grid.children]
 const rects=cards.map(el=>el.getBoundingClientRect())
 const sold=cards.indexOf(leaving)
 // Fade out cards that wrap a row instead of moving them diagonally over other gifts.
 rects.forEach((rect,i)=>{
  if(i>sold&&rect.left<rects[i-1].left&&rect.bottom>0&&rect.top<innerHeight)
   cards[i].animate([{opacity:0,transform:'translateY(-10px)'}],exit)
 })
 $('#fund').animate([{transform:'scale(1)'},{transform:'scale(1.055)',offset:.42},{transform:'scale(1)'}],
  {duration:420,easing:'ease-in-out'})
 if(empty)main.querySelector('.inventory-sale').animate([{opacity:0}],exit)
 if(bulk)grid.style.transformOrigin='center top'
 const fade=leaving.animate([
  {opacity:1,transform:'none'},
  {opacity:0,transform:bulk?'translateY(-10px) scale(.98)':'translateY(-16px) scale(.86)'}
 ],exit)
 fade.onfinish=()=>{
  if(!grid.isConnected)return
  const before=rects.filter((_,i)=>i!==sold)
  render()
  if(empty){
   scrollTo(0,0)
   main.querySelector('.inventory-empty').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],enter)
   return
  }
  const next=[...main.querySelectorAll('.owned')]
  const after=next.map(el=>el.getBoundingClientRect())
  next.forEach((card,i)=>{
   const rect=after[i],dx=before[i].left-rect.left,dy=before[i].top-rect.top
   if((!dx&&!dy)||rect.bottom<0||rect.top>innerHeight)return
   const start=dx<0?{opacity:0,transform:'translateY(16px)'}:{transform:'translate('+dx+'px,'+dy+'px)'}
   card.animate([start,{opacity:1,transform:'none'}],enter)
  })
 }
}
function sellOwned(index){
 if(!demo.kept[index]||!dialog.open||dialog.dataset.sale!==String(index))return
 const i=demo.kept[index].id
 delete dialog.dataset.sale
 demo.kept.splice(index,1)
 if(!demo.kept.some(item=>item.id===i)&&selected[0]===i)selected[0]=null
 demo.balance=money(demo.balance+demoValues[i])
 saveDemo()
 dismissModal(dialog,()=>animateInventorySale(index))
}
function upgrade(){
 return '<div class="dial" role="img" aria-label="Демонстрация, шанс не рассчитан"></div><div class="grid">'+selected.map((id,i)=>btn('pick:'+i,byBalance&&!i?'Баланс · 0.00':id===null?(i?icon('up')+'Выбери цель':icon('gift')+'Выбери подарок'):art(id)+names[id],id!==null||(byBalance&&!i)?'pick on':'pick')).join('')+'</div><button class="primary" disabled>Улучшить</button><div class="row filters">'+btn('gifts',icon('gift')+'Подарки',byBalance?'':'on')+btn('balance',icon('wallet')+'Баланс',byBalance?'on':'')+'</div><div class="row">'+[1.5,2,3,4,5].map(x=>btn('multi:'+x,'×'+x,mult===x?'on':'')).join('')+'</div><div class="row filters"><button disabled>Демо-режим</button>'+btn('fast',icon('bolt')+'Быстро <span class="switch"></span>',fast?'on':'')+'</div>'+note+'<h2>Цель апгрейда</h2>'+tiles([0,1,2,3].filter(i=>byBalance||selected[0]!==i),'target')
}
function profilePattern(kind){
 const marks=kind==='hero'?[
  'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M6 19l1-4-4-1M21 10l-4-1 1-4',
  'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v5m-4 2h8'
 ]:[
  'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2q0-5 8-5t8 5v2M20 5v6m-3-3h6',
  'M2 10 22 2l-5 20-6-7-5 3 1-6-5-2ZM7 12l9-5-5 8'
 ]
 return '<div class="profile-pattern" aria-hidden="true">'+[0,1,1,0].map(n=>
  '<svg viewBox="0 0 24 24"><path d="'+marks[n]+'"/></svg>').join('')+'</div>'
}
// Keep the full-size artwork out of the picker. Only the chosen scene needs decoding.
const wallpapers=[
 {id:'glass',name:'Glass',base:'#090a10',light:.68},
 {id:'winter',name:'Снежный фьорд',base:'#020b17',light:.61,snow:'fine'},
 {id:'tale',name:'Зимняя сказка',base:'#030b20',light:.54,snow:'tale'},
 {id:'aurora',name:'Сияние',base:'#020913',light:.54},
 {id:'deep',name:'Глубина',base:'#020c16',light:.65},
 {id:'crystal',name:'Кристалл',base:'#030819',light:.55},
 {id:'midnight',name:'Полночь',base:'#070b20',light:.85},
 {id:'frost',name:'Иней',base:'#080d12',light:.67},
 {id:'black',name:'Чёрный',base:'#000000',plain:true},
 {id:'gray',name:'Серый',base:'#333333',plain:true},
 {id:'snow',name:'Снегопад',base:'#000000',plain:true,snow:'fall',description:'Белые снежинки с анимацией'},
 {id:'flakes',name:'Снежинки',base:'#000000',plain:true,snow:'still',description:'Белые снежинки без анимации'},
 {id:'rim',name:'Чёрный иней',base:'#000000',light:.68}
]
const picker=$('#wall-picker'),sky=$('#sky'),wallKey='tylen.wallpaper'
let wallpaper=wallpapers[0],wallRequest=0,stopSnow
try{
 const saved=localStorage.getItem(wallKey)
 wallpaper=wallpapers.find(w=>w.id===saved)||wallpaper
}catch{}
const wallParam=new URLSearchParams(location.search).get('backgrounds')
const previewWall=wallpapers.find(w=>w.id===wallParam)
if(previewWall)wallpaper=previewWall
let wallTarget=wallpaper
function rememberWall(){
 try{localStorage.setItem(wallKey,wallpaper.id)}catch{}
}
function swatch(w){
 let art=''
 if(!w.plain)art='<img alt="" src="wallpapers/thumbs/'+w.id+'.webp">'
 else if(w.snow){
  art='<svg viewBox="0 0 32 48" fill="white"><path fill="none" stroke="white" stroke-width="1.25" stroke-linecap="round" d="M16 12v18m-8-13 16 8m-16 0 16-8M13 14l3 3 3-3m-6 14 3-3 3 3M8 20l4-1-1-4m10 12-1-4 4-1M8 22l4 1-1 4m10-12-1 4 4 1"/><circle cx="7" cy="8" r="1"/><circle cx="25" cy="12" r="1.5"/><circle cx="7" cy="36" r="1.25"/><circle cx="24" cy="32" r="1"/></svg>'
  if(w.snow==='fall')art+='<i class="play-mark"></i>'
 }
 return '<span class="swatch" aria-hidden="true" style="background-color:'+w.base+'">'+art+'</span>'
}
function wallButton(){
 return '<button class="wall-button" data-act="wallPicker" aria-controls="wall-picker" aria-expanded="'+!picker.hidden+'">'+
  swatch(wallpaper)+'Фон приложения<span class="wall-label">'+wallpaper.name+'</span>'+
  '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
}
function wallColor(){
 document.documentElement.style.backgroundColor=wallpaper.base
 sky.style.backgroundColor=wallpaper.base
 $('meta[name="theme-color"]').content=wallpaper.base
 if(tg?.isVersionAtLeast('6.9')){tg.setHeaderColor(wallpaper.base);tg.setBackgroundColor(wallpaper.base)}
}
function updatePicker(){
 $('#wall-name').textContent=wallpaper.name
 for(const button of $('#wall-options').children)button.setAttribute('aria-pressed',button.dataset.act==='wall:'+wallpaper.id)
 const trigger=$('.wall-button')
 if(trigger){
  trigger.setAttribute('aria-expanded',!picker.hidden)
  trigger.querySelector('.wall-label').textContent=wallpaper.name
  trigger.querySelector('.swatch').outerHTML=swatch(wallpaper)
 }
}
async function setWall(w,save=false){
 if(!w)return
 wallTarget=w
 const request=++wallRequest
 if(save&&sky.dataset.wall===w.id){
  rememberWall()
  updatePicker()
  return
 }
 let image
 if(!w.plain){
  image=new Image()
  image.alt=''
  image.className=w.id
  image.style.setProperty('--level',w.light)
  image.src=w.id==='glass'?'glass.webp':'wallpapers/'+w.id+'.webp'
  try{await image.decode()}catch{
   if(request===wallRequest){
    wallTarget=wallpaper
    if(!save&&w!==wallpapers[0])return setWall(wallpapers[0])
    $('#wall-name').textContent='Фон не загрузился'
   }
   return
  }
  if(w.id==='rim'){
   // Paint each edge separately so wide screens keep the fine crystal shapes.
   const edges=document.createElement('div')
   edges.className='rim'
   edges.style.setProperty('--level',w.light)
   edges.style.setProperty('--rim-image','url("'+image.src+'")')
   image=edges
  }
 }
 // A slow image must never replace a more recent choice.
 if(request!==wallRequest)return
 wallpaper=w
 sky.dataset.wall=w.id
 stopSnow?.()
 stopSnow=null
 const previous=sky.firstElementChild
 sky.replaceChildren(...(image?[image]:[]))
 if(save&&!reduceMotion.matches){
  const timing={duration:280,easing:'ease-out'}
  image?.animate([{opacity:0,offset:0}],timing)
  if(previous){
   sky.append(previous)
   const fade=previous.animate([{opacity:0}],{...timing,fill:'forwards'})
   fade.onfinish=()=>previous.remove()
  }
 }
 if(w.snow)stopSnow=startSnow(sky,w.snow,reduceMotion)
 wallColor()
 updatePicker()
 if(save)rememberWall()
}
function stepWall(step){
 const n=wallpapers.length
 setWall(wallpapers[(wallpapers.indexOf(wallTarget)+step+n)%n],true)
}
function peekWall(on){
 document.body.classList.toggle('wall-only',on)
 const eye=$('[data-act="peek"]')
 eye.setAttribute('aria-pressed',on)
 eye.setAttribute('aria-label',on?'Показать интерфейс':'Скрыть интерфейс')
}
function showPicker(open){
 if(open&&!$('#wall-options').children.length){
  $('#wall-options').innerHTML=wallpapers.map(w=>'<button data-act="wall:'+w.id+'" aria-label="'+w.name+'" title="'+(w.description||w.name)+'">'+swatch(w)+'</button>').join('')
 }
 peekWall(false)
 picker.hidden=!open
 document.body.classList.toggle('choosing-wall',open)
 updatePicker()
 backState()
 if(open)$('#wall-options [aria-pressed="true"]').focus({preventScroll:true})
 else $('.wall-button')?.focus({preventScroll:true})
}
function back(){
 if($('.reward-stage'))return
 if(dialog.open)return dismissModal(dialog)
 if(document.body.classList.contains('wall-only'))return peekWall(false)
 if(!picker.hidden)return showPicker(false)
 go(currentCase===null?0:1)
}
document.addEventListener('keydown',e=>{
 if(picker.hidden||document.querySelector('dialog[open]'))return
 if(e.key==='Escape')back()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  stepWall(e.key==='ArrowRight'?1:-1)
 }
})
function profile(){
 return '<section class="panel center hero" aria-label="Профиль">'+profilePattern('hero')+
  '<span class="portrait"></span><h2 id="user"></h2><div class="row">'+
  '<div><b>0</b><br><small>Общий объём</small></div><div><b>0</b><br><small>Лучший выигрыш</small></div></div></section>'+
  '<div class="row">'+btn('fund','Пополнить','profile-fund')+'</div>'+wallButton()+'<h2>Реферальная программа</h2>'+
  '<div class="panel referrals">'+profilePattern('referrals')+
  '<div class="row"><div><small>Заработано</small><br><b>0</b></div><div><small>Рефералы</small><br><b>0</b></div></div>'+
  '<p>Объём рефералов · <b>0</b></p>'+btn('invite','Пригласить друзей','primary')+'</div>'+note
}
function preview(title){popup(title,'<p>Этот раздел пока доступен только для просмотра.</p>'+note)}
document.addEventListener('click',e=>{
 if(document.body.classList.contains('wall-only')&&!picker.contains(e.target))return peekWall(false)
 const b=e.target.closest('[data-act]');if(!b)return
 if(b.closest('dialog.closing'))return
 const [a,v]=b.dataset.act.split(':'),i=Number(v)
 if(a==='sort'||a==='sellInventory'||b.closest('.inventory-popup'))inventoryPress(b)
 switch(a){
 case 'wallPicker':return showPicker(picker.hidden)
 case 'wallStep':return stepWall(i)
 case 'peek':return peekWall(!document.body.classList.contains('wall-only'))
 case 'wallDone':rememberWall();return showPicker(false)
 case 'wall':return setWall(wallpapers.find(w=>w.id===v),true)
 case 'tab':return go(i)
 case 'case':return enterCase(i)
 case 'count':if(!rolling&&prize===null){quantity=i;prepareRows()
  const overlap=$('.spin-btn').getBoundingClientRect().bottom+14-$('nav').getBoundingClientRect().top
  if(overlap>0)scrollBy(0,overlap)
 }return
 case 'quick':if(!rolling&&prize===null){quick=!quick;spinReady()}return
 case 'spin':return spin()
 case 'reward':return selectReward(i)
 case 'keep':case 'sell':return resolvePrize(a==='keep',i)
 case 'game':return popup(games[i],'<div class="game g'+i+'"></div><p>Игровой режим ещё в разработке.</p>')
 case 'use':selected=[i,null];byBalance=false;return go(2)
 case 'star':
  demo.kept[i].starred=!demo.kept[i].starred
  saveDemo()
  break
 case 'sort':return sortOptions()
 case 'order':
  reverse=!!i
  dialog.querySelectorAll('[data-act^="order:"]').forEach(el=>el.classList.toggle('on',el===b))
  return dismissModal(dialog,showSortedInventory,75)
 case 'fav':
  favorite=!favorite
  b.classList.toggle('on',favorite)
  return dismissModal(dialog,showSortedInventory,75)
 case 'sellInventory':{
  if(!demo.kept.length)return
  const starred=demo.kept.filter(item=>item.starred).length
  const summary='Подарков в инвентаре — '+demo.kept.length+(starred?', включая избранные ('+starred+')':'')+'.'
  return popup('Продать весь инвентарь?','<p>'+summary+'</p>'+btn('confirmInventory','Продать все · '+inventoryTotal()+' GRAM','primary sale-confirm'))
 }
 case 'confirmInventory':
  if(!dialog.open||!dialog.contains(b)||!demo.kept.length)return
  demo.balance=money(demo.balance+inventoryTotal())
  demo.kept=[]
  selected[0]=null
  favorite=false
  saveDemo()
  return dismissModal(dialog,()=>animateInventorySale())
 case 'resell':{
  const id=demo.kept[i].id
  dialog.dataset.sale=String(i)
  return popup('Продать подарок?',art(id)+'<p>'+names[id]+'</p>'+btn('confirmSale:'+i,'Продать · '+demoValues[id]+' GRAM','primary sale-confirm'))
 }
 case 'confirmSale':return sellOwned(i)
 case 'pick':if(!i&&byBalance)return preview('Баланс')
 if(!i&&!demo.kept.length)return popup('Мои подарки','<p>Инвентарь пока пуст.</p>')
 return popup(i?'Цель апгрейда':'Мои подарки',tiles((i?[0,1,2,3]:demo.kept.map(item=>item.id)).filter(j=>j!==selected[1-i]),i?'target':'source'))
 case 'source':case 'target':selected[+(a==='target')]=i;dialog.close();scrollTo(0,0);break
 case 'balance':case 'gifts':byBalance=a==='balance';selected[0]=null;break
 case 'multi':mult=mult===i?0:i;break
 case 'fast':fast=!fast;break
 case 'invite':return preview('Пригласить друзей')
 case 'fund':return preview('Пополнение')
 }
 render()
})

$('#close').onclick=()=>dismissModal(dialog)
dialog.oncancel=e=>{e.preventDefault();dismissModal(dialog)}
dialog.onclose=backState
function connect(){
 tg=window.Telegram?.WebApp
 if(!tg)return
 tg.ready();tg.expand()
 if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(back)
 wallColor()
 render()
}
setWall(wallpaper)
render()
if(wallParam==='1'||previewWall)showPicker(true)
if(previewWall)peekWall(true)
if(document.readyState==='complete')connect();else window.addEventListener('load',connect,{once:true})
// Follow a horizontal drag without navigating until the user lets go.
const dock=$('nav')
let drag=null, ignoreClick=false
dock.addEventListener('click',e=>{
 if(ignoreClick&&e.detail>0)e.stopPropagation()
 ignoreClick=false
})
function pressedIcon(index){
 Array.from(dock.children).forEach((el,i)=>el.classList.toggle('held',i===index))
}
function follow(e){
 const x=Math.max(0,Math.min(3,(e.clientX-drag.left)/drag.step))
 dock.style.setProperty('--pos',x*100+'%')
 dock.style.setProperty('--light',18+(x%1)*64+'%')
 drag.index=Math.round(x)
 pressedIcon(drag.index)
}
dock.addEventListener('pointerdown',e=>{
 const item=e.target.closest('button')
 if(!item||!e.isPrimary||e.button!==0)return
 ignoreClick=false
 const bounds=dock.firstElementChild.getBoundingClientRect()
 drag={id:e.pointerId,x:e.clientX,left:bounds.left+bounds.width/2,step:bounds.width,index:Number(item.dataset.act.split(':')[1])}
 item.setPointerCapture(e.pointerId)
 pressedIcon(drag.index)
 dock.style.setProperty('--pos',drag.index*100+'%')
 dock.classList.add('pressed')
})
dock.addEventListener('pointermove',e=>{
 if(e.pointerId!==drag?.id)return
 if(Math.abs(e.clientX-drag.x)>6)drag.moved=true
 if(drag.moved)follow(e)
})
function finishDrag(e){
 if(e.pointerId!==drag?.id)return
 const selected=drag.index
 const commit=drag.moved&&e.type==='pointerup'
 drag=null
 pressedIcon(-1)
 dock.classList.remove('pressed')
 dock.style.removeProperty('--light')
 if(commit){ignoreClick=true; go(selected)}
 else dock.style.setProperty('--pos',Math.min(tab,3)*100+'%')
}
dock.addEventListener('pointerup',finishDrag)
dock.addEventListener('lostpointercapture',finishDrag)
dock.addEventListener('pointercancel',finishDrag)
