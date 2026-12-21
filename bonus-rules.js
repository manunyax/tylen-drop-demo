// The comeback variant is explicitly marked and only available in demo play.
const bonusRules=(()=>{
 const units=amount=>Math.round(amount*10000)
 const valid=n=>Number.isSafeInteger(n)&&n>0
 const rounds=5
 const threshold=principal=>principal-Math.floor(principal/4)
 const recovery=principal=>Math.min(principal,Math.max(units(20),Math.floor(principal/2)))
 const goal=state=>state?.pending.length?recovery(state.pending[0])/10000:0
 function deposit(previous,amount){
  const principal=units(amount)
  if(!valid(principal))throw new RangeError('Invalid deposit')
  return {version:2,pending:[...(previous?.pending??[]),principal],net:previous?.net??0,
   left:previous?.left??0,last:previous?.last??null}
 }
 // Reserve at launch, never on a rerender, a hit, a jump or a resumed flight.
 function use(state){
  if(!state?.left)return false
  state.left--
  return true
 }
 const doubleChance=p=>p*(2-p)
 function best(draw,score,boosted){
  const first=draw()
  if(!boosted)return first
  const second=draw()
  return score(second)>score(first)?second:first
 }
 // Completed stakes minus returns, including kept prizes at their sale value.
 // Consume each deposit once, including a miss or a complete loss.
 function settle(state,cost,value,draw){
  if(!state?.pending.length)return
  const next=state.net+units(cost)-units(value)
  if(!Number.isSafeInteger(next))return
  state.net=next
  while(state.pending.length){
   const principal=state.pending[0]
   if(state.last==='active'){
    if(state.net<=principal-recovery(principal))state.last='recovered'
    else if(state.net>=principal)state.last='empty'
    else if(!state.left)state.last='finished'
    else return
   }else{
    if(state.net<threshold(principal))return
    if(state.net>=principal)state.last='empty'
    else if(draw(5)<4){
     state.last='active'
     state.left=rounds
     return
    }else state.last='miss'
   }
   state.left=0
   state.pending.shift()
   state.net=state.pending.length?Math.max(0,state.net-principal):0
  }
 }
 function restore(state){
  if(!state||!Array.isArray(state.pending)||!state.pending.every(valid)||!Number.isSafeInteger(state.net))return
  const {pending,net,left,last}=state
  if(!pending.length&&net!==0)return
  if(state.version===2){
   if(!Number.isInteger(left)||left<0||left>rounds||
      ![null,'active','miss','finished','empty','recovered'].includes(last))return
   if(last==='active'){
    if(!pending.length||net>=pending[0]||net<=pending[0]-recovery(pending[0]))return
   }else if(left||pending.length&&net>=threshold(pending[0]))return
   return {state,credit:0}
  }
  // Old ice series already promised these demo credits. Pay the unclaimed
  // remainder once while upgrading the same session, without a new draw for it.
  if(state.version!==undefined||!Array.isArray(state.series))return
  let credit=0
  for(const s of state.series){
   if(!valid(s?.credit)||!Array.isArray(s.opened)||s.opened.length>=4||
    s.opened.some(n=>!Number.isInteger(n)||n<0||n>3)||new Set(s.opened).size!==s.opened.length)return
   const paid=[0,1,3,6][s.opened.length]
   credit+=s.credit-Math.floor(s.credit/10)*paid-Math.floor(s.credit%10*paid/10)
  }
  // An old deposit never opts someone into the new training rules.
  return {state:null,credit:credit/10000}
 }
 // One welcome draw shared by the first free case and future promo activation.
 // On a miss the case falls back to the ordinary free pool.
 const welcomeAmounts=Object.freeze([12.5,25])
 function welcome(ticket){
  if(!Number.isInteger(ticket)||ticket<0||ticket>=10)throw new RangeError('Invalid welcome ticket')
  return ticket<4?welcomeAmounts[0]:ticket===4?welcomeAmounts[1]:0
 }
 // Preview only. The server must issue the ticket and atomically mark a
 // shared attempt used for both codes and the first free case, even on a miss.
 function promo(code,used,ticket){
  if(used||!['TYLEN','DROP'].includes(code)||!Number.isInteger(ticket)||ticket<0||ticket>=10)return null
  return {used:true,amount:welcome(ticket)}
 }
 return Object.freeze({deposit,restore,settle,goal,use,best,doubleChance,welcome,welcomeAmounts,promo})
})()
