// The regular server balance is separate from case previews and the session demo.
const promoWallet=(()=>{
 let state=null,problem='',draft='',owner='',saving=false,lastRead=0
 const unavailable='Сервер бонусов недоступен. Попробуй позже.'
 const messages={
  guest:'Открой мини-приложение через Telegram, чтобы получить бонус.',
  telegram:'Открой мини-приложение заново в Telegram для проверки аккаунта.',
  bad_code:'Проверь промокод и попробуй ещё раз.',
  used:'Один из промокодов уже активирован.'
 }
 const amount=n=>(n/10000).toLocaleString('ru-RU',{maximumFractionDigits:4})
 function credentials(){
  const raw=window.Telegram?.WebApp?.initData||''
  if(!raw)throw new Error('guest')
  const params=new URLSearchParams(raw)
  if(!params.has('signature')||!params.has('user'))throw new Error('telegram')
  // Only the Telegram signature is needed for third-party validation.
  params.delete('hash')
  return params.toString()
 }
 async function request(code){
  const initData=credentials()
  if(owner!==initData){
   owner=initData
   state=null
  }
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),11000)
  const options={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal}
  try{
   const config=await fetch('wallet-endpoint.json',options)
   if(!config.ok)throw new Error('offline')
   const {origin}=await config.json()
   if(typeof origin!=='string'||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(origin))throw new Error('offline')
   const res=await fetch(origin+'/v1/'+(code===undefined?'balance':'redeem'),{
    ...options,method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({initData,code})
   })
   const data=await res.json()
   if(initData!==owner||initData!==credentials())throw new Error('telegram')
   if(res.ok||res.status===409){
    const w=data.wallet
    if(!w||w.unit!==10000||typeof w.redeemed!=='boolean'||
       !['total','deposits','locked','available','revision','minimum','threshold','bonus']
        .every(k=>Number.isSafeInteger(w[k])&&w[k]>=0)||w.available+w.locked!==w.total)
     throw new Error('offline')
    if(!state||w.revision>=state.revision){
     state=w
     problem=''
     lastRead=Date.now()
     if(!demoMode)updateBalance()
    }
   }
   if(!res.ok)throw new Error(data.error||'offline')
  }finally{clearTimeout(timer)}
 }
 async function sync(){
  if(!window.Telegram?.WebApp?.initData||saving||Date.now()-lastRead<5000)return
  const atStart=state
  try{await request()}catch(e){
   if(state!==atStart)return
   problem=messages[e.message]||unavailable
   paint()
  }
 }
 function paint(){
  const info=document.querySelector('.wallet-bonus')
  if(!info)return
  let text=problem
  if(!text&&state?.redeemed){
   text=state.locked?'Из них '+amount(state.locked)+' GRAM пока недоступны для вывода':'Промокод активирован'
  }
  info.hidden=demoMode||!text
  info.textContent=text
 }
 function show(){
  popup('Промокод','<form class="promo-draft">'+
   '<input type="text" aria-label="Промокод" placeholder="Введите код" autocomplete="off" autocapitalize="characters" maxlength="32" spellcheck="false" aria-describedby="promo-rules" enterkeyhint="done">'+
   '<div id="promo-rules" class="promo-rules"><strong>+2,5 GRAM на основной баланс</strong>'+
   'Один код на аккаунт. Для вывода бонуса и выигрышей с него сумма всех подтверждённых пополнений должна достичь 10 GRAM. Одно пополнение — от 3 GRAM.'+
   '<span>Пополнение и вывод пока отключены.</span></div>'+
   '<div class="promo-result" role="status" aria-live="polite"></div>'+
   '<button class="wallet-glass" type="submit" disabled>Получить</button></form>')
  const form=dialog.querySelector('.promo-draft')
  const input=form.querySelector('input'),submit=form.querySelector('button'),status=form.querySelector('.promo-result')
  input.value=draft
  function ready(){
   submit.disabled=saving||!input.value.trim()
   input.readOnly=saving
   submit.textContent=saving?'Проверяем…':'Получить'
  }
  function finish(ok){
   form.classList.add('complete')
   input.hidden=true
   status.classList.toggle('success',ok)
   status.textContent=ok?'Начислено +'+amount(state.bonus)+' GRAM'+(demoMode?' на основной баланс':''):messages.used
   submit.disabled=false
   submit.textContent='Готово'
   submit.focus({preventScroll:true})
  }
  input.oninput=()=>{
   draft=input.value
   status.textContent=''
   ready()
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   if(form.classList.contains('complete'))return dismissModal(dialog)
   const code=input.value.trim()
   if(saving||!code)return
   if(state?.redeemed)return finish(false)
   saving=true
   ready()
   input.blur()
   status.textContent=''
   let result
   try{
    await request(code)
    result='ok'
   }catch(error){result=error.message}
   finally{saving=false}
   const active=dialog.querySelector('.promo-draft')
   if(result==='ok'||result==='used'){
    draft=''
    if(dialog.open&&active)active.finish(result==='ok')
   }else if(active&&dialog.open){
    active.ready()
    active.querySelector('.promo-result').textContent=messages[result]||unavailable
   }
  }
  form.ready=ready
  form.finish=finish
  ready()
  if(state?.redeemed)finish(false)
  else if(!saving)input.focus()
 }
 return {show,sync,paint,get balance(){return state?state.total/state.unit:0}}
})()
