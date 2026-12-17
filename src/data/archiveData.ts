import { MemoryItem, ScrapbookNote, StudentProfile, TimelineChapter } from '../types/archive';

export const CLASS_9E_STUDENTS: string[] = [
  'Aldista',
  'Aldrich',
  'Algifary',
  'Almira',
  'Andhika',
  'Anisa',
  'Arya',
  'Ashad',
  'Asiya',
  'Asyifa',
  'Azfer',
  'Bagas',
  'Dila',
  'Dimas',
  'Fania',
  'Husein',
  'Ikhsan',
  'Inayah',
  'Izzah',
  'Lina',
  'Putri',
  'Qaim',
  'Qienayah',
  'Radhwa',
  'Radit',
  'Rafa',
  'Rasyid',
  'Rika',
  'Salsa',
  'Wahda',
  'Yudha',
  'Zanuba',
  'Zidanne',
  'Zulfa',
];

export const CLASS_STRUCTURE = {
  waliKelas: {
    role: 'Wali Kelas 9E ICT',
    name: 'M. DIOR T. R. S.PSI',
  },
  ketua: {
    role: 'Ketua Kelas',
    name: 'YUDHA DJUMA PRAJA S.',
  },
  wakil: {
    role: 'Wakil Ketua',
    name: 'ZIDANNE GANDHI ADRIE H.',
  },
  sekretaris: {
    role: 'Sekretaris',
    name: 'ZULFATUL LAILI R.',
  },
  bendahara1: {
    role: 'Bendahara 1',
    name: 'IZZAH RAMADHANI',
  },
  bendahara2: {
    role: 'Bendahara 2',
    name: 'ASHAD H. SAFARAZ',
  },
  anggota: {
    role: 'Anggota Kelas',
    name: 'SISWA/I 9E ICT',
    countLabel: '34 Siswa · Angkatan 2024–2027',
  },
};

export const INITIAL_MEMORIES: MemoryItem[] = [];

export const TIMELINE_CHAPTERS: TimelineChapter[] = [
  {
    year: '2024/2025',
    gradeLabel: 'Tahun Pertama · Kelas VII',
    title: 'Bab 01. Awal Langkah di Halaman Biru',
    subtitle: 'We came as strangers — berkenalan dari bangku pertama.',
    summary:
      'Semua dimulai dari seragam putih biru yang masih kaku, saling mengenal nama satu per satu, dan mulai membangun kebersamaan di SMP Muhammadiyah Jayapura.',
    milestones: [
      {
        month: 'Juli 2024',
        heading: 'Upacara Pembukaan & FORTASI',
        detail: 'Hari pertama kami berdiri bersama di lapangan upacara sebagai angkatan 2024–2027.',
      },
      {
        month: 'Oktober 2024',
        heading: 'Pentas Seni',
        detail: 'Kolaborasi drama singkat dan pembacaan puisi perdana di aula sekolah.',
      },
      {
        month: 'Desember 2024',
        heading: 'Perkemahan Hizbul Wathan',
        detail: 'Malam api unggun pertama yang menyatukan seluruh teman dalam lingkaran lagu.',
      },
    ],
  },
  {
    year: '2025/2026',
    gradeLabel: 'Tahun Kedua · Kelas VIII',
    title: 'Bab 02. Cerita di Lorong & Lapangan',
    subtitle: 'Different minds — semakin kompak dalam lomba dan proyek ICT.',
    summary:
      'Tahun paling penuh warna saat kami mulai aktif memimpin kegiatan siswa, berlatih hingga sore hari, dan mendokumentasikan setiap sudut sekolah.',
    milestones: [
      {
        month: 'Agustus 2025',
        heading: 'Pekan Olahraga & Kemerdekaan',
        detail: 'Turnamen antarkelas yang memadati lapangan sekolah hingga matahari terbenam.',
      },
      {
        month: 'November 2025',
        heading: 'Hari Guru & Apresiasi Kelas',
        detail: 'Kejutan bunga kertas dan album foto mini untuk wali kelas dan para guru.',
      },
      {
        month: 'Maret 2026',
        heading: 'Buka Puasa Bersama 9E',
        detail: 'Kumpul hangat di rumah Yudha yang mempererat kekompakan seluruh siswa.',
      },
    ],
  },
];

export const STUDENT_PROFILES: StudentProfile[] = [
  {
    id: 'stu-01',
    name: 'M. DIOR T. R. S.PSI',
    className: 'Wali Kelas 9E',
    role: 'Pembimbing & Wali Kelas 9E ICT',
    studentNumber: 'PEMBINA',
    quote: 'Setiap anak punya jalannya sendiri, namun kebersamaan 9E akan selalu jadi rumah untuk kembali.',
    favoriteMemory: 'Melihat kekompakan seluruh siswa 9E ICT dari hari pertama hingga panggung kelulusan.',
    achievements: ['Wali Kelas 9E ICT', 'Pembimbing Karakter & Akademik'],
    accentHue: 'amber',
    initials: 'MD',
  },
  {
    id: 'stu-02',
    name: 'YUDHA DJUMA PRAJA S.',
    className: '9E ICT',
    role: 'Ketua Kelas 9E',
    studentNumber: 'KETUA',
    quote: 'Memimpin 34 kepala dengan karakter berbeda adalah pengalaman terbaik selama di SMP.',
    favoriteMemory: 'Buka puasa bersama dan mengkoordinir kegiatan kelas 9E.',
    achievements: ['Ketua Kelas 9E ICT', 'Koordinator Kegiatan Kelas'],
    accentHue: 'sky',
    initials: 'YD',
  },
  {
    id: 'stu-03',
    name: 'ZIDANNE GANDHI ADRIE H.',
    className: '9E ICT',
    role: 'Wakil Ketua Kelas 9E',
    studentNumber: 'WAKIL',
    quote: 'Beda pendapat di kelas itu biasa, tapi pas sudah kompak tidak ada yang bisa mengalahkan 9E.',
    favoriteMemory: 'Lomba olahraga antarkelas bersama teman-teman 9E.',
    achievements: ['Wakil Ketua Kelas 9E ICT', 'Penggerak Kekompakan Kelas'],
    accentHue: 'rose',
    initials: 'ZG',
  },
  {
    id: 'stu-04',
    name: 'ZULFATUL LAILI R.',
    className: '9E ICT',
    role: 'Sekretaris Kelas 9E',
    studentNumber: 'SEKRETARIS',
    quote: 'Setiap absen, catatan rapat, dan foto hari ini kelak akan kita baca lagi sambil tersenyum.',
    favoriteMemory: 'Merapikan arsip dokumentasi dan catatan scrapbook kelas 9E ICT.',
    achievements: ['Sekretaris 9E ICT', 'Kurator Arsip & Buku Pesan'],
    accentHue: 'amber',
    initials: 'ZL',
  },
  {
    id: 'stu-05',
    name: 'IZZAH RAMADHANI',
    className: '9E ICT',
    role: 'Bendahara 1 Kelas 9E',
    studentNumber: 'BENDAHARA 1',
    quote: 'Uang kas boleh dicatat rapi, tapi kenangan kita di 9E tak ternilai harganya.',
    favoriteMemory: 'Patungan kelas untuk acara makan bersama dan kenang-kenangan wali kelas.',
    achievements: ['Bendahara 1 Kelas 9E ICT', 'Panitia Acara Kelas'],
    accentHue: 'sky',
    initials: 'IR',
  },
  {
    id: 'stu-06',
    name: 'ASHAD H. SAFARAZ',
    className: '9E ICT',
    role: 'Bendahara 2 Kelas 9E',
    studentNumber: 'BENDAHARA 2',
    quote: 'Tiga tahun terasa cepat, semoga setelah lulus kita tetap saling menyapa dan bertemu lagi.',
    favoriteMemory: 'Persiapan acara akhir tahun bersama seluruh anggota 9E ICT.',
    achievements: ['Bendahara 2 Kelas 9E ICT', 'Tim Perlengkapan Kelas'],
    accentHue: 'rose',
    initials: 'AS',
  },
];

export const INITIAL_SCRAPBOOK_NOTES: ScrapbookNote[] = [];
