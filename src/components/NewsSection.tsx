import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  NEWS_CATEGORIES,
  type NewsCategory,
  type NewsEntry,
} from '../data/siteContent';
import { filterNews } from '../utils/catalog';
import { useReveal } from '../hooks/useMotion';
import { ImagePlaceholder } from './ImagePlaceholder';
import type { TranslationPack } from '../utils/i18n';

interface NewsSectionProps {
  entries: NewsEntry[];
  onSelectNews: (entry: NewsEntry) => void;
  t: TranslationPack['news'];
}

export function NewsSection({ entries, onSelectNews, t }: NewsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('All');
  const headerReveal = useReveal<HTMLDivElement>();

  const filteredNews = useMemo(
    () => filterNews(entries, selectedCategory),
    [entries, selectedCategory]
  );

  return (
    <section
      id="news"
      aria-labelledby="news-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0B0D10] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div
          ref={headerReveal.ref}
          className={`mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between reveal-item ${
            headerReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div>
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2
              id="news-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              {t.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="News categories">
            {NEWS_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F1F4F7] text-[#0B0D10]'
                      : 'border border-[#F1F4F7]/14 text-[#9AA5B1] hover:border-[#F1F4F7]/35 hover:text-[#F1F4F7]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {filteredNews.map((entry) => (
            <article
              key={entry.id}
              className="group flex flex-col border border-[#F1F4F7]/10 bg-[#111418] transition-colors duration-200 hover:border-[#F1F4F7]/28"
            >
              <div className="overflow-hidden border-b border-[#F1F4F7]/8">
                {entry.imageSrc ? (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B0D10]">
                    <img
                      src={entry.imageSrc}
                      alt={entry.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <ImagePlaceholder
                    label={entry.imageNeededLabel}
                    sublabel={t.photoComingSoon}
                    aspectClass="aspect-[16/9]"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center gap-2 font-mono text-[11px] text-[#9AA5B1] tabular-nums">
                  <span>{entry.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.dateLabel}</span>
                </div>

                <h3 className="font-display text-2xl font-bold leading-tight tracking-[0.02em] text-[#F1F4F7]">
                  {entry.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#9AA5B1]">
                  {entry.summary}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectNews(entry)}
                  className="mt-6 inline-flex items-center gap-2 self-start text-xs font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase transition-colors hover:text-[#E8561A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8561A]"
                >
                  <span>{t.readEntry}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
