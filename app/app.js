// RumahKas — app: one job, routing + state + wiring the controls.
// Hash routes: #/dashboard #/transactions #/budget #/goals #/bills #/reports #/methods.
// User-added transactions, goal deposits and paid bills persist in localStorage.

const SAVED_BY_MONTH = { '2026-11': 2800000, '2026-10': 2000000, '2026-09': 2000000 };

const state = {
  month: '2026-11',
  route: 'dashboard',
  filterType: 'all',
  filterCat: '',
  search: '',
  sortKey: 'date',
  sortDir: 'desc',
  reportMetric: 'amount',
  get savedThisMonth() { return SAVED_BY_MONTH[this.month] || 0; },
};

function loadStored() {
  try {
    const added = JSON.parse(localStorage.getItem('rumahkas-added') || '[]');
    for (const a of added) {
      if (MONTHS[a.month]) {
        if (a.txn.type === 'income') MONTHS[a.month].income.push(a.txn);
        else MONTHS[a.month].expenses.push(a.txn);
      }
    }
    const goals = JSON.parse(localStorage.getItem('rumahkas-goals') || '{}');
    for (const g of GOALS) if (typeof goals[g.id] === 'number') g.saved = goals[g.id];
    const paid = JSON.parse(localStorage.getItem('rumahkas-bills') || '[]');
    for (const b of BILLS) if (paid.includes(b.name)) b.status = 'paid';
  } catch (e) { /* storage unavailable: session-only mode */ }
}

function saveStored(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}

function addedTxns() {
  try { return JSON.parse(localStorage.getItem('rumahkas-added') || '[]'); } catch (e) { return []; }
}

function currentRoute() {
  const h = (location.hash || '#/dashboard').replace(/^#\//, '');
  return VIEWS[h] ? h : 'dashboard';
}

function render() {
  state.route = currentRoute();
  const el = document.getElementById('view');
  el.innerHTML = VIEWS[state.route](state);
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + state.route);
    if (a.getAttribute('href') === '#/' + state.route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const monthSel = document.getElementById('month');
  if (monthSel) monthSel.value = state.month;
  wire();
}

function wire() {
  // sorting headers
  document.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.getAttribute('data-sort');
      if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = k; state.sortDir = k === 'date' ? 'desc' : 'asc'; }
      render();
    });
  });
  const fType = document.getElementById('f-type');
  if (fType) fType.addEventListener('change', () => { state.filterType = fType.value; render(); });
  const fCat = document.getElementById('f-cat');
  if (fCat) fCat.addEventListener('change', () => { state.filterCat = fCat.value; render(); });
  const fSearch = document.getElementById('f-search');
  if (fSearch) fSearch.addEventListener('input', () => { state.search = fSearch.value; render(); });
  // keep focus in the search box after re-render
  if (fSearch && state.search) { fSearch.focus(); fSearch.setSelectionRange(fSearch.value.length, fSearch.value.length); }

  const form = document.getElementById('add-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const type = fd.get('type');
      const txn = {
        date: fd.get('date'),
        desc: String(fd.get('desc')).trim(),
        amount: Math.round(Number(fd.get('amount'))),
      };
      if (!txn.desc || !(txn.amount > 0)) return;
      if (type === 'income') txn.type = 'income';
      else { txn.type = 'expense'; txn.cat = fd.get('cat'); }
      const monthKey = txn.date.slice(0, 7);
      const target = MONTHS[monthKey] || MONTHS[state.month];
      if (type === 'income') target.income.push({ date: txn.date, desc: txn.desc, amount: txn.amount });
      else target.expenses.push({ date: txn.date, desc: txn.desc, cat: txn.cat, amount: txn.amount });
      const stored = addedTxns();
      stored.push({ month: monthKey in MONTHS ? monthKey : state.month, txn: type === 'income'
        ? { date: txn.date, desc: txn.desc, amount: txn.amount, type: 'income' }
        : { date: txn.date, desc: txn.desc, cat: txn.cat, amount: txn.amount, type: 'expense' } });
      saveStored('rumahkas-added', stored);
      state.month = monthKey in MONTHS ? monthKey : state.month;
      render();
      const msg = document.getElementById('add-msg');
      if (msg) msg.textContent = 'Ditambahkan: ' + txn.desc + ' — ' + fmt(txn.amount) + '. Total dan grafik sudah diperbarui.';
    });
  }
  // goal deposits
  document.querySelectorAll('button[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = GOALS.find((x) => x.id === btn.getAttribute('data-goal'));
      if (!g) return;
      const amt = Number(btn.getAttribute('data-amt'));
      g.saved += amt;
      SAVED_BY_MONTH[state.month] = (SAVED_BY_MONTH[state.month] || 0) + amt;
      const saved = {};
      for (const x of GOALS) saved[x.id] = x.saved;
      saveStored('rumahkas-goals', saved);
      render();
    });
  });
  // pay a bill
  document.querySelectorAll('button[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = BILLS.find((x) => x.name === btn.getAttribute('data-pay'));
      if (!b) return;
      b.status = 'paid';
      const paid = BILLS.filter((x) => x.status === 'paid').map((x) => x.name);
      saveStored('rumahkas-bills', paid);
      render();
    });
  });
  // report metric toggle
  document.querySelectorAll('button[data-metric]').forEach((btn) => {
    btn.addEventListener('click', () => { state.reportMetric = btn.getAttribute('data-metric'); render(); });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadStored();
  const monthSel = document.getElementById('month');
  if (monthSel) {
    monthSel.addEventListener('change', () => { state.month = monthSel.value; render(); });
  }
  window.addEventListener('hashchange', render);
  render();
});
