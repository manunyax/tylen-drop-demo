// Demo only. A source is an inventory object, never just a model ID.
let upgradeAmount=0, upgrading=false
function upgradeStake(){
 if(byBalance)return upgradeAmount
 return selected[0]&&account().kept.includes(selected[0])?demoValues[selected[0].id]:0
}
function upgradeTargets(){
 const stake=upgradeStake()
 const ids=upgradeCatalog.filter(id=>demoValues[id]>stake)
 if(!stake)return ids
 const aim=stake*(mult||1)
 return ids.sort((a,b)=>Math.abs(demoValues[a]-aim)-Math.abs(demoValues[b]-aim))
}
function formatChance(chance){
 if(chance>0&&chance<.0001)return '<0.01%'
 if(chance<1&&chance>.9999)return '>99.99%'
 return (100*chance).toFixed(2)+'%'
}
function upgradeChance(){
 const amount=upgradeStake(),price=demoValues[selected[1]]
 return amount>0&&amount<price?amount/price:0
}
function upgradeDial(){
 const chance=upgradeChance()
 return '<div class="dial" role="img" aria-label="Шанс '+formatChance(chance)+'">'+
  '<div class="chance-ring'+(chance?' live-chance':'')+'"><svg viewBox="0 0 100 100" aria-hidden="true">'+
  '<circle cx="50" cy="50" r="40" fill="none" stroke="#77f6ff" stroke-width="3.3" pathLength="100" stroke-dasharray="'+chance*100+' 100" transform="rotate(-90 50 50)"/></svg>'+
  '<div class="upgrade-pointer"></div><strong>'+formatChance(chance).replace('<','&lt;')+'</strong></div></div>'
}
function upgradePick(slot){
 const id=slot?selected[1]:selected[0]?.id
 let content
 if(!slot&&byBalance){
  content=icon('wallet')+(upgradeAmount?upgradeAmount+' GRAM':'Введи сумму')+'<small>Баланс · '+account().balance+' GRAM</small>'
 }else if(id!=null){
  const ratio=slot&&mult&&upgradeStake()?demoValues[id]/upgradeStake():0
  const actual=ratio&&Math.abs(ratio-mult)>.001?' · ×'+Number(ratio.toFixed(2)):''
  content=art(id)+'<span>'+names[id]+'</span><small>'+demoValues[id]+' GRAM'+actual+'</small>'
 }else content=slot?icon('up')+'Выбери цель':icon('gift')+'Выбери подарок'
 return btn('pick:'+slot,content,'pick'+(id!=null||(!slot&&byBalance)?' on':''))
}
function upgrade(){
 if(selected[0]&&!account().kept.includes(selected[0]))selected[0]=null
 const ready=upgradeChance()>0
 const funded=demoMode&&(!byBalance||account().balance>=upgradeAmount)
 const action=!funded?btn('fund','Пополнить баланс','primary'):
  '<button class="primary" data-act="upgrade"'+(ready?'':' disabled')+'>Улучшить</button>'
 const ids=upgradeTargets()
 return upgradeDial()+'<div class="grid upgrade-picks">'+upgradePick(0)+upgradePick(1)+'</div>'+action+
  '<div class="row filters">'+btn('gifts',icon('gift')+'Подарки',byBalance?'':'on')+btn('balance',icon('wallet')+'Баланс',byBalance?'on':'')+'</div>'+
  '<div class="row">'+[1.5,2,3,4,5].map(x=>btn('multi:'+x,'×'+x,mult===x?'on':'')).join('')+'</div>'+
  '<div class="row filters">'+btn('fast',icon('bolt')+'Быстро <span class="switch"></span>',fast?'on':'')+'</div>'+
  (ready?'<div class="note upgrade-risk">Демо · При неудаче '+(byBalance?'спишется '+upgradeAmount+' GRAM':'исходный подарок сгорит')+'</div>':note())+
  '<h2>Цель апгрейда</h2>'+(!ids.length?'<p>В каталоге нет подарков дороже. Выбери другой подарок или меньшую сумму.</p>':
  tiles(ids.slice(0,12),'target')+(ids.length>12?btn('pick:1','Все цели · '+ids.length,'primary'):''))
}
function showUpgradePicker(target){
 if(!target&&byBalance)return showStakeForm()
 const ids=target?upgradeTargets():account().kept.map((_,i)=>i)
 if(!ids.length)return popup(target?'Цель апгрейда':'Мои подарки',target?
  '<p>Нет подарков дороже. Уменьши сумму или выбери другой подарок.</p>':toCases())
 popup(target?'Цель апгрейда':'Мои подарки','<div class="upgrade-picker">'+
  '<input type="search" aria-label="Поиск подарков" placeholder="Коллекция или модель" autocomplete="off">'+
  '<div class="grid"></div>'+btn('moreUp','Показать ещё','primary')+'</div>')
 const input=dialog.querySelector('input'),grid=dialog.querySelector('.grid'),more=dialog.querySelector('[data-act=moreUp]')
 const idOf=i=>target?i:account().kept[i].id
 let list,cursor
 function append(){
  const page=list.slice(cursor,cursor+16)
  grid.insertAdjacentHTML('beforeend',page.map(i=>{
   const id=idOf(i)
   const star=!target&&account().kept[i].starred?'♥ ':''
   return '<div class="tile">'+btn((target?'target:':'source:')+i,art(id)+star+names[id]+'<br>'+demoValues[id]+' GRAM')+'</div>'
  }).join(''))
  cursor+=page.length
  more.hidden=cursor>=list.length
 }
 input.oninput=()=>{
  const text=input.value.trim().toLowerCase()
  list=ids.filter(i=>{
   const id=idOf(i)
   const {group,model}=gifts[id]
   return (group+' '+model+' '+names[id]).toLowerCase().includes(text)
  })
  cursor=0
  grid.innerHTML=list.length?'':'<span class="no-match">Ничего не найдено</span>'
  dialog.scrollTop=0
  append()
 }
 more.onclick=e=>{e.stopPropagation();append()}
 input.oninput()
}
function showStakeForm(){
 const available=account().balance
 if(available<=0)return popup('Баланс','<p>На балансе 0 GRAM. Продай подарок из инвентаря или открой кейс.</p>'+btn('tab:3','Инвентарь','primary')+toCases())
 popup('Сумма апгрейда','<form class="upgrade-money" method="dialog"><label>Доступно · '+available+' GRAM'+
  '<input inputmode="decimal" placeholder="Сумма в GRAM" required maxlength="14" value="'+(upgradeAmount||'')+'"></label>'+
  '<small role="alert"></small><button class="primary" type="submit">Выбрать</button></form>')
 const form=dialog.querySelector('form'),input=form.querySelector('input')
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=input.value.trim().replace(',','.')
  const amount=Number(raw)
  if(!/^\d+(\.\d{1,2})?$/.test(raw)||amount<=0||amount>available||amount>=maxUpgradeValue){
   form.querySelector('small').textContent=amount>available?'Недостаточно GRAM':amount>=maxUpgradeValue?'Нет цели дороже этой суммы':'Введи сумму от 0,01 GRAM с точностью до сотых'
   return
  }
  dismissModal(dialog,()=>{upgradeAmount=amount;refreshUpgrade(0)})
 }
 input.focus()
}
function refreshUpgrade(slot){
 if(slot===0){
  if(mult)selected[1]=upgradeTargets()[0]??null
  else if(demoValues[selected[1]]<=upgradeStake())selected[1]=null
 }
 render()
 scrollTo(0,0)
 if(motionPref.off)return
 const pick=main.querySelectorAll('.pick')[slot]
 pick?.animate([{opacity:.55,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
 if(upgradeChance())main.querySelector('.chance-ring circle').animate([
  {strokeDasharray:'0 100'},{strokeDasharray:upgradeChance()*100+' 100'}
 ],{duration:320,easing:'ease-out'})
}
function chooseUpgrade(slot,index){
 const value=slot?index:account().kept[index]
 if(slot&&(!upgradeCatalog.includes(index)||demoValues[index]<=upgradeStake()))return
 if(!slot&&!value)return
 const apply=()=>{
  selected[slot]=value
  if(slot)mult=0
  refreshUpgrade(slot)
 }
 if(dialog.open)dismissModal(dialog,apply)
 else apply()
}
function setUpgradeMultiplier(x){
 mult=mult===x?0:x
 if(!upgradeStake()){
  render()
  if(mult)showUpgradePicker(false)
  return
 }
 selected[1]=mult?upgradeTargets()[0]??null:null
 refreshUpgrade(1)
}
function runUpgrade(){
 if(upgrading||tab!==2||dialog.open||!demoMode)return
 const chance=upgradeChance(),stake=upgradeStake(),target=selected[1]
 const wallet=account(),index=wallet.kept.indexOf(selected[0])
 if(!chance||!upgradeCatalog.includes(target)||(byBalance?stake>wallet.balance:index<0))return
 upgrading=true
 const roll=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
 const won=roll<chance
 // Settle once before animation so reloads cannot undo an unsuccessful attempt.
 if(byBalance)wallet.balance=money(wallet.balance-stake)
 else wallet.kept.splice(index,1)
 if(won)wallet.kept.unshift({id:target,starred:false,upgraded:true})
 saveAccount()
 recordUpgrade(stake,target,won)
 const pointer=main.querySelector('.upgrade-pointer')
 const containers=[main,$('header'),$('nav')]
 containers.forEach(el=>el.inert=true)
 scrollTo(0,0)
 const finish=()=>{
  containers.forEach(el=>el.inert=false)
  upgrading=false
  selected=[null,null]
  upgradeAmount=0
  mult=0
  render()
  haptic(true)
  popup(won?'Апгрейд удался!':'Апгрейд не удался',
   '<div class="upgrade-result"><div class="reward-art">'+art(target)+'</div><strong>'+names[target]+'</strong>'+
   '<p>'+(won?'В инвентаре · '+demoValues[target]+' GRAM':byBalance?'Списано '+stake+' GRAM':'Исходный подарок потрачен')+'</p>'+
   '<small>Шанс · '+formatChance(chance).replace('<','&lt;')+'</small>'+
   (won?btn('tab:3','В инвентарь','primary'):'')+btn('again','Ещё раз','primary')+'</div>')
  if(won&&!motionPref.off&&gifts[target].file){
   rewardMotion=giftMotion([gifts[target].file])
   rewardMotion.play(0,dialog.querySelector('.reward-art'))
   dialog.addEventListener('close',clearGiftMotion,{once:true})
  }
 }
 if(motionPref.off)return finish()
 const rotation=pointer.animate([{transform:'rotate(0turn)'},{transform:'rotate('+((fast?2:5)+roll)+'turn)'}],
  {id:'upgrade-roll',duration:fast?950:4200,easing:'cubic-bezier(.15,.55,.13,1)',fill:'forwards'})
 rotation.onfinish=()=>{
  main.querySelector('.chance-ring').classList.add(won?'won':'lost')
  setTimeout(finish,motionPref.off?0:fast?220:520)
 }
}
