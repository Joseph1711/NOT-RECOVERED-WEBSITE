import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  EQUIPMENT_CATEGORIES,
  type EquipmentCategory,
  type EquipmentItem,
} from '../data/siteContent';
import { countByEquipmentCategory, filterEquipment } from '../utils/catalog';
import { useReveal } from '../hooks/useMotion';
import { ImagePlaceholder } from './ImagePlaceholder';

interface EquipmentSectionProps {
  items: EquipmentItem[];
  onSelectEquipment: (item: EquipmentItem) => void;
}

export function EquipmentSection({ items, onSelectEquipment }: EquipmentSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<EquipmentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const headerReveal = useReveal<HTMLDivElement>();

  const filteredItems = useMemo(
    () => filterEquipment(items, selectedCategory, searchQuery),
    [items, selectedCategory, searchQuery]
  );

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <section
      id="equipment"
      aria-labelledby="equipment-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0E1115] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div
          ref={headerReveal.ref}
          className={`mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between reveal-item ${
            headerReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-2xl">
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              Equipment Catalog
            </p>
            <h2
              id="equipment-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              Editable Gear &amp; Vehicle Slots
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA5B1] sm:text-base">
              Names, prices, and official descriptions are intentionally left as placeholders until
              confirmed by the development team.
            </p>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <label htmlFor="equipment-search" className="sr-only">
              Search equipment catalog
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7784]"
            />
            <input
              id="equipment-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search slots or categories..."
              className="h-11 w-full border border-[#F1F4F7]/14 bg-[#14181F] pl-10 pr-9 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] transition-colors focus:border-[#E8561A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category filter bar */}
        <div className="mb-8 flex flex-col gap-4 border-y border-[#F1F4F7]/10 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Equipment categories">
            {EQUIPMENT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const count = countByEquipmentCategory(items, category);
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[38px] items-center gap-2 px-3.5 py-1.5 text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8561A] text-[#F1F4F7]'
                      : 'border border-[#F1F4F7]/12 bg-transparent text-[#9AA5B1] hover:border-[#F1F4F7]/30 hover:text-[#F1F4F7]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#F1F4F7]/85' : 'text-[#6C7784]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs text-[#9AA5B1] tabular-nums shrink-0">
            Showing {filteredItems.length} of {items.length} slots
          </p>
        </div>

        {/* Catalog grid or empty state */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-dashed border-[#F1F4F7]/18 bg-[#12161C] px-6 py-16 text-center">
            <p className="font-display text-2xl font-bold text-[#F1F4F7]">No matching slots found</p>
            <p className="mt-2 max-w-md text-sm text-[#9AA5B1]">
              Try selecting a different category or clearing your search query.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[40px] items-center justify-center border border-[#F1F4F7]/25 px-5 py-2 text-xs font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col border border-[#F1F4F7]/10 bg-[#13171D] transition-colors duration-200 hover:border-[#F1F4F7]/28"
              >
                <div className="relative overflow-hidden border-b border-[#F1F4F7]/8">
                  {item.imageSrc ? (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B0D10]">
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                  ) : (
                    <ImagePlaceholder
                      label={item.imageNote}
                      sublabel="No official image supplied yet"
                      aspectClass="aspect-[4/3]"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-[#9AA5B1] tabular-nums">
                    <span>{item.slotCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>

                  <h3 className="text-base font-semibold leading-snug text-[#F1F4F7]">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#9AA5B1]">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F1F4F7]/8 pt-4">
                    <span className="font-mono text-xs text-[#CFD6DF] tabular-nums">
                      {item.priceLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectEquipment(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E8561A] transition-colors hover:text-[#F2672E] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8561A]"
                    >
                      <span>View details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
