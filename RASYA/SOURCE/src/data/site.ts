import { formatPhoneDisplay, normalizePhone } from '../utils/phone';

// =====================================================================
// KONTAK & KONFIGURASI STUDIO
// Nilai kontak TIDAK ditulis di sini. Isi di blok `window.RASYA_CONFIG`
// pada index.html (paling atas, ada komentar petunjuk). Selama kosong,
// website tidak menampilkan data kontak palsu.
// =====================================================================
interface RuntimeConfig {
  whatsappNumber?: string;
  email?: string;
  instagram?: string;
  behance?: string;
  notifyWebhook?: string;
  availabilityUrl?: string;
  unavailableDates?: string[];
}

declare global {
  interface Window {
    RASYA_CONFIG?: RuntimeConfig;
  }
}

const cfg: RuntimeConfig = (typeof window !== 'undefined' && window.RASYA_CONFIG) || {};
const clean = (s?: string) => (s ?? '').trim();

const PLACEHOLDER_NUMBERS = ['6281234567890', '628123456789', '6280000000000', '62812345678'];
const PLACEHOLDER_EMAIL = /(example\.|placeholder|rasya\.studio|your@|email@)/i;

export const site = {
  name: 'RASYA',
  fullName: 'RASYA — Photography & Creative Studio',
  tagline: 'Capturing Moments, Creating Stories.',
  location: 'Indonesia',

  whatsappNumber: normalizePhone(clean(cfg.whatsappNumber)),
  email: clean(cfg.email),
  instagram: clean(cfg.instagram),
  behance: clean(cfg.behance),

  /** URL webhook (Make / n8n / Zapier / Formspree) yang dipanggil tiap ada permintaan booking baru. */
  notifyWebhook: clean(cfg.notifyWebhook),
  /** URL JSON berisi daftar tanggal tidak tersedia: ["2026-12-25", ...] atau { "dates": [...] }. */
  availabilityUrl: clean(cfg.availabilityUrl),
  unavailableDates: Array.isArray(cfg.unavailableDates) ? cfg.unavailableDates : [],

  // Aturan booking
  maxBookingsPerDay: 1,
  minLeadDays: 2, // booking paling cepat H+2
  bookingWindowMonths: 6, // kalender terbuka 6 bulan ke depan
};

export const hasWhatsApp =
  site.whatsappNumber.length >= 10 &&
  site.whatsappNumber.length <= 15 &&
  !PLACEHOLDER_NUMBERS.includes(site.whatsappNumber);

export const hasEmail = /^\S+@\S+\.\S+$/.test(site.email) && !PLACEHOLDER_EMAIL.test(site.email);
export const hasInstagram = /^https?:\/\//i.test(site.instagram);
export const hasBehance = /^https?:\/\//i.test(site.behance);
export const isConfigured = hasWhatsApp || hasEmail;

/** true saat dibuka dari file lokal / localhost — dipakai untuk menampilkan petunjuk setup. */
export const isLocalPreview =
  typeof location !== 'undefined' &&
  (location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));

const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export interface Channel {
  label: string;
  value: string;
  href: string;
  external: boolean;
}

/** Hanya kanal yang benar-benar sudah dikonfigurasi. */
export function getChannels(): Channel[] {
  const list: Channel[] = [];
  if (hasEmail) list.push({ label: 'Email', value: site.email, href: `mailto:${site.email}`, external: false });
  if (hasWhatsApp)
    list.push({
      label: 'WhatsApp',
      value: formatPhoneDisplay(site.whatsappNumber),
      href: `https://wa.me/${site.whatsappNumber}`,
      external: true,
    });
  if (hasInstagram) list.push({ label: 'Instagram', value: handle(site.instagram), href: site.instagram, external: true });
  if (hasBehance) list.push({ label: 'Behance', value: handle(site.behance), href: site.behance, external: true });
  return list;
}

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Photography', to: '/photography' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'About', to: '/about' },
  { label: 'Booking', to: '/booking' },
  { label: 'Contact', to: '/contact' },
];

export const introPillars = [
  { title: 'Photography', text: 'Cahaya, momen, dan komposisi — direkam dengan sabar dan rasa ingin tahu.' },
  { title: 'Visual Storytelling', text: 'Satu bingkai jarang cukup. Saya merangkai gambar menjadi cerita yang utuh.' },
  { title: 'Independent Projects', text: 'Buku foto, game, dan eksperimen visual — karya di luar pesanan klien.' },
  { title: 'Creative Development', text: 'Belajar terus: dari teknik kamera hingga desain, kode, dan proses kreatif.' },
];
