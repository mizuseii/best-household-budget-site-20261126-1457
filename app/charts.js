// RumahKas — charts: one job, hand-rolled SVG charts (no library, no network).
// donutChart(spentMap) -> SVG string: spending share per category.
// barsChart(rows) -> SVG string: grouped income-vs-expense bars per month.

function donutChart(spent) {
  const total = Object.values(spent).reduce((a, b) => a + b, 0) || 1;
  const size = 220, r = 84, cx = 110, cy = 110;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  let parts = '';
  for (const c of CATEGORIES) {
    const v = spent[c.id] || 0;
    if (v <= 0) continue;
    const frac = v / total;
    const len = Math.max(frac * circ - 2, 0.5);
    parts += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.color}" stroke-width="34" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
  }
  const pct = Math.round((spent.belanja || 0) / total * 100);
  return `<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Donat belanja per kategori">
    <circle cx="110" cy="110" r="84" fill="none" stroke="#eef1ee" stroke-width="34" />
    <g transform="rotate(-90 110 110)">${parts}</g>
    <text x="110" y="104" text-anchor="middle" font-size="26" font-weight="800" fill="#14261c">${pct}%</text>
    <text x="110" y="126" text-anchor="middle" font-size="11" fill="#5b6b60">Belanja Harian</text>
    <text x="110" y="142" text-anchor="middle" font-size="11" fill="#5b6b60">dari total belanja</text>
  </svg>`;
}

function barsChart(rows) {
  // rows: [{label, income, expense}]
  const W = 640, H = 260, padL = 64, padB = 30, padT = 18;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.expense))) * 1.08;
  const plotW = W - padL - 16, plotH = H - padT - padB;
  const groupW = plotW / rows.length;
  const barW = Math.min(52, groupW / 3.2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Pemasukan vs pengeluaran per bulan">`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    const val = max * (1 - i / 4);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - 16}" y2="${y}" stroke="#e6eae6" stroke-width="1" />`;
    svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#7a887e">${fmtShort(Math.round(val))}</text>`;
  }
  rows.forEach((row, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = (row.income / max) * plotH;
    const eh = (row.expense / max) * plotH;
    svg += `<rect x="${(gx - barW - 4).toFixed(1)}" y="${(padT + plotH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="4" fill="#2e7d5b" />`;
    svg += `<rect x="${(gx + 4).toFixed(1)}" y="${(padT + plotH - eh).toFixed(1)}" width="${barW}" height="${eh.toFixed(1)}" rx="4" fill="#d97706" />`;
    svg += `<text x="${gx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="#33413a">${row.label}</text>`;
    svg += `<text x="${(gx - barW / 2 - 4).toFixed(1)}" y="${(padT + plotH - ih - 6).toFixed(1)}" text-anchor="middle" font-size="10" fill="#2e7d5b">${fmtShort(row.income)}</text>`;
    svg += `<text x="${(gx + barW / 2 + 4).toFixed(1)}" y="${(padT + plotH - eh - 6).toFixed(1)}" text-anchor="middle" font-size="10" fill="#b45309">${fmtShort(row.expense)}</text>`;
  });
  svg += `<g font-size="12" fill="#33413a"><rect x="${padL}" y="2" width="12" height="12" rx="3" fill="#2e7d5b" /><text x="${padL + 18}" y="12">Pemasukan</text><rect x="${padL + 110}" y="2" width="12" height="12" rx="3" fill="#d97706" /><text x="${padL + 128}" y="12">Pengeluaran</text></g>`;
  svg += '</svg>';
  return svg;
}

function trendLine(points) {
  // points: [{label, value}] -> simple SVG line chart of savings per month
  const W = 640, H = 200, padL = 64, padB = 28, padT = 16;
  const max = Math.max(...points.map((p) => p.value)) * 1.15;
  const min = 0;
  const plotW = W - padL - 16, plotH = H - padT - padB;
  const stepX = points.length > 1 ? plotW / (points.length - 1) : plotW;
  const xy = points.map((p, i) => {
    const x = padL + i * stepX;
    const y = padT + plotH - ((p.value - min) / (max - min)) * plotH;
    return { x, y, p };
  });
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Tren tabungan per bulan">`;
  for (let i = 0; i <= 3; i++) {
    const y = padT + (plotH * i) / 3;
    const val = max * (1 - i / 3);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - 16}" y2="${y}" stroke="#e6eae6" stroke-width="1" />`;
    svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#7a887e">${fmtShort(Math.round(val))}</text>`;
  }
  const line = xy.map((q, i) => (i === 0 ? 'M' : 'L') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ');
  svg += `<path d="${line}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linejoin="round" />`;
  for (const [i, q] of xy.entries()) {
    svg += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="5" fill="#2563eb" stroke="#fff" stroke-width="2" />`;
    const anchor = i === 0 ? 'start' : i === xy.length - 1 ? 'end' : 'middle';
    const lx = i === 0 ? q.x + 9 : i === xy.length - 1 ? q.x - 9 : q.x;
    svg += `<text x="${lx.toFixed(1)}" y="${(q.y - 12).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="700" fill="#1e40af">${fmtShort(q.p.value)}</text>`;
    svg += `<text x="${q.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="#33413a">${q.p.label}</text>`;
  }
  svg += '</svg>';
  return svg;
}
