import { Link } from 'react-router-dom';
import { getChannels, navLinks, site } from '../data/site';

export default function Footer() {
  const channels = getChannels();
  return (
    <footer className="relative mt-32 bg-ink text-paper grain">
      <div className="container-x relative z-10 py-20">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="eyebrow !text-paper/50">Let&apos;s work together</p>
            <Link to="/booking" className="display t-h2 mt-5 block transition-opacity hover:opacity-70">
              Book a <em className="italic">session</em> &rarr;
            </Link>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow !text-paper/50">Navigate</p>
            <ul className="mt-5 space-y-3 text-sm">
              {navLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow !text-paper/50">Connect</p>
            <ul className="mt-5 space-y-3 text-sm">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    className="link-underline"
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {c.label === 'Email' ? c.value : c.label}
                  </a>
                </li>
              ))}
              <li>
                <Link className="link-underline" to="/contact">Contact form</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-20 flex flex-col justify-between gap-3 border-t border-paper/15 pt-6 text-xs uppercase tracking-[0.2em] text-paper/50 sm:flex-row">
          <span>&copy; {new Date().getFullYear()} {site.fullName}</span>
          <span>{site.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
