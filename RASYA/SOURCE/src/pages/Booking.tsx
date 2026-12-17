import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BUDGET_UNKNOWN, budgetForPrice, budgetOptions, getPackage, getService, priceLabel, services } from '../data/services';
import { hasEmail, hasWhatsApp, site } from '../data/site';
import { bookingRepository } from '../lib/bookingRepository';
import { dateProblem, maxBookableISO, minBookableISO } from '../lib/availability';
import { notifyNewBooking, type NotifyResult } from '../lib/notifier';
import { useAvailability } from '../hooks/useBookings';
import { formatDateId } from '../utils/date';
import { isValidPhone } from '../utils/phone';
import { buildBookingMessage, openWhatsApp } from '../utils/whatsapp';
import type { Booking, BookingInput } from '../types/booking';
import Calendar from '../components/Calendar';
import SetupNotice from '../components/SetupNotice';
import Reveal from '../components/Reveal';

type Errors = Partial<Record<keyof BookingInput, string>>;

const emptyForm: BookingInput = {
  name: '', email: '', whatsapp: '', serviceId: '', packageId: '', date: '', location: '', budget: '', description: '',
};

function validate(d: BookingInput, unavailable: Map<string, string>): Errors {
  const e: Errors = {};
  if (!d.serviceId) e.serviceId = 'Pilih jenis layanan.';
  if (!d.packageId) e.packageId = 'Pilih paket / durasi.';
  const dp = dateProblem(d.date, unavailable);
  if (dp) e.date = dp;
  if (d.location.trim().length < 2) e.location = 'Isi lokasi pemotretan.';
  if (!d.budget) e.budget = 'Pilih estimasi budget.';
  if (d.name.trim().length < 2) e.name = 'Masukkan nama lengkap.';
  if (!isValidPhone(d.whatsapp)) e.whatsapp = 'Nomor WhatsApp tidak valid (contoh 0812xxxxxxxx).';
  if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Email tidak valid.';
  if (d.description.trim().length < 10) e.description = 'Ceritakan kebutuhan Anda (min. 10 karakter).';
  return e;
}

const FIELD_ORDER: (keyof BookingInput)[] = ['serviceId', 'packageId', 'date', 'location', 'budget', 'name', 'whatsapp', 'email', 'description'];

export default function Booking() {
  const [params] = useSearchParams();
  const { unavailable } = useAvailability();

  const [data, setData] = useState<BookingInput>(() => {
    const svc = getService(params.get('service') ?? '');
    const pkg = svc?.packages.find((p) => p.id === params.get('package'));
    return {
      ...emptyForm,
      serviceId: svc?.id ?? '',
      packageId: pkg?.id ?? '',
      budget: pkg ? budgetForPrice(pkg.price) : '',
    };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ booking: Booking; waOpened: boolean; notify: NotifyResult } | null>(null);
  const [copied, setCopied] = useState(false);
  const budgetTouched = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const service = getService(data.serviceId);
  const pkg = getPackage(data.serviceId, data.packageId);
  const minISO = useMemo(minBookableISO, []);
  const maxISO = useMemo(maxBookableISO, []);

  useEffect(() => {
    if (done) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [done]);

  const set = <K extends keyof BookingInput>(k: K, v: BookingInput[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const onText = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const key = e.target.name as keyof BookingInput;
    if (key === 'budget') budgetTouched.current = true;
    set(key, e.target.value);
  };

  const pickService = (id: string) => {
    setData((d) => ({ ...d, serviceId: id, packageId: '', budget: budgetTouched.current ? d.budget : '' }));
    setErrors((er) => ({ ...er, serviceId: undefined, packageId: undefined }));
  };

  const pickPackage = (id: string) => {
    const p = getPackage(data.serviceId, id);
    setData((d) => ({ ...d, packageId: id, budget: budgetTouched.current || !p ? d.budget : budgetForPrice(p.price) }));
    setErrors((er) => ({ ...er, packageId: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const er = validate(data, unavailable);
    setErrors(er);
    const first = FIELD_ORDER.find((k) => er[k]);
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.querySelector<HTMLElement>('input,select,textarea,button')?.focus({ preventScroll: true });
      return;
    }
    setSubmitting(true);
    const booking = await bookingRepository.create({ ...data, name: data.name.trim(), location: data.location.trim(), description: data.description.trim() });
    const waOpened = hasWhatsApp ? openWhatsApp(site.whatsappNumber, buildBookingMessage(booking)) : false;
    setDone({ booking, waOpened, notify: 'skipped' });
    setSubmitting(false);
    void notifyNewBooking(booking).then((notify) => setDone((d) => (d ? { ...d, notify } : d)));
  };

  const err = (k: keyof BookingInput) =>
    errors[k] ? <p className="mt-2 text-sm text-red-700" role="alert">{errors[k]}</p> : null;

  const errCount = Object.values(errors).filter(Boolean).length;

  // ---------- Layar sukses ----------
  if (done) {
    const b = done.booking;
    const message = buildBookingMessage(b);
    return (
      <div className="container-x pb-8 pt-36 sm:pt-44">
        <div className="mx-auto max-w-2xl" role="status" aria-live="polite">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-2xl text-paper" aria-hidden="true">✓</div>
          <p className="eyebrow mt-8">Formulir valid · Status: Pending</p>
          <h1 className="display t-h2 mt-3">Permintaan <em className="italic">dibuat</em></h1>
          <p className="t-sub mt-5">
            Kode permintaan Anda <strong className="font-medium text-ink">{b.code}</strong>. Ini <strong className="font-medium text-ink">belum</strong> berarti
            booking terkonfirmasi — jadwal baru pasti setelah fotografer menyetujui dan membalas.
          </p>

          {hasWhatsApp ? (
            <p className="mt-5 border-l-2 border-ink pl-4 text-sm">
              {done.waOpened
                ? <>WhatsApp dibuka dengan pesan yang sudah terisi. <strong>Tekan Kirim di WhatsApp</strong> agar permintaan sampai ke saya.</>
                : <>Browser memblokir pop-up. Tekan tombol <strong>Buka WhatsApp</strong> di bawah, lalu tekan Kirim.</>}
            </p>
          ) : (
            <p className="mt-5 border-l-2 border-red-700 pl-4 text-sm">
              Kanal WhatsApp studio belum aktif, sehingga permintaan ini <strong>belum terkirim ke fotografer</strong> dan hanya tersimpan di browser ini.
              {hasEmail ? <> Silakan kirim pesan di bawah lewat email {site.email}.</> : null}
            </p>
          )}
          {done.notify === 'sent' && <p className="mt-3 text-sm text-ink/70">Notifikasi permintaan baru juga sudah diteruskan ke studio.</p>}
          {done.notify === 'failed' && <p className="mt-3 text-sm text-ink/70">Notifikasi otomatis ke studio gagal terkirim; gunakan WhatsApp untuk mengirim permintaan.</p>}

          <dl className="mt-10 divide-y divide-ink/15 border-y border-ink/15 text-sm">
            {[
              ['Layanan', b.serviceLabel],
              ['Paket', b.packageLabel],
              ['Tanggal', formatDateId(b.date)],
              ['Lokasi', b.location],
              ['Budget', b.budget],
              ['Nama', b.name],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3">
                <dt className="eyebrow">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            {hasWhatsApp && (
              <button type="button" className="btn btn-dark" onClick={() => openWhatsApp(site.whatsappNumber, message)}>
                Buka WhatsApp
              </button>
            )}
            {hasEmail && (
              <a className="btn btn-outline-dark" href={`mailto:${site.email}?subject=${encodeURIComponent(`Booking ${b.code}`)}&body=${encodeURIComponent(message)}`}>
                Kirim via email
              </a>
            )}
            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={() => {
                void navigator.clipboard?.writeText(message).then(() => setCopied(true)).catch(() => setCopied(false));
              }}
            >
              {copied ? 'Pesan tersalin ✓' : 'Salin pesan'}
            </button>
          </div>
          <button type="button" className="link-underline mt-8 text-xs uppercase tracking-[0.2em]" onClick={() => { setDone(null); setData(emptyForm); budgetTouched.current = false; }}>
            Buat permintaan baru
          </button>
        </div>
      </div>
    );
  }

  // ---------- Form ----------
  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Booking</p>
      <h1 className="display t-h1 mt-4">
        Book a <em className="italic">session</em>
      </h1>
      <p className="t-sub mt-6 max-w-xl">
        Tiga langkah singkat. Setelah form valid, WhatsApp terbuka dengan pesan terisi otomatis. Booking baru pasti setelah saya menyetujui.
      </p>

      <div className="mt-12">
        <SetupNotice />
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-4 grid gap-16 lg:grid-cols-12" aria-label="Booking form">
        <div className="space-y-16 lg:col-span-8">
          {/* 1. Sesi */}
          <Reveal>
            <fieldset data-field="serviceId" className="min-w-0">
              <legend className="t-h3 font-serif font-light"><span className="mr-3 text-stone">01</span>Pilih sesi</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Jenis layanan">
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={data.serviceId === s.id}
                    onClick={() => pickService(s.id)}
                    className={`border p-5 text-left transition-colors ${data.serviceId === s.id ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-ink'}`}
                  >
                    <span className="block font-serif text-xl">{s.label}</span>
                    <span className={`mt-1 block text-sm ${data.serviceId === s.id ? 'text-paper/70' : 'text-stone'}`}>{s.desc}</span>
                  </button>
                ))}
              </div>
              {err('serviceId')}
            </fieldset>

            {service && (
              <fieldset data-field="packageId" className="mt-10 min-w-0">
                <legend className="eyebrow">Paket &amp; durasi</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Paket dan durasi">
                  {service.packages.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={data.packageId === p.id}
                      onClick={() => pickPackage(p.id)}
                      className={`border p-4 text-left transition-colors ${data.packageId === p.id ? 'border-ink bg-ink/5 ring-1 ring-ink' : 'border-ink/20 hover:border-ink'}`}
                    >
                      <span className="eyebrow block">{p.duration}</span>
                      <span className="mt-1 block font-serif text-xl">{p.name}</span>
                      <span className="mt-1 block text-sm font-medium">{priceLabel(p.price)}</span>
                    </button>
                  ))}
                </div>
                {err('packageId')}
              </fieldset>
            )}
          </Reveal>

          {/* 2. Tanggal & lokasi */}
          <Reveal>
            <fieldset className="min-w-0">
              <legend className="t-h3 font-serif font-light"><span className="mr-3 text-stone">02</span>Tanggal &amp; lokasi</legend>
              <div className="mt-6 grid gap-10 md:grid-cols-2">
                <div data-field="date">
                  <p className="eyebrow mb-3">Tanggal pemotretan</p>
                  <Calendar
                    selected={data.date}
                    onSelect={(iso) => set('date', iso)}
                    isDisabled={(iso) => iso < minISO || iso > maxISO || unavailable.has(iso)}
                    minMonth={minISO}
                    maxMonth={maxISO}
                  />
                  <p className="mt-3 text-sm text-ink/70" aria-live="polite">
                    {data.date ? <>Terpilih: <strong className="font-medium">{formatDateId(data.date)}</strong></> : `Booking paling cepat H+${site.minLeadDays}. Tanggal tercoret tidak tersedia.`}
                  </p>
                  {err('date')}
                </div>
                <div className="space-y-8">
                  <div data-field="location">
                    <label htmlFor="location" className="eyebrow">Lokasi pemotretan</label>
                    <input id="location" name="location" value={data.location} onChange={onText} className="field" placeholder="Kota / nama tempat" autoComplete="off" />
                    {err('location')}
                  </div>
                  <div data-field="budget">
                    <label htmlFor="budget" className="eyebrow">Estimasi budget</label>
                    <select id="budget" name="budget" value={data.budget} onChange={onText} className="field">
                      <option value="">Pilih estimasi…</option>
                      {budgetOptions.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                    {err('budget')}
                    {data.budget === BUDGET_UNKNOWN && <p className="mt-2 text-xs text-stone">Tidak masalah — kita diskusikan di WhatsApp.</p>}
                  </div>
                </div>
              </div>
            </fieldset>
          </Reveal>

          {/* 3. Detail */}
          <Reveal>
            <fieldset className="min-w-0">
              <legend className="t-h3 font-serif font-light"><span className="mr-3 text-stone">03</span>Detail Anda</legend>
              <div className="mt-6 grid gap-8 sm:grid-cols-2">
                <div data-field="name">
                  <label htmlFor="name" className="eyebrow">Nama lengkap</label>
                  <input id="name" name="name" value={data.name} onChange={onText} className="field" autoComplete="name" />
                  {err('name')}
                </div>
                <div data-field="whatsapp">
                  <label htmlFor="whatsapp" className="eyebrow">Nomor WhatsApp</label>
                  <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" placeholder="0812 xxxx xxxx" value={data.whatsapp} onChange={onText} className="field" autoComplete="tel" />
                  {err('whatsapp')}
                </div>
                <div data-field="email" className="sm:col-span-2">
                  <label htmlFor="email" className="eyebrow">Email</label>
                  <input id="email" name="email" type="email" value={data.email} onChange={onText} className="field" autoComplete="email" />
                  {err('email')}
                </div>
                <div data-field="description" className="sm:col-span-2">
                  <label htmlFor="description" className="eyebrow">Deskripsi kebutuhan</label>
                  <textarea id="description" name="description" rows={4} value={data.description} onChange={onText} className="field resize-none" placeholder="Konsep, jumlah orang, referensi, hal yang perlu saya tahu…" />
                  {err('description')}
                </div>
              </div>
            </fieldset>
          </Reveal>
        </div>

        {/* Ringkasan */}
        <aside className="lg:col-span-4">
          <div className="border border-ink/15 p-6 lg:sticky lg:top-28">
            <p className="eyebrow">Ringkasan</p>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="eyebrow">Sesi</dt><dd className="mt-1">{service ? service.label : '—'}</dd></div>
              <div><dt className="eyebrow">Paket</dt><dd className="mt-1">{pkg ? `${pkg.name} · ${pkg.duration}` : '—'}</dd></div>
              <div><dt className="eyebrow">Tanggal</dt><dd className="mt-1">{data.date ? formatDateId(data.date) : '—'}</dd></div>
              <div><dt className="eyebrow">Harga paket</dt><dd className="mt-1 font-serif text-2xl">{pkg ? priceLabel(pkg.price) : '—'}</dd></div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-stone">Harga final dikonfirmasi setelah kebutuhan dibahas. Tidak ada pembayaran di website ini.</p>

            {errCount > 0 && (
              <p className="mt-5 border-l-2 border-red-700 pl-3 text-sm text-red-700" role="alert">
                Mohon lengkapi {errCount} isian yang ditandai.
              </p>
            )}
            <button type="submit" disabled={submitting} className="btn btn-dark mt-6 w-full disabled:opacity-60">
              {submitting ? 'Memproses…' : 'Submit Booking'}
            </button>
            <p className="mt-3 text-xs text-stone">
              {hasWhatsApp ? 'WhatsApp akan terbuka dengan pesan terisi.' : 'Menyimpan permintaan di browser ini.'}
            </p>
            <Link to="/services" className="link-underline mt-5 inline-block text-xs uppercase tracking-[0.2em]">Lihat semua layanan &amp; harga</Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
