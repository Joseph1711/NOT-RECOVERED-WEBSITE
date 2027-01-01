import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteContent';
import { isConfiguredExternalUrl, formatVideoTime, wrapIndex } from '../utils/catalog';
import type { HeroVideoItem } from '../utils/contentStore';
import type { TranslationPack } from '../utils/i18n';
import { useResolvedVideoSrc } from '../hooks/useResolvedVideoSrc';
import { SnowCanvas } from './SnowCanvas';

const VOLUME_STORAGE_KEY = 'not-recovered-video-volume';

function loadSavedVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return 0.65;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) return parsed;
  } catch {
    // Ignore storage restrictions
  }
  return 0.65;
}

interface HeroVideoSectionProps {
  siteTitle: string;
  subtitle: string;
  tagline: string;
  robloxUrl: string | null;
  videos: HeroVideoItem[];
  onPlayClick: () => void;
  t: TranslationPack['hero'];
}

export function HeroVideoSection({
  siteTitle,
  subtitle,
  tagline,
  robloxUrl,
  videos,
  onPlayClick,
  t,
}: HeroVideoSectionProps) {
  const hasRobloxUrl = isConfiguredExternalUrl(robloxUrl);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const isInViewRef = useRef(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState<number>(() => loadSavedVolume());
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [parallaxY, setParallaxY] = useState(0);

  const safeIndex = videos.length > 0 ? Math.min(activeIndex, videos.length - 1) : 0;
  const activeVideo = videos.length > 0 ? videos[safeIndex] : null;
  const hasMultipleVideos = videos.length > 1;
  const resolvedVideo = useResolvedVideoSrc(activeVideo?.src);

  useEffect(() => {
    if (resolvedVideo.missing && hasMultipleVideos) {
      setActiveIndex((prev) => wrapIndex(prev, 1, videos.length));
    }
  }, [resolvedVideo.missing, hasMultipleVideos, videos.length]);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    const video = videoRef.current;
    if (!video || !activeVideo || !resolvedVideo.url) return;
    video.volume = volume;
    video.muted = isMuted;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      video.pause();
      setIsPlaying(false);
      return;
    }
    video.load();
    if (userPausedRef.current || !isInViewRef.current || document.hidden) {
      video.pause();
      setIsPlaying(false);
      return;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideo?.id, resolvedVideo.url]);

  // Pause video when scrolled out of view or tab is hidden to avoid wasting bandwidth/egress
  useEffect(() => {
    const syncPlaybackWithVisibility = () => {
      const video = videoRef.current;
      if (!video) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.hidden || !isInViewRef.current) {
        if (!video.paused) {
          video.pause();
        }
        return;
      }
      if (!userPausedRef.current && !prefersReduced && video.paused) {
        void video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    };

    const section = sectionRef.current;
    const observer =
      section && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInViewRef.current = Boolean(entry?.isIntersecting);
              syncPlaybackWithVisibility();
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer && section) {
      observer.observe(section);
    }
    document.addEventListener('visibilitychange', syncPlaybackWithVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlaybackWithVisibility);
    };
  }, [activeVideo?.id, resolvedVideo.url]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        setParallaxY(Math.round(y * 0.16));
        rafId = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      void video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    if (!nextMuted && volume === 0) {
      setVolume(0.5);
      video.volume = 0.5;
    }
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.min(1, Math.max(0, Number(event.target.value)));
    setVolume(next);
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    const video = videoRef.current;
    if (video) {
      video.volume = next;
      const shouldMute = next === 0;
      video.muted = shouldMute;
      setIsMuted(shouldMute);
    } else {
      setIsMuted(next === 0);
    }
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Number(event.target.value);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (typeof video.requestFullscreen === 'function') {
      void video.requestFullscreen().catch(() => {
        // Ignore browsers denying fullscreen
      });
    }
  };

  const handleStepVideo = (delta: -1 | 1) => {
    if (videos.length < 2) return;
    setActiveIndex((prev) => wrapIndex(prev, delta, videos.length));
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="NOT RECOVERED featured gameplay video"
      className="relative flex min-h-[86svh] lg:min-h-[92svh] w-full flex-col justify-end overflow-hidden bg-[#0B0D10]"
    >
      {/* Full-bleed gameplay video hero (or mountain poster fallback if all videos removed) */}
      <div
        className="absolute inset-0 will-change-transform animate-hero-fade"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.04)` }}
      >
        {activeVideo && resolvedVideo.url ? (
          <video
            key={`${activeVideo.id}-${resolvedVideo.url}`}
            ref={videoRef}
            autoPlay
            loop={!hasMultipleVideos}
            muted={isMuted}
            playsInline
            preload="metadata"
            poster={activeVideo.posterSrc || SITE_CONFIG.heroVideo.posterSrc}
            onLoadedMetadata={(e) => {
              e.currentTarget.volume = volume;
              e.currentTarget.muted = isMuted;
              setDuration(e.currentTarget.duration || 0);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              if (hasMultipleVideos && isInViewRef.current && !document.hidden) {
                handleStepVideo(1);
              }
            }}
            className="h-full w-full object-cover object-center"
          >
            <source src={resolvedVideo.url} />
            {activeVideo.fallbackSrc && (
              <source src={activeVideo.fallbackSrc} type="video/quicktime" />
            )}
          </video>
        ) : (
          <img
            src={activeVideo?.posterSrc || SITE_CONFIG.heroVideo.posterSrc}
            alt="NOT RECOVERED mountain backdrop"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Measured contrast scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/38 to-[#0B0D10]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D10]/78 via-[#0B0D10]/20 to-transparent"
      />

      {/* Subtle ambient mountain snow */}
      <SnowCanvas density={42} />

      {/* Bottom-anchored cinematic title lockup & video controls */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col gap-8 px-5 pb-12 pt-32 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:pb-16">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3 animate-hero-rise">
            {SITE_CONFIG.logoAsset && (
              <img
                src={SITE_CONFIG.logoAsset}
                alt="NOT RECOVERED emblem"
                referrerPolicy="no-referrer"
                className="h-9 w-9 border border-[#F1F4F7]/20 object-cover object-top"
              />
            )}
            <p className="font-mono text-xs tracking-[0.14em] text-[#E8561A] uppercase">
              {subtitle}
            </p>
          </div>

          <h1 className="font-display text-[clamp(3.25rem,8vw,6.25rem)] font-bold leading-[0.92] tracking-[0.02em] text-[#F1F4F7] text-balance animate-hero-rise-delay-1">
            {siteTitle}
          </h1>

          <div
            aria-hidden="true"
            className="my-5 h-[2px] w-20 bg-[#E8561A] animate-line-expand"
          />

          <p className="max-w-xl text-base leading-relaxed text-[#CFD6DF] sm:text-[17px] animate-hero-rise-delay-2">
            {tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4 animate-hero-rise-delay-3">
            {hasRobloxUrl ? (
              <a
                href={robloxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center bg-[#E8561A] px-7 py-3 text-sm font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F2672E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1F4F7]"
              >
                {t.playNow}
              </a>
            ) : (
              <button
                type="button"
                onClick={onPlayClick}
                className="inline-flex min-h-[46px] items-center justify-center bg-[#E8561A] px-7 py-3 text-sm font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F2672E] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1F4F7]"
              >
                {t.playNow}
              </button>
            )}

            <a
              href="#media-archive"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#F1F4F7]/25 bg-[#0B0D10]/50 px-6 py-3 text-sm font-medium text-[#F1F4F7] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#F1F4F7]/55 hover:bg-[#0B0D10]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A]"
            >
              <span>{t.viewScreenshots}</span>
              <ArrowDown className="h-4 w-4 text-[#9AA5B1]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Clean functional video playback bar with volume slider & playlist navigation */}
        {activeVideo && (
          <div className="w-full max-w-sm border border-[#F1F4F7]/15 bg-[#0B0D10]/78 p-4 backdrop-blur-sm animate-hero-rise-delay-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="truncate text-xs font-medium tracking-[0.04em] text-[#CFD6DF]">
                {activeVideo.label || t.featuredGameplay}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                {hasMultipleVideos && (
                  <span className="font-mono text-[11px] text-[#E8561A] tabular-nums">
                    {safeIndex + 1} / {videos.length}
                  </span>
                )}
                <span className="font-mono text-xs text-[#9AA5B1] tabular-nums">
                  {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
                </span>
              </div>
            </div>

            <div className="relative mb-3 flex items-center">
              <div className="h-[3px] w-full bg-[#F1F4F7]/18">
                <div
                  className="h-full bg-[#E8561A] transition-[width] duration-100"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Seek gameplay video"
                className="absolute inset-0 h-5 w-full -translate-y-[8px] cursor-pointer opacity-0"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {hasMultipleVideos && (
                  <button
                    type="button"
                    onClick={() => handleStepVideo(-1)}
                    aria-label={t.prevVideo}
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#F1F4F7]/15 text-[#CFD6DF] transition-colors hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? t.pause : t.play}
                  className="inline-flex h-9 items-center gap-1.5 border border-[#F1F4F7]/15 px-3 text-xs font-medium text-[#F1F4F7] transition-colors hover:border-[#F1F4F7]/40 hover:bg-[#F1F4F7]/8 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? t.pause : t.play}</span>
                </button>

                {hasMultipleVideos && (
                  <button
                    type="button"
                    onClick={() => handleStepVideo(1)}
                    aria-label={t.nextVideo}
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#F1F4F7]/15 text-[#CFD6DF] transition-colors hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label={t.fullscreen}
                className="inline-flex h-9 w-9 items-center justify-center border border-[#F1F4F7]/15 text-[#CFD6DF] transition-colors hover:border-[#F1F4F7]/40 hover:bg-[#F1F4F7]/8 hover:text-[#F1F4F7] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Volume slider row */}
            <div className="mt-3 flex items-center gap-2.5 border-t border-[#F1F4F7]/10 pt-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? t.unmute : t.mute}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#CFD6DF] transition-colors hover:text-[#F1F4F7] cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : volume < 0.5 ? (
                  <Volume1 className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVolume}
                onChange={handleVolumeChange}
                aria-label={t.volume}
                className="h-1.5 flex-1 cursor-pointer accent-[#E8561A]"
              />
              <span className="w-9 shrink-0 text-right font-mono text-[11px] text-[#9AA5B1] tabular-nums">
                {volumePercent}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Subtle scroll cue */}
      <a
        href="#media-archive"
        aria-label="Scroll to gameplay screenshots"
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-[#9AA5B1] transition-colors hover:text-[#F1F4F7] lg:inline-flex animate-scroll-cue"
      >
        <ArrowDown className="h-4 w-4" />
      </a>
    </section>
  );
}
