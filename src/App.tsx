import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NAV_ITEMS,
  type CommunityLink,
  type EquipmentItem,
  type NewsEntry,
} from './data/siteContent';
import { isConfiguredExternalUrl, wrapIndex } from './utils/catalog';
import { isAdminKeyboardShortcut } from './utils/adminAuth';
import {
  clearEditableContent,
  getDefaultEditableContent,
  loadEditableContent,
  resolveCommunityLinks,
  saveEditableContent,
  type EditableContentState,
} from './utils/contentStore';
import { clearAllVideoBlobs, pruneUnusedVideoBlobs } from './utils/videoStore';
import { extractVideoBlobId } from './utils/videoValidation';
import { useActiveSection, useScrollProgress } from './hooks/useMotion';
import { Navbar } from './components/Navbar';
import { HeroVideoSection } from './components/HeroVideoSection';
import { GallerySection } from './components/GallerySection';
import { AboutSection } from './components/AboutSection';
import { EquipmentSection } from './components/EquipmentSection';
import { NewsSection } from './components/NewsSection';
import { CommunitySection } from './components/CommunitySection';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { InfoModal } from './components/InfoModal';
import { ImagePlaceholder } from './components/ImagePlaceholder';
import { AdminPanel } from './components/AdminPanel';
import { isSupabaseConfigured } from './lib/supabase';
import { fetchApprovedCommunities } from './lib/communityApi';
import {
  fetchLiveSiteContent,
  resetLiveSiteContent,
  saveLiveSiteContent,
  subscribeToCommunities,
  subscribeToSiteContent,
} from './lib/siteContentApi';
import { prepareContentForCloudSave, shouldApplyRemoteTimestamp } from './utils/siteSync';
import type {
  CommunityCategory,
  CommunityLanguage,
  PublicCommunity,
} from './utils/communityValidation';
import {
  detectInitialLocale,
  formatText,
  saveLocale,
  TRANSLATIONS,
  type SiteLocale,
} from './utils/i18n';
import { isNewYearMidnightWindow, shouldShowNewYearFromUrl } from './utils/newYear';
import { CommunityHubSection } from './components/CommunityHubSection';
import { CommunitySubmitModal } from './components/CommunitySubmitModal';
import { CommunityOwnershipModal } from './components/CommunityOwnershipModal';
import { NewYearCinematic } from './components/NewYearCinematic';
import {
  DeerCrossingHorizon,
  DiscoveryToast,
  DistantDistressHorizon,
  loadDiscoveredEggs,
  RidgeBeaconHorizon,
  saveDiscoveredEggs,
  type EasterEggDiscovery,
  type EasterEggId,
} from './components/WildernessEasterEggs';

const ADMIN_SESSION_KEY = 'not-recovered-admin-unlocked';
const NEW_YEAR_DISMISSED_KEY = 'not-recovered-newyear-dismissed';

function hasDismissedNewYear(year: number): boolean {
  try {
    return window.sessionStorage.getItem(NEW_YEAR_DISMISSED_KEY) === String(year);
  } catch {
    return false;
  }
}

export default function App() {
  const sectionIds = useMemo(() => NAV_ITEMS.map((item) => item.id), []);
  const activeSection = useActiveSection(sectionIds);
  const scrollProgress = useScrollProgress();

  const [locale, setLocale] = useState<SiteLocale>(() => detectInitialLocale());
  const t = TRANSLATIONS[locale];

  const [content, setContent] = useState<EditableContentState>(() => loadEditableContent());
  const contentUpdatedAtRef = useRef<string | null>(null);
  const communityLinks = useMemo(() => resolveCommunityLinks(content), [content]);

  const [newYearOpen, setNewYearOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (shouldShowNewYearFromUrl(window.location.search)) return true;
    const now = new Date();
    return isNewYearMidnightWindow(now) && !hasDismissedNewYear(now.getFullYear());
  });

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsEntry | null>(null);
  const [pendingLink, setPendingLink] = useState<CommunityLink | null>(null);

  const [discoveredEggs, setDiscoveredEggs] = useState<EasterEggId[]>(() => loadDiscoveredEggs());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Community Hub directory state (Supabase, no login required)
  const [hubCommunities, setHubCommunities] = useState<PublicCommunity[]>([]);
  const [hubLoading, setHubLoading] = useState(isSupabaseConfigured);
  const [hubError, setHubError] = useState('');
  const [hubCategory, setHubCategory] = useState<'All' | CommunityCategory>('All');
  const [hubLanguage, setHubLanguage] = useState<'All' | CommunityLanguage>('All');
  const [hubSearch, setHubSearch] = useState('');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [ownershipTarget, setOwnershipTarget] = useState<PublicCommunity | null>(null);

  const handleLocaleChange = useCallback((next: SiteLocale) => {
    setLocale(next);
    saveLocale(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Trigger New Year cinematic automatically when local time hits Jan 1 00:00–00:59
  useEffect(() => {
    const checkMidnight = () => {
      const now = new Date();
      if (isNewYearMidnightWindow(now) && !hasDismissedNewYear(now.getFullYear())) {
        setNewYearOpen(true);
      }
    };
    const interval = window.setInterval(checkMidnight, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const handleCloseNewYear = useCallback(() => {
    setNewYearOpen(false);
    const now = new Date();
    if (isNewYearMidnightWindow(now)) {
      try {
        window.sessionStorage.setItem(NEW_YEAR_DISMISSED_KEY, String(now.getFullYear()));
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
  }, []);

  const fetchHubCommunities = useCallback(
    async (
      category: 'All' | CommunityCategory = hubCategory,
      language: 'All' | CommunityLanguage = hubLanguage,
      query: string = hubSearch
    ) => {
      if (!isSupabaseConfigured) {
        setHubLoading(false);
        setHubError('');
        setHubCommunities([]);
        return;
      }
      setHubLoading(true);
      setHubError('');
      try {
        const rows = await fetchApprovedCommunities({ category, language, query });
        setHubCommunities(rows);
      } catch (err) {
        setHubError(
          err instanceof Error
            ? err.message
            : 'Unable to reach the community directory right now. Please try again.'
        );
      } finally {
        setHubLoading(false);
      }
    },
    [hubCategory, hubLanguage, hubSearch]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const timer = window.setTimeout(() => {
      void fetchHubCommunities(hubCategory, hubLanguage, hubSearch);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [hubCategory, hubLanguage, hubSearch, fetchHubCommunities]);

  // Keep Community Hub synced in real time across all connected visitors
  const fetchHubRef = useRef(fetchHubCommunities);
  useEffect(() => {
    fetchHubRef.current = fetchHubCommunities;
  }, [fetchHubCommunities]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let debounceTimer: number | null = null;
    const scheduleRefresh = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void fetchHubRef.current();
      }, 250);
    };
    const unsubscribe = subscribeToCommunities(scheduleRefresh);
    return () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      unsubscribe();
    };
  }, []);

  // Load authoritative live site content from Supabase and keep it synced in real time
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    let debounceTimer: number | null = null;

    const pullLiveContent = async () => {
      try {
        const result = await fetchLiveSiteContent();
        if (cancelled) return;
        if (!result.hasRemoteRow) {
          return;
        }
        if (shouldApplyRemoteTimestamp(contentUpdatedAtRef.current, result.updatedAt)) {
          contentUpdatedAtRef.current = result.updatedAt;
          setContent(result.content);
          saveEditableContent(result.content);
        }
      } catch {
        // Keep cached/default content gracefully if offline or schema pending
      }
    };

    const schedulePull = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void pullLiveContent();
      }, 200);
    };

    void pullLiveContent();
    const unsubscribe = subscribeToSiteContent(schedulePull);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        schedulePull();
        void fetchHubRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleDiscoverEgg = useCallback((discovery: EasterEggDiscovery) => {
    setDiscoveredEggs((prev) => {
      if (prev.includes(discovery.id)) {
        return prev;
      }
      const next = [...prev, discovery.id];
      saveDiscoveredEggs(next);
      return next;
    });
    setToastMessage(discovery.message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  // Desktop keyboard shortcut to open the Staff Admin Panel
  // Supports Ctrl+Alt+A (Cmd+Option+A on Mac) and Ctrl+Shift+.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isAdminKeyboardShortcut(event)) {
        event.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleUnlockAdmin = useCallback(() => {
    setAdminUnlocked(true);
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, []);

  const handleLockAdmin = useCallback(() => {
    setAdminUnlocked(false);
    setAdminOpen(false);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, []);

  const handleSaveContent = useCallback(
    async (next: EditableContentState, staffPassphrase: string) => {
      if (isSupabaseConfigured) {
        const cloudResult = await saveLiveSiteContent(staffPassphrase, next);
        if (!cloudResult.ok) {
          return {
            ok: false,
            error: cloudResult.error,
            needsPassphrase: cloudResult.needsPassphrase,
            syncedToCloud: false,
          };
        }

        const { cloudContent } = prepareContentForCloudSave(next);
        contentUpdatedAtRef.current = cloudResult.updatedAt ?? new Date().toISOString();
        setContent(cloudContent);
        saveEditableContent(cloudContent);
        const keepIds = new Set(
          cloudContent.heroVideos
            .map((v) => extractVideoBlobId(v.src))
            .filter((id): id is string => id !== null)
        );
        void pruneUnusedVideoBlobs(keepIds);

        return {
          ok: true,
          syncedToCloud: true,
          skippedLocalVideoCount: cloudResult.skippedLocalVideoCount ?? 0,
        };
      }

      const result = saveEditableContent(next);
      if (result.ok) {
        setContent(next);
        const keepIds = new Set(
          next.heroVideos
            .map((v) => extractVideoBlobId(v.src))
            .filter((id): id is string => id !== null)
        );
        void pruneUnusedVideoBlobs(keepIds);
      }
      return {
        ...result,
        syncedToCloud: false,
      };
    },
    []
  );

  const handleResetContent = useCallback(async (staffPassphrase: string) => {
    if (isSupabaseConfigured) {
      const cloudResult = await resetLiveSiteContent(staffPassphrase);
      if (!cloudResult.ok) {
        return {
          ok: false,
          error: cloudResult.error,
          needsPassphrase: cloudResult.needsPassphrase,
          syncedToCloud: false,
        };
      }
      contentUpdatedAtRef.current = cloudResult.updatedAt ?? new Date().toISOString();
    }
    clearEditableContent();
    void clearAllVideoBlobs();
    setContent(getDefaultEditableContent());
    return {
      ok: true,
      syncedToCloud: isSupabaseConfigured,
    };
  }, []);

  const handlePlayClick = useCallback(() => {
    const robloxLink = communityLinks.find((link) => link.id === 'roblox');
    if (robloxLink && isConfiguredExternalUrl(robloxLink.url)) {
      window.open(robloxLink.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (robloxLink) {
      setPendingLink(robloxLink);
    }
  }, [communityLinks]);

  const handlePrevImage = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : wrapIndex(prev, -1, content.gallery.length)
    );
  }, [content.gallery.length]);

  const handleNextImage = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : wrapIndex(prev, 1, content.gallery.length)
    );
  }, [content.gallery.length]);

  const safeLightboxIndex =
    lightboxIndex !== null && lightboxIndex < content.gallery.length ? lightboxIndex : null;

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F1F4F7]">
      <Navbar
        siteTitle={content.siteTitle}
        robloxUrl={content.robloxUrl || null}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onPlayClick={handlePlayClick}
        onAdminTrigger={() => setAdminOpen(true)}
        t={t.nav}
      />

      <main>
        <HeroVideoSection
          siteTitle={content.siteTitle}
          subtitle={locale === 'en' ? content.subtitle : t.hero.subtitle}
          tagline={locale === 'en' ? content.tagline : t.hero.tagline}
          robloxUrl={content.robloxUrl || null}
          videos={content.heroVideos}
          onPlayClick={handlePlayClick}
          t={t.hero}
        />
        <GallerySection items={content.gallery} onOpenImage={setLightboxIndex} t={t.gallery} />
        <DeerCrossingHorizon
          discovered={discoveredEggs.includes('stag')}
          onDiscover={handleDiscoverEgg}
          locale={locale === 'es' ? 'es' : 'en'}
        />
        <AboutSection t={t.about} />
        <EquipmentSection
          items={content.equipment}
          onSelectEquipment={setSelectedEquipment}
          t={t.equipment}
        />
        <DistantDistressHorizon
          discovered={discoveredEggs.includes('flare')}
          onDiscover={handleDiscoverEgg}
          locale={locale === 'es' ? 'es' : 'en'}
        />
        <NewsSection entries={content.news} onSelectNews={setSelectedNews} t={t.news} />
        <CommunitySection
          links={communityLinks}
          approvalNotice={content.approvalNotice}
          onPendingLink={setPendingLink}
          t={t.community}
        />
        <CommunityHubSection
          configured={isSupabaseConfigured}
          communities={hubCommunities}
          loading={hubLoading}
          error={hubError}
          selectedCategory={hubCategory}
          selectedLanguage={hubLanguage}
          searchQuery={hubSearch}
          onCategoryChange={setHubCategory}
          onLanguageChange={setHubLanguage}
          onSearchChange={setHubSearch}
          onRetry={() => void fetchHubCommunities(hubCategory, hubLanguage, hubSearch)}
          onOpenSubmit={() => setSubmitModalOpen(true)}
          onOpenOwnership={setOwnershipTarget}
          t={t.hub}
        />
        <RidgeBeaconHorizon
          discovered={discoveredEggs.includes('beacon')}
          onDiscover={handleDiscoverEgg}
          locale={locale === 'es' ? 'es' : 'en'}
        />
      </main>

      <Footer
        siteTitle={content.siteTitle}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onOpenNewYear={() => setNewYearOpen(true)}
        navT={t.nav}
        t={t.footer}
      />

      {/* Fullscreen Lightbox for field screenshots */}
      <LightboxModal
        items={content.gallery}
        activeIndex={safeLightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />

      {/* Equipment Detail Modal */}
      <InfoModal
        isOpen={selectedEquipment !== null}
        title={selectedEquipment?.title ?? ''}
        kicker={
          selectedEquipment
            ? `${selectedEquipment.slotCode} · ${selectedEquipment.category}`
            : undefined
        }
        onClose={() => setSelectedEquipment(null)}
      >
        {selectedEquipment && (
          <div className="space-y-6">
            {selectedEquipment.imageSrc ? (
              <figure className="overflow-hidden border border-[#F1F4F7]/12 bg-[#0B0D10]">
                <img
                  src={selectedEquipment.imageSrc}
                  alt={selectedEquipment.imageAlt}
                  referrerPolicy="no-referrer"
                  className="max-h-[340px] w-full object-cover object-center"
                />
                <figcaption className="border-t border-[#F1F4F7]/8 px-4 py-2 text-xs text-[#9AA5B1]">
                  {selectedEquipment.imageNote}
                </figcaption>
              </figure>
            ) : (
              <ImagePlaceholder
                label={selectedEquipment.imageNote}
                sublabel="Photo coming soon"
                aspectClass="aspect-[16/9]"
              />
            )}

            <p className="text-base leading-relaxed text-[#CFD6DF]">
              {selectedEquipment.description}
            </p>

            <div className="border-t border-[#F1F4F7]/10 pt-4">
              <p className="mb-3 font-mono text-xs tracking-[0.08em] text-[#9AA5B1] uppercase">
                Details ({selectedEquipment.priceLabel})
              </p>
              <ul className="space-y-2 text-sm text-[#9AA5B1]">
                {selectedEquipment.details.map((line) => (
                  <li key={line} className="border-b border-[#F1F4F7]/6 pb-2">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </InfoModal>

      {/* News Reader Modal */}
      <InfoModal
        isOpen={selectedNews !== null}
        title={selectedNews?.title ?? ''}
        kicker={
          selectedNews ? `${selectedNews.category} · ${selectedNews.dateLabel}` : undefined
        }
        onClose={() => setSelectedNews(null)}
      >
        {selectedNews && (
          <div className="space-y-6">
            {selectedNews.imageSrc ? (
              <div className="overflow-hidden border border-[#F1F4F7]/12 bg-[#0B0D10]">
                <img
                  src={selectedNews.imageSrc}
                  alt={selectedNews.imageAlt}
                  referrerPolicy="no-referrer"
                  className="max-h-[320px] w-full object-cover object-center"
                />
              </div>
            ) : (
              <ImagePlaceholder
                label={selectedNews.imageNeededLabel}
                sublabel="Photo coming soon"
                aspectClass="aspect-[16/9]"
              />
            )}

            <div className="space-y-4 text-base leading-relaxed text-[#CFD6DF]">
              {selectedNews.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        )}
      </InfoModal>

      {/* Unconfigured Link Notice Modal */}
      <InfoModal
        isOpen={pendingLink !== null}
        title={pendingLink?.title ?? ''}
        kicker={t.common.linkComingSoon}
        onClose={() => setPendingLink(null)}
      >
        {pendingLink && (
          <div className="space-y-5">
            <p className="text-base leading-relaxed text-[#CFD6DF]">
              {formatText(t.common.linkUnavailable, { title: pendingLink.title })}
            </p>
            <button
              type="button"
              onClick={() => setPendingLink(null)}
              className="inline-flex min-h-[42px] items-center justify-center bg-[#E8561A] px-6 py-2 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        )}
      </InfoModal>

      {/* Discovery toast for wilderness easter eggs */}
      <DiscoveryToast
        message={toastMessage}
        foundCount={discoveredEggs.length}
        totalCount={3}
        locale={locale === 'es' ? 'es' : 'en'}
      />

      {/* Secret Staff Admin Panel (3 rapid taps on logo/title, or Ctrl+Alt+A / Cmd+Option+A / Ctrl+Shift+.) */}
      <AdminPanel
        isOpen={adminOpen}
        isUnlocked={adminUnlocked}
        content={content}
        onClose={() => setAdminOpen(false)}
        onUnlock={handleUnlockAdmin}
        onLock={handleLockAdmin}
        onSave={handleSaveContent}
        onReset={handleResetContent}
        onFactionsChanged={() => void fetchHubCommunities(hubCategory, hubLanguage, hubSearch)}
      />

      {/* Community Hub Modals */}
      <CommunitySubmitModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onSubmitted={() => void fetchHubCommunities(hubCategory, hubLanguage, hubSearch)}
        t={t.submitModal}
      />

      <CommunityOwnershipModal
        community={ownershipTarget}
        onClose={() => setOwnershipTarget(null)}
      />

      {/* Midnight Worldwide New Year Alpine Waterfall Cinematic */}
      <NewYearCinematic
        isOpen={newYearOpen}
        onClose={handleCloseNewYear}
        kicker={t.newYear.kicker}
        headline={t.newYear.headline}
        subtext={t.newYear.subtext}
        closeLabel={t.newYear.close}
        editionLabel={t.newYear.replayHint}
      />
    </div>
  );
}
