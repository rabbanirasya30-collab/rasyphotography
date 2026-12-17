import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { photoCategories, photos, type PhotoCategory } from '../data/photos';
import Lightbox, { photoToItem } from '../components/Lightbox';
import PhotoCard from '../components/PhotoCard';
import BookingBanner from '../components/BookingBanner';

type Filter = 'All' | PhotoCategory;

export default function Photography() {
  const [filter, setFilter] = useState<Filter>('All');
  const [lb, setLb] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter === 'All' ? photos : photos.filter((p) => p.category === filter)),
    [filter]
  );
  const items = useMemo(() => filtered.map(photoToItem), [filtered]);
  const filters: Filter[] = ['All', ...photoCategories];

  const count = (f: Filter) => (f === 'All' ? photos.length : photos.filter((p) => p.category === f).length);

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Photography</p>
      <h1 className="display t-h1 mt-4">
        The <em className="italic">gallery</em>
      </h1>
      <p className="t-sub mt-6 max-w-xl">
        Kumpulan karya dari berbagai kategori. Klik foto untuk melihat versi besar beserta pengaturan kamera.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/booking" className="btn btn-dark">Book Now</Link>
        <Link to="/services" className="btn btn-outline-dark">Services &amp; harga</Link>
      </div>

      <div className="mt-14 flex flex-wrap gap-x-7 gap-y-3 border-y border-ink/15 py-5" role="tablist" aria-label="Filter by category">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`text-[11px] uppercase tracking-[0.25em] transition-opacity ${
              filter === f ? 'opacity-100 underline underline-offset-8' : 'opacity-50 hover:opacity-100'
            }`}
          >
            {f} <sup className="text-[9px]">{count(f)}</sup>
          </button>
        ))}
      </div>

      <motion.div
        key={filter}
        className="masonry mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {filtered.map((p, i) => (
          <PhotoCard key={p.id} photo={p} index={i} onOpen={() => setLb(i)} />
        ))}
      </motion.div>

      {filtered.length === 0 && <p className="py-20 text-center text-stone">Belum ada foto di kategori ini.</p>}

      <BookingBanner />

      <Lightbox items={items} index={lb} onClose={() => setLb(null)} onChange={setLb} />
    </div>
  );
}
