const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const tabs=['Игры','Кейсы','Апгрейд','Инвентарь']
const channelUrl='https://t.me/TylenDrop'
// Shared two-tone glass fills. Keep paths in a 28×28 grid.
const icons = {
  support:'<path class="wire" d="M4 15v-2a10 10 0 0 1 20 0v5c0 4-3 6-7 6M4 13h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3v-3a2 2 0 0 1 1-2Zm20 0h-3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2"/><rect x="11" y="22" width="6" height="4" rx="2" fill="currentColor"/>',
  settings:'<path d="M4.5 7h19M4.5 14h19M4.5 21h19" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  telegram:'<path fill="currentColor" d="M2.6 12.7 23.8 4c1.8-.7 2.7.2 2.3 2.1l-3.6 17c-.3 1.7-1.6 2-3 1l-7.8-5.8c-1.1-.8-.8-1.7.1-2.5l8.4-7c.5-.5.1-.9-.5-.5L9 15.1c-1 .6-1.5.7-2.7.3l-3.7-1.1q-2.1-.7 0-1.6Z"/>',
  history:'<path class="wire" d="M4 13a10 10 0 1 1 2.6 8M3 7l.5 6 6-1M14 8v6l4 2.5"/>',
  motion:'<path class="wire" d="M8 3v8M4 7h8m7 4v13m-6.5-6.5h13M5 19v4m-2-2h4"/>',
  vibration:'<rect class="wire" x="8.5" y="4" width="11" height="20" rx="3"/><path class="wire" d="M4.5 9v10m-3-7v4M23.5 9v10m3-7v4M13 20.5h2"/>',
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
  ascending: '<path class="wire" d="M4 20h20M4 14h13M4 8h6"/>',
  descending: '<path class="wire" d="M4 8h20M4 14h13M4 20h6"/>',
  check: '<path class="wire" d="m5 14 6 6L23 8"/>',
  bolt: '<path class="glass-fill" d="M17 1.5 4 15q-1 1.8 1.2 1.8h7.3L10.7 26q.7 1 1.8 0l12-14q.7-1.6-1-1.6H16L18.6 2Z"/>',
  wallet: '<rect class="glass-fill" x="2.2" y="5" rx="4" width="23.6" height="18"/><path class="carve" d="M24.5 12h-5a2 2 0 0 0 0 4h5"/><path class="shine" d="M4 10q0-3.4 4-3.4h9"/>'
}
const icon = name => '<svg class="symbol" aria-hidden="true" viewBox="0 0 28 28">'+icons[name]+'</svg>'
const tabIcons = ['games','gift','up','bag']
$('#close').innerHTML=icon('close')
$('#channel').innerHTML=icon('telegram')
const names=['Plush Pepe','Durov’s Cap','Heart Locket','Diamond Ring']
const startTab=0,walletPage=5,appTitle=document.title
let walletOrigin=null
let game=null,tab=startTab,tg,selected=[null,null],favorite=false,reverse=false,fast=false,byBalance=false,mult=0
const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>'
const gramIcon=$('#fund svg').outerHTML
const resultUnit=()=>'<small class="result-unit"> GRAM'+gramIcon+'</small>'
// Guard consecutive taps on the same controls independently of the result animation.
const replayGuardMs=200
const note=()=>demoMode?'<div class="note">Демо · без реальных операций</div>':''
function backState(){if(tg?.isVersionAtLeast('6.1'))tg.BackButton[dialog.open||game||currentCase!==null||tab!==startTab?'show':'hide']()}
function openChannel(url=channelUrl){
 if(tg?.isVersionAtLeast('6.1')&&tg.openTelegramLink){
  try{return tg.openTelegramLink(url)}catch{}
 }
 window.open(url,'_blank','noopener,noreferrer')
}
function nativeMobile(){
 return ['ios','android','android_x'].includes(tg?.platform)
}
function mobileHaptics(){
 if(['tdesktop','macos','unigram'].includes(tg?.platform))return false
 return nativeMobile()||matchMedia('(pointer: coarse) and (hover: none)').matches
}
function haptic(reveal=false){
 if(vibration.off||!mobileHaptics())return
 try{
  if(nativeMobile()&&tg.isVersionAtLeast('6.1')&&tg.HapticFeedback){
   tg.HapticFeedback.impactOccurred(reveal?'medium':'light')
   return
  }
  navigator.vibrate?.(reveal?24:9)
 }catch{} // Haptics may be blocked or unavailable in a WebView.
}
// Ignore stale reads and coalesce rapid taps while Telegram is storing a value.
function cloudPreference(cloudKey,serialize,restore,initial){
 let revision=0,storage,writing=false
 function read(){
  if(!storage||writing||document.hidden)return
  const request=++revision
  try{
   storage.getItem(cloudKey,(error,value)=>{
    if(error||request!==revision)return
    if(value===''){
     if(serialize()!==initial)write()
    }else if(value!==serialize())restore(value)
   })
  }catch{}
 }
 function write(){
  if(!storage||writing)return
  const value=serialize()
  writing=true
  try{
   storage.setItem(cloudKey,value,()=>{
    writing=false
    if(value!==serialize())write()
   })
  }catch{writing=false}
 }
 return {
  save(){++revision;write()},
  connect(cloud){
   storage=cloud
   if(revision)write()
   else read()
   document.addEventListener('visibilitychange',read)
  }
 }
}
function optOut(action,label,changed){
 const localKey='tylen.'+action+'Off'
 let off=false
 try{off=localStorage.getItem(localKey)==='1'}catch{}
 function apply(value){
  off=value
  try{localStorage.setItem(localKey,off?'1':'0')}catch{}
  const control=$('[data-act="'+action+'"]')
  if(control){
   control.setAttribute('aria-checked',String(off))
   control.classList.toggle('on',off)
  }
  changed?.()
 }
 const sync=cloudPreference('tylen_'+action+'_off',()=>off?'1':'0',value=>{
  if(value==='0'||value==='1')apply(value==='1')
 },'0')
 return {
  get off(){return off},
  toggle(){apply(!off);sync.save()},
  connect:sync.connect,
  render(){
   return '<button class="'+action+'-toggle'+(off?' on':'')+'" data-act="'+action+'" role="switch" aria-checked="'+off+'">'+
    icon(action)+label+'<span class="switch" aria-hidden="true"></span></button>'
  }
 }
}
const motionPref=optOut('motion','Отключить анимации',syncMotion)
const vibration=optOut('vibration','Отключить вибрацию')
const snowPlayback=startSnow($('#sky'),()=>motionPref.off||!!$('.reward-stage[open]'))
let rewardMotion
function clearGiftMotion(){
 rewardMotion?.destroy()
 rewardMotion=null
}
function syncMotion(){
 if(motionPref.off)clearGiftMotion()
 document.documentElement.classList.toggle('no-motion',motionPref.off)
 snowPlayback?.()
 // A preference change can arrive while a dialog, sale or roll is in progress.
 if(motionPref.off)for(const animation of document.getAnimations()){
  // A settings sync must not cut off reels, the upgrade pointer or a game in progress.
  if(animation.id==='case-roll'||animation.id==='upgrade-roll')continue
  if(animation.id?.endsWith('-press')){animation.cancel();continue}
  if(animation.effect?.target?.closest?.('[data-game-motion]'))continue
  if(animation.playState==='running'&&animation.effect?.getTiming().iterations!==Infinity)animation.finish()
 }
}
function popup(title,body=''){
 const article=dialog.querySelector('article')
 menuReveals.get(article)?.cancel()
 cancelCatalogJobs(article)
 releaseCovers(article)
 const menu=!game&&currentCase===null
 dialog.classList.toggle('menu-popup',menu)
 dialog.classList.toggle('inventory-popup',tab===3)
 dialog.setAttribute('aria-label',title)
 article.innerHTML='<h2>'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 else if(menu)revealMenu(article,'menu-panel',0,12)
 dialog.scrollTop=0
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
 if(motionPref.off)return finish()
 modal.style.setProperty('--dismiss-delay',delay+'ms')
 modal.classList.add('closing')
 const panel=modal.querySelector('.reward-box')||modal
 exit=panel.animate([
  {opacity:1,transform:'translate3d(0,0,0) scale(1)'},
  {opacity:0,transform:'translate3d(0,8px,0) scale(.97)'}
 ],{id:'dialog-exit',duration:180,delay,fill:'forwards',easing:'cubic-bezier(.4,0,.7,1)'})
 exit.onfinish=finish
}
// A tap can begin and end between two paints. Always play the full attack, then
// settle on release. Long presses stay at the peak without a timer or repeat.
const settleEase='cubic-bezier(.2,.72,.24,1)'
function startPress(button){
 if(motionPref.off||!button)return
 const icon=button.closest('nav')&&button.querySelector('.symbol')
 const target=icon||button
 const peak=icon?'translateY(-2px) scale(1.17)':'scale(.95)'
 const inventory=button.matches('[data-act^="resell:"],[data-act="sort"],[data-act="sellInventory"],.inventory-popup button')
 const id=icon?'dock-press':inventory?'inventory-press':'button-press'
 for(const a of target.getAnimations())if(a.id===id)a.cancel()
 const rise=icon?120:90,duration=rise+190
 const start={transform:'none',easing:'ease-out'}
 const down=target.animate([start,{transform:peak}],{id,duration:rise,fill:'forwards'})
 button.classList.add('held')
 return (cancelled=false)=>{
  button.classList.remove('held')
  const elapsed=Math.min(rise,down.currentTime||0)
  down.cancel()
  if(cancelled||motionPref.off||!target.isConnected)return
  // Continue from the exact press position on a single compositor timeline.
  target.animate([start,
   {transform:peak,offset:rise/duration,easing:settleEase},
   {transform:icon?'translateY(0) scale(.985)':'scale(1.01)',offset:(rise+135)/duration,easing:'ease-out'},
   {transform:'none'}
  ],{id,duration,delay:-elapsed})
 }
}
// One clipped wallpaper blur keeps the cards consistent even in WebViews that
// accept backdrop-filter but render it as transparent. No scroll listeners.
const frost=$('#frost'),shapes=$('#glass-shapes')
let lastCutouts=''
const resizeGlass=new ResizeObserver(()=>{
 const rects=Array.from(main.querySelectorAll('.frosted'),el=>{
  // Layout offsets ignore the temporary transforms used by sorting and sales.
  let x=0,y=0
  for(let node=el;node&&node!==document.body;node=node.offsetParent){
   x+=node.offsetLeft
   y+=node.offsetTop
  }
  const width=el.offsetWidth,height=el.offsetHeight
  const radius=Math.min(width/2,height/2,parseFloat(getComputedStyle(el).borderTopLeftRadius))
  return '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+radius+'"/>'
 })
 const cutouts=rects.join('')
 if(cutouts===lastCutouts)return
 shapes.innerHTML=lastCutouts=cutouts
 frost.hidden=!rects.length
})
function trackGlass(){
 resizeGlass.disconnect()
 resizeGlass.observe(document.body)
 const panels=main.querySelectorAll('.case-card,.empty-gift,.panel,.tile.owned,.up-column,:scope > button:not(.daily-banner),:scope > .row button:not([data-act="sort"]),.spin-options > button,.daily-rule,.spin-btn,.pick')
 panels.forEach(el=>{
  if(!el.classList.contains('frosted'))el.classList.add('frosted')
  resizeGlass.observe(el)
 })
}
let pageMotions=[]
const menuReveals=new WeakMap()
// Keep a visible middle frame when a busy WebView paints only a few times per second.
function revealMenu(el,id,x=0,y=18){
 menuReveals.get(el)?.cancel()
 if(motionPref.off)return
 const duration=Math.round(Math.max(360,Math.min(950,slowFrameMs*2.5)))
 const animation=el.animate([
  {opacity:.28,transform:'translate3d('+x+'px,'+y+'px,0)'},
  {opacity:1,transform:'translate3d(0,0,0)'}
 ],{id,duration,easing:'cubic-bezier(.25,.32,.3,1)'})
 menuReveals.set(el,animation)
 // Anchor the first pose to the next paint instead of a stale document timeline.
 if(slowFrameMs>145)animation.currentTime=0
 return animation
}
function enterScreen(){
 checkPaintBudget()
 pageMotions.forEach(a=>a.cancel())
 pageMotions=[]
 if(motionPref.off)return
 const targets=main.querySelector('.dial')?[...main.children]:[main]
 if(!game&&currentCase===null){
  pageMotions=targets.map(el=>revealMenu(el,'tab-enter'))
  return
 }
 pageMotions=targets.map(el=>el.animate([
  {opacity:.38,transform:'translate3d(0,10px,0)'},
  {opacity:1,transform:'translate3d(0,0,0)'}
 ],{id:'tab-enter',duration:290,easing:'cubic-bezier(.28,.48,.26,1)'}))
}
function go(i,nextGame=null){
 if(upgrading)return
 if(dialog.open)return dismissModal(dialog,()=>go(i,nextGame))
 // A tap on the active dock item returns to the top without rebuilding the list.
 if(i===tab&&i<tabs.length&&!game&&!nextGame&&currentCase===null){
  $('nav').style.setProperty('--pos',i*100+'%')
  if(i===1)centerCategory(true)
  scrollTo(0,0)
  return
 }
 if(tab===walletPage&&i!==walletPage){
  if(walletOrigin?.pushed&&history.state?.tylenWallet)history.back()
  walletOrigin=null
 }
 clearTimeout(dailyTick)
 const changed=i!==tab||currentCase!==null||game!==nextGame
 leaveMenu()
 game=i===0?nextGame:null
 clearGiftMotion()
 rolling?.cancel()
 rolling=null
 prize=null
 caseAward=null
 currentCase=null
 tab=i
 render(true)
 scrollTo(0,0)
 if(changed)enterScreen()
}
let releaseInventory
function render(navigating=false){
 if(upgrading)return
 const inventoryScroll=tab===3&&!navigating?scrollY:0
 releaseInventory?.()
 releaseInventory=null
 updateBalance()
 if(currentCase!==null)return
 if(!navigating)main.querySelector('.category-list')?.dispose?.()
 if(tab!==2)releaseCatalog()
 else cancelCatalogJobs(main)
 menuImages?.disconnect()
 const bar=$('nav')
 if(tab<tabs.length)bar.style.setProperty('--pos',tab*100+'%')
 bar.classList.toggle('away',tab>=tabs.length)
 if(!bar.children.length)bar.innerHTML=tabs.map((name,i)=>btn('tab:'+i,icon(tabIcons[i])+'<span>'+name+'</span>')).join('')
 bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
 bar.children[tab]?.setAttribute('aria-current','page')
 rocketGame.unmount()
 sealGame.unmount()
 pilotGame.unmount()
 blackjackGame.unmount()
 fishingGame.unmount()
 for(const canvas of main.querySelectorAll('canvas'))canvas.width=canvas.height=0
 const order=tab===3?inventoryOrder():null
 const cached=takeMenu(navigating)
 if(tab===1){
  main.innerHTML=cases(!!cached)
  if(cached)main.querySelector('.case-grid').append(cached)
 }else if(cached){
  main.replaceChildren(cached)
  if(tab===4)$('#profile-stats').innerHTML=profileStats()
 }else main.innerHTML=game?game.view():order?inventory(order):[home,null,upgrade,null,profile,walletView][tab]()
 if(order?.length>inventoryWindowLimit)releaseInventory=virtualInventory(main.querySelector('.grid'),order,inventoryScroll)
 document.title=tab===walletPage?'Баланс · ТЮЛЕНЬ DROP':appTitle
 if(tab===walletPage){
  $('#fund').setAttribute('aria-current','page')
  updateWalletBalance()
 }else $('#fund').removeAttribute('aria-current')
 game?.mount()
 if(tab===2){
  prepareCatalog()
  main.querySelectorAll('.up-column').forEach(column=>setupUpgradeList(column,column.dataset.list==='target'))
 }
 if(tab===1)setupCategories()
 if(!game&&(tab===0||tab===1||tab===3))observeCovers(main)
 if(!game&&(tab===0||tab===1))refreshDaily()
 if(!releaseInventory)trackGlass()
 const user=tg?.initDataUnsafe?.user
 const label=user?.username?'@'+user.username:user?.first_name||'@polar_guest'
 if(tab===4)$('#user').textContent=label
 $('#account').classList.toggle('selected',tab===4)
 document.querySelectorAll('.portrait').forEach(el=>{
   if(user?.photo_url&&el.firstElementChild?.getAttribute('src')===user.photo_url)return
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
 {title:'Бесплатный',image:'free-smile.webp',style:'free',price:0},
 {title:'Telegram',image:'telegram-flight.webp',style:'telegram',price:200},
 {title:'Богатый',image:'rich-bag.webp',style:'rich',price:100},
 {title:'Ангел',image:'angel-rev3.webp',style:'angel',price:11},
 {title:'Демон',image:'demon-gifts.webp',style:'demon',price:66},
 {title:'Чёрно-белый',image:'mono-case.webp',style:'mono',price:45},
 {title:'Красный',image:'red-case.webp',style:'red',price:40},
 {title:'Грязнулька',image:'cabaret-case.webp',style:'cabaret',price:40},
 {title:'Розовый',image:'pink-dj.webp',style:'pink',price:35},
 {title:'Синий',image:'blue-wave.webp',style:'blue',price:30},
 {title:'Космический',image:'space-rev3.webp',style:'space',price:25},
 {title:'Новогодний',image:'new-year-duo.webp',style:'holiday',price:20.27},
 {title:'Призрак',image:'ghost-rev3.webp',style:'ghost',price:20},
 {title:'Зелёный',image:'green-lily.webp',style:'green',price:15},
 {title:'Фиолетовый',image:'violet-case.webp',style:'violet',price:15},
 {title:'Рыбак',image:'fisher-gifts.webp',style:'fisher',price:10},
 {title:'Вор',image:'thief-gifts.webp',style:'thief',price:10},
 {title:'Ледяной',image:'ice-short.webp',style:'ice',price:10},
 {title:'Счастливчик',image:'lucky-case.webp',style:'lucky',price:8},
 {title:'Бедный',image:'poor-traveler.webp',style:'poor',price:5,currency:'GRAM'},
 {title:'Соня',image:'dream-case.webp',style:'dream',price:5},
 {title:'Сластёна',image:'sweet-case.webp',style:'sweet',price:4},
 {title:'Фарм',image:'farm-lossless.webp',style:'farm',price:0.1}
]
// Decode the original artwork just ahead of scrolling. Native lazy loading may
// otherwise fetch several screens of large covers during the first transition.
const menuImages=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting||!target.isConnected||!target.dataset.cover)continue
  target.src=target.dataset.cover
  decodeMenuImage(target)
  delete target.dataset.cover
  menuImages.unobserve(target)
 }
},{rootMargin:'128px 0px'})
function observeCovers(root){
 if(menuImages)for(const img of root.querySelectorAll('img[data-cover]'))menuImages.observe(img)
 if(root===main)for(const img of root.querySelectorAll('img[src]:is(.case-art,.home-art,.art)'))decodeMenuImage(img)
}
function releaseCovers(root){
 if(menuImages)for(const img of root.querySelectorAll('img[data-cover]'))menuImages.unobserve(img)
}
// Start the first rows with the HTML, before the first intersection callback.
const menuColumns=()=>innerWidth<800?2:innerWidth<1120?4:6
const coverSource=(src,eager=false)=>'decoding="async" '+(eager?'src':menuImages?'data-cover':'loading="lazy" src')+'="'+src+'"'
let currentCase=null, rolling=null, prize=null, reelStart, caseAward=null
// see.tg model floors, 2026-12-12: Bavaria, Bluebird, Valentine, Goldfinger
const demoValues=[58000,509,2650,66]
const gifts=['Bavaria','Bluebird','Valentine','Goldfinger'].map((model,i)=>({group:names[i],model,poster:'up-'+model.toLowerCase()+'.webp'}))
for(const [id,g] of gifts.entries())names[id]=g.group+' · '+g.model
const money=n=>Math.round(n*10000)/10000
// Only the displayed balance loses the fourth decimal. Keep stakes and payouts intact.
const balanceDigits=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:3,roundingMode:'floor'})
const supportsBalanceFloor=balanceDigits.resolvedOptions().roundingMode==='floor'
function formatBalance(value){
 // Older WebViews ignore roundingMode. Use the wallet's integer ten-thousandths
 // so amounts like 1.001 never lose a thousandth to floating-point multiplication.
 if(!supportsBalanceFloor&&Math.abs(value)<1e11)value=Math.floor(Math.round(value*10000)/10)/1000
 return balanceDigits.format(value)
}
function compactBalance(value,precision){
 // Large balances still need to fit the header. Never round the abbreviation up.
 if(!supportsBalanceFloor){
  const step=10**Math.max(0,Math.floor(Math.log10(value))+1-precision)
  value=Math.floor(value/step)*step
 }
 return value.toLocaleString('ru-RU',{notation:value>=1e16?'scientific':'compact',maximumSignificantDigits:precision,roundingMode:'floor'})
}
function registerGifts(items){
 return items.map(([group,model,value,file])=>{
  model=model.replace(/\bTON\b/g,'GRAM')
  const id=names.length
  names.push(file?group+' · '+model:value+' GRAM')
  demoValues.push(value)
  gifts[id]={group,model,file}
  return id
 })
}
// casePool1 stores numeric IDs. Register the original 20 slots and their balance
// cards in their original order, then append new models after the empty result.
const originalSlots=20
function beforeReplacements(plans,key){
 return plans.map(plan=>plan[key]?{
  ...plan,items:plan.items.map(item=>plan[key][item[3]]??item)
 }:plan)
}
// The first 19 cases predate the ghost/thief replacements. Their IDs must
// include the replacement slots before we append any more catalog entries.
const legacyCount=19
const priorCatalog=beforeReplacements(giftCatalog.slice(0,legacyCount),'refresh')
const originalCatalog=beforeReplacements(priorCatalog.slice(0,13),'retired')
for(const plan of originalCatalog){
 const c=caseList.find(c=>c.title===plan.name)
 const items=plan.items.slice(0,originalSlots)
 if(plan.cash)for(const x of [.25,.5,.75])items.push(['GRAM','На баланс',money(x*c.price),null])
 c.pool=registerGifts(items)
}
// Append after existing rewards so inventory IDs remain stable.
const emptyId=names.length
names.push('Ничего')
demoValues.push(0)
gifts[emptyId]={empty:true}
// Reuse the empty result for zero payouts without renumbering inventory items.
for(const c of caseList.filter(c=>c.pool)){
 c.pool=c.pool.map(id=>!gifts[id].file&&demoValues[id]===0?emptyId:id)
}
caseList.find(c=>c.style==='farm').pool.push(emptyId)
for(const plan of originalCatalog){
 const c=caseList.find(c=>c.title===plan.name)
 c.pool.push(...registerGifts(plan.items.slice(originalSlots)))
}
caseList.find(c=>c.style==='poor').pool.push(...registerGifts([1,4].map(v=>['GRAM','На баланс',v,null])))
// Green and pink were added before the themed replacements. Keep that ID order.
const preRefreshCount=15
function registerCases(plans){
 for(const plan of plans){
  const c=caseList.find(c=>c.title===plan.name)
  c.pool=registerGifts(plan.items)
  if(plan.amounts?.length){
   c.pool.push(...registerGifts(plan.amounts.map(v=>['GRAM','На баланс',v,null])))
  }
 }
}
registerCases(priorCatalog.slice(originalCatalog.length,preRefreshCount))
// Previously won gifts keep their IDs, artwork and value. Only new rolls use
// the replacements. Match by file so the balance and empty slots stay intact.
function applyReplacements(plans,key){
 for(const plan of plans){
  if(!plan[key])continue
  const c=caseList.find(c=>c.title===plan.name)
  const replacements=new Map()
  for(const item of plan.items){
   const prior=plan[key][item[3]]
   if(prior)replacements.set(prior[3],registerGifts([item])[0])
  }
  c.pool=c.pool.map(id=>replacements.get(gifts[id].file)??id)
 }
}
// Append new pools after all previously issued IDs, regardless of UI order.
applyReplacements(priorCatalog,'retired')
registerCases(priorCatalog.slice(preRefreshCount))
applyReplacements(giftCatalog.slice(0,legacyCount),'refresh')
registerCases(giftCatalog.slice(legacyCount))
for(const c of caseList)c.odds=gameMath.caseOdds(c.price,c.pool.map(id=>demoValues[id]))
// Append cash slots after all historical gift IDs. Keep the daily pool intact.
const welcomeIds=registerGifts(bonusRules.welcomeAmounts.map(value=>['GRAM','На баланс',value,null]))
for(const id of welcomeIds)names[id]=demoValues[id].toLocaleString('ru-RU')+' GRAM'
const dailyCase=caseList.find(c=>c.style==='free')
const firstCase={...dailyCase,pool:dailyCase.pool.concat(welcomeIds),odds:null}
function openingPool(){
 return isDaily()&&!dailyUntil?firstCase:caseList[currentCase]
}
function drawPrize(c){
 if(c!==firstCase)return c.pool[gameMath.pick(c.odds)]
 const amount=bonusRules.welcome(gameMath.index(10))
 return amount?welcomeIds[bonusRules.welcomeAmounts.indexOf(amount)]:drawPrize(dailyCase)
}
// Stable IDs are separate from case slots and from the four legacy demo gifts.
const collectionIds=collectionFloors.map(([id,group,floor,poster])=>{
 gifts[id]={group,model:'',collection:true,poster:poster+'?v=original81',upgradeTarget:true}
 names[id]=group
 demoValues[id]=Math.round(floor)
 return id
})
let maxModelPrice=0
let modelIds=modelFloors.map(([id,parent,model,floor])=>{
 const group=names[parent]
 model=model.replace(/\bTON\b/g,'GRAM')
 gifts[id]={group,model,poster:'models/'+id+'.webp',upgradeTarget:true}
 names[id]=group+' · '+model
 demoValues[id]=Math.round(floor)
 maxModelPrice=Math.max(maxModelPrice,demoValues[id])
 return id
})
const compareTargets=(a,b)=>demoValues[a]-demoValues[b]||names[a].localeCompare(names[b])
collectionIds.sort(compareTargets)
const isCash=id=>id!==emptyId&&id>=4&&!gifts[id].file&&!gifts[id].poster
function art(id,cover=false){
 const g=gifts[id]
 if(g.file||g.poster){
  const src='case-gifts/'+(g.file||g.poster)
  return '<img class="art nft" '+(cover?coverSource(src):'src="'+src+'"')+' alt="">'
 }
 if(g.empty)return '<span class="art nft blank-drop" role="img" aria-label="Ничего"></span>'
 return '<span class="art nft gram-drop"><b>'+demoValues[id]+'</b></span>'
}
const giftLabel=g=>g.collection?'<small>Коллекция</small><strong>'+g.group+'</strong>':'<small>'+g.group+'</small><strong>'+g.model+'</strong>'
function sortedPrizes(c){
 return c.pool.slice().sort((a,b)=>{
  const aGift=Boolean(gifts[a].file),bGift=Boolean(gifts[b].file)
  if(aGift!==bGift)return aGift?-1:1
  return demoValues[b]-demoValues[a]
 })
}
function contents(c){
 return '<div class="gift-grid">'+sortedPrizes(c).map(id=>{
  const g=gifts[id]
  if(g.empty)return '<div class="empty-gift pool-item special-drop">'+art(id)+'<strong>Ничего</strong></div>'
  if(isCash(id))return '<div class="empty-gift pool-item special-drop">'+art(id)+'<strong>'+demoValues[id]+' GRAM</strong><small>На баланс</small></div>'
  return '<div class="empty-gift pool-item">'+art(id)+giftLabel(g)+'<b>'+demoValues[id]+' GRAM</b></div>'
 }).join('')+'</div>'
}
// Only the demo inventory is stored on the device. Never seed the regular
// balance or inventory from demo winnings, including older casePool1 sessions.
const regularAccount={balance:0,funded:false,kept:[],history:[]}
const demoAccount={balance:gameMath.demoStart,kept:[]}
const demoKey=()=> 'tylen.demo.v1.'+(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||'guest')
let demoMode=false
// Each wallet owns its timers and unfinished rounds, including while hidden.
function gamesFor(wallet){
 return {
  minesGame:createMinesGame(wallet),
  rocketGame:createRocketGame(wallet),
  pilotGame:createPilotGame(wallet),
  sealGame:createSealGame(wallet),
  blackjackGame:createBlackjackGame(wallet),
  fishingGame:createFishingGame(wallet)
 }
}
const practiceGames=gamesFor(demoAccount),regularGames=gamesFor(regularAccount)
let minesGame,rocketGame,pilotGame,sealGame,blackjackGame,fishingGame
function selectWallet(enabled){
 ({minesGame,rocketGame,pilotGame,sealGame,blackjackGame,fishingGame}=enabled?practiceGames:regularGames)
 demoMode=enabled
}
selectWallet(false)
function loadMode(){
 // A preference from another tab must not skip the amount prompt for a new wallet.
 try{return !!sessionStorage.casePool1&&localStorage.getItem(demoKey())==='1'}catch{return false}
}
function setMode(enabled){
 menuPages.clear()
 menuStamp=null
 selectWallet(enabled)
 selected=[null,null]
 upgradeAmount=0
 favorite=reverse=byBalance=false
 mult=0
 try{localStorage.setItem(demoKey(),enabled?'1':'0')}catch{}
 const control=$('[data-act="demo"]')
 control?.setAttribute('aria-checked',enabled)
 control?.classList.toggle('on',enabled)
 if(tab===4){
  $('#profile-stats').innerHTML=profileStats()
  $('.identity .demo-label').hidden=!enabled
 }
 updateBalance()
}
function account(){return demoMode?demoAccount:regularAccount}
function needsTopUp(total=0){
 if(demoMode)return demoAccount.balance<total
 const {balance,funded}=regularAccount
 return !funded||balance<total
}
// One accepted free opening per rolling 24 hours, shared across modes.
// The server must enforce this when rewards are no longer local previews.
const dailyPeriod=24*60*60*1000
const isDaily=()=>caseList[currentCase]?.style==='free'
const dailyKey=()=> 'tylen.freeUntil.v1.'+(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||'guest')
const dailyCloudKey='tylen_free_until_v1'
let dailyUntil=0,dailyTick,dailyCloud,dailyCheck,dailyOwner
function readDaily(){
 const key=dailyKey()
 if(dailyOwner!==key){
  dailyOwner=key
  dailyUntil=0
 }
 try{
  const saved=Number(localStorage.getItem(key))
  if(Number.isSafeInteger(saved))dailyUntil=Math.max(dailyUntil,saved)
 }catch{}
}
function saveDaily(){
 try{localStorage.setItem(dailyOwner,String(dailyUntil))}catch{}
 if(dailyCloud){
  try{dailyCloud.setItem(dailyCloudKey,String(dailyUntil),()=>{})}catch{}
 }
}
function syncDaily(){
 readDaily()
 if(!dailyCloud||document.hidden)return refreshDaily()
 clearTimeout(dailyCheck)
 const owner=dailyOwner
 function finish(error,value){
  if(owner!==dailyOwner)return
  clearTimeout(dailyCheck)
  dailyCheck=null
  const remote=Number(value)
  // Even an expired cooldown records that the welcome draw has been used.
  if(!error&&Number.isSafeInteger(remote)&&remote>=0&&remote!==dailyUntil){
   dailyUntil=Math.max(remote,dailyUntil)
   saveDaily()
  }
  refreshDaily()
 }
 dailyCheck=setTimeout(()=>finish(true),3000)
 refreshDaily()
 try{dailyCloud.getItem(dailyCloudKey,finish)}catch{finish(true)}
}
function refreshDaily(){
 clearTimeout(dailyTick)
 if(document.hidden)return
 const badge=$('.case-card.free .case-price')
 const button=isDaily()&&!rolling&&prize===null?$('.spin-btn'):null
 const promo=$('.daily-banner')
 if(!badge&&!button&&!promo)return
 const left=Math.max(0,dailyUntil-Date.now())
 const seconds=Math.ceil(left/1000)
 const time=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 if(promo){
  promo.querySelector('time').textContent=left?'Через '+time:'Раз в 24 часа'
 }
 if(badge){
  if(left){
   if(!badge.querySelector('time'))badge.innerHTML=icon('history')+'<time></time>'
   badge.querySelector('time').textContent=time
 }else if(badge.querySelector('time'))badge.innerHTML='0'+gramIcon
 }
 if(button){
  const first=openingPool()===firstCase
  const heading=main.querySelector('.pool-title')
  if(heading&&first!==heading.hasAttribute('data-first')){
   heading.toggleAttribute('data-first',first)
   heading.textContent=first?'Первое открытие':'Содержимое кейса'
   main.querySelector('.gift-grid').outerHTML=contents(openingPool())
   prepareRows()
   return
  }
  button.disabled=!!(left||dailyCheck)
  button.textContent=left?'Открыть через '+time:dailyCheck?'Проверяем доступность…':'Открыть бесплатно'
 }
 if(left)dailyTick=setTimeout(refreshDaily,(left-1)%1000+1)
}
window.addEventListener('storage',e=>{
 if(e.key===dailyKey()){readDaily();refreshDaily()}
})
document.addEventListener('visibilitychange',syncDaily)
try{
 const saved=JSON.parse(sessionStorage.casePool1||'null')
 if(saved){
  // Old favorites were model-wide. Preserve one mark per previously starred model.
  const legacy=new Set()
  try{for(const id of JSON.parse(localStorage.tylenStars||'[]'))legacy.add(id)}catch{}
  // Recover the wallet and valid entries independently of a missing or
  // partially migrated inventory. Legacy saves used numeric gift IDs.
  const balance=typeof saved.balance==='string'?Number(saved.balance.trim().replace(',','.')):saved.balance
  if(Number.isFinite(balance)&&balance>=0&&Number.isFinite(balance*10000))demoAccount.balance=money(balance)
  const cashback=bonusRules.restore(saved.cashback)
  if(cashback)demoAccount.cashback=cashback
  if(Array.isArray(saved.kept))for(const item of saved.kept){
   const id=typeof item==='number'?item:item?.id
   if(!Number.isInteger(id)||!(gifts[id]?.file||gifts[id]?.poster))continue
   const starred=typeof item==='number'?legacy.delete(id):!!item.starred
   demoAccount.kept.push({id,starred,...(gifts[id].poster?{upgraded:true}:{})})
  }
  if(minesGame.validRound(saved.mines))demoAccount.mines=saved.mines
  if(rocketGame.validState(saved.flight))demoAccount.flight=saved.flight
  if(sealGame.validRound(saved.crossing))demoAccount.crossing=saved.crossing
  if(pilotGame.validRound(saved.pilot))demoAccount.pilot=saved.pilot
  if(blackjackGame.validRound(saved.blackjack))demoAccount.blackjack=saved.blackjack
  if(fishingGame.validRound(saved.fishing))demoAccount.fishing=saved.fishing
 }
}catch{}

function saveAccount(saveDemo=demoMode,shownBalance){
 if(saveDemo){
  try{sessionStorage.casePool1=JSON.stringify(demoAccount)}catch{}
 }
 if(saveDemo===demoMode)updateBalance(shownBalance)
}
// Only demo funding is wired up. Confirmed deposits will be handled server-side.
function creditDemo(amount){
 if(amount>0){
  demoAccount.cashback=bonusRules.deposit(demoAccount.cashback,amount)
  demoAccount.balance=money(demoAccount.balance+amount)
  saveAccount(true)
 }
}
// Blackjack reveals a payout only after the deal. The wallet follows the header.
let displayedBalance=0
function updateBalance(shownBalance=account().balance){
 // Don't reveal a cash drop in the header before the reels land. Background
 // game payouts may refresh the balance while the case is still spinning.
 if(rolling?.wallet===account())shownBalance=money(shownBalance-rolling.delta)
 const changed=displayedBalance!==shownBalance
 displayedBalance=shownBalance
 const fund=$('#fund')
 const digits=formatBalance(shownBalance).replace(/\s/g,'')
 const amount=digits+' GRAM'
 // A large prize can outgrow the header in either wallet.
 const compact=shownBalance>=1000&&digits.length>8
 fund.lastChild.textContent=compact?compactBalance(shownBalance,3)+' GRAM':amount
 if(compact)fund.title=amount
 else fund.removeAttribute('title')
 fund.classList.toggle('demo-balance',demoMode)
 fund.classList.toggle('long-balance',fund.lastChild.textContent.length>9)
 fund.setAttribute('aria-label',(demoMode?'Демобаланс ':'Баланс ')+amount+', пополнить')
 const bonus=$('#comeback')
 const series=account().cashback?.series[0]
 bonus.hidden=!series||tab===walletPage||rolling?.wallet===account()||shownBalance!==account().balance
 if(!bonus.hidden)bonus.querySelector('b').textContent='+'+bonusAmount(bonusRules.remaining(series))
 if(tab===walletPage)updateWalletBalance()
 if(changed){
  game?.balanceChanged?.()
  if(tab===1&&currentCase!==null&&!isDaily()&&!rolling&&prize===null&&main.querySelector('.spin-btn'))spinReady()
  if(tab===2&&byBalance&&!upgrading)refreshUpgradeBalance()
 }
 blackjackGame.refresh()
 fishingGame.refresh()
}
const openingPrice=()=>money(caseList[currentCase].price*quantity)
// The home tile and the balance page share a draft for this session only.
let promoDraft=''
function showPromoDraft(){
 popup('Промокод','<form class="promo-draft">'+
  '<input type="text" aria-label="Промокод" placeholder="Введите код" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">'+
  '<button class="wallet-glass" type="button" disabled>Получить</button></form>')
 const form=dialog.querySelector('.promo-draft')
 const input=form.querySelector('input')
 input.value=promoDraft
 input.oninput=()=>{promoDraft=input.value}
 form.onsubmit=e=>{
  e.preventDefault()
  input.blur()
 }
 input.focus()
}
// A round can settle while the wallet is open. Keep the two balances separate.
function updateWalletBalance(){
 const amount=main.querySelector('.wallet-amount')
 if(!amount)return
 const value=displayedBalance
 const full=formatBalance(value)
 const text=full.length>13?compactBalance(value,4):full
 amount.querySelector('b').textContent=text
 amount.style.setProperty('--digits',text.length)
 amount.title=full+' GRAM'
 main.querySelector('.wallet-label').textContent=demoMode?'Демобаланс':'Баланс Тюлень Drop'
 const status=main.querySelector('.cashback-status')
 if(status)status.textContent=cashbackStatus(account())
}
function bonusAmount(value){
 return value.toLocaleString('ru-RU',{maximumFractionDigits:4})+' GRAM'
}
function cashbackStatus(wallet){
 const available=bonusRules.remaining(wallet.cashback?.series[0])
 if(available)return 'Забрать +'+bonusAmount(available)
 const last=wallet.cashback?.last
 if(!last)return wallet.cashback?.pending.length?'Условия возврата':'Как работает возврат'
 return last.wins?'Получено +'+bonusAmount(last.credit/10000):'Без начисления'
}
function showCashback(){
 const {last,series}=account().cashback??{}
 if(series?.length)return playComeback(series[0])
 const date=last&&new Date(last.at).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})
 const receipt=last?'<p><b>'+cashbackStatus(account())+'</b><br>'+date+' · Возвратов '+last.wins+' из '+last.count+'</p>':''
 popup('Камбэк',`<div class="policy-copy" tabindex="0">
  ${receipt}
  <p>Когда чистые потери достигают 95% пополнения, с вероятностью 80% открывается бесплатная серия из четырёх побед. В остальных 20% случаев возврата нет. На каждое пополнение даётся одна попытка.</p>
  <p>Вернём сумму потерь в пределах 20 GRAM или половины пополнения, если она больше. Если от 20 GRAM остался 1, серия вернёт 19 GRAM. При пополнении на 1 000 GRAM серия вернёт 500 GRAM.</p>
  <p>Открывай льдинки или забери всю сумму сразу. Ставить или пополнять баланс для этого не нужно.</p>
  <p>Считаем ставки за вычетом выплат и стоимости подарков по завершённым раундам. Пополнения учитываем по очереди. Повторно один и тот же убыток не засчитываем.</p>
  <small>${demoMode?'Только для новых зачислений на демобаланс.':'Пополнения и вывод пока отключены.'} Шансы в играх не меняются.</small>
 </div>`)
}
function playComeback(series){
 const wallet=account(),total=series.credit/10000
 const tiles=Array.from({length:4},(_,i)=>'<button type="button" aria-label="Льдинка '+(i+1)+'"></button>').join('')
 popup('Камбэк',`<section class="bonus-game">
  <div class="bonus-scene"><img src="free-smile.webp" alt="">
   <div><small>Бесплатная серия</small><strong>+${bonusAmount(total)}</strong></div>
  </div>
  <div class="bonus-tiles">${tiles}</div>
  <div class="bonus-readout" role="status"><strong></strong><span></span></div>
  <button type="button" class="primary"></button>
  <small>Все четыре льдинки выигрышные. Ставка не нужна.</small>
 </section>`)
 const box=dialog.querySelector('.bonus-game'),buttons=[...box.querySelectorAll('.bonus-tiles button')]
 const action=box.querySelector('.primary'),status=box.querySelector('.bonus-readout strong')
 function paint(gain=0){
  const left=wallet.cashback.series[0]===series?bonusRules.remaining(series):0
  for(const [i,tile] of buttons.entries()){
   tile.disabled=!left||series.opened.includes(i)
   if(tile.disabled)tile.setAttribute('aria-label','Победа')
  }
  status.textContent=gain?'Победа! +'+bonusAmount(gain):'Выбери льдинку'
  box.querySelector('.bonus-readout span').textContent=
   (left?'Ходов '+series.opened.length+' из 4':'Серия завершена')+' · Баланс '+formatBalance(wallet.balance)+' GRAM'
  action.textContent=left?'Забрать '+bonusAmount(left):wallet.cashback.series.length?'Следующая серия':'Готово'
  if(!left)box.querySelector('img').src='free-heart.webp'
 }
 function take(choice){
  if(!dialog.open||dialog.classList.contains('closing')||!box.isConnected||account()!==wallet||
    wallet.cashback.series[0]!==series)return
  const gain=bonusRules.collect(wallet.cashback,choice)
  if(!gain)return
  wallet.balance=money(wallet.balance+gain)
  saveAccount()
  paint(gain)
  if(!motionPref.off){
   status.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280})
   for(const tile of choice==='all'?buttons:[buttons[choice]])tile.animate(
    [{transform:'scale(.86)'},{transform:'scale(1.09)'},{transform:'none'}],{duration:360})
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>take(i))
 action.onclick=()=>{
  if(wallet.cashback.series[0]===series)take('all')
  else if(wallet.cashback.series.length)showCashback()
  else dismissModal(dialog)
 }
 paint()
}
// This page has no dock button or public entry route. Preserve the Telegram URL.
function openTopUp(){
 if(upgrading)return
 if(tab===walletPage){
  if(dialog.open&&dialog.querySelector('.history-tabs'))dismissModal(dialog)
  return
 }
 const withdrawals=dialog.open&&!!dialog.querySelector('#history-1:not([inert])')
 if(dialog.open)dialog.close()
 walletOrigin={tab,game,caseId:currentCase,scroll:scrollY,withdrawals,
  cost:currentCase===null||demoMode?0:openingPrice()}
 try{
  history.pushState({...history.state,tylenWallet:true},'')
  walletOrigin.pushed=true
 }catch{} // Embedded clients can disallow changes to browser history.
 go(walletPage)
 main.querySelector('.wallet-back').focus({preventScroll:true})
}
function returnFromWallet(){
 const origin=walletOrigin
 if(!origin)return
 // Browser Back can leave the balance page while the promo form is open.
 if(dialog.open)dialog.close()
 go(origin.tab,origin.game)
 if(origin.caseId!==null)enterCase(origin.caseId)
 scrollTo(0,origin.scroll)
 if(origin.withdrawals){
  showHistory()
  switchHistory(1)
 }
}
window.addEventListener('popstate',()=>{
 if(tab!==walletPage)return
 // The browser has already moved back, including after a same-URL reload.
 walletOrigin.pushed=false
 returnFromWallet()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&tab===walletPage&&!dialog.open&&!e.repeat)back()
})
function walletView(){
 const {cost}=walletOrigin
 const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="wire" d="m9 5 7 7-7 7"/></svg>'
 // Payment controls are previews. Only navigation and the promo draft are live.
 return `<section class="topup" aria-labelledby="wallet-title">
  <div class="wallet-card">
   <div class="wallet-panorama">
    <img class="wallet-scene" src="balance-fjord.webp" alt="" width="1962" height="801" fetchpriority="high">
    <button class="wallet-back" data-act="caseBack" aria-label="Назад"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="wire" d="M20 12H4m7-7-7 7 7 7"/></svg></button>
    <button class="wallet-history" data-act="history" aria-label="История игр и выводов" title="История игр и выводов" aria-haspopup="dialog">${icon('history')}</button>
   </div>
   <div class="wallet-total">
    <h1 id="wallet-title" class="wallet-label"></h1>
   <div class="wallet-amount" aria-live="polite" aria-atomic="true"><b></b> <span>GRAM${gramIcon}</span></div>
    ${cost>0&&!demoMode?'<p class="topup-cost">Стоимость открытия <b>'+cost.toLocaleString('ru-RU')+' GRAM</b></p>':''}
   </div>
   <div class="wallet-actions">
    <button class="wallet-glass wallet-deposit" type="button" disabled><svg aria-hidden="true" viewBox="0 0 24 24"><path class="wire" d="M12 5v14M5 12h14"/></svg>Пополнить</button>
    <button class="wallet-glass" type="button" disabled><svg aria-hidden="true" viewBox="0 0 24 24"><path class="wire" d="M5 19 18.5 5.5M7 5.5h11.5V17"/></svg>Вывод</button>
   </div>
  </div>
  <div class="wallet-tools">
   <div class="wallet-link">
    <img src="ice-wallet.webp" alt="">
    <div><strong>Кошелёк</strong> <span>Не подключён</span></div>
    ${arrow}
   </div>
   <button type="button" class="wallet-promo" data-act="fund:promo" aria-haspopup="dialog">
    <img src="blue-ticket.webp" alt="">
    <strong>Ввести промокод</strong>
    ${arrow}
   </button>
   <button type="button" class="wallet-promo wallet-cashback" data-act="cashback" aria-haspopup="dialog">
    ${icon('history')}
    <span><strong>Камбэк</strong><span class="cashback-status" role="status"></span></span>
    ${arrow}
   </button>
  </div>
 </section>`
}
function enterCase(i){
 leaveMenu()
 releaseInventory?.()
 releaseInventory=null
 releaseCatalog()
 menuImages?.disconnect()
 clearTimeout(dailyTick)
 currentCase=i
 quantity=isDaily()?1:paidQuantity
 if(isDaily())readDaily()
 backState()
 main.innerHTML='<div class="case-head"><button class="case-back" data-act="caseBack" aria-label="Назад"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><h1>'+caseList[i].title+'</h1></div>'+
 '<div id="reels"></div>'+
 '<div id="spin-actions" aria-live="polite"></div>'+
  (openingPool()===firstCase?'<h2 class="pool-title" data-first>Первое открытие</h2>':'<h2 class="pool-title">Содержимое кейса</h2>')+contents(openingPool())
 prepareRows()
 scrollTo(0,0)
 enterScreen()
}
function fillStrip(strip,ids){
 strip.innerHTML=ids.map(id=>'<div class="reel-slot">'+art(id)+'</div>').join('')
 strip.style.removeProperty('transform')
}
let quantity=1,paidQuantity=1,quick=false
const reelSlots=5, middleSlot=Math.floor(reelSlots/2)
function prepareRows(){
 const area=$('#reels')
 area.className=quantity>1?'multiple':''
 area.style.setProperty('--slots',reelSlots)
 area.style.setProperty('--rows',quantity)
 area.innerHTML='<section class="reel panel" aria-hidden="true"><div class="strip"></div></section>'.repeat(quantity)
 // Alternate balance drops and gifts in the idle preview only.
 const pool=openingPool().pool
 const cash=pool.filter(isCash),items=pool.filter(id=>!isCash(id))
 const preview=cash.length?items.flatMap((id,i)=>i<cash.length?[id,cash[i]]:[id]):pool
 reelStart=Array.from(area.children,(el,n)=>{
  const stride=preview.length<20?3:4
  return Array.from({length:reelSlots},(_,k)=>preview[(k+stride*n)%preview.length])
 })
 spinReady()
}
function updateOption(button,on){
 button.classList.toggle('on',on)
 button.setAttribute('aria-pressed',on)
}
function chooseQuantity(n){
 if(rolling||prize!==null||currentCase===null||isDaily())return
 quantity=paidQuantity=n
 prepareRows()
 const desktop=matchMedia('(min-width:800px)').matches
 if(desktop)scrollTo(0,0)
 const bottom=desktop?innerHeight:$('nav').getBoundingClientRect().top
 const overlap=$('.spin-btn').getBoundingClientRect().bottom+14-bottom
 if(overlap>0)scrollBy(0,overlap)
}
function spinReady(){
 document.querySelectorAll('#reels .strip').forEach((strip,n)=>fillStrip(strip,reelStart[n]))
 const controls=$('#spin-actions')
 // Keep the original buttons alive so brief taps can finish on the same element.
 if(!controls.childElementCount){
  const modes=isDaily()?'<div class="primary daily-rule">'+icon('history')+'Раз в 24 часа</div>':
   '<div class="panel spin-count" role="group" aria-label="Количество кейсов">'+[1,2,3,4,5].map(n=>btn('count:'+n,'×'+n)).join('')+'</div>'
  const toggle='<button data-act="quick" aria-label="Быстрый режим" title="Быстрый режим">'+icon('bolt')+'</button>'
  controls.innerHTML='<div class="spin-options">'+modes+toggle+'</div>'+btn('spin','','primary spin-btn')
  if(!isDaily())bindLens(controls.querySelector('.spin-count'),()=>quantity-1,index=>chooseQuantity(index+1))
 }
 controls.querySelectorAll('button').forEach(b=>b.disabled=false)
 controls.querySelector('.spin-count')?.style.setProperty('--pos',(quantity-1)*100+'%')
 controls.querySelectorAll('.spin-options button').forEach(b=>updateOption(b,b.dataset.act==='quick'?quick:b.dataset.act==='count:'+quantity))
 trackGlass()
 if(isDaily()){
  controls.setAttribute('aria-live','off')
  return refreshDaily()
 }
 const total=openingPrice()
 const spinButton=$('.spin-btn')
 const locked=needsTopUp(total)
 spinButton.dataset.act=locked&&!demoMode?'fund':'spin'
 if(locked&&demoMode){
  spinButton.disabled=true
  spinButton.textContent='Недостаточно GRAM'
  spinButton.setAttribute('aria-label','Недостаточно GRAM для открытия за '+total+' GRAM')
  return
 }
 spinButton.setAttribute('aria-label',locked?'Пополнить баланс':'Открыть за '+total+' GRAM')
 spinButton.innerHTML=locked?'Пополнить баланс':'<span class="spin-total">'+gramIcon+total+' GRAM</span>'
}
function spin(){
 if(rolling||prize!==null||currentCase===null)return
 if(isDaily()){
  readDaily()
  if(dailyCheck||dailyUntil>Date.now()||quantity!==1)return refreshDaily()
 }else if(needsTopUp(openingPrice()))return spinReady()
 document.querySelectorAll('#spin-actions button').forEach(b=>b.disabled=true)
 const animations=[]
 let hold
 const batch=rolling={cancel:()=>{
  clearTimeout(hold)
  animations.forEach(a=>a.cancel())
 }}
 const c=openingPool(),pool=c.pool
 const winners=[]
 let remaining=quantity
 document.querySelectorAll('#reels .strip').forEach((strip,n)=>{
  const last=quick?10:28
  const winner=drawPrize(c)
  const ids=Array.from({length:last+middleSlot+1},(_,i)=>i===last?winner:reelStart[n][i]??pool[Math.floor(Math.random()*pool.length)])
  for(let j=reelSlots;j<ids.length;j++){
   if(j===last)continue
   while(ids[j]===ids[j-1]||(j===last-1&&ids[j]===ids[last]))ids[j]=pool[(pool.indexOf(ids[j])+1)%pool.length]
  }
  winners[n]=ids[last]
  reelStart[n]=ids.slice(last-middleSlot)
  fillStrip(strip,ids)
  // Keep the landing centered even when the result dialog closes.
  const frame=(index,offset,easing='linear')=>({transform:'translateX('+((middleSlot-index)*100/reelSlots)+'%)',offset,easing})
  const frames=[
   frame(middleSlot,0,'cubic-bezier(.42,0,.7,.42)'),frame(quick?3:5,.10),
   frame(quick?6:15,.27,'cubic-bezier(.25,.78,.55,1)'),
   frame(last+.08,.96,'ease-out'),frame(last,1)
  ]
  strip.parentElement.classList.add('spinning')
  // The reel itself keeps moving even when the decorative effects are disabled.
  const anim=strip.animate(frames,{id:'case-roll',duration:quick?850:5000,delay:n*(quick?45:110),fill:'forwards'})
  animations.push(anim)
  anim.onfinish=()=>{
   if(rolling!==batch||!strip.isConnected)return
   strip.style.transform=frames[4].transform
   anim.cancel()
   strip.parentElement.classList.remove('spinning')
   const winner=strip.children[last]
   if(quick)winner.style.animationDuration='160ms'
   winner.classList.add('landed')
   if(--remaining)return
   // Let the last highlighted tile finish settling before covering the reels.
   const landings=[...document.querySelectorAll('#reels .landed')].flatMap(tile=>tile.getAnimations()).filter(anim=>anim.animationName==='win')
   Promise.allSettled(landings.map(a=>a.finished)).then(()=>{
    if(rolling!==batch)return
    hold=setTimeout(()=>{
     if(rolling===batch&&strip.isConnected)revealRewards(winners)
    },quick?100:220)
   })
  }
 })
 commitOpening(batch,winners)
 if(!motionPref.off)rewardMotion=giftMotion(winners.map(id=>gifts[id].file))
}
function rewardActions(id,index){
 const key=index===undefined?'':':'+index
 if(id===emptyId)return btn('sell'+key,'Закрыть')
 if(isCash(id))return btn('sell'+key,'На баланс')
 return btn('keep'+key,'Оставить')+btn('sell'+key,'Продать · '+demoValues[id]+' GRAM')
}
function batchActions(){
 const left=prize.filter(id=>id!==null&&id!==emptyId)
 if(left.length<2)return ''
 const amount=money(left.reduce((n,id)=>n+demoValues[id],0)).toLocaleString('ru-RU',{maximumFractionDigits:4})
 const count=left.filter(id=>!isCash(id)).length
 if(!count)return '<div class="reward-bulk">'+btn('sellBatch','Всё на баланс <small>'+amount+' GRAM</small>')+'</div>'
 const cash=money(left.filter(isCash).reduce((n,id)=>n+demoValues[id],0))
 const detail=count+' '+giftNoun(count)+(cash?' + '+cash+' GRAM':'')
 return '<div class="reward-bulk">'+btn('keepBatch','Оставить все<small>'+detail+'</small>')+
  btn('sellBatch','Продать все<small>'+amount+' GRAM</small>')+'</div>'
}
function selectReward(index){
 if(!Array.isArray(prize))return
 const id=prize[index]
 if(id==null)return
 const stage=$('.reward-stage')
 const slots=stage.querySelectorAll('.reward-slot')
 if(stage.classList.contains('closing')||slots[index].getAttribute('aria-pressed')==='true')return
 const preview=stage.querySelector('.reward-preview')
 if(preview.firstChild)preview.classList.add('swapping')
 preview.replaceChildren(slots[index].firstElementChild.cloneNode(true))
 slots.forEach((el,i)=>{
  el.setAttribute('aria-pressed',i===index)
  el.disabled=prize[i]===null
 })
 stage.querySelector('.reward-info').innerHTML='<small>Подарок '+(index+1)+' из '+prize.length+'</small><h2>'+names[id]+
  '</h2><div class="row">'+rewardActions(id,index)+'</div>'+batchActions()
 if(!motionPref.off&&stage.classList.contains('settled'))rewardMotion?.play(index,preview.firstElementChild)
}
// Grant the selected drops in the same event as the accepted opening.
// Navigation can cancel the reel animation, never the inventory change.
// This local prototype must use one server transaction before real payments.
function commitOpening(batch,ids){
 const wallet=account(),before=wallet.balance
 if(isDaily()){
  dailyUntil=Date.now()+dailyPeriod
  saveDaily()
 }else{
  wallet.balance=money(wallet.balance-openingPrice())
 }
 // Retain exact object references, including when several slots have the
 // same model or the user already owns a starred copy of that model.
 const copies=ids.map(id=>{
  if(id===emptyId)return null
  if(isCash(id)){
   wallet.balance=money(wallet.balance+demoValues[id])
   return null
  }
  const copy={id,starred:false}
  wallet.kept.unshift(copy)
  return copy
 })
 caseAward={wallet,copies}
 batch.wallet=wallet
 recordOpening(ids)
 batch.delta=money(wallet.balance-before)
 saveAccount()
}
function revealRewards(ids){
 rolling=null
 updateBalance()
 haptic(true)
 const many=ids.length>1
 const stage=document.createElement('dialog')
 stage.className='reward-stage'+(many?' batch':'')
 stage.setAttribute('aria-label','Результат открытия')
 const slots=ids.map((id,i)=>{
  const content='<span class="reward-art">'+art(id)+'</span>'
  return many?'<button class="reward-slot" aria-label="'+names[id]+'" data-act="reward:'+i+'">'+content+'</button>':'<div class="reward-slot">'+content+'</div>'
 }).join('')
 const display=many?'<div class="reward-preview" aria-hidden="true"></div><div class="reward-picks">'+slots+'</div>':slots
 stage.innerHTML='<section class="reward-box" inert><div class="reward-line">'+display+'</div><div class="reward-info" aria-live="polite"></div></section>'
 main.append(stage)
 stage.oncancel=e=>e.preventDefault()
 prize=many?ids:ids[0]
 if(many)selectReward(Math.max(0,ids.findIndex(id=>id!==emptyId)))
 else stage.querySelector('.reward-info').innerHTML='<small>'+(prize===emptyId?'Результат':welcomeIds.includes(prize)?'Приветственный бонус':'Ваш подарок')+'</small><h2>'+names[prize]+'</h2><div class="row">'+rewardActions(prize)+'</div>'
 // The whole line shares one timeline. No viewport-dependent flight paths or layout reads.
 const duration=quick?420:700
 stage.style.setProperty('--reveal',duration+'ms')
 stage.showModal()
 snowPlayback?.()
 const settle=()=>{
  stage.classList.add('settled')
  stage.querySelector('section').removeAttribute('inert')
  if(motionPref.off)return
  const index=many?Array.from(stage.querySelectorAll('.reward-slot')).findIndex(b=>b.getAttribute('aria-pressed')==='true'):0
  rewardMotion?.play(index,stage.querySelector('.reward-art'))
 }
 if(motionPref.off){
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
function resolvePrize(keep,index,all=false){
 const stage=$('.reward-stage')
 if(!caseAward||prize===null||rolling||!stage||stage.classList.contains('closing'))return
 const multiple=Array.isArray(prize)
 if(all&&!multiple)return
 if(multiple&&!all&&prize[index]==null)return
 const {wallet,copies}=caseAward
 const slots=all?copies.keys():[multiple?index:0]
 let sold=false
 for(const slot of slots){
  const copy=copies[slot]
  copies[slot]=null
  if(keep||!copy)continue
  const position=wallet.kept.indexOf(copy)
  if(position<0)continue
  wallet.kept.splice(position,1)
  wallet.balance=money(wallet.balance+demoValues[copy.id])
  sold=true
 }
 if(sold)saveAccount(wallet===demoAccount)
 if(multiple&&!all){
  prize[index]=null
  const next=prize.findIndex(v=>v!==null&&v!==emptyId)
  if(next>=0)return selectReward(next)
 }
 caseAward=null
 dismissModal(stage,()=>{
  if(!stage.isConnected)return
  clearGiftMotion()
  stage.remove()
  snowPlayback?.()
  prize=null
  spinReady()
 })
}
const cardPattern='<span class="case-pattern" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
// Case favorites follow the stable style keys, independent of order and inventory.
const colorCases=new Set(['mono','red','pink','blue','green','violet'])
let caseFilter='all'
const caseFilters=[
 ['all','Все кейсы',()=>true],
 ['saved','Избранное',c=>savedCases.has(c.style)],
 ['theme','По темам',c=>!colorCases.has(c.style)],
 ['color','По цвету',c=>colorCases.has(c.style)],
 ['cheap','Дешёвые',c=>c.price>0&&c.price<=10],
 ['costly','Дорогие',c=>c.price>=45]
]
const casesKey=()=> 'tylen.cases.v1.'+(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||'guest')
function parseCaseFavorites(raw){
 const keys=JSON.parse(raw)
 if(!Array.isArray(keys))throw new Error('Invalid case favorites')
 return new Set(keys.filter(key=>caseList.some(c=>c.style===key)))
}
function readCaseFavorites(){
 try{
  return parseCaseFavorites(localStorage.getItem(casesKey())||'[]')
 }catch{return new Set()}
}
let savedCases=readCaseFavorites()
const serializeCases=()=>JSON.stringify([...savedCases])
function cacheFavorites(){
 try{localStorage.setItem(casesKey(),serializeCases())}catch{}
}
const caseSync=cloudPreference('tylen_case_favorites',serializeCases,value=>{
 try{savedCases=parseCaseFavorites(value)}catch{return}
 cacheFavorites()
 if($('.case-grid'))refreshCaseGrid()
},'[]')
function toggleCaseFavorite(key,button){
 if(savedCases.has(key))savedCases.delete(key)
 else savedCases.add(key)
 cacheFavorites()
 caseSync.save()
 if(caseFilter==='saved'){
  refreshCaseGrid()
  return revealMenu($('.case-grid'),'category-change')
 }
 showHeart(button,savedCases.has(key))
}
function caseCards(){
 const matches=caseFilters.find(([id])=>id===caseFilter)[2]
 let firstRows=menuColumns()*2
 const cards=caseList.map((c,i)=>{
  if(!matches(c))return ''
  const art='<img class="case-art" '+coverSource(c.image,firstRows>0)+' alt="">'
  firstRows-=c.style==='free'?2:1
  const heart='<button class="heart case-star" data-act="caseStar:'+c.style+'" aria-label="Избранное · '+c.title+
   '" aria-pressed="'+savedCases.has(c.style)+'">'+icon('heart')+'</button>'
  const card=btn('case:'+i,cardPattern+art+'<span class="case-name">'+c.title+'</span><span class="case-price">'+c.price+gramIcon+'</span>','case-card '+c.style)
  return '<div class="case-entry'+(c.style==='free'?' wide':'')+'">'+card+heart+'</div>'
 }).join('')
 return cards||'<div class="empty-cases">'+icon('heart')+'<strong>В избранном пока пусто</strong>'+btn('caseFilter:all','Ко всем кейсам')+'</div>'
}
function cases(reuse=false){
 const arrow='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>'
 const filters=caseFilters.map(([id,label])=>
  '<button data-act="caseFilter:'+id+'" aria-pressed="'+(caseFilter===id)+'">'+(id==='saved'?icon('heart'):'')+label+'</button>')
 const page=buttons=>'<div class="category-page">'+buttons.join('')+'</div>'
 return '<h1 class="section-title cases-title">КЕЙСЫ</h1><div class="case-categories" role="group" aria-label="Категории кейсов">'+
  '<button data-act="caseScroll:-1" aria-label="Предыдущие категории">'+arrow+'</button>'+
  '<div class="category-list">'+page(filters.slice(0,3))+page(filters.slice(3))+'</div>'+
  '<button data-act="caseScroll:1" aria-label="Следующие категории">'+arrow+'</button></div>'+
  '<div class="grid case-grid">'+(reuse?'':caseCards())+'</div>'+note()
}
function setupCategories(){
 const list=$('.category-list')
 function syncEdges(){
  list.previousElementSibling.disabled=list.scrollLeft<=1
  list.nextElementSibling.disabled=list.scrollLeft+list.clientWidth>=list.scrollWidth-1
 }
 list.addEventListener('scroll',syncEdges,{passive:true})
 // The first ResizeObserver pass runs before paint. Use the same layout for
 // the category lens and the covers instead of forcing an extra full layout.
 bindCategoryDrag(list,syncEdges)
 for(const arrow of [list.previousElementSibling,list.nextElementSibling]){
  let hold,turned=false
  const cancel=()=>clearTimeout(hold)
  arrow.addEventListener('pointerdown',e=>{
   if(!e.isPrimary)return
   turned=false
   if(e.pointerType!=='touch'||arrow.disabled)return
   hold=setTimeout(()=>{
    if(!arrow.isConnected||arrow.disabled)return
    arrow.click()
    turned=true
   },300)
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])arrow.addEventListener(event,cancel)
  // The held arrow already turned the page before the finger was lifted.
  arrow.addEventListener('click',e=>{
   if(turned&&e.detail>0)e.stopPropagation()
   turned=false
  })
 }
}
function pagedCategories(list){return list.firstElementChild.offsetWidth>list.clientWidth*.75}
function moveCategoryLens(list,button,x){
 const width=button.offsetWidth
 const left=x===undefined?button.offsetLeft:list.scrollLeft+Math.max(4,Math.min(list.clientWidth-width-4,x-width/2))
 list.style.setProperty('--pos',left+'px')
 list.style.setProperty('--lens-width',width+'px')
}
// Keep the lens under the finger while the labels move to the next page.
function slideCategories(list,end,animate=true,onSlide){
 list.stopSlide?.()
 list.stopSlide=null
 const start=list.scrollLeft
 const distance=end-start
 const duration=180+160*Math.min(1,Math.abs(distance)/list.clientWidth)
 const instant=!animate||Math.abs(distance)<1
 let previous=performance.now(),elapsed=0
 function finish(){
  list.stopSlide?.()
  list.stopSlide=null
  list.style.removeProperty('opacity')
  list.classList.remove('sliding')
 }
 function step(now){
  if(!list.isConnected)return finish()
  // A slow first paint while covers decode should not skip the whole slide.
  elapsed+=Math.max(0,Math.min(64,now-previous))
  previous=now
  const t=motionPref.off||instant?1:Math.min(1,elapsed/duration)
  const eased=t*t*(3-2*t)
  list.scrollLeft=start+distance*eased
  onSlide?.()
  if(t===1)return finish()
  list.style.opacity=String(1-.24*Math.sin(Math.PI*t))
 }
 list.classList.add('sliding')
 if(motionPref.off||instant)return step(previous)
 list.stopSlide=startSceneLoop(step,()=>true)
}
function centerCategory(animate){
 const list=$('.category-list'),active=list.querySelector('[aria-pressed=true]')
 moveCategoryLens(list,active)
 if(pagedCategories(list))slideCategories(list,active.parentElement.offsetLeft,animate)
}
// Like the dock, dragging moves the glass first and commits a choice on release.
// The two rows have unequal button widths, so hit-test their actual positions.
function bindCategoryDrag(list,syncEdges){
 const buttons=[...list.querySelectorAll('button')]
 const selected=()=>list.querySelector('[aria-pressed=true]')
 let drag,edgeTimer,ignoreClick=false
 const observer=new ResizeObserver(()=>{
  if(!list.isConnected)return observer.disconnect()
  if(!drag){
   centerCategory(false)
   syncEdges()
  }
 })
 buttons.forEach(el=>observer.observe(el))
 list.dispose=()=>{
  observer.disconnect()
  clearTimeout(edgeTimer)
  list.stopSlide?.()
  drag?.release?.(true)
  drag=null
 }
 list.addEventListener('click',e=>{
  if(ignoreClick&&e.detail>0)e.stopPropagation()
  ignoreClick=false
 })
 list.addEventListener('pointerdown',e=>{
  const item=e.target.closest('button')
  if(!item||!e.isPrimary||e.button!==0||drag)return
  ignoreClick=false
  const page=pagedCategories(list)?item.parentElement.offsetLeft:0
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:list.getBoundingClientRect().left,
   page,origin:page,item,target:item,release:startPress(item)}
  item.setPointerCapture(e.pointerId)
 })
 function preview(local){
  const row=drag.page?list.lastElementChild:list.firstElementChild
  const choices=pagedCategories(list)?[...row.children]:buttons
  const x=local+drag.page
  const button=choices.find(el=>x<el.offsetLeft+el.offsetWidth)||choices.at(-1)
  if(button!==drag.target){
   drag.release?.(true)
   drag.target=button
   drag.release=startPress(button)
  }
  drag.local=local
  moveCategoryLens(list,button,local)
  const fraction=Math.max(0,Math.min(1,(x-button.offsetLeft)/button.offsetWidth))
  list.style.setProperty('--light',18+fraction*64+'%')
 }
 function edge(){
  const atEdge=drag.page?drag.local<12:drag.local>list.clientWidth-12
  if(!pagedCategories(list)||!atEdge){
   clearTimeout(edgeTimer)
   edgeTimer=null
  }else if(!edgeTimer){
   const held=drag
   edgeTimer=setTimeout(()=>{
    edgeTimer=null
    if(drag!==held||!list.isConnected)return
    drag.page=drag.page?0:list.lastElementChild.offsetLeft
    preview(drag.local)
    slideCategories(list,drag.page,true,()=>{
     if(drag===held)moveCategoryLens(list,drag.target,drag.local)
    })
   },260)
  }
 }
 list.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved){
   if(Math.abs(e.clientX-drag.x)<=Math.max(6,Math.abs(e.clientY-drag.y)))return
   drag.moved=true
   list.classList.add('picking')
   slideCategories(list,drag.page,false)
  }
  preview(e.clientX-drag.left)
  edge()
 })
 list.addEventListener('touchmove',e=>{
  if(drag?.moved&&e.cancelable)e.preventDefault()
 },{passive:false})
 function end(e){
  if(drag?.id!==e.pointerId)return
  const accept=e.type==='pointerup'
  if(accept&&drag.moved)preview(e.clientX-drag.left)
  const {moved,target,item,page,origin,x,local,release}=drag
  drag=null
  clearTimeout(edgeTimer)
  edgeTimer=null
  release?.(!accept)
  if(!moved)return
  ignoreClick=true
  list.classList.remove('picking')
  list.style.removeProperty('--light')
  if(!accept)return centerCategory(true)
  // Pulling the outermost label out of the strip can still turn the page.
  const outward=page?local>list.clientWidth:local<0
  if(pagedCategories(list)&&page===origin&&target===item&&outward&&Math.abs(e.clientX-x)>list.clientWidth*.12){
   moveCategoryLens(list,selected())
   return slideCategories(list,page?0:list.lastElementChild.offsetLeft)
  }
  haptic()
  selectCategory(target.dataset.act.split(':')[1])
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])list.addEventListener(event,end)
}
function refreshCaseGrid(){
 menuImages?.disconnect()
 $('.case-grid').innerHTML=caseCards()
 observeCovers($('.case-grid'))
 refreshDaily()
 trackGlass()
}
function selectCategory(id){
 const direction=Math.sign(caseFilters.findIndex(f=>f[0]===id)-caseFilters.findIndex(f=>f[0]===caseFilter))
 caseFilter=id
 main.querySelectorAll('.category-list button').forEach(el=>updateOption(el,el.dataset.act==='caseFilter:'+id))
 centerCategory(true)
 refreshCaseGrid()
 if(direction)revealMenu($('.case-grid'),'category-change',direction*16,0)
}
function showHeart(button,on){
 button.setAttribute('aria-pressed',String(on))
 if(!motionPref.off)button.querySelector('svg').animate([
  {transform:'scale(.72)'},{transform:'scale(1.22)',offset:.44},{transform:'scale(1)'}
 ],{id:'favorite',duration:300,easing:'ease-out'})
}
function homeTile(key,label,src,action=key,subtitle=''){
 const source=coverSource(src,innerWidth>=800||!['pilot','blackjack'].includes(key))
 const art='<img class="home-art" alt="" draggable="false" '+source+'>'
 const caption='<b>'+label+'</b>'+(subtitle?'<small>'+subtitle+'</small>':'')
 return btn(action,art+'<span class="home-label">'+caption+'</span>',key+'-banner')
}
function home(){
 const index=caseList.findIndex(c=>c.style==='free')
 return '<h1 class="section-title">ПРЕДЛОЖЕНИЯ И ИГРЫ</h1>'+btn('case:'+index,
  '<span class="daily-text">'+
  '<span class="daily-when">'+icon('history')+'<time>Раз в 24 часа</time></span>'+
  '<strong>Бесплатный<br>кейс</strong><span class="daily-cta">Открыть кейс</span></span>','daily-banner')+
  '<div class="grid home-offers">'+
   homeTile('promo','Промокод','offers-arctic.webp?v=glow123','fund:promo','Ввести код')+
   homeTile('upgrade','Апгрейд','offers-arctic.webp?v=glow123','tab:2','Улучшить подарок')+
   '<hr class="games-divider"><div class="grid home-games">'+
    homeTile('fishing','Рыбалка','arctic-fishing.webp','fishing',account().fishing?'Идёт рыбалка':'')+
    homeTile('rocket','Ракета','arctic-rocket.webp?v=waves122','rocket',rocketGame.pending()?'Идёт раунд':'')+
    homeTile('mines','Мины','arctic-mines.webp','mines',account().mines?'Продолжить игру':'')+
    homeTile('seal','Тюлень','arctic-seal.webp?v=glow123','seal',account().crossing?'Продолжить игру':'')+
    homeTile('blackjack','Блэкджек','arctic-blackjack.webp?v=visor126','blackjack',account().blackjack?'Продолжить игру':'')+
    homeTile('pilot','Пилот','arctic-pilot.webp','pilot',account().pilot?'Идёт полёт':'')+
   '</div>'+
  '</div>'
}
function inventoryTile(index,lazy){
 const i=account().kept[index].id
 const details='<div class="owned-details">'+art(i,lazy)+giftLabel(gifts[i])+'</div>'
 return '<div class="tile owned" data-copy="'+index+'">'+cardPattern+details+
  '<button aria-label="Избранное" aria-pressed="'+Boolean(account().kept[index].starred)+'" data-act="star:'+index+'" class="heart">'+icon('heart')+'</button>'+
  '<b>'+demoValues[i]+' GRAM</b>'+btn('resell:'+index,'Продать')+btn('use:'+index,'Апгрейд')+'</div>'
}
function inventoryTotal(){
 return money(account().kept.reduce((sum,item)=>sum+demoValues[item.id],0))
}
const giftForms=new Intl.PluralRules('ru')
const giftNoun=n=>({one:'подарок',few:'подарка',many:'подарков'})[giftForms.select(n)]
function confirmInventorySale(index){
 const single=index!==undefined
 const {kept}=account()
 if(single&&!kept[index])return
 const items=single?[kept[index]]:kept
 const count=items.length
 if(!count)return
 if(single)dialog.dataset.sale=String(index)
 else delete dialog.dataset.sale
 const starred=items.filter(item=>item.starred).length
 const preview=items.slice(0,count>4?3:4)
 const cards=preview.map(item=>'<span>'+art(item.id)+(item.starred?icon('heart'):'')+'</span>').join('')
 const more=count>preview.length?'<span>+'+(count-preview.length)+'</span>':''
 const total=(single?demoValues[items[0].id]:inventoryTotal()).toLocaleString('ru-RU')
 const summary=single?names[items[0].id]:count+' '+giftNoun(count)+(starred?' · '+starred+' в избранном':'')
 popup(single?'Продать подарок?':'Продать всё?',
  '<div class="bulk-summary">'+summary+'</div>'+
  '<div class="bulk-preview'+(single?' single':'')+'" aria-hidden="true">'+cards+more+'</div>'+
  '<div class="bulk-total">На баланс <strong>'+gramIcon+total+' GRAM</strong></div>'+
  '<div class="bulk-actions">'+btn('cancelInventory','Отмена')+
   btn(single?'confirmSale:'+index:'confirmInventory',single?'Продать':'Продать всё','sale-confirm')+'</div>')
}
function inventoryOrder(){
 const {kept}=account()
 return kept.map((_,index)=>index).filter(index=>!favorite||kept[index].starred)
  .sort((a,b)=>(demoValues[kept[a].id]-demoValues[kept[b].id])*(reverse?-1:1))
}
const inventoryWindowLimit=72
function inventory(ids=inventoryOrder()){
 const {kept}=account()
 const firstRows=menuColumns()*2
 const windowed=ids.length>inventoryWindowLimit
 const visible=windowed?ids.slice(0,firstRows):ids
 const label=(favorite?'Избранные':'Цена')+(reverse?' ↓':' ↑')
 const title='<h1 class="section-title">ИНВЕНТАРЬ</h1>'
 return (ids.length?title:'')+'<div class="row inventory-head" role="group" aria-label="Инвентарь, подарков: '+ids.length+'">'+
  (ids.length?'':title)+
  (ids.length?btn('sellInventory','<span>Продать всё</span><span class="sale-price">'+gramIcon+inventoryTotal().toLocaleString('ru-RU')+' GRAM</span>','inventory-sale'):'')+
  '<button data-act="sort" aria-label="Сортировка: '+label+'" aria-haspopup="dialog">'+icon('sort')+'</button></div>'+
  (ids.length?'<div class="grid"'+(windowed?' role="list" style="overflow-anchor:none"':'')+'>'+visible.map((id,i)=>inventoryTile(id,i>=firstRows)).join('')+'</div>':'<div class="inventory-empty">'+(favorite&&kept.length?'Нажми на сердечко рядом с подарком, чтобы добавить его сюда.':toCases())+'</div>')+note()
}
const toCases=()=>btn('tab:1',icon('gift')+'Перейти к кейсам','browse-cases')
function showSortedInventory(reorder=false){
 const grid=reorder&&!releaseInventory&&main.querySelector('.grid')
 if(grid){
  // Keep the decoded pictures and match copies by inventory slot, even for ties.
  const cards=new Map(Array.from(grid.children,card=>[Number(card.dataset.copy),card]))
  const sorted=document.createDocumentFragment()
  for(const index of inventoryOrder())sorted.append(cards.get(index))
  grid.replaceChildren(sorted)
  menuStamp=menuKey()
  main.querySelector('[data-act="sort"]').setAttribute('aria-label','Сортировка: '+(favorite?'Избранные':'Цена')+(reverse?' ↓':' ↑'))
  trackGlass()
 }else render()
 revealMenu(main.querySelector('.grid,.inventory-empty'),'inventory-filter')
}
function sortOptions(){
 const option=(action,body,active)=>'<button data-act="'+action+'" class="'+(active?'on':'')+'" aria-pressed="'+active+'">'+body+'</button>'
 popup('Сортировка','<div class="sort-options">'+
  option('order:0',icon('ascending')+'Сначала дешевле'+icon('check'),!reverse)+
  option('order:1',icon('descending')+'Сначала дороже'+icon('check'),reverse)+
  option('fav','Только избранные <span class="switch" aria-hidden="true"></span>',favorite)+'</div>')
}
function animateInventorySale(index){
 const grid=main.querySelector('.grid')
 const bulk=index===undefined
 const leaving=bulk?grid:grid?.querySelector('[data-copy="'+index+'"]')
 if(!leaving||motionPref.off){
  render()
  if(bulk)scrollTo(0,0)
  return
 }
 // The sale is already saved. Only the outgoing inventory has stale button indices.
 releaseInventory?.()
 for(const el of main.children)el.inert=true
 const empty=bulk||grid.childElementCount===1
 const exit={id:'sale-exit',duration:250,fill:'forwards',easing:'cubic-bezier(.36,0,.65,1)'}
 const enter={id:'sale-enter',duration:310,easing:settleEase}
 // Match in display order, so duplicate models and filtered favorites stay independent.
 const cards=empty?[]:[...grid.children]
 const rects=cards.map(el=>el.getBoundingClientRect())
 const sold=cards.indexOf(leaving)
 // Fade out cards that wrap a row instead of moving them diagonally over other gifts.
 rects.forEach((rect,i)=>{
  if(i>sold&&rect.left<rects[i-1].left&&rect.bottom>0&&rect.top<innerHeight)
   cards[i].animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-10px)'}],exit)
 })
 $('#fund').animate([{transform:'scale(1)'},{transform:'scale(1.055)',offset:.42},{transform:'scale(1)'}],
  {duration:420,easing:'ease-in-out'})
 if(empty)main.querySelector('.inventory-sale').animate([{opacity:1},{opacity:0}],exit)
 if(bulk)grid.style.transformOrigin='center top'
 const fade=leaving.animate([
  {opacity:1,transform:'none'},
  {opacity:0,transform:bulk?'translateY(-10px) scale(.98)':'translateY(-16px) scale(.86)'}
 ],exit)
 fade.onfinish=()=>{
  if(!grid.isConnected)return
  const first=grid.firstSlot||0
  const before=rects.filter((_,i)=>i!==sold)
  render()
  if(motionPref.off)return
  if(empty){
   scrollTo(0,0)
   main.querySelector('.inventory-empty').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],enter)
   return
  }
  const next=[...main.querySelectorAll('.owned')]
  const after=next.map(el=>el.getBoundingClientRect())
  next.forEach((card,i)=>{
   const prior=before[(card.parentElement.firstSlot||0)+i-first]
   if(!prior)return
   const rect=after[i],dx=prior.left-rect.left,dy=prior.top-rect.top
   if((!dx&&!dy)||rect.bottom<0||rect.top>innerHeight)return
   const start=dx<0?{opacity:0,transform:'translateY(16px)'}:{transform:'translate('+dx+'px,'+dy+'px)'}
   card.animate([start,{opacity:1,transform:'none'}],enter)
  })
 }
}
function sellOwned(index){
 const wallet=account()
 if(needsTopUp()||!wallet.kept[index]||!dialog.open||dialog.dataset.sale!==String(index))return
 const i=wallet.kept[index].id
 delete dialog.dataset.sale
 wallet.kept.splice(index,1)
 if(!wallet.kept.includes(selected[0]))selected[0]=null
 wallet.balance=money(wallet.balance+demoValues[i])
 saveAccount()
 dismissModal(dialog,()=>animateInventorySale(index),95)
}
function back(){
 if(upgrading||$('.reward-stage'))return
 if(dialog.open)return dismissModal(dialog)
 if(tab===walletPage)return returnFromWallet()
 go(currentCase!==null?tab:startTab)
}
// Only demo history persists locally. The result picker mutates its IDs.
const historyKey=()=> 'tylen.history.v1.'+(tg?.initDataUnsafe?.user?.id||'guest')
function readHistory(demo=demoMode){
 if(!demo)return regularAccount.history
 try{
  return JSON.parse(localStorage.getItem(historyKey())||'[]').filter(entry=>{
   if(!Number.isFinite(entry?.at)||!Number.isFinite(new Date(entry.at).getTime())||
      !Number.isFinite(entry.cost)||!Array.isArray(entry.ids))return false
   if(entry.style==='mines')return entry.ids.length===0&&minesGame.validHistory(entry)
   if(entry.style==='rocket')return entry.ids.length===0&&rocketGame.validHistory(entry)
   if(entry.style==='seal')return entry.ids.length===0&&sealGame.validHistory(entry)
   if(entry.style==='pilot')return entry.ids.length===0&&pilotGame.validHistory(entry)
   if(entry.style==='blackjack')return entry.ids.length===0&&blackjackGame.validHistory(entry)
   if(entry.style==='fishing')return entry.ids.length===0&&fishingGame.validHistory(entry)
   if(entry.ids.length>5||!entry.ids.every(id=>Number.isInteger(id)&&gifts[id]))return false
   if(entry.style==='upgrade')return typeof entry.won==='boolean'&&Number.isInteger(entry.target)&&
    Boolean(gifts[entry.target]?.file||gifts[entry.target]?.poster)
   return entry.ids.length>0&&caseList.some(c=>c.style===entry.style)
  }).slice(0,50)
 }catch{return []}
}
function recordOpening(ids){
 const c=caseList[currentCase]
 const entry={style:c.style,at:Date.now(),cost:money(c.price*ids.length),ids:ids.slice()}
 recordRound(entry)
}
function recordUpgrade(cost,target,won){
 recordRound({style:'upgrade',at:Date.now(),cost,target,won,ids:won?[target]:[]})
}
// Called only on settlement, before the owning wallet is saved. Selling an
// already-valued gift and reloading history never constitute new rounds.
function recordRound(entry,demo=demoMode){
 const wallet=demo?demoAccount:regularAccount
 if(wallet.cashback?.pending.length){
  const value=entry.payout??entry.ids.reduce((sum,id)=>sum+demoValues[id],0)
  bonusRules.settle(wallet.cashback,entry.cost,value,gameMath.index,Date.now())
 }
 const entries=[entry,...readHistory(demo)].slice(0,50)
 if(!demo){regularAccount.history=entries;return}
 try{localStorage.setItem(historyKey(),JSON.stringify(entries))}catch{}
}
function switchHistory(index){
 const tabs=dialog.querySelector('.history-tabs')
 if(tabs.children[index].getAttribute('aria-pressed')==='true')return
 for(const [i,button] of Array.from(tabs.children).entries()){
  button.setAttribute('aria-pressed',String(i===index))
  dialog.querySelector('#history-'+i).inert=i!==index
 }
}
function showHistory(){
 const controls=['Игры','Выводы'].map((title,i)=>
  '<button data-act="historyTab:'+i+'" aria-controls="history-'+i+'" aria-pressed="'+(i===0)+'">'+title+'</button>'
 ).join('')
 const time=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 const price=n=>'<b>'+n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' GRAM</b>'
 // The activity dialog always belongs to the regular account, even in demo mode.
 const rows=readHistory(false).map(entry=>{
  const {style,at,cost,ids,target,won}=entry
  if(style==='mines')return minesGame.history(entry,time,price)
  if(style==='rocket')return rocketGame.history(entry,time,price)
  if(style==='seal')return sealGame.history(entry,time,price)
  if(style==='pilot')return pilotGame.history(entry,time,price)
  if(style==='blackjack')return blackjackGame.history(entry,time,price)
  if(style==='fishing')return fishingGame.history(entry,time,price)
  if(style==='upgrade'){
   return '<li><div class="history-case">'+icon('up')+'<div>Апгрейд<time>'+time.format(at)+'</time></div>'+
    '<div class="history-price"><small>Стоимость</small>'+price(cost)+'</div></div><ul><li>'+art(target)+
    '<div>'+names[target]+'<small>'+(won?'Успешно':'Неудача')+'</small></div>'+(won?price(demoValues[target]):'')+'</li></ul></li>'
  }
  const c=caseList.find(c=>c.style===style)
  const drops=ids.map(id=>{
   const gift=gifts[id]
   const label=gift.file?gift.group+'<small>'+gift.model+'</small>':gift.empty?'Ничего':'На баланс'
   return '<li>'+art(id)+'<div>'+label+'</div>'+(gift.empty?'':price(demoValues[id]))+'</li>'
  }).join('')
  return '<li><div class="history-case"><img loading="lazy" src="'+c.image+'" alt=""><div>'+c.title+
   (ids.length>1?' ×'+ids.length:'')+'<time>'+time.format(at)+'</time></div>'+
   '<div class="history-price"><small>Открытие</small>'+price(cost)+'</div></div><ul>'+drops+'</ul></li>'
 }).join('')
 const empty=(symbol,text,action,label)=>'<div class="history-empty">'+icon(symbol)+
  '<strong>'+text+'</strong>'+btn(action,label,'primary')+'</div>'
 const games=rows?'<ol class="history-list">'+rows+'</ol>':empty('gift','Открытий пока нет','tab:1','Перейти к кейсам')
 const withdrawals=empty('wallet','Выводов пока нет','fund','Пополнить баланс')
 popup('История','<div class="history-tabs">'+controls+'</div><div class="history-panes">'+
  '<div id="history-0">'+games+'</div>'+
  '<div id="history-1" inert>'+withdrawals+'</div></div>')
}
const referralCount=()=>{
 const count=new URLSearchParams(location.search).get('refs')
 return /^\d{1,9}$/.test(count)?Number(count):'—'
}
function showInvite(){
 const id=tg?.initDataUnsafe?.user?.id
 if(!Number.isSafeInteger(id)||id<=0)return popup('Пригласить друзей','<p>Открой приложение в Telegram, чтобы получить персональную ссылку.</p>'+btn('launchBot','Открыть бота','primary'))
 const link='https://t.me/gudvweyurwetest_bot?start=ref_'+id
 const copy='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a3 3 0 0 0-3-2H6a3 3 0 0 0-3 3v6a3 3 0 0 0 2 3"/></svg>'
 popup('Пригласить друзей','<section class="invite-panel">'+
  '<div class="invite-art"><img alt="" src="free-kiss.webp"><strong>5%</strong><span>от пополнений<br>друга</span></div>'+
  '<div class="invite-actions">'+btn('shareInvite',icon('telegram')+' Поделиться','primary')+
  '<button data-act="copyInvite" title="Скопировать ссылку" aria-label="Скопировать ссылку">'+copy+'</button></div>'+
  '<input hidden readonly aria-label="Ссылка для друга" value="'+link+'">'+
  '<small role="status">В ссылке виден твой Telegram ID</small></section>')
}
async function copyInvite(button){
 const panel=button.closest('.invite-panel')
 const input=panel.querySelector('input')
 const status=panel.querySelector('small')
 try{
  await navigator.clipboard.writeText(input.value)
  status.textContent='Ссылка скопирована'
 }catch{
  input.hidden=false
  input.focus();input.select()
  status.textContent='Скопируй выделенную ссылку'
 }
}
function profileStats(){
 const history=readHistory()
 const volume=money(history.reduce((total,row)=>total+row.cost,0))
 const best=Math.max(0,...history.flatMap(row=>['mines','rocket','seal','pilot','blackjack','fishing'].includes(row.style)?row.payout:row.ids.map(id=>demoValues[id])))
 const amount=n=>'<strong>'+n.toLocaleString('ru-RU')+gramIcon+'</strong>'
 return '<div class="profile-metrics"><div>'+amount(Math.round(volume))+'Общий объём</div><div>'+amount(best)+'Лучший выигрыш</div></div>'
}
function profile(){
 return '<section class="panel hero" aria-label="Профиль">'+cardPattern+
  '<div class="identity"><span class="portrait"></span><div><small>ПРОФИЛЬ<span class="demo-label"'+(demoMode?'':' hidden')+'> · ДЕМО</span></small><h1 id="user"></h1></div>'+
  '<button class="gear" data-act="settings" aria-label="Настройки" aria-haspopup="dialog">'+icon('settings')+'</button></div>'+
  '<div id="profile-stats">'+profileStats()+'</div>'+
  btn('fund','Пополнить баланс','primary profile-fund')+'</section>'+
  '<section class="panel preferences" aria-label="Быстрые ссылки">'+
  btn('history',icon('history')+'История игр и выводов','with-arrow')+
  btn('channel',icon('telegram')+'Telegram-канал','with-arrow')+'</section>'+
  '<section class="panel referrals">'+cardPattern+'<img src="free-heart.webp" alt=""><h2>Реферальная программа</h2>'+
  '<dl><div><dt>Рефералы</dt><dd>'+referralCount()+'</dd></div><div><dt>Заработано</dt><dd>0 GRAM</dd></div>'+
  '<div><dt>Бонус с пополнений</dt><dd>5%</dd></div></dl>'+
  btn('invite','Пригласить друзей','primary')+'</section>'+
  '<section class="panel support-card">'+cardPattern+'<img src="support-seal.webp" alt=""><h2>Поддержка</h2>'+
   '<button data-act="support" class="primary" aria-haspopup="dialog">Задать вопрос</button></section>'+
  '<footer class="policies">'+btn('terms','Соглашение')+'<span aria-hidden="true">·</span>'+btn('privacy','Конфиденциальность')+'</footer>'
}
function showSettings(){
 popup('Настройки','<section class="preferences settings-list"><div class="demo-block">'+
  '<button data-act="demo" class="demo-toggle'+(demoMode?' on':'')+'" role="switch" aria-describedby="demo-help" aria-checked="'+demoMode+'">'+
  icon('games')+'<span>Демо</span><span class="switch" aria-hidden="true"></span></button>'+
  '<p id="demo-help" class="settings-help">При включении выбери сумму для игры. Демобаланс и подарки хранятся отдельно.</p></div>'+
  '<div class="effects">'+motionPref.render()+(mobileHaptics()?vibration.render():'')+
  btn('support',icon('support')+'Задать вопрос','with-arrow')+'</div></section>')
}
function showDemoFunding(){
 popup('Демобаланс',`<form class="upgrade-money demo-funding" novalidate>
  <p>Сейчас на счёте <b>${formatBalance(demoAccount.balance)} GRAM</b></p>
  <label for="demo-amount">Сколько зачислить?</label>
  <div class="demo-field">
   <input id="demo-amount" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done"
    placeholder="0" required aria-describedby="demo-preview">
   <span>GRAM ${gramIcon}</span>
  </div>
  <small id="demo-preview" role="status"></small>
  <button type="submit" class="primary" disabled>Зачислить и включить</button>
  ${demoAccount.balance||demoAccount.kept.length||demoAccount.cashback?.series.length?'<button type="button" class="demo-resume">Включить без пополнения</button>':''}
  <button type="button" data-act="settings" class="demo-cancel">Отмена</button>
 </form>`)
 const form=dialog.querySelector('.demo-funding'),input=form.querySelector('input')
 const preview=form.querySelector('small'),submit=form.querySelector('[type=submit]')
 function validate(){
  const raw=input.value.trim().replace(',','.')
  const amount=Number(raw)
  const total=money(demoAccount.balance+amount)
  let error=''
  if(raw&&(!/^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(raw)||!(amount>0)))error='Введи сумму больше нуля, до трёх знаков после запятой'
  else if(raw&&!Number.isSafeInteger(Math.round(total*10000)))error='Сумма слишком большая'
  submit.disabled=!raw||!!error
  input.setAttribute('aria-invalid',String(!!error))
  preview.textContent=error||(raw?'После зачисления — '+formatBalance(total)+' GRAM':'Виртуальные средства без вывода')
  return submit.disabled?null:amount
 }
 function enable(amount){
  if(demoMode||!dialog.open||dialog.classList.contains('closing')||!form.isConnected)return
  creditDemo(amount)
  setMode(true)
  dismissModal(dialog)
 }
 input.oninput=validate
 form.onsubmit=e=>{
  e.preventDefault()
  const amount=validate()
  if(amount!==null)enable(amount)
 }
 const resume=form.querySelector('.demo-resume')
 if(resume)resume.onclick=()=>enable(0)
 validate()
 input.focus({preventScroll:true})
}
// Frontend preview only. Keep drafts in memory for the current page.
let supportDraft=null
function showSupport(){
 const fromSettings=dialog.open&&!!dialog.querySelector('.settings-list')
 const user=tg?.initDataUnsafe?.user
 const draft=supportDraft??={name:user?.username?'@'+user.username:'',question:''}
 popup('Задать вопрос',`<form class="support-form" novalidate>
  <label for="support-name">Имя в Telegram</label>
  <input id="support-name" placeholder="@username" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required enterkeyhint="next" aria-describedby="support-error">
  <small id="support-error" role="status"></small>
  <label for="support-question">Твой вопрос <span class="support-count" aria-hidden="true"></span></label>
  <textarea id="support-question" rows="4" required maxlength="1000" placeholder="Чем мы можем помочь?"></textarea>
  <button type="submit" disabled>${icon('telegram')}Отправить</button>
 </form>`)
 const form=dialog.querySelector('.support-form')
 const name=form.querySelector('input'),question=form.querySelector('textarea')
 const error=form.querySelector('#support-error'),submit=form.querySelector('button')
 const count=form.querySelector('.support-count')
 name.value=draft.name
 question.value=draft.question
 function update(){
  draft.name=name.value
  draft.question=question.value
  const nick=name.value.trim().replace(/^@/,'')
  const valid=/^[a-zA-Z0-9_]{1,32}$/.test(nick)&&/[a-zA-Z0-9]/.test(nick)
  const warn=!!name.value.trim()&&!valid&&document.activeElement!==name
  name.setAttribute('aria-invalid',warn)
  error.textContent=!warn?'':nick.length>32?'Ник слишком длинный. Максимум 32 символа.':'Проверь ник в Telegram. Например, @arctic_seal'
  count.textContent=question.value.length+' / '+question.maxLength
  submit.disabled=!valid||!question.value.trim()
 }
 name.onfocus=update
 name.onblur=()=>{
  name.value=name.value.trim()
  if(name.value&&!name.value.startsWith('@'))name.value='@'+name.value
  update()
 }
 name.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();question.focus()}
 }
 form.oninput=update
 form.onsubmit=e=>{
  e.preventDefault()
  update()
  if(submit.disabled)return
  supportDraft=null
  popup('Вопрос готов',`<section class="support-receipt">
   <p>После отправки администратор напишет тебе в Telegram.</p>
   <strong></strong>
   <button type="button">Готово</button>
  </section>`)
  dialog.querySelector('.support-receipt strong').textContent='@'+name.value.trim().replace(/^@/,'')
  const done=dialog.querySelector('.support-receipt button')
  done.onclick=()=>fromSettings?showSettings():dismissModal(dialog)
  done.focus({preventScroll:true})
 }
 update()
 if(fromSettings)$('#close').focus({preventScroll:true})
}
function showPolicy(id){
 const doc=$('#'+id)
 popup(doc.dataset.title,'<div class="policy-copy" tabindex="0">'+doc.innerHTML+'</div>')
 dialog.scrollTop=0
}
let activePress
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('nav,.spin-count,.category-list,.ice-track'))return
 const button=e.target.closest('button:enabled')
 if(!button)return
 activePress?.end?.(true)
 activePress={id:e.pointerId,end:startPress(button)}
})
function endPress(e){
 if(e&&e.pointerId!==activePress?.id)return
 activePress?.end?.(e?.type!=='pointerup')
 activePress=null
}
document.addEventListener('pointerup',endPress)
document.addEventListener('pointercancel',endPress)
window.addEventListener('blur',()=>endPress())
document.addEventListener('click',e=>{
 if(e.detail===0)startPress(e.target.closest('button:enabled'))?.()
},true)
document.addEventListener('click',e=>{
 if(e.target.closest('button:enabled')&&!e.target.closest('dialog.closing,[data-act="vibration"]'))haptic()
 const b=e.target.closest('[data-act]');if(!b)return
 if(upgrading||b.closest('dialog.closing'))return
 const [a,v]=b.dataset.act.split(':'),i=Number(v)
 if(needsTopUp()&&['use','pick','target','source','multi','gifts','sellInventory','resell','confirmInventory','confirmSale'].includes(a)){
  // Point to the funding control without navigating on an unrelated tap.
  const fund=main.querySelector('[data-act="fund"]')||$('#fund')
  fund.focus({preventScroll:true})
  fund.scrollIntoView({block:'nearest'})
  return
 }
 switch(a){
 case 'caseBack':return back()
 case 'ice':return minesGame.action(v)
 case 'iceCount':return minesGame.choose(i)
 case 'mines':return go(0,minesGame)
 case 'rocket':return go(0,rocketGame)
 case 'flight':return rocketGame.action(v)
 case 'seal':return go(0,sealGame)
 case 'hop':return sealGame.action(v)
 case 'pilot':return go(0,pilotGame)
 case 'air':return pilotGame.action(v)
 case 'blackjack':return go(0,blackjackGame)
 case 'bj':return blackjackGame.action(v)
 case 'fishing':return go(0,fishingGame)
 case 'cast':return fishingGame.action(v)
 case 'settings':return showSettings()
 case 'cashback':case 'playComeback':return showCashback()
 case 'support':return showSupport()
 case 'terms':case 'privacy':return showPolicy(a)
 case 'demo':return demoMode?setMode(false):showDemoFunding()
 case 'channel':return openChannel()
 case 'history':return showHistory()
 case 'historyTab':return switchHistory(i)
 case 'motion':return motionPref.toggle()
 case 'vibration':vibration.toggle();return haptic()
 case 'tab':return go(i)
 case 'caseFilter':return selectCategory(v)
 case 'caseStar':return toggleCaseFavorite(v,b)
 case 'caseScroll':{
  const list=$('.category-list')
  return slideCategories(list,i>0?list.lastElementChild.offsetLeft:0)
 }
 case 'case':return enterCase(i)
 case 'count':return chooseQuantity(i)
 case 'quick':if(!rolling&&prize===null){quick=!quick;updateOption(b,quick)}return
 case 'spin':return spin()
 case 'reward':return selectReward(i)
 case 'keep':case 'sell':return resolvePrize(a==='keep',i)
 case 'keepBatch':case 'sellBatch':return resolvePrize(a==='keepBatch',null,true)
 case 'use':setUpgradeSource(account().kept[i]);return go(2)
 case 'star':{
  const item=account().kept[i]
  if(!item)return
  item.starred=!item.starred
  saveAccount()
  if(favorite)return showSortedInventory()
  return showHeart(b,item.starred)
 }
 case 'sort':return sortOptions()
 case 'order':
  reverse=!!i
  dialog.querySelectorAll('[data-act^="order:"]').forEach(el=>updateOption(el,el===b))
  return dismissModal(dialog,()=>showSortedInventory(true),130)
 case 'fav':
  favorite=!favorite
  updateOption(b,favorite)
  return dismissModal(dialog,showSortedInventory,130)
 case 'sellInventory':return confirmInventorySale()
 case 'cancelInventory':return dismissModal(dialog)
 case 'confirmInventory':
  if(!dialog.open||!dialog.contains(b)||!account().kept.length)return
  account().balance=money(account().balance+inventoryTotal())
  account().kept=[]
  selected[0]=null
  favorite=false
  saveAccount()
  return dismissModal(dialog,()=>animateInventorySale(),95)
 case 'resell':return confirmInventorySale(i)
 case 'confirmSale':return sellOwned(i)
 case 'pick':return showUpgradePicker(i===1)
 case 'source':case 'target':return chooseUpgrade(a==='target'?1:0,i)
 case 'balance':case 'gifts':
  if(byBalance===(a==='balance'))return
  byBalance=a==='balance';selected[0]=null;upgradeAmount=0;mult=0
  if(byBalance&&selected[1]!=null)defaultStake()
  break
 case 'multi':return setUpgradeMultiplier(i)
 case 'upgrade':return runUpgrade()
 case 'catalog':return switchCatalog(v)
 case 'upSort':return toggleUpgradeOrder(v)
 case 'fast':fast=!fast;return updateOption(b,fast)
 case 'invite':return showInvite()
 case 'launchBot':return openChannel('https://t.me/gudvweyurwetest_bot')
 case 'copyInvite':return copyInvite(b)
 case 'shareInvite':return openChannel('https://t.me/share/url?url='+encodeURIComponent(dialog.querySelector('.invite-panel input').value)+'&text='+encodeURIComponent('Загляни в ТЮЛЕНЬ DROP!'))
 case 'fund':return v==='promo'?showPromoDraft():openTopUp()
 }
 render()
})

$('#close').onclick=()=>dismissModal(dialog)
dialog.oncancel=e=>{e.preventDefault();dismissModal(dialog)}
dialog.onclose=()=>{
 if(!dialog.open){
  cancelCatalogJobs(dialog)
  releaseCovers(dialog)
  dialog.querySelector('article').replaceChildren()
  delete dialog.dataset.sale
 }
 backState()
}
// The desktop Telegram window can start out as narrow as a phone.
function setupFullscreen(){
 const button=$('#fullscreen')
 const native=tg?.isVersionAtLeast('8.0')&&tg.platform!=='unknown'&&typeof tg.requestFullscreen==='function'
 if(!native&&!document.fullscreenEnabled)return
 button.hidden=false
 button.classList.toggle('desktop-client',native&&['tdesktop','macos','weba','webk'].includes(tg.platform))
 function sync(){
  const active=native?tg.isFullscreen:!!document.fullscreenElement
  button.setAttribute('aria-pressed',String(!!active))
  button.title=active?'Выйти из полноэкранного режима':'На весь экран'
  button.setAttribute('aria-label',button.title)
  button.querySelector('path').setAttribute('d',active?
   'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6':
   'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')
 }
 function unavailable(){
  popup('На весь экран','<p>Не удалось развернуть приложение. Попробуй открыть его в браузере.</p>')
 }
 if(native){
  tg.onEvent('fullscreenChanged',sync)
  tg.onEvent('fullscreenFailed',e=>e?.error==='ALREADY_FULLSCREEN'?sync():unavailable())
 }else document.addEventListener('fullscreenchange',sync)
 button.addEventListener('click',async()=>{
  try{
   if(native)tg.isFullscreen?tg.exitFullscreen():tg.requestFullscreen()
   else if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{unavailable()}
 })
 sync()
}
function connect(){
 tg=window.Telegram?.WebApp
 setupFullscreen()
 if(!tg)return
 if(tg.initDataUnsafe?.user?.id){
  savedCases=readCaseFavorites()
  selectWallet(loadMode())
 }
 tg.ready();tg.expand()
 if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(back)
 if(tg.isVersionAtLeast('6.9')){
  tg.setHeaderColor('#030b20')
  tg.setBackgroundColor('#030b20')
  if(tg.CloudStorage?.getItem&&tg.CloudStorage?.setItem){
   motionPref.connect(tg.CloudStorage)
   if(mobileHaptics())vibration.connect(tg.CloudStorage)
   if(tg.initDataUnsafe?.user?.id){
    caseSync.connect(tg.CloudStorage)
    dailyCloud=tg.CloudStorage
   }
  }
 }
 syncDaily()
 render()
}
selectWallet(loadMode())
for(const games of [practiceGames,regularGames]){
 games.rocketGame.resume()
 games.sealGame.resume()
 games.pilotGame.resume()
 games.fishingGame.resume()
 document.addEventListener('visibilitychange',games.fishingGame.resume)
}
readDaily()
syncMotion()
render()
checkPaintBudget()
const requestedPolicy=new URLSearchParams(location.search).get('document')
if(requestedPolicy==='privacy'||requestedPolicy==='terms')showPolicy(requestedPolicy)
if(document.readyState==='complete')connect();else window.addEventListener('load',connect,{once:true})
// The dock, case count and mine count preview a drag and commit on release.
function bindLens(bar,current,commit){
 let drag,ignoreClick=false
 bar.addEventListener('click',e=>{
  if(ignoreClick&&e.detail>0)e.stopPropagation()
  ignoreClick=false
 })
 bar.addEventListener('pointerdown',e=>{
  const item=e.target.closest('button:enabled')
  if(!item||!e.isPrimary||e.button!==0||drag)return
  ignoreClick=false
  const bounds=bar.getBoundingClientRect(),pad=parseFloat(getComputedStyle(bar).paddingLeft)
  const step=(bounds.width-2*pad)/bar.childElementCount
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:bounds.left+pad+step/2,step,
   index:Array.prototype.indexOf.call(bar.children,item),release:startPress(item)}
  item.setPointerCapture(e.pointerId)
 })
 function position(x){
  return Math.max(0,Math.min(bar.childElementCount-1,(x-drag.left)/drag.step))
 }
 bar.addEventListener('pointermove',e=>{
  if(e.pointerId!==drag?.id)return
  if(!drag.moved&&Math.abs(e.clientX-drag.x)<=Math.max(6,Math.abs(e.clientY-drag.y)))return
  drag.moved=true
  const x=position(e.clientX),index=Math.round(x)
  bar.classList.add('pressed')
  bar.style.setProperty('--pos',(motionPref.off?index:x)*100+'%')
  bar.style.setProperty('--light',18+(x%1)*64+'%')
  if(index!==drag.index){
   drag.release?.(true)
   drag.index=index
   drag.release=startPress(bar.children[index])
  }
 })
 // Keep a horizontal swipe from triggering inertial scrolling and swallowing the next tap.
 bar.addEventListener('touchmove',e=>{
  if(drag?.moved&&e.cancelable)e.preventDefault()
 },{passive:false})
 function finish(e){
  if(e.pointerId!==drag?.id)return
  const moved=drag.moved,accepted=e.type==='pointerup'&&!bar.firstElementChild.disabled
  const index=accepted?Math.round(position(e.clientX)):current()
  drag.release?.(!accepted)
  drag=null
  if(!moved)return
  bar.classList.remove('pressed')
  bar.style.removeProperty('--light')
  if(accepted){ignoreClick=true;haptic();commit(index)}
  else bar.style.setProperty('--pos',current()*100+'%')
 }
 for(const event of ['pointerup','lostpointercapture','pointercancel'])bar.addEventListener(event,finish)
}
bindLens($('nav'),()=>Math.min(tab,3),go)
