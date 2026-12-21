// Shared base distributions. An optional demo exercise is handled separately.
const gameMath=(()=>{
 const demoStart=0,returnPercent=100,rtp=returnPercent/100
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
 function caseOdds(price,values,style){
  if(!price)return values.map(()=>1/values.length)
  const x=values.map(value=>value/price)
  // Mix normalized groups by their actual mean, keeping every prize reachable.
  const normalize=weights=>{
   const sum=weights.reduce((a,b)=>a+b,0)
   return sum?weights.map(v=>v/sum):weights
  }
  const starter=style==='poor'
  const low=normalize(x.map(v=>v<1?(1.1-v)**(starter?4:6):0))
  const even=normalize(x.map(v=>v===1?1:0))
  const high=normalize(x.map(v=>v>1?v**(starter?-6:-8):0))
  const tier=t=>normalize(x.map(v=>v>=t?v**-8:0))
  const five=tier(5),ten=tier(10),twenty=tier(20)
  const mean=w=>w.reduce((sum,p,i)=>sum+p*x[i],0)
  const tie=even.some(Boolean) ? .04 : 0
  const base=mean(low),budget=rtp-tie-base*(1-tie)
  // Fixed catalog profiles, independent of wallet, player and past results.
  // Shares split the expected value above the low group, not raw probabilities.
  const [a,b,c]=starter?[.245,.28,.04]:['demon','farm'].includes(style)?[.25,.15,.04]:[.20,.34,.06]
  const share5=five.some(Boolean)?a:0,share10=ten.some(Boolean)?b:0,share20=twenty.some(Boolean)?c:0
  const prizes=x.map(()=>0)
  for(const [group,share] of [[high,1-share5-share10-share20],[five,share5],[ten,share10],[twenty,share20]]){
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
 return Object.freeze({demoStart,rtp,index,uniform,pick,caseOdds,safeChance,cashout,crash,upgrade,stakeRange})
})()
