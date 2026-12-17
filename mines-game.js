/* Icefield: a standalone local simulation using only the supplied demo wallet. */
(() => {
  'use strict';
  const SIZE = 25, MAX_STAKE = 1_000_000;
  const number = new Intl.NumberFormat('ru-RU');
  const factor = new Intl.NumberFormat('ru-RU', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const gram = n => number.format(n) + ' GRAM';
  const cross = n => '×' + factor.format(n / 100);
  const icons = {
    ice: '<path d="M12 5v14M6 8.5l12 7M6 15.5l12-7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    gem: '<path fill="#94f9ff" d="m3 9 4.5-5h9L21 9l-9 12z"/><path fill="#34b9d1" d="m3 9 9 12-4-12zm18 0-9 12 4-12z"/><path fill="#e1ffff" d="m7.5 4 .5 5 4-5 4 5 .5-5z"/><path fill="none" stroke="#fff" stroke-opacity=".7" d="M3 9h18"/>',
    mine: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></g><circle cx="12" cy="12" r="6.4" fill="currentColor"/><circle cx="10" cy="10" r="1.3" fill="#472637"/>'
  };
  const sprite = k => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[k] + '</svg>';

  function choose(n,k) {
    k = Math.min(k,n-k);
    let value = 1;
    for (let j = 1; j <= k; j++) value = value * (n-k+j) / j;
    return value;
  }
  // 97% of inverse survival probability, quoted to whole hundredths.
  const rate = (mines,k) => k ? Math.floor(97 * choose(SIZE,k) / choose(SIZE-mines,k)) : 100;
  const payout = (wager, hundredths) => Math.floor(wager * hundredths / 100);
  function drawBoard(mines) {
    const pool = Array.from({length:SIZE}, (_,i) => i), hazards = new Set();
    const word = new Uint32Array(1);
    for (let i=0; i<mines; i++) {
      const remaining = SIZE-i, limit = 2 ** 32 - (2 ** 32 % remaining);
      do { window.crypto.getRandomValues(word); } while (word[0] >= limit);
      const pick = i + word[0] % remaining;
      [pool[i],pool[pick]] = [pool[pick],pool[i]];
      hazards.add(pool[i]);
    }
    return hazards;
  }

  window.TylenMines = {create({getBalance, debit, credit}) {
    const root = document.createElement('section');
    root.className = 'tm-game';
    root.setAttribute('aria-label','Игровое поле и настройки мин');
    root.innerHTML = `
      <div class="tm-scene">
        <div class="tm-heading"><div><span class="tm-kicker">ПОЛЯРНАЯ ЭКСПЕДИЦИЯ</span><h2>Ледяное поле</h2></div><span class="tm-tag">5 × 5</span></div>
        <div class="tm-board" role="group" aria-label="Поле: пять рядов по пять льдин"></div>
        <div class="tm-readout"><span>Кристаллы <b data-tm="count"></b></span><span>Множитель <b data-tm="rate"></b></span></div>
      </div>
      <div class="tm-console">
        <div class="tm-fields"><label>Ставка · GRAM<input data-tm="wager" type="number" inputmode="numeric" min="1" max="1000000" step="1" value="10" autocomplete="off"></label>
          <label>Мины на поле<select data-tm="risk"></select></label></div>
        <button type="button" class="tm-start">Начать раунд</button><button type="button" class="tm-take" hidden>Забрать</button>
        <p class="tm-msg" role="status" aria-live="polite" aria-atomic="true"></p>
        <details class="tm-help"><summary>Как играть</summary><p>Открывай льдины по одной. Каждый кристалл повышает выплату, а мина завершает раунд без выигрыша. После первого кристалла можно забрать сумму вместе со ставкой. Если откроешь все безопасные льдины, выплата придёт автоматически.</p><p>Множитель равен 97% от обратной вероятности открыть столько кристаллов подряд и округляется вниз до сотых. Выплата округляется вниз до целых демо-GRAM.</p></details>
      </div>`;
    const el = key => root.querySelector('[data-tm="' + key + '"]');
    const board = root.querySelector('.tm-board'), wager = el('wager'), risk = el('risk');
    const start = root.querySelector('.tm-start'), take = root.querySelector('.tm-take');
    const msg = root.querySelector('.tm-msg'), count = el('count'), multiplier = el('rate');
    const labels = ['А','Б','В','Г','Д'];
    for(let i=1;i<SIZE;i++) {
      const option=document.createElement('option');
      option.value=String(i); option.textContent=String(i); risk.append(option);
    }
    risk.value='3';
    const cells = Array.from({length: SIZE},(_,i) => {
      const b = document.createElement('button');
      b.type='button'; b.className='tm-cell'; b.dataset.index=String(i);
      board.append(b);
      return b;
    });
    let round=null, dead=false;
    const live=() => !dead && round?.phase==='live';
    function paint() {
      const active=live(), r=round, mines=r ? r.mines : Number(risk.value);
      const k=r?.opened.size || 0;
      count.textContent=k+' / '+(SIZE-mines);
      multiplier.textContent=cross(rate(mines,k));
      start.hidden=active; take.hidden=!active;
      take.disabled=!active || !k;
      take.textContent=k && active ? 'Забрать '+gram(payout(r.stake,rate(mines,k))) : 'Сначала открой льдину';
      start.textContent=r ? 'Новый раунд' : 'Начать раунд';
      wager.disabled=risk.disabled=active || dead;
      start.disabled=dead;
      root.dataset.phase=r?.phase || 'ready';
      cells.forEach((b,i) => {
        const shown=r?.opened.has(i);
        const ended=r && r.phase!=='live';
        const kind=shown ? 'gem' : ended ? r.hazards.has(i) ? 'mine' : 'unpicked' : 'ice';
        const hit=r?.hit===i;
        const desc={gem:'найден кристалл',mine:hit?'мина, здесь завершился раунд':'мина',unpicked:'неоткрытый кристалл',ice:'закрытая льдина'}[kind];
        b.setAttribute('aria-label',labels[Math.floor(i/5)]+(i%5+1)+': '+desc);
        // Keep the focused cell in the tab order until the next key press.
        // aria-disabled prevents repeat activation with the model's guard.
        b.disabled=!active;
        b.setAttribute('aria-disabled',String(!active || shown===true));
        b.classList.toggle('tm-hit',hit);
        if(b.dataset.kind!==kind) {
          b.dataset.kind=kind;
          b.innerHTML=sprite(kind==='unpicked'?'gem':kind);
        }
      });
    }
    function begin() {
      if(dead || live()) return;
      const stake=Number(wager.value), mines=Number(risk.value);
      if(!Number.isSafeInteger(stake) || stake<1 || stake>MAX_STAKE) {
        msg.textContent='Укажи целую ставку от 1 до '+number.format(MAX_STAKE)+' GRAM.'; wager.focus(); return;
      }
      if(!Number.isInteger(mines) || mines<1 || mines>=SIZE) return;
      if(!(getBalance()>=stake)) {msg.textContent='На демобалансе недостаточно GRAM для этой ставки.';return;}
      let hazards;
      try { hazards=drawBoard(mines); } catch {msg.textContent='Не удалось подготовить поле. Ставка не списана.';return;}
      if(!debit(stake)) {msg.textContent='Ставка не списана. Проверь демобаланс.';return;}
      round={phase:'live',stake,mines,hazards,opened:new Set(),hit:-1};
      msg.textContent='Выбери льдину. Шанс найти первый кристалл: '+(4*(SIZE-mines))+'%.';
      paint(); cells[0].focus({preventScroll:true});
    }
    function collect() {
      if(!live() || !round.opened.size) return;
      const all=round.opened.size===SIZE-round.mines;
      const value=payout(round.stake,rate(round.mines,round.opened.size));
      round.phase='won';
      credit(value);
      msg.textContent=(all?'Все кристаллы найдены! ':'Раунд завершён. ')+'На демобаланс зачислено '+gram(value)+'.';
      paint(); start.focus({preventScroll:true});
    }
    function reveal(i) {
      if(!live() || !Number.isInteger(i) || i<0 || i>=SIZE || round.opened.has(i)) return;
      if(round.hazards.has(i)) {
        round.phase='lost'; round.hit=i;
        msg.textContent='Подо льдом оказалась мина. Ставка '+gram(round.stake)+' потеряна.';
        paint(); start.focus({preventScroll:true}); return;
      }
      round.opened.add(i);
      const k=round.opened.size;
      if(k===SIZE-round.mines) return collect();
      msg.textContent='Кристалл найден. Следующая льдина: '+cross(rate(round.mines,k+1))+'.';
      paint();
    }
    function onClick(event) {
      const b=event.target.closest('button');
      if(!b || !root.contains(b) || dead) return;
      if(b===start)begin();
      else if(b===take)collect();
      else if(b.classList.contains('tm-cell'))reveal(Number(b.dataset.index));
    }
    function onKey(event) {
      const b=event.target.closest('.tm-cell'); if(!b || !live())return;
      const i=Number(b.dataset.index), dest={ArrowLeft:Math.max(i-i%5,i-1),ArrowRight:Math.min(i-i%5+4,i+1),ArrowUp:Math.max(i%5,i-5),ArrowDown:Math.min(20+i%5,i+5),Home:i-i%5,End:i-i%5+4}[event.key];
      if(dest!==undefined){event.preventDefault();cells[dest].focus();}
    }
    function onRisk() {
      if(live() || dead)return;
      // Changing the next round's settings clears the previous frozen board.
      round=null; msg.textContent='Выбери ставку и начни раунд.'; paint();
    }
    root.addEventListener('click',onClick); board.addEventListener('keydown',onKey); risk.addEventListener('change',onRisk);
    msg.textContent='Под льдом спрятаны кристаллы. Выбери ставку и начни раунд.';
    paint();
    return {
      render(){return root;},
      destroy(){
        if(dead)return; dead=true;round=null;
        root.removeEventListener('click',onClick);board.removeEventListener('keydown',onKey);risk.removeEventListener('change',onRisk);
        paint(); root.remove();
      }
    };
  }};
})();
