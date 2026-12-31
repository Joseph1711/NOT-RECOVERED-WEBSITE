import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '../data/siteContent';
import { advanceTapCounter, type TapState } from '../utils/adminAuth';
import { isConfiguredExternalUrl } from '../utils/catalog';
import type { SiteLocale, TranslationPack } from '../utils/i18n';

interface NavbarProps {
  siteTitle: string;
  robloxUrl: string | null;
  activeSection: string;
  scrollProgress: number;
  locale: SiteLocale;
  onLocaleChange: (next: SiteLocale) => void;
  onPlayClick: () => void;
  onAdminTrigger: () => void;
  t: TranslationPack['nav'];
}

export function Navbar({
  siteTitle,
  robloxUrl,
  activeSection,
  scrollProgress,
  locale,
  onLocaleChange,
  onPlayClick,
  onAdminTrigger,
  t,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const tapStateRef = useRef<TapState>({ count: 0, lastTapAt: 0 });
  const hasRobloxUrl = isConfiguredExternalUrl(robloxUrl);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navLabels: Record<string, string> = {
    home: t.home,
    about: t.about,
    equipment: t.equipment,
    news: t.news,
    community: t.community,
    'community-hub': t.hub,
  };

  const toggleLocale = () => {
    onLocaleChange(locale === 'en' ? 'es' : 'en');
  };

  const handleBrandTap = (event?: React.MouseEvent) => {
    const { nextState, triggered } = advanceTapCounter(tapStateRef.current, Date.now());
    tapStateRef.current = nextState;
    if (triggered) {
      event?.preventDefault();
      setMobileOpen(false);
      onAdminTrigger();
      return;
    }
    if (event) {
      setMobileOpen(false);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#0B0D10]/96 backdrop-blur-md border-b border-[#F1F4F7]/10'
          : 'bg-gradient-to-b from-[#0B0D10]/95 via-[#0B0D10]/72 to-[#0B0D10]/15 backdrop-blur-[2px] border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Logo emblem + wordmark (3 rapid taps opens admin login) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {SITE_CONFIG.logoAsset && (
            <button
              type="button"
              onClick={() => handleBrandTap()}
              aria-label="NOT RECOVERED emblem"
              className="h-9 w-9 overflow-hidden border border-[#F1F4F7]/18 bg-[#111418] shrink-0 cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A]"
            >
              <img
                src={SITE_CONFIG.logoAsset}
                alt="NOT RECOVERED logo"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </button>
          )}
          <a
            href="#home"
            className="font-display text-2xl font-bold tracking-[0.06em] text-[#F1F4F7] whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8561A]"
            onClick={(e) => handleBrandTap(e)}
          >
            {siteTitle}
          </a>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`group relative py-1 text-sm font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8561A] ${
                  isActive ? 'text-[#F1F4F7]' : 'text-[#9AA5B1] hover:text-[#F1F4F7]'
                }`}
              >
                {navLabels[item.id] ?? item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#E8561A] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + 1 primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Cambiar idioma a Español' : 'Switch language to English'}
            className="inline-flex h-8 items-center justify-center border border-[#F1F4F7]/18 bg-[#111418]/70 px-2.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#CFD6DF] whitespace-nowrap shrink-0 transition-colors hover:border-[#E8561A] hover:text-[#F1F4F7] cursor-pointer"
          >
            {locale === 'en' ? 'ES' : 'EN'}
          </button>

          {hasRobloxUrl ? (
            <a
              href={robloxUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center bg-[#E8561A] px-5 py-2 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F2672E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1F4F7]"
            >
              {t.playNow}
            </a>
          ) : (
            <button
              type="button"
              onClick={onPlayClick}
              className="hidden sm:inline-flex items-center justify-center bg-[#E8561A] px-5 py-2 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F2672E] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1F4F7]"
            >
              {t.playNow}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center text-[#F1F4F7] transition-colors hover:bg-[#F1F4F7]/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[2px] w-full bg-transparent overflow-hidden"
      >
        <div
          className="h-full w-full bg-[#E8561A] origin-left transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="md:hidden border-t border-[#F1F4F7]/10 bg-[#0B0D10]/98 px-5 py-5 animate-backdrop-enter"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between border-b border-[#F1F4F7]/8 px-1 text-base font-medium transition-colors ${
                      isActive ? 'text-[#E8561A]' : 'text-[#F1F4F7] hover:text-[#E8561A]'
                    }`}
                  >
                    <span>{navLabels[item.id] ?? item.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 bg-[#E8561A]" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
          {hasRobloxUrl ? (
            <a
              href={robloxUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center bg-[#E8561A] px-6 py-3 text-sm font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E]"
            >
              {t.playNow}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPlayClick();
              }}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center bg-[#E8561A] px-6 py-3 text-sm font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer"
            >
              {t.playNow}
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
