import { useState, type FormEvent } from 'react';
import { getChannels, hasEmail, hasWhatsApp, site } from '../data/site';
import { buildContactMessage, openWhatsApp } from '../utils/whatsapp';
import Reveal from '../components/Reveal';
import SetupNotice from '../components/SetupNotice';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<'wa' | 'mail' | null>(null);

  const channels = getChannels();
  const canSend = hasWhatsApp || hasEmail;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.trim().length < 5) {
      setError('Lengkapi nama, email yang valid, dan pesan Anda.');
      return;
    }
    if (!canSend) {
      setError('Kanal kontak studio belum aktif, pesan tidak dapat dikirim.');
      return;
    }
    setError('');
    const text = buildContactMessage(name.trim(), email.trim(), message.trim());
    if (hasWhatsApp) {
      openWhatsApp(site.whatsappNumber, text);
      setSent('wa');
    } else {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Pesan dari ${name.trim()}`)}&body=${encodeURIComponent(text)}`;
      setSent('mail');
    }
  };

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Contact</p>
      <h1 className="display t-h1 mt-4">
        Say <em className="italic">hello</em>
      </h1>

      <div className="mt-12">
        <SetupNotice />
      </div>

      <div className="mt-8 grid gap-16 lg:grid-cols-12">
        {channels.length > 0 && (
          <Reveal className="lg:col-span-5">
            <ul className="divide-y divide-ink/15 border-y border-ink/15">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center justify-between gap-4 py-6"
                  >
                    <span className="min-w-0">
                      <span className="eyebrow block">{c.label}</span>
                      <span className="mt-1 block truncate font-serif text-2xl font-light sm:text-3xl">{c.value}</span>
                    </span>
                    <span className="text-xl transition-transform duration-300 group-hover:translate-x-2" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal delay={0.1} className={channels.length > 0 ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-7'}>
          <form onSubmit={onSubmit} noValidate className="space-y-9" aria-label="Contact form">
            <div>
              <label htmlFor="c-name" className="eyebrow">Nama</label>
              <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} className="field" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="c-email" className="eyebrow">Email</label>
              <input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="c-msg" className="eyebrow">Pesan</label>
              <textarea id="c-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="field resize-none" />
            </div>
            {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" className="btn btn-dark">{hasWhatsApp ? 'Send via WhatsApp' : hasEmail ? 'Send via Email' : 'Send message'}</button>
            {sent && (
              <p className="border-l-2 border-ink pl-4 text-sm" role="status">
                {sent === 'wa'
                  ? <>WhatsApp dibuka di tab baru — tekan <strong>Kirim</strong> di sana agar pesan terkirim.</>
                  : <>Aplikasi email Anda dibuka — tekan <strong>Kirim</strong> di sana agar pesan terkirim.</>}
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </div>
  );
}
