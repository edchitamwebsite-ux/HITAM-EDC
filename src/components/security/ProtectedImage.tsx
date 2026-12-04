'use client';

import * as React from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DrmStreamConfig {
  /** URL to the CENC-encrypted 1-frame MP4/fMP4 or HLS/DASH stream */
  streamUrl: string;
  /** Widevine license proxy endpoint */
  widevineLicenseUrl?: string;
  /** PlayReady license proxy endpoint */
  playreadyLicenseUrl?: string;
  /** FairPlay license / certificate config (Safari) */
  fairplayLicenseUrl?: string;
  fairplayCertificateUrl?: string;
  mimeType?: string;
}

export interface ProtectedImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectRatioClass?: string;
  objectFit?: 'cover' | 'contain';
  /** Viewer identifier embedded in dynamic watermark (defaults to signed-in session or visitor tag) */
  viewerLabel?: string;
  /** Render dynamic diagonal forensic watermark across image */
  showWatermark?: boolean;
  /** Blur image automatically when window loses focus or user triggers print/screenshot shortcut */
  enableAntiCapture?: boolean;
  /** Optional Level 2 Hardware EME/DRM stream configuration */
  drmConfig?: DrmStreamConfig;
  onClick?: () => void;
}

/**
 * Dual-Layer Protected Media Component
 * - Level 1: Canvas rendering + transparent interaction shield + focus-loss & shortcut blur + dynamic watermark.
 * - Level 2: Hardware EME/DRM encrypted 1-frame video playback (when drmConfig is provided).
 */
export function ProtectedImage({
  src,
  alt,
  className,
  aspectRatioClass = 'w-full h-full',
  objectFit = 'cover',
  viewerLabel,
  showWatermark = true,
  enableAntiCapture = true,
  drmConfig,
  onClick,
}: ProtectedImageProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const [isVeiled, setIsVeiled] = React.useState(false);
  const [veilReason, setVeilReason] = React.useState<string>('Protected View');
  const [loadFailed, setLoadFailed] = React.useState(false);
  const [drmActive, setDrmActive] = React.useState(false);
  const [resolvedViewer, setResolvedViewer] = React.useState<string>('VIEWER');

  // Resolve viewer identity once client mounts
  React.useEffect(() => {
    if (viewerLabel) {
      setResolvedViewer(viewerLabel);
      return;
    }
    try {
      const userStr = localStorage.getItem('edc_current_user');
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u?.email || u?.fullName) {
          setResolvedViewer(u.email || u.fullName);
          return;
        }
      }
    } catch {}
    setResolvedViewer('EDC-SESSION');
  }, [viewerLabel]);

  // Level 1: Keyboard shortcut & focus-loss protection
  React.useEffect(() => {
    if (!enableAntiCapture) return;

    let veilTimeout: ReturnType<typeof setTimeout> | null = null;

    const triggerTemporaryVeil = (reason: string, durationMs = 2500) => {
      setVeilReason(reason);
      setIsVeiled(true);
      if (veilTimeout) clearTimeout(veilTimeout);
      if (durationMs > 0) {
        veilTimeout = setTimeout(() => {
          if (typeof document !== 'undefined' && !document.hidden && document.hasFocus()) {
            setIsVeiled(false);
          }
        }, durationMs);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isSaveOrPrint = (e.ctrlKey || e.metaKey) && (key === 's' || key === 'p' || key === 'u');
      const isWinSnip = (e.ctrlKey || e.metaKey) && e.shiftKey && (key === 's' || key === 'i' || key === 'c');
      const isMacShot = e.metaKey && e.shiftKey && ['3', '4', '5'].includes(key);

      if (isPrintScreen || isSaveOrPrint || isWinSnip || isMacShot) {
        e.preventDefault();
        triggerTemporaryVeil('Capture / Export Shortcut Blocked', 3000);
        try {
          if (isPrintScreen && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText('Protected media — EDC HITAM').catch(() => {});
          }
        } catch {}
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        triggerTemporaryVeil('PrintScreen Detected — View Concealed', 3000);
      }
    };

    const handleWindowBlur = () => {
      setVeilReason('Window Focus Lost — View Concealed');
      setIsVeiled(true);
    };

    const handleWindowFocus = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        setIsVeiled(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setVeilReason('Tab Inactive — View Concealed');
        setIsVeiled(true);
      } else if (document.hasFocus()) {
        setIsVeiled(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (veilTimeout) clearTimeout(veilTimeout);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enableAntiCapture]);

  // Level 2: Hardware EME / DRM Initialization (only runs when drmConfig is supplied)
  React.useEffect(() => {
    if (!drmConfig?.streamUrl || typeof window === 'undefined' || !navigator.requestMediaKeySystemAccess) {
      setDrmActive(false);
      return;
    }

    let cancelled = false;

    async function initEme() {
      const video = videoRef.current;
      if (!video || !drmConfig) return;

      const keySystems: Array<{ system: string; licenseUrl?: string }> = [
        { system: 'com.widevine.alpha', licenseUrl: drmConfig.widevineLicenseUrl },
        { system: 'com.microsoft.playready', licenseUrl: drmConfig.playreadyLicenseUrl },
        { system: 'com.apple.fps.3_0', licenseUrl: drmConfig.fairplayLicenseUrl },
      ].filter((k) => Boolean(k.licenseUrl));

      if (keySystems.length === 0) return;

      for (const ks of keySystems) {
        try {
          const access = await navigator.requestMediaKeySystemAccess(ks.system, [
            {
              initDataTypes: ['cenc', 'sinf', 'skd'],
              videoCapabilities: [
                {
                  contentType: drmConfig.mimeType || 'video/mp4; codecs="avc1.42E01E"',
                  robustness: ks.system === 'com.widevine.alpha' ? 'HW_SECURE_ALL' : '',
                },
              ],
            },
          ]);
          const mediaKeys = await access.createMediaKeys();
          if (cancelled) return;
          await video.setMediaKeys(mediaKeys);

          video.addEventListener(
            'encrypted',
            async (event) => {
              try {
                const session = mediaKeys.createSession();
                session.addEventListener('message', async (msgEvent) => {
                  const res = await fetch(ks.licenseUrl!, {
                    method: 'POST',
                    body: msgEvent.message,
                    headers: { 'Content-Type': 'application/octet-stream' },
                  });
                  if (res.ok) {
                    const licenseBuf = await res.arrayBuffer();
                    await session.update(licenseBuf);
                  }
                });
                await session.generateRequest(event.initDataType, event.initData!);
              } catch {}
            },
            { once: true }
          );

          video.src = drmConfig.streamUrl;
          await video.play().catch(() => {});
          if (!cancelled) setDrmActive(true);
          return;
        } catch {
          // Try next DRM system or fall back cleanly to Level 1 Canvas mode
        }
      }
    }

    initEme();
    return () => {
      cancelled = true;
    };
  }, [drmConfig]);

  // Level 1: Draw image + dynamic watermark onto HTML5 <canvas> (no clickable <img> element)
  React.useEffect(() => {
    if (drmActive || !src) return;
    let isCancelled = false;
    setLoadFailed(false);

    const drawToCanvas = (img: HTMLImageElement) => {
      if (isCancelled) return;
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const rect = container.getBoundingClientRect();
      const targetW = Math.max(Math.round(rect.width || img.naturalWidth || 640), 200);
      const targetH = Math.max(Math.round(rect.height || img.naturalHeight || 400), 160);

      canvas.width = targetW * dpr;
      canvas.height = targetH * dpr;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, targetW, targetH);

      // Compute object-fit coordinates ('cover' vs 'contain')
      const iw = img.naturalWidth || targetW;
      const ih = img.naturalHeight || targetH;
      const scale =
        objectFit === 'contain'
          ? Math.min(targetW / iw, targetH / ih)
          : Math.max(targetW / iw, targetH / ih);

      const drawW = iw * scale;
      const drawH = ih * scale;
      const dx = (targetW - drawW) / 2;
      const dy = (targetH - drawH) / 2;

      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Bake subtle forensic watermark into canvas pixels
      if (showWatermark) {
        const stamp = new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
        const label = `EDC HITAM · ${resolvedViewer} · ${stamp}`;
        ctx.save();
        ctx.translate(targetW / 2, targetH / 2);
        ctx.rotate((-24 * Math.PI) / 180);
        ctx.font = '600 11px ui-monospace, SFMono-Regular, monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 0.75;
        ctx.textAlign = 'center';

        const stepX = 240;
        const stepY = 85;
        for (let y = -targetH; y <= targetH; y += stepY) {
          for (let x = -targetW; x <= targetW; x += stepX) {
            ctx.strokeText(label, x, y);
            ctx.fillText(label, x, y);
          }
        }
        ctx.restore();
      }
      ctx.restore();
    };

    const img = new window.Image();
    if (src.startsWith('http://') || src.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => drawToCanvas(img);
    img.onerror = () => {
      // Retry without crossOrigin header for third-party hosts lacking CORS headers
      if (img.crossOrigin) {
        const fallbackImg = new window.Image();
        fallbackImg.onload = () => drawToCanvas(fallbackImg);
        fallbackImg.onerror = () => {
          if (!isCancelled) setLoadFailed(true);
        };
        fallbackImg.src = src;
      } else if (!isCancelled) {
        setLoadFailed(true);
      }
    };
    img.src = src;

    const handleResize = () => {
      if (img.complete && img.naturalWidth > 0) {
        drawToCanvas(img);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      isCancelled = true;
      window.removeEventListener('resize', handleResize);
    };
  }, [src, objectFit, showWatermark, resolvedViewer, drmActive]);

  const blockAction = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      ref={containerRef}
      role={onClick ? 'button' : 'img'}
      aria-label={alt}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      onContextMenu={blockAction}
      onDragStart={blockAction}
      style={{
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
      }}
      className={cn(
        'relative overflow-hidden select-none bg-slate-100',
        aspectRatioClass,
        className
      )}
    >
      {/* Level 2: Hardware EME Video Layer (used when DRM stream succeeds) */}
      {drmConfig?.streamUrl && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          autoPlay
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          onContextMenu={blockAction}
          className={cn(
            'w-full h-full pointer-events-none transition-all duration-150',
            objectFit === 'contain' ? 'object-contain' : 'object-cover',
            drmActive ? 'block' : 'hidden',
            isVeiled && 'blur-2xl brightness-0'
          )}
        />
      )}

      {/* Level 1: Canvas Media Layer (prevents Save Image As / direct DOM URL drag) */}
      {!drmActive && !loadFailed && (
        <canvas
          ref={canvasRef}
          aria-label={alt}
          onContextMenu={blockAction}
          onDragStart={blockAction}
          className={cn(
            'w-full h-full block transition-all duration-150 pointer-events-none',
            isVeiled && 'blur-2xl scale-105 brightness-50'
          )}
        />
      )}

      {/* Fallback when remote CORS blocks Canvas */}
      {!drmActive && loadFailed && (
        <div
          aria-label={alt}
          style={{
            backgroundImage: `url("${src}")`,
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundSize: objectFit,
          }}
          className={cn(
            'w-full h-full pointer-events-none transition-all duration-150',
            isVeiled && 'blur-2xl brightness-50'
          )}
        />
      )}

      {/* Transparent Protective Shield Overlay blocking direct click/drag/save/touch-callout */}
      <div
        aria-hidden="true"
        onContextMenu={blockAction}
        onDragStart={blockAction}
        onTouchStart={(e) => {
          if (e.touches.length > 1) e.preventDefault();
        }}
        className="absolute inset-0 z-10 bg-transparent"
        style={{
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          userSelect: 'none',
        }}
      />

      {/* Dynamic DOM Watermark Reinforcement Layer (when veiled or unmounted) */}
      {showWatermark && (
        <div
          aria-hidden="true"
          className="absolute bottom-1.5 right-1.5 z-10 pointer-events-none px-2 py-0.5 rounded bg-[#15191A]/90 border border-white/15 text-[9px] font-mono text-white flex items-center gap-1"
        >
          <Lock className="h-2.5 w-2.5" />
          <span>Protected</span>
        </div>
      )}

      {/* Privacy Veil triggered on PrintScreen / Cmd+Shift+3-5 / Tab Switch / Window Blur */}
      {isVeiled && (
        <div
          aria-live="polite"
          className="absolute inset-0 z-20 bg-[#0B192C]/92 backdrop-blur-xl flex flex-col items-center justify-center p-4 text-center text-white"
        >
          <ShieldAlert className="h-6 w-6 text-amber-400 mb-2" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
            {veilReason}
          </span>
          <span className="text-[11px] text-slate-300 mt-1 max-w-xs">
            Return focus to this window to resume protected viewing.
          </span>
        </div>
      )}
    </div>
  );
}
