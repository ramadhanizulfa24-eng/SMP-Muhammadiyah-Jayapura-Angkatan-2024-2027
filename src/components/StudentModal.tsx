import React, { useEffect } from 'react';
import { Award, X } from 'lucide-react';
import { StudentProfile } from '../types/archive';

interface StudentModalProps {
  student: StudentProfile | null;
  onClose: () => void;
}

export const StudentModal: React.FC<StudentModalProps> = ({ student, onClose }) => {
  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [student, onClose]);

  if (!student) return null;

  const badgePalette =
    student.accentHue === 'amber'
      ? 'bg-[#F2B705]/15 text-[#F2B705] border-[#F2B705]/30'
      : student.accentHue === 'sky'
        ? 'bg-sky-400/15 text-sky-300 border-sky-400/30'
        : 'bg-rose-400/15 text-rose-300 border-rose-400/30';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/88 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Profil ${student.name}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-[#111827] border border-white/10 p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup profil"
          className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#94A3B8] hover:text-[#F1F4F9] hover:border-white/25 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-4 pr-10">
          <div
            className={`h-20 w-20 rounded-xl border flex items-center justify-center font-serif text-2xl font-semibold shrink-0 ${badgePalette}`}
          >
            {student.initials}
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8] tabular-nums">
              <span>{student.studentNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Kelas {student.className}</span>
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#F1F4F9] title-glow mt-1">
              {student.name}
            </h3>
            <p className="text-sm text-[#F2B705] mt-0.5">{student.role}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-[#0B101B] border border-white/10 p-4">
          <p className="text-xs font-mono text-[#94A3B8] mb-1.5">Pesan Angkatan</p>
          <p className="font-serif italic text-base text-[#E2E8F0] leading-relaxed">
            “{student.quote}”
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-mono text-[#94A3B8] mb-1">Momen Paling Berkesan</p>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">{student.favoriteMemory}</p>
          </div>

          <div className="pt-4 border-t border-white/10">
            <p className="text-xs font-mono text-[#94A3B8] mb-2.5">Catatan & Kontribusi</p>
            <ul className="space-y-2">
              {student.achievements.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                  <Award className="h-4 w-4 text-[#F2B705] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
