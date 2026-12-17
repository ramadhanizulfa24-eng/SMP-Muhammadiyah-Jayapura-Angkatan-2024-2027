import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';

interface AccessGateProps {
  onUnlock: () => void;
}

const REQUIRED_ACCESS_CODE = 'classictgen2';

export const AccessGate: React.FC<AccessGateProps> = ({ onUnlock }) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = code.trim();

    if (!normalized) {
      setErrorMessage('Masukkan kode akses kelas terlebih dahulu.');
      return;
    }

    if (normalized !== REQUIRED_ACCESS_CODE) {
      setErrorMessage('Kode akses tidak sesuai. Periksa kembali lalu coba lagi.');
      return;
    }

    setErrorMessage(null);
    onUnlock();
  };

  return (
    <div className="relative min-h-screen bg-[#0B101B] text-[#F1F4F9] film-grain flex items-center justify-center px-4 py-10 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(242,183,5,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(30,58,109,0.28),transparent_60%)]"
      />

      <main className="relative z-10 w-full max-w-md rounded-2xl bg-[#111827]/95 border border-[#F2B705]/30 p-7 sm:p-9 card-glow backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-24 w-24 rounded-full border-2 border-[#F2B705]/75 bg-[#0A1A38] p-1 overflow-hidden shadow-[0_0_28px_rgba(242,183,5,0.28)]">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-17_at_18.34.47_7a331140.jpeg"
              alt="Logo Kelas IXE ICT"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-mono text-[#F2B705] accent-glow">
            <Lock className="h-3.5 w-3.5" />
            <span>SMP MUHAMMADIYAH JAYAPURA · 9E ICT</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F1F4F9] title-glow mt-2">
            Kelas 9E
          </h1>
          <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed max-w-xs">
            Arsip kenangan angkatan 2024–2027 bersifat privat. Masukkan kode akses untuk masuk.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="class-access-code"
              className="block text-xs font-mono text-[#94A3B8] tracking-wide"
            >
              KODE AKSES
            </label>
            <div className="relative flex items-center">
              <KeyRound className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#F2B705]/80" />
              <input
                id="class-access-code"
                type={showCode ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                autoFocus
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                placeholder="Masukkan kode akses kelas..."
                className={`w-full rounded-xl border bg-[#0B101B] pl-10 pr-11 py-3 text-sm text-[#F1F4F9] placeholder-[#64748B] focus:outline-none transition-colors ${
                  errorMessage
                    ? 'border-red-400/70 focus:border-red-400'
                    : 'border-white/15 focus:border-[#F2B705]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                aria-label={showCode ? 'Sembunyikan kode' : 'Tampilkan kode'}
                className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#94A3B8] hover:text-[#F1F4F9] transition-colors cursor-pointer"
              >
                {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errorMessage && (
              <p role="alert" className="text-xs text-red-300 pt-0.5">
                {errorMessage}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2B705] px-5 py-3 text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] transition-colors cursor-pointer"
          >
            <span>Buka Halaman Kenangan</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 pt-4 border-t border-white/10 text-center text-[11px] font-mono text-[#64748B]">
          EDISI IX-E ICT · JAYAPURA
        </p>
      </main>
    </div>
  );
};
