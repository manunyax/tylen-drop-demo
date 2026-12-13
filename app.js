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
  sort: '<path class="wire" d="M4 9l5-5 5 5M9 5v17m5-3 5 5 5-5M19 23V6"/>',
  bolt: '<path class="glass-fill" d="M17 1.5 4 15q-1 1.8 1.2 1.8h7.3L10.7 26q.7 1 1.8 0l12-14q.7-1.6-1-1.6H16L18.6 2Z"/>',
  wallet: '<rect class="glass-fill" x="2.2" y="5" rx="4" width="23.6" height="18"/><path class="carve" d="M24.5 12h-5a2 2 0 0 0 0 4h5"/><path class="shine" d="M4 10q0-3.4 4-3.4h9"/>'
}
const icon = name => '<svg class="symbol" aria-hidden="true" viewBox="0 0 28 28">'+icons[name]+'</svg>'
const tabIcons = ['games','gift','up','bag']
$('#close').innerHTML=icon('close')
const names=['Plush Pepe','Durov’s Cap','Heart Locket','Diamond Ring']
const games=['Rocket','Mines','Рыбалка']
let tab=0,tg,selected=[null,null],favorite=false,reverse=false,fast=false,byBalance=false,mult=0
let stars=new Set()
try{stars=new Set(JSON.parse(localStorage.tylenStars||'[]'))}catch{}
const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>'
const art=i=>'<span class="art" style="--x:'+(i%2?89:12)+'%;--y:'+(i<2?24:56.2)+'%"></span>'
const note='<div class="note">Демоверсия · без реальных операций</div>'
function backState(){if(tg?.isVersionAtLeast('6.1'))tg.BackButton[dialog.open||tab?'show':'hide']()}
function popup(title,body=''){dialog.querySelector('article').innerHTML='<h2>'+title+'</h2>'+body;dialog.showModal();backState()}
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
 {title:'Бесплатный',image:'free-v1.png',style:'free',price:0},
 {title:'Новогодний',image:'new-year-v5.png',style:'holiday',price:15},
 {title:'Ледяной',image:'ice-v3.png',style:'ice',price:10},
 {title:'Бедный',image:'poor-v2.png',style:'poor',price:10,currency:'TON'},
 {title:'Богатый',image:'rich-v3.png',style:'rich',price:50},
 {title:'Ангел',image:'angel-v1.png',style:'angel',price:11},
 {title:'Демон',image:'demon-v3.png',style:'demon',price:66},
 {title:'Космический',image:'space-v1.png',style:'space',price:25},
 {title:'Призрак',image:'ghost-v2.png',style:'ghost',price:20},
 {title:'Рыбак',image:'fisher-v1.png',style:'fisher',price:5},
 {title:'Вор',image:'thief-v1.png',style:'thief',price:1},
 {title:'Фарм',image:'farm-v1.png',style:'farm',price:0.1},
 {title:'Телеграм',image:'telegram-v1.png',style:'telegram',price:1000}
]
const caseArt=c=>'<img class="case-art" src="'+c.image+'" alt="'+c.title+'">'
let currentCase=null, rolling=null, prize=null, reelStart
const demoValues=[10,5,3,2]
let demo={kept:[],balance:0}
try{demo=JSON.parse(sessionStorage.caseDemo)||demo}catch{}
function updateDemoBalance(){
 const fund=$('#fund')
 fund.lastChild.textContent=demo.balance+' GRAM'
 fund.setAttribute('aria-label','Демобаланс '+demo.balance+' GRAM, пополнить')
}
function enterCase(i){
 currentCase=i
 main.innerHTML='<div class="case-head"><button data-act="tab:1" aria-label="К кейсам">‹</button><h1>'+caseList[i].title+'</h1></div>'+
 '<section class="reel panel" aria-label="Лента подарков"><div class="strip" aria-hidden="true"></div></section>'+
 '<div id="spin-actions" aria-live="polite"></div><div class="note">Демо · без списаний и реальных выплат</div>'+
 '<h2>Содержимое кейса</h2><div class="grid" aria-hidden="true">'+'<div class="empty-gift"></div>'.repeat(6)+'</div>'
 reelStart=[2,3,0,1,2]
 fillStrip(reelStart,2)
 spinReady()
 scrollTo(0,0)
}
function fillStrip(ids,index){
 const strip=$('.strip')
 strip.innerHTML=ids.map(id=>'<div class="reel-slot">'+art(id)+'</div>').join('')
 strip.style.transform='translateX(-'+(index*100+50)+'%)'
 return strip
}
function spinReady(msg=''){
 $('#spin-actions').innerHTML=btn('spin','Крутить','primary spin-btn')+(msg?'<div class="receipt">'+msg+'</div>':'')
}
function spin(){
 if(rolling||prize!==null||currentCase===null)return
 const ids=Array.from({length:31},(_,i)=>reelStart[i]??Math.floor(Math.random()*names.length))
 // Vary the passing artwork without changing the selected prize.
 for(let j=5;j<ids.length;j++){
  if(j===28)continue
  while(ids[j]===ids[j-1]||(j===27&&ids[j]===ids[28]))ids[j]=(ids[j]+1)%names.length
 }
 const strip=fillStrip(ids,2)
 const action=$('#spin-actions button')
 action.disabled=true
 action.textContent='Крутим…'
 $('.receipt')?.remove()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const reel=strip.parentElement
 const frame=(index,offset,easing='linear')=>({
  transform:'translateX('+(-100*index-50)+'%)',offset,easing
 })
 // Slot offsets keep the pointer aligned even when the viewport changes.
 const frames=[
  frame(2,0,'cubic-bezier(.42,0,.7,.42)'),
  frame(5,.10),
  frame(15,.27,'cubic-bezier(.25,.78,.55,1)'),
  frame(28.08,.96,'ease-out'),
  frame(28,1)
 ]
 const end=frames[frames.length-1].transform
 reel.classList.add('spinning')
 if(reduced)strip.style.transform=end
 const anim=rolling=strip.animate(reduced?[
  {...frame(27.75,0),opacity:.35,easing:'ease-out'},frame(28,1)
 ]:frames,
  {duration:reduced?400:4500,fill:'forwards'})
 anim.onfinish=()=>{
  if(rolling!==anim||!strip.isConnected)return
  rolling=null
  strip.style.transform=end
  anim.cancel()
  reel.classList.remove('spinning')
  strip.children[28].classList.add('landed')
  reelStart=ids.slice(26)
  revealGift(strip.children[28].firstElementChild,ids[28],reduced)
 }
}
function revealGift(source,id,reduced){
 const start=source.getBoundingClientRect()
 const stage=document.createElement('dialog')
 stage.className='reward-stage'
 stage.setAttribute('aria-label','Выпавший подарок')
 stage.innerHTML='<div class="reward-box"><div class="reward-glow"></div><div class="reward-art">'+art(id)+'</div>'+
  '<div class="reward-info" inert><small>Ваш подарок</small><h2>'+names[id]+'</h2><div class="row">'+
  btn('keep','Оставить','on')+btn('sell','Продать · '+demoValues[id]+' GRAM')+'</div></div></div>'
 main.append(stage)
 stage.oncancel=e=>e.preventDefault()
 stage.showModal()
 const gift=stage.querySelector('.reward-art')
 const target=gift.getBoundingClientRect()
 const x=start.left+start.width/2-target.left-target.width/2
 const y=start.top+start.height/2-target.top-target.height/2
 source.style.visibility='hidden'
 const from='translate('+x+'px,'+y+'px) scale('+start.width/target.width+')'
 const flight=rolling=gift.animate(reduced?[{opacity:0},{opacity:1}]:[
  {transform:from,offset:0,easing:'ease-out'},
  {transform:'translateY(-42px) scale(1.12) rotate(-6deg)',offset:.48,easing:'ease-in'},
  {transform:'translateY(7px) scale(1.05,.94)',offset:.73,easing:'ease-out'},
  {transform:'translateY(-6px) scale(1.02)',offset:.87,easing:'ease-in-out'},
  {transform:'none',offset:1}
 ],{duration:reduced?220:920})
 flight.onfinish=()=>{
  if(rolling!==flight||!stage.isConnected)return
  rolling=null
  prize=id
  stage.classList.add('settled')
  stage.querySelector('.reward-info').removeAttribute('inert')
  stage.querySelector('button').focus({preventScroll:true})
 }
}
function resolvePrize(keep){
 if(prize===null)return
 $('.reward-stage').remove()
 $('.landed .art').style.visibility=''
 const id=prize
 prize=null
 if(keep)demo.kept.unshift(id)
 else demo.balance+=demoValues[id]
 try{sessionStorage.caseDemo=JSON.stringify(demo)}catch{}
 updateDemoBalance()
 spinReady(keep?'В инвентаре · '+names[id]:'Продано · +'+demoValues[id]+' GRAM')
}
function cases(){
 const gram=$('#fund svg').outerHTML
 const cards=caseList.map((c,i)=>btn('case:'+i,caseArt(c)+(c.style==='free'?'<span class="free-title">'+c.title+'</span>':'')+'<span class="case-price">'+(c.price==null?c.title:c.price+gram)+'</span>','case-card '+c.style))
 return '<h1>Кейсы</h1><div class="grid">'+cards.join('')+'</div>'+note
}
function home(){return '<h1>Соло-игры</h1><div class="grid">'+games.map((g,i)=>'<button aria-label="'+g+'" class="game g'+i+'" data-act="game:'+i+'"></button>').join('')+'</div>'+note}
function tiles(ids,action){return '<div class="grid">'+ids.map(i=>'<div class="tile">'+btn(action+':'+i,art(i)+names[i])+(action==='item'?'<button aria-label="Избранное" aria-pressed="'+stars.has(i)+'" data-act="star:'+i+'" class="heart">'+icon('heart')+'</button>':'')+'</div>').join('')+'</div>'}
function inventory(){
 let ids=[...demo.kept,0,1,2,3].filter(i=>!favorite||stars.has(i))
 if(reverse)ids.reverse()
 return '<h1>Инвентарь <small>'+ids.length+'</small></h1><div class="row filters">'+btn('all','Все',favorite?'':'on')+btn('fav',icon('heart')+'Избранное',favorite?'on':'')+btn('sort',icon('sort')+(reverse?'Старые':'Новые'))+'</div>'+(ids.length?tiles(ids,'item'):'<p>Нажми ♡ на подарке, чтобы добавить его сюда.</p>')+note
}
function upgrade(){
 return '<div class="dial" role="img" aria-label="Демонстрация, шанс не рассчитан"></div><div class="grid">'+selected.map((id,i)=>btn('pick:'+i,byBalance&&!i?'Баланс · 0.00':id===null?(i?icon('up')+'Выбери цель':icon('gift')+'Выбери подарок'):art(id)+names[id],id!==null||(byBalance&&!i)?'pick on':'pick')).join('')+'</div><button class="primary" disabled>Улучшить</button><div class="row filters">'+btn('gifts',icon('gift')+'Подарки',byBalance?'':'on')+btn('balance',icon('wallet')+'Баланс',byBalance?'on':'')+'</div><div class="row">'+[1.5,2,3,4,5].map(x=>btn('multi:'+x,'×'+x,mult===x?'on':'')).join('')+'</div><div class="row filters"><button disabled>Демо-режим</button>'+btn('fast',icon('bolt')+'Быстро <span class="switch"></span>',fast?'on':'')+'</div>'+note+'<h2>Цель апгрейда</h2>'+tiles([0,1,2,3].filter(i=>byBalance||selected[0]!==i),'target')
}
function profile(){return '<h1>Профиль</h1><section class="panel center hero"><span class="portrait"></span><h2 id="user"></h2><div class="row"><div>0.00<br><small>Общий объём</small></div><div>0.00<br><small>Лучший выигрыш</small></div></div></section><div class="row">'+btn('fund','Пополнить')+'</div><h2>Реферальная программа</h2><div class="panel"><div class="row"><div><small>Заработано</small><br>0.00</div><div><small>Рефералы</small><br>0</div></div><p>Объём рефералов · 0.00</p>'+btn('invite','Пригласить друзей','primary')+'</div>'+note}
function preview(title){popup(title,'<p>Этот раздел пока доступен только для просмотра.</p>'+note)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [a,v]=b.dataset.act.split(':'),i=Number(v)
 switch(a){
 case 'tab':return go(i)
 case 'case':return enterCase(i)
 case 'spin':return spin()
 case 'keep':case 'sell':return resolvePrize(a==='keep')
 case 'game':return popup(games[i],'<div class="game g'+i+'"></div><p>Игровой режим ещё в разработке.</p>')
 case 'item':return popup(names[i],art(i)+btn('use:'+i,'Выбрать для апгрейда','primary'))
 case 'use':selected=[i,null];byBalance=false;return go(2)
 case 'star':stars.has(i)?stars.delete(i):stars.add(i);try{localStorage.tylenStars=JSON.stringify([...stars])}catch{}break
 case 'all':case 'fav':favorite=a==='fav';break
 case 'sort':reverse=!reverse;break
 case 'pick':if(!i&&byBalance)return preview('Баланс')
 return popup(i?'Цель апгрейда':'Мои подарки',tiles([0,1,2,3].filter(j=>j!==selected[1-i]),i?'target':'source'))
 case 'source':case 'target':selected[+(a==='target')]=i;dialog.close();scrollTo(0,0);break
 case 'balance':case 'gifts':byBalance=a==='balance';selected[0]=null;break
 case 'multi':mult=mult===i?0:i;break
 case 'fast':fast=!fast;break
 case 'invite':return preview('Пригласить друзей')
 case 'fund':return preview('Пополнение')
 }
 render()
})

$('#close').onclick=()=>dialog.close()
dialog.onclose=backState
function connect(){
 tg=window.Telegram?.WebApp
 if(!tg)return
 tg.ready();tg.expand()
 if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(()=>{if(!$('.reward-stage'))dialog.open?dialog.close():go(currentCase===null?0:1)})
 if(tg.isVersionAtLeast('6.9')){tg.setHeaderColor('#090a10');tg.setBackgroundColor('#090a10')}
 render()
}
render()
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
