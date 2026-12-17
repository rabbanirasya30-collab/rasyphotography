import { Link } from 'react-router-dom';
import Reveal from './Reveal';

interface Props {
  title?: string;
  text?: string;
  dark?: boolean;
}

export default function BookingBanner({
  title = 'Suka dengan gaya fotonya?',
  text = 'Pilih sesi, tentukan tanggal, dan kirim permintaan booking dalam beberapa menit.',
  dark = false,
}: Props) {
  return (
    <Reveal>
      <div className={`mt-24 flex flex-col items-start justify-between gap-8 p-8 sm:p-12 md:flex-row md:items-center ${dark ? 'bg-charcoal text-paper' : 'bg-ink text-paper'}`}>
        <div>
          <p className="t-h3 font-serif font-light">{title}</p>
          <p className="mt-2 max-w-md text-sm text-paper/65">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/booking" className="btn btn-light">Book Now</Link>
          <Link to="/services" className="btn btn-outline-light">Lihat layanan &amp; harga</Link>
        </div>
      </div>
    </Reveal>
  );
}
