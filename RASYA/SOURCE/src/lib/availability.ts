import { site } from '../data/site';
import type { BlockedDate, Booking } from '../types/booking';
import { addDays, addMonths, toISO } from '../utils/date';

export type UnavailableMap = Map<string, string>;

export const minBookableISO = () => toISO(addDays(new Date(), site.minLeadDays));
export const maxBookableISO = () => toISO(addMonths(new Date(), site.bookingWindowMonths));

/** Ambil daftar tanggal tidak tersedia dari URL JSON (opsional, dikonfigurasi di index.html). */
export async function loadRemoteUnavailable(): Promise<string[]> {
  if (!site.availabilityUrl) return [];
  try {
    const res = await fetch(site.availabilityUrl, { cache: 'no-store' });
    if (!res.ok) return [];
    const json: unknown = await res.json();
    const list = Array.isArray(json) ? json : (json as { dates?: unknown })?.dates;
    return Array.isArray(list) ? list.filter((d): d is string => typeof d === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Gabungkan semua sumber ketersediaan:
 *  1) tanggal yang diblokir fotografer (admin / config / URL remote)
 *  2) tanggal yang sudah penuh karena booking Confirmed
 */
export function computeUnavailable(bookings: Booking[], blocked: BlockedDate[], remote: string[]): UnavailableMap {
  const map: UnavailableMap = new Map();
  site.unavailableDates.forEach((d) => map.set(d, 'Tidak tersedia'));
  remote.forEach((d) => map.set(d, 'Tidak tersedia'));
  blocked.forEach((b) => map.set(b.date, b.reason || 'Tidak tersedia'));

  const confirmedPerDay = new Map<string, number>();
  bookings
    .filter((b) => b.status === 'confirmed')
    .forEach((b) => confirmedPerDay.set(b.date, (confirmedPerDay.get(b.date) ?? 0) + 1));
  confirmedPerDay.forEach((n, d) => {
    if (n >= site.maxBookingsPerDay) map.set(d, 'Sudah penuh');
  });
  return map;
}

/** Alasan tanggal tidak bisa dipilih, atau null jika boleh. */
export function dateProblem(iso: string, unavailable: UnavailableMap): string | null {
  if (!iso) return 'Pilih tanggal pemotretan.';
  if (iso < minBookableISO()) return `Booking paling cepat H+${site.minLeadDays}.`;
  if (iso > maxBookableISO()) return `Kalender baru dibuka sampai ${site.bookingWindowMonths} bulan ke depan.`;
  const reason = unavailable.get(iso);
  return reason ? `Tanggal ini ${reason.toLowerCase()}. Pilih tanggal lain.` : null;
}
