import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLockBody } from '../hooks/useLockBody';
import type { Photo } from '../data/photos';

export interface LightboxItem {
  src: string;
  title: string;
  description?: string;
  meta?: string[]; // contoh: kategori, lokasi, tahun
  camera?: { iso: number; shutter: string; aperture: string; focal: string };
}

export const photoToItem = (p: Photo): LightboxItem => ({
  src: p.src,
  title: p.title,
  description: p.description,
  meta: [p.category, p.location, String(p.year)],
  camera: p.camera,
});

interface Props {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onChange: (i: number) => void;
}

export default function Lightbox({ items, index, onClose, onChange }: Props) {
  const open = index !== null;
  const [showInfo, setShowInfo] = useState(true);
  useLockBody(open);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onChange((index + dir + items.length) % items.length);
    },
    [index, items.length, onChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, go, onClose]);

  const item = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {item && index !== null && (
        <motion.div
          key="lightbox"
          className="fixed inset-0 z-[90] flex flex-col bg-ink/95 text-paper backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <span className="text-[11px] uppercase tracking-[0.3em] text-paper/60">
              {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                className="text-[11px] uppercase tracking-[0.25em] text-paper/70 transition-colors hover:text-paper"
                aria-pressed={showInfo}
              >
                {showInfo ? 'Hide info' : 'Show info'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="text-[11px] uppercase tracking-[0.25em] text-paper/70 transition-colors hover:text-paper"
                aria-label="Close preview"
              >
                Close ✕
              </button>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16" onClick={onClose}>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => { e.stopPropagation(); go(-1); }}
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 p-3 text-3xl text-paper/60 transition-colors hover:text-paper sm:left-5"
            >
              ←
            </button>
            <AnimatePresence mode="wait">
              <motion.img
                key={item.src}
                src={item.src}
                alt={item.title}
                className="max-h-full max-w-full object-contain shadow-2xl"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                draggable={false}
              />
            </AnimatePresence>
            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => { e.stopPropagation(); go(1); }}
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 p-3 text-3xl text-paper/60 transition-colors hover:text-paper sm:right-5"
            >
              →
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showInfo && (
              <motion.div
                key="info"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mx-auto grid max-w-6xl gap-5 px-5 py-5 sm:px-8 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    {item.meta && (
                      <p className="text-[11px] uppercase tracking-[0.25em] text-accent">{item.meta.join(' · ')}</p>
                    )}
                    <h3 className="mt-1 font-serif text-3xl font-light">{item.title}</h3>
                    {item.description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/70">{item.description}</p>}
                  </div>
                  {item.camera && (
                    <dl className="grid grid-cols-4 gap-3 self-end text-center md:text-left">
                      {[
                        ['ISO', String(item.camera.iso)],
                        ['Shutter', item.camera.shutter],
                        ['Aperture', item.camera.aperture],
                        ['Focal', item.camera.focal],
                      ].map(([k, v]) => (
                        <div key={k} className="border-t border-paper/20 pt-2">
                          <dt className="text-[10px] uppercase tracking-[0.2em] text-paper/50">{k}</dt>
                          <dd className="mt-1 text-sm">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
