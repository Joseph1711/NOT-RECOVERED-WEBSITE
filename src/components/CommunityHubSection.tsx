import {
  ExternalLink,
  Globe,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_LANGUAGES,
  isSafeHttpUrl,
  type CommunityCategory,
  type CommunityLanguage,
  type PublicCommunity,
} from '../utils/communityValidation';
import type { TranslationPack } from '../utils/i18n';

interface CommunityHubSectionProps {
  configured: boolean;
  communities: PublicCommunity[];
  loading: boolean;
  error: string;
  selectedCategory: 'All' | CommunityCategory;
  selectedLanguage: 'All' | CommunityLanguage;
  searchQuery: string;
  onCategoryChange: (category: 'All' | CommunityCategory) => void;
  onLanguageChange: (language: 'All' | CommunityLanguage) => void;
  onSearchChange: (value: string) => void;
  onRetry: () => void;
  onOpenSubmit: () => void;
  onOpenOwnership: (community: PublicCommunity) => void;
  t: TranslationPack['hub'];
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'NR';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
}

export function CommunityHubSection({
  configured,
  communities,
  loading,
  error,
  selectedCategory,
  selectedLanguage,
  searchQuery,
  onCategoryChange,
  onLanguageChange,
  onSearchChange,
  onRetry,
  onOpenSubmit,
  onOpenOwnership,
  t,
}: CommunityHubSectionProps) {
  const hasFilters =
    selectedCategory !== 'All' ||
    selectedLanguage !== 'All' ||
    searchQuery.trim().length > 0;

  return (
    <section
      id="community-hub"
      className="border-b border-[#F1F4F7]/8 bg-[#0B0D10] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header & Primary Action */}
        <div className="flex flex-col gap-6 border-b border-[#F1F4F7]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2 className="font-display text-4xl font-bold tracking-tight text-[#F1F4F7] sm:text-5xl">
              {t.title}
            </h2>
            <p className="text-base leading-relaxed text-[#9AA5B1]">{t.description}</p>
          </div>

          {configured && (
            <button
              type="button"
              onClick={onOpenSubmit}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer whitespace-nowrap self-start lg:self-auto"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.submitButton}</span>
            </button>
          )}
        </div>

        {/* Category Tabs, Language Filter & Search */}
        <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter communities by category"
            className="flex gap-1.5 overflow-x-auto pb-1"
          >
            {(['All', ...COMMUNITY_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`h-9 shrink-0 border px-3.5 text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#E8561A] bg-[#E8561A] text-[#F1F4F7]'
                      : 'border-[#F1F4F7]/12 bg-[#111418] text-[#9AA5B1] hover:border-[#F1F4F7]/30 hover:text-[#F1F4F7]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Globe
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6C7784]"
                aria-hidden="true"
              />
              <select
                value={selectedLanguage}
                onChange={(e) => onLanguageChange(e.target.value as 'All' | CommunityLanguage)}
                aria-label={t.languageFilterLabel}
                className="h-9 w-full border border-[#F1F4F7]/14 bg-[#111418] pr-7 pl-8 text-xs font-medium text-[#CFD6DF] focus:border-[#E8561A] focus:outline-none sm:w-auto"
              >
                <option value="All">{t.allLanguages}</option>
                {COMMUNITY_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6C7784]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="h-9 w-full border border-[#F1F4F7]/14 bg-[#111418] pr-3 pl-9 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Content States */}
        <div className="mt-8">
          {!configured ? (
            <div className="flex flex-col items-center justify-center border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#F1F4F7]/14 bg-[#111418] text-[#E8561A]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F1F4F7]">
                {t.openingSoonTitle}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9AA5B1]">
                {t.openingSoonDesc}
              </p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden border border-[#F1F4F7]/10 bg-[#111418]"
                >
                  <div className="aspect-[16/9] bg-[#181D24]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-20 bg-[#1F252E]" />
                    <div className="h-6 w-2/3 bg-[#1F252E]" />
                    <div className="h-3.5 w-full bg-[#1F252E]" />
                    <div className="h-3.5 w-4/5 bg-[#1F252E]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-start justify-between gap-4 border border-[#E8561A]/40 bg-[#111418] p-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="font-display text-xl font-bold text-[#F1F4F7]">{t.errorTitle}</p>
                <p className="text-sm text-[#9AA5B1]">{error}</p>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="h-10 shrink-0 border border-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase hover:bg-[#E8561A] transition-colors cursor-pointer"
              >
                {t.tryAgain}
              </button>
            </div>
          ) : communities.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#F1F4F7]/14 bg-[#111418] text-[#E8561A]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F1F4F7]">
                {hasFilters ? t.emptyFilteredTitle : t.emptyTitle}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9AA5B1]">
                {hasFilters ? t.emptyFilteredDesc : t.emptyDesc}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      onCategoryChange('All');
                      onLanguageChange('All');
                      onSearchChange('');
                    }}
                    className="h-10 border border-[#F1F4F7]/20 px-5 text-xs font-semibold tracking-[0.08em] text-[#CFD6DF] uppercase hover:border-[#F1F4F7]/45 hover:text-[#F1F4F7] cursor-pointer"
                  >
                    {t.clearFilters}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="inline-flex h-10 items-center gap-2 bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase hover:bg-[#F2672E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.submitButton}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {communities.map((community) => {
                const extraLinks = (
                  [
                    community.robloxUrl && isSafeHttpUrl(community.robloxUrl)
                      ? { label: t.robloxBtn, url: community.robloxUrl }
                      : null,
                    community.websiteUrl && isSafeHttpUrl(community.websiteUrl)
                      ? { label: t.websiteBtn, url: community.websiteUrl }
                      : null,
                    community.socialUrl && isSafeHttpUrl(community.socialUrl)
                      ? { label: t.socialBtn, url: community.socialUrl }
                      : null,
                  ] as Array<{ label: string; url: string } | null>
                ).filter((item): item is { label: string; url: string } => item !== null);

                return (
                  <article
                    key={community.id}
                    className="group flex flex-col overflow-hidden border border-[#F1F4F7]/12 bg-[#111418] transition-colors hover:border-[#F1F4F7]/28"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-[#F1F4F7]/10 bg-[#0E1115]">
                      {community.logoDataUrl ? (
                        <img
                          src={community.logoDataUrl}
                          alt={`${community.name} banner`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#131820] to-[#0B0D10]">
                          <span className="font-display text-4xl font-bold tracking-[0.08em] text-[#F1F4F7]/25">
                            {getInitials(community.name)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-mono text-[11px] text-[#9AA5B1]">
                        {community.category} <span aria-hidden="true">·</span> {community.language}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F1F4F7]">
                        {community.name}
                      </h3>
                      {community.ownerName.trim() && (
                        <p className="mt-1 font-mono text-[11px] text-[#9AA5B1]">
                          {t.ownerLabel} {community.ownerName}
                        </p>
                      )}
                      {community.description.trim() ? (
                        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#CFD6DF]">
                          {community.description}
                        </p>
                      ) : (
                        <div className="flex-1" />
                      )}

                      <div className="mt-5 flex flex-wrap items-center gap-2">
                        {isSafeHttpUrl(community.discordUrl) && (
                          <a
                            href={community.discordUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E]"
                          >
                            <span>{t.discordBtn}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}

                        {extraLinks.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1 border border-[#F1F4F7]/16 px-3 text-xs font-medium text-[#CFD6DF] transition-colors hover:border-[#F1F4F7]/45 hover:text-[#F1F4F7]"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                          </a>
                        ))}
                      </div>

                      <div className="mt-4 border-t border-[#F1F4F7]/8 pt-3">
                        <button
                          type="button"
                          onClick={() => onOpenOwnership(community)}
                          className="text-xs font-medium text-[#9AA5B1] transition-colors hover:text-[#F1F4F7] cursor-pointer"
                        >
                          {t.ownPrompt}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
