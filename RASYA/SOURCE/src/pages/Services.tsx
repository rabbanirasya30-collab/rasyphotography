import { Link } from 'react-router-dom';
import { bookingSteps, lowestPrice, priceLabel, services } from '../data/services';
import Reveal from '../components/Reveal';
import BookingBanner from '../components/BookingBanner';

export default function Services() {
  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Services &amp; Pricing</p>
      <h1 className="display t-h1 mt-4">
        Sesi &amp; <em className="italic">harga</em>
      </h1>
      <p className="t-sub mt-6 max-w-xl">
        Harga transparan per paket. Tarif akhir dikonfirmasi setelah kita membahas kebutuhan, lokasi, dan jadwal.
      </p>
      <Link to="/booking" className="btn btn-dark mt-8">Book Now</Link>

      <div className="mt-20 border-t border-ink/15">
        {services.map((s) => {
          const from = lowestPrice(s);
          return (
            <Reveal key={s.id}>
              <section className="grid gap-8 border-b border-ink/15 py-12 lg:grid-cols-12" aria-labelledby={`svc-${s.id}`}>
                <div className="lg:col-span-4">
                  <h2 id={`svc-${s.id}`} className="t-h3 font-serif font-light">{s.label}</h2>
                  <p className="t-body mt-3 text-ink/70">{s.desc}</p>
                  {from !== null && <p className="eyebrow mt-4">Mulai dari {priceLabel(from)}</p>}
                  <Link to={`/booking?service=${s.id}`} className="btn btn-outline-dark mt-6">Book this</Link>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
                  {s.packages.map((p) => (
                    <li key={p.id} className="flex flex-col border border-ink/15 p-6">
                      <p className="eyebrow">{p.duration}</p>
                      <h3 className="mt-2 font-serif text-2xl font-light">{p.name}</h3>
                      <p className="mt-3 text-lg font-medium">{priceLabel(p.price)}</p>
                      <ul className="mt-4 flex-1 space-y-1.5 text-sm text-ink/70">
                        {p.includes.map((i) => (
                          <li key={i} className="flex gap-2"><span aria-hidden="true">—</span>{i}</li>
                        ))}
                      </ul>
                      <Link to={`/booking?service=${s.id}&package=${p.id}`} className="link-underline mt-6 self-start text-xs font-medium uppercase tracking-[0.2em]">
                        Pilih paket →
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          );
        })}
      </div>

      <section className="mt-24" aria-labelledby="how">
        <Reveal>
          <p className="eyebrow">Alur booking</p>
          <h2 id="how" className="display t-h2 mt-3">Dari permintaan ke <em className="italic">sesi foto</em></h2>
        </Reveal>
        <ol className="mt-12 grid gap-px bg-ink/15 sm:grid-cols-2 lg:grid-cols-4">
          {bookingSteps.map((st, i) => (
            <li key={st.title} className="bg-paper py-8 pr-6">
              <span className="font-serif text-lg text-stone">0{i + 1}</span>
              <h3 className="mt-4 font-serif text-2xl font-light">{st.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{st.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl border-l-2 border-ink pl-4 text-sm text-ink/75">
          Mengirim form tidak berarti booking sudah pasti. Jadwal baru terkunci setelah saya menyetujui dan
          mengonfirmasi lewat WhatsApp. Pembayaran dan ketentuan lain dibahas di percakapan tersebut.
        </p>
      </section>

      <BookingBanner title="Sudah menemukan paket yang cocok?" text="Pilih tanggal di kalender dan kirim permintaan booking sekarang." />
    </div>
  );
}
