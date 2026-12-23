// Единый источник истины — цифры из материалов задания. Никакого бэкенда.
const DATA = {
  periods: {
    june:   { label: 'июнь',   gen: 'июня',   contacts: 92,  hot: 9,  load: 25 },
    july:   { label: 'июль',   gen: 'июля',   contacts: 127, hot: 14, load: 35 },
    august: { label: 'август', gen: 'августа', contacts: 176, hot: 18, load: 48 },
  },
  funnel: {
    warm: { steps: [64, 18, 7], conv: ['', '28% от начавших', '39% от заказа'] },
    hot:  { steps: [82, 61, 43], conv: ['', '74% от начавших', '70% от заказа'] },
  },
  shiftHours: 7,        // полезных часов на менеджера за смену
  reserveFactor: 1.2,   // резерв к базе
};

const state = { period: 'august', funnel: 'warm', n: 7 };

const $ = (id) => document.getElementById(id);
const num = (x) => String(x).replace('.', ',');

// ——— расчёты (чистые функции, чтобы числа не разъезжались) ———
function staffing(load) {
  const need = Math.ceil(load / DATA.shiftHours);
  const base = Math.ceil(need * 7 / 5);            // 5/2: 5 рабочих дней, потребность 7
  const reserve = Math.ceil(base * DATA.reserveFactor);
  return { need, base, reserve };
}
function status(load, n) {
  const cap = DATA.shiftHours * n;
  if (cap < load) return { text: 'Дефицит', cls: 'pill--red' };
  if (cap < load * 1.15) return { text: 'Баланс', cls: 'pill--ok' };
  return { text: 'Резерв', cls: 'pill--blue' };
}

// ——— отрисовка ———
function renderPeriod() {
  const p = DATA.periods[state.period];
  $('kContacts').textContent = p.contacts;
  $('kHot').textContent = p.hot;
  $('kLoad').textContent = p.load + ' ч';
  $('kRatio').textContent = num((p.contacts / p.hot).toFixed(1));

  for (const [key, el] of Object.entries({ june: 'bJune', july: 'bJuly', august: 'bAugust' })) {
    const bar = $(el);
    bar.style.height = (DATA.periods[key].contacts / 200 * 100) + '%';
    bar.classList.toggle('is-active', key === state.period);
  }
  document.querySelectorAll('[data-period]').forEach((b) => {
    const on = b.dataset.period === state.period;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });

  const st = staffing(p.load);
  $('sNeed').textContent = st.need;
  $('sBase').textContent = st.base;
  $('sReserve').textContent = st.reserve;
  $('staffNote').innerHTML =
    `${p.load} ч ÷ ${DATA.shiftHours} ч = ${st.need} в смене · ${st.need} × 7/5 = ${st.base} · +20% = ${st.reserve}. ` +
    'График 6/1 экономит 1–2 человека, но без запаса.';

  $('calcHint').textContent = `для ${p.gen} · нужно ${p.load} ч`;
}

function renderFunnel() {
  const f = DATA.funnel[state.funnel];
  const caps = state.funnel === 'warm'
    ? ['Начали диалог', 'Заказ или оплата', 'Полная оплата за 14 дней']
    : ['Начали диалог', 'Заказ или оплата', 'Полная оплата за 14 дней'];
  [1, 2, 3].forEach((i) => {
    const bar = $('fBar' + i);
    bar.style.width = f.steps[i - 1] + '%';
    bar.classList.toggle('bar--hot', state.funnel === 'hot');
    $('fVal' + i).textContent = f.steps[i - 1];
    $('fConv' + i).textContent = f.conv[i - 1] || '';
    $('fCap' + i).textContent = caps[i - 1];
  });
  document.querySelectorAll('[data-funnel]').forEach((b) => {
    const on = b.dataset.funnel === state.funnel;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

function renderCalc() {
  const p = DATA.periods[state.period];
  const n = state.n;
  const cap = DATA.shiftHours * n;
  const per = p.load / n;
  $('manOut').textContent = n;
  $('perPerson').textContent = num(per.toFixed(1)) + ' ч';
  $('capVal').textContent = cap + ' ч';
  const s = status(p.load, n);
  const pill = $('statusPill');
  pill.textContent = s.text;
  pill.className = 'pill ' + s.cls;

  const scale = Math.max(cap, p.load, 56);
  $('gNeed').style.width = (p.load / scale * 100) + '%';
  $('gCap').style.width = (cap / scale * 100) + '%';
  $('gCap').classList.toggle('over', cap < p.load);
  document.querySelectorAll('.gauge__lab')[0].textContent = `нужно ${p.load} ч`;
  document.querySelectorAll('.gauge__lab')[1].textContent = `ёмкость ${cap} ч`;
}

// ——— события ———
document.querySelectorAll('[data-period]').forEach((b) =>
  b.addEventListener('click', () => { state.period = b.dataset.period; renderPeriod(); renderCalc(); }));

document.querySelectorAll('[data-funnel]').forEach((b) =>
  b.addEventListener('click', () => { state.funnel = b.dataset.funnel; renderFunnel(); }));

$('managers').addEventListener('input', () => { state.n = Number($('managers').value); renderCalc(); });

// модалка рекомендации
const modal = $('modal');
let lastFocus = null;
function openModal() {
  lastFocus = document.activeElement;
  modal.hidden = false;
  $('modalClose').focus();
}
function closeModal() {
  modal.hidden = true;
  if (lastFocus) lastFocus.focus();
}
$('recBtn').addEventListener('click', openModal);
$('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

renderPeriod();
renderFunnel();
renderCalc();
