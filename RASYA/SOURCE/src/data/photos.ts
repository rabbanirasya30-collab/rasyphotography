export type PhotoCategory =
  | 'Portrait'
  | 'Street'
  | 'Human Interest'
  | 'Landscape & Nature'
  | 'Architecture'
  | 'Automotive'
  | 'Transportation'
  | 'Experimental';

export const photoCategories: PhotoCategory[] = [
  'Portrait',
  'Street',
  'Human Interest',
  'Landscape & Nature',
  'Architecture',
  'Automotive',
  'Transportation',
  'Experimental',
];

export interface Photo {
  id: string;
  title: string;
  category: PhotoCategory;
  description: string;
  src: string;
  width: number;
  height: number;
  featured?: boolean;
  camera: { iso: number; shutter: string; aperture: string; focal: string };
  year: number;
  location: string;
}

// Semua gambar adalah placeholder. Ganti `src` dengan foto Anda
// (taruh file di /public/images lalu isi mis. 'images/foto-saya.jpg')
// dan ubah width/height sesuai rasio aslinya.
export const photos: Photo[] = [
  { id: 'portrait-01', title: 'Window Light', category: 'Portrait', description: 'Potret dengan cahaya jendela yang lembut — fokus pada ekspresi tenang.', src: 'images/portrait-01.svg', width: 1000, height: 1250, featured: true, camera: { iso: 200, shutter: '1/250', aperture: 'f/1.8', focal: '85mm' }, year: 2025, location: 'Studio, Jakarta' },
  { id: 'portrait-02', title: 'Quiet Evening', category: 'Portrait', description: 'Sesi potret malam dengan palet dingin dan kontras lembut.', src: 'images/portrait-02.svg', width: 1000, height: 1250, camera: { iso: 800, shutter: '1/160', aperture: 'f/2', focal: '50mm' }, year: 2025, location: 'Bandung' },
  { id: 'street-01', title: 'Last Light on the Avenue', category: 'Street', description: 'Siluet pejalan kaki saat lampu kota mulai menyala.', src: 'images/street-01.svg', width: 1500, height: 1000, featured: true, camera: { iso: 400, shutter: '1/500', aperture: 'f/5.6', focal: '35mm' }, year: 2024, location: 'Jakarta' },
  { id: 'street-02', title: 'Between Buildings', category: 'Street', description: 'Gang sempit dengan jendela-jendela yang menyala satu per satu.', src: 'images/street-02.svg', width: 1000, height: 1400, camera: { iso: 1600, shutter: '1/125', aperture: 'f/2.8', focal: '28mm' }, year: 2024, location: 'Yogyakarta' },
  { id: 'human-01', title: 'Golden Hour Gathering', category: 'Human Interest', description: 'Momen kebersamaan warga di sore hari, dibingkai oleh cahaya hangat.', src: 'images/human-01.svg', width: 1300, height: 1000, featured: true, camera: { iso: 160, shutter: '1/1000', aperture: 'f/4', focal: '35mm' }, year: 2025, location: 'Kampung Naga' },
  { id: 'human-02', title: 'Morning Routine', category: 'Human Interest', description: 'Aktivitas pagi hari yang sederhana namun penuh cerita.', src: 'images/human-02.svg', width: 1000, height: 1300, camera: { iso: 320, shutter: '1/320', aperture: 'f/3.2', focal: '50mm' }, year: 2023, location: 'Pasar Lama' },
  { id: 'landscape-01', title: 'Ridge at First Light', category: 'Landscape & Nature', description: 'Lapisan bukit dengan kabut tipis saat matahari terbit.', src: 'images/landscape-01.svg', width: 1600, height: 1000, featured: true, camera: { iso: 100, shutter: '1/60', aperture: 'f/11', focal: '24mm' }, year: 2025, location: 'Bromo' },
  { id: 'landscape-02', title: 'Mist Valley', category: 'Landscape & Nature', description: 'Lembah berkabut — nuansa monokrom hijau kebiruan.', src: 'images/landscape-02.svg', width: 1000, height: 1400, camera: { iso: 100, shutter: '1/30', aperture: 'f/9', focal: '70mm' }, year: 2024, location: 'Dieng' },
  { id: 'landscape-03', title: 'Under the Canopy', category: 'Landscape & Nature', description: 'Hutan tropis dengan cahaya yang menembus dedaunan.', src: 'images/landscape-03.svg', width: 1500, height: 900, camera: { iso: 400, shutter: '1/125', aperture: 'f/5.6', focal: '35mm' }, year: 2023, location: 'Gede Pangrango' },
  { id: 'architecture-01', title: 'Concrete Vanishing Point', category: 'Architecture', description: 'Perspektif satu titik pada koridor beton brutalis.', src: 'images/architecture-01.svg', width: 1000, height: 1400, featured: true, camera: { iso: 100, shutter: '1/200', aperture: 'f/8', focal: '16mm' }, year: 2025, location: 'Jakarta' },
  { id: 'architecture-02', title: 'Steel and Sky', category: 'Architecture', description: 'Fasad baja dengan permainan garis dan bayangan.', src: 'images/architecture-02.svg', width: 1400, height: 1000, camera: { iso: 100, shutter: '1/320', aperture: 'f/7.1', focal: '24mm' }, year: 2024, location: 'Surabaya' },
  { id: 'automotive-01', title: 'Midnight Coupe', category: 'Automotive', description: 'Siluet mobil dengan highlight tipis di garis bodi.', src: 'images/automotive-01.svg', width: 1600, height: 900, featured: true, camera: { iso: 640, shutter: '1/80', aperture: 'f/2.8', focal: '50mm' }, year: 2025, location: 'Parkiran Rooftop' },
  { id: 'automotive-02', title: 'Blue Hour Detail', category: 'Automotive', description: 'Detail bodi saat blue hour dengan refleksi lampu kota.', src: 'images/automotive-02.svg', width: 1100, height: 1100, camera: { iso: 400, shutter: '1/100', aperture: 'f/4', focal: '70mm' }, year: 2024, location: 'BSD' },
  { id: 'transport-01', title: 'Rails to Nowhere', category: 'Transportation', description: 'Rel kereta menuju cakrawala saat senja.', src: 'images/transport-01.svg', width: 1600, height: 900, featured: true, camera: { iso: 200, shutter: '1/400', aperture: 'f/8', focal: '135mm' }, year: 2024, location: 'Stasiun Tugu' },
  { id: 'transport-02', title: 'Platform 3', category: 'Transportation', description: 'Peron kosong menunggu kedatangan kereta berikutnya.', src: 'images/transport-02.svg', width: 1000, height: 1300, camera: { iso: 800, shutter: '1/125', aperture: 'f/2.8', focal: '35mm' }, year: 2023, location: 'Manggarai' },
  { id: 'experimental-01', title: 'Neon Bloom', category: 'Experimental', description: 'Eksperimen warna dan blur dengan lampu neon.', src: 'images/experimental-01.svg', width: 1100, height: 1100, featured: true, camera: { iso: 1250, shutter: '1/15', aperture: 'f/1.4', focal: '50mm' }, year: 2025, location: 'Studio' },
  { id: 'experimental-02', title: 'Color Drift', category: 'Experimental', description: 'Komposisi abstrak dari gerakan kamera yang disengaja.', src: 'images/experimental-02.svg', width: 1000, height: 1400, camera: { iso: 500, shutter: '1/8', aperture: 'f/2.8', focal: '35mm' }, year: 2025, location: 'Studio' },
];

export const featuredPhotos = photos.filter((p) => p.featured);
