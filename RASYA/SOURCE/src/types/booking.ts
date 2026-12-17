export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const BOOKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export const statusLabel: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/** Alur status yang diizinkan. Completed & Cancelled adalah status akhir. */
export const nextStatuses: Record<BookingStatus, BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export interface BookingInput {
  name: string;
  email: string;
  whatsapp: string;
  serviceId: string;
  packageId: string;
  date: string; // YYYY-MM-DD
  location: string;
  budget: string;
  description: string;
}

export interface StatusEvent {
  status: BookingStatus;
  at: string; // ISO timestamp
  note?: string;
}

export interface Booking extends BookingInput {
  id: string;
  code: string;
  serviceLabel: string;
  packageLabel: string;
  status: BookingStatus;
  source: 'website' | 'manual';
  createdAt: string;
  updatedAt: string;
  history: StatusEvent[];
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD
  reason?: string;
}
