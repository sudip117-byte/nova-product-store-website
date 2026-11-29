import React, { useState } from 'react';
import { Layers, Play, Film } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  category = 'Digital Asset',
  className = 'w-full h-full object-cover',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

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
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

interface DemoVideoPlayerProps {
  videoUrl: string;
  posterUrl?: string;
  title: string;
}

export function DemoVideoPlayer({ videoUrl, posterUrl, title }: DemoVideoPlayerProps) {
  const [videoError, setVideoError] = useState(false);

  if (!videoUrl) {
    return null;
  }

  // Check if YouTube URL
  const youtubeMatch = videoUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (youtubeMatch && youtubeMatch[1]) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0`}
          title={`${title} — Demo Video Preview`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  // Check if Vimeo URL
  const vimeoMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
          title={`${title} — Demo Video Preview`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  if (videoError) {
    return (
      <div className="w-full aspect-video rounded-2xl bg-slate-900 text-white p-6 flex flex-col items-center justify-center text-center border border-slate-200">
        <Film className="w-8 h-8 text-sky-400 mb-2" />
        <p className="text-sm font-semibold mb-1">{title} — Interactive Video Preview</p>
        <p className="text-xs text-slate-400 max-w-md mb-4">
          Direct video stream could not be decoded in this browser frame. Tap below to open the video stream directly.
        </p>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-400 transition-colors"
        >
          <Play className="w-4 h-4" />
          Open Video Stream
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
      <video
        src={videoUrl}
        poster={posterUrl}
        controls
        playsInline
        preload="metadata"
        onError={() => setVideoError(true)}
        className="w-full h-full object-contain"
      >
        Your browser does not support HTML5 video playback.
      </video>
    </div>
  );
}
