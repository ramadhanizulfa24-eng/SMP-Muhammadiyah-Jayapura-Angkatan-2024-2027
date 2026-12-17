export type MemoryCategory =
  | 'Semua'
  | 'Momen Kelas'
  | 'Upacara & Acara'
  | 'Ekstrakurikuler'
  | 'Wisuda & Akhir Tahun';

export type AcademicYear = '2024/2025' | '2025/2026' | '2026/2027';

export type FilmTone = '35mm Warm Dusk' | 'Silver Hallway' | 'Golden Hour' | 'Twilight Blue';

export type SceneVariant =
  | 'classroom-sunlight'
  | 'corridor-lockers'
  | 'basketball-dusk'
  | 'jayapura-bay'
  | 'rooftop-polaroid'
  | 'stage-farewell'
  | 'library-rain'
  | 'scout-campfire';

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  scrapbookNote: string;
  category: Exclude<MemoryCategory, 'Semua'>;
  academicYear: AcademicYear;
  gradeLabel: string;
  location: string;
  yearLabel: string;
  classLabel: string;
  dateLabel: string;
  photographer: string;
  cameraSpec: string;
  filmTone: FilmTone;
  frameCode: string;
  likes: number;
  featured?: boolean;
  sceneVariant?: SceneVariant;
  mediaType?: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  videoStorageKey?: string;
  isUserUploaded?: boolean;
}

export interface TimelineChapter {
  year: AcademicYear;
  gradeLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  milestones: {
    month: string;
    heading: string;
    detail: string;
  }[];
}

export interface StudentProfile {
  id: string;
  name: string;
  className: string;
  role: string;
  studentNumber: string;
  quote: string;
  favoriteMemory: string;
  achievements: string[];
  accentHue: 'amber' | 'sky' | 'rose';
  initials: string;
}

export interface ScrapbookNote {
  id: string;
  author: string;
  className: string;
  message: string;
  createdAt: string;
  tapeColor: 'amber' | 'slate' | 'rose';
}
