// Large inventories keep their full logical order, but only mount nearby rows.
// Row heights vary with gift names. Measure visited rows and estimate the rest.
function virtualInventory(grid,ids,initialScroll){
 const buffer=3
 let columns,rows,gap,estimate,width,heights,offsets,start,end,raf,lastY
 let stopped=false
 function layout(){
  const style=getComputedStyle(grid)
  width=grid.clientWidth
  columns=menuColumns()
  rows=Math.ceil(ids.length/columns)
  gap=parseFloat(style.rowGap)||0
  heights=new Float64Array(rows)
  offsets=new Float64Array(rows+1)
  start=end=0
  estimate=grid.firstElementChild.offsetHeight+gap
  indexRows()
 }
 function indexRows(){
  for(let i=0;i<rows;i++)offsets[i+1]=offsets[i]+(heights[i]||estimate)
 }
 function rowAt(y){
  let low=0,high=rows
  while(low+1<high){
   const mid=(low+high)>>1
   if(offsets[mid]<=y)low=mid
   else high=mid
  }
  return low
 }
 function pad(){
  grid.style.paddingTop=offsets[start]+'px'
  grid.style.paddingBottom=(offsets[rows]-offsets[end])+'px'
 }
 function fill(from,to){
  start=from
  end=to
  const first=from*columns,last=Math.min(ids.length,to*columns)
  const mounted=new Map()
  for(const card of Array.from(grid.children)){
   const index=Number(card.dataset.copy)
   mounted.set(index,card)
  }
  // Keep the nodes shared with the last viewport, including their decoded images.
  const keep=new Set(ids.slice(first,last))
  for(const [index,card] of mounted)if(!keep.has(index)){
   releaseCovers(card)
   card.remove()
  }
  let next=grid.firstElementChild
  for(let i=first;i<last;i++){
   const id=ids[i]
   let card=mounted.get(id)
   if(!card){
    const html=inventoryTile(id,false)
    if(next)next.insertAdjacentHTML('beforebegin',html)
    else grid.insertAdjacentHTML('beforeend',html)
    card=next?next.previousElementSibling:grid.lastElementChild
    decodeMenuImage(card.querySelector('img.art'))
   }
   card.setAttribute('role','listitem')
   card.setAttribute('aria-posinset',i+1)
   card.setAttribute('aria-setsize',ids.length)
   next=card.nextElementSibling
  }
  grid.firstSlot=first
  pad()
 }
 function update(position){
  raf=null
  if(stopped||!grid.isConnected||grid.inert)return
  const resized=width!==grid.clientWidth||columns!==menuColumns()
  const anchor=resized?rowAt(Math.max(0,-grid.getBoundingClientRect().top))*columns:0
  if(resized)layout()
  const top=grid.getBoundingClientRect().top+scrollY
  const y=resized&&anchor?offsets[Math.floor(anchor/columns)]:Math.max(0,(position??scrollY)-top)
  const firstVisible=rowAt(y),oldTop=offsets[firstVisible]
  const from=Math.max(0,firstVisible-buffer)
  const to=Math.min(rows,rowAt(y+innerHeight)+buffer+1)
  const changed=from!==start||to!==end
  if(changed)fill(from,to)
  let dirty=false
  for(let r=start;r<end;r++){
   const h=grid.children[(r-start)*columns].offsetHeight+gap
   if(h!==heights[r]&&h>gap){heights[r]=h;dirty=true}
  }
  if(dirty){indexRows();pad()}
  // Keep the first visible gift stable when a newly measured row above it
  // has wrapped text, or when rotation changes the number of columns.
  const shift=offsets[firstVisible]-oldTop
  if(resized&&anchor)scrollTo(0,top+y+shift)
  else if(position>0||shift)scrollTo(0,(position??scrollY)+shift)
  lastY=scrollY
  if(changed)trackGlass()
 }
 const schedule=()=>{if(!raf&&!stopped)raf=requestAnimationFrame(()=>update())}
 function scroll(){
  // A scrollbar jump can move beyond the buffer in a single frame.
  if(Math.abs(scrollY-lastY)<estimate*2)return schedule()
  cancelAnimationFrame(raf)
  update()
 }
 layout()
 update(initialScroll)
 const observer=new ResizeObserver(schedule)
 observer.observe(grid)
 window.addEventListener('scroll',scroll,{passive:true})
 window.addEventListener('resize',schedule)
 return ()=>{
  stopped=true
  cancelAnimationFrame(raf)
  observer.disconnect()
  window.removeEventListener('scroll',scroll)
  window.removeEventListener('resize',schedule)
 }
}
