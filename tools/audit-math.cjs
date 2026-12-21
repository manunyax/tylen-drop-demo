// Run from either the source or published checkout with Node 20+. No network.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8').replace(/\r/g,'')
const math=Function(read('game-math.js')+'\nreturn gameMath')()
const bonusesApi=Function(read('bonus-rules.js')+'\nreturn bonusRules')()
const close=(a,b,tol=1e-10)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
const pct=n=>Number((n*100).toFixed(5))
const sum=a=>a.reduce((x,y)=>x+y,0)
assert.equal(math.demoStart,0)
assert.equal(math.rtp,1)
for(const name of ['TYLEN','DROP']){
 const attempts=Array.from({length:10},(_,i)=>bonusesApi.promo(name,false,i))
 assert.deepEqual(attempts.map(r=>r.amount),[12.5,12.5,12.5,12.5,25,0,0,0,0,0])
 for(const r of attempts)for(const next of ['TYLEN','DROP'])assert.equal(bonusesApi.promo(next,r.used,0),null)
 for(const i of [-1,10,1.4,undefined])assert.equal(bonusesApi.promo(name,false,i),null)
}
assert.equal(bonusesApi.promo('INVALID',false,0),null)
console.log('Promo: 5/10 large prizes, shared attempt consumed on all outcomes')

// Read the same pool registration code as the client, including catalog replacements.
const app=read('app.js')
function part(a,b){
 const start=app.indexOf(a),end=app.indexOf(b,start)
 assert(start>=0&&end>start,'missing '+a)
 return app.slice(start,end)
}
const caseMath={...math}
const {caseList,demoValues,targets,dailyCase,firstCase,drawPrize}=Function('gameMath','bonusRules',[
 read('catalog.js'),read('collection-floors.js'),read('model-floors.js'),
 app.match(/^const names=.*$/m)[0],
 part('const caseList=','// Decode the original'),
 part('const demoValues=','const compareTargets='),
 'return {caseList,demoValues,targets:collectionIds.concat(modelIds),dailyCase,firstCase,drawPrize}'
].join('\n;\n'))(caseMath,bonusesApi)
assert.equal(caseList.length,23)
const welcomeTickets=Array.from({length:10},(_,i)=>bonusesApi.welcome(i))
assert.deepEqual(welcomeTickets,[12.5,12.5,12.5,12.5,25,0,0,0,0,0])
assert.deepEqual(firstCase.pool.map(id=>demoValues[id]),[0,1,2,3,7,7,8,8,12.5,25])
const expectedWelcome=sum(welcomeTickets)/10+.5*sum(dailyCase.pool.map(id=>demoValues[id]))/dailyCase.pool.length
close(expectedWelcome,9.75)
for(const [ticket,award] of welcomeTickets.entries()){
 caseMath.index=n=>{assert.equal(n,10);return ticket}
 caseMath.pick=weights=>{assert.equal(weights,dailyCase.odds);return 1}
 assert.equal(demoValues[drawPrize(firstCase)],award||1)
 assert.equal(demoValues[drawPrize(dailyCase)],1)
}
Object.assign(caseMath,math)
for(const bad of [10,-1,1.5,NaN])assert.throws(()=>bonusesApi.welcome(bad))
const {deposit,settle,restore,use,goal,best,doubleChance}=bonusesApi
const unexpected=()=>assert.fail('Unexpected comeback draw')
const resume=s=>restore(JSON.parse(JSON.stringify(s))).state
for(let ticket=0;ticket<5;ticket++){
 const s=deposit(null,20)
 settle(s,14.99,0,unexpected)
 settle(s,5,10,unexpected)
 settle(s,5,0,unexpected)
 settle(s,.01,0,n=>{assert.equal(n,5);return ticket})
 assert.equal(s.left,ticket<4?5:0)
 const saved=resume(s)
 if(ticket===4){
  assert(!use(saved))
  settle(saved,4,0,unexpected)
  assert.equal(saved.last,'miss')
  continue
 }
 assert.equal(goal(saved),20)
 assert(use(saved))
 settle(saved,5,10,unexpected)
 assert.equal(saved.left,4)
 assert(use(saved))
 settle(saved,10,20,unexpected)
 assert.equal(saved.last,'recovered')
 assert(!use(saved))
 settle(saved,19,0,unexpected)
}
const once=deposit(null,20)
settle(once,19,0,()=>2)
for(let i=0;i<5;i++){
 assert(use(once))
 assert.equal(resume(once).left,4-i)
 settle(once,1,1,unexpected)
}
assert(!use(once))
assert.equal(once.last,'finished')
const fifo=deposit(deposit(null,10),1000)
settle(fifo,960,0,()=>0)
assert.deepEqual(fifo.pending,[10000000])
assert.equal(fifo.net,9500000)
assert.equal(goal(fifo),500)
assert(use(fifo))
settle(fifo,50,500,unexpected)
assert.equal(fifo.last,'recovered')
assert(!use(fifo))
const wiped=deposit(null,20)
settle(wiped,20,0,unexpected)
assert(!use(wiped))
assert.equal(wiped.last,'empty')
const old=restore({pending:[200000],net:190000,series:[{credit:190000,opened:[0,1]}]})
assert.equal(old.credit,13.3)
assert.equal(old.state,null)
assert(!restore(old.state))
assert(!restore({version:2,pending:[200000],net:149999,left:6,last:'active'}))
assert(!restore({pending:[0],net:0,series:[]}))
assert.equal(best(()=>1,x=>x,false),1)
for(const c of caseList){
 const values=c.pool.map(id=>demoValues[id])
 const samples=[values.indexOf(Math.min(...values)),values.indexOf(Math.max(...values))]
 caseMath.pick=()=>samples.shift()
 const gift=drawPrize(c,true)
 assert.equal(demoValues[gift],c.price?Math.max(...values):Math.min(...values))
 assert.equal(samples.length,c.price?0:1)
}
Object.assign(caseMath,math)
for(const p of [0,.05,.099,.495,.75,.9,1])close(doubleChance(p),1-(1-p)**2)
const p2=math.rtp/2,q2=doubleChance(p2)
for(const [start,n,expected] of [[5,2,.5],[1,5,.19609375]]){
 const total=.8*q2**n+.2*p2**n
 close(total,expected)
 console.log('Rocket demo to >=20 from',start,'base, active, with activation (%)',pct(p2**n),pct(q2**n),pct(total))
}
console.log('Welcome: 5/10 large prizes, EV',expectedWelcome,'Comeback: 4/5 once, goal, queue, expiry, migration and reload passed')
console.log('Case | cost | profit % | >=5 % | >=10 % | >=20 %')
for(const c of caseList){
 const values=c.pool.map(id=>demoValues[id])
 close(sum(c.odds),1)
 assert.equal(new Set(c.pool).size,c.pool.length)
 let edge=0
 c.odds.forEach((p,i)=>{
  assert(p>0&&Number.isFinite(values[i]))
  assert.equal(math.pick(c.odds,edge+p/2),i)
  edge+=p
 })
 const ev=sum(values.map((v,i)=>v*c.odds[i]))
 if(!c.price){
  assert.equal(c.style,'free')
  c.odds.forEach(p=>close(p,1/values.length))
  console.log('Free EV',ev)
  continue
 }
 close(ev/c.price,math.rtp)
 for(const t of [5,10,20])assert(values.includes(Math.round(c.price*t*100)/100))
 const prob=test=>pct(sum(c.odds.filter((p,i)=>test(values[i]))))
 console.log([c.title,c.price,prob(v=>v>c.price),prob(v=>v>=5*c.price),prob(v=>v>=10*c.price),prob(v=>v>=20*c.price)].join(' | '))
}
for(const id of targets){
 const price=demoValues[id]
 assert(price>0&&Number.isInteger(price))
 const [lo,hi]=math.stakeRange(price)
 assert(math.upgrade(lo,price)>=.05-1e-12&&math.upgrade(hi,price)<=.75+1e-12)
 assert(math.upgrade(lo-.01,price)<.05&&math.upgrade(hi+.01,price)>.75)
 for(const stake of [lo,hi])close(math.upgrade(stake,price)*price/stake,math.rtp)
}
console.log('Upgrade',targets.length,'targets; x5, x10, x20',pct(math.upgrade(1,5)),pct(math.upgrade(1,10)),pct(math.upgrade(1,20)))
for(let k=101;k<=9999;k++){
 const boundary=1-100/k
 assert(math.crash(boundary-1e-10)<=k&&math.crash(boundary+1e-10)>k)
}
assert.equal(math.crash(0),101)
assert.equal(math.crash(1-Number.EPSILON),10000)

// Independent deterministic test stream. Production draws use Web Crypto.
function stream(seed){
 return n=>{
  seed=(seed+0x6d2b79f5)|0
  let t=Math.imul(seed^(seed>>>15),1|seed)
  t^=t+Math.imul(t^(t>>>7),61|t)
  return Math.floor(((t^(t>>>14))>>>0)/2**32*n)
 }
}
// Inject only test dependencies and expose private calculations in memory.
function game(file,factory,fields,seed=216){
 const src=read(file+'.js').replace(' return {view,',' return {'+fields+',view,')
 const wallet={balance:5000},rules={...math,index:stream(seed)}
 const create=Function('gameMath','demoAccount','matchMedia',src+'\nreturn create'+factory+'Game')(rules,wallet,()=>({matches:false}))
 return create(wallet)
}
function pathStats(name,steps,chance,pay){
 let prob=1,lo=1,hi=0
 const hits={}
 for(let k=1;k<=steps;k++){
  prob*=chance(k-1)
  const x=pay(k),rtp=x*prob
  close(rtp,1,.00500001)
  lo=Math.min(lo,rtp)
  hi=Math.max(hi,rtp)
  for(const n of [5,10,20])if(x>=n&&!hits[n])hits[n]=[k,pct(prob),x]
 }
 console.log(name,'RTP',pct(lo),pct(hi),'first 5/10/20 [steps, %, payout]',JSON.stringify(hits))
}
const ice=game('mines','Mines','presets,payout')
for(const m of ice.presets)pathStats('Mines '+m,25-m,i=>(25-m-i)/(25-i),k=>ice.payout(1,m,k))
const seal=game('seal-game','Seal','levels,chance,payout')
seal.levels.forEach((l,id)=>pathStats(l.name,l.length,i=>seal.chance(id,i)/100,k=>seal.payout(1,id,k)))
assert(seal.validHistory({level:0,total:12,steps:1,cost:1,payout:1.11}))
assert(seal.validHistory({math:2,level:0,total:12,steps:1,cost:1,payout:1.10}))
assert(seal.validHistory({math:2,level:2,total:10,steps:1,cost:1,payout:1.46}))
assert(seal.validHistory({math:3,level:2,total:10,steps:1,cost:1,payout:1.41}))
for(const [id,step] of [10,6,4].entries()){
 const end=[12,8,5][id]
 assert(seal.payout(1,id,step)>=5&&seal.payout(1,id,end)>=10)
 for(let i=1;i<seal.levels[id].length;i++)assert(seal.chance(id,i)<seal.chance(id,i-1))
}

function stats(label,dist){
 const prob=fn=>sum([...dist].filter(([x])=>fn(x)).map(([,p])=>p))
 close(prob(()=>true),1,1e-8)
 const ev=sum([...dist].map(([x,p])=>p*x))
 console.log(label,'RTP, profit, tie, >=5, >=10, >=20 (%)',...[ev,prob(x=>x>1),prob(x=>x===1),prob(x=>x>=5),prob(x=>x>=10),prob(x=>x>=20)].map(pct))
 return ev
}
const add=(d,x,p)=>d.set(x,(d.get(x)||0)+p)
const lake=game('fishing','Fishing','catches,scale,pick,draw,duck,pack,extra,version,rate,payout,cost')
const {catches,scale,duck,pack,extra,version}=lake
for(const key of ['single','bonus'])assert.equal(sum(catches.map(c=>c[key])),scale)
assert.equal(lake.cost(200,pack),2000)
assert.equal(lake.cost(5,pack),75)
const single=new Map()
for(let i=0;i<scale;i++){
 const id=lake.pick(1,0,i)
 assert.notEqual(id,duck)
 add(single,lake.payout({bet:1,items:[id],version,count:1}),1/scale)
}
close(stats('Fishing single',single),1)
// One draw per stratum. Before cent rounding the order of factors is immaterial.
function series(n){
 let dist=new Map([[1,1]])
 for(let i=0;i<n;i++){
  const counts=new Map(),next=new Map()
  for(let roll=0;roll<scale;roll++)add(counts,lake.pick(n,i,roll),1)
  for(const [x,p] of dist)for(const [id,count] of counts){
   if(id===duck){
    assert(n===pack&&i===pack-1)
    close(count/scale,.30)
    for(const [factor,q] of series(extra))add(next,x*factor,p*q*count/scale)
   }else add(next,x*lake.rate(id,version)/10,p*count/scale)
  }
  dist=next
 }
 return dist
}
close(stats('Bonus, unrounded',series(pack)),1,.001)
const samples=300000
const bonuses=[1,5,200].map(bet=>({bet,dist:new Map()}))
for(let i=0;i<samples;i++){
 const items=lake.draw(pack)
 if(items.includes(duck))items.push(...lake.draw(extra))
 assert([15,20].includes(items.length)&&!items.includes(duck,pack))
 for(const {bet,dist} of bonuses){
  const x=lake.payout({bet,version,count:pack,items})/lake.cost(bet,pack)
  add(dist,x,1/samples)
 }
}
for(const {bet,dist} of bonuses)close(stats('Bonus '+lake.cost(bet,pack),dist),1,.014)

const pilot=Function('gameMath',read('pilot-flight.js')+'\nreturn pilotFlight')(math)
const flights=new Map(),seeds=new Set()
for(let i=0;i<pilot.courseCount;i++){
 const seed=pilot.courseSeed(i)
 seeds.add(seed)
 const plan=pilot.plan(seed)
 assert(plan.end>0&&plan.x>=1&&plan.x<=5000)
 add(flights,plan.water?0:plan.x/100,1/pilot.courseCount)
}
assert.equal(seeds.size,pilot.courseCount)
close(stats('Pilot '+seeds.size,flights),1,.001)

// One deck, S17, no split or insurance. Use only visible cards for decisions.
const bj=game('blackjack','Blackjack','value,total,draw,natural,payment',19216)
function move(cards,d){
 const v=bj.total(cards),soft=v!==sum(cards.map(bj.value))
 if(cards.length===2){
  if(!soft&&(v===11||v===10&&d>=2&&d<=9||v===9&&d>=2&&d<=6))return 'double'
  if(soft&&v>=13&&v<=18&&d<=6&&d>=(v<=16?4:3))return 'double'
 }
 if(soft)return v>=19||v===18&&d>=2&&d<=8?'stand':'hit'
 return v>=17||v>=13&&d>=2&&d<=6||v===12&&d>=4&&d<=6?'stand':'hit'
}
const hands=2000000,deck=Array.from({length:52},(_,i)=>i)
let paid=0,risk=0,wins=0,ties=0
for(let i=0;i<hands;i++){
 const hand={cards:[],bet:1},s={hands:[hand],dealer:[],deck:deck.slice()}
 for(let j=0;j<2;j++){hand.cards.push(bj.draw(s));s.dealer.push(bj.draw(s))}
 if(!bj.natural(s.dealer)&&!bj.natural(hand.cards)){
  while(bj.total(hand.cards)<21){
   const decision=move(hand.cards,bj.value(s.dealer[0]))
   if(decision==='stand')break
   hand.cards.push(bj.draw(s))
   if(decision==='double'){hand.bet=2;break}
  }
  if(bj.total(hand.cards)<=21)while(bj.total(s.dealer)<17)s.dealer.push(bj.draw(s))
 }
 const payout=bj.payment(s)
 paid+=payout
 risk+=hand.bet
 wins+=payout>hand.bet
 ties+=payout===hand.bet
}
console.log('Blackjack hands, risk, payout, RTP, profit %, tie %',hands,risk,paid,pct(paid/risk),pct(wins/hands),pct(ties/hands))
close(paid/risk,1,.01)

// Absorbing walk, 5000 start, 1000 per round, automatic x2, no further deposits.
function session(goal,rounds){
 const top=5*goal,p=.5
 let funds=Array(top+1).fill(0)
 funds[5]=1
 for(let r=0;r<rounds;r++){
  const next=Array(top+1).fill(0)
  next[0]=funds[0]
  next[top]=funds[top]
  for(let j=1;j<top;j++){next[j+1]+=funds[j]*p;next[j-1]+=funds[j]*(1-p)}
  funds=next
 }
 close(sum(funds),1)
 return pct(funds[top])
}
for(const goal of [5,10,20])console.log('Balance x'+goal,'100/500 rounds (%)',session(goal,100),session(goal,500))

// First passage from 20 GRAM in at most 50 independent rounds, fixed stake 5.
// Stop below the next stake. Continue after the first goal to measure all three thresholds.
function goals(label,dist,training=false){
 const trials=200000,roll=stream(98213)
 let edge=0,five=0,ten=0,twenty=0,short=0
 const bins=[...dist].map(([ratio,p])=>[edge+=p,Math.round(500*ratio)-500])
 close(edge,1,1e-8)
 function draw(){
   const u=roll(2**32)/2**32
   let lo=0,hi=bins.length-1
   while(lo<hi){
    const mid=(lo+hi)>>1
    if(u<bins[mid][0])hi=mid
    else lo=mid+1
   }
   return bins[lo][1]
 }
 for(let i=0;i<trials;i++){
  let amount=2000,peak=amount
  const state=training?deposit(null,20):null
  for(let turn=0;turn<50&&amount>=500&&amount<40000;turn++){
   const delta=best(draw,x=>x,use(state))
   amount+=delta
   settle(state,5,(delta+500)/100,roll)
   if(amount>peak)peak=amount
  }
  five+=peak>=10000
  ten+=peak>=20000
  twenty+=peak>=40000
  short+=amount<500
 }
 console.log(training?'Training':'20 GRAM / 50 rounds',label,'>=100, >=200, >=400, below stake (%)',...[five,ten,twenty,short].map(x=>pct(x/trials)))
}
goals('Fishing',single)
goals('Pilot',flights)
goals('Fishing',single,true)
goals('Pilot',flights,true)
for(const c of caseList.filter(c=>c.price===5)){
 const dist=new Map()
 c.pool.forEach((id,i)=>add(dist,demoValues[id]/c.price,c.odds[i]))
 goals(c.title,dist)
 goals(c.title,dist,true)
}
console.log('All math checks passed')
