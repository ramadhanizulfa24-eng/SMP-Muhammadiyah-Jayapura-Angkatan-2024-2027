import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Camera, Film, Heart, ImagePlus, Lock, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  CLASS_9E_STUDENTS,
  INITIAL_MEMORIES,
  INITIAL_SCRAPBOOK_NOTES,
  STUDENT_PROFILES,
  TIMELINE_CHAPTERS,
} from './data/archiveData';
import {
  AcademicYear,
  MemoryCategory,
  MemoryItem,
  ScrapbookNote,
  StudentProfile,
} from './types/archive';
import { AccessGate } from './components/AccessGate';
import { CinematicPlate } from './components/CinematicPlate';
import { ClassStructureSection } from './components/ClassStructureSection';
import { LightboxModal } from './components/LightboxModal';
import { MusicPlayer } from './components/MusicPlayer';
import { Scrapbook3DBook } from './components/Scrapbook3DBook';
import { SoftEdgePhoto } from './components/SoftEdgePhoto';
import { StudentModal } from './components/StudentModal';
import { UploadMemoryModal } from './components/UploadMemoryModal';
import { deleteVideoBlob, getVideoBlob } from './utils/mediaStorage';

const STORAGE_MEMORIES_KEY = 'smp_muh_9e_memories_v4';
const STORAGE_FAVORITES_KEY = 'smp_muh_9e_favorites_v4';
const STORAGE_NOTES_KEY = 'smp_muh_9e_notes_v3';
const STORAGE_HEADER_BG_KEY = 'smp_muh_9e_header_bg_v1';
const STORAGE_ACCESS_KEY = 'smp_muh_9e_unlocked_v1';

const CATEGORY_TABS: MemoryCategory[] = [
  'Semua',
  'Momen Kelas',
  'Upacara & Acara',
  'Ekstrakurikuler',
  'Wisuda & Akhir Tahun',
];

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_ACCESS_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MEMORIES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MemoryItem[];
        if (Array.isArray(parsed)) {
          return parsed.map((item) => ({ ...item, videoUrl: undefined }));
        }
      }
    } catch {
      // Fallback ke array kosong
    }
    return INITIAL_MEMORIES;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAVORITES_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // Abaikan galat penyimpanan
    }
    return [];
  });

  const [notes, setNotes] = useState<ScrapbookNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ScrapbookNote[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback ke catatan awal
    }
    return INITIAL_SCRAPBOOK_NOTES;
  });

  const [activeCategory, setActiveCategory] = useState<MemoryCategory>('Semua');
  const [activeYearFilter, setActiveYearFilter] = useState<'Semua' | AcademicYear>('Semua');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeTimelineYear, setActiveTimelineYear] = useState<AcademicYear>('2025/2026');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);

  // State form Buku Pesan Angkatan
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteClass, setNoteClass] = useState('9E ICT');
  const [noteMessage, setNoteMessage] = useState('');
  const [noteTape, setNoteTape] = useState<'amber' | 'slate' | 'rose'>('amber');

  // State foto latar header/hero paling atas (klik latar untuk menginput foto-foto)
  const [headerBgPhotos, setHeaderBgPhotos] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HEADER_BG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Abaikan galat penyimpanan
    }
    return [];
  });
  const [headerBgIndex, setHeaderBgIndex] = useState(0);
  const headerBgInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    const hydrateStoredVideos = async () => {
      const pending = memories.filter(
        (m) => m.mediaType === 'video' && m.videoStorageKey && !m.videoUrl
      );
      if (pending.length === 0) return;

      const loaded = await Promise.all(
        pending.map(async (item) => {
          try {
            const blob = await getVideoBlob(item.videoStorageKey!);
            if (!blob) return null;
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            return { id: item.id, url };
          } catch {
            return null;
          }
        })
      );

      if (cancelled) {
        createdUrls.forEach((u) => URL.revokeObjectURL(u));
        return;
      }

      const urlMap = new Map(
        loaded.filter((v): v is { id: string; url: string } => v !== null).map((v) => [v.id, v.url])
      );
      if (urlMap.size > 0) {
        setMemories((prev) =>
          prev.map((item) => (urlMap.has(item.id) ? { ...item, videoUrl: urlMap.get(item.id) } : item))
        );
      }
    };

    void hydrateStoredVideos();
    return () => {
      cancelled = true;
    };
    // Hanya dijalankan saat inisialisasi awal dari penyimpanan lokal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const serializable = memories.map(({ videoUrl: _transientUrl, ...rest }) => rest);
      localStorage.setItem(STORAGE_MEMORIES_KEY, JSON.stringify(serializable));
    } catch {
      // Abaikan kuota penuh
    }
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Abaikan galat penyimpanan
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // Abaikan galat penyimpanan
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HEADER_BG_KEY, JSON.stringify(headerBgPhotos));
    } catch {
      // Abaikan kuota penuh
    }
  }, [headerBgPhotos]);

  useEffect(() => {
    if (headerBgPhotos.length <= 1) return;
    const interval = window.setInterval(() => {
      setHeaderBgIndex((prev) => (prev + 1) % headerBgPhotos.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [headerBgPhotos.length]);

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memories.filter((item) => {
      if (activeCategory !== 'Semua' && item.category !== activeCategory) return false;
      if (activeYearFilter !== 'Semua' && item.academicYear !== activeYearFilter) return false;
      if (onlyFavorites && !favorites.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.classLabel.toLowerCase().includes(q) ||
        item.photographer.toLowerCase().includes(q)
      );
    });
  }, [memories, activeCategory, activeYearFilter, onlyFavorites, searchQuery, favorites]);

  const heroMemory: MemoryItem | null = memories[0] ?? null;
  const scrapbookMemories = useMemo(() => memories.slice(0, 6), [memories]);

  const lightboxIndex = useMemo(
    () => filteredMemories.findIndex((m) => m.id === lightboxId),
    [filteredMemories, lightboxId]
  );

  const activeLightboxMemory = useMemo(() => {
    if (!lightboxId) return null;
    return memories.find((m) => m.id === lightboxId) ?? null;
  }, [memories, lightboxId]);

  const activeChapter = useMemo(
    () => TIMELINE_CHAPTERS.find((c) => c.year === activeTimelineYear) ?? TIMELINE_CHAPTERS[0],
    [activeTimelineYear]
  );

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleAddMemory = (newItem: MemoryItem) => {
    setMemories((prev) => [newItem, ...prev]);
    setActiveCategory('Semua');
    setActiveYearFilter('Semua');
    setOnlyFavorites(false);
  };

  const handleDeleteMemory = (id: string) => {
    const target = memories.find((m) => m.id === id);
    if (target?.videoStorageKey) {
      void deleteVideoBlob(target.videoStorageKey).catch(() => {});
    }
    if (target?.videoUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.videoUrl);
    }
    setMemories((prev) => prev.filter((m) => m.id !== id));
    setFavorites((prev) => prev.filter((f) => f !== id));
    setLightboxId(null);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteAuthor.trim() || !noteMessage.trim()) return;
    const today = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const created: ScrapbookNote = {
      id: `note-${Date.now()}`,
      author: noteAuthor.trim(),
      className: noteClass.trim() || '9E ICT',
      message: noteMessage.trim(),
      createdAt: today,
      tapeColor: noteTape,
    };
    setNotes((prev) => [created, ...prev]);
    setNoteAuthor('');
    setNoteMessage('');
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleClearNotes = () => {
    setNotes([]);
  };

  const resetFilters = () => {
    setActiveCategory('Semua');
    setActiveYearFilter('Semua');
    setOnlyFavorites(false);
    setSearchQuery('');
  };

  const handleHeaderBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const compressFile = (file: File): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca berkas'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Gambar tidak valid'));
          img.onload = () => {
            const maxWidth = 1440;
            const scale = Math.min(1, maxWidth / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/jpeg', 0.78));
            } else {
              resolve(String(reader.result));
            }
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });

    try {
      const compressed = await Promise.all(files.map(compressFile));
      setHeaderBgPhotos((prev) => {
        const next = [...prev, ...compressed];
        setHeaderBgIndex(prev.length);
        return next;
      });
    } catch {
      // Abaikan jika berkas gagal diproses
    } finally {
      e.target.value = '';
    }
  };

  const handleTopBackdropClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input, select, textarea, label, [data-no-bg-trigger="true"]')) {
      return;
    }
    headerBgInputRef.current?.click();
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
    try {
      sessionStorage.setItem(STORAGE_ACCESS_KEY, 'true');
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    try {
      sessionStorage.removeItem(STORAGE_ACCESS_KEY);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  };

  const activeHeaderPhoto = headerBgPhotos[headerBgIndex % Math.max(1, headerBgPhotos.length)];

  if (!isUnlocked) {
    return <AccessGate onUnlock={handleUnlock} />;
  }

  return (
    <div className="min-h-screen bg-[#0B101B] text-[#F1F4F9] film-grain">
      <input
        ref={headerBgInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleHeaderBgUpload}
        aria-label="Unggah foto latar belakang header"
        className="sr-only"
      />

      {/* Bungkus Header & Hero paling atas dengan latar foto yang bisa diklik */}
      <div
        onClick={handleTopBackdropClick}
        title="Klik latar belakang untuk menginput foto header"
        className="relative overflow-hidden cursor-pointer"
      >
        {/* Lapisan Foto Latar Belakang Header & Hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[#0B101B] overflow-hidden"
        >
          {activeHeaderPhoto ? (
            <SoftEdgePhoto
              key={activeHeaderPhoto}
              src={activeHeaderPhoto}
              alt=""
              align="top"
              opacityClass="opacity-65"
              edgeColor="#0B101B"
              shadowSize={68}
              blurBottomStart={56}
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(ellipse_at_top_right,rgba(242,183,5,0.14),transparent_58%),linear-gradient(180deg,#111A2E_0%,#0B101B_100%)]" />
          )}
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-[#060911]/55 via-transparent to-[#0B101B]/85" />
        </div>

        {/* Top Bar: 3-Zone Contract */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B101B]/65 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#tentang"
            className="font-serif text-lg font-semibold tracking-tight text-[#F1F4F9] title-glow hover:text-[#F2B705] transition-colors whitespace-nowrap shrink-0"
          >
            SMP Muhammadiyah Jayapura
          </a>

          {/* Zone 2: 5 single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CBD5E1]"
          >
            <a
              href="#tentang"
              className="hover:text-[#F1F4F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tentang
            </a>
            <a
              href="#struktur"
              className="hover:text-[#F1F4F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Struktur
            </a>
            <a
              href="#panggung"
              className="hover:text-[#F1F4F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Panggung
            </a>
            <a
              href="#scrapbook"
              className="hover:text-[#F1F4F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scrapbook
            </a>
            <a
              href="#buku-pesan"
              className="hover:text-[#F1F4F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Buku Pesan
            </a>
          </nav>

          {/* Zone 3: Primary actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Unggah Foto / Vidio</span>
            </button>
            <button
              type="button"
              onClick={handleLock}
              aria-label="Kunci kembali halaman"
              title="Kunci kembali halaman"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827]/80 px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#F2B705]/60 hover:text-[#F2B705] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kunci</span>
            </button>
          </div>
        </div>
        </header>

        {/* Bagian 1: Hero + Daftar Nama 9E ICT + Tentang Kami + Musik */}
        <section
          id="tentang"
          className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 pb-14 lg:pt-12"
        >
          {/* Baris kecil petunjuk & pengelola foto latar header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => headerBgInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#FDE047]/35 bg-[#0B101B]/70 backdrop-blur-sm px-3 py-1.5 text-xs text-[#FDE047] hover:border-[#F2B705] hover:bg-[#0B101B] transition-colors cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>
                {headerBgPhotos.length > 0
                  ? `Latar Header (${(headerBgIndex % headerBgPhotos.length) + 1}/${headerBgPhotos.length}) · Tambah Foto`
                  : 'Klik latar atau tombol ini untuk isi foto header'}
              </span>
            </button>

            {headerBgPhotos.length > 0 && (
              <div className="flex items-center gap-2" data-no-bg-trigger="true">
                {headerBgPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setHeaderBgIndex((prev) => (prev + 1) % headerBgPhotos.length)
                    }
                    className="rounded-lg border border-white/15 bg-[#0B101B]/75 px-2.5 py-1.5 text-xs text-[#E2E8F0] hover:border-[#F2B705] transition-colors cursor-pointer"
                  >
                    Geser Foto
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setHeaderBgPhotos([]);
                    setHeaderBgIndex(0);
                  }}
                  aria-label="Hapus foto latar header"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0B101B]/75 px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:border-red-400/60 hover:text-red-300 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Hapus Latar</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Kolom Kiri */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2 cursor-auto" data-no-bg-trigger="true">
              <div className="space-y-5">
                <p className="text-xs font-mono tracking-wide text-[#F2B705] accent-glow">
                  Arsip Resmi Kelas 9E ICT · Angkatan 2024–2027 · Jayapura
                </p>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-[#F1F4F9] title-glow leading-[1.1] text-balance">
                  Tiga Tahun dalam Satu Bingkai{' '}
                  <span className="italic font-normal text-[#F2B705] accent-glow">
                    Kenangan.
                  </span>
                </h1>

                {/* Daftar 34 Nama Siswa 9E ICT berurutan sesuai nomor absensi */}
                <div className="rounded-xl bg-[#111827]/90 border border-[#F2B705]/25 p-4 card-glow">
                  <p className="text-xs font-mono text-[#F2B705] accent-glow mb-2.5">
                    9E ICT ({CLASS_9E_STUDENTS.length} Siswa · Urutan Absensi)
                  </p>
                  <ol className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs sm:text-sm text-[#E2E8F0]">
                    {CLASS_9E_STUDENTS.map((studentName, idx) => (
                      <li key={studentName} className="flex items-baseline gap-1.5 truncate">
                        <span className="font-mono text-[11px] text-[#F2B705] tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="truncate">{studentName}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Tentang Kami */}
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-mono text-[#94A3B8]">01. Tentang Kami</p>
                  <blockquote className="font-serif italic text-xl sm:text-2xl text-[#F1F4F9] title-glow leading-snug text-balance">
                    “We came as strangers, we became memories.”
                  </blockquote>
                  <p className="text-sm sm:text-base font-medium text-[#F2B705] accent-glow">
                    9E ICT — different minds, one unforgettable story.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-8">
                <a
                  href="#panggung"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-5 py-3 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Buka Panggung Kenangan</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href="#buku-pesan"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#111827] px-5 py-3 text-sm font-medium text-[#F1F4F9] hover:border-[#F2B705]/60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Tulis Buku Pesan</span>
                </a>
              </div>
            </div>

            {/* Kolom Kanan: Bingkai Utama 35mm */}
            <div className="lg:col-span-6 flex items-center">
              {heroMemory ? (
                <button
                  type="button"
                  onClick={() => setLightboxId(heroMemory.id)}
                  className="group relative w-full rounded-2xl bg-[#111827] border border-white/10 p-4 pb-5 text-left transition-colors hover:border-[#F2B705]/50 cursor-pointer flex flex-col card-glow"
                >
                  <div
                    aria-hidden="true"
                    className="masking-tape absolute -top-2.5 right-10 z-10 h-5 w-20 rotate-2 rounded-xs"
                  />
                  <div className="relative w-full overflow-hidden rounded-xl border border-white/10">
                    <CinematicPlate
                      title={heroMemory.title}
                      mediaType={heroMemory.mediaType}
                      imageUrl={heroMemory.imageUrl}
                      videoUrl={heroMemory.videoUrl}
                      sceneVariant={heroMemory.sceneVariant}
                      filmTone={heroMemory.filmTone}
                      frameCode={heroMemory.frameCode}
                      fitFrame
                    />
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-4 px-1">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8] tabular-nums">
                        <span className="text-[#F2B705]">{heroMemory.frameCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{heroMemory.gradeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{heroMemory.location}</span>
                      </div>
                      <h2 className="font-serif text-xl font-medium text-[#F1F4F9] title-glow mt-1">
                        {heroMemory.title}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2B705] whitespace-nowrap shrink-0">
                      <Camera className="h-3.5 w-3.5" />
                      <span>Buka Bingkai</span>
                    </span>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(true)}
                  className="group relative w-full h-full min-h-[360px] lg:min-h-[440px] rounded-2xl bg-[#111827] border border-dashed border-[#FDE047]/45 p-6 text-center transition-colors hover:border-[#F2B705] cursor-pointer flex flex-col items-center justify-center gap-4 card-glow"
                >
                  <div
                    aria-hidden="true"
                    className="masking-tape absolute -top-2.5 right-10 z-10 h-5 w-20 rotate-2 rounded-xs"
                  />
                  <div className="h-14 w-14 rounded-2xl bg-[#F2B705]/15 border border-[#FDE047]/45 flex items-center justify-center text-[#FDE047]">
                    <ImagePlus className="h-7 w-7" />
                  </div>
                  <div className="space-y-1.5 max-w-sm">
                    <p className="text-xs font-mono text-[#F2B705] accent-glow">
                      FRAME 1 · SIAP DIISI
                    </p>
                    <h2 className="font-serif text-2xl font-semibold text-[#F1F4F9] title-glow">
                      Tambahkan Foto atau Vidio 9E ICT
                    </h2>
                    <p className="text-sm text-[#94A3B8]">
                      Klik di sini untuk mengunggah foto atau vidio kenangan pertama ke Panggung
                      Kenangan & Scrapbook.
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Pemutar Musik 36 Detik: Jendela Kelas 1 - Iwan Fals */}
          <div className="mt-10 cursor-auto" data-no-bg-trigger="true">
            <MusicPlayer />
          </div>

          {/* Strip Ringkasan Angkatan 4 Kolom */}
          <div
            data-no-bg-trigger="true"
            className="mt-8 grid grid-cols-2 lg:grid-cols-4 border-y border-white/10 divide-y lg:divide-y-0 lg:divide-x divide-white/10 cursor-auto"
          >
            <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
              <p className="font-mono text-2xl font-medium text-[#F1F4F9] title-glow tabular-nums">
                2024–2027
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">Masa Studi Angkatan</p>
            </div>
            <div className="py-5 pl-4 lg:px-6">
              <p className="font-mono text-2xl font-medium text-[#F1F4F9] title-glow tabular-nums">
                {CLASS_9E_STUDENTS.length} Siswa
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">Siswa Kelas 9E ICT</p>
            </div>
            <div className="py-5 pr-4 lg:px-6">
              <p className="font-mono text-2xl font-medium text-[#F1F4F9] title-glow tabular-nums">
                {memories.length} Media
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">Foto & Vidio Kenangan</p>
            </div>
            <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
              <p className="font-mono text-2xl font-medium text-[#F2B705] accent-glow tabular-nums">
                {notes.length} Pesan
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">Catatan Buku Angkatan</p>
            </div>
          </div>
        </section>
      </div>

      <main>
        {/* Bagian 2: Struktur Kelas 9E dengan Garis Menyala */}
        <ClassStructureSection />

        {/* Bagian 3: Panggung Kenangan (Galeri Foto Kami) */}
        <section id="panggung" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-xs font-mono text-[#F2B705] accent-glow">
                03. Galeri Foto 9E ICT
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2 text-balance">
                Panggung Kenangan
              </h2>
            </div>

            {/* Pencarian & Tahun Ajaran */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari momen, nama..."
                  aria-label="Cari foto kenangan"
                  className="w-56 sm:w-64 rounded-lg bg-[#111827] border border-white/10 pl-9 pr-3 py-2 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
                />
              </div>

              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111827] border border-white/10 px-3 py-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#94A3B8]" />
                <select
                  aria-label="Filter tahun ajaran"
                  value={activeYearFilter}
                  onChange={(e) => setActiveYearFilter(e.target.value as 'Semua' | AcademicYear)}
                  className="bg-transparent text-sm text-[#F1F4F9] focus:outline-none cursor-pointer"
                >
                  <option value="Semua" className="bg-[#111827]">
                    Semua Tahun
                  </option>
                  <option value="2024/2025" className="bg-[#111827]">
                    Kelas VII · 2024/2025
                  </option>
                  <option value="2025/2026" className="bg-[#111827]">
                    Kelas VIII · 2025/2026
                  </option>
                  <option value="2026/2027" className="bg-[#111827]">
                    Kelas IX · 2026/2027
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Kategori */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#111827] p-1 border border-white/10">
              {CATEGORY_TABS.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F2B705] text-[#0B101B]'
                        : 'text-[#CBD5E1] hover:text-[#F1F4F9]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOnlyFavorites((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  onlyFavorites
                    ? 'border-[#F2B705] bg-[#F2B705]/15 text-[#F2B705]'
                    : 'border-white/10 bg-[#111827] text-[#CBD5E1] hover:text-[#F1F4F9]'
                }`}
              >
                <Heart className={`h-4 w-4 ${onlyFavorites ? 'fill-current' : ''}`} />
                <span>Favorit ({favorites.length})</span>
              </button>
            </div>
          </div>

          {/* Grid Foto 2 Kolom Overlay Sinematik (sesuai contoh) */}
          {filteredMemories.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[#FDE047]/35 bg-[#111827] p-12 text-center card-glow">
              <ImagePlus className="mx-auto h-9 w-9 text-[#F2B705]" />
              <p className="font-serif text-2xl text-[#F1F4F9] title-glow mt-4">
                {memories.length === 0
                  ? 'Galeri foto & vidio 9E ICT masih kosong.'
                  : 'Belum ada momen yang cocok dengan filter ini.'}
              </p>
              <p className="text-sm text-[#94A3B8] mt-2 max-w-md mx-auto">
                {memories.length === 0
                  ? 'Tambahkan foto atau vidio kegiatan, kelas, lomba, dan kenangan kalian agar tampil di Panggung Kenangan.'
                  : 'Coba ubah kata kunci pencarian atau tampilkan semua tahun ajaran.'}
              </p>
              {memories.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-5 py-2.5 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Unggah Foto / Vidio</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-[#F2B705] px-4 py-2 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer"
                >
                  Tampilkan Semua Media
                </button>
              )}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {filteredMemories.map((item) => {
                const isFav = favorites.includes(item.id);
                const displayLikes = (item.likes ?? 1) + (isFav ? 1 : 0);

                return (
                  <article
                    key={item.id}
                    onClick={() => setLightboxId(item.id)}
                    className="group relative w-full rounded-2xl bg-[#111827] border border-white/10 overflow-hidden cursor-pointer transition-colors hover:border-[#F2B705]/55 card-glow"
                  >
                    {/* Latar foto / vidio mengikuti ukuran aslinya */}
                    <div className="relative w-full">
                      <CinematicPlate
                        title={item.title}
                        mediaType={item.mediaType}
                        imageUrl={item.imageUrl}
                        videoUrl={item.videoUrl}
                        sceneVariant={item.sceneVariant}
                        filmTone={item.filmTone}
                        frameCode={item.frameCode}
                        fitFrame
                      />
                    </div>

                    {/* Scrim tipis hanya di bawah agar judul tetap terbaca tanpa bayangan tepi */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#060911]/85 via-[#060911]/15 via-35% to-transparent"
                    />

                    {/* Baris atas: Tag FRAME di kiri + Tombol hapus di kanan */}
                    <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0B101B]/80 backdrop-blur-sm border border-white/10 px-2.5 py-1 text-[11px] font-mono tracking-wider text-[#F1F4F9] tabular-nums">
                        {item.mediaType === 'video' && (
                          <Film className="h-3 w-3 text-[#F2B705]" aria-hidden="true" />
                        )}
                        <span>{item.frameCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.gradeLabel}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMemory(item.id);
                        }}
                        aria-label={`Hapus ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B101B]/75 backdrop-blur-sm border border-white/15 text-[#CBD5E1] hover:border-red-400/60 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Baris bawah: Judul besar + metadata di kiri & tombol suka di kanan */}
                    <div className="absolute inset-x-0 bottom-0 z-20 p-5 flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#F1F4F9] group-hover:text-[#F2B705] title-glow leading-tight transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-[#CBD5E1] font-mono tabular-nums truncate">
                          {item.gradeLabel} · {item.location} · {item.yearLabel}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.id);
                        }}
                        aria-label={isFav ? 'Batal suka' : 'Sukai foto ini'}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono tabular-nums transition-colors cursor-pointer shrink-0 ${
                          isFav
                            ? 'bg-[#F2B705] border-[#F2B705] text-[#0B101B] font-semibold'
                            : 'bg-[#0B101B]/80 backdrop-blur-sm border-white/15 text-[#F1F4F9] hover:border-[#F2B705]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                        <span>{displayLikes}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Bagian 4: Scrapbook Foto Kami */}
        <section id="scrapbook" className="border-t border-white/10 bg-[#0E1422]/70 py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
              <div>
                <p className="text-xs font-mono text-[#F2B705] accent-glow">
                  04. Lembar Polaroid & Cerita
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2">
                  Scrapbook Kenangan 9E ICT
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#F2B705]/40 bg-[#111827] px-4 py-2 text-xs sm:text-sm font-medium text-[#F2B705] hover:bg-[#F2B705] hover:text-[#0B101B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Foto / Vidio</span>
              </button>
            </div>

            {/* Buku 3D Scrapbook Interaktif (4 Halaman + Sampul Biru YEARBOOK 9E + Halaman Belakang) */}
            <div className="mt-10">
              <Scrapbook3DBook
                memories={memories}
                onUploadClick={() => setIsUploadOpen(true)}
                onOpenMemory={(id) => setLightboxId(id)}
              />
            </div>

            {/* Grid Kartu Polaroid Scrapbook */}
            {scrapbookMemories.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-[#FDE047]/35 bg-[#111827] p-10 text-center">
                <p className="font-serif text-xl text-[#F1F4F9] title-glow">
                  Lembar Scrapbook siap diisi dengan foto & vidio kalian.
                </p>
                <p className="text-sm text-[#94A3B8] mt-2">
                  Foto atau vidio yang Anda unggah akan otomatis muncul di sini dalam bentuk kartu
                  polaroid.
                </p>
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-4 py-2 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Foto / Vidio</span>
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
                {scrapbookMemories.map((item, idx) => {
                  const tiltClass =
                    idx % 3 === 0 ? '-rotate-1' : idx % 3 === 1 ? 'rotate-1' : '-rotate-0.5';
                  return (
                    <button
                      key={`scrap-${item.id}`}
                      type="button"
                      onClick={() => setLightboxId(item.id)}
                      className={`group relative rounded-2xl bg-[#111827] border border-white/15 p-4 pb-6 text-left transition-transform duration-200 hover:rotate-0 hover:border-[#F2B705]/50 cursor-pointer card-glow ${tiltClass}`}
                    >
                      <div
                        aria-hidden="true"
                        className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 h-5 w-20 rounded-xs"
                      />
                      <div className="w-full overflow-hidden rounded-xl border border-white/10">
                        <CinematicPlate
                          title={item.title}
                          mediaType={item.mediaType}
                          imageUrl={item.imageUrl}
                          videoUrl={item.videoUrl}
                          sceneVariant={item.sceneVariant}
                          filmTone={item.filmTone}
                          frameCode={item.frameCode}
                          fitFrame
                        />
                      </div>
                      <div className="mt-4 space-y-2 px-1">
                        <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] tabular-nums">
                          <span className="text-[#F2B705]">{item.frameCode}</span>
                          <span>{item.dateLabel}</span>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-[#F1F4F9] title-glow">
                          {item.title}
                        </h3>
                        <p className="font-serif italic text-sm text-[#CBD5E1] line-clamp-2 leading-relaxed">
                          “{item.scrapbookNote}”
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Bagian 5: Linimasa Angkatan 2024–2027 */}
        <section id="linimasa" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-xs font-mono text-[#F2B705] accent-glow">
                05. Kronologi Tiga Tahun
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2">
                Linimasa Perjalanan 9E ICT
              </h2>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-[#111827] p-1 border border-white/10">
              {TIMELINE_CHAPTERS.map((chap) => {
                const isActive = chap.year === activeTimelineYear;
                return (
                  <button
                    key={chap.year}
                    type="button"
                    onClick={() => setActiveTimelineYear(chap.year)}
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-[#F2B705] text-[#0B101B]'
                        : 'text-[#CBD5E1] hover:text-[#F1F4F9]'
                    }`}
                  >
                    {chap.year}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-mono text-[#F2B705] accent-glow">
                {activeChapter.gradeLabel}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F1F4F9] title-glow text-balance">
                {activeChapter.title}
              </h3>
              <p className="text-sm font-medium text-[#E2E8F0]">{activeChapter.subtitle}</p>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{activeChapter.summary}</p>
              <div className="pt-2">
                <a
                  href="#panggung"
                  onClick={() => setActiveYearFilter(activeChapter.year)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2B705] hover:underline underline-offset-4"
                >
                  <span>Lihat foto tahun {activeChapter.year}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {activeChapter.milestones.map((ms, idx) => (
                <div
                  key={ms.heading}
                  className="rounded-2xl bg-[#111827] border border-white/10 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-mono text-[#F2B705] tabular-nums">
                      0{idx + 1} · {ms.month}
                    </p>
                    <h4 className="font-serif text-lg font-medium text-[#F1F4F9] title-glow mt-2 leading-snug">
                      {ms.heading}
                    </h4>
                    <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed">{ms.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bagian 6: Buku Pesan Angkatan */}
        <section id="buku-pesan" className="border-t border-white/10 bg-[#0E1422]/70 py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-mono text-[#F2B705] accent-glow">
                  06. Pesan Dari Kami
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2 text-balance">
                  Buku Pesan Angkatan
                </h2>
                <p className="text-sm text-[#CBD5E1] mt-3 leading-relaxed">
                  Tulis pesan kenangan, ucapan terima kasih, atau harapan untuk seluruh teman-teman
                  9E ICT Angkatan 2024–2027.
                </p>

                <form
                  onSubmit={handleAddNote}
                  className="mt-6 rounded-2xl bg-[#111827] border border-white/10 p-5 space-y-4 card-glow"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="note-author" className="block text-xs text-[#94A3B8] mb-1">
                        Nama Pengirim
                      </label>
                      <input
                        id="note-author"
                        type="text"
                        value={noteAuthor}
                        onChange={(e) => setNoteAuthor(e.target.value)}
                        placeholder="Nama Anda"
                        required
                        className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
                      />
                    </div>
                    <div>
                      <label htmlFor="note-class" className="block text-xs text-[#94A3B8] mb-1">
                        Kelas
                      </label>
                      <input
                        id="note-class"
                        type="text"
                        value={noteClass}
                        onChange={(e) => setNoteClass(e.target.value)}
                        placeholder="9E ICT"
                        className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="note-msg" className="block text-xs text-[#94A3B8] mb-1">
                      Isi Pesan Angkatan
                    </label>
                    <textarea
                      id="note-msg"
                      rows={3}
                      value={noteMessage}
                      onChange={(e) => setNoteMessage(e.target.value)}
                      placeholder="Tulis pesan untuk 9E ICT..."
                      required
                      className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                      <span>Selotip:</span>
                      {(['amber', 'slate', 'rose'] as const).map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setNoteTape(tone)}
                          className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                            noteTape === tone
                              ? 'bg-[#F2B705] text-[#0B101B] font-medium'
                              : 'bg-[#0B101B] text-[#CBD5E1] border border-white/10'
                          }`}
                        >
                          {tone === 'amber' ? 'Emas' : tone === 'slate' ? 'Biru' : 'Mawar'}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="rounded-lg bg-[#F2B705] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Kirim Pesan
                    </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-7">
                {notes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#FDE047]/35 bg-[#111827] p-10 text-center">
                    <p className="font-serif text-xl text-[#F1F4F9] title-glow">
                      Buku Pesan Angkatan masih kosong.
                    </p>
                    <p className="text-sm text-[#94A3B8] mt-2">
                      Gunakan formulir di samping untuk mulai mengisi pesan kenangan 9E ICT.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                      <span className="font-mono tabular-nums">{notes.length} Pesan Tersimpan</span>
                      <button
                        type="button"
                        onClick={handleClearNotes}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111827] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus Semua Pesan</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {notes.map((note) => {
                        const tapeClass =
                          note.tapeColor === 'amber'
                            ? 'bg-[#F2B705]/30'
                            : note.tapeColor === 'rose'
                              ? 'bg-rose-400/30'
                              : 'bg-sky-400/25';

                        return (
                          <div
                            key={note.id}
                            className="relative rounded-2xl bg-[#111827] border border-white/10 p-6 pt-7 flex flex-col justify-between gap-4"
                          >
                            <div
                              aria-hidden="true"
                              className={`absolute -top-2.5 left-6 h-5 w-16 -rotate-2 rounded-xs backdrop-blur-xs ${tapeClass}`}
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(note.id)}
                              aria-label={`Hapus pesan dari ${note.author}`}
                              className="absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#0B101B]/70 text-[#94A3B8] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            <p className="font-serif italic text-base text-[#E2E8F0] leading-relaxed pr-6">
                              “{note.message}”
                            </p>
                            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#94A3B8]">
                              <span className="font-medium text-[#F1F4F9]">
                                {note.author} · {note.className}
                              </span>
                              <span className="font-mono tabular-nums">{note.createdAt}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Bagian 7: Profil Pengurus Inti Kelas 9E ICT */}
        <section id="pengurus" className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="pb-8 border-b border-white/10">
            <p className="text-xs font-mono text-[#F2B705] accent-glow">
              07. Profil Pengurus Inti
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2">
              Wali Kelas & Pengurus 9E ICT
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STUDENT_PROFILES.map((student) => {
              const avatarTone =
                student.accentHue === 'amber'
                  ? 'bg-[#F2B705]/12 text-[#F2B705] border-[#F2B705]/30'
                  : student.accentHue === 'sky'
                    ? 'bg-sky-400/12 text-sky-300 border-sky-400/30'
                    : 'bg-rose-400/12 text-rose-300 border-rose-400/30';

              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setSelectedStudent(student)}
                  className="group rounded-2xl bg-[#111827] border border-white/10 p-6 text-left transition-colors hover:border-[#F2B705]/50 cursor-pointer flex flex-col justify-between gap-5"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-20 w-20 rounded-xl border flex items-center justify-center font-serif text-2xl font-semibold shrink-0 ${avatarTone}`}
                    >
                      {student.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8] tabular-nums">
                        <span className="text-[#F2B705]">{student.studentNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{student.className}</span>
                      </div>
                      <h3 className="font-serif text-lg font-medium text-[#F1F4F9] title-glow mt-1 group-hover:text-[#F2B705] transition-colors truncate">
                        {student.name}
                      </h3>
                      <p className="text-xs text-[#CBD5E1] mt-0.5 truncate">{student.role}</p>
                    </div>
                  </div>

                  <p className="font-serif italic text-sm text-[#CBD5E1] line-clamp-2 leading-relaxed">
                    “{student.quote}”
                  </p>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#94A3B8]">
                    <span className="truncate">{student.achievements[0]}</span>
                    <span className="text-[#F2B705] font-medium shrink-0 ml-2">Lihat</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0B101B]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p className="title-glow text-[#E2E8F0]">
            SMP Muhammadiyah Jayapura · Kelas 9E ICT · Angkatan 2024–2027
          </p>
          <div className="flex items-center gap-6">
            <a href="#struktur" className="hover:text-[#F1F4F9] transition-colors">
              Struktur
            </a>
            <a href="#panggung" className="hover:text-[#F1F4F9] transition-colors">
              Panggung
            </a>
            <a href="#scrapbook" className="hover:text-[#F1F4F9] transition-colors">
              Scrapbook
            </a>
            <a href="#buku-pesan" className="hover:text-[#F1F4F9] transition-colors">
              Buku Pesan
            </a>
            <a href="#tentang" className="hover:text-[#F2B705] transition-colors">
              Ke Atas
            </a>
          </div>
        </div>
      </footer>

      {/* Modal */}
      <LightboxModal
        memory={activeLightboxMemory}
        isFavorite={activeLightboxMemory ? favorites.includes(activeLightboxMemory.id) : false}
        onClose={() => setLightboxId(null)}
        onPrev={() => {
          if (lightboxIndex > 0) {
            setLightboxId(filteredMemories[lightboxIndex - 1].id);
          }
        }}
        onNext={() => {
          if (lightboxIndex >= 0 && lightboxIndex < filteredMemories.length - 1) {
            setLightboxId(filteredMemories[lightboxIndex + 1].id);
          }
        }}
        hasPrev={lightboxIndex > 0}
        hasNext={lightboxIndex >= 0 && lightboxIndex < filteredMemories.length - 1}
        onToggleFavorite={toggleFavorite}
        onDelete={handleDeleteMemory}
      />

      <UploadMemoryModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddMemory={handleAddMemory}
        nextFrameNumber={memories.length + 1}
      />

      <StudentModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
    </div>
  );
}
