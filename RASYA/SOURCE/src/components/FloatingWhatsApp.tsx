import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { hasWhatsApp, isLocalPreview, site } from '../data/site';
import { waLink } from '../utils/whatsapp';

const WaIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.43 15.1L2 22l5.04-1.58A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3 .94.98-2.92-.2-.31a8.2 8.2 0 1 1 6.71 3.62Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.36-1.69c-.14-.25-.02-.38.1-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42h-.47c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.75.59.25 1.05.4 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.23-.17-.48-.29Z" />
  </svg>
);

export default function FloatingWhatsApp() {
  const { pathname } = useLocation();
  const [hint, setHint] = useState(false);

  if (pathname.startsWith('/admin')) return null;

  const cls =
    'fixed bottom-5 right-5 z-40 flex h-14 items-center gap-3 rounded-full bg-[#1f8f4e] px-5 text-white shadow-xl transition-transform duration-300 hover:scale-105 sm:bottom-8 sm:right-8';

  if (hasWhatsApp) {
    return (
      <a
        href={waLink(site.whatsappNumber, `Halo ${site.name}, saya ingin bertanya tentang sesi foto.`)}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        aria-label="Chat via WhatsApp"
      >
        <WaIcon />
        <span className="hidden text-[12px] font-medium uppercase tracking-[0.15em] sm:inline">Chat WhatsApp</span>
      </a>
    );
  }

  // Belum dikonfigurasi: hanya tampil di pratinjau lokal, dengan petunjuk — tidak tampil di situs publik.
  if (!isLocalPreview) return null;
  return (
    <>
      {hint && (
        <div className="fixed bottom-24 right-5 z-40 max-w-[260px] border border-ink/20 bg-paper p-4 text-xs leading-relaxed shadow-xl sm:right-8" role="status">
          Nomor WhatsApp belum diisi. Isi <code>whatsappNumber</code> di blok <code>RASYA_CONFIG</code> pada index.html agar tombol ini membuka chat.
        </div>
      )}
      <button type="button" className={`${cls} opacity-70`} onClick={() => setHint((v) => !v)} aria-label="WhatsApp belum dikonfigurasi">
        <WaIcon />
        <span className="hidden text-[12px] font-medium uppercase tracking-[0.15em] sm:inline">Chat WhatsApp</span>
      </button>
    </>
  );
}
