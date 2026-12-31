import { Sparkles } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG, SOCIAL_LINKS } from '../data/siteContent';
import type { SiteLocale, TranslationPack } from '../utils/i18n';
import { SocialBrandIcon } from './SocialBrandIcon';

interface FooterProps {
  siteTitle: string;
  locale: SiteLocale;
  onLocaleChange: (next: SiteLocale) => void;
  onOpenNewYear: () => void;
  navT: TranslationPack['nav'];
  t: TranslationPack['footer'];
}

export function Footer({
  siteTitle,
  locale,
  onLocaleChange,
  onOpenNewYear,
  navT,
  t,
}: FooterProps) {
  const navLabels: Record<string, string> = {
    home: navT.home,
    about: navT.about,
    equipment: navT.equipment,
    news: navT.news,
    community: navT.community,
    'community-hub': navT.hub,
  };

  return (
    <footer className="border-t border-[#F1F4F7]/10 bg-[#080A0C] py-12">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-[0.06em] text-[#F1F4F7]"
            >
              {SITE_CONFIG.logoAsset && (
                <img
                  src={SITE_CONFIG.logoAsset}
                  alt="NOT RECOVERED logo"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 border border-[#F1F4F7]/16 object-cover object-top"
                />
              )}
              <span>{siteTitle}</span>
            </a>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#6C7784]">{t.description}</p>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="text-xs font-medium tracking-[0.04em] text-[#9AA5B1] transition-colors hover:text-[#F1F4F7]"
                >
                  {navLabels[item.id] ?? item.label}
                </a>
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenNewYear}
                className="inline-flex h-8 items-center gap-1.5 border border-[#F5C472]/35 bg-[#12161E] px-3 text-xs font-medium text-[#F5C472] whitespace-nowrap shrink-0 transition-colors hover:border-[#F5C472] hover:bg-[#191F2B] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.newYearButton}</span>
              </button>

              <button
                type="button"
                onClick={() => onLocaleChange(locale === 'en' ? 'es' : 'en')}
                className="inline-flex h-8 items-center justify-center border border-[#F1F4F7]/16 px-2.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#CFD6DF] whitespace-nowrap shrink-0 transition-colors hover:border-[#E8561A] hover:text-[#F1F4F7] cursor-pointer"
              >
                {locale === 'en' ? 'Español' : 'English'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-[#F1F4F7]/8 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] text-[#6C7784] uppercase whitespace-nowrap">
            {t.socialsLabel}
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {SOCIAL_LINKS.map((social) => {
              const label = social.label;
              const ariaLabel =
                social.id === 'owner-roblox'
                  ? `Kyrenor (${locale === 'es' ? 'Fundador' : 'Founder'} · Roblox)`
                  : social.id === 'cm-roblox'
                    ? 'underdogmen (Community Manager · Roblox)'
                    : `${social.label} (${social.handle})`;
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ariaLabel}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#9AA5B1] whitespace-nowrap shrink-0 transition-colors hover:text-[#F1F4F7]"
                >
                  <SocialBrandIcon id={social.id} className="h-3.5 w-3.5 text-[#E8561A]" />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[#F1F4F7]/8 pt-6 text-xs text-[#6C7784] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteTitle}. {t.rights}
          </p>
          <p>{t.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
