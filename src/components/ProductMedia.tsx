import React, { useState, useEffect } from 'react';
import { Layers, Play, Film } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  category = 'Digital Asset',
  className = 'w-full h-full object-cover',
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-sky-100/70 text-slate-700 p-6 text-center select-none ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-white border border-sky-200/80 shadow-xs flex items-center justify-center text-sky-600 mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-sky-700 mb-1">{category}</span>
        <span className="text-sm font-semibold text-slate-900 line-clamp-2 max-w-[220px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

/**
 * Derives an auto-generated Cloudinary `.jpg` frame poster from a Cloudinary video URL,
 * or falls back to the product cover poster image.
 */
function deriveVideoPosterUrl(videoUrl: string, fallbackPoster?: string): string | undefined {
  const trimmed = (videoUrl || '').trim();
  if (
    trimmed.includes('res.cloudinary.com') &&
    /\/video\/upload\//i.test(trimmed) &&
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(trimmed)
  ) {
    return trimmed.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, '.jpg');
  }
  return fallbackPoster;
}

/**
 * Pauses all other HTML5 <video> elements on the page when a video begins playing.
 */
function pauseAllOtherVideos(activeVideo: HTMLVideoElement | null) {
  if (typeof document === 'undefined') return;
  const allVideos = document.querySelectorAll('video');
  allVideos.forEach((v) => {
    if (v !== activeVideo && !v.paused) {
      v.pause();
    }
  });
}

export interface VerticalReelClipItem {
  url: string;
  title: string;
  subtitle: string;
}

interface VerticalReelPlayerCardProps {
  clip: VerticalReelClipItem;
  index: number;
  posterUrl?: string;
}

function VerticalReelPlayerCard({
  clip,
  index,
  posterUrl,
}: VerticalReelPlayerCardProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setHasError(false);
  }, [clip.url]);

  const badgeNumber = String(index + 1).padStart(2, '0');
  const trimmedUrl = (clip.url || '').trim();
  const resolvedPoster = deriveVideoPosterUrl(trimmedUrl, posterUrl);

  // Support YouTube Shorts / YouTube embed inside vertical frame if an admin pastes a YouTube URL
  const youtubeMatch = trimmedUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  // Support Google Drive video preview inside vertical frame if an admin pastes a Drive URL
  const driveFileMatch =
    trimmedUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmedUrl.match(
      /drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/
    );

  const handleOverlayPlayClick = () => {
    const vid = videoRef.current;
    if (!vid) return;
    pauseAllOtherVideos(vid);
    if (vid.paused) {
      vid.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      vid.pause();
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden bg-[#152244] border border-white/12 shadow-lg flex flex-col transition-transform duration-200">
      {/* 9:16 Vertical Video Container */}
      <div className="relative w-full aspect-9/16 bg-slate-950 overflow-hidden group">
        {/* Top-left yellow circular badge (01, 02) */}
        <div className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-[#F59E0B] text-slate-950 font-mono-tabular text-xs font-extrabold flex items-center justify-center shadow-md pointer-events-none">
          {badgeNumber}
        </div>

        {youtubeMatch && youtubeMatch[1] ? (
          <iframe
            src={`https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0&playsinline=1`}
            title={clip.title || `Demo video ${index + 1}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : driveFileMatch && driveFileMatch[1] ? (
          <iframe
            src={`https://drive.google.com/file/d/${driveFileMatch[1]}/preview`}
            title={clip.title || `Demo video ${index + 1}`}
            loading="lazy"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : hasError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white bg-slate-950">
            <Film className="w-7 h-7 text-amber-400 mb-2" />
            <p className="text-xs font-bold mb-1">{clip.title}</p>
            <a
              href={trimmedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 px-3 py-1.5 rounded-lg bg-[#F59E0B] text-slate-950 text-[11px] font-extrabold hover:bg-amber-400 transition-colors"
            >
              Open Clip
            </a>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              src={trimmedUrl}
              poster={resolvedPoster}
              controls
              playsInline
              preload="none"
              onPlay={(e) => {
                pauseAllOtherVideos(e.currentTarget);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onError={() => setHasError(true)}
              className="w-full h-full object-cover bg-slate-950"
            >
              Your browser does not support HTML5 video playback.
            </video>

            {/* Centered White Circular Play Button Overlay Before Playback */}
            {!isPlaying && (
              <button
                type="button"
                onClick={handleOverlayPlayClick}
                aria-label={`Play ${clip.title || `Demo video ${index + 1}`}`}
                className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30 hover:bg-slate-950/40 transition-opacity duration-200 cursor-pointer"
              >
                <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-slate-950 shadow-xl flex items-center justify-center transform group-hover:scale-105 transition-transform duration-200">
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-slate-950 text-slate-950 ml-0.5" />
                </span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Footer Below Each Video: Bold Title + Muted Subtitle */}
      <div className="p-3.5 sm:p-4 bg-[#111C3A] border-t border-white/10">
        <h3 className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
          {clip.title || `Demo video ${index + 1}`}
        </h3>
        <p className="text-[11px] sm:text-xs text-slate-300/85 mt-0.5 line-clamp-2 leading-relaxed">
          {clip.subtitle || 'A short preview from this product.'}
        </p>
      </div>
    </div>
  );
}

interface RealProductPreviewsSectionProps {
  clips: VerticalReelClipItem[];
  posterUrl?: string;
}

export function RealProductPreviewsSection({
  clips,
  posterUrl,
}: RealProductPreviewsSectionProps) {
  const validClips = (clips || [])
    .filter((c) => Boolean(c.url && c.url.trim()))
    .slice(0, 2);

  if (validClips.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Real Product Previews"
      className="rounded-3xl p-5 sm:p-7 bg-gradient-to-b from-[#0B132B] to-[#111C3A] text-white border border-slate-800/90 shadow-xl space-y-5"
    >
      <div className="space-y-2">
        {/* Top yellow pill badge */}
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#F59E0B] text-slate-950 text-[11px] font-extrabold tracking-wider uppercase shadow-2xs">
          REAL PRODUCT PREVIEWS
        </div>

        {/* Bold white heading */}
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          See the reels before you buy
        </h2>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Play the supplied samples to review the vertical format, animation style, and pacing.
        </p>

        {/* Info line */}
        <p className="text-xs font-semibold text-amber-300/95 pt-0.5">
          2 demo clips · Play with sound · Expand to full screen
        </p>
      </div>

      {/* 2-Column Side-by-Side Grid of Vertical (9:16) HTML5 Video Players (01 and 02) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
        {validClips.map((clip, idx) => (
          <VerticalReelPlayerCard
            key={`${clip.url}-${idx}`}
            clip={clip}
            index={idx}
            posterUrl={posterUrl}
          />
        ))}
      </div>
    </section>
  );
}
