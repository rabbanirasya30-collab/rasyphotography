export type ProjectStatus = 'In Progress' | 'Concept' | 'Ongoing' | 'Planned';

export interface ProjectSection {
  heading: string;
  body: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  year: string;
  status: ProjectStatus;
  summary: string;
  cover: string;
  intro: string;
  details: { label: string; value: string }[];
  sections: ProjectSection[];
  gallery: { src: string; caption: string }[];
  progress?: number; // 0–100, contoh angka — ubah sesuai progres nyata
  cta?: { label: string; href: string };
}

// CATATAN: Semua isi di bawah adalah CONTOH/PLACEHOLDER yang dapat Anda edit.
// Tidak ada project yang diklaim sudah selesai.
export const projects: Project[] = [
  {
    slug: 'photography-book',
    title: 'Photography Book',
    category: 'Publication',
    year: '2026',
    status: 'In Progress',
    summary: 'Dokumentasi fotografi yang dikembangkan menjadi sebuah buku foto cetak.',
    cover: 'images/book-cover.svg',
    intro: 'Sebuah proyek untuk merangkai foto-foto pilihan menjadi buku yang dibaca perlahan — dengan urutan, ritme halaman, dan narasi visual yang utuh. (Teks contoh — ganti dengan cerita proyek Anda.)',
    details: [
      { label: 'Format', value: 'Hardcover, 24 × 30 cm (contoh)' },
      { label: 'Halaman', value: '± 96 halaman (contoh)' },
      { label: 'Tema', value: 'Cahaya & kehidupan sehari-hari' },
      { label: 'Tools', value: 'Lightroom, InDesign' },
    ],
    sections: [
      { heading: 'Konsep Desain', body: 'Layout editorial dengan banyak ruang kosong, tipografi serif, dan urutan foto yang mengalir dari terang ke gelap. Bagian ini adalah contoh — tulis konsep buku Anda di sini.' },
      { heading: 'Proses Pembuatan', body: 'Seleksi foto → sequencing → layout halaman → proof cetak → revisi → produksi. Dokumentasikan tiap tahap dengan foto proses di galeri di bawah.' },
      { heading: 'Status Saat Ini', body: 'Tahap layout halaman. Belum diterbitkan. Perbarui bagian ini seiring perkembangan.' },
    ],
    gallery: [
      { src: 'images/book-page-1.svg', caption: 'Preview halaman 1 (contoh)' },
      { src: 'images/book-page-2.svg', caption: 'Preview halaman 2 (contoh)' },
      { src: 'images/book-page-3.svg', caption: 'Preview halaman 3 (contoh)' },
      { src: 'images/book-process-1.svg', caption: 'Dokumentasi proses: seleksi foto' },
      { src: 'images/book-process-2.svg', caption: 'Dokumentasi proses: layout' },
    ],
    progress: 45,
    cta: { label: 'Tanya soal buku ini', href: '/contact' },
  },
  {
    slug: 'game-development',
    title: 'Game Development',
    category: 'Game',
    year: '2026',
    status: 'In Progress',
    summary: 'Game indie yang sedang dikembangkan — dari konsep, desain karakter, hingga lingkungan.',
    cover: 'images/game-cover.svg',
    intro: 'Eksplorasi pembuatan game dengan pendekatan visual sinematik yang terinspirasi dari fotografi. (Teks contoh — ganti dengan detail game Anda.)',
    details: [
      { label: 'Genre', value: 'Adventure / Exploration (contoh)' },
      { label: 'Engine', value: 'Godot / Unity (ubah sesuai pilihan)' },
      { label: 'Platform', value: 'PC (target awal)' },
      { label: 'Peran', value: 'Art direction, desain, pemrograman' },
    ],
    sections: [
      { heading: 'Konsep Permainan', body: 'Pemain menjelajahi dunia yang tenang dan menangkap momen — mekanik utama terinspirasi dari fotografi. Ini contoh; tulis ide permainan Anda.' },
      { heading: 'Character Design', body: 'Karakter utama dirancang dengan siluet sederhana dan palet terbatas agar mudah dikenali dalam berbagai pencahayaan.' },
      { heading: 'Environment Design', body: 'Tiga biome utama: gurun senja, hutan lembap, dan kota malam. Setiap biome punya palet dan suasana cahaya sendiri.' },
      { heading: 'Development Progress', body: 'Prototype gerakan & kamera, blockout level 1, eksplorasi art. Belum ada rilis publik.' },
    ],
    gallery: [
      { src: 'images/game-shot-1.svg', caption: 'Screenshot — konsep biome gurun (placeholder)' },
      { src: 'images/game-shot-2.svg', caption: 'Screenshot — konsep biome hutan (placeholder)' },
      { src: 'images/game-shot-3.svg', caption: 'Screenshot — konsep kota malam (placeholder)' },
      { src: 'images/game-character.svg', caption: 'Character design (placeholder)' },
      { src: 'images/game-environment.svg', caption: 'Environment design (placeholder)' },
    ],
    progress: 30,
  },
  {
    slug: 'visual-experiment',
    title: 'Visual Experiment',
    category: 'Experimental',
    year: '2025 — kini',
    status: 'Ongoing',
    summary: 'Eksperimen komposisi, warna, dan teknik kamera yang tidak biasa.',
    cover: 'images/experiment-cover.svg',
    intro: 'Ruang bermain tanpa tuntutan klien: mencoba long exposure, intentional camera movement, double exposure, dan eksplorasi warna. (Teks contoh.)',
    details: [
      { label: 'Fokus', value: 'Komposisi & warna' },
      { label: 'Teknik', value: 'ICM, double exposure, long exposure' },
      { label: 'Output', value: 'Seri digital & cetak kecil' },
    ],
    sections: [
      { heading: 'Creative Composition', body: 'Mengeksplorasi bidang kosong, garis, dan bentuk — mengurangi elemen hingga tersisa yang esensial.' },
      { heading: 'Color Exploration', body: 'Palet terbatas, kontras komplementer, dan warna yang dibiarkan "bocor" dari sumber cahaya.' },
      { heading: 'Experimental Photography', body: 'Menerima hasil yang tidak terduga sebagai bagian dari proses.' },
    ],
    gallery: [
      { src: 'images/experiment-1.svg', caption: 'Eksperimen 01 (placeholder)' },
      { src: 'images/experiment-2.svg', caption: 'Eksperimen 02 (placeholder)' },
      { src: 'images/experiment-3.svg', caption: 'Eksperimen 03 (placeholder)' },
    ],
  },
  {
    slug: 'documentary-project',
    title: 'Documentary Project',
    category: 'Documentary',
    year: '2026',
    status: 'Concept',
    summary: 'Dokumentasi lingkungan, masyarakat, budaya, dan kehidupan sehari-hari — calon photo essay.',
    cover: 'images/doc-cover.svg',
    intro: 'Rencana photo essay tentang kehidupan sehari-hari di sekitar saya: manusia, tempat, dan ritme kecil yang jarang diperhatikan. Masih tahap konsep. (Teks contoh.)',
    details: [
      { label: 'Tema', value: 'Lingkungan, masyarakat, budaya' },
      { label: 'Format', value: 'Photo essay (web & cetak)' },
      { label: 'Status', value: 'Riset & pemotretan awal' },
    ],
    sections: [
      { heading: 'Pendekatan', body: 'Pendekatan observasional: hadir, mendengar, lalu memotret — dengan izin dan rasa hormat pada subjek.' },
      { heading: 'Rencana Photo Essay', body: 'Struktur 3 bab: tempat, orang, ritme. Perkiraan 20–30 foto final dengan teks pendamping.' },
    ],
    gallery: [
      { src: 'images/doc-1.svg', caption: 'Frame awal (placeholder)' },
      { src: 'images/doc-2.svg', caption: 'Frame awal (placeholder)' },
      { src: 'images/doc-3.svg', caption: 'Frame awal (placeholder)' },
    ],
    progress: 15,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
