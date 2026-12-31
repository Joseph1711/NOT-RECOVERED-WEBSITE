import { useState } from 'react';
import { ChevronDown, ChevronUp, Expand } from 'lucide-react';
import type { MediaAsset } from '../data/siteContent';
import { useReveal } from '../hooks/useMotion';
import { formatText, type TranslationPack } from '../utils/i18n';
import { ImagePlaceholder } from './ImagePlaceholder';

interface GallerySectionProps {
  items: MediaAsset[];
  onOpenImage: (index: number) => void;
  t: TranslationPack['gallery'];
}

// 5 items fill 2 balanced rows on desktop (row 1: 2+1 cols, row 2: 1+1+1 cols)
const INITIAL_VISIBLE_COUNT = 5;

export function GallerySection({ items, onOpenImage, t }: GallerySectionProps) {
  const headerReveal = useReveal<HTMLDivElement>();
  const gridReveal = useReveal<HTMLDivElement>(0.08);
  const [expanded, setExpanded] = useState(false);

  const hasMore = items.length > INITIAL_VISIBLE_COUNT;
  const visibleItems = expanded || !hasMore ? items : items.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section
      id="media-archive"
      aria-labelledby="media-archive-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0E1115] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div
          ref={headerReveal.ref}
          className={`mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between reveal-item ${
            headerReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div>
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2
              id="media-archive-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              {t.title}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#9AA5B1]">
            {t.description}
          </p>
        </div>

        <div
          ref={gridReveal.ref}
          className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7"
        >
          {visibleItems.map((item, index) => {
            const isHeroSpan = index === 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenImage(index)}
                aria-label={`${item.label}`}
                style={{ transitionDelay: `${Math.min((index % 6) * 45, 220)}ms` }}
                className={`group relative overflow-hidden border border-[#F1F4F7]/12 bg-[#161A20] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A] ${
                  isHeroSpan ? 'md:col-span-2' : 'md:col-span-1'
                } reveal-scale ${gridReveal.isVisible ? 'is-visible' : ''}`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:h-[320px]">
                  {item.src ? (
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <ImagePlaceholder
                      label={item.label}
                      sublabel={t.photoComingSoon}
                      aspectClass="h-full w-full"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/92 via-[#0B0D10]/22 to-transparent transition-opacity duration-300 group-hover:opacity-95"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] tracking-[0.08em] text-[#9AA5B1] tabular-nums">
                        {t.frame} {String(index + 1).padStart(2, '0')}
                      </p>
                      <p className="mt-1 truncate text-base font-semibold text-[#F1F4F7] sm:text-lg">
                        {item.label}
                      </p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F1F4F7]/20 bg-[#0B0D10]/70 text-[#CFD6DF] transition-colors group-hover:border-[#E8561A] group-hover:text-[#F1F4F7]">
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {hasMore && (
          <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-[#F1F4F7]/8 pt-8 sm:flex-row sm:justify-between">
            <p className="font-mono text-xs text-[#9AA5B1] tabular-nums">
              {formatText(t.showingCount, {
                shown: visibleItems.length,
                total: items.length,
              })}
            </p>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 border border-[#F1F4F7]/22 bg-[#111418] px-6 py-2 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer"
            >
              <span>{expanded ? t.showLess : t.showMore}</span>
              {expanded ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
