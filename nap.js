// Next nap calculator. Ranges come from the page itself (data-* on the age options), see pages.py.
(() => {
  const $ = id => document.getElementById(id), KEY = 'dennychok.nap', DAY = 1440;
  const p = n => String(n).padStart(2, '0');
  const hm = m => { m = ((m % DAY) + DAY) % DAY; return p(Math.floor(m / 60)) + ':' + p(m % 60); };
  const dur = m => m < 60 ? m + ' хв' : Math.floor(m / 60) + ' год' + (m % 60 ? ' ' + m % 60 + ' хв' : '');
  const now = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const age = $('age'), woke = $('woke');
  // The time follows the clock until the parent sets it.
  let touched = false;
  try {
    const v = localStorage.getItem(KEY);
    if ([...age.options].some(o => o.value && o.value === v)) age.value = v;
  } catch { /* storage blocked: the age is just not remembered */ }

  function result() {
    const o = age.selectedOptions[0];
    if (!o || !o.value) return ['', 'Оберіть вік малюка', ''];
    if (!o.dataset.min) return ['', 'Поки що без розкладу', 'У перші два тижні сон ще зовсім нерегулярний. Вкладайте малюка, щойно бачите ознаки втоми.'];
    const t = /^(\d\d):(\d\d)/.exec(woke.value);
    if (!t) return ['', 'Вкажіть час пробудження', ''];
    const w = +t[1] * 60 + +t[2], min = +o.dataset.min, max = +o.dataset.max, bed = +o.dataset.bed;
    if (w >= bed || w < 300) return ['', 'Схоже на нічне пробудження', 'Уночі малюк зазвичай засинає знову без паузи на неспання. Рахуйте від ранкового пробудження.'];
    const from = w + min, to = w + max, ago = (now() - w + DAY) % DAY;
    const notes = [];
    // Awake for at most 8 hours; anything else is a time still to come or another day.
    if (ago <= 480) {
      if (ago < min) notes.push('До початку ще ' + dur(min - ago) + '.');
      else if (ago <= max) notes.push('Саме час: придивіться до ознак втоми.');
      else notes.push('Цей час уже минув. Якщо малюк не спить, спробуйте вкласти його зараз.');
    }
    if (to >= bed - 30) notes.push('Це може бути вже нічний сон.');
    return [hm(from) + ' – ' + hm(to), 'Наступний сон орієнтовно', notes.join(' ')];
  }
  function draw() {
    if (!touched) woke.value = hm(now());
    const [time, head, note] = result();
    for (const [id, v] of [['nh', head], ['nt', time], ['nn', note]]) {
      if ($(id).textContent !== v) $(id).textContent = v;
      $(id).hidden = !v;
    }
  }
  age.onchange = () => { try { localStorage.setItem(KEY, age.value); } catch { /* not remembered */ } draw(); };
  woke.oninput = () => { touched = true; draw(); };
  $('just').onclick = () => { touched = false; draw(); };
  setInterval(draw, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
  draw();
})();
