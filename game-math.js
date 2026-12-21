// The same rules apply to both wallets. No player or session data enters a draw.
const gameMath=(()=>{
 const demoStart=0,returnPercent=99,rtp=returnPercent/100
 const range=2**32,word=new Uint32Array(2)
 function index(n){
  if(!Number.isInteger(n)||n<1||n>range)throw new RangeError('Invalid draw size')
  const limit=range-range%n
  do{crypto.getRandomValues(word)}while(word[0]>=limit)
  return word[0]%n
 }
 function uniform(){
  crypto.getRandomValues(word)
  return ((word[0]>>>5)*2**26+(word[1]>>>6))/2**53
 }
 function pick(weights,u=uniform()){
  let edge=0
  for(let i=0;i<weights.length;i++){
   edge+=weights[i]
   if(u<edge)return i
  }
  return weights.length-1
 }
 function caseOdds(price,values){
  if(!price)return values.map(()=>1/values.length)
  const x=values.map(value=>value/price)
  // Mix normalized groups by their actual mean, keeping every prize reachable.
  const normalize=weights=>{
   const sum=weights.reduce((a,b)=>a+b,0)
   return sum?weights.map(v=>v/sum):weights
  }
  const low=normalize(x.map(v=>v<1?(1.1-v)**3:0))
  const even=normalize(x.map(v=>v===1?1:0))
  const high=normalize(x.map(v=>v>1?v**-4:0))
  const five=normalize(x.map(v=>v>=5?v**-3:0))
  const ten=normalize(x.map(v=>v>=10?v**-3:0))
  const mean=w=>w.reduce((sum,p,i)=>sum+p*x[i],0)
  const tie=even.some(Boolean) ? .04 : 0
  const base=mean(low),budget=rtp-tie-base*(1-tie)
  // Allocate expected value above the low group, not raw probabilities.
  // If every profit is already >=5x, reserve less for the very top prize.
  const share5=five.some(Boolean) ? .32 : 0
  const share10=ten.some(Boolean) ? (x.some(v=>v>1&&v<5) ? .23 : .07) : 0
  const prizes=x.map(()=>0)
  for(const [group,share] of [[high,1-share5-share10],[five,share5],[ten,share10]]){
   if(!share)continue
   const mass=budget*share/(mean(group)-base)
   group.forEach((p,i)=>prizes[i]+=mass*p)
  }
  const win=prizes.reduce((a,b)=>a+b,0)
  if(!low.some(Boolean)||!(win>0&&win<1-tie))throw new Error('Unbalanced case pool at '+price)
  return x.map((_,i)=>low[i]*(1-win-tie)+even[i]*tie+prizes[i])
 }
 function safeChance(mines,hits){
  let p=1
  for(let i=0;i<hits;i++)p*=(25-mines-i)/(25-i)
  return p
 }
 // Multipliers in hundredths. The loss at the stop itself is intentional.
 const cashout=p=>Math.round(returnPercent/p)
 const crash=(u=uniform())=>Math.min(10000,1+Math.floor(returnPercent/(1-u)))
 const upgrade=(stake,price)=>stake*rtp/price
 function stakeRange(price){
  const cents=Math.round(price*100)
  return [Math.ceil(cents*5/returnPercent)/100,Math.floor(cents*75/returnPercent)/100]
 }
 // Calculation only. Both codes consume the same attempt, even on a miss.
 // The server must issue the ticket and atomically persist usage before activation.
 function promo(code,used,ticket){
  if(used||!['TYLEN','DROP'].includes(code)||!Number.isInteger(ticket)||ticket<0||ticket>=5)return null
  return {used:true,amount:ticket===0?2.5*5:0}
 }
 return Object.freeze({demoStart,rtp,index,uniform,pick,caseOdds,safeChance,cashout,crash,upgrade,stakeRange,promo})
})()
