import { motion } from 'framer-motion';
import type { Photo } from '../data/photos';

interface Props {
  photo: Photo;
  onOpen: () => void;
  index?: number;
}

export default function PhotoCard({ photo, onOpen, index = 0 }: Props) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${photo.title}`}
      className="group relative block w-full overflow-hidden bg-charcoal text-left"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        src={photo.src}
        alt={`${photo.title} — ${photo.category}`}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        className="h-auto w-full transition-transform duration-[1200ms] ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/80 via-ink/10 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span className="text-[10px] uppercase tracking-[0.3em] text-accent">{photo.category}</span>
        <span className="mt-1 font-serif text-2xl font-light text-paper">{photo.title}</span>
      </div>
    </motion.button>
  );
}
