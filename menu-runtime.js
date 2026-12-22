// Keep at most three inactive menu fragments. Never store a live game, wallet,
// scroll observer, picker, or a long list of gifts in the navigation cache.
const menuPages=new Map()
let menuStamp=null
function menuKey(){
 if(game||currentCase!==null)return null
 if(tab===0)return [demoMode,!!rocketGame.pending(),...['fishing','mines','crossing','blackjack','pilot'].map(k=>!!demoAccount[k])].join()
 if(tab===1)return caseFilter+serializeCases()
 if(tab===4)return demoMode+'-'+referralCount()
 if(tab===3&&account().kept.length<=40){
  return JSON.stringify([demoMode,favorite,reverse,account().kept.map(item=>[item.id,!!item.starred])])
 }
 return null
}
function leaveMenu(){
 const list=main.querySelector('.category-list')
 list?.dispose?.()
 if(document.hidden||menuStamp===null||game||currentCase!==null)return
 const root=tab===1?main.querySelector('.case-grid'):main
 if(!root||root.querySelector('[inert],.held'))return
 // Only the grid is reusable for cases. The category bar owns gesture state.
 const key=tab===1?menuKey():menuStamp
 if(tab===3&&key!==menuKey())return
 const content=document.createDocumentFragment()
 content.append(...root.childNodes)
 menuPages.set(tab,{key,content})
}
function takeMenu(navigating){
 menuStamp=menuKey()
 const old=menuPages.get(tab)
 menuPages.delete(tab)
 while(menuPages.size>(game?1:3))menuPages.delete(menuPages.keys().next().value)
 return navigating&&menuStamp!==null&&old?.key===menuStamp?old.content:null
}

function decodeMenuImage(img){
 if(img?.decode&&img.getAttribute('src')&&!img.complete)img.decode().catch(()=>{})
}
// Predict only the first row after an explicit pointer gesture. Reuse the
// browser's original image resource, without a second copy of the bitmap.
const warmCovers=new Map()
function prepareMenu(e){
 if(!e.isPrimary||e.button!==0||document.hidden||navigator.connection?.saveData)return
 const button=e.target.closest('nav button[data-act]')
 if(!button)return
 const route=Number(button.dataset.act.split(':')[1])
 if(route===tab&&!game&&currentCase===null)return
 const count=Math.min(4,menuColumns())
 let urls=[]
 if(route===1){
  const matches=caseFilters.find(([id])=>id===caseFilter)[2]
  urls=caseList.filter(matches).slice(0,count).map(c=>c.image)
 }else if(route===3&&account().kept.length<=inventoryWindowLimit){
  for(const id of inventoryOrder().slice(0,count)){
   const item=gifts[account().kept[id].id]
   if(item.file||item.poster)urls.push('case-gifts/'+(item.file||item.poster))
  }
 }else if(route===0)urls=['offers-arctic.webp?v=glow123','arctic-fishing.webp','arctic-rocket.webp?v=waves122']
 for(const src of urls){
  if(warmCovers.has(src))continue
  const img=new Image()
  img.decoding='async'
  img.src=src
  img.decode?.().catch(()=>{})
  warmCovers.set(src,img)
  if(warmCovers.size>4)warmCovers.delete(warmCovers.keys().next().value)
 }
}
function trimMenu(){
 menuPages.clear()
 warmCovers.clear()
 releaseCatalog(true)
}
document.addEventListener('pointerdown',prepareMenu,{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)trimMenu()})
window.addEventListener('pagehide',trimMenu)
