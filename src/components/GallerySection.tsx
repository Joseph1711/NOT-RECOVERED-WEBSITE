import { Expand } from 'lucide-react';
import type { MediaAsset } from '../data/siteContent';
import { useReveal } from '../hooks/useMotion';
import { ImagePlaceholder } from './ImagePlaceholder';

interface GallerySectionProps {
  items: MediaAsset[];
  onOpenImage: (index: number) => void;
}

export function GallerySection({ items, onOpenImage }: GallerySectionProps) {
  const headerReveal = useReveal<HTMLDivElement>();
  const gridReveal = useReveal<HTMLDivElement>(0.08);

  return (
    <section
      id="media-archive"
      aria-labelledby="media-archive-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0E1115] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div
          ref={headerReveal.ref}
          className={`mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between reveal-item ${
            headerReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div>
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              Field Archive
            </p>
            <h2
              id="media-archive-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              Screenshots From the Mountain
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#9AA5B1]">
            Explore captured moments across base camp, storm patrols, aerial recon, and mountain
            evacuations. Select any frame to view it full screen.
          </p>
        </div>

        <div
          ref={gridReveal.ref}
          className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5"
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenImage(index)}
              aria-label={`Open full screen screenshot: ${item.label}`}
              style={{ transitionDelay: `${Math.min(index * 55, 330)}ms` }}
              className={`group relative overflow-hidden border border-[#F1F4F7]/10 bg-[#161A20] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A] ${item.spanClass} reveal-scale ${
                gridReveal.isVisible ? 'is-visible' : ''
              }`}
            >
              <div className={`relative w-full overflow-hidden ${item.aspectClass} md:aspect-auto md:h-[300px]`}>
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
                    sublabel="Photo coming soon"
                    aspectClass="h-full w-full"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/90 via-[#0B0D10]/20 to-transparent transition-opacity duration-300 group-hover:opacity-95"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.08em] text-[#9AA5B1] tabular-nums">
                      Frame {String(index + 1).padStart(2, '0')}
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-[#F1F4F7] sm:text-lg">
                      {item.label}
                    </p>
                  </div>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#F1F4F7]/20 bg-[#0B0D10]/65 text-[#CFD6DF] transition-colors group-hover:border-[#E8561A] group-hover:text-[#F1F4F7]">
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
