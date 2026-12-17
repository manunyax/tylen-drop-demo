/* Локальная демоигра: только адаптер демонстрационного кошелька, без сети. */
(() => {
  'use strict';
  const LIMIT = 10000; // hundredths: 100.00×, automatic return at the ceiling
  const PERIOD = 5500; // milliseconds per doubling
  const MAX_STAKE = 1000000;
  const amount = new Intl.NumberFormat('ru-RU');
  const mult = n => (n / 100).toFixed(2).replace('.', ',') + '×';
  const payout = (stake, n) => Math.floor(stake * n / 100);

  function flightPlan() {
    // At a target x > 1, P(reaching x) ≈ 0.97/x before rounding.
    const u = (window.crypto.getRandomValues(new Uint32Array(1))[0] + 1) / 4294967296;
    const sampled = Math.max(100, Math.floor(97 / u));
    const end = Math.min(LIMIT, sampled);
    return { end, auto: sampled >= LIMIT, duration: PERIOD * Math.log2(end / 100) };
  }

  function create({ getBalance, debit, credit }) {
    const root = document.createElement('section');
    root.className = 'ty-rocket';
    root.dataset.phase = 'idle';
    root.setAttribute('aria-label', 'Ракета: демонстрационный полёт');
    root.innerHTML = `
      <div class="rk-stage">
        <div class="rk-caption"><i></i><span data-rk="badge">На старте</span></div>
        <div class="rk-instrument"><small>Множитель</small><strong data-rk="mult">1,00×</strong></div>
        <div class="rk-sky" aria-hidden="true">
          <svg class="rk-track" viewBox="0 0 100 100" preserveAspectRatio="none"><path data-rk="trail" d="M 0 95"/></svg>
          <img class="rk-ship" src="tile-rocket.webp?v=winter106" alt="" draggable="false">
        </div>
      </div>
      <div class="rk-console">
        <label class="rk-field"><span>Ставка <small>демо GRAM</small></span><input data-rk="stake" type="number" inputmode="numeric" min="1" max="1000000" step="1" value="10" autocomplete="off"></label>
        <button type="button" class="rk-launch" data-rk="launch">Запустить ракету</button>
        <button type="button" class="rk-take" data-rk="take" hidden>Забрать</button>
        <p data-rk="message" class="rk-message" role="status" aria-live="polite" aria-atomic="true">Заберите выигрыш до того, как прервётся полёт.</p>
      </div>
      <div class="rk-log"><b>Последние полёты</b><div data-rk="history" class="rk-chips"><span>Пока нет полётов</span></div></div>
      <details class="rk-rules"><summary>Как играть</summary><p>Укажите целую ставку и запустите ракету. Чем дольше полёт, тем выше множитель. Нажмите «Забрать» до обрыва связи: на демобаланс вернётся ставка с выигрышем, округлённая вниз до целого GRAM. Полёт может оборваться сразу. На 100× выигрыш зачисляется автоматически. На другой вкладке полёт продолжается; перезагрузка завершает его без выплаты.</p></details>`;
    const el = key => root.querySelector('[data-rk="' + key + '"]');
    const stake = el('stake'), launch = el('launch'), take = el('take'), badge = el('badge');
    const meter = el('mult'), message = el('message'), trail = el('trail'), history = el('history');
    const entries = [];
    let round = null, dead = false, frame = 0, alarm = 0, lastDisplay = -1;
    // Some WebViews pause the monotonic timer while the device sleeps.
    const elapsedSince = r => Math.max(0, performance.now() - r.started, Date.now() - r.wallStart);

    function stopTimers() {
      if (frame) cancelAnimationFrame(frame);
      if (alarm) clearTimeout(alarm);
      frame = alarm = 0;
    }
    function display(n, elapsed, force = false) {
      if (!force && n === lastDisplay) return;
      lastDisplay = n;
      meter.textContent = mult(n);
      // A bounded plot keeps the craft on-screen even in very long flights.
      const t = Math.min(.98, elapsed / (elapsed + 4500));
      const x = t * 96, y = 95 - 90 * t * t;
      root.style.setProperty('--rk-x', x + '%');
      root.style.setProperty('--rk-y', y + '%');
      trail.setAttribute('d', 'M 0 95 Q ' + x / 2 + ' 95 ' + x + ' ' + y);
      if (round) take.textContent = 'Забрать ' + amount.format(payout(round.stake, n)) + ' GRAM';
    }
    function finish(n, elapsed, paid, auto = false) {
      if (!round) return;
      const settled = round;
      const hadFocus = document.activeElement === take;
      round = null; // settle before changing the wallet or invoking host code
      stopTimers();
      const total = paid ? payout(settled.stake, n) : 0;
      if (paid) credit(total);
      root.dataset.phase = paid ? 'won' : 'lost';
      display(n, elapsed, true);
      badge.textContent = paid ? 'Выигрыш получен' : 'Связь потеряна';
      message.textContent = paid
        ? (auto ? 'Достигнут предел. ' : '') + 'На демобаланс зачислено ' + amount.format(total) + ' GRAM при ' + mult(n) + '.'
        : 'Полёт прервался на ' + mult(n) + '. Ставка ' + amount.format(settled.stake) + ' GRAM потеряна.';
      stake.disabled = false;
      take.hidden = true;
      launch.hidden = false;
      launch.textContent = 'Новый полёт';
      if (hadFocus && root.isConnected) launch.focus({ preventScroll: true });
      entries.unshift({ n, paid });
      entries.length = Math.min(entries.length, 6);
      history.replaceChildren(...entries.map(entry => {
        const chip = document.createElement('span');
        chip.className = entry.paid ? 'rk-win' : 'rk-loss';
        chip.textContent = (entry.paid ? '✓ ' : '× ') + mult(entry.n);
        chip.setAttribute('aria-label', (entry.paid ? 'Забрано при ' : 'Обрыв на ') + mult(entry.n));
        return chip;
      }));
    }
    function tick(cash = false) {
      if (!round || dead) return;
      const elapsed = elapsedSince(round);
      if (elapsed >= round.duration) return finish(round.end, round.duration, round.auto, round.auto);
      // Flooring prevents a displayed cash-out at or above the sampled crash point.
      const n = Math.min(round.end - 1, Math.floor(100 * 2 ** (elapsed / PERIOD)));
      if (cash) return finish(n, elapsed, true);
      display(n, elapsed);
    }
    function animate() {
      frame = 0;
      tick();
      if (round && !document.hidden && root.isConnected) frame = requestAnimationFrame(animate);
    }
    function scheduleEnd() {
      if (!round) return;
      // Do not trust timer precision; a throttled tab checks the deadline on
      // return, and an early timer schedules its remaining interval again.
      tick();
      if (round) alarm = setTimeout(scheduleEnd, Math.max(1, Math.ceil(round.duration - elapsedSince(round))));
    }
    function resume() {
      if (!round || dead) return;
      tick();
      if (round && !frame && !document.hidden) frame = requestAnimationFrame(animate);
    }
    function start() {
      if (dead || round) return;
      const value = Number(stake.value);
      if (!Number.isSafeInteger(value) || value < 1 || value > MAX_STAKE) {
        message.textContent = 'Введите целую ставку от 1 до 1 000 000 GRAM.';
        stake.focus(); return;
      }
      if (value > getBalance()) { message.textContent = 'На демобалансе недостаточно GRAM.'; return; }
      let plan;
      try { plan = flightPlan(); } catch { message.textContent = 'Не удалось подготовить полёт. Ставка не списана.'; return; }
      if (!debit(value)) { message.textContent = 'Не удалось списать ставку с демобаланса.'; return; }
      round = { ...plan, stake: value, started: performance.now(), wallStart: Date.now() };
      root.dataset.phase = 'flying';
      badge.textContent = 'В полёте';
      stake.disabled = true;
      launch.hidden = true;
      take.hidden = false;
      message.textContent = 'Ракета в полёте. Можно забрать выплату.';
      display(100, 0, true);
      scheduleEnd(); resume();
      if (round && document.activeElement === document.body) take.focus({ preventScroll: true });
    }
    function cashOut() { tick(true); }
    launch.addEventListener('click', start);
    take.addEventListener('click', cashOut);
    document.addEventListener('visibilitychange', resume);
    return {
      render() { resume(); return root; },
      destroy() {
        dead = true; round = null; stopTimers();
        launch.removeEventListener('click', start);
        take.removeEventListener('click', cashOut);
        document.removeEventListener('visibilitychange', resume);
      }
    };
  }
  window.TylenRocket = Object.freeze({ create });
})();
