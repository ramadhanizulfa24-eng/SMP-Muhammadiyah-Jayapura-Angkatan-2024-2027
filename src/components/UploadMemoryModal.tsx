import React, { useEffect, useState } from 'react';
import { Film, ImagePlus, X } from 'lucide-react';
import { AcademicYear, FilmTone, MemoryCategory, MemoryItem, SceneVariant } from '../types/archive';
import { saveVideoBlob } from '../utils/mediaStorage';

interface UploadMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMemory: (item: MemoryItem) => void;
  nextFrameNumber: number;
}

const CATEGORIES: Exclude<MemoryCategory, 'Semua'>[] = [
  'Momen Kelas',
  'Upacara & Acara',
  'Ekstrakurikuler',
  'Wisuda & Akhir Tahun',
];

const GRADES = ['Kelas VII', 'Kelas VIII', 'Kelas IX'];
const YEARS: AcademicYear[] = ['2024/2025', '2025/2026', '2026/2027'];
const TONES: FilmTone[] = ['35mm Warm Dusk', 'Golden Hour', 'Silver Hallway', 'Twilight Blue'];
const SCENES: { value: SceneVariant; label: string }[] = [
  { value: 'classroom-sunlight', label: 'Ruang Kelas Senja' },
  { value: 'corridor-lockers', label: 'Lorong Sekolah' },
  { value: 'basketball-dusk', label: 'Lapangan Sekolah' },
  { value: 'jayapura-bay', label: 'Halaman Upacara' },
  { value: 'rooftop-polaroid', label: 'Scrapbook & Polaroid' },
];

export const UploadMemoryModal: React.FC<UploadMemoryModalProps> = ({
  isOpen,
  onClose,
  onAddMemory,
  nextFrameNumber,
}) => {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [scrapbookNote, setScrapbookNote] = useState('');
  const [category, setCategory] = useState<Exclude<MemoryCategory, 'Semua'>>('Momen Kelas');
  const [gradeLabel, setGradeLabel] = useState('Kelas IX');
  const [location, setLocation] = useState('Kelas 9e');
  const [yearLabel, setYearLabel] = useState('2026');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('2026/2027');
  const [photographer, setPhotographer] = useState('');
  const [filmTone, setFilmTone] = useState<FilmTone>('35mm Warm Dusk');
  const [sceneVariant, setSceneVariant] = useState<SceneVariant>('classroom-sunlight');

  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => {
      if (videoPreviewUrl && !isSaving) {
        // Preview URL baru dilepas saat diganti atau modal ditutup tanpa simpan
      }
    };
  }, [videoPreviewUrl, isSaving]);

  if (!isOpen) return null;

  const clearPreviewVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(undefined);
    setVideoFile(null);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih berkas gambar yang valid (JPG, PNG, atau WebP).');
      return;
    }

    clearPreviewVideo();
    setMediaType('image');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.82));
          setErrorMsg('');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setErrorMsg('Pilih berkas vidio yang valid (MP4, WebM, atau MOV).');
      return;
    }

    clearPreviewVideo();
    setImageUrl(undefined);
    setMediaType('video');
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    setErrorMsg('');
    e.target.value = '';
  };

  const handleCloseModal = () => {
    clearPreviewVideo();
    setImageUrl(undefined);
    setMediaType('image');
    setErrorMsg('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Judul foto atau vidio wajib diisi.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');

    try {
      const now = new Date();
      const formattedDate = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      let videoStorageKey: string | undefined;
      let finalVideoUrl: string | undefined;

      if (mediaType === 'video' && videoFile) {
        videoStorageKey = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        try {
          await saveVideoBlob(videoStorageKey, videoFile);
        } catch {
          // Tetap lanjut memakai Object URL sesi aktif jika penyimpanan lokal dibatasi
        }
        finalVideoUrl = videoPreviewUrl || URL.createObjectURL(videoFile);
      }

      const newMemory: MemoryItem = {
        id: `user-${Date.now()}`,
        title: title.trim(),
        caption:
          caption.trim() ||
          `Momen ${title.trim()} bersama teman-teman 9E ICT di ${location.trim() || 'sekolah'}.`,
        scrapbookNote:
          scrapbookNote.trim() || 'Disimpan sebagai bagian dari arsip 9E ICT Angkatan 2024–2027.',
        category,
        academicYear,
        gradeLabel,
        location: location.trim() || 'Kelas 9e',
        yearLabel: yearLabel.trim() || '2026',
        classLabel: '9E ICT',
        dateLabel: formattedDate,
        photographer: photographer.trim() || 'Siswa 9E ICT',
        cameraSpec:
          mediaType === 'video' && finalVideoUrl
            ? 'Vidio Unggahan · HD'
            : imageUrl
              ? 'Foto Unggahan · 35mm'
              : 'Ilustrasi Arsip · 35mm',
        filmTone,
        frameCode: `FRAME ${nextFrameNumber}`,
        likes: 1,
        sceneVariant,
        mediaType: mediaType === 'video' && finalVideoUrl ? 'video' : 'image',
        imageUrl: mediaType === 'image' ? imageUrl : undefined,
        videoUrl: finalVideoUrl,
        videoStorageKey,
        isUserUploaded: true,
      };

      onAddMemory(newMemory);
      setTitle('');
      setCaption('');
      setScrapbookNote('');
      setPhotographer('');
      setImageUrl(undefined);
      setVideoFile(null);
      setVideoPreviewUrl(undefined);
      setMediaType('image');
      setErrorMsg('');
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/88 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Unggah Foto atau Vidio Kenangan"
      onClick={handleCloseModal}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#111827] border border-white/10 p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="text-xs font-mono text-[#F2B705]">Arsip 9E ICT · Angkatan 2024–2027</p>
            <h2 className="font-serif text-2xl font-semibold text-[#F1F4F9] title-glow mt-1">
              Tambah Foto atau Vidio Kenangan
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Tutup formulir"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#94A3B8] hover:text-[#F1F4F9] hover:border-white/25 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {errorMsg && (
            <div className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Area Unggah Foto atau Vidio */}
          <div>
            <span className="block text-sm font-medium text-[#E2E8F0] mb-2">
              Foto atau Vidio Kenangan (pilih dari perangkat Anda)
            </span>
            <div className="rounded-xl border border-dashed border-white/20 bg-[#0B101B] p-5 text-center space-y-4">
              {mediaType === 'video' && videoPreviewUrl ? (
                <div className="w-full space-y-3">
                  <video
                    src={videoPreviewUrl}
                    controls
                    playsInline
                    className="mx-auto w-auto h-auto max-w-full max-h-56 rounded-lg"
                  />
                  <p className="text-xs text-[#94A3B8] truncate">{videoFile?.name}</p>
                </div>
              ) : imageUrl ? (
                <div className="w-full space-y-3">
                  <img
                    src={imageUrl}
                    alt="Pratinjau unggahan"
                    className="mx-auto w-auto h-auto max-w-full max-h-56 rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-sm text-[#CBD5E1]">
                    Pilih berkas foto (JPG, PNG, WebP) atau vidio (MP4, WebM, MOV)
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    Disimpan langsung di peramban perangkat Anda
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-lg border border-[#F2B705]/45 bg-[#111827] px-4 py-2 text-xs sm:text-sm font-medium text-[#F2B705] hover:bg-[#F2B705] hover:text-[#0B101B] transition-colors cursor-pointer">
                  <ImagePlus className="h-4 w-4" />
                  <span>{imageUrl ? 'Ganti Foto' : 'Pilih Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>

                <label className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#111827] px-4 py-2 text-xs sm:text-sm font-medium text-[#F1F4F9] hover:border-[#F2B705] hover:text-[#F2B705] transition-colors cursor-pointer">
                  <Film className="h-4 w-4" />
                  <span>{videoPreviewUrl ? 'Ganti Vidio' : 'Pilih Vidio'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mem-title" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Judul Momen
              </label>
              <input
                id="mem-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mis. Lomba gawang mini putri"
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3.5 py-2.5 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
                required
              />
            </div>

            <div>
              <label htmlFor="mem-loc" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Lokasi / Tempat
              </label>
              <input
                id="mem-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Mis. Lapangan Sekolah / Rumah Yudha"
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3.5 py-2.5 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="mem-grade" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Tingkat
              </label>
              <select
                id="mem-grade"
                value={gradeLabel}
                onChange={(e) => setGradeLabel(e.target.value)}
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mem-year-num" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Tahun
              </label>
              <input
                id="mem-year-num"
                type="text"
                value={yearLabel}
                onChange={(e) => setYearLabel(e.target.value)}
                placeholder="2026"
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
              />
            </div>

            <div>
              <label htmlFor="mem-cat" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Kategori
              </label>
              <select
                id="mem-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<MemoryCategory, 'Semua'>)}
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mem-year" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Tahun Ajaran
              </label>
              <select
                id="mem-year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!imageUrl && !videoPreviewUrl && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mem-scene" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                  Latar Ilustrasi (jika tanpa media)
                </label>
                <select
                  id="mem-scene"
                  value={sceneVariant}
                  onChange={(e) => setSceneVariant(e.target.value as SceneVariant)}
                  className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
                >
                  {SCENES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mem-tone" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                  Nuansa Film
                </label>
                <select
                  id="mem-tone"
                  value={filmTone}
                  onChange={(e) => setFilmTone(e.target.value as FilmTone)}
                  className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3 py-2.5 text-sm text-[#F1F4F9] focus:outline-none focus:border-[#F2B705]"
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="mem-caption" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
              Cerita Singkat (opsional)
            </label>
            <textarea
              id="mem-caption"
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Ceritakan suasana di balik foto atau vidio ini..."
              className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3.5 py-2.5 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mem-note" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Catatan Scrapbook
              </label>
              <input
                id="mem-note"
                type="text"
                value={scrapbookNote}
                onChange={(e) => setScrapbookNote(e.target.value)}
                placeholder="Pesan singkat di bawah momen..."
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3.5 py-2.5 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
              />
            </div>

            <div>
              <label htmlFor="mem-photo" className="block text-sm font-medium text-[#E2E8F0] mb-1.5">
                Nama Pengirim
              </label>
              <input
                id="mem-photo"
                type="text"
                value={photographer}
                onChange={(e) => setPhotographer(e.target.value)}
                placeholder="Nama Anda"
                className="w-full rounded-lg bg-[#0B101B] border border-white/15 px-3.5 py-2.5 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none focus:border-[#F2B705]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={handleCloseModal}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#CBD5E1] hover:text-[#F1F4F9] transition-colors cursor-pointer whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#F2B705] px-5 py-2.5 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan ke Galeri'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
