// Standalone credits only. Never feed player state into a paid game's draw.
const bonusRules=(()=>{
 const units=amount=>Math.round(amount*10000)
 const valid=n=>Number.isSafeInteger(n)&&n>0
 // Each deposit is accounted for once. Amounts in pending are ten-thousandths.
 function deposit(previous,amount){
  const principal=units(amount)
  if(!valid(principal))throw new RangeError('Invalid deposit')
  return {
   pending:[...(previous?.pending??[]),principal],
   net:previous?.net??0,
   series:previous?.series??[],
   last:previous?.last??null
  }
 }
 function restore(state){
  if(!state||!Array.isArray(state.pending)||!state.pending.every(valid)||!Number.isSafeInteger(state.net))return
  const {pending,net,last,series}=state
  if(pending.length?net>=threshold(pending[0]):net!==0)return
  if(!Array.isArray(series)||!series.every(s=>valid(s?.credit)&&s.credit>=10&&Array.isArray(s.opened)&&
    s.opened.length<4&&s.opened.every(cell)&&new Set(s.opened).size===s.opened.length))return
  if(last!==null&&(!last||!valid(last.at)||!valid(last.count)||!Number.isSafeInteger(last.wins)||
   last.wins<0||last.wins>last.count||!Number.isSafeInteger(last.credit)||last.credit<0))return
  return {pending,net,last,series}
 }
 // Trigger at 5% or less remaining, even when the last round skips over 5%.
 const threshold=principal=>principal-Math.floor(principal/20)
 // A win reserves four free awards. Only collecting them can change the wallet.
 // Cover losses up to 20 GRAM or half the deposit, whichever is larger.
 const limit=principal=>Math.max(units(20),Math.floor(principal/2))
 function settle(state,cost,value,draw,at){
  if(!state?.pending.length)return 0
  const delta=units(cost)-units(value)
  if(!Number.isSafeInteger(delta))return 0
  let net=state.net+delta,count=0,credit=0
  const awards=[]
  while(count<state.pending.length){
   const principal=state.pending[count]
   if(net<threshold(principal))break
   const loss=Math.min(net,principal)
   net-=loss
   count++
   if(draw(5)<4){
    const award=Math.min(loss,limit(principal))
    awards.push({credit:award,opened:[]})
    credit+=award
   }
  }
  if(count){
   state.pending.splice(0,count)
   state.series.push(...awards)
   state.last={at,count,wins:awards.length,credit}
  }
  state.net=state.pending.length?net:0
  return credit/10000
 }
 // The order of ice tiles is cosmetic. Cumulative shares avoid rounding drift.
 const cell=n=>Number.isInteger(n)&&n>=0&&n<4
 function remainingUnits(series){
  if(!series)return 0
  const paid=[0,1,3,6,10][series.opened.length]
  // Split before multiplying so large integer balances stay in the safe range.
  return series.credit-Math.floor(series.credit/10)*paid-Math.floor(series.credit%10*paid/10)
 }
 const remaining=series=>remainingUnits(series)/10000
 function collect(state,choice){
  const series=state?.series[0]
  if(!series)return 0
  const before=remainingUnits(series)
  if(choice==='all'){
   state.series.shift()
   return before/10000
  }
  if(!cell(choice)||series.opened.includes(choice))return 0
  series.opened.push(choice)
  const after=remainingUnits(series)
  if(!after)state.series.shift()
  return (before-after)/10000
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
 return Object.freeze({deposit,restore,settle,remaining,collect,welcome,welcomeAmounts,promo})
})()
