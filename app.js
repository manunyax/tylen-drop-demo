const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const tabs=['Игры','Кейсы','Апгрейд','Инвентарь']
const icons=['M7 6H17Q21 6 22 17Q22 22 16 16H8Q2 22 2 17Q3 6 7 6M6 11H10M8 9V13M16 10h.2M18 12h.2','M3 8H21V21H3ZM2 5H22V9H2ZM12 5V21M12 5Q6 -2 6 5M12 5Q18 -2 18 5','M3 12L12 4L21 12M3 20L12 12L21 20','M4 20V10Q4 5 9 5H15Q20 5 20 10V20Q20 22 18 22H6Q4 22 4 20M9 5Q9 0 15 3V5M8 20V14H16V20','M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7M3 21Q3 14 12 14T21 21Z']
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
 $('nav').innerHTML=tabs.map((name,i)=>btn('tab:'+i,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'+name)).join('')
 $('nav').children[tab]?.setAttribute('aria-current','page')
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
