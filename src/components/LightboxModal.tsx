import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Heart, Trash2, X } from 'lucide-react';
import { MemoryItem } from '../types/archive';
import { CinematicPlate } from './CinematicPlate';

interface LightboxModalProps {
  memory: MemoryItem | null;
  isFavorite: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFavorite: (id: string) => void;
  onDelete?: (id: string) => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  memory,
  isFavorite,
  onClose,
  onPrev,
  onNext,
  onToggleFavorite,
  onDelete,
  hasPrev,
  hasNext,
}) => {
  useEffect(() => {
    if (!memory) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [memory, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!memory) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/92 backdrop-blur-md p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={memory.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-2xl bg-[#111827] border border-white/10 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B101B]/85 text-[#F1F4F9] border border-white/15 hover:border-[#F2B705] hover:text-[#F2B705] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Media area */}
        <div className="relative lg:col-span-8 bg-[#090D16] flex items-center justify-center overflow-hidden">
          <CinematicPlate
            title={memory.title}
            mediaType={memory.mediaType}
            imageUrl={memory.imageUrl}
            videoUrl={memory.videoUrl}
            interactiveVideo
            sceneVariant={memory.sceneVariant}
            filmTone={memory.filmTone}
            frameCode={memory.frameCode}
            fitFrame
            maxHeight={580}
          />

          {hasPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B101B]/80 text-[#F1F4F9] border border-white/15 hover:border-[#F2B705] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {hasNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B101B]/80 text-[#F1F4F9] border border-white/15 hover:border-[#F2B705] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Metadata & Scrapbook note */}
        <div className="lg:col-span-4 p-6 md:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-white/10">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#94A3B8] tabular-nums pr-10">
              <span className="text-[#F2B705]">{memory.frameCode}</span>
              <span aria-hidden="true">·</span>
              <span>{memory.category}</span>
              <span aria-hidden="true">·</span>
              <span>{memory.academicYear}</span>
            </div>

            <h3 className="font-serif text-2xl font-semibold text-[#F1F4F9] title-glow leading-snug text-balance">
              {memory.title}
            </h3>

            <p className="text-sm text-[#CBD5E1] leading-relaxed">{memory.caption}</p>

            {/* Scrapbook note block (clean hairline border, no left-border cliché) */}
            <div className="relative rounded-xl bg-[#0B101B] border border-white/10 p-4 pt-5 mt-2">
              <div
                aria-hidden="true"
                className="masking-tape absolute -top-2.5 left-5 h-5 w-16 -rotate-2 rounded-xs"
              />
              <p className="text-xs font-mono text-[#F2B705] mb-1.5">Catatan Scrapbook</p>
              <p className="font-serif italic text-sm text-[#E2E8F0] leading-relaxed">
                “{memory.scrapbookNote}”
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#94A3B8]">Kelas / Subjek</dt>
                <dd className="text-[#F1F4F9] font-medium mt-0.5">{memory.classLabel}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Tanggal</dt>
                <dd className="text-[#F1F4F9] font-mono tabular-nums mt-0.5">{memory.dateLabel}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Fotografer</dt>
                <dd className="text-[#F1F4F9] font-medium mt-0.5">{memory.photographer}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Lensa & Film</dt>
                <dd className="text-[#F1F4F9] font-mono tabular-nums mt-0.5 truncate">
                  {memory.cameraSpec}
                </dd>
              </div>
            </dl>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(memory.id)}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isFavorite
                    ? 'bg-[#F2B705] text-[#0B101B] hover:bg-[#eab002]'
                    : 'bg-[#1E293B] text-[#F1F4F9] hover:bg-[#273549]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Tersimpan di Favorit' : 'Simpan Favorit'}</span>
              </button>

              {memory.isUserUploaded && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(memory.id)}
                  aria-label="Hapus kenangan ini"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#94A3B8] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
