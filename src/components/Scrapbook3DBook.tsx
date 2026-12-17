import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Feather,
  Film,
  Orbit,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CLASS_9E_STUDENTS, CLASS_STRUCTURE } from '../data/archiveData';
import { MemoryItem } from '../types/archive';

interface Scrapbook3DBookProps {
  memories: MemoryItem[];
  onUploadClick: () => void;
  onOpenMemory: (id: string) => void;
}

const BACK_COVER_QUOTE =
  "From strangers to classmates, from classmates to family. Now it's time to say goodbye and chase our own dreams. We may not see each other every day anymore, but the memories we made will stay forever. Once 9E, always 9E. See you on top!";

const PAPER_EDGE_H_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(to right, #f3ead7 0px, #f3ead7 2px, #cbbba0 2px, #cbbba0 3px)',
};

const PAPER_EDGE_V_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(to bottom, #f3ead7 0px, #f3ead7 2px, #cbbba0 2px, #cbbba0 3px)',
};

export const Scrapbook3DBook: React.FC<Scrapbook3DBookProps> = ({
  memories,
  onUploadClick,
  onOpenMemory,
}) => {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  // Desktop: 0 = Sampul Depan, 1..5 = Sebaran 10 Halaman, 6 = Sampul Belakang
  const [desktopStep, setDesktopStep] = useState(0);
  // Mobile: 0 = Sampul Depan, 1..10 = Halaman 1-10, 11 = Sampul Belakang
  const [mobileStep, setMobileStep] = useState(0);

  // Mode interaksi: 'flip' (klik/geser pindah halaman) atau 'orbit' (putar bebas 360 derajat ke segala sisi)
  const [interactionMode, setInteractionMode] = useState<'flip' | 'orbit'>('flip');
  const [orbitAngles, setOrbitAngles] = useState<{ pitch: number; yaw: number }>({
    pitch: 4,
    yaw: 0,
  });
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isDraggingOrbit, setIsDraggingOrbit] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const orbitStartRef = useRef<{ pitch: number; yaw: number } | null>(null);
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const bookContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Auto-putar 360 derajat halus jika diaktifkan
  useEffect(() => {
    if (!isAutoRotating) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      setOrbitAngles((prev) => ({
        ...prev,
        yaw: prev.yaw + dt * 0.036,
      }));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoRotating]);

  const uploadedMedia = useMemo(
    () => memories.filter((m) => Boolean(m.imageUrl || m.videoUrl)),
    [memories]
  );

  const currentStep = isDesktop ? desktopStep : mobileStep;
  const maxStep = isDesktop ? 6 : 11;

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(maxStep, next));
    if (clamped === currentStep) return;

    if (isDesktop) {
      setDesktopStep(clamped);
    } else {
      setMobileStep(clamped);
    }
  };

  const handleNext = () => goToStep(currentStep + 1);
  const handlePrev = () => goToStep(currentStep - 1);

  const handleSwitchMode = (mode: 'flip' | 'orbit') => {
    setInteractionMode(mode);
    if (mode === 'flip') {
      setIsAutoRotating(false);
    }
  };

  const handleResetView = () => {
    setIsAutoRotating(false);
    setOrbitAngles({ pitch: 4, yaw: 0 });
  };

  const handlePresetAngle = (yaw: number, pitch = 6) => {
    setInteractionMode('orbit');
    setIsAutoRotating(false);
    setOrbitAngles({ pitch, yaw });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (interactionMode === 'orbit') {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setOrbitAngles((p) => ({ ...p, yaw: p.yaw + 20 }));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setOrbitAngles((p) => ({ ...p, yaw: p.yaw - 20 }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setOrbitAngles((p) => ({ ...p, pitch: p.pitch + 15 }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOrbitAngles((p) => ({ ...p, pitch: p.pitch - 15 }));
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, video')) return;

    dragStartRef.current = { x: e.clientX, y: e.clientY };

    if (interactionMode === 'orbit') {
      setIsAutoRotating(false);
      setIsDraggingOrbit(true);
      orbitStartRef.current = { ...orbitAngles };
      e.currentTarget.setPointerCapture?.(e.pointerId);
      return;
    }

    setDragDeltaX(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (interactionMode === 'orbit' && orbitStartRef.current) {
      setOrbitAngles({
        yaw: orbitStartRef.current.yaw + dx * 0.55,
        pitch: orbitStartRef.current.pitch - dy * 0.45,
      });
      return;
    }

    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      setDragDeltaX(Math.max(-90, Math.min(90, dx)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;
    orbitStartRef.current = null;

    if (interactionMode === 'orbit') {
      setIsDraggingOrbit(false);
      try {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      } catch {
        // Abaikan jika pointer capture sudah dilepas
      }
      return;
    }

    setDragDeltaX(0);

    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
      return;
    }

    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, video')) return;

      const rect = bookContainerRef.current?.getBoundingClientRect();
      if (!rect) {
        handleNext();
        return;
      }

      const relX = (e.clientX - rect.left) / rect.width;

      if (isDesktop) {
        if (desktopStep === 0) {
          handleNext();
        } else if (desktopStep === maxStep) {
          handlePrev();
        } else if (relX < 0.5) {
          handlePrev();
        } else {
          handleNext();
        }
      } else {
        if (mobileStep === 0) {
          handleNext();
        } else if (mobileStep === maxStep) {
          handlePrev();
        } else if (relX < 0.3) {
          handlePrev();
        } else {
          handleNext();
        }
      }
    }
  };

  const handlePointerCancel = () => {
    dragStartRef.current = null;
    orbitStartRef.current = null;
    setIsDraggingOrbit(false);
    setDragDeltaX(0);
  };

  const renderPolaroidSlot = (
    item: MemoryItem | undefined,
    slotLabel: string,
    tiltClass: string,
    tapeTone: 'amber' | 'sky'
  ) => {
    const tapeBg = tapeTone === 'amber' ? 'bg-[#F2B705]/45' : 'bg-sky-500/35';

    if (item) {
      return (
        <div
          className={`relative rounded-lg bg-[#FDFBF7] p-2 pb-3 shadow-md border border-[#D8CBB3] transition-transform duration-200 hover:rotate-0 ${tiltClass}`}
        >
          <div
            aria-hidden="true"
            className={`absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-12 rotate-1 ${tapeBg}`}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenMemory(item.id);
            }}
            className="block w-full overflow-hidden rounded-sm bg-[#0E1524] cursor-pointer text-left"
          >
            {item.mediaType === 'video' && item.videoUrl ? (
              <div className="relative flex items-center justify-center bg-[#0E1524]">
                <video
                  src={item.videoUrl}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[124px] object-contain"
                />
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-[#0B101B]/80 px-1.5 py-0.5 text-[9px] font-mono text-[#F2B705]">
                  <Film className="h-2.5 w-2.5" />
                  <span>VIDIO</span>
                </span>
              </div>
            ) : (
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[124px] object-contain bg-[#0E1524]"
              />
            )}
          </button>
          <div className="mt-2 px-0.5">
            <p className="font-serif text-xs font-semibold text-[#172033] truncate">{item.title}</p>
            <p className="text-[10px] font-mono text-[#5C6475] truncate tabular-nums">
              {item.location} · {item.yearLabel}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative rounded-lg bg-[#FDFBF7] p-2.5 pb-3 shadow-md border border-[#D8CBB3] ${tiltClass}`}
      >
        <div
          aria-hidden="true"
          className={`absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-12 -rotate-1 ${tapeBg}`}
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUploadClick();
          }}
          className="w-full h-[106px] rounded-sm border border-dashed border-[#1E3A6D]/35 bg-[#EAE3D2]/65 flex flex-col items-center justify-center gap-1.5 text-[#1E3A6D] hover:bg-[#1E3A6D]/10 transition-colors cursor-pointer px-2 text-center"
        >
          <Camera className="h-4 w-4 opacity-80" />
          <span className="text-[11px] font-medium">Isi {slotLabel}</span>
        </button>
        <p className="mt-2 font-serif italic text-[11px] text-[#475569] text-center">
          Klik untuk menambah foto atau vidio kenangan
        </p>
      </div>
    );
  };

  const spineShadowLeft = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#5A472C]/22 to-transparent"
    />
  );

  const spineShadowAdaptive = (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 ${
        isDesktop ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'
      } w-7 from-[#5A472C]/22 to-transparent`}
    />
  );

  // --- Sampul Depan (Biru + YEARBOOK 9E) ---
  const FrontCoverContent = (
    <div className="relative h-full w-full book-cloth-blue text-[#F8FAFC] p-5 sm:p-7 flex flex-col justify-between overflow-hidden rounded-r-xl rounded-l-sm border border-[#60A5FA]/30 shadow-2xl select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#040B1A]/70 via-[#1D4ED8]/20 to-transparent border-r border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 left-5 rounded-lg border border-[#F2B705]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4.5 left-6 rounded-md border border-[#F2B705]/25"
      />

      <div className="relative z-10 pl-3 pt-2 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] text-[#93C5FD]">
        <span>SMP MUHAMMADIYAH</span>
        <span className="text-[#FDE047] tabular-nums">2024–2027</span>
      </div>

      <div className="relative z-10 pl-3 text-center space-y-3.5 my-auto">
        <div className="mx-auto h-28 w-28 sm:h-32 sm:w-32 rounded-full border-2 border-[#F2B705]/75 bg-[#0A1A38] p-1 overflow-hidden shadow-[0_0_28px_rgba(242,183,5,0.32)]">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-12-17_at_18.34.47_7a331140.jpeg"
            alt="Logo Kelas IXE ICT"
            draggable={false}
            className="h-full w-full rounded-full object-cover"
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-mono tracking-[0.24em] text-[#BFDBFE]">
            ARSIP KENANGAN
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider text-[#FDE047] accent-glow leading-tight">
            YEARBOOK 9E
          </h3>
          <p className="font-serif italic text-sm text-[#DBEAFE]">Kelas 9E ICT · Jayapura</p>
        </div>

        <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#F2B705]/80 to-transparent" />

        <p className="text-xs text-[#93C5FD]/90 max-w-[235px] mx-auto leading-relaxed">
          34 Cerita, Satu Kelas, Satu Kenangan Tak Terlupakan
        </p>
      </div>

      <div className="relative z-10 pl-3 pb-1 flex items-center justify-between text-[11px] text-[#BFDBFE]/85">
        <span className="font-mono">EDISI IX-E</span>
        <span className="inline-flex items-center gap-1 text-[#FDE047] font-medium">
          <span>
            {interactionMode === 'orbit'
              ? 'Seret 360° untuk Memutar'
              : isDesktop
                ? 'Klik / Geser untuk Buka'
                : 'Ketuk / Geser untuk Buka'}
          </span>
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );

  // --- Halaman 01: Daftar 34 Nama Siswa ---
  const Page1NamesContent = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowAdaptive}
      <div className="relative z-10">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 01 · NAMA-NAMA KAMI
          </span>
          <span className="text-[10px] font-mono text-[#64748B] tabular-nums">34 SISWA</span>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D]">
            Keluarga 9E ICT
          </h4>
          <span className="text-[10px] font-mono text-[#7C5B16] truncate">
            Wali: {CLASS_STRUCTURE.waliKelas.name}
          </span>
        </div>

        <ol className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#1E293B]">
          {CLASS_9E_STUDENTS.map((name, idx) => (
            <li key={`book-name-${name}`} className="flex items-baseline gap-1.5 pb-0.5 truncate">
              <span className="font-mono text-[10px] font-semibold text-[#1D4ED8] tabular-nums shrink-0">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <span className="truncate font-medium">{name}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>SMP MUHAMMADIYAH JAYAPURA</span>
        <span className="tabular-nums">01 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 02: Pengurus Kelas & Semboyan ---
  const Page2LeadershipContent = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowLeft}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
            <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
              HALAMAN 02 · PENGURUS KELAS
            </span>
            <span className="text-[10px] font-mono text-[#64748B]">STRUKTUR 9E</span>
          </div>

          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
            Penggerak Kelas 9E ICT
          </h4>

          <div className="mt-3 space-y-2">
            {[
              { role: 'Wali Kelas', name: CLASS_STRUCTURE.waliKelas.name },
              { role: 'Ketua Kelas', name: CLASS_STRUCTURE.ketua.name },
              { role: 'Wakil Ketua', name: CLASS_STRUCTURE.wakil.name },
              { role: 'Sekretaris', name: CLASS_STRUCTURE.sekretaris.name },
              { role: 'Bendahara 1', name: CLASS_STRUCTURE.bendahara1.name },
              { role: 'Bendahara 2', name: CLASS_STRUCTURE.bendahara2.name },
            ].map((officer) => (
              <div
                key={officer.role}
                className="flex items-center justify-between gap-2 rounded-md bg-[#FAF6EC]/85 border border-[#1E3A6D]/18 px-3 py-2"
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#1E3A6D]">
                  {officer.role}
                </span>
                <span className="font-serif text-xs sm:text-sm font-semibold text-[#0F244D] text-right truncate">
                  {officer.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-[#7C5B16]/25 bg-[#FAF6EC]/90 px-3.5 py-2.5 text-center">
          <p className="font-serif italic text-xs sm:text-[13px] text-[#1E293B]">
            “Datang sebagai orang asing, pulang sebagai kenangan. 9E ICT — berbeda pemikiran, satu
            cerita tak terlupakan.”
          </p>
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>PENGURUS INTI 9E ICT</span>
        <span className="tabular-nums">02 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 03: Foto-Foto Kami I ---
  const Page3Photos1Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowAdaptive}
      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 03 · FOTO-FOTO KAMI I
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUploadClick();
            }}
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Tambah Media</span>
          </button>
        </div>

        <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
          Potret Kebersamaan
        </h4>

        <div className="mt-3 flex-1 grid grid-cols-1 gap-3.5 content-center">
          {renderPolaroidSlot(uploadedMedia[0], 'Foto 1', '-rotate-1', 'amber')}
          {renderPolaroidSlot(uploadedMedia[1], 'Foto 2', 'rotate-1', 'sky')}
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>ALBUM KENANGAN I</span>
        <span className="tabular-nums">03 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 04: Foto-Foto Kami II ---
  const Page4Photos2Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowLeft}
      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 04 · FOTO-FOTO KAMI II
          </span>
          <span className="text-[10px] font-mono text-[#64748B] tabular-nums">
            {uploadedMedia.length} MEDIA
          </span>
        </div>

        <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
          Tawa & Bingkai Bersama
        </h4>

        <div className="mt-3 flex-1 grid grid-cols-1 gap-3.5 content-center">
          {renderPolaroidSlot(uploadedMedia[2], 'Foto 3', 'rotate-1', 'sky')}
          {renderPolaroidSlot(uploadedMedia[3], 'Foto 4', '-rotate-1', 'amber')}
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>ALBUM KENANGAN II</span>
        <span className="tabular-nums">04 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 05: Bab 1 Perjalanan (tanpa bulan & tahun di kolom putih, Pentas Seni saja) ---
  const Page5Chapter1Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowAdaptive}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
            <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
              HALAMAN 05 · BAB I (2024/2025)
            </span>
            <span className="text-[10px] font-mono text-[#64748B]">KELAS VII</span>
          </div>

          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5 leading-snug">
            Awal Langkah di Halaman Biru
          </h4>
          <p className="mt-1.5 text-xs text-[#334155] leading-relaxed">
            Semua dimulai dari seragam putih biru yang masih kaku—saling berkenalan dari bangku
            paling depan hingga lorong sekolah terasa seperti rumah kedua.
          </p>

          <div className="mt-3 space-y-2.5">
            {[
              {
                title: 'Upacara Pembukaan & FORTASI',
                note: 'Berdiri berdampingan di lapangan upacara untuk pertama kalinya.',
              },
              {
                title: 'Pentas Seni',
                note: 'Latihan drama singkat dan pembacaan puisi perdana di aula sekolah.',
              },
              {
                title: 'Perkemahan Hizbul Wathan',
                note: 'Malam api unggun yang menyatukan suara nyanyian seluruh teman.',
              },
            ].map((ms) => (
              <div
                key={ms.title}
                className="rounded-lg border border-[#1E3A6D]/18 bg-[#FAF6EC]/85 px-3 py-2.5"
              >
                <p className="font-serif text-xs sm:text-sm font-bold text-[#0F244D]">
                  {ms.title}
                </p>
                <p className="text-[11px] text-[#475569] mt-1 leading-snug">{ms.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>AWAL KISAH KITA</span>
        <span className="tabular-nums">05 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 06: Bab 2 Perjalanan (tanpa bulan & tahun di kolom putih) ---
  const Page6Chapter2Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowLeft}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
            <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
              HALAMAN 06 · BAB II (2025/2026)
            </span>
            <span className="text-[10px] font-mono text-[#64748B]">KELAS VIII</span>
          </div>

          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5 leading-snug">
            Cerita di Lorong & Lapangan
          </h4>
          <p className="mt-1.5 text-xs text-[#334155] leading-relaxed">
            Tahun paling ramai dan penuh warna—berlatih hingga sore hari, saling mendukung di tepi
            lapangan, dan merekam setiap sudut SMP Muhammadiyah Jayapura.
          </p>

          <div className="mt-3 space-y-2.5">
            {[
              {
                title: 'Pekan Olahraga & Kemerdekaan',
                note: 'Turnamen antarkelas yang memeriahkan lapangan hingga matahari terbenam.',
              },
              {
                title: 'Hari Guru & Apresiasi Kelas',
                note: 'Kejutan bunga kertas dan bingkai kenangan untuk wali kelas tercinta.',
              },
              {
                title: 'Buka Puasa Bersama 9E',
                note: 'Malam hangat di rumah Yudha yang mempererat kebersamaan satu kelas.',
              },
            ].map((ms) => (
              <div
                key={ms.title}
                className="rounded-lg border border-[#1E3A6D]/18 bg-[#FAF6EC]/85 px-3 py-2.5"
              >
                <p className="font-serif text-xs sm:text-sm font-bold text-[#0F244D]">
                  {ms.title}
                </p>
                <p className="text-[11px] text-[#475569] mt-1 leading-snug">{ms.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>TUMBUH BERSAMA</span>
        <span className="tabular-nums">06 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 07: Foto-Foto Kami III ---
  const Page7Photos3Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowAdaptive}
      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 07 · FOTO-FOTO KAMI III
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUploadClick();
            }}
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Tambah Media</span>
          </button>
        </div>

        <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
          Hari-Hari di Bawah Senja
        </h4>

        <div className="mt-3 flex-1 grid grid-cols-1 gap-3.5 content-center">
          {renderPolaroidSlot(uploadedMedia[4], 'Foto 5', '-rotate-1', 'amber')}
          {renderPolaroidSlot(uploadedMedia[5], 'Foto 6', 'rotate-1', 'sky')}
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>ALBUM KENANGAN III</span>
        <span className="tabular-nums">07 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 08: Foto-Foto Kami IV ---
  const Page8Photos4Content = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowLeft}
      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 08 · FOTO-FOTO KAMI IV
          </span>
          <span className="text-[10px] font-mono text-[#64748B] tabular-nums">
            {uploadedMedia.length} MEDIA
          </span>
        </div>

        <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
          Rekaman Momen Terakhir
        </h4>

        <div className="mt-3 flex-1 grid grid-cols-1 gap-3.5 content-center">
          {renderPolaroidSlot(uploadedMedia[6], 'Foto 7', 'rotate-1', 'sky')}
          {renderPolaroidSlot(uploadedMedia[7], 'Foto 8', '-rotate-1', 'amber')}
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>ALBUM KENANGAN IV</span>
        <span className="tabular-nums">08 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 09: Suara & Jejak Kenangan 9E ---
  const Page9EchoesContent = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowAdaptive}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
            <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
              HALAMAN 09 · JEJAK KENANGAN 9E
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#7C5B16]" />
          </div>

          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0F244D] mt-2.5">
            Hal-Hal yang Takkan Terlupakan
          </h4>

          <div className="mt-3 space-y-2.5">
            {[
              {
                label: 'LORONG LANTAI DUA',
                quote:
                  'Tempat kantuk pagi hari berubah menjadi tawa yang tak pernah putus di setiap bel istirahat.',
              },
              {
                label: 'JENDELA KELAS 9E',
                quote:
                  'Cahaya matahari sore yang jatuh di atas meja kayu sesaat sebelum bel pulang berbunyi.',
              },
              {
                label: 'DARI ALDISTA HINGGA ZULFA',
                quote:
                  'Tiga puluh empat karakter berbeda yang selalu berdiri kompak saat kelas membutuhkan.',
              },
              {
                label: 'TERIMA KASIH PAK DIOR',
                quote:
                  'Terima kasih telah membimbing kami dengan sabar, tulus, dan penuh kepercayaan.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#1E3A6D]/18 bg-[#FAF6EC]/85 px-3 py-2"
              >
                <p className="text-[9px] font-mono font-semibold text-[#1D4ED8]">{item.label}</p>
                <p className="font-serif italic text-xs text-[#27324A] mt-0.5 leading-snug">
                  “{item.quote}”
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>CATATAN BERSAMA</span>
        <span className="tabular-nums">09 / 10</span>
      </div>
    </div>
  );

  // --- Halaman 10: Sastra & Puisi Penutup ---
  const Page10LiteratureContent = (
    <div className="relative h-full w-full book-paper-page text-[#1A2234] py-5 pl-9 pr-5 sm:pl-10 sm:pr-6 flex flex-col justify-between overflow-hidden select-none">
      {spineShadowLeft}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-[#1E3A6D]/25 pb-2">
          <span className="text-[10px] font-mono tracking-wider text-[#1E3A6D] font-semibold">
            HALAMAN 10 · SASTRA KENANGAN
          </span>
          <Feather className="h-3.5 w-3.5 text-[#1E3A6D]" />
        </div>

        <div className="my-auto py-2 space-y-3">
          <div className="space-y-0.5">
            <p className="text-[10px] font-mono text-[#7C5B16]">PROSA PENUTUP 9E ICT</p>
            <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#0F244D] leading-snug">
              Tinta Biru di Ambang Pintu Kelas
            </h4>
          </div>

          <div className="space-y-2.5 font-serif italic text-xs sm:text-[13px] text-[#27324A] leading-relaxed">
            <p>
              “Kita pernah datang sebagai tiga puluh empat nama asing yang duduk canggung di balik
              bangku kayu, menakar sunyi dengan salam perkenalan yang masih ragu.”
            </p>
            <p>
              “Lalu waktu menenun tawa di lorong lantai dua, menyatukan riuh suara saat jam
              istirahat, keringat di lapangan sekolah, serta doa-doa diam sebelum ujian dimulai.”
            </p>
            <p>
              “Kelak, bila seragam biru putih ini telah kita lipat rapi di dasar lemari, biarlah
              lembar ini tetap menyala—sebagai bukti bahwa kita pernah tumbuh, bermimpi, dan pulang
              sebagai keluarga di 9E ICT.”
            </p>
          </div>

          <div className="pt-2 border-t border-[#1E3A6D]/20 flex items-center justify-between text-[11px] font-serif text-[#0F244D]">
            <span>— Untuk 34 Sahabat 9E ICT</span>
            <span className="font-mono text-[10px] text-[#64748B]">2024–2027</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#64748B]">
        <span>ARSIP SASTRA 9E</span>
        <span className="tabular-nums">10 / 10</span>
      </div>
    </div>
  );

  // --- Sampul Belakang ---
  const BackCoverContent = (
    <div className="relative h-full w-full book-cloth-blue text-[#F8FAFC] p-6 sm:p-8 flex flex-col justify-between overflow-hidden rounded-l-xl rounded-r-sm border border-[#60A5FA]/30 shadow-2xl select-none">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 ${
          isDesktop
            ? 'right-0 bg-gradient-to-l border-l'
            : 'left-0 bg-gradient-to-r border-r'
        } w-7 from-[#040B1A]/70 via-[#1D4ED8]/20 to-transparent border-white/10`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#F2B705]/50"
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] text-[#93C5FD]">
        <span>YEARBOOK 9E</span>
        <span className="text-[#FDE047]">EPILOG</span>
      </div>

      <div className="relative z-10 my-auto px-2 text-center space-y-5">
        <div className="mx-auto w-16 h-px bg-gradient-to-r from-transparent via-[#F2B705] to-transparent" />
        <p className="font-serif italic text-sm sm:text-base text-[#F1F5F9] leading-relaxed">
          “{BACK_COVER_QUOTE}”
        </p>
        <div className="mx-auto w-16 h-px bg-gradient-to-r from-transparent via-[#F2B705] to-transparent" />
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#BFDBFE]/85">
        <span>SMP MUHAMMADIYAH JAYAPURA</span>
        <span className="text-[#FDE047]">ONCE 9E, ALWAYS 9E</span>
      </div>
    </div>
  );

  const desktopStepLabels = [
    'Sampul Depan · YEARBOOK 9E',
    'Halaman 1–2 · Nama Siswa & Pengurus Kelas',
    'Halaman 3–4 · Foto-Foto Kami I & II',
    'Halaman 5–6 · Perjalanan Bab I & II',
    'Halaman 7–8 · Foto-Foto Kami III & IV',
    'Halaman 9–10 · Jejak Kenangan & Sastra',
    'Halaman Belakang · Epilog 9E',
  ];

  const mobileStepLabels = [
    'Sampul Depan · YEARBOOK 9E',
    'Halaman 1 / 10 · Nama-Nama Kami (34 Siswa)',
    'Halaman 2 / 10 · Pengurus Kelas 9E',
    'Halaman 3 / 10 · Foto-Foto Kami I',
    'Halaman 4 / 10 · Foto-Foto Kami II',
    'Halaman 5 / 10 · Bab I (2024/2025)',
    'Halaman 6 / 10 · Bab II (2025/2026)',
    'Halaman 7 / 10 · Foto-Foto Kami III',
    'Halaman 8 / 10 · Foto-Foto Kami IV',
    'Halaman 9 / 10 · Jejak Kenangan 9E',
    'Halaman 10 / 10 · Sastra Penutup',
    'Halaman Belakang · Epilog 9E',
  ];

  const stepLabel = isDesktop ? desktopStepLabels[desktopStep] : mobileStepLabels[mobileStep];

  const desktopBookShift =
    desktopStep === 0
      ? 'translateX(-25%)'
      : desktopStep === 6
        ? 'translateX(25%)'
        : 'translateX(0%)';

  const desktopSheets = [
    { front: FrontCoverContent, back: Page1NamesContent },
    { front: Page2LeadershipContent, back: Page3Photos1Content },
    { front: Page4Photos2Content, back: Page5Chapter1Content },
    { front: Page6Chapter2Content, back: Page7Photos3Content },
    { front: Page8Photos4Content, back: Page9EchoesContent },
    { front: Page10LiteratureContent, back: BackCoverContent },
  ];

  const mobilePages = [
    FrontCoverContent,
    Page1NamesContent,
    Page2LeadershipContent,
    Page3Photos1Content,
    Page4Photos2Content,
    Page5Chapter1Content,
    Page6Chapter2Content,
    Page7Photos3Content,
    Page8Photos4Content,
    Page9EchoesContent,
    Page10LiteratureContent,
    BackCoverContent,
  ];

  // Komponen sisi ketebalan punggung buku biru (spine) + blok kertas 3D
  const SpineStripFace = (
    <div className="h-full w-full book-cloth-blue border-x border-[#F2B705]/45 flex flex-col items-center justify-between py-6 overflow-hidden shadow-inner">
      <span className="h-1.5 w-3.5 rounded-xs bg-[#F2B705]/70" />
      <span
        style={{ writingMode: 'vertical-rl' }}
        className="rotate-180 font-serif text-[10px] tracking-[0.26em] font-semibold text-[#FDE047] whitespace-nowrap"
      >
        YEARBOOK 9E · 2024–2027
      </span>
      <span className="h-1.5 w-3.5 rounded-xs bg-[#F2B705]/70" />
    </div>
  );

  // Untuk mode 360 derajat di desktop: transform gabungan orbit (pitch, yaw) + pergeseran tengah buku
  const desktopStageTransform =
    interactionMode === 'orbit'
      ? `rotateX(${orbitAngles.pitch}deg) rotateY(${orbitAngles.yaw}deg) ${desktopBookShift}`
      : `${desktopBookShift} rotateX(4deg) rotateY(${dragDeltaX * 0.08}deg)`;

  const mobileStageTransform =
    interactionMode === 'orbit'
      ? `rotateX(${orbitAngles.pitch}deg) rotateY(${orbitAngles.yaw}deg)`
      : 'rotateX(0deg) rotateY(0deg)';

  const normalizedYaw = ((Math.round(orbitAngles.yaw) % 360) + 360) % 360;

  return (
    <div className="rounded-2xl bg-[#0B1120]/90 border border-[#F2B705]/25 p-5 sm:p-8 card-glow">
      {/* Header & Pengalih Mode Putar 360° / Balik Halaman */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-mono text-[#F2B705] accent-glow">
            Edisi Interaktif 3D · Putar 360° & 10 Halaman Bergaris
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F1F4F9] title-glow mt-1">
            Buku Scrapbook 3D Yearbook 9E
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#111827] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => handleSwitchMode('flip')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                interactionMode === 'flip'
                  ? 'bg-[#F2B705] text-[#0B101B] font-semibold'
                  : 'text-[#CBD5E1] hover:text-[#F1F4F9]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Balik Halaman</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('orbit')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                interactionMode === 'orbit'
                  ? 'bg-[#F2B705] text-[#0B101B] font-semibold'
                  : 'text-[#CBD5E1] hover:text-[#F1F4F9]'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>Putar 360°</span>
            </button>
          </div>

          {interactionMode === 'orbit' && (
            <>
              <button
                type="button"
                onClick={() => setIsAutoRotating((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isAutoRotating
                    ? 'border-[#F2B705] bg-[#F2B705]/15 text-[#F2B705]'
                    : 'border-white/15 bg-[#111827] text-[#CBD5E1] hover:text-[#F1F4F9]'
                }`}
              >
                {isAutoRotating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isAutoRotating ? 'Jeda Putar' : 'Auto Putar'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset posisi sudut 3D"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#F2B705] hover:text-[#F1F4F9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Baris Petunjuk & Sudut Cepat 360° */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
        <span>
          {interactionMode === 'orbit'
            ? `Seret ke segala arah untuk memutar buku 360° bebas (Sudut: ${normalizedYaw}°)`
            : isDesktop
              ? 'Klik sisi kiri/kanan atau geser buku untuk membalik halaman'
              : 'Ketuk atau geser layar ke kiri/kanan untuk membalik halaman'}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: 'Depan', yaw: 0, pitch: 4 },
            { label: 'Samping Kanan', yaw: -75, pitch: 10 },
            { label: 'Punggung', yaw: 90, pitch: 6 },
            { label: 'Belakang', yaw: 180, pitch: 4 },
            { label: 'Atas', yaw: -18, pitch: -72 },
            { label: 'Bawah', yaw: 18, pitch: 72 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetAngle(preset.yaw, preset.pitch)}
              className="rounded-md border border-white/10 bg-[#111827] px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-[#F2B705]/60 hover:text-[#F2B705] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Panggung Buku 3D */}
      <div className="mt-6 flex flex-col items-center">
        {isDesktop ? (
          <div
            ref={bookContainerRef}
            tabIndex={0}
            role="region"
            aria-label="Buku Scrapbook 3D Yearbook 9E"
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            style={{ touchAction: interactionMode === 'orbit' ? 'none' : 'pan-y' }}
            className="book-perspective relative w-full max-w-[820px] h-[545px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none focus:outline-none"
          >
            <div
              className={`relative w-full h-full preserve-3d ${
                isDraggingOrbit || isAutoRotating
                  ? ''
                  : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
              }`}
              style={{ transform: desktopStageTransform }}
            >
              {/* Dinding Sisi 3D Buku (Punggung Kiri, Tepi Kertas Kanan/Atas/Bawah) agar padat dilihat dari 360° */}
              <div className="preserve-3d pointer-events-none absolute inset-0">
                {/* Punggung Buku Tengah (Spine) selalu terlihat di sisi samping & belakang */}
                <div
                  style={{
                    transform: 'translateX(-11px) rotateY(-90deg)',
                    width: '22px',
                  }}
                  className="absolute top-0 bottom-0 left-1/2"
                >
                  {SpineStripFace}
                </div>

                {/* Ketebalan Kertas Kanan (selama masih ada halaman belum dibalik) */}
                {desktopStep < 6 && (
                  <>
                    <div
                      style={{
                        ...PAPER_EDGE_V_STYLE,
                        transform: 'translateX(10px) rotateY(90deg)',
                        width: '20px',
                      }}
                      className="absolute top-[4px] bottom-[4px] right-[4px] border-y border-[#9E8B6E]/40"
                    />
                    <div
                      style={{
                        ...PAPER_EDGE_H_STYLE,
                        transform: 'translateY(-10px) rotateX(90deg)',
                        height: '20px',
                      }}
                      className="absolute top-[4px] left-[calc(50%+2px)] right-[4px] border-r border-[#9E8B6E]/40"
                    />
                    <div
                      style={{
                        ...PAPER_EDGE_H_STYLE,
                        transform: 'translateY(10px) rotateX(-90deg)',
                        height: '20px',
                      }}
                      className="absolute bottom-[4px] left-[calc(50%+2px)] right-[4px] border-r border-[#9E8B6E]/40"
                    />
                  </>
                )}

                {/* Ketebalan Kertas Kiri (saat halaman sudah dibalik ke kiri) */}
                {desktopStep > 0 && (
                  <>
                    <div
                      style={{
                        ...PAPER_EDGE_V_STYLE,
                        transform: 'translateX(-10px) rotateY(-90deg)',
                        width: '20px',
                      }}
                      className="absolute top-[4px] bottom-[4px] left-[4px] border-y border-[#9E8B6E]/40"
                    />
                    <div
                      style={{
                        ...PAPER_EDGE_H_STYLE,
                        transform: 'translateY(-10px) rotateX(90deg)',
                        height: '20px',
                      }}
                      className="absolute top-[4px] left-[4px] right-[calc(50%+2px)] border-l border-[#9E8B6E]/40"
                    />
                    <div
                      style={{
                        ...PAPER_EDGE_H_STYLE,
                        transform: 'translateY(10px) rotateX(-90deg)',
                        height: '20px',
                      }}
                      className="absolute bottom-[4px] left-[4px] right-[calc(50%+2px)] border-l border-[#9E8B6E]/40"
                    />
                  </>
                )}
              </div>

              {/* Lembaran 3D dengan jarak kedalaman translateZ fisik agar tidak berkedip saat diputar 360° */}
              {desktopSheets.map((sheet, idx) => {
                const flipped = idx < desktopStep;
                const zOffset = (2.5 - idx) * 4; // +10px ke -10px

                const extraDragAngle =
                  interactionMode === 'flip'
                    ? idx === desktopStep && dragDeltaX < 0
                      ? Math.max(-22, dragDeltaX * 0.25)
                      : idx === desktopStep - 1 && dragDeltaX > 0
                        ? Math.min(22, dragDeltaX * 0.25)
                        : 0
                    : 0;

                return (
                  <div
                    key={`desktop-sheet-${idx}`}
                    style={{
                      transformOrigin: 'left center',
                      transform: `rotateY(${(flipped ? -180 : 0) + extraDragAngle}deg) translateZ(${zOffset}px)`,
                    }}
                    className="preserve-3d absolute top-0 left-1/2 w-1/2 h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <div className="backface-hidden absolute inset-0 overflow-hidden rounded-r-xl border border-black/20 shadow-[6px_10px_24px_rgba(0,0,0,0.42)]">
                      {sheet.front}
                    </div>

                    <div
                      style={{ transform: 'rotateY(180deg)' }}
                      className="backface-hidden absolute inset-0 overflow-hidden rounded-l-xl border border-black/20 shadow-[-6px_10px_24px_rgba(0,0,0,0.42)]"
                    >
                      {sheet.back}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Mode Mobile: Buku 3D Padat 6-Sisi di Mode 360° & Flip Halus di Mode Balik Halaman */
          <div
            ref={bookContainerRef}
            tabIndex={0}
            role="region"
            aria-label="Buku Scrapbook 3D Yearbook 9E"
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            style={{ touchAction: interactionMode === 'orbit' ? 'none' : 'pan-y' }}
            className="book-perspective relative w-full max-w-[360px] h-[550px] cursor-grab active:cursor-grabbing select-none focus:outline-none"
          >
            {interactionMode === 'orbit' ? (
              <div
                className={`relative w-full h-full preserve-3d ${
                  isDraggingOrbit || isAutoRotating
                    ? ''
                    : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
                style={{ transform: mobileStageTransform }}
              >
                {/* Sisi Depan Aktif (+11px) */}
                <div
                  style={{ transform: 'translateZ(11px)' }}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-r-xl rounded-l-sm border border-black/25 shadow-2xl"
                >
                  {mobilePages[mobileStep]}
                </div>

                {/* Sisi Belakang (-11px) */}
                <div
                  style={{ transform: 'rotateY(180deg) translateZ(11px)' }}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-l-xl rounded-r-sm border border-black/25 shadow-2xl"
                >
                  {mobileStep === 11 ? FrontCoverContent : BackCoverContent}
                </div>

                {/* Punggung Kiri (Spine) */}
                <div
                  style={{ transform: 'translateX(-11px) rotateY(-90deg)', width: '22px' }}
                  className="absolute top-0 bottom-0 left-0"
                >
                  {SpineStripFace}
                </div>

                {/* Tepi Kertas Kanan */}
                <div
                  style={{
                    ...PAPER_EDGE_V_STYLE,
                    transform: 'translateX(10px) rotateY(90deg)',
                    width: '20px',
                  }}
                  className="absolute top-[4px] bottom-[4px] right-[4px] border-y border-[#9E8B6E]/40"
                />

                {/* Tepi Kertas Atas */}
                <div
                  style={{
                    ...PAPER_EDGE_H_STYLE,
                    transform: 'translateY(-10px) rotateX(90deg)',
                    height: '20px',
                  }}
                  className="absolute top-[4px] left-[4px] right-[4px] border-r border-[#9E8B6E]/40"
                />

                {/* Tepi Kertas Bawah */}
                <div
                  style={{
                    ...PAPER_EDGE_H_STYLE,
                    transform: 'translateY(10px) rotateX(-90deg)',
                    height: '20px',
                  }}
                  className="absolute bottom-[4px] left-[4px] right-[4px] border-r border-[#9E8B6E]/40"
                />
              </div>
            ) : (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-2 rounded-xl bg-[#07132B] border border-white/10 shadow-2xl"
                />

                {mobilePages.map((pageContent, idx) => {
                  const isPast = idx < mobileStep;
                  const isActive = idx === mobileStep;
                  const isNext = idx === mobileStep + 1;
                  const zIndex = isActive ? 30 : isNext ? 20 : 12 - idx;
                  const rotateAngle = isPast ? -115 : isActive ? dragDeltaX * 0.25 : 0;

                  return (
                    <div
                      key={`mobile-page-${idx}`}
                      style={{
                        zIndex,
                        transformOrigin: 'left center',
                        transform: `rotateY(${rotateAngle}deg)`,
                        opacity: isPast ? 0 : isActive || isNext ? 1 : 0,
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                      className="preserve-3d absolute inset-0 overflow-hidden rounded-r-xl rounded-l-sm border border-black/25 shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      {pageContent}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* Kontrol Navigasi & Indikator Halaman */}
        <div className="mt-6 w-full max-w-[820px] flex flex-col lg:flex-row items-center justify-between gap-4 pt-5 border-t border-white/10">
          <p className="text-xs font-mono text-[#CBD5E1] tabular-nums">{stepLabel}</p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStep === 0}
              aria-label="Halaman sebelumnya"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827] px-3.5 py-2 text-xs font-medium text-[#F1F4F9] hover:border-[#F2B705] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1 px-1">
              {Array.from({ length: maxStep + 1 }).map((_, idx) => {
                const active = idx === currentStep;
                const label =
                  idx === 0
                    ? 'Sampul'
                    : idx === maxStep
                      ? 'Belakang'
                      : isDesktop
                        ? `${idx * 2 - 1}–${idx * 2}`
                        : `${idx}`;
                return (
                  <button
                    key={`step-dot-${idx}`}
                    type="button"
                    onClick={() => goToStep(idx)}
                    aria-label={`Buka ${label}`}
                    className={`rounded-md px-2 py-1 text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F2B705] text-[#0B101B] font-semibold'
                        : 'bg-[#111827] text-[#94A3B8] border border-white/10 hover:text-[#F1F4F9]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentStep === maxStep}
              aria-label="Halaman berikutnya"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2B705] px-3.5 py-2 text-xs font-semibold text-[#0B101B] hover:bg-[#eab002] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
