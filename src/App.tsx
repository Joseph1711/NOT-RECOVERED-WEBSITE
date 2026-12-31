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
import type { CommunityCategory, PublicCommunity } from './utils/communityValidation';
import { CommunityHubSection } from './components/CommunityHubSection';
import { CommunitySubmitModal } from './components/CommunitySubmitModal';
import { CommunityOwnershipModal } from './components/CommunityOwnershipModal';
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

export default function App() {
  const sectionIds = useMemo(() => NAV_ITEMS.map((item) => item.id), []);
  const activeSection = useActiveSection(sectionIds);
  const scrollProgress = useScrollProgress();

  const [content, setContent] = useState<EditableContentState>(() => loadEditableContent());
  const communityLinks = useMemo(() => resolveCommunityLinks(content), [content]);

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
  const [hubSearch, setHubSearch] = useState('');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [ownershipTarget, setOwnershipTarget] = useState<PublicCommunity | null>(null);

  const fetchHubCommunities = useCallback(
    async (
      category: 'All' | CommunityCategory = hubCategory,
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
        const rows = await fetchApprovedCommunities({ category, query });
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
    [hubCategory, hubSearch]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const timer = window.setTimeout(() => {
      void fetchHubCommunities(hubCategory, hubSearch);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [hubCategory, hubSearch, fetchHubCommunities]);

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

  const handleSaveContent = useCallback((next: EditableContentState) => {
    const result = saveEditableContent(next);
    if (result.ok) {
      setContent(next);
    }
    return result;
  }, []);

  const handleResetContent = useCallback(() => {
    clearEditableContent();
    setContent(getDefaultEditableContent());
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
        onPlayClick={handlePlayClick}
        onAdminTrigger={() => setAdminOpen(true)}
      />

      <main>
        <HeroVideoSection
          siteTitle={content.siteTitle}
          subtitle={content.subtitle}
          tagline={content.tagline}
          robloxUrl={content.robloxUrl || null}
          onPlayClick={handlePlayClick}
        />
        <GallerySection items={content.gallery} onOpenImage={setLightboxIndex} />
        <DeerCrossingHorizon
          discovered={discoveredEggs.includes('stag')}
          onDiscover={handleDiscoverEgg}
        />
        <AboutSection />
        <EquipmentSection
          items={content.equipment}
          onSelectEquipment={setSelectedEquipment}
        />
        <DistantDistressHorizon
          discovered={discoveredEggs.includes('flare')}
          onDiscover={handleDiscoverEgg}
        />
        <NewsSection entries={content.news} onSelectNews={setSelectedNews} />
        <CommunitySection
          links={communityLinks}
          approvalNotice={content.approvalNotice}
          onPendingLink={setPendingLink}
        />
        <CommunityHubSection
          configured={isSupabaseConfigured}
          communities={hubCommunities}
          loading={hubLoading}
          error={hubError}
          selectedCategory={hubCategory}
          searchQuery={hubSearch}
          onCategoryChange={setHubCategory}
          onSearchChange={setHubSearch}
          onRetry={() => void fetchHubCommunities(hubCategory, hubSearch)}
          onOpenSubmit={() => setSubmitModalOpen(true)}
          onOpenOwnership={setOwnershipTarget}
        />
        <RidgeBeaconHorizon
          discovered={discoveredEggs.includes('beacon')}
          onDiscover={handleDiscoverEgg}
        />
      </main>

      <Footer siteTitle={content.siteTitle} />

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
        kicker="Link Coming Soon"
        onClose={() => setPendingLink(null)}
      >
        {pendingLink && (
          <div className="space-y-5">
            <p className="text-base leading-relaxed text-[#CFD6DF]">
              The official link for{' '}
              <strong className="font-semibold text-[#F1F4F7]">{pendingLink.title}</strong> is not
              available yet.
            </p>
            <button
              type="button"
              onClick={() => setPendingLink(null)}
              className="inline-flex min-h-[42px] items-center justify-center bg-[#E8561A] px-6 py-2 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </InfoModal>

      {/* Discovery toast for wilderness easter eggs */}
      <DiscoveryToast
        message={toastMessage}
        foundCount={discoveredEggs.length}
        totalCount={3}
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
        onFactionsChanged={() => void fetchHubCommunities(hubCategory, hubSearch)}
      />

      {/* Community Hub Modals */}
      <CommunitySubmitModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onSubmitted={() => void fetchHubCommunities(hubCategory, hubSearch)}
      />

      <CommunityOwnershipModal
        community={ownershipTarget}
        onClose={() => setOwnershipTarget(null)}
      />
    </div>
  );
}
