import { useEffect, useMemo, useState } from 'react';
import { bookingRepository } from '../lib/bookingRepository';
import { computeUnavailable, loadRemoteUnavailable, type UnavailableMap } from '../lib/availability';
import type { BlockedDate, Booking } from '../types/booking';

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [b, d] = await Promise.all([bookingRepository.list(), bookingRepository.listBlocked()]);
      if (!alive) return;
      setBookings(b);
      setBlocked(d);
      setLoaded(true);
    };
    void load();
    const off = bookingRepository.subscribe(() => void load());
    return () => {
      alive = false;
      off();
    };
  }, []);

  return { bookings, blocked, loaded };
}

export function useAvailability(): { unavailable: UnavailableMap } {
  const { bookings, blocked } = useBookings();
  const [remote, setRemote] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    void loadRemoteUnavailable().then((d) => alive && setRemote(d));
    return () => {
      alive = false;
    };
  }, []);

  const unavailable = useMemo(() => computeUnavailable(bookings, blocked, remote), [bookings, blocked, remote]);
  return { unavailable };
}
