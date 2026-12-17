import type { BlockedDate, Booking, BookingInput, BookingStatus } from '../types/booking';
import { nextStatuses } from '../types/booking';
import { getPackage, getService } from '../data/services';

/**
 * Lapisan data booking.
 *
 * Implementasi bawaan memakai localStorage (hanya di browser ini). Untuk sistem booking
 * sungguhan, buat objek lain yang memenuhi interface `BookingRepository` (mis. memanggil
 * REST API / Supabase / Firebase) lalu ganti ekspor `bookingRepository` di bawah.
 * Seluruh UI (form, kalender, admin) hanya bergantung pada interface ini.
 */
export interface BookingRepository {
  list(): Promise<Booking[]>;
  create(input: BookingInput, source?: Booking['source']): Promise<Booking>;
  updateStatus(id: string, status: BookingStatus, note?: string): Promise<Booking | null>;
  remove(id: string): Promise<void>;
  clearAll(): Promise<void>;
  listBlocked(): Promise<BlockedDate[]>;
  setBlocked(date: string, blocked: boolean, reason?: string): Promise<void>;
  subscribe(cb: () => void): () => void;
}

const KEY_BOOKINGS = 'rasya.bookings.v1';
const KEY_BLOCKED = 'rasya.blocked.v1';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage penuh / diblokir — abaikan */
  }
}

if (typeof window !== 'undefined') {
  // sinkron antar tab
  window.addEventListener('storage', (e) => {
    if (e.key === KEY_BOOKINGS || e.key === KEY_BLOCKED) emit();
  });
}

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function newBookingCode(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `RS-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export const bookingRepository: BookingRepository = {
  async list() {
    return read<Booking>(KEY_BOOKINGS).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async create(input, source = 'website') {
    const now = new Date().toISOString();
    const service = getService(input.serviceId);
    const pkg = getPackage(input.serviceId, input.packageId);
    const booking: Booking = {
      ...input,
      id: uid(),
      code: newBookingCode(),
      serviceLabel: service?.label ?? input.serviceId,
      packageLabel: pkg ? `${pkg.name} · ${pkg.duration}` : input.packageId,
      status: 'pending',
      source,
      createdAt: now,
      updatedAt: now,
      history: [{ status: 'pending', at: now }],
    };
    write(KEY_BOOKINGS, [booking, ...read<Booking>(KEY_BOOKINGS)]);
    emit();
    return booking;
  },

  async updateStatus(id, status, note) {
    const all = read<Booking>(KEY_BOOKINGS);
    const i = all.findIndex((b) => b.id === id);
    if (i < 0) return null;
    const current = all[i];
    if (current.status !== status && !nextStatuses[current.status].includes(status)) return null;
    const now = new Date().toISOString();
    const updated: Booking = {
      ...current,
      status,
      updatedAt: now,
      history: [...current.history, { status, at: now, note }],
    };
    all[i] = updated;
    write(KEY_BOOKINGS, all);
    emit();
    return updated;
  },

  async remove(id) {
    write(KEY_BOOKINGS, read<Booking>(KEY_BOOKINGS).filter((b) => b.id !== id));
    emit();
  },

  async clearAll() {
    write(KEY_BOOKINGS, []);
    write(KEY_BLOCKED, []);
    emit();
  },

  async listBlocked() {
    return read<BlockedDate>(KEY_BLOCKED).sort((a, b) => a.date.localeCompare(b.date));
  },

  async setBlocked(date, blocked, reason) {
    const rest = read<BlockedDate>(KEY_BLOCKED).filter((d) => d.date !== date);
    write(KEY_BLOCKED, blocked ? [...rest, { date, reason }] : rest);
    emit();
  },

  subscribe(cb) {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  },
};
