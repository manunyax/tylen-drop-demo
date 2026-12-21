// A source is an inventory object in the active wallet, never just a model ID.
let upgradeAmount=0, upgrading=false, targetKind='collections'
const descending={source:false,target:false}
function upgradeStake(){
 if(byBalance)return upgradeAmount
 return selected[0]&&account().kept.includes(selected[0])?demoValues[selected[0].id]:0
}
function activeTargets(){
 if(targetKind==='collections')return collectionIds
 if(!modelsSorted){
  modelIds.sort(compareTargets)
  modelsSorted=true
 }
 return modelIds
}
// Test in hundredths of GRAM so both endpoints are inclusive without clamping the odds.
function withinOdds(stake,id){
 if(!gifts[id]?.upgradeTarget)return false
 const [low,high]=gameMath.stakeRange(demoValues[id])
 return stake>0&&stake>=low&&stake<=high
}
function upgradeTargets(){
 const stake=upgradeStake(),ids=activeTargets()
 return stake?ids.filter(id=>withinOdds(stake,id)):ids
}
function nearestTarget(){
 const stake=upgradeStake(),ids=activeTargets(),aim=stake*(mult||2)
 if(!stake)return null
 let lo=0,hi=ids.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(demoValues[ids[mid]]<aim)lo=mid+1
  else hi=mid
 }
 return [ids[lo],ids[lo-1]].filter(id=>withinOdds(stake,id))
  .sort((a,b)=>Math.abs(demoValues[a]-aim)-Math.abs(demoValues[b]-aim))[0]??null
}
function setUpgradeSource(item){
 byBalance=false
 upgradeAmount=0
 selected[0]=item
 // A manually picked target stays pinned even when the new stake is out of range.
 if(selected[1]!=null&&!mult)return
 mult=mult||2
 selected[1]=nearestTarget()
}
// The wallet has four decimal places, but the input and slider step in cents.
// The suggested stake and the value submitted must match the slider exactly.
function availableStake(){
 return Math.floor(Math.round(account().balance*10000)/100)/100
}
function defaultStake(){
 const price=demoValues[selected[1]]
 const amount=Math.min(price/2,availableStake())
 upgradeAmount=withinOdds(amount,selected[1])?amount:0
}
function formatChance(chance){return (100*chance).toFixed(2)+'%'}
function upgradeChance(){
 const amount=upgradeStake(),id=selected[1]
 if(!withinOdds(amount,id))return 0
 const base=gameMath.upgrade(amount,demoValues[id])
 return hasComeback(account())?bonusRules.doubleChance(base):base
}
function oddsLabel(chance){
 return selected[1]!=null&&upgradeStake()&&!chance?'—':formatChance(chance)
}
function upgradeDial(){
 const chance=upgradeChance()
 return '<div class="dial">'+$('#dial-art').innerHTML+'<div class="chance-ring">'+
  '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="#77f6ff" stroke-width="3.3" pathLength="100" stroke-dasharray="'+chance*100+' 100" transform="rotate('+(90-180*chance)+' 50 50)"/></svg>'+
  '<div class="upgrade-pointer"></div><strong role="status">'+oddsLabel(chance)+'</strong></div></div>'
}
function upgradeLimit(){
 return Math.min(availableStake(),gameMath.stakeRange(Math.max(maxModelPrice,demoValues[collectionIds.at(-1)]))[1])
}
function amountControl(){
 const target=selected[1]!=null?demoValues[selected[1]]:0
 const max=target?Math.min(availableStake(),gameMath.stakeRange(target)[1]):upgradeLimit()
 const min=target?gameMath.stakeRange(target)[0]:0
 const empty=max<min||!max
 const fill=max>min?100*(upgradeAmount-min)/(max-min):0
 return '<div class="up-amount"><div><span>Сумма</span><output for="stake-range">'+upgradeAmount+' GRAM</output></div>'+
  '<input type="range" id="stake-range" aria-label="Сумма в GRAM" min="'+(empty?0:money(min))+'" max="'+money(max)+'" step="0.01" value="'+upgradeAmount+'" style="--fill:'+fill+'%"'+(empty?' disabled':'')+'>'+
  '<div><span>'+(empty?'Недостаточно GRAM':money(min))+'</span><span>'+formatBalance(money(max))+' GRAM</span></div></div>'
}
function refreshUpgradeBalance(){
 const range=main.querySelector('.up-amount')
 if(!range)return
 const available=formatBalance(account().balance)+' GRAM'
 main.querySelector('.upgrade-picks .pick small').textContent='Баланс · '+available
 range.outerHTML=amountControl()
 main.querySelector('.up-hint').innerHTML=upgradeHint()
 const label=dialog.querySelector('.upgrade-money label')
 if(label)label.firstChild.textContent='Доступно · '+available
}
function slideStake(input){
 upgradeAmount=Number(input.value)
 // Moving the slider edits only the stake, including after a multiplier shortcut.
 if(mult){
  mult=0
  main.querySelector('[data-act^="multi:"].on')?.classList.remove('on')
  main.querySelector('[data-act="pick:1"]').outerHTML=upgradePick(1)
 }
 const range=Number(input.max)-Number(input.min)
 input.style.setProperty('--fill',(range?100*(upgradeAmount-input.min)/range:0)+'%')
 input.previousElementSibling.querySelector('output').value=upgradeAmount+' GRAM'
 const previous=main.querySelector('.chance-ring:is(.won,.lost)')
 if(previous)previous.parentElement.outerHTML=upgradeDial()
 const dial=main.querySelector('.dial')
 const chance=upgradeChance()
 dial.querySelector('strong').textContent=oddsLabel(chance)
 const arc=dial.querySelector('.chance-ring circle')
 arc.getAnimations().forEach(a=>a.cancel())
 arc.setAttribute('stroke-dasharray',chance*100+' 100')
 arc.setAttribute('transform','rotate('+(90-180*chance)+' 50 50)')
 const picks=main.querySelector('.upgrade-picks')
 picks.querySelector('.stake-text').textContent=upgradeAmount?upgradeAmount+' GRAM':'Введи сумму'
 const submit=main.querySelector('[data-act=upgrade]')
 if(submit)submit.disabled=!chance
 main.querySelector('.up-hint').innerHTML=upgradeHint()
}
document.addEventListener('input',e=>{
 if(e.target.id==='stake-range'&&!upgrading)slideStake(e.target)
})
document.addEventListener('change',e=>{
 if(e.target.id==='stake-range'&&!upgrading)setupUpgradeList(main.querySelector('[data-list=target]'),true)
})
function catalogTabs(){
 return '<div class="row up-kinds" role="group" aria-label="Тип цели">'+
  ['collections','models'].map((k,i)=>'<button data-act="catalog:'+k+'" aria-pressed="'+(k===targetKind)+'" class="'+(k===targetKind?'on':'')+'">'+(i?'Модели':'Коллекции')+'</button>').join('')+'</div>'
}
function switchCatalog(kind){
 if(kind===targetKind)return
 targetKind=kind
 // Browsing another catalog should not change either selection or reset the price search.
 document.querySelectorAll('main [data-list=target],dialog[open] [data-list=target]').forEach(root=>{
  root.querySelectorAll('[data-act^="catalog:"]').forEach(button=>updateOption(button,button.dataset.act==='catalog:'+kind))
  setupUpgradeList(root,true)
 })
 main.querySelector('.up-hint').innerHTML=upgradeHint()
}
function upgradeHint(){
 if(byBalance&&selected[1]!=null&&!upgradeAmount)return '<div class="note up-limit" role="status">Для этой цели нужно от '+gameMath.stakeRange(demoValues[selected[1]])[0]+' GRAM</div>'
 if(upgradeStake()&&selected[1]!=null&&!upgradeChance()){
  const price=demoValues[selected[1]]
  const [low,high]=gameMath.stakeRange(price)
  return '<div class="note up-limit" role="status">Для базового шанса 5–75% выбери подарок за '+low+'–'+high+' GRAM</div>'
 }
 if(upgradeStake()&&!upgradeChance()&&!nearestTarget())return '<div class="note">Нет целей с шансом 5–75%. Измени сумму или подарок.</div>'
 if(!upgradeChance())return note()
 return '<div class="note upgrade-risk">Демо · При неудаче '+(byBalance?'спишется '+upgradeAmount+' GRAM':'исходный подарок сгорит')+'</div>'
}
function targetPrice(id){
 const ratio=mult&&upgradeStake()?demoValues[id]/upgradeStake():0
 const actual=ratio&&Math.abs(ratio-mult)>.001?' · ×'+Number(ratio.toFixed(2)):''
 return demoValues[id]+' GRAM'+actual
}
function upgradePick(slot){
 const id=slot?selected[1]:selected[0]?.id
 let content
 if(!slot&&byBalance){
  content=icon('wallet')+'<span class="stake-text">'+(upgradeAmount?upgradeAmount+' GRAM':'Введи сумму')+'</span><small>Баланс · '+formatBalance(account().balance)+' GRAM</small>'
 }else if(id!=null){
  content=art(id)+'<span>'+names[id]+'</span><small>'+(slot?targetPrice(id):demoValues[id]+' GRAM')+'</small>'
 }else content=slot?icon('up')+'Выбери цель':icon('gift')+'Выбери подарок'
 return btn('pick:'+slot,content,'pick'+(id!=null||(!slot&&byBalance)?' on':''))
}
function upgrade(){
 if(selected[0]&&!account().kept.includes(selected[0]))selected[0]=null
 if(byBalance&&upgradeAmount>account().balance){
  upgradeAmount=0
  selected[1]=null
  mult=0
 }
 const ready=upgradeChance()>0
 const hint='<div class="up-hint">'+upgradeHint()+'</div>'
 const showLimit=selected[1]!=null&&!ready&&(byBalance||upgradeStake()>0)
 const funded=!needsTopUp()&&(!byBalance||account().balance>=upgradeAmount)
 const action=!funded?btn('fund',icon('wallet')+'Пополнить баланс','primary up-fund'):
  '<button class="primary" data-act="upgrade"'+(ready?'':' disabled')+'>Улучшить</button>'
 return '<div class="up-head"><button data-act="fast" aria-label="Быстрый режим" title="Быстрый режим" aria-pressed="'+fast+'" class="'+(fast?'on':'')+'">'+icon('bolt')+'</button><h1 class="section-title">АПГРЕЙД</h1></div>'+
  upgradeDial()+'<div class="grid upgrade-picks">'+upgradePick(0)+upgradePick(1)+'</div>'+(showLimit?hint:'')+action+
  '<div class="row filters">'+btn('gifts',icon('gift')+'Подарки',byBalance?'':'on')+btn('balance',icon('wallet')+'Баланс',byBalance?'on':'')+'</div>'+
  (byBalance?amountControl():'')+
  '<div class="row up-multipliers">'+[1.5,2,3,4,5,10,20].map(x=>btn('multi:'+x,'×'+x,mult===x?'on':'')).join('')+'</div>'+
  (showLimit?'':hint)+
  '<div class="up-columns">'+upgradeColumn(false)+upgradeColumn(true)+'</div>'
}
// The compact lists and the expanded selectors share one price filter and card.
function upgradeSearch(target,full){
 const side=target?'target':'source'
 const title=target?'Цель апгрейда':'Мои подарки'
 const field=full?'<input type="search" aria-label="Поиск подарков" placeholder="Название или цена" autocomplete="off">':
  '<label class="up-price"><input type="search" inputmode="decimal" autocomplete="off" placeholder="Цена" aria-label="'+title+' — цена в GRAM">'+gramIcon+'</label>'
 return '<div class="up-search">'+field+
  '<button class="up-sort" data-act="upSort:'+side+'" type="button" aria-label="Сортировка по цене">'+
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-6 6 6-6 6 6"/></svg></button></div>'
}
function upgradeColumn(target){
 const title=target?'Цель апгрейда':'Мои подарки'
 return '<section class="up-column" data-list="'+(target?'target':'source')+'">'+
  '<h2>'+icon(target?'up':'gift')+title+'</h2>'+upgradeSearch(target,false)+(target?catalogTabs():'')+
  '<div class="up-scroll"><div class="up-items"></div></div></section>'
}
function toggleUpgradeOrder(side){
 descending[side]=!descending[side]
 // The compact and expanded views share their order, but the two sides are independent.
 document.querySelectorAll('main [data-list='+side+'],dialog[open] [data-list='+side+']').forEach(root=>setupUpgradeList(root,side==='target'))
}
const searchLabels=new Map()
function upgradeFilter(query){
 return catalogMatcher(query,id=>demoValues[id],id=>{
  if(!searchLabels.has(id)){
   const {group,model}=gifts[id]
   searchLabels.set(id,catalogLabel(group,model,names[id]))
  }
  return searchLabels.get(id)
 })
}
// Only the large model index goes to a worker. Eligibility and gift selection
// stay on the main thread. One pending request per picker, newest input wins.
let modelsSorted=false,catalogWorker,catalogTimer,catalogDisabled=false,nextCatalogJob=0
const catalogJobs=new Map()
function cancelCatalogJobs(parent){
 for(const [key,job] of catalogJobs)if(parent.contains(job.grid)){
  clearTimeout(job.timeout)
  catalogJobs.delete(key)
 }
}
function releaseCatalog(finish=false){
 clearTimeout(catalogTimer)
 catalogWorker?.terminate()
 catalogWorker=null
 for(const job of catalogJobs.values()){
  clearTimeout(job.timeout)
  if(finish&&job.grid.isConnected)job.fallback()
 }
 catalogJobs.clear()
 searchLabels.clear()
}
function startCatalog(){
 if(catalogWorker||catalogDisabled||!window.Worker||location.protocol==='file:'||document.hidden)return catalogWorker
 clearTimeout(catalogTimer)
 try{
  const worker=catalogWorker=new Worker('catalog-worker.js?v=menu213')
  worker.onmessage=({data})=>{
   if(worker!==catalogWorker)return
   if(data.order){
    if(!modelsSorted)modelIds=data.order
    modelsSorted=true
    return
   }
   const job=catalogJobs.get(data.job)
   if(!job)return
   catalogJobs.delete(data.job)
   clearTimeout(job.timeout)
   if(job.grid.isConnected)job.show(data.result)
  }
  worker.onerror=worker.onmessageerror=e=>{
   e.preventDefault()
   if(worker!==catalogWorker)return
   catalogDisabled=true
   releaseCatalog(true)
  }
  worker.postMessage({ids:modelIds,names,values:demoValues})
  return worker
 }catch{
  catalogDisabled=true
  releaseCatalog(true)
 }
}
function prepareCatalog(){
 clearTimeout(catalogTimer)
 if(!catalogWorker&&!modelsSorted)catalogTimer=setTimeout(startCatalog,60)
}
function searchModels(grid,query,ids,desc,show,fallback){
 const worker=startCatalog()
 if(!worker)return fallback()
 const job=++nextCatalogJob
 const timeout=setTimeout(()=>releaseCatalog(true),2500)
 catalogJobs.set(job,{grid,show,fallback,timeout})
 grid.setAttribute('aria-busy','true')
 try{worker.postMessage({job,query,desc,allowed:ids.length===modelIds.length?null:ids})}
 catch{releaseCatalog(true)}
}
function upgradeCard(target,index,full){
 const item=target?null:account().kept[index]
 const id=target?index:item.id
 const gift=gifts[id]
 const action=(target?'target:':'source:')+index
 const active=target?selected[1]===id:selected[0]===item
 const label=names[id]+' · '+demoValues[id]+' GRAM'
 return '<button class="up-card tile" data-act="'+action+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+active+'">'+
  cardPattern+(item?.starred?'<span class="up-star">♥</span>':'')+art(id,true)+
  (target?'<span class="up-name">'+gift.group+(gift.model?'<br>'+gift.model:'')+'</span>':full?giftLabel(gift):'')+'<b>'+demoValues[id]+gramIcon+'</b></button>'
}
function setupUpgradeList(root,target){
 const full=root.classList.contains('upgrade-picker')
 const input=root.querySelector('input')
 const scroller=root.querySelector('.up-scroll')
 const grid=root.querySelector('.up-items')
 const kept=account().kept
 const ids=target?upgradeTargets():kept.map((_,i)=>i).sort((a,b)=>demoValues[kept[a].id]-demoValues[kept[b].id])
 const desc=descending[root.dataset.list]
 const sort=root.querySelector('.up-sort')
 sort.dataset.order=desc?'desc':'asc'
 sort.title=desc?'Сначала дороже':'Сначала дешевле'
 sort.setAttribute('aria-label',sort.title+'. '+(desc?'Показать сначала дешёвые':'Показать сначала дорогие'))
 const models=target&&targetKind==='models'
 const ordered=desc?ids.slice().reverse():ids
 scroller.querySelector('.up-more')?.remove()
 const more=document.createElement('button')
 more.className='up-more'
 more.textContent='Показать ещё'
 scroller.append(more)
 let list=[],cursor=0
 function append(){
  const page=list.slice(cursor,cursor+24)
  grid.insertAdjacentHTML('beforeend',page.map(i=>upgradeCard(target,i,full)).join(''))
  for(let i=cursor;i<cursor+page.length;i++)observeCovers(grid.children[i])
  cursor+=page.length
  more.hidden=cursor>=list.length
 }
 function show(items){
  list=items
  grid.removeAttribute('aria-busy')
  if(!list.length){
   let message='Ничего не найдено'
   if(!ids.length&&target)message='Нет целей с шансом 5–75%'
   if(!ids.length&&!target)message=icon('gift')+'<strong>Подарков пока нет</strong>'+btn('tab:1','К кейсам')+btn('fund','Пополнить')
   grid.innerHTML='<div class="up-empty">'+message+'</div>'
  }
  cursor=0
  append()
  scroller.scrollTop=0
 }
 function filter(){
  cancelCatalogJobs(grid)
  releaseCovers(grid)
  grid.replaceChildren()
  more.hidden=true
  const query=input.value.trim().toLowerCase()
  if(!query||!ids.length)return show(ordered)
  function local(){
   const matches=upgradeFilter(query)
   show(ordered.filter(i=>matches(target?i:kept[i].id)))
  }
  if(models)return searchModels(grid,query,ids,desc,show,local)
  local()
 }
 input.oninput=filter
 more.onclick=append
 scroller.onscroll=()=>{
  if(!more.hidden&&scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<80)append()
 }
 filter()
}
function showUpgradePicker(target){
 if(!target&&byBalance)return showStakeForm()
 if(!target&&!account().kept.length)return popup('Мои подарки','<div class="up-empty-actions">'+toCases()+'</div>')
 popup(target?'Цель апгрейда':'Мои подарки','<div class="upgrade-picker" data-list="'+(target?'target':'source')+'">'+
  (target?catalogTabs():'')+upgradeSearch(target,true)+'<div class="up-scroll"><div class="up-items"></div></div></div>')
 setupUpgradeList(dialog.querySelector('.upgrade-picker'),target)
}
function showStakeForm(){
 const available=account().balance
 if(available<=0)return popup('Баланс',
  '<p>На балансе 0 GRAM. Продай подарок из инвентаря или открой кейс.</p>'+
  '<div class="up-empty-actions">'+btn('tab:3',icon('bag')+'Инвентарь')+toCases()+'</div>')
 popup('Сумма апгрейда','<form class="upgrade-money" method="dialog"><label>Доступно · '+formatBalance(available)+' GRAM'+
  '<input inputmode="decimal" placeholder="Сумма в GRAM" required maxlength="14" value="'+(upgradeAmount||'')+'"></label>'+
  '<small role="alert"></small><button class="primary" type="submit">Выбрать</button></form>')
 const form=dialog.querySelector('form'),input=form.querySelector('input')
 form.onsubmit=e=>{
  e.preventDefault()
  const available=availableStake()
  const raw=input.value.trim().replace(',','.')
  const amount=Number(raw)
  if(!/^\d+(\.\d{1,2})?$/.test(raw)||amount<=0||amount>available||amount>upgradeLimit()){
   form.querySelector('small').textContent=amount>available?'Недостаточно GRAM':amount>upgradeLimit()?'Максимум для этих целей — '+formatBalance(upgradeLimit())+' GRAM':'Введи сумму от 0,01 GRAM с точностью до сотых'
   return
  }
  if(selected[1]!=null&&!mult&&!withinOdds(amount,selected[1])){
   const [low,limit]=gameMath.stakeRange(demoValues[selected[1]]),high=Math.min(available,limit)
   form.querySelector('small').textContent=available<low?'Для этой цели нужно от '+low+' GRAM':'Для этой цели выбери от '+low+' до '+formatBalance(high)+' GRAM'
   return
  }
  dismissModal(dialog,()=>{
   upgradeAmount=amount
   if(mult)selected[1]=nearestTarget()
   refreshUpgrade(0)
  })
 }
 input.focus()
}
function refreshUpgrade(slot){
 render()
 scrollTo(0,0)
 if(motionPref.off)return
 const pick=main.querySelectorAll('.pick')[slot]
 pick?.animate([{opacity:.55,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
 if(upgradeChance())for(const arc of main.querySelectorAll('.chance-ring circle'))arc.animate([
  {strokeDasharray:'0 100',strokeDashoffset:-upgradeChance()*50},{strokeDasharray:upgradeChance()*100+' 100',strokeDashoffset:0}
 ],{duration:320,easing:'ease-out'})
}
function chooseUpgrade(slot,index){
 const value=slot?index:account().kept[index]
 if(slot&&(!activeTargets().includes(index)||(upgradeStake()&&!withinOdds(upgradeStake(),index))))return
 if(!slot&&!value)return
 const apply=()=>{
  if(!slot)setUpgradeSource(value)
  else{
   selected[1]=value
   mult=0
   if(byBalance&&!upgradeAmount)defaultStake()
  }
  refreshUpgrade(slot)
 }
 if(dialog.open)dismissModal(dialog,apply)
 else apply()
}
function setUpgradeMultiplier(x){
 mult=mult===x?0:x
 if(!upgradeStake()){
  if(mult)selected[1]=null
  render()
  if(mult)showUpgradePicker(false)
  return
 }
 selected[1]=mult?nearestTarget():null
 refreshUpgrade(1)
}
function runUpgrade(){
 if(upgrading||tab!==2||dialog.open||needsTopUp())return
 const chance=upgradeChance(),stake=upgradeStake(),target=selected[1]
 const wallet=account(),index=wallet.kept.indexOf(selected[0])
 if(!chance||!gifts[target]?.upgradeTarget||(byBalance?stake>wallet.balance:index<0))return
 upgrading=true
 useComeback(wallet)
 const roll=gameMath.uniform()
 // Turns start at twelve o'clock. The lit interval is centered at six.
 const start=(1-chance)/2
 const won=roll>=start&&roll<start+chance
 // Settle once before animation so reloads cannot undo an unsuccessful attempt.
 if(byBalance)wallet.balance=money(wallet.balance-stake)
 else wallet.kept.splice(index,1)
 if(won)wallet.kept.unshift({id:target,starred:false,upgraded:true})
 recordUpgrade(stake,target,won)
 saveAccount()
 const pointer=main.querySelector('.upgrade-pointer')
 const containers=[main,$('header'),$('nav')]
 containers.forEach(el=>el.inert=true)
 scrollTo(0,0)
 const reveal=()=>{
  containers.forEach(el=>el.inert=false)
  upgrading=false
  selected=[null,null]
  upgradeAmount=0
  mult=0
  render()
  const dial=main.querySelector('.dial')
  const ring=dial.querySelector('.chance-ring')
  ring.classList.add(won?'won':'lost')
  ring.querySelector('strong').textContent=won?'Повезло!':'Неудача'
  ring.querySelector('.upgrade-pointer').style.transform='rotate('+roll+'turn)'
  const arc=pointer.parentElement.querySelector('svg')
  arc.querySelector('circle').getAnimations().forEach(a=>a.cancel())
  ring.querySelector('svg').replaceWith(arc)
  setTimeout(()=>{
   if(dial.isConnected&&!upgrading)dial.outerHTML=upgradeDial()
  },2300)
 }
 const finish=()=>{
  haptic(true)
  if(motionPref.off)return reveal()
  // Keep the settled pointer and the exact percentage visible before the result.
  pointer.parentElement.classList.add(won?'odds-win':'odds-loss')
  setTimeout(reveal,fast?440:650)
 }
 const rotation=pointer.animate([{transform:'rotate(0turn)'},{transform:'rotate('+((fast?2:5)+roll)+'turn)'}],
  {id:'upgrade-roll',duration:fast?950:4200,easing:'cubic-bezier(.15,.55,.13,1)',fill:'forwards'})
 rotation.onfinish=finish
}
