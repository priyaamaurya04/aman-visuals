import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import { youtubeCropStyle, youtubeEmbedUrl } from '../utils/youtubeReels';

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * YouTube video with the site's own controls instead of YouTube's. The player is cropped so YouTube's
 * title bar / channel name (top) and logo (bottom) never show, and the thumbnail covers YouTube's
 * start overlay and its pause screen ("More videos"). Fills its parent, which must be positioned.
 */
export const YouTubeCleanPlayer: React.FC<{ videoId: string; title: string }> = ({ videoId, title }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const yt = useYouTubePlayer(iframeRef);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Browsers without element fullscreen (iPhone Safari) get a fixed full-window frame instead
  const [cssFullscreen, setCssFullscreen] = useState(false);

  useEffect(() => {
    setThumb(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);
  }, [videoId]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    const el = frameRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (cssFullscreen) {
      setCssFullscreen(false);
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => setCssFullscreen(true));
    } else {
      setCssFullscreen(true);
    }
  };

  const full = isFullscreen || cssFullscreen;
  const progress = yt.duration > 0 ? Math.min(100, (yt.currentTime / yt.duration) * 100) : 0;

  return (
    <div
      ref={frameRef}
      className={`overflow-hidden bg-black group/yt ${cssFullscreen ? 'fixed inset-0 z-[100]' : 'absolute inset-0'}`}
    >
      <iframe
        ref={iframeRef}
        src={youtubeEmbedUrl(videoId, { autoplay: true, mute: true, loop: true, controls: false })}
        title={title}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        onLoad={yt.onLoad}
        className="absolute left-0 w-full border-0 pointer-events-none"
        style={youtubeCropStyle}
      />

      {/* Covers YouTube's start overlay until it has faded, and its pause screen */}
      <img
        src={thumb}
        alt=""
        onError={() => setThumb(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)}
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
          yt.revealed && yt.playing ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Tap the picture to play / pause */}
      <button
        type="button"
        aria-label={yt.playing ? 'Pause' : 'Play'}
        onClick={yt.togglePlay}
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
      >
        {!yt.playing && (
          <span className="flex items-center justify-center w-16 h-16 rounded-full bg-amber-400 text-zinc-950 shadow-[0_0_35px_rgba(245,158,11,0.5)]">
            <Play className="w-7 h-7 ml-1" fill="currentColor" />
          </span>
        )}
      </button>

      {/* Controls */}
      <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent space-y-2">
        <input
          type="range"
          min={0}
          max={yt.duration || 0}
          step={0.1}
          value={Math.min(yt.currentTime, yt.duration || 0)}
          onChange={(e) => yt.seekTo(Number(e.target.value))}
          disabled={!yt.duration}
          aria-label="Seek"
          className="w-full h-1 accent-amber-400 cursor-pointer disabled:opacity-40"
          style={{
            background: `linear-gradient(to right, #fbbf24 ${progress}%, rgba(255,255,255,0.25) ${progress}%)`,
          }}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={yt.togglePlay}
              className="p-2 rounded-full bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors"
              aria-label={yt.playing ? 'Pause' : 'Play'}
            >
              {yt.playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={yt.toggleMute}
              className="p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 transition-colors border border-zinc-700"
              aria-label={yt.muted ? 'Unmute' : 'Mute'}
            >
              {yt.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <span className="font-mono text-xs text-zinc-300 whitespace-nowrap">
              <span className="text-amber-400">{formatTime(yt.currentTime)}</span>
              <span className="text-zinc-500"> / {formatTime(yt.duration)}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 transition-colors border border-zinc-700"
            aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {full ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
