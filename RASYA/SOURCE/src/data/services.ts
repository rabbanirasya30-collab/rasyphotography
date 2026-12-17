// =====================================================================
// LAYANAN & HARGA
// PENTING: angka harga di bawah ini adalah CONTOH awal agar halaman terlihat
// utuh. Ganti dengan tarif asli Anda sebelum website dipublikasikan.
// `price: null` = harga ditentukan lewat diskusi (tampil sebagai "Sesuai penawaran").
// =====================================================================
export interface ServicePackage {
  id: string;
  name: string;
  duration: string;
  price: number | null;
  includes: string[];
}

export interface Service {
  id: string;
  label: string;
  desc: string;
  packages: ServicePackage[];
}

export const services: Service[] = [
  {
    id: 'portrait',
    label: 'Portrait Photography',
    desc: 'Potret personal atau profesional dengan arahan natural dan cahaya yang dijaga.',
    packages: [
      { id: 'mini', name: 'Mini', duration: '1 jam', price: 750000, includes: ['1 lokasi', '15 foto hasil edit', 'Galeri online'] },
      { id: 'standard', name: 'Standard', duration: '2 jam', price: 1400000, includes: ['1–2 lokasi', '30 foto hasil edit', 'Galeri online'] },
      { id: 'extended', name: 'Extended', duration: '4 jam', price: 2500000, includes: ['Hingga 3 lokasi', '60 foto hasil edit', 'Galeri online'] },
    ],
  },
  {
    id: 'personal',
    label: 'Personal Photoshoot',
    desc: 'Sesi pribadi: solo, couple, atau keluarga — santai dan tanpa kaku.',
    packages: [
      { id: 'solo-couple', name: 'Solo / Couple', duration: '1,5 jam', price: 1200000, includes: ['1–2 orang', '25 foto hasil edit', 'Galeri online'] },
      { id: 'family', name: 'Family', duration: '2 jam', price: 1800000, includes: ['Hingga 6 orang', '35 foto hasil edit', 'Galeri online'] },
    ],
  },
  {
    id: 'event',
    label: 'Event Documentation',
    desc: 'Dokumentasi acara dengan gaya candid dan storytelling.',
    packages: [
      { id: 'half-day', name: 'Half Day', duration: '4 jam', price: 3000000, includes: ['Liputan candid', '100+ foto hasil edit', 'Galeri online'] },
      { id: 'full-day', name: 'Full Day', duration: '8 jam', price: 5500000, includes: ['Liputan candid', '200+ foto hasil edit', 'Galeri online'] },
    ],
  },
  {
    id: 'product',
    label: 'Product Photography',
    desc: 'Foto produk bersih untuk katalog, marketplace, dan media sosial.',
    packages: [
      { id: 'starter', name: 'Starter', duration: '2 jam', price: 1000000, includes: ['Hingga 10 produk', 'Background polos', 'File siap unggah'] },
      { id: 'catalog', name: 'Catalog', duration: '4 jam', price: 2200000, includes: ['Hingga 25 produk', 'Background polos / styling ringan', 'File siap unggah'] },
    ],
  },
  {
    id: 'creative',
    label: 'Creative Photography',
    desc: 'Konsep visual khusus: editorial, kampanye, atau proyek eksperimen.',
    packages: [
      { id: 'concept', name: 'Concept Session', duration: '3 jam', price: 2500000, includes: ['Diskusi konsep', 'Moodboard', '30 foto hasil edit'] },
      { id: 'custom', name: 'Custom', duration: 'Sesuai kebutuhan', price: null, includes: ['Brief & penawaran khusus'] },
    ],
  },
];

export const getService = (id: string) => services.find((s) => s.id === id);
export const getPackage = (serviceId: string, packageId: string) =>
  getService(serviceId)?.packages.find((p) => p.id === packageId);

export const formatIDR = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
export const priceLabel = (n: number | null) => (n === null ? 'Sesuai penawaran' : formatIDR(n));

export const lowestPrice = (s: Service): number | null => {
  const prices = s.packages.map((p) => p.price).filter((p): p is number => p !== null);
  return prices.length ? Math.min(...prices) : null;
};

export const budgetRanges: { label: string; min: number; max: number }[] = [
  { label: 'Di bawah Rp 1.000.000', min: 0, max: 999999 },
  { label: 'Rp 1.000.000 – Rp 3.000.000', min: 1000000, max: 3000000 },
  { label: 'Rp 3.000.000 – Rp 5.000.000', min: 3000001, max: 5000000 },
  { label: 'Rp 5.000.000 – Rp 10.000.000', min: 5000001, max: 10000000 },
  { label: 'Di atas Rp 10.000.000', min: 10000001, max: Infinity },
];
export const BUDGET_UNKNOWN = 'Belum tahu / diskusi dulu';
export const budgetOptions = [...budgetRanges.map((b) => b.label), BUDGET_UNKNOWN];

export const budgetForPrice = (price: number | null): string =>
  price === null ? BUDGET_UNKNOWN : budgetRanges.find((b) => price >= b.min && price <= b.max)?.label ?? BUDGET_UNKNOWN;

export const bookingSteps = [
  { title: 'Kirim permintaan', text: 'Pilih sesi dan tanggal, isi detail singkat, lalu kirim.' },
  { title: 'Saya cek jadwal', text: 'Saya memeriksa ketersediaan dan kebutuhan Anda.' },
  { title: 'Konfirmasi', text: 'Booking baru dianggap pasti setelah saya menyetujui dan membalas lewat WhatsApp.' },
  { title: 'Sesi foto', text: 'Kita bertemu di lokasi dan tanggal yang disepakati.' },
];
