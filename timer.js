// Breastfeeding timer. Works from timestamps, so a locked screen or a closed tab does not lose time.
(() => {
  const $ = id => document.getElementById(id), KEY = 'dennychok.timer', NAME = { l: 'Ліва', r: 'Права' };
  let s = { cur: null, log: [] }, canSave = true;
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && Array.isArray(v.log)) s = v;
  } catch { /* storage blocked or damaged: start empty */ }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); canSave = true; } catch { canSave = false; }
    $('nosave').hidden = canSave;
  };
  const clock = ms => {
    const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), p = n => String(n).padStart(2, '0');
    return (h ? h + ':' : '') + p(Math.floor(t / 60) % 60) + ':' + p(t % 60);
  };
  // cur: { start, l, r, side, since, last }; side is null while paused.
  const spent = k => s.cur ? s.cur[k] + (s.cur.side === k ? Math.max(0, Date.now() - s.cur.since) : 0) : 0;
  const bank = () => {
    const c = s.cur;
    if (c && c.side) { c[c.side] = spent(c.side); c.side = null; }
  };
  const go = k => {
    if (s.cur && s.cur.side === k) return;
    if (!s.cur) s.cur = { start: Date.now(), l: 0, r: 0, side: null, since: 0, last: k };
    bank();
    Object.assign(s.cur, { side: k, since: Date.now(), last: k });
    save(); draw();
  };
  function tick() {
    $('tot').textContent = clock(spent('l') + spent('r'));
    $('tl').textContent = clock(spent('l'));
    $('tr').textContent = clock(spent('r'));
  }
  function draw() {
    const c = s.cur, last = s.log[0];
    tick();
    $('l').setAttribute('aria-pressed', String(!!c && c.side === 'l'));
    $('r').setAttribute('aria-pressed', String(!!c && c.side === 'r'));
    $('pause').disabled = $('fin').disabled = !c;
    $('pause').textContent = c && !c.side ? 'Продовжити' : 'Пауза';
    $('st').textContent = c ? (c.side ? NAME[c.side] + ' сторона' : 'Пауза')
      : last ? 'Минулого разу останньою була ' + NAME[last.last].toLowerCase() : 'Натисніть сторону, щоб почати';
    $('hist').hidden = !s.log.length;
    $('list').replaceChildren(...s.log.map(e => {
      const li = document.createElement('li'), a = document.createElement('b'), b = document.createElement('span');
      a.textContent = new Date(e.start).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      b.textContent = `Л ${clock(e.l)} · П ${clock(e.r)}`;
      li.append(a, b);
      return li;
    }));
  }
  $('l').onclick = () => go('l');
  $('r').onclick = () => go('r');
  $('pause').onclick = () => { if (s.cur.side) { bank(); save(); draw(); } else go(s.cur.last); };
  $('fin').onclick = () => {
    bank();
    const { start, l, r, last } = s.cur;
    s.log = [{ start, l, r, last }, ...s.log].slice(0, 20);
    s.cur = null;
    save(); draw();
  };
  $('clr').onclick = () => { if (confirm('Видалити всі записи таймера з цього браузера?')) { s.log = []; save(); draw(); } };
  setInterval(() => { if (s.cur && s.cur.side) tick(); }, 250);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  // Keep two open tabs in step.
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { s = JSON.parse(e.newValue); draw(); } catch { /* ignore */ } } });
  draw();
})();
