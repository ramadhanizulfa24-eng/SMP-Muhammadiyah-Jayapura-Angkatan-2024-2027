import React, { useCallback, useEffect, useRef, useState } from 'react';

interface SoftEdgePhotoProps {
  src: string;
  alt: string;
  align?: 'top' | 'center';
  opacityClass?: string;
  filterStyle?: string;
  edgeColor?: string;
  shadowSize?: number;
  blurBottomStart?: number;
  fitFrame?: boolean;
  maxHeight?: number;
  onError?: () => void;
}

export const SoftEdgePhoto: React.FC<SoftEdgePhotoProps> = ({
  src,
  alt,
  align = 'center',
  opacityClass = 'opacity-100',
  filterStyle,
  edgeColor = '#0B101B',
  shadowSize = 48,
  blurBottomStart = 58,
  fitFrame = false,
  maxHeight,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      setNaturalSize({ w: imgEl.naturalWidth, h: imgEl.naturalHeight });
    }
  }, [src]);

  const recomputeBox = useCallback(() => {
    const el = containerRef.current;
    if (!el || !naturalSize || naturalSize.h === 0) return;
    if (fitFrame && !maxHeight) {
      setBoxSize(null);
      return;
    }

    const cw = el.clientWidth;
    if (cw === 0) return;
    const photoAspect = naturalSize.w / naturalSize.h;

    if (fitFrame && maxHeight) {
      let targetW = cw;
      let targetH = Math.round(cw / photoAspect);
      if (targetH > maxHeight) {
        targetH = maxHeight;
        targetW = Math.round(maxHeight * photoAspect);
      }
      setBoxSize({ w: targetW, h: targetH });
      return;
    }

    const ch = el.clientHeight;
    if (ch === 0) return;
    const containerAspect = cw / ch;

    if (containerAspect > photoAspect) {
      setBoxSize({ w: Math.round(ch * photoAspect), h: ch });
    } else {
      setBoxSize({ w: cw, h: Math.round(cw / photoAspect) });
    }
  }, [naturalSize, fitFrame, maxHeight]);

  useEffect(() => {
    recomputeBox();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recomputeBox());
    ro.observe(el);
    return () => ro.disconnect();
  }, [recomputeBox]);

  if (failed) return null;

  const alignClass =
    align === 'top' ? 'items-start justify-center' : 'items-center justify-center';

  const sharpEndBottom = Math.min(92, blurBottomStart + 28);
  const sharpCenterMask = `linear-gradient(to bottom, transparent 0%, black 15%, black ${blurBottomStart}%, transparent ${sharpEndBottom}%), linear-gradient(to right, transparent 0%, black 13%, black 87%, transparent 100%)`;

  const blurOuterMask = `linear-gradient(to bottom, transparent 0%, black 7%, black ${Math.min(90, blurBottomStart + 16)}%, transparent 100%), linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)`;

  const combinedBlurFilter = `${filterStyle ? `${filterStyle} ` : ''}blur(11px)`;

  const aspectRatioValue = naturalSize ? `${naturalSize.w} / ${naturalSize.h}` : '16 / 10';
  const useFluidAspect = fitFrame && !maxHeight;

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${useFluidAspect ? '' : `h-full flex ${alignClass}`} overflow-hidden`}
      style={{
        backgroundColor: edgeColor,
        ...(useFluidAspect ? { aspectRatio: aspectRatioValue } : {}),
      }}
    >
      <div
        className={`relative overflow-hidden transition-opacity duration-700 ${opacityClass}`}
        style={
          useFluidAspect
            ? { width: '100%', height: '100%' }
            : boxSize
              ? { width: `${boxSize.w}px`, height: `${boxSize.h}px` }
              : { width: '100%', height: '100%' }
        }
      >
        {/* Lapisan dasar blur: terlihat di tepi atas, kiri, kanan, dan tepi bawah */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{
            filter: combinedBlurFilter,
            transform: 'scale(1.03)',
            maskImage: blurOuterMask,
            WebkitMaskImage: blurOuterMask,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
          className="pointer-events-none absolute inset-0 z-0 w-full h-full object-fill"
        />

        {/* Foto utama tetap tajam dan sesuai kecerahan asli di bagian tengah */}
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            setFailed(false);
            setNaturalSize({
              w: e.currentTarget.naturalWidth,
              h: e.currentTarget.naturalHeight,
            });
          }}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
          style={{
            filter: filterStyle,
            maskImage: sharpCenterMask,
            WebkitMaskImage: sharpCenterMask,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
          className="relative z-10 block w-full h-full object-fill"
        />

        {/* Efek bayangan hitam di seluruh tepi termasuk tepi bawah foto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            boxShadow: `inset 0 0 ${shadowSize}px ${Math.round(shadowSize * 0.42)}px rgba(4, 7, 14, 0.94)`,
            background: `linear-gradient(to bottom, rgba(4,7,14,0.68) 0%, transparent 14%, transparent ${blurBottomStart + 6}%, rgba(4,7,14,0.58) ${sharpEndBottom - 4}%, ${edgeColor} 100%), linear-gradient(to right, ${edgeColor} 0%, transparent 10%, transparent 90%, ${edgeColor} 100%)`,
          }}
        />
      </div>
    </div>
  );
};
