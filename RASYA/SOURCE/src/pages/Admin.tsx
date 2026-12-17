import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BOOKING_STATUSES, nextStatuses, statusLabel, type Booking, type BookingInput, type BookingStatus } from '../types/booking';
import { bookingRepository } from '../lib/bookingRepository';
import { useBookings } from '../hooks/useBookings';
import { browserNotificationsSupported, showBrowserNotification } from '../lib/notifier';
import { budgetOptions, getService, priceLabel, services } from '../data/services';
import { site } from '../data/site';
import { formatDateId, formatDateTimeId, todayISO } from '../utils/date';
import { isValidPhone } from '../utils/phone';
import { buildCancellationMessage, buildConfirmationMessage, openWhatsApp, waLink } from '../utils/whatsapp';
import Calendar, { type DayMark } from '../components/Calendar';

type Tab = 'bookings' | 'calendar' | 'manual' | 'tools';

const chip: Record<BookingStatus, string> = {
  pending: 'bg-accent/30 text-ink',
  confirmed: 'bg-ink text-paper',
  completed: 'border border-ink/40 text-ink',
  cancelled: 'text-stone line-through border border-ink/15',
};

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Admin() {
  const { bookings, blocked, loaded } = useBookings();
  const [tab, setTab] = useState<Tab>('bookings');
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');
  const [sendWa, setSendWa] = useState(true);
  const [notice, setNotice] = useState('');
  const [calDay, setCalDay] = useState('');
  const [notifPerm, setNotifPerm] = useState<string>(browserNotificationsSupported() ? Notification.permission : 'unsupported');
  const knownIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.appendChild(m);
    return () => {
      document.head.removeChild(m);
    };
  }, []);

  // Notifikasi permintaan baru (mis. dari tab lain di browser yang sama)
  useEffect(() => {
    if (!loaded) return;
    const ids = new Set(bookings.map((b) => b.id));
    if (knownIds.current) {
      bookings
        .filter((b) => !knownIds.current!.has(b.id) && b.status === 'pending')
        .forEach((b) => {
          showBrowserNotification('Permintaan booking baru', `${b.name} — ${b.serviceLabel}, ${formatDateId(b.date, false)}`);
          setNotice(`Permintaan baru dari ${b.name} (${b.code}).`);
        });
    }
    knownIds.current = ids;
  }, [bookings, loaded]);

  const counts = useMemo(() => {
    const c: Record<BookingStatus, number> = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    bookings.forEach((b) => (c[b.status] += 1));
    return c;
  }, [bookings]);

  const shown = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  const marks = useMemo(() => {
    const m: Record<string, DayMark> = {};
    blocked.forEach((b) => (m[b.date] = 'blocked'));
    bookings.forEach((b) => {
      if (b.status === 'pending' && m[b.date] !== 'booked') m[b.date] = 'pending';
      if (b.status === 'confirmed') m[b.date] = 'booked';
    });
    return m;
  }, [bookings, blocked]);

  const setStatus = async (b: Booking, status: BookingStatus) => {
    let note: string | undefined;
    if (status === 'confirmed') {
      const clash = bookings.some((x) => x.id !== b.id && x.status === 'confirmed' && x.date === b.date);
      if (clash && !window.confirm(`Sudah ada booking Confirmed lain pada ${formatDateId(b.date)}. Tetap konfirmasi?`)) return;
      if (sendWa) openWhatsApp(b.whatsapp, buildConfirmationMessage(b)); // dibuka dulu agar tidak diblokir browser
    }
    if (status === 'cancelled') {
      const reason = window.prompt('Alasan pembatalan (opsional — ikut dikirim ke klien):', '');
      if (reason === null) return;
      note = reason.trim() || undefined;
      if (sendWa) openWhatsApp(b.whatsapp, buildCancellationMessage(b, note));
    }
    const res = await bookingRepository.updateStatus(b.id, status, note);
    setNotice(res ? `${b.code} → ${statusLabel[status]}.` : 'Perubahan status tidak diizinkan.');
  };

  const remove = async (b: Booking) => {
    if (!window.confirm(`Hapus permanen booking ${b.code} (${b.name})?`)) return;
    await bookingRepository.remove(b.id);
  };

  const toggleBlock = async (iso: string) => {
    if (marks[iso] === 'booked') {
      setNotice('Tanggal ini sudah ada booking Confirmed; batalkan booking-nya dulu bila ingin memblokir.');
      return;
    }
    const isBlocked = blocked.some((d) => d.date === iso);
    await bookingRepository.setBlocked(iso, !isBlocked, isBlocked ? undefined : 'Tidak tersedia');
    setNotice(`${formatDateId(iso)} ${isBlocked ? 'dibuka kembali' : 'diblokir'}.`);
  };

  const enableNotif = async () => {
    if (!browserNotificationsSupported()) return;
    setNotifPerm(await Notification.requestPermission());
  };

  const exportCsv = () => {
    const head = ['kode', 'status', 'dibuat', 'nama', 'whatsapp', 'email', 'layanan', 'paket', 'tanggal', 'lokasi', 'budget', 'deskripsi'];
    const rows = bookings.map((b) => [b.code, b.status, b.createdAt, b.name, b.whatsapp, b.email, b.serviceLabel, b.packageLabel, b.date, b.location, b.budget, b.description].map(csvCell).join(','));
    download(`rasya-bookings-${todayISO()}.csv`, [head.join(','), ...rows].join('\n'), 'text/csv');
  };

  const configDates = useMemo(
    () => Array.from(new Set([...blocked.map((d) => d.date), ...bookings.filter((b) => b.status === 'confirmed').map((b) => b.date)])).sort(),
    [blocked, bookings],
  );

  const dayBookings = calDay ? bookings.filter((b) => b.date === calDay) : [];

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Studio</p>
      <h1 className="display t-h1 mt-4">Booking <em className="italic">manager</em></h1>
      <p className="t-sub mt-6 max-w-2xl">
        Kelola status permintaan, jadwal, dan konfirmasi ke klien. Data di halaman ini tersimpan di <strong className="font-medium">browser ini saja</strong>{' '}
        (localStorage). Permintaan dari pengunjung lain tiba lewat WhatsApp — catat ke sini lewat tab “Tambah manual”, atau sambungkan backend (lihat README).
      </p>

      {notice && (
        <p className="mt-6 flex items-start justify-between gap-4 border-l-2 border-ink bg-ink/5 px-4 py-3 text-sm" role="status">
          <span>{notice}</span>
          <button type="button" className="text-xs uppercase tracking-[0.2em]" onClick={() => setNotice('')} aria-label="Tutup pemberitahuan">✕</button>
        </p>
      )}

      <div className="mt-10 grid grid-cols-2 gap-px bg-ink/15 sm:grid-cols-4">
        {BOOKING_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => { setTab('bookings'); setFilter(s); }}
            className="bg-paper p-5 text-left transition-colors hover:bg-ink/5"
          >
            <span className="eyebrow block">{statusLabel[s]}</span>
            <span className="mt-2 block font-serif text-4xl font-light">{counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-y border-ink/15 py-4" role="tablist" aria-label="Bagian admin">
        {([['bookings', 'Booking'], ['calendar', 'Kalender'], ['manual', 'Tambah manual'], ['tools', 'Notifikasi & ekspor']] as [Tab, string][]).map(([k, l]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`text-xs uppercase tracking-[0.2em] ${tab === k ? 'underline underline-offset-8' : 'opacity-55 hover:opacity-100'}`}
          >
            {l}{k === 'bookings' && counts.pending > 0 ? ` (${counts.pending} pending)` : ''}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <section className="mt-8" aria-label="Daftar booking">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(['all', ...BOOKING_STATUSES] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter(s)}
                  aria-pressed={filter === s}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.15em] ${filter === s ? 'bg-ink text-paper' : 'border border-ink/20 hover:border-ink'}`}
                >
                  {s === 'all' ? `Semua (${bookings.length})` : `${statusLabel[s]} (${counts[s]})`}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={sendWa} onChange={(e) => setSendWa(e.target.checked)} />
              Kirim pesan WhatsApp ke klien saat Confirm / Cancel
            </label>
          </div>

          {shown.length === 0 && (
            <p className="py-16 text-center text-stone">{bookings.length === 0 ? 'Belum ada booking di browser ini.' : 'Tidak ada booking dengan status ini.'}</p>
          )}

          <ul className="mt-6 space-y-4">
            {shown.map((b) => {
              const svc = getService(b.serviceId);
              const price = svc?.packages.find((p) => p.id === b.packageId)?.price ?? null;
              return (
                <li key={b.id} className="border border-ink/15 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">{b.code} · {b.source === 'manual' ? 'manual' : 'website'} · dibuat {formatDateTimeId(b.createdAt)}</p>
                      <h3 className="mt-1 font-serif text-2xl font-light">{b.name}</h3>
                    </div>
                    <span className={`px-3 py-1 text-[11px] uppercase tracking-[0.15em] ${chip[b.status]}`}>{statusLabel[b.status]}</span>
                  </div>
                  <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div><dt className="eyebrow">Layanan</dt><dd>{b.serviceLabel} — {b.packageLabel}{price !== null ? ` (${priceLabel(price)})` : ''}</dd></div>
                    <div><dt className="eyebrow">Tanggal</dt><dd>{formatDateId(b.date)}</dd></div>
                    <div><dt className="eyebrow">Lokasi</dt><dd>{b.location}</dd></div>
                    <div><dt className="eyebrow">Budget</dt><dd>{b.budget}</dd></div>
                    <div><dt className="eyebrow">Kontak</dt><dd>{b.whatsapp}{b.email ? ` · ${b.email}` : ''}</dd></div>
                  </dl>
                  {b.description && <p className="mt-4 text-sm leading-relaxed text-ink/75">{b.description}</p>}
                  {b.history.length > 1 && (
                    <p className="mt-3 text-xs text-stone">
                      Riwayat: {b.history.map((h) => `${statusLabel[h.status]} (${formatDateTimeId(h.at)}${h.note ? ` — ${h.note}` : ''})`).join(' → ')}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {nextStatuses[b.status].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void setStatus(b, s)}
                        className={`px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] ${s === 'cancelled' ? 'border border-red-700 text-red-700 hover:bg-red-700 hover:text-paper' : 'bg-ink text-paper hover:opacity-80'}`}
                      >
                        {s === 'confirmed' ? 'Confirm' : s === 'completed' ? 'Mark completed' : 'Cancel'}
                      </button>
                    ))}
                    {isValidPhone(b.whatsapp) && (
                      <a className="border border-ink/25 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] hover:border-ink" href={waLink(b.whatsapp, `Halo ${b.name}, terkait booking ${b.code}…`)} target="_blank" rel="noopener noreferrer">
                        Chat klien
                      </a>
                    )}
                    <button type="button" onClick={() => void remove(b)} className="px-4 py-2.5 text-xs uppercase tracking-[0.15em] text-stone hover:text-red-700">Hapus</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tab === 'calendar' && (
        <section className="mt-8 grid gap-12 lg:grid-cols-12" aria-label="Kalender ketersediaan">
          <div className="lg:col-span-6">
            <p className="mb-4 text-sm text-ink/70">Klik tanggal untuk memblokir / membuka. Tanggal dengan booking Confirmed otomatis penuh (maks. {site.maxBookingsPerDay} per hari).</p>
            <Calendar
              selected={calDay}
              onSelect={(iso) => { setCalDay(iso); }}
              isDisabled={() => false}
              marks={marks}
              showLegend
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            {calDay ? (
              <>
                <h2 className="font-serif text-3xl font-light">{formatDateId(calDay)}</h2>
                <button type="button" className="btn btn-outline-dark mt-4" onClick={() => void toggleBlock(calDay)}>
                  {blocked.some((d) => d.date === calDay) ? 'Buka tanggal ini' : 'Blokir tanggal ini'}
                </button>
                <ul className="mt-6 space-y-2 text-sm">
                  {dayBookings.length === 0 && <li className="text-stone">Tidak ada booking pada tanggal ini.</li>}
                  {dayBookings.map((b) => (
                    <li key={b.id} className="flex justify-between gap-4 border-b border-ink/15 pb-2">
                      <span>{b.name} — {b.serviceLabel}</span>
                      <span className={`px-2 text-[11px] uppercase ${chip[b.status]}`}>{statusLabel[b.status]}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-stone">Pilih tanggal untuk melihat detail dan mengatur ketersediaan.</p>
            )}
            <h3 className="eyebrow mt-10">Tanggal diblokir</h3>
            <ul className="mt-3 flex flex-wrap gap-2 text-sm">
              {blocked.length === 0 && <li className="text-stone">Belum ada.</li>}
              {blocked.map((d) => (
                <li key={d.date}>
                  <button type="button" onClick={() => void toggleBlock(d.date)} className="border border-ink/25 px-3 py-1.5 hover:border-red-700 hover:text-red-700" aria-label={`Buka kembali ${formatDateId(d.date)}`}>
                    {formatDateId(d.date, false)} ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {tab === 'manual' && <ManualForm onSaved={(m) => { setNotice(m); setTab('bookings'); setFilter('all'); }} />}

      {tab === 'tools' && (
        <section className="mt-8 grid gap-12 md:grid-cols-2" aria-label="Notifikasi dan ekspor">
          <div>
            <h2 className="font-serif text-3xl font-light">Notifikasi</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <strong className="font-medium">Notifikasi browser:</strong>{' '}
                {notifPerm === 'granted' ? 'aktif' : notifPerm === 'denied' ? 'diblokir di pengaturan browser' : notifPerm === 'unsupported' ? 'tidak didukung browser ini' : 'belum aktif'}
                {notifPerm === 'default' && (
                  <button type="button" onClick={() => void enableNotif()} className="btn btn-outline-dark mt-3 block">Aktifkan notifikasi</button>
                )}
              </li>
              <li>
                <strong className="font-medium">Webhook permintaan baru:</strong>{' '}
                {site.notifyWebhook ? 'terhubung — tiap permintaan booking dari form dikirim ke webhook Anda.' : 'belum diatur. Isi notifyWebhook di blok RASYA_CONFIG (index.html) untuk meneruskan ke email/Telegram/Sheets lewat Make, n8n, Zapier, atau Formspree.'}
              </li>
              <li>
                <strong className="font-medium">Notifikasi utama:</strong> pesan WhatsApp dari klien itu sendiri — itu yang sampai ke ponsel Anda.
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-3xl font-light">Ekspor &amp; sinkronisasi</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn btn-outline-dark" onClick={exportCsv} disabled={bookings.length === 0}>Unduh CSV</button>
              <button type="button" className="btn btn-outline-dark" onClick={() => download(`rasya-bookings-${todayISO()}.json`, JSON.stringify({ bookings, blocked }, null, 2), 'application/json')} disabled={bookings.length === 0 && blocked.length === 0}>Unduh JSON</button>
            </div>
            <p className="mt-8 text-sm leading-relaxed text-ink/75">
              Agar tanggal penuh juga terlihat oleh pengunjung lain, salin daftar ini ke <code>unavailableDates</code> di blok RASYA_CONFIG (index.html), lalu unggah ulang:
            </p>
            <pre className="mt-3 overflow-x-auto bg-ink p-4 text-xs text-paper">{JSON.stringify(configDates)}</pre>
            <button type="button" className="btn btn-outline-dark mt-3" onClick={() => void navigator.clipboard?.writeText(JSON.stringify(configDates)).then(() => setNotice('Daftar tanggal disalin.'))}>Salin daftar tanggal</button>
            <div className="mt-10 border-t border-ink/15 pt-6">
              <button
                type="button"
                className="text-xs uppercase tracking-[0.2em] text-red-700 underline underline-offset-4"
                onClick={() => { if (window.confirm('Hapus SEMUA booking dan tanggal blokir di browser ini?')) void bookingRepository.clearAll(); }}
              >
                Hapus semua data lokal
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ManualForm({ onSaved }: { onSaved: (msg: string) => void }) {
  const [f, setF] = useState<BookingInput>({ name: '', email: '', whatsapp: '', serviceId: services[0].id, packageId: services[0].packages[0].id, date: '', location: '', budget: budgetOptions[0], description: '' });
  const [status, setStatus] = useState<BookingStatus>('pending');
  const [error, setError] = useState('');
  const svc = getService(f.serviceId);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || !isValidPhone(f.whatsapp) || !f.date || f.location.trim().length < 2) {
      setError('Isi nama, WhatsApp yang valid, tanggal, dan lokasi.');
      return;
    }
    const b = await bookingRepository.create({ ...f, description: f.description.trim() || '-' }, 'manual');
    if (status !== 'pending') await bookingRepository.updateStatus(b.id, status, 'Dicatat manual');
    onSaved(`Booking ${b.code} dicatat sebagai ${statusLabel[status]}.`);
  };

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid max-w-3xl gap-8 sm:grid-cols-2" aria-label="Tambah booking manual">
      <p className="text-sm text-ink/70 sm:col-span-2">Catat permintaan yang masuk lewat WhatsApp / telepon agar kalender dan statusnya ikut terkelola.</p>
      <div><label className="eyebrow" htmlFor="m-name">Nama</label><input id="m-name" className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <div><label className="eyebrow" htmlFor="m-wa">WhatsApp</label><input id="m-wa" className="field" inputMode="tel" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></div>
      <div><label className="eyebrow" htmlFor="m-email">Email (opsional)</label><input id="m-email" className="field" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><label className="eyebrow" htmlFor="m-date">Tanggal</label><input id="m-date" className="field" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
      <div>
        <label className="eyebrow" htmlFor="m-svc">Layanan</label>
        <select id="m-svc" className="field" value={f.serviceId} onChange={(e) => { const s = getService(e.target.value)!; setF({ ...f, serviceId: s.id, packageId: s.packages[0].id }); }}>
          {services.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>
      <div>
        <label className="eyebrow" htmlFor="m-pkg">Paket</label>
        <select id="m-pkg" className="field" value={f.packageId} onChange={(e) => setF({ ...f, packageId: e.target.value })}>
          {svc?.packages.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.duration}</option>)}
        </select>
      </div>
      <div><label className="eyebrow" htmlFor="m-loc">Lokasi</label><input id="m-loc" className="field" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></div>
      <div>
        <label className="eyebrow" htmlFor="m-status">Status awal</label>
        <select id="m-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as BookingStatus)}>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
        </select>
      </div>
      <div className="sm:col-span-2"><label className="eyebrow" htmlFor="m-desc">Catatan</label><textarea id="m-desc" rows={3} className="field resize-none" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
      {error && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{error}</p>}
      <div className="sm:col-span-2"><button type="submit" className="btn btn-dark">Simpan booking</button></div>
    </form>
  );
}
