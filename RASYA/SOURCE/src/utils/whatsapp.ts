import { hasWhatsApp, site } from '../data/site';
import { normalizePhone } from './phone';
import { formatDateId } from './date';
import type { Booking } from '../types/booking';
import { getPackage, priceLabel } from '../data/services';

export function waLink(number: string, message: string): string {
  return `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(message)}`;
}

/** Buka WhatsApp di tab baru. Mengembalikan false jika diblokir browser (pop-up blocker). */
export function openWhatsApp(number: string, message: string): boolean {
  // Catatan: opsi 'noopener' membuat window.open selalu mengembalikan null, jadi opener diputus manual.
  const w = window.open(waLink(number, message), '_blank');
  if (!w) return false;
  try {
    w.opener = null;
  } catch {
    /* abaikan */
  }
  return true;
}

/** Pesan permintaan booking dari klien ke studio. TIDAK menyatakan booking sudah pasti. */
export function buildBookingMessage(b: Booking): string {
  const pkg = getPackage(b.serviceId, b.packageId);
  return [
    `Halo ${site.name}, saya ingin mengajukan booking sesi foto.`,
    `Kode permintaan: ${b.code}`,
    '',
    `*Nama:* ${b.name}`,
    `*WhatsApp:* ${b.whatsapp}`,
    `*Email:* ${b.email}`,
    `*Layanan:* ${b.serviceLabel}`,
    `*Paket / durasi:* ${b.packageLabel}${pkg ? ` (${priceLabel(pkg.price)})` : ''}`,
    `*Tanggal:* ${formatDateId(b.date)}`,
    `*Lokasi:* ${b.location}`,
    `*Estimasi budget:* ${b.budget}`,
    '',
    '*Kebutuhan:*',
    b.description,
    '',
    'Mohon dicek ketersediaan jadwalnya. Saya menunggu konfirmasi dari Anda. Terima kasih!',
  ].join('\n');
}

/** Dikirim fotografer ke klien SETELAH fotografer menyetujui. */
export function buildConfirmationMessage(b: Booking): string {
  return [
    `Halo ${b.name}, terima kasih sudah mengajukan booking di ${site.name}.`,
    '',
    `Booking Anda *DIKONFIRMASI* (kode ${b.code}):`,
    `• Layanan: ${b.serviceLabel} — ${b.packageLabel}`,
    `• Tanggal: ${formatDateId(b.date)}`,
    `• Lokasi: ${b.location}`,
    '',
    'Detail teknis dan pembayaran akan kita bahas di chat ini. Sampai jumpa di sesi foto!',
  ].join('\n');
}

export function buildCancellationMessage(b: Booking, reason?: string): string {
  return [
    `Halo ${b.name}, mohon maaf — permintaan booking ${b.code} (${formatDateId(b.date)}) tidak dapat kami lanjutkan.`,
    reason ? `Alasan: ${reason}` : '',
    'Anda bisa mengajukan tanggal lain kapan saja. Terima kasih atas pengertiannya.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildContactMessage(name: string, email: string, message: string): string {
  return [`Halo ${site.name},`, '', message, '', `— ${name} (${email})`].join('\n');
}

export const studioWhatsAppAvailable = hasWhatsApp;
