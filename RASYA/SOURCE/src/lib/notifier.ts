import { site } from '../data/site';
import type { Booking } from '../types/booking';
import { buildBookingMessage } from '../utils/whatsapp';

export type NotifyResult = 'sent' | 'skipped' | 'failed';

/**
 * Beri tahu fotografer ada permintaan baru lewat webhook (Make, n8n, Zapier, Formspree, dsb).
 * Webhook bisa meneruskannya ke email / Telegram / Slack / Google Sheets.
 * Jika `notifyWebhook` kosong, langkah ini dilewati ('skipped').
 */
export async function notifyNewBooking(b: Booking): Promise<NotifyResult> {
  if (!site.notifyWebhook) return 'skipped';
  try {
    const res = await fetch(site.notifyWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'booking.created', booking: b, message: buildBookingMessage(b) }),
      keepalive: true,
    });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

export const browserNotificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export function showBrowserNotification(title: string, body: string): void {
  if (!browserNotificationsSupported() || Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body });
  } catch {
    /* beberapa browser mobile melarang konstruktor Notification */
  }
}
