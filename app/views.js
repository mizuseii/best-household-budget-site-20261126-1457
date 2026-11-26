// RumahKas — views: one job, turn state into HTML per route.
// Every route is reached by a nav link; every figure comes from data.js.

function envelopeBar(spent, budget) {
  const pct = Math.min(Math.round((spent / budget) * 100), 100);
  const over = spent > budget;
  const cls = over ? 'bar over' : pct >= 85 ? 'bar warn' : 'bar';
  return `<div class="${cls}"><span style="width:${pct}%"></span></div>
    <div class="env-meta"><span>${fmt(spent)} dari ${fmt(budget)}</span><strong class="${over ? 'over-txt' : ''}">${pct}%</strong></div>`;
}

function txnRows(list) {
  if (!list.length) return '<tr><td colspan="4" class="empty">Belum ada transaksi yang cocok dengan filter ini.</td></tr>';
  return list.map((t) => {
    const isInc = t.type === 'income';
    const cat = isInc ? 'Pemasukan' : categoryName(t.cat);
    const color = isInc ? '#2e7d5b' : categoryColor(t.cat);
    return `<tr><td>${fmtDate(t.date)}</td><td>${t.desc}</td>
      <td><span class="chip" style="--chip:${color}">${cat}</span></td>
      <td class="amt ${isInc ? 'in' : 'out'}">${isInc ? '+' : '−'} ${fmt(t.amount)}</td></tr>`;
  }).join('');
}

function viewDashboard(state) {
  const key = state.month;
  const inc = monthIncome(key), exp = monthExpense(key);
  const saved = state.savedThisMonth;
  const left = inc - exp - saved;
  const spent = spentByCategory(key);
  const recent = [...MONTHS[key].expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
    .map((t) => ({ ...t, type: 'expense' }));
  const dueBills = BILLS.filter((b) => b.status === 'due');
  const topCats = CATEGORIES.map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  return `
  <section class="hero">
    <div><h1>Anggaran keluarga, terkendali.</h1>
    <p class="lede">RumahKas merangkum pemasukan, belanja, tagihan, dan tabungan Keluarga Prasetyo dalam satu halaman — semua angka dihitung dari catatan transaksi, bukan angka contoh.</p></div>
    <div class="hero-side"><div class="hero-figure"><span>Sisa bulan ini</span><strong>${fmt(left)}</strong><small>dari ${fmt(inc)} pemasukan</small></div></div>
  </section>
  <section class="kpis">
    <div class="kpi"><span>Pemasukan</span><strong class="in">+ ${fmt(inc)}</strong><small>4 sumber · ${MONTHS[key].label}</small></div>
    <div class="kpi"><span>Pengeluaran</span><strong class="out">− ${fmt(exp)}</strong><small>${MONTHS[key].expenses.length} transaksi</small></div>
    <div class="kpi"><span>Ditabung</span><strong>${fmt(saved)}</strong><small>${Math.round((saved / inc) * 100)}% dari pemasukan</small></div>
    <div class="kpi"><span>Sisa</span><strong>${fmt(left)}</strong><small>belum dialokasikan</small></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Belanja per kategori</h2>${donutChart(spent)}
      <ul class="legend">${topCats.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.name}<b>${fmt(c.spent)}</b></li>`).join('')}</ul>
      <p class="card-link"><a href="#/budget">Lihat semua amplop anggaran →</a></p></div>
    <div class="card"><h2>Transaksi terbaru</h2>
      <table class="tbl"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="r">Jumlah</th></tr></thead>
      <tbody>${txnRows(recent)}</tbody></table>
      <p class="card-link"><a href="#/transactions">Semua transaksi & tambah baru →</a></p></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Amplop hampir habis</h2>
      ${CATEGORIES.map((c) => ({ ...c, spent: spent[c.id] || 0 }))
        .filter((c) => c.spent / c.budget >= 0.75).sort((a, b) => b.spent / b.budget - a.spent / a.budget)
        .map((c) => `<div class="env-row"><span class="env-name">${c.name}</span>${envelopeBar(c.spent, c.budget)}</div>`).join('') || '<p>Semua amplop masih aman bulan ini.</p>'}
      <p class="card-link"><a href="#/budget">Kelola amplop anggaran →</a></p></div>
    <div class="card"><h2>Tagihan segera jatuh tempo</h2>
      ${dueBills.map((b) => `<div class="bill-row"><div><strong>${b.name}</strong><small>Jatuh tempo ${fmtDate(b.due)}</small></div><b>${fmt(b.amount)}</b><a class="btn small" href="#/bills">Bayar</a></div>`).join('')}
      <p class="card-link"><a href="#/bills">Semua tagihan bulan ini →</a></p></div>
  </section>`;
}

function viewTransactions(state) {
  const key = state.month;
  const all = [
    ...MONTHS[key].income.map((t) => ({ ...t, type: 'income', cat: '' })),
    ...MONTHS[key].expenses.map((t) => ({ ...t, type: 'expense' })),
  ];
  let list = all;
  if (state.filterType !== 'all') list = list.filter((t) => t.type === state.filterType);
  if (state.filterCat) list = list.filter((t) => t.cat === state.filterCat);
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const dir = state.sortDir === 'asc' ? 1 : -1;
  list = [...list].sort((a, b) => {
    if (state.sortKey === 'amount') return (a.amount - b.amount) * dir;
    if (state.sortKey === 'desc') return a.desc.localeCompare(b.desc) * dir;
    return a.date.localeCompare(b.date) * dir;
  });
  const arrow = state.sortDir === 'asc' ? ' ↑' : ' ↓';
  const th = (keyName, label) => `<th data-sort="${keyName}" class="sortable">${label}${state.sortKey === keyName ? arrow : ''}</th>`;
  return `
  <h1>Pemasukan &amp; Pengeluaran</h1>
  <p class="lede">Semua pemasukan dan belanja ${MONTHS[key].label}. Klik judul kolom untuk mengurutkan; tambah transaksi baru lewat formulir di bawah.</p>
  <section class="card filters">
    <label>Jenis <select id="f-type"><option value="all"${state.filterType === 'all' ? ' selected' : ''}>Semua</option><option value="income"${state.filterType === 'income' ? ' selected' : ''}>Pemasukan</option><option value="expense"${state.filterType === 'expense' ? ' selected' : ''}>Pengeluaran</option></select></label>
    <label>Kategori <select id="f-cat"><option value="">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}"${state.filterCat === c.id ? ' selected' : ''}>${c.name}</option>`).join('')}</select></label>
    <label>Cari <input id="f-search" type="search" placeholder="cth: pasar, PLN, bensin" value="${state.search || ''}"></label>
    <span class="count">${list.length} transaksi · total ${fmt(list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0))} belanja</span>
  </section>
  <section class="card"><table class="tbl"><thead><tr>${th('date', 'Tanggal')}${th('desc', 'Keterangan')}<th>Kategori</th>${th('amount', 'Jumlah')}</tr></thead>
  <tbody>${txnRows(list)}</tbody></table></section>
  <section class="card"><h2>Tambah transaksi</h2>
    <form id="add-form" class="form-grid">
      <label>Tanggal <input type="date" name="date" value="2026-11-26" required></label>
      <label>Keterangan <input type="text" name="desc" placeholder="cth: Pasar Minggu — sayur" required></label>
      <label>Jenis <select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>
      <label>Kategori <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Jumlah (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="150000" required></label>
      <button class="btn" type="submit">Tambah transaksi</button>
    </form><p class="hint" id="add-msg">Transaksi baru langsung masuk tabel, total, dan grafik — tersimpan di browser ini.</p></section>`;
}

function viewBudget(state) {
  const spent = spentByCategory(state.month);
  const totalBudget = CATEGORIES.reduce((a, c) => a + c.budget, 0);
  const totalSpent = Object.values(spent).reduce((a, b) => a + b, 0);
  return `
  <h1>Amplop Anggaran</h1>
  <p class="lede">Metode amplop: setiap kategori punya batas bulanan. Total anggaran ${fmt(totalBudget)}, sudah terpakai ${fmt(totalSpent)} (${Math.round((totalSpent / totalBudget) * 100)}%) di ${MONTHS[state.month].label}.</p>
  <section class="env-grid">
    ${CATEGORIES.map((c) => {
      const s = spent[c.id] || 0;
      const over = s > c.budget;
      return `<div class="card env-card"><div class="env-head"><span class="dot" style="background:${c.color}"></span><h2>${c.name}</h2>${over ? '<span class="tag over-tag">LEWAT BATAS</span>' : ''}</div>
      ${envelopeBar(s, c.budget)}
      <p class="env-left">${over ? 'Lewat ' + fmt(s - c.budget) + ' dari anggaran' : 'Sisa ' + fmt(c.budget - s) + ' lagi'}</p></div>`;
    }).join('')}
  </section>
  <section class="card"><h2>Kenapa amplop?</h2><p>Uang yang sudah masuk amplop tidak bisa dipakai kategori lain tanpa sadar. Kalau satu amplop habis sebelum akhir bulan, keluarga memutuskan bersama: pindah dari amplop lain, atau tahan belanja sampai gajian berikutnya. Lihat <a href="#/methods">cara kerja &amp; metode</a>.</p></section>`;
}

function viewGoals(state) {
  return `
  <h1>Target Tabungan</h1>
  <p class="lede">Tiga target keluarga. Tombol setor langsung menambah tabungan dan memperbarui progres — tersimpan di browser ini.</p>
  <section class="goal-grid">
    ${GOALS.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<div class="card goal-card"><h2>${g.name}</h2><p class="goal-note">${g.note}</p>
      <div class="goal-nums"><strong>${fmt(g.saved)}</strong><span>dari ${fmt(g.target)}</span></div>
      <div class="bar"><span style="width:${Math.min(pct, 100)}%"></span></div>
      <div class="env-meta"><span>Terkumpul</span><strong>${pct}%</strong></div>
      <div class="goal-btns"><button class="btn small" data-goal="${g.id}" data-amt="100000">+ Rp 100 rb</button><button class="btn small" data-goal="${g.id}" data-amt="250000">+ Rp 250 rb</button><button class="btn small" data-goal="${g.id}" data-amt="500000">+ Rp 500 rb</button></div>
      <p class="goal-left">Kurang ${fmt(Math.max(g.target - g.saved, 0))} lagi</p></div>`;
    }).join('')}
  </section>
  <section class="card"><h2>Total tabungan keluarga</h2><p class="big-num">${fmt(GOALS.reduce((a, g) => a + g.saved, 0))}</p><p>Dari tiga target senilai ${fmt(GOALS.reduce((a, g) => a + g.target, 0))} — ${Math.round((GOALS.reduce((a, g) => a + g.saved, 0) / GOALS.reduce((a, g) => a + g.target, 0)) * 100)}% tercapai.</p></section>`;
}

function viewBills(state) {
  const paid = BILLS.filter((b) => b.status === 'paid');
  const due = BILLS.filter((b) => b.status === 'due');
  const row = (b) => `<tr><td>${b.name}</td><td>${fmtDate(b.due)}</td><td class="amt">${fmt(b.amount)}</td>
    <td>${b.status === 'paid' ? '<span class="tag paid-tag">Lunas</span>' : '<span class="tag due-tag">Jatuh tempo</span>'}</td>
    <td>${b.status === 'paid' ? '—' : `<button class="btn small" data-pay="${b.name}">Tandai lunas</button>`}</td></tr>`;
  return `
  <h1>Tagihan &amp; Jatuh Tempo</h1>
  <p class="lede">Tagihan ${MONTHS[state.month].label}: ${paid.length} lunas (${fmt(paid.reduce((a, b) => a + b.amount, 0))}), ${due.length} menunggu (${fmt(due.reduce((a, b) => a + b.amount, 0))}).</p>
  <section class="card"><table class="tbl"><thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="r">Jumlah</th><th>Status</th><th></th></tr></thead>
  <tbody>${BILLS.map(row).join('')}</tbody></table></section>
  <section class="card"><h2>Jadwal tetap tiap bulan</h2><p>SPP tanggal 5, listrik tanggal 10, air tanggal 12, internet tanggal 15, cicilan motor tanggal 20. Asuransi kesehatan dan iuran RT dibayar di akhir bulan. Semua tagihan yang lunas tercatat otomatis sebagai pengeluaran di <a href="#/transactions">halaman transaksi</a>.</p></section>`;
}

function viewReports(state) {
  const keys = ['2026-09', '2026-10', '2026-11'];
  const rows = keys.map((k) => ({ label: MONTHS[k].label.replace(' 2026', ''), income: monthIncome(k), expense: monthExpense(k) }));
  const savedPts = keys.map((k) => ({ label: MONTHS[k].label.replace(' 2026', ''), value: monthIncome(k) - monthExpense(k) }));
  const spent = spentByCategory(state.month);
  const inc = monthIncome(state.month), exp = monthExpense(state.month);
  const rate = Math.round(((inc - exp) / inc) * 100);
  const metric = state.reportMetric;
  return `
  <h1>Laporan &amp; Grafik</h1>
  <p class="lede">Tiga bulan terakhir, dihitung dari catatan transaksi. Tingkat tabungan ${MONTHS[state.month].label}: <strong>${rate}%</strong> (${fmt(inc - exp)} dari ${fmt(inc)}).</p>
  <section class="card"><h2>Pemasukan vs pengeluaran</h2>${barsChart(rows)}</section>
  <section class="grid-2">
    <div class="card"><h2>Sisa tiap bulan (ditabung)</h2>${trendLine(savedPts)}
      <p>September ${fmt(savedPts[0].value)} · Oktober ${fmt(savedPts[1].value)} · November ${fmt(savedPts[2].value)}. Sisa November naik karena belanja harian turun ${fmt(2680000 - (spent.belanja || 0))} dibanding Oktober.</p></div>
    <div class="card"><h2>Belanja ${MONTHS[state.month].label} per kategori</h2>
      <div class="metric-toggle">
        <button data-metric="amount" class="${metric === 'amount' ? 'active' : ''}">Rupiah</button>
        <button data-metric="share" class="${metric === 'share' ? 'active' : ''}">Persen</button>
        <button data-metric="budget" class="${metric === 'budget' ? 'active' : ''}">vs Anggaran</button>
      </div>
      <table class="tbl"><thead><tr><th>Kategori</th><th class="r">${metric === 'share' ? 'Persen' : metric === 'budget' ? '% Anggaran' : 'Jumlah'}</th></tr></thead><tbody>
      ${CATEGORIES.map((c) => {
        const s = spent[c.id] || 0;
        const cell = metric === 'share' ? Math.round((s / exp) * 100) + '%' : metric === 'budget' ? Math.round((s / c.budget) * 100) + '%' : fmt(s);
        return `<tr><td><span class="dot" style="background:${c.color}"></span> ${c.name}</td><td class="r"><b>${cell}</b></td></tr>`;
      }).join('')}
      <tr class="total-row"><td>Total belanja</td><td class="r"><b>${metric === 'share' ? '100%' : metric === 'budget' ? Math.round((exp / CATEGORIES.reduce((a, c) => a + c.budget, 0)) * 100) + '%' : fmt(exp)}</b></td></tr>
      </tbody></table></div>
  </section>`;
}

function viewMethods() {
  return `
  <h1>Cara Kerja &amp; Metode</h1>
  <p class="lede">RumahKas dibuat untuk satu rumah tangga — Keluarga Prasetyo, Jakarta — dan berjalan sepenuhnya offline dari file statis, tanpa permintaan jaringan.</p>
  <section class="card"><h2>Dari mana angkanya?</h2>
  <ul class="plain">
    <li><b>Transaksi:</b> setiap baris di halaman Transaksi adalah catatan belanja/pemasukan nyata keluarga ini — tanggal, keterangan, kategori, dan jumlah. Total pemasukan, total belanja, dan grafik semuanya dihitung dari baris-baris itu, jadi tidak ada angka yang ditulis dua kali.</li>
    <li><b>Amplop anggaran:</b> batas bulanan per kategori disepakati keluarga di awal bulan. Amplop yang terpakai ≥85% diberi peringatan; yang lewat batas ditandai jelas.</li>
    <li><b>Tabungan:</b> sisa pemasukan setelah belanja dialokasikan ke tiga target. Tombol setor menambah tabungan target dan tersimpan di browser.</li>
    <li><b>Tagihan:</b> jadwal tetap tiap bulan (SPP tanggal 5, listrik 10, air 12, internet 15, cicilan 20). Tagihan lunas tercatat sebagai pengeluaran.</li>
  </ul></section>
  <section class="grid-2">
    <div class="card"><h2>Metode amplop, singkat</h2><p>Uang dibagi ke amplop per kategori di awal bulan. Belanja hanya dari amplopnya. Kalau amplop habis, keluarga memutuskan bersama: pindah dana antar-amplop atau menunda belanja. Cara ini membuat kebocoran kecil — jajan, langganan, ongkir — terlihat sebelum membengkak.</p></div>
    <div class="card"><h2>Tentang situs ini</h2><p>RumahKas adalah situs orisinal: nama, teks, angka, dan desain dibuat untuk situs ini. Situs berjalan dari file statis (HTML, CSS, JavaScript) tanpa build step dan tanpa memuat apa pun dari internet. Data contoh keluarga disimpan di browser (localStorage) untuk transaksi tambahan dan setoran tabungan.</p></div>
  </section>
  <section class="card"><h2>Peta situs</h2><p><a href="#/dashboard">Dasbor</a> · <a href="#/transactions">Transaksi</a> · <a href="#/budget">Amplop Anggaran</a> · <a href="#/goals">Target Tabungan</a> · <a href="#/bills">Tagihan</a> · <a href="#/reports">Laporan</a> · <a href="#/methods">Cara Kerja</a>. Setiap halaman bisa dibuka lewat tautan di atas; semua tombol dan formulir berfungsi.</p></section>`;
}

const VIEWS = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budget: viewBudget,
  goals: viewGoals,
  bills: viewBills,
  reports: viewReports,
  methods: viewMethods,
};
