const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const tabs=['Игры','Кейсы','Апгрейд','Инвентарь']
const icons=[
 'M7 5H17Q21 5 22 13L23 18Q22 23 16 17H8Q2 23 1 18L2 13Q3 5 7 5Z M6 9V11H4V13H6V15H8V13H10V11H8V9Z M15 10a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0 M17 14a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0',
 'M6 7C1 1 9 -2 12 5C15 -2 23 1 18 7H22V11H13V7H11V11H2V7Z M7 4Q6 6 10 6Q9 3 7 4 M17 4Q15 3 14 6Q18 6 17 4 M3 12.5H11V22H5Q3 22 3 20Z M13 12.5H21V20Q21 22 19 22H13Z',
 'M2 10L12 2L22 10L19 13L12 7.5L5 13Z M2 19L12 11L22 19L19 22L12 16.5L5 22Z',
 'M8 5Q8 0 12 0Q16 0 16 5Q21 6 21 12V20Q21 23 18 23H6Q3 23 3 20V12Q3 6 8 5 M10 5H14Q14 2 12 2Q10 2 10 5 M7 20H9V16H15V20H17V14H7Z M10 9H14V11H10Z'
]
const names=['Plush Pepe','Durov’s Cap','Heart Locket','Diamond Ring']
const games=['Rocket','Mines','Рыбалка']
let tab=0,tg,selected=[null,null],favorite=false,reverse=false,fast=false,byBalance=false,mult=0
let stars=new Set()
try{stars=new Set(JSON.parse(localStorage.tylenStars||'[]'))}catch{}
const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>'
const art=i=>'<span class="art" style="--x:'+(i%2?89:12)+'%;--y:'+(i<2?24:56.2)+'%"></span>'
const note='<div class="note">Демоверсия · без реальных операций</div>'
function backState(){if(tg?.isVersionAtLeast('6.1'))tg.BackButton[dialog.open||tab?'show':'hide']()}
function popup(title,body=''){dialog.querySelector('article').innerHTML='<h2>'+title+'</h2>'+body;dialog.showModal();backState()}
function go(i){tab=i;dialog.close();render();scrollTo(0,0)}
function render(){
 const bar=$('nav')
 bar.style.setProperty('--pos',Math.min(3,tab)*100+'%')
 bar.classList.toggle('away',tab===4)
 if(!bar.children.length)bar.innerHTML=tabs.map((name,i)=>btn('tab:'+i,'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'+name)).join('')
 bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
 bar.children[tab]?.setAttribute('aria-current','page')
 main.innerHTML=[home,()=>'',upgrade,inventory,profile][tab]()
 const user=tg?.initDataUnsafe?.user
 const label=user?.username?'@'+user.username:user?.first_name||'@polar_guest'
 if(tab===4)$('#user').textContent=label
 $('#account').classList.toggle('selected',tab===4)
 document.querySelectorAll('.portrait').forEach(el=>{
   const fallback=()=>{el.textContent=Array.from(user?.first_name||user?.username||'')[0]?.toUpperCase()||''}
   fallback()
   if(user?.photo_url?.startsWith('https://')){
     const img=new Image()
     img.alt=''
     img.referrerPolicy='no-referrer'
     img.onerror=fallback
     el.replaceChildren(img)
     img.src=user.photo_url
   }
 })
 backState()
}
function home(){return '<h1>Соло-игры</h1><div class="grid">'+games.map((g,i)=>'<button aria-label="'+g+'" class="game g'+i+'" data-act="game:'+i+'"></button>').join('')+'</div>'+note}
function tiles(ids,action){return '<div class="grid">'+ids.map(i=>'<div class="tile">'+btn(action+':'+i,art(i)+names[i])+(action==='item'?'<button aria-label="Избранное" aria-pressed="'+stars.has(i)+'" data-act="star:'+i+'" class="heart">'+(stars.has(i)?'♥':'♡')+'</button>':'')+'</div>').join('')+'</div>'}
function inventory(){
 let ids=[0,1,2,3].filter(i=>!favorite||stars.has(i))
 if(reverse)ids.reverse()
 return '<h1>Инвентарь <small>'+ids.length+'</small></h1><div class="row filters">'+btn('all','Все',favorite?'':'on')+btn('fav','♡ Избранное',favorite?'on':'')+btn('sort',reverse?'Старые ↑':'Новые ↓')+'</div>'+(ids.length?tiles(ids,'item'):'<p>Нажми ♡ на подарке, чтобы добавить его сюда.</p>')+note
}
function upgrade(){
 return '<div class="dial" role="img" aria-label="Демонстрация, шанс не рассчитан"></div><div class="grid">'+selected.map((id,i)=>btn('pick:'+i,byBalance&&!i?'Баланс · 0.00':id===null?(i?'⇈ Выбери цель':'＋ Выбери подарок'):art(id)+names[id],'pick')).join('')+'</div><button class="primary" disabled>Улучшить</button><div class="row filters">'+btn('gifts','Подарки',byBalance?'':'on')+btn('balance','Баланс',byBalance?'on':'')+'</div><div class="row">'+[1.5,2,3,4,5].map(x=>btn('multi:'+x,'×'+x,mult===x?'on':'')).join('')+'</div><div class="row filters"><button disabled>Демо-режим</button>'+btn('fast','Быстро '+(fast?'●':'○'),fast?'on':'')+'</div>'+note+'<h2>Цель апгрейда</h2>'+tiles([0,1,2,3].filter(i=>byBalance||selected[0]!==i),'target')
}
function profile(){return '<h1>Профиль</h1><section class="panel center hero"><span class="portrait"></span><h2 id="user"></h2><div class="row"><div>0.00<br><small>Общий объём</small></div><div>0.00<br><small>Лучший выигрыш</small></div></div></section><div class="row">'+btn('tab:3','Инвентарь · 4')+btn('fund','Пополнить','on')+'</div><h2>Реферальная программа</h2><div class="panel"><div class="row"><div><small>Заработано</small><br>0.00</div><div><small>Рефералы</small><br>0</div></div><p>Объём рефералов · 0.00</p>'+btn('invite','Пригласить друзей','primary')+'</div>'+note}
function preview(title){popup(title,'<p>Этот раздел пока доступен только для просмотра.</p>'+note)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [a,v]=b.dataset.act.split(':'),i=Number(v)
 switch(a){
 case 'tab':return go(i)
 case 'game':return popup(games[i],'<div class="game g'+i+'"></div><p>Игровой режим ещё в разработке.</p>')
 case 'item':return popup(names[i],art(i)+btn('use:'+i,'Выбрать для апгрейда','primary'))
 case 'use':selected=[i,null];byBalance=false;return go(2)
 case 'star':stars.has(i)?stars.delete(i):stars.add(i);try{localStorage.tylenStars=JSON.stringify([...stars])}catch{}break
 case 'all':case 'fav':favorite=a==='fav';break
 case 'sort':reverse=!reverse;break
 case 'pick':if(!i&&byBalance)return preview('Баланс')
 return popup(i?'Цель апгрейда':'Мои подарки',tiles([0,1,2,3].filter(j=>j!==selected[1-i]),i?'target':'source'))
 case 'source':case 'target':selected[+(a==='target')]=i;dialog.close();scrollTo(0,0);break
 case 'balance':case 'gifts':byBalance=a==='balance';selected[0]=null;break
 case 'multi':mult=mult===i?0:i;break
 case 'fast':fast=!fast;break
 case 'invite':return preview('Пригласить друзей')
 case 'fund':return preview('Пополнение')
 }
 render()
})

$('#fund').onclick=()=>preview('Баланс')
$('#close').onclick=()=>dialog.close()
dialog.onclose=backState
function connect(){
 tg=window.Telegram?.WebApp
 if(!tg)return
 tg.ready();tg.expand()
 if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(()=>dialog.open?dialog.close():go(0))
 if(tg.isVersionAtLeast('6.9')){tg.setHeaderColor('#090a10');tg.setBackgroundColor('#090a10')}
 render()
}
render()
if(document.readyState==='complete')connect();else window.addEventListener('load',connect,{once:true})
const dock=$('nav')
dock.addEventListener('pointerdown',e=>{
 const item=e.target.closest('button')
 if(!item)return
 dock.style.setProperty('--pos',Array.from(dock.children).indexOf(item)*100+'%')
 dock.classList.add('pressed')
})
function release(){
 dock.classList.remove('pressed')
 requestAnimationFrame(()=>dock.style.setProperty('--pos',Math.min(tab,3)*100+'%'))
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)

const wall=$('#wallpaper'), sky=$('#sky')
const backgrounds=['Frozen','Glass','Blue Glass','Onyx','Rime','Glacier']
function showBackground(name){
 const id=name.toLowerCase().replace(' ','')
 let layer=sky.querySelector('.'+id)
 if(!layer){
   layer=document.createElement('span')
   layer.className=id
   sky.append(layer)
   void layer.offsetWidth
 }
 sky.querySelector('.active')?.classList.remove('active')
 layer.classList.add('active')
 sky.dataset.bg=name
 wall.querySelector('span').textContent=name
 wall.setAttribute('aria-label','Сменить фон. Сейчас '+name)
}
let initial='Frozen'
try{const saved=localStorage.getItem('tylenBackground');if(backgrounds.includes(saved))initial=saved}catch{}
showBackground(initial)
wall.onclick=()=>{
 const next=backgrounds[(backgrounds.indexOf(sky.dataset.bg)+1)%backgrounds.length]
 showBackground(next)
 try{localStorage.setItem('tylenBackground',next)}catch{}
}
