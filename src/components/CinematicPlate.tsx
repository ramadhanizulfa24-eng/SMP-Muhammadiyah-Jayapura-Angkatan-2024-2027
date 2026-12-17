import React, { useState } from 'react';
import { FilmTone, SceneVariant } from '../types/archive';

interface CinematicPlateProps {
  title: string;
  mediaType?: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  interactiveVideo?: boolean;
  sceneVariant?: SceneVariant;
  filmTone?: FilmTone;
  frameCode?: string;
  showFilmStrip?: boolean;
  fitFrame?: boolean;
  maxHeight?: number;
  className?: string;
}

const SCENE_PALETTES: Record<
  SceneVariant,
  {
    skyTop: string;
    skyBottom: string;
    glow: string;
    accent: string;
    silhouette: string;
    label: string;
  }
> = {
  'classroom-sunlight': {
    skyTop: '#162033',
    skyBottom: '#2B221B',
    glow: '#F2B705',
    accent: '#F59E0B',
    silhouette: '#0B101B',
    label: 'RUANG IX-A · 16:45 WIT',
  },
  'corridor-lockers': {
    skyTop: '#111927',
    skyBottom: '#1F2C40',
    glow: '#93C5FD',
    accent: '#60A5FA',
    silhouette: '#090D16',
    label: 'KORIDOR LT. 2 · PASCAHUJAN',
  },
  'basketball-dusk': {
    skyTop: '#0F172A',
    skyBottom: '#311E2D',
    glow: '#FB923C',
    accent: '#F2B705',
    silhouette: '#090D16',
    label: 'LAPANGAN UTAMA · 17:50 WIT',
  },
  'jayapura-bay': {
    skyTop: '#101D32',
    skyBottom: '#363122',
    glow: '#FDE68A',
    accent: '#F2B705',
    silhouette: '#0A0F1A',
    label: 'HALAMAN UPACARA · JAYAPURA',
  },
  'scout-campfire': {
    skyTop: '#0B0F1A',
    skyBottom: '#2A1812',
    glow: '#F97316',
    accent: '#FACC15',
    silhouette: '#070A12',
    label: 'API UNGGUN · HIZBUL WATHAN',
  },
  'library-rain': {
    skyTop: '#131B29',
    skyBottom: '#1E293B',
    glow: '#CBD5E1',
    accent: '#94A3B8',
    silhouette: '#0B101B',
    label: 'POJOK PERPUSTAKAAN · SORE',
  },
  'rooftop-polaroid': {
    skyTop: '#17223B',
    skyBottom: '#3B2C20',
    glow: '#F2B705',
    accent: '#FDE047',
    silhouette: '#0C1220',
    label: 'BALKON ATAP · BUKU TAHUNAN',
  },
  'stage-farewell': {
    skyTop: '#0F1524',
    skyBottom: '#261C34',
    glow: '#FBBF24',
    accent: '#F472B6',
    silhouette: '#080B14',
    label: 'AULA PELEPASAN · MEI 2027',
  },
};

export const CinematicPlate: React.FC<CinematicPlateProps> = ({
  title,
  mediaType = 'image',
  imageUrl,
  videoUrl,
  interactiveVideo = false,
  sceneVariant = 'classroom-sunlight',
  filmTone = '35mm Warm Dusk',
  frameCode = 'F-01',
  showFilmStrip = false,
  fitFrame = false,
  maxHeight,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const filterStyle =
    filmTone === 'Silver Hallway'
      ? 'grayscale(35%) contrast(1.06)'
      : filmTone === 'Twilight Blue'
        ? 'saturate(0.92) contrast(1.05) hue-rotate(-6deg)'
        : filmTone === 'Golden Hour'
          ? 'sepia(14%) saturate(1.12) contrast(1.04)'
          : 'sepia(10%) contrast(1.05)';

  if (mediaType === 'video' && videoUrl) {
    return (
      <div
        className={`relative w-full ${fitFrame ? '' : 'h-full flex items-center justify-center'} overflow-hidden bg-[#090D16] ${className}`}
      >
        <video
          src={videoUrl}
          aria-label={title}
          controls={interactiveVideo}
          autoPlay
          muted={!interactiveVideo}
          loop={!interactiveVideo}
          playsInline
          preload="metadata"
          style={fitFrame && maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
          className={
            fitFrame
              ? maxHeight
                ? 'block mx-auto w-auto h-auto max-w-full object-contain'
                : 'block w-full h-auto'
              : 'block w-full h-full object-contain'
          }
        />
      </div>
    );
  }

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`relative w-full ${fitFrame ? '' : 'h-full flex items-center justify-center'} overflow-hidden bg-[#090D16] ${className}`}
      >
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{
            filter: filterStyle,
            ...(fitFrame && maxHeight ? { maxHeight: `${maxHeight}px` } : {}),
          }}
          className={
            fitFrame
              ? maxHeight
                ? 'block mx-auto w-auto h-auto max-w-full object-contain'
                : 'block w-full h-auto'
              : 'block w-full h-full object-contain'
          }
        />
      </div>
    );
  }

  const palette = SCENE_PALETTES[sceneVariant];

  return (
    <div
      className={`relative w-full ${fitFrame ? 'aspect-[16/10]' : 'h-full'} overflow-hidden bg-[#0E1524] select-none ${className}`}
    >
      <svg
        viewBox="0 0 800 520"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block transition-transform duration-500 group-hover:scale-[1.03]"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id={`bg-${sceneVariant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.skyTop} />
            <stop offset="100%" stopColor={palette.skyBottom} />
          </linearGradient>
          <radialGradient id={`glow-${sceneVariant}`} cx="68%" cy="32%" r="55%">
            <stop offset="0%" stopColor={palette.glow} stopOpacity="0.45" />
            <stop offset="55%" stopColor={palette.accent} stopOpacity="0.14" />
            <stop offset="100%" stopColor={palette.skyBottom} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`beam-${sceneVariant}`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.glow} stopOpacity="0.28" />
            <stop offset="100%" stopColor={palette.glow} stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="800" height="520" fill={`url(#bg-${sceneVariant})`} />
        <rect width="800" height="520" fill={`url(#glow-${sceneVariant})`} />

        {sceneVariant === 'classroom-sunlight' && (
          <g>
            {/* Large Korean-school style sliding windows */}
            <rect x="420" y="56" width="320" height="240" fill="#1A263A" stroke="#334155" strokeWidth="3" />
            <line x1="526" y1="56" x2="526" y2="296" stroke="#334155" strokeWidth="3" />
            <line x1="632" y1="56" x2="632" y2="296" stroke="#334155" strokeWidth="3" />
            <line x1="420" y1="176" x2="740" y2="176" stroke="#334155" strokeWidth="2" />
            {/* Diagonal sunbeams across the classroom */}
            <polygon points="420,56 740,56 490,520 120,520" fill={`url(#beam-${sceneVariant})`} />
            {/* Chalkboard on left wall */}
            <rect x="52" y="88" width="290" height="150" rx="4" fill="#11221E" stroke="#3F3F46" strokeWidth="4" />
            <line x1="78" y1="130" x2="210" y2="130" stroke="#E2E8F0" strokeOpacity="0.35" strokeWidth="2" />
            <line x1="78" y1="158" x2="175" y2="158" stroke="#F2B705" strokeOpacity="0.5" strokeWidth="2" />
            {/* Student wooden desks silhouettes */}
            <rect x="140" y="340" width="120" height="16" rx="2" fill={palette.silhouette} />
            <rect x="155" y="356" width="10" height="110" fill={palette.silhouette} />
            <rect x="235" y="356" width="10" height="110" fill={palette.silhouette} />
            <rect x="330" y="358" width="132" height="18" rx="2" fill={palette.silhouette} />
            <rect x="348" y="376" width="10" height="110" fill={palette.silhouette} />
            <rect x="434" y="376" width="10" height="110" fill={palette.silhouette} />
            {/* Notebook on desk */}
            <rect x="366" y="350" width="44" height="8" rx="1" fill="#F1F4F9" fillOpacity="0.7" />
          </g>
        )}

        {sceneVariant === 'corridor-lockers' && (
          <g>
            {/* Perspective hallway lines */}
            <polygon points="0,0 240,120 240,390 0,520" fill="#0F172A" stroke="#263348" strokeWidth="2" />
            <polygon points="800,0 560,120 560,390 800,520" fill="#0E1525" stroke="#263348" strokeWidth="2" />
            <rect x="240" y="120" width="320" height="270" fill="#182538" stroke="#334155" strokeWidth="2" />
            {/* End window light */}
            <rect x="305" y="148" width="190" height="145" fill="#93C5FD" fillOpacity="0.22" stroke="#64748B" strokeWidth="2" />
            {/* Wet floor reflection */}
            <polygon points="240,390 560,390 800,520 0,520" fill="#0B111E" />
            <polygon points="310,390 490,390 560,520 240,520" fill="#60A5FA" fillOpacity="0.12" />
            {/* Lockers rhythm */}
            <line x1="65" y1="88" x2="65" y2="475" stroke="#28354A" strokeWidth="2" />
            <line x1="125" y1="102" x2="125" y2="442" stroke="#28354A" strokeWidth="2" />
            <line x1="185" y1="112" x2="185" y2="416" stroke="#28354A" strokeWidth="2" />
          </g>
        )}

        {sceneVariant === 'basketball-dusk' && (
          <g>
            {/* Stadium light pole & glow */}
            <line x1="610" y1="65" x2="610" y2="380" stroke="#1E293B" strokeWidth="6" />
            <rect x="576" y="54" width="68" height="22" rx="4" fill="#334155" />
            <circle cx="595" cy="65" r="7" fill="#FDE68A" />
            <circle cx="625" cy="65" r="7" fill="#FDE68A" />
            {/* Hoop & Backboard */}
            <line x1="215" y1="145" x2="215" y2="415" stroke="#090D16" strokeWidth="8" />
            <rect x="172" y="128" width="94" height="62" rx="3" fill="#1E293B" stroke="#E2E8F0" strokeOpacity="0.5" strokeWidth="3" />
            <rect x="200" y="152" width="38" height="26" fill="none" stroke="#F2B705" strokeWidth="2.5" />
            <line x1="205" y1="184" x2="236" y2="184" stroke="#F97316" strokeWidth="4" />
            {/* Court lines */}
            <ellipse cx="420" cy="430" rx="230" ry="52" fill="none" stroke="#F2B705" strokeOpacity="0.32" strokeWidth="2.5" />
            <line x1="0" y1="382" x2="800" y2="382" stroke="#334155" strokeWidth="2" />
            {/* Basketball */}
            <circle cx="485" cy="240" r="18" fill="#EA580C" />
          </g>
        )}

        {sceneVariant === 'jayapura-bay' && (
          <g>
            {/* Jayapura hills & bay horizon */}
            <path d="M0 320 Q160 225 320 290 T640 260 T800 305 L800 520 L0 520 Z" fill="#111A2B" />
            <path d="M0 360 Q210 315 440 355 T800 340 L800 520 L0 520 Z" fill="#0B111E" />
            {/* Flagpole & Red-White flag */}
            <line x1="396" y1="100" x2="396" y2="410" stroke="#94A3B8" strokeWidth="3" />
            <rect x="398" y="104" width="76" height="23" fill="#DC2626" />
            <rect x="398" y="127" width="76" height="23" fill="#F8FAFC" />
            {/* Sun halo */}
            <circle cx="560" cy="185" r="52" fill="#FDE68A" fillOpacity="0.22" />
            <circle cx="560" cy="185" r="24" fill="#F2B705" fillOpacity="0.7" />
            {/* Courtyard stairs */}
            <rect x="140" y="410" width="520" height="14" fill="#182235" />
            <rect x="100" y="424" width="600" height="16" fill="#131B2B" />
          </g>
        )}

        {sceneVariant === 'scout-campfire' && (
          <g>
            {/* Starry night sky */}
            <circle cx="140" cy="95" r="1.6" fill="#F8FAFC" fillOpacity="0.7" />
            <circle cx="280" cy="64" r="1.4" fill="#F8FAFC" fillOpacity="0.6" />
            <circle cx="620" cy="88" r="2" fill="#FDE68A" fillOpacity="0.8" />
            <circle cx="710" cy="135" r="1.4" fill="#F8FAFC" fillOpacity="0.6" />
            {/* Tents silhouette */}
            <polygon points="90,375 185,245 280,375" fill="#111827" stroke="#283548" strokeWidth="2" />
            <polygon points="545,375 635,255 725,375" fill="#0F172A" stroke="#283548" strokeWidth="2" />
            {/* Campfire glow & flames */}
            <circle cx="400" cy="360" r="115" fill="#F97316" fillOpacity="0.18" />
            <path d="M372 395 Q400 285 428 395 Z" fill="#F97316" />
            <path d="M384 395 Q400 320 416 395 Z" fill="#FACC15" />
            <rect x="358" y="394" width="84" height="10" rx="5" fill="#3F271B" />
            <rect x="0" y="404" width="800" height="116" fill="#070A12" />
          </g>
        )}

        {sceneVariant === 'library-rain' && (
          <g>
            {/* Bookshelves */}
            <rect x="75" y="75" width="230" height="325" fill="#111827" stroke="#263348" strokeWidth="3" />
            <line x1="75" y1="155" x2="305" y2="155" stroke="#334155" strokeWidth="4" />
            <line x1="75" y1="235" x2="305" y2="235" stroke="#334155" strokeWidth="4" />
            <line x1="75" y1="315" x2="305" y2="315" stroke="#334155" strokeWidth="4" />
            {/* Warm reading lamp */}
            <rect x="520" y="340" width="200" height="14" rx="2" fill="#1E293B" />
            <path d="M580 230 L640 230 L656 264 L564 264 Z" fill="#F2B705" fillOpacity="0.82" />
            <line x1="610" y1="264" x2="610" y2="340" stroke="#64748B" strokeWidth="4" />
            {/* Rain streaks on window */}
            <rect x="360" y="82" width="340" height="190" fill="#172336" stroke="#334155" strokeWidth="3" />
            <line x1="410" y1="104" x2="392" y2="154" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="1.5" />
            <line x1="490" y1="115" x2="472" y2="165" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="1.5" />
            <line x1="590" y1="98" x2="572" y2="148" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="1.5" />
          </g>
        )}

        {sceneVariant === 'rooftop-polaroid' && (
          <g>
            {/* Rooftop railing */}
            <line x1="0" y1="315" x2="800" y2="315" stroke="#334155" strokeWidth="4" />
            <line x1="0" y1="358" x2="800" y2="358" stroke="#263348" strokeWidth="2" />
            <line x1="120" y1="315" x2="120" y2="415" stroke="#334155" strokeWidth="4" />
            <line x1="320" y1="315" x2="320" y2="415" stroke="#334155" strokeWidth="4" />
            <line x1="520" y1="315" x2="520" y2="415" stroke="#334155" strokeWidth="4" />
            <line x1="700" y1="315" x2="700" y2="415" stroke="#334155" strokeWidth="4" />
            {/* Tripod & camera silhouette */}
            <line x1="280" y1="220" x2="235" y2="420" stroke="#0B101B" strokeWidth="6" />
            <line x1="280" y1="220" x2="325" y2="420" stroke="#0B101B" strokeWidth="6" />
            <rect x="255" y="192" width="52" height="32" rx="4" fill="#0B101B" />
            <circle cx="290" cy="208" r="10" fill="#F2B705" fillOpacity="0.8" />
            {/* Floating polaroid prints */}
            <g transform="translate(470, 145) rotate(-7)">
              <rect width="110" height="132" rx="3" fill="#F1F4F9" />
              <rect x="10" y="10" width="90" height="86" fill="#1E293B" />
            </g>
            <g transform="translate(560, 170) rotate(6)">
              <rect width="110" height="132" rx="3" fill="#F8FAFC" />
              <rect x="10" y="10" width="90" height="86" fill="#334155" />
            </g>
          </g>
        )}

        {sceneVariant === 'stage-farewell' && (
          <g>
            {/* Stage spotlight beams */}
            <polygon points="220,0 320,0 440,420 120,420" fill="#F2B705" fillOpacity="0.14" />
            <polygon points="480,0 580,0 680,420 360,420" fill="#F472B6" fillOpacity="0.11" />
            {/* Stage curtains */}
            <path d="M0 0 L135 0 Q105 220 120 430 L0 430 Z" fill="#1A1326" />
            <path d="M800 0 L665 0 Q695 220 680 430 L800 430 Z" fill="#1A1326" />
            {/* Stage floor & podium */}
            <rect x="0" y="420" width="800" height="100" fill="#090D16" />
            <rect x="366" y="325" width="68" height="95" fill="#1E293B" />
            <line x1="400" y1="292" x2="400" y2="325" stroke="#94A3B8" strokeWidth="3" />
          </g>
        )}

        {showFilmStrip && (
          <g>
            <rect x="0" y="0" width="800" height="22" fill="#070B13" fillOpacity="0.65" />
            <rect x="0" y="498" width="800" height="22" fill="#070B13" fillOpacity="0.65" />
            <text
              x="24"
              y="15"
              fill="#F2B705"
              fillOpacity="0.8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {frameCode} · {palette.label}
            </text>
            <text
              x="776"
              y="512"
              textAnchor="end"
              fill="#CBD5E1"
              fillOpacity="0.6"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {filmTone.toUpperCase()}
            </text>
          </g>
        )}
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B101B]/80 via-transparent to-transparent"
      />
    </div>
  );
};
