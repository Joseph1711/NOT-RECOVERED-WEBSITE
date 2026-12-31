import {
  COMMUNITY_LINKS,
  EQUIPMENT_ITEMS,
  GALLERY_MEDIA,
  NEWS_ENTRIES,
  SITE_CONFIG,
  type CommunityLink,
  type EquipmentItem,
  type MediaAsset,
  type NewsEntry,
} from '../data/siteContent';

export interface HeroVideoItem {
  id: string;
  label: string;
  src: string;
  fallbackSrc?: string;
  posterSrc?: string;
  mimeType?: string;
  fileName?: string;
  fileSize?: number;
}

export interface EditableContentState {
  siteTitle: string;
  subtitle: string;
  tagline: string;
  approvalNotice: string;
  robloxUrl: string;
  discordUrl: string;
  heroVideos: HeroVideoItem[];
  gallery: MediaAsset[];
  equipment: EquipmentItem[];
  news: NewsEntry[];
}

export const CONTENT_STORAGE_KEY = 'not-recovered-content-v2';

export function getDefaultHeroVideos(): HeroVideoItem[] {
  return [
    {
      id: 'default-trailer',
      label: SITE_CONFIG.heroVideo.label,
      src: SITE_CONFIG.heroVideo.mp4Src,
      fallbackSrc: SITE_CONFIG.heroVideo.movFallbackSrc,
      posterSrc: SITE_CONFIG.heroVideo.posterSrc,
    },
  ];
}

export function getDefaultEditableContent(): EditableContentState {
  return {
    siteTitle: SITE_CONFIG.title,
    subtitle: SITE_CONFIG.subtitle,
    tagline: SITE_CONFIG.tagline,
    approvalNotice: SITE_CONFIG.approvalNotice,
    robloxUrl: SITE_CONFIG.robloxUrl ?? '',
    discordUrl: SITE_CONFIG.discordUrl ?? '',
    heroVideos: getDefaultHeroVideos(),
    gallery: GALLERY_MEDIA.map((item) => ({ ...item })),
    equipment: EQUIPMENT_ITEMS.map((item) => ({ ...item, details: [...item.details] })),
    news: NEWS_ENTRIES.map((entry) => ({ ...entry, body: [...entry.body] })),
  };
}

export function loadEditableContent(): EditableContentState {
  const defaults = getDefaultEditableContent();
  if (typeof window === 'undefined') {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<EditableContentState>;
    return mergeEditableContent(defaults, parsed);
  } catch {
    return defaults;
  }
}

export function mergeEditableContent(
  defaults: EditableContentState,
  overrides: Partial<EditableContentState>
): EditableContentState {
  return {
    siteTitle: typeof overrides.siteTitle === 'string' ? overrides.siteTitle : defaults.siteTitle,
    subtitle: typeof overrides.subtitle === 'string' ? overrides.subtitle : defaults.subtitle,
    tagline: typeof overrides.tagline === 'string' ? overrides.tagline : defaults.tagline,
    approvalNotice:
      typeof overrides.approvalNotice === 'string'
        ? overrides.approvalNotice
        : defaults.approvalNotice,
    robloxUrl: typeof overrides.robloxUrl === 'string' ? overrides.robloxUrl : defaults.robloxUrl,
    discordUrl:
      typeof overrides.discordUrl === 'string' ? overrides.discordUrl : defaults.discordUrl,
    heroVideos: Array.isArray(overrides.heroVideos) ? overrides.heroVideos : defaults.heroVideos,
    gallery: Array.isArray(overrides.gallery) ? overrides.gallery : defaults.gallery,
    equipment: Array.isArray(overrides.equipment) ? overrides.equipment : defaults.equipment,
    news: Array.isArray(overrides.news) ? overrides.news : defaults.news,
  };
}

export function saveEditableContent(content: EditableContentState): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full. Remove an uploaded image or video, or export JSON.',
    };
  }
}

export function clearEditableContent(): void {
  try {
    window.localStorage.removeItem(CONTENT_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

export function resolveCommunityLinks(content: EditableContentState): CommunityLink[] {
  return COMMUNITY_LINKS.map((link) => {
    if (link.id === 'roblox') {
      const trimmed = content.robloxUrl.trim();
      return {
        ...link,
        url: trimmed || null,
        subtitle: trimmed ? 'Official Roblox game page' : 'Link coming soon',
      };
    }
    const trimmed = content.discordUrl.trim();
    return {
      ...link,
      url: trimmed || null,
      subtitle: trimmed ? 'Official Discord invite' : 'Link coming soon',
    };
  });
}
