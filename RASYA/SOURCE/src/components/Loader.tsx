import { motion } from 'framer-motion';
import { site } from '../data/site';

export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-paper"
      initial={{ opacity: 1 }}
      exit={{ y: '-100%' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      aria-label="Loading"
    >
      <div className="overflow-hidden">
        <motion.p
          className="font-serif text-6xl font-light tracking-[0.25em] sm:text-8xl"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {site.name}
        </motion.p>
      </div>
      <motion.p
        className="mt-4 text-[11px] uppercase tracking-[0.35em] text-paper/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
      >
        Photography &amp; Creative Studio
      </motion.p>
      <div className="mt-10 h-px w-40 overflow-hidden bg-paper/15">
        <motion.div
          className="h-full bg-paper"
          initial={{ x: '-100%' }}
          animate={{ x: '0%' }}
          transition={{ duration: 1.6, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  );
}
