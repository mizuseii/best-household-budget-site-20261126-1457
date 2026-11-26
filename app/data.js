// RumahKas — household budget data: one job, the figures.
// Household: Keluarga Prasetyo, Jakarta. Currency: Indonesian rupiah (IDR).
// Every total the site shows is computed from these rows, never typed twice,
// so the dashboard, envelopes, reports and tables always agree with each other.

const CATEGORIES = [
  { id: 'belanja',    name: 'Belanja Harian',        budget: 3000000, color: '#2e7d5b' },
  { id: 'makan',      name: 'Makan di Luar',         budget: 900000,  color: '#d97706' },
  { id: 'transport',  name: 'Transport',             budget: 1200000, color: '#2563eb' },
  { id: 'tagihan',    name: 'Listrik, Air & Internet', budget: 1150000, color: '#7c3aed' },
  { id: 'cicilan',    name: 'Cicilan Motor',         budget: 1850000, color: '#be185d' },
  { id: 'kesehatan',  name: 'Kesehatan',             budget: 600000,  color: '#0891b2' },
  { id: 'hiburan',    name: 'Hiburan & Langganan',   budget: 500000,  color: '#65a30d' },
  { id: 'pendidikan', name: 'Pendidikan Anak',       budget: 800000,  color: '#0f766e' },
  { id: 'pakaian',    name: 'Rumah & Pakaian',       budget: 500000,  color: '#c026d3' },
];

const MONTHS = {
  '2026-11': {
    label: 'November 2026',
    income: [
      { date: '2026-11-01', desc: 'Gaji bulanan', amount: 10500000 },
      { date: '2026-11-08', desc: 'Freelance desain', amount: 1250000 },
      { date: '2026-11-20', desc: 'Bunga tabungan', amount: 120000 },
      { date: '2026-11-25', desc: 'Jual barang bekas', amount: 580000 },
    ],
    expenses: [
      { date: '2026-11-02', desc: 'Pasar Minggu — sayur & buah', cat: 'belanja', amount: 685000 },
      { date: '2026-11-08', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 542500 },
      { date: '2026-11-15', desc: 'Pasar Minggu — daging & ikan', cat: 'belanja', amount: 610000 },
      { date: '2026-11-22', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 575000 },
      { date: '2026-11-03', desc: 'Warteg Bahari — makan siang', cat: 'makan', amount: 128000 },
      { date: '2026-11-07', desc: 'Ayam Geprek — makan malam keluarga', cat: 'makan', amount: 96500 },
      { date: '2026-11-12', desc: 'Restoran Sederhana — makan bersama', cat: 'makan', amount: 210000 },
      { date: '2026-11-19', desc: 'Bakso Pakde — makan siang', cat: 'makan', amount: 154000 },
      { date: '2026-11-24', desc: 'Kopi & roti — sarapan', cat: 'makan', amount: 175500 },
      { date: '2026-11-04', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 350000 },
      { date: '2026-11-11', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 285000 },
      { date: '2026-11-16', desc: 'Tol & parkir', cat: 'transport', amount: 150000 },
      { date: '2026-11-21', desc: 'Ojek online', cat: 'transport', amount: 200000 },
      { date: '2026-11-10', desc: 'PLN — listrik', cat: 'tagihan', amount: 486000 },
      { date: '2026-11-12', desc: 'PDAM — air', cat: 'tagihan', amount: 145000 },
      { date: '2026-11-15', desc: 'Internet — wifi rumah', cat: 'tagihan', amount: 456000 },
      { date: '2026-11-20', desc: 'Cicilan motor', cat: 'cicilan', amount: 1850000 },
      { date: '2026-11-06', desc: 'Apotek — obat & vitamin', cat: 'kesehatan', amount: 185000 },
      { date: '2026-11-17', desc: 'Klinik — periksa anak', cat: 'kesehatan', amount: 135000 },
      { date: '2026-11-01', desc: 'Streaming — langganan bulanan', cat: 'hiburan', amount: 54000 },
      { date: '2026-11-14', desc: 'Bioskop — nonton keluarga', cat: 'hiburan', amount: 180000 },
      { date: '2026-11-23', desc: 'Langganan gim', cat: 'hiburan', amount: 252000 },
      { date: '2026-11-05', desc: 'SPP sekolah anak', cat: 'pendidikan', amount: 500000 },
      { date: '2026-11-09', desc: 'Buku & alat tulis', cat: 'pendidikan', amount: 300000 },
      { date: '2026-11-13', desc: 'Seragam sekolah', cat: 'pakaian', amount: 237000 },
      { date: '2026-11-26', desc: 'Sprei & handuk', cat: 'pakaian', amount: 175000 },
    ],
  },
  '2026-10': {
    label: 'Oktober 2026',
    income: [
      { date: '2026-10-01', desc: 'Gaji bulanan', amount: 10500000 },
      { date: '2026-10-12', desc: 'Freelance desain', amount: 900000 },
      { date: '2026-10-20', desc: 'Bunga tabungan', amount: 115000 },
      { date: '2026-10-27', desc: 'Jual barang bekas', amount: 585000 },
    ],
    expenses: [
      { date: '2026-10-03', desc: 'Pasar Minggu — sayur & buah', cat: 'belanja', amount: 720000 },
      { date: '2026-10-10', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 655000 },
      { date: '2026-10-17', desc: 'Pasar Minggu — daging & ikan', cat: 'belanja', amount: 690000 },
      { date: '2026-10-24', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 615000 },
      { date: '2026-10-05', desc: 'Warteg Bahari — makan siang', cat: 'makan', amount: 145000 },
      { date: '2026-10-11', desc: 'Restoran — makan bersama', cat: 'makan', amount: 289000 },
      { date: '2026-10-18', desc: 'Bakso Pakde — makan siang', cat: 'makan', amount: 168000 },
      { date: '2026-10-25', desc: 'Ayam Geprek — makan malam', cat: 'makan', amount: 210000 },
      { date: '2026-10-06', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 380000 },
      { date: '2026-10-13', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 310000 },
      { date: '2026-10-20', desc: 'Tol & parkir', cat: 'transport', amount: 350000 },
      { date: '2026-10-10', desc: 'PLN — listrik', cat: 'tagihan', amount: 492000 },
      { date: '2026-10-12', desc: 'PDAM — air', cat: 'tagihan', amount: 148000 },
      { date: '2026-10-15', desc: 'Internet — wifi rumah', cat: 'tagihan', amount: 462000 },
      { date: '2026-10-20', desc: 'Cicilan motor', cat: 'cicilan', amount: 1850000 },
      { date: '2026-10-07', desc: 'Apotek — obat & vitamin', cat: 'kesehatan', amount: 230000 },
      { date: '2026-10-19', desc: 'Klinik — periksa anak', cat: 'kesehatan', amount: 180000 },
      { date: '2026-10-01', desc: 'Streaming — langganan bulanan', cat: 'hiburan', amount: 54000 },
      { date: '2026-10-15', desc: 'Bioskop — nonton keluarga', cat: 'hiburan', amount: 196000 },
      { date: '2026-10-22', desc: 'Langganan gim', cat: 'hiburan', amount: 270000 },
      { date: '2026-10-05', desc: 'SPP sekolah anak', cat: 'pendidikan', amount: 500000 },
      { date: '2026-10-09', desc: 'Buku & alat tulis', cat: 'pendidikan', amount: 300000 },
      { date: '2026-10-14', desc: 'Baju anak', cat: 'pakaian', amount: 388000 },
      { date: '2026-10-28', desc: 'Peralatan rumah', cat: 'pakaian', amount: 258000 },
    ],
  },
  '2026-09': {
    label: 'September 2026',
    income: [
      { date: '2026-09-01', desc: 'Gaji bulanan', amount: 10500000 },
      { date: '2026-09-12', desc: 'Freelance desain', amount: 750000 },
      { date: '2026-09-20', desc: 'Bunga tabungan', amount: 110000 },
      { date: '2026-09-27', desc: 'Jual barang bekas', amount: 540000 },
    ],
    expenses: [
      { date: '2026-09-05', desc: 'Pasar Minggu — sayur & buah', cat: 'belanja', amount: 640000 },
      { date: '2026-09-12', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 590000 },
      { date: '2026-09-19', desc: 'Pasar Minggu — daging & ikan', cat: 'belanja', amount: 655000 },
      { date: '2026-09-26', desc: 'Supermarket — belanja mingguan', cat: 'belanja', amount: 655000 },
      { date: '2026-09-06', desc: 'Warteg Bahari — makan siang', cat: 'makan', amount: 132000 },
      { date: '2026-09-13', desc: 'Restoran — makan bersama', cat: 'makan', amount: 246000 },
      { date: '2026-09-20', desc: 'Bakso Pakde — makan siang', cat: 'makan', amount: 148000 },
      { date: '2026-09-27', desc: 'Kopi & roti — sarapan', cat: 'makan', amount: 172000 },
      { date: '2026-09-07', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 340000 },
      { date: '2026-09-14', desc: 'SPBU Pertamina — bensin', cat: 'transport', amount: 290000 },
      { date: '2026-09-21', desc: 'Tol & parkir', cat: 'transport', amount: 330000 },
      { date: '2026-09-10', desc: 'PLN — listrik', cat: 'tagihan', amount: 478000 },
      { date: '2026-09-12', desc: 'PDAM — air', cat: 'tagihan', amount: 142000 },
      { date: '2026-09-15', desc: 'Internet — wifi rumah', cat: 'tagihan', amount: 448000 },
      { date: '2026-09-20', desc: 'Cicilan motor', cat: 'cicilan', amount: 1850000 },
      { date: '2026-09-08', desc: 'Apotek — obat & vitamin', cat: 'kesehatan', amount: 165000 },
      { date: '2026-09-18', desc: 'Klinik — periksa anak', cat: 'kesehatan', amount: 120000 },
      { date: '2026-09-01', desc: 'Streaming — langganan bulanan', cat: 'hiburan', amount: 54000 },
      { date: '2026-09-16', desc: 'Bioskop — nonton keluarga', cat: 'hiburan', amount: 171000 },
      { date: '2026-09-24', desc: 'Langganan gim', cat: 'hiburan', amount: 220000 },
      { date: '2026-09-05', desc: 'SPP sekolah anak', cat: 'pendidikan', amount: 500000 },
      { date: '2026-09-09', desc: 'Buku & alat tulis', cat: 'pendidikan', amount: 300000 },
      { date: '2026-09-15', desc: 'Baju anak', cat: 'pakaian', amount: 472000 },
      { date: '2026-09-29', desc: 'Peralatan rumah', cat: 'pakaian', amount: 362000 },
    ],
  },
};

const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 15000000, saved: 9250000, note: 'Target 6x pengeluaran bulanan' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 6000000, saved: 3400000, note: 'Pantai Anyer, libur sekolah Juni' },
  { id: 'motor', name: 'DP Motor Baru', target: 8000000, saved: 2100000, note: 'Ganti motor lama tahun depan' },
];

const BILLS = [
  { name: 'SPP Sekolah Anak', due: '2026-11-05', amount: 500000, status: 'paid' },
  { name: 'Listrik PLN', due: '2026-11-10', amount: 486000, status: 'paid' },
  { name: 'Air PDAM', due: '2026-11-12', amount: 145000, status: 'paid' },
  { name: 'Internet Wifi Rumah', due: '2026-11-15', amount: 456000, status: 'paid' },
  { name: 'Cicilan Motor', due: '2026-11-20', amount: 1850000, status: 'paid' },
  { name: 'Asuransi Kesehatan', due: '2026-11-28', amount: 625000, status: 'due' },
  { name: 'Iuran RT', due: '2026-11-30', amount: 50000, status: 'due' },
];

// ---- derived figures: computed, never hand-typed ----
function sum(arr) { return arr.reduce((a, b) => a + b.amount, 0); }
function monthIncome(key) { return sum(MONTHS[key].income); }
function monthExpense(key) { return sum(MONTHS[key].expenses); }
function spentByCategory(key) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of MONTHS[key].expenses) out[t.cat] += t.amount;
  return out;
}
function categoryName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}
function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#666';
}
function fmt(n) { return 'Rp ' + n.toLocaleString('id-ID'); }
function fmtShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (n >= 1000) return 'Rp ' + (n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' rb';
  return fmt(n);
}
function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1] + ' ' + y;
}
