import React from 'react';
import { CLASS_9E_STUDENTS, CLASS_STRUCTURE } from '../data/archiveData';

export const ClassStructureSection: React.FC = () => {
  return (
    <section id="struktur" className="border-t border-white/10 bg-[#0E1422]/70 py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="pb-8 border-b border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#F2B705] accent-glow">
              02. Bagan Pengurus Kelas
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F1F4F9] title-glow mt-2">
              Struktur Kelas 9E ICT
            </h2>
          </div>
          <p className="text-xs font-mono text-[#CBD5E1] tabular-nums">
            SMP Muhammadiyah Jayapura · Angkatan 2024–2027
          </p>
        </div>

        {/* Hierarchical Org Chart with Bright Glowing Lines */}
        <div className="mt-12 flex flex-col items-center">
          {/* Level 1: Wali Kelas */}
          <div className="w-full max-w-sm rounded-2xl bg-[#111827] border border-[#FDE047]/65 p-5 text-center card-glow">
            <p className="text-xs font-mono text-[#FDE047] accent-glow">
              {CLASS_STRUCTURE.waliKelas.role}
            </p>
            <h3 className="font-serif text-xl font-semibold text-[#F1F4F9] title-glow mt-1.5">
              {CLASS_STRUCTURE.waliKelas.name}
            </h3>
          </div>

          {/* Vertical glowing trunk */}
          <div aria-hidden="true" className="h-9 w-[3px] line-glow" />

          {/* Branch 1: Ketua & Wakil Ketua */}
          <div className="relative w-full max-w-2xl">
            <div
              aria-hidden="true"
              className="hidden sm:block mx-auto w-1/2 h-[3px] line-glow"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
              <div className="flex flex-col items-center">
                <div aria-hidden="true" className="hidden sm:block h-7 w-[3px] line-glow" />
                <div className="w-full rounded-2xl bg-[#111827] border border-[#FDE047]/55 p-5 text-center card-glow">
                  <p className="text-xs font-mono text-[#FDE047] accent-glow">
                    {CLASS_STRUCTURE.ketua.role}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#F1F4F9] title-glow mt-1.5">
                    {CLASS_STRUCTURE.ketua.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div aria-hidden="true" className="hidden sm:block h-7 w-[3px] line-glow" />
                <div className="w-full rounded-2xl bg-[#111827] border border-[#FDE047]/55 p-5 text-center card-glow">
                  <p className="text-xs font-mono text-[#FDE047] accent-glow">
                    {CLASS_STRUCTURE.wakil.role}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#F1F4F9] title-glow mt-1.5">
                    {CLASS_STRUCTURE.wakil.name}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* Vertical glowing trunk to level 3 */}
          <div aria-hidden="true" className="h-9 w-[3px] line-glow" />

          {/* Branch 2: Sekretaris, Bendahara 1, Bendahara 2 */}
          <div className="relative w-full max-w-4xl">
            <div
              aria-hidden="true"
              className="hidden md:block mx-auto w-2/3 h-[3px] line-glow"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col items-center">
                <div aria-hidden="true" className="hidden md:block h-7 w-[3px] line-glow" />
                <div className="w-full rounded-2xl bg-[#111827] border border-[#FDE047]/50 p-5 text-center card-glow">
                  <p className="text-xs font-mono text-[#FDE047] accent-glow">
                    {CLASS_STRUCTURE.sekretaris.role}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#F1F4F9] title-glow mt-1.5">
                    {CLASS_STRUCTURE.sekretaris.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div aria-hidden="true" className="hidden md:block h-7 w-[3px] line-glow" />
                <div className="w-full rounded-2xl bg-[#111827] border border-[#FDE047]/50 p-5 text-center card-glow">
                  <p className="text-xs font-mono text-[#FDE047] accent-glow">
                    {CLASS_STRUCTURE.bendahara1.role}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#F1F4F9] title-glow mt-1.5">
                    {CLASS_STRUCTURE.bendahara1.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div aria-hidden="true" className="hidden md:block h-7 w-[3px] line-glow" />
                <div className="w-full rounded-2xl bg-[#111827] border border-[#FDE047]/50 p-5 text-center card-glow">
                  <p className="text-xs font-mono text-[#FDE047] accent-glow">
                    {CLASS_STRUCTURE.bendahara2.role}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#F1F4F9] title-glow mt-1.5">
                    {CLASS_STRUCTURE.bendahara2.name}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* Vertical glowing trunk to Anggota */}
          <div aria-hidden="true" className="h-9 w-[3px] line-glow" />

          {/* Level 4: Anggota Siswa/i 9E */}
          <div className="w-full max-w-4xl rounded-2xl bg-[#111827] border border-[#FDE047]/60 p-6 text-center card-glow">
            <p className="text-xs font-mono text-[#FDE047] accent-glow">
              {CLASS_STRUCTURE.anggota.role}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#F1F4F9] title-glow mt-1.5">
              {CLASS_STRUCTURE.anggota.name}
            </h3>
            <p className="text-xs font-mono text-[#94A3B8] mt-1 tabular-nums">
              {CLASS_STRUCTURE.anggota.countLabel}
            </p>
            <ol className="mt-4 pt-4 border-t border-[#FDE047]/30 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-x-3 gap-y-1.5 text-left text-xs sm:text-sm text-[#E2E8F0]">
              {CLASS_9E_STUDENTS.map((studentName, idx) => (
                <li key={studentName} className="flex items-baseline gap-1.5 truncate">
                  <span className="font-mono text-[11px] text-[#FDE047] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="truncate">{studentName}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};
