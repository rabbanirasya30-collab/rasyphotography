import { isConfigured, isLocalPreview } from '../data/site';

/** Petunjuk setup — hanya tampil saat pratinjau lokal & kontak studio belum diisi. Tidak tampil di situs publik. */
export default function SetupNotice() {
  if (isConfigured || !isLocalPreview) return null;
  return (
    <div role="note" className="mb-10 border border-ink/30 bg-accent/15 p-5 text-sm leading-relaxed">
      <p className="font-medium">Mode pratinjau — kontak studio belum diisi</p>
      <p className="mt-1 text-ink/75">
        Buka <code>index.html</code>, cari blok <code>window.RASYA_CONFIG</code> di bagian atas, lalu isi{' '}
        <code>whatsappNumber</code> (contoh <code>6281234567890</code>) dan/atau <code>email</code>. Sebelum diisi,
        WhatsApp tidak bisa dibuka dan permintaan booking hanya tersimpan di browser ini.
      </p>
    </div>
  );
}
