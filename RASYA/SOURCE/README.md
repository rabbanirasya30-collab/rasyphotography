# RASYA — Photography & Creative Studio

Website portfolio fotografi + booking. Stack: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build produksi ke /dist
npm run preview    # lihat hasil build
```

Membutuhkan Node.js 18+.

## Yang WAJIB Anda isi: kontak studio

Tidak ada data kontak palsu di dalam kode. Buka **`index.html`**, cari blok `window.RASYA_CONFIG` di paling atas, lalu isi:

| Kunci | Fungsi |
| --- | --- |
| `whatsappNumber` | Penerima booking. Boleh `0812…` atau `62812…`. **Wajib** agar tombol WhatsApp & booking terkirim. |
| `email` | Cadangan jika WhatsApp kosong |
| `instagram`, `behance` | URL lengkap (kosong = tidak ditampilkan) |
| `notifyWebhook` | Opsional: URL Make / n8n / Zapier / Formspree, dipanggil tiap ada permintaan booking baru |
| `availabilityUrl` | Opsional: URL JSON daftar tanggal penuh |
| `unavailableDates` | Tanggal yang tidak bisa dipesan, mis. `["2026-12-25"]` |

Di versi `WEBSITE/index.html` (satu file) blok yang sama ada di bagian atas file; edit dengan teks editor, simpan, selesai.
Selama kontak kosong: tombol WhatsApp mengambang & kanal kontak disembunyikan di situs publik, dan di pratinjau lokal muncul petunjuk setup.

## Alur booking

1. Pengunjung memilih sesi → paket/durasi → tanggal (kalender) → isi detail → **Submit Booking**.
2. Form divalidasi, permintaan dibuat dengan status **Pending**, lalu WhatsApp terbuka dengan pesan terisi (berisi kode permintaan).
3. Layar sukses menegaskan bahwa ini **belum** konfirmasi. Booking baru pasti setelah Anda menyetujui.
4. Di **`#/admin`** (tidak ada di menu), tombol **Confirm** mengubah status dan membuka WhatsApp ke klien dengan pesan konfirmasi.

Status: `Pending → Confirmed → Completed`, atau `Cancelled` (lihat `src/types/booking.ts`).

## Booking management (struktur siap dikembangkan)

| Kebutuhan | Implementasi sekarang | Untuk sistem sungguhan |
| --- | --- | --- |
| Status booking | Pending/Confirmed/Completed/Cancelled + riwayat | sama, simpan di database |
| Penyimpanan | `src/lib/bookingRepository.ts` (localStorage, hanya di browser ini) | tulis repository lain (REST/Supabase/Firebase) dengan interface `BookingRepository`, ganti ekspor `bookingRepository` |
| Kalender ketersediaan | `Calendar` + `src/lib/availability.ts`: blokir tanggal, tanggal Confirmed otomatis penuh, aturan H+2 & 6 bulan (`site.ts`) | sumber ketersediaan dari server via `availabilityUrl` |
| Notifikasi | Webhook (`notifyWebhook`), notifikasi browser di admin, dan pesan WhatsApp dari klien | email/push dari backend |
| Konfirmasi | Admin → Confirm → WhatsApp ke klien | email/WA otomatis dari backend |

**Batasan jujur:** tanpa backend, data di `#/admin` hanya berisi permintaan yang dibuat di browser yang sama.
Permintaan dari pengunjung lain sampai ke Anda lewat WhatsApp (dan webhook bila diaktifkan); catat lewat tab "Tambah manual".
Halaman `#/admin` tidak memiliki login — jangan menyimpan data sensitif di sana sampai ada backend dengan autentikasi.

## Layanan & harga

`src/data/services.ts`. **Angka harga adalah contoh** — ganti dengan tarif asli sebelum publikasi.

Konten lain (contoh/placeholder):

| File | Isi |
| --- | --- |
| `src/data/photos.ts` | Daftar foto, kategori, camera settings |
| `src/data/projects.ts` | 4 independent project (status & progres hanyalah contoh) |
| `src/data/about.ts` | Profil, equipment, software, perjalanan |
| `src/data/services.ts` | Layanan, paket, harga, budget |

## Mengganti foto placeholder

Gambar placeholder adalah SVG buatan lokal di `public/images` (dibuat oleh `scripts/generate-images.mjs`, tidak butuh internet).
Untuk memakai foto Anda: taruh file di `public/images/`, lalu ubah `src` (mis. `/images/foto-saya.jpg`) dan `width`/`height` di file data.

## Struktur

```
src/
  components/  Navbar, Footer, Loader, Lightbox, PhotoCard, ProjectCard, ...
  pages/       Home, Photography, Projects, ProjectDetail, About, Booking, Contact, NotFound
  data/        site, photos, projects, about
  hooks/       useLockBody
  utils/       whatsapp
  styles/      index.css
public/images  placeholder gambar
scripts/       generate-images.mjs
```

## Catatan deploy

Situs memakai `HashRouter` (URL `#/photography`), jadi tidak perlu pengaturan fallback SPA dan bisa dibuka langsung dari file.
Font (Cormorant Garamond & Inter) dimuat dari Google Fonts; tanpa internet, tampilan memakai font cadangan.
