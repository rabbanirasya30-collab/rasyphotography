import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { navLinks, site } from '../data/site';
import { useLockBody } from '../hooks/useLockBody';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useLockBody(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const overHero = pathname === '/' && !scrolled && !open;
  const textColor = open ? 'text-paper' : overHero ? 'text-paper' : 'text-ink';
  const bookStyle = open || overHero ? 'bg-paper text-ink' : 'bg-ink text-paper';
  const desktopLinks = navLinks.filter((l) => l.to !== '/booking');

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled && !open ? 'bg-paper/90 py-3 backdrop-blur-md' : 'py-5 sm:py-6'
        } ${textColor}`}
      >
        <div className="container-x flex items-center justify-between gap-4">
          <Link to="/" className="font-serif text-2xl font-medium tracking-[0.3em]" aria-label={`${site.name} home`}>
            {site.name}
          </Link>

          <nav className="hidden items-center gap-7 lg:gap-9 md:flex" aria-label="Main">
            {desktopLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `link-underline nav-link ${isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link to="/booking" className={`nav-link px-5 py-3 transition-opacity hover:opacity-80 ${bookStyle}`}>
              Book Now
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <Link to="/booking" className={`nav-link px-4 py-2.5 ${bookStyle}`}>
              Book
            </Link>
            <button
              type="button"
              className="relative z-[60] flex h-11 w-11 flex-col items-center justify-center gap-[6px]"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`block h-px w-7 bg-current transition-transform duration-300 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
              <span className={`block h-px w-7 bg-current transition-transform duration-300 ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-center overflow-y-auto bg-ink px-8 py-24 text-paper md:hidden"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="flex flex-col gap-3" aria-label="Mobile">
              {navLinks.map((l, i) => (
                <motion.div
                  key={l.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05, duration: 0.5 }}
                >
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) => `font-serif text-4xl font-light sm:text-5xl ${isActive ? 'italic text-accent' : ''}`}
                  >
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <p className="mt-10 text-xs uppercase tracking-[0.3em] text-paper/50">{site.tagline}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
