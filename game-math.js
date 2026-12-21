// The same rules apply to both wallets. No player or session data enters a draw.
const gameMath=(()=>{
 const demoStart=5000,returnPercent=99,rtp=returnPercent/100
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
  const low=normalize(x.map(v=>v<1?(1.1-v)**1.5:0))
  const even=normalize(x.map(v=>v===1?1:0))
  const high=normalize(x.map(v=>v>1?v**-4:0))
  const rare=normalize(x.map(v=>v>=5?v**-2:0))
  const mean=w=>w.reduce((sum,p,i)=>sum+p*x[i],0)
  const tail=rare.some(Boolean) ? .035 : 0
  const tie=even.some(Boolean) ? .04 : 0
  const base=mean(low),top=(1-tail)*mean(high)+tail*mean(rare)
  const win=(rtp-tie-base*(1-tie))/(top-base)
  if(!low.some(Boolean)||!(win>0&&win<1-tie))throw new Error('Unbalanced case pool at '+price)
  return x.map((_,i)=>low[i]*(1-win-tie)+even[i]*tie+win*((1-tail)*high[i]+tail*rare[i]))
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
