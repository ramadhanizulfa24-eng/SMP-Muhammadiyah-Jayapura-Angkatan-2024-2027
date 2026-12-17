import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Music, Pause, Play, RotateCcw, Upload, Volume2, VolumeX } from 'lucide-react';

const YT_VIDEO_ID = 'H44g79RRsxk'; // Iwan Fals - Jendela Kelas 1 (Official Lyric Video)
const YT_WATCH_URL = `https://www.youtube.com/watch?v=${YT_VIDEO_ID}`;

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [ytReady, setYtReady] = useState(false);
  const [ytError, setYtError] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);

  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (customAudioUrl) return;

    let cancelled = false;

    const syncYtDuration = () => {
      if (!ytPlayerRef.current || typeof ytPlayerRef.current.getDuration !== 'function') return;
      const d = ytPlayerRef.current.getDuration();
      if (Number.isFinite(d) && d > 0) {
        setTotalDuration(d);
      }
    };

    const initPlayer = () => {
      if (cancelled || !ytMountRef.current || !window.YT?.Player) return;
      if (ytPlayerRef.current) return;

      ytPlayerRef.current = new window.YT.Player(ytMountRef.current, {
        videoId: YT_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          start: 0,
        },
        events: {
          onReady: () => {
            if (!cancelled) {
              setYtReady(true);
              setYtError(false);
              syncYtDuration();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
            const pausedState = window.YT?.PlayerState?.PAUSED ?? 2;
            const endedState = window.YT?.PlayerState?.ENDED ?? 0;

            if (event.data === playingState) {
              setIsPlaying(true);
              syncYtDuration();
              stopTimer();
              timerRef.current = window.setInterval(() => {
                if (!ytPlayerRef.current) return;
                syncYtDuration();
                const current = ytPlayerRef.current.getCurrentTime();
                if (Number.isFinite(current)) {
                  setElapsed(current);
                }
              }, 250);
            } else if (event.data === pausedState) {
              setIsPlaying(false);
              stopTimer();
            } else if (event.data === endedState) {
              setIsPlaying(false);
              syncYtDuration();
              const finalDuration = ytPlayerRef.current?.getDuration() ?? 0;
              if (finalDuration > 0) {
                setElapsed(finalDuration);
              }
              stopTimer();
            }
          },
          onError: () => {
            if (!cancelled) {
              setYtError(true);
              setIsPlaying(false);
              stopTimer();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          if (!cancelled) setYtError(true);
        };
        document.body.appendChild(script);
      }

      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        initPlayer();
      };
    }

    return () => {
      cancelled = true;
      stopTimer();
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [customAudioUrl]);

  const handleTogglePlay = async () => {
    if (customAudioUrl && htmlAudioRef.current) {
      const audio = htmlAudioRef.current;
      if (isPlaying) {
        audio.pause();
        stopTimer();
        setIsPlaying(false);
        return;
      }
      if (audio.ended || (totalDuration > 0 && audio.currentTime >= totalDuration)) {
        audio.currentTime = 0;
        setElapsed(0);
      }
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalDuration(audio.duration);
      }
      audio.muted = isMuted;
      await audio.play();
      setIsPlaying(true);
      stopTimer();
      timerRef.current = window.setInterval(() => {
        if (!htmlAudioRef.current) return;
        const a = htmlAudioRef.current;
        if (a.ended) {
          setElapsed(Number.isFinite(a.duration) ? a.duration : a.currentTime);
          setIsPlaying(false);
          stopTimer();
          return;
        }
        setElapsed(a.currentTime);
      }, 250);
      return;
    }

    if (ytPlayerRef.current && ytReady) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
      } else {
        if (totalDuration > 0 && elapsed >= totalDuration - 0.5) {
          ytPlayerRef.current.seekTo(0, true);
          setElapsed(0);
        }
        if (isMuted) {
          ytPlayerRef.current.mute();
        } else {
          ytPlayerRef.current.unMute();
        }
        ytPlayerRef.current.playVideo();
      }
    }
  };

  const handleReset = () => {
    stopTimer();
    setElapsed(0);
    setIsPlaying(false);

    if (customAudioUrl && htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
      return;
    }

    if (ytPlayerRef.current && ytReady) {
      ytPlayerRef.current.pauseVideo();
      ytPlayerRef.current.seekTo(0, true);
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.muted = next;
    }
    if (ytPlayerRef.current && ytReady) {
      if (next) {
        ytPlayerRef.current.mute();
      } else {
        ytPlayerRef.current.unMute();
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (totalDuration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * totalDuration;
    setElapsed(targetSec);

    if (customAudioUrl && htmlAudioRef.current) {
      htmlAudioRef.current.currentTime = targetSec;
      return;
    }

    if (ytPlayerRef.current && ytReady) {
      ytPlayerRef.current.seekTo(targetSec, true);
    }
  };

  const handleLoadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopTimer();
    if (ytPlayerRef.current && ytReady) {
      ytPlayerRef.current.pauseVideo();
    }
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomFileName(file.name);
    setElapsed(0);
    setTotalDuration(0);
    setIsPlaying(false);
    setYtError(false);
  };

  useEffect(() => {
    return () => {
      stopTimer();
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
    };
  }, [customAudioUrl]);

  const progressPct = totalDuration > 0 ? Math.min(100, (elapsed / totalDuration) * 100) : 0;
  const canPlay = Boolean(customAudioUrl) || (ytReady && !ytError);

  return (
    <div className="rounded-2xl bg-[#111827] border border-[#FDE047]/40 p-5 card-glow">
      {customAudioUrl && (
        <audio
          ref={htmlAudioRef}
          src={customAudioUrl}
          preload="auto"
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setTotalDuration(e.currentTarget.duration);
            }
          }}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative h-12 w-12 rounded-xl bg-[#F2B705]/15 border border-[#FDE047]/45 overflow-hidden flex items-center justify-center text-[#FDE047] shrink-0">
            {!customAudioUrl && !ytError && (
              <div
                ref={ytMountRef}
                aria-hidden="true"
                className="absolute inset-0 w-full h-full opacity-90 pointer-events-none"
              />
            )}
            <Music className="relative z-10 h-5 w-5 drop-shadow" />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-mono text-[#F2B705] accent-glow">
              Lagu Kenangan · Durasi Penuh
            </p>
            <h3 className="font-serif text-base sm:text-lg font-semibold text-[#F1F4F9] title-glow truncate">
              Jendela Kelas 1 — Iwan Fals
            </h3>
            <p className="text-xs text-[#CBD5E1] truncate">
              {customFileName
                ? `MP3 Lokal: ${customFileName}`
                : ytError
                  ? 'Koneksi pemutar YouTube diblokir — gunakan MP3 Lokal atau buka tautan.'
                  : ytReady
                    ? 'Audio Resmi Iwan Fals · Siap Diputar Penuh'
                    : 'Menyiapkan audio resmi Iwan Fals...'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={!canPlay}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F2B705] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B101B] hover:bg-[#eab002] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? 'Jeda' : 'Putar Lagu'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Ulangi lagu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B101B] text-[#CBD5E1] hover:border-[#F2B705]/60 hover:text-[#F2B705] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B101B] text-[#CBD5E1] hover:border-[#F2B705]/60 hover:text-[#F2B705] transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <label
            title="Pilih file MP3 Jendela Kelas 1 dari perangkat"
            className="inline-flex h-9 px-3 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B101B] text-xs text-[#CBD5E1] hover:border-[#F2B705]/60 hover:text-[#F2B705] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">MP3 Lokal</span>
            <input type="file" accept="audio/*" onChange={handleLoadAudio} className="sr-only" />
          </label>

          {ytError && (
            <a
              href={YT_WATCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 px-3 items-center gap-1.5 rounded-lg border border-[#F2B705]/40 bg-[#0B101B] text-xs text-[#F2B705] hover:bg-[#F2B705] hover:text-[#0B101B] transition-colors whitespace-nowrap"
            >
              <span>YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Progress Bar (bisa diklik untuk lompat durasi) */}
      <div className="mt-4 flex items-center gap-3">
        <span className="font-mono text-xs text-[#94A3B8] tabular-nums w-11">
          {formatTime(elapsed)}
        </span>
        <div
          role="slider"
          aria-label="Progres durasi lagu"
          aria-valuemin={0}
          aria-valuemax={Math.floor(totalDuration)}
          aria-valuenow={Math.floor(elapsed)}
          onClick={handleSeek}
          className="relative h-2 flex-1 rounded-full bg-[#0B101B] overflow-hidden border border-white/10 cursor-pointer"
        >
          <div
            className="h-full bg-[#F2B705] transition-all duration-200"
            style={{
              width: `${progressPct}%`,
              boxShadow: '0 0 12px rgba(253, 224, 71, 0.9)',
            }}
          />
        </div>
        <span className="font-mono text-xs text-[#94A3B8] tabular-nums w-11 text-right">
          {totalDuration > 0 ? formatTime(totalDuration) : 'Penuh'}
        </span>
      </div>
    </div>
  );
};
