import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MediaAsset } from '../data/siteContent';
import { ImagePlaceholder } from './ImagePlaceholder';

interface LightboxModalProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onPrev,
  onNext,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onPrev();
      } else if (event.key === 'ArrowRight') {
        onNext();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, onClose, onPrev, onNext]);

  if (activeIndex === null) {
    return null;
  }

  const current = items[activeIndex];
  if (!current) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Screenshot viewer: ${current.label}`}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B0D10]/96 p-4 sm:p-8 animate-backdrop-enter"
      onClick={onClose}
    >
      {/* Header bar */}
      <div
        className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-sm text-[#CFD6DF]">
          <span className="font-mono text-xs text-[#E8561A] tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-[#6C7784]">
            ·
          </span>
          <span className="font-medium text-[#F1F4F7]">{current.label}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close screenshot viewer"
          className="inline-flex h-10 w-10 items-center justify-center border border-[#F1F4F7]/18 text-[#F1F4F7] transition-colors hover:border-[#F1F4F7]/50 hover:bg-[#F1F4F7]/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main image stage */}
      <div
        className="relative mx-auto my-4 flex w-full max-w-[1200px] flex-1 items-center justify-center animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous screenshot"
          className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#F1F4F7]/18 bg-[#0B0D10]/75 text-[#F1F4F7] transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer sm:-left-14"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {current.src ? (
          <img
            src={current.src}
            alt={current.alt}
            referrerPolicy="no-referrer"
            className="max-h-[72vh] w-auto max-w-full border border-[#F1F4F7]/12 object-contain"
          />
        ) : (
          <div className="w-full max-w-2xl">
            <ImagePlaceholder
              label={current.label}
              sublabel="Photo coming soon"
              aspectClass="aspect-[16/9]"
            />
          </div>
        )}

        <button
          type="button"
          onClick={onNext}
          aria-label="Next screenshot"
          className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#F1F4F7]/18 bg-[#0B0D10]/75 text-[#F1F4F7] transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer sm:-right-14"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Caption footer */}
      <div
        className="mx-auto flex w-full max-w-[900px] items-center justify-center text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm leading-relaxed text-[#9AA5B1]">{current.caption}</p>
      </div>
    </div>
  );
}
