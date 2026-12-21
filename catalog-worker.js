// Shared by the worker and the synchronous fallback in restricted WebViews.
function catalogMatcher(query,priceOf,labelOf){
 const amount=query.replace(/\s/g,'').replaceAll(',','.')
 if(/^\d+(?:\.\d*)?$/.test(amount)){
  const price=Number(amount)
  return id=>priceOf(id)===price
 }
 const range=amount.match(/^(\d+)[-–](\d*)$/)
 if(range){
  const low=Number(range[1]),high=range[2]?Number(range[2]):Infinity
  return id=>priceOf(id)>=low&&priceOf(id)<=high
 }
 const term=query.replaceAll('’',"'")
 return id=>labelOf(id).includes(term)
}
function catalogLabel(group,model,name){
 return (group+' '+model+' '+name).toLowerCase().replaceAll('’',"'")
}

if(typeof document==='undefined'){
 const labels=[],prices=[]
 let order
 self.onmessage=({data})=>{
  if(data.ids){
   const {ids,values,names}=data
   order=ids.sort((a,b)=>values[a]-values[b]||names[a].localeCompare(names[b]))
   self.postMessage({order})
   for(const id of order){
    prices[id]=values[id]
    const name=names[id],split=name.indexOf(' · ')
    labels[id]=catalogLabel(name.slice(0,split),name.slice(split+3),name)
   }
   return
  }
  const matches=catalogMatcher(data.query,id=>prices[id],id=>labels[id])
  const allowed=data.allowed&&new Set(data.allowed)
  const result=order.filter(id=>(!allowed||allowed.has(id))&&matches(id))
  if(data.desc)result.reverse()
  self.postMessage({job:data.job,result})
 }
}
