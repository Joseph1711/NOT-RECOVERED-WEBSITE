import {
  COMMUNITY_LINKS,
  EQUIPMENT_ITEMS,
  NEWS_ENTRIES,
  SITE_CONFIG,
  type CommunityLink,
  type EquipmentItem,
  type NewsEntry,
} from '../data/siteContent';

export interface EditableContentState {
  siteTitle: string;
  subtitle: string;
  tagline: string;
  approvalNotice: string;
  robloxUrl: string;
  discordUrl: string;
  equipment: EquipmentItem[];
  news: NewsEntry[];
}

export const CONTENT_STORAGE_KEY = 'not-recovered-content-v1';

export function getDefaultEditableContent(): EditableContentState {
  return {
    siteTitle: SITE_CONFIG.title,
    subtitle: SITE_CONFIG.subtitle,
    tagline: SITE_CONFIG.tagline,
    approvalNotice: SITE_CONFIG.approvalNotice,
    robloxUrl: SITE_CONFIG.robloxUrl ?? '',
    discordUrl: SITE_CONFIG.discordUrl ?? '',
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
    equipment: Array.isArray(overrides.equipment) ? overrides.equipment : defaults.equipment,
    news: Array.isArray(overrides.news) ? overrides.news : defaults.news,
  };
}

export function saveEditableContent(content: EditableContentState): void {
  try {
    window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Ignore storage quota or private-browsing restrictions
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
        subtitle: trimmed ? 'Official Roblox game page' : 'Official game page link pending',
      };
    }
    const trimmed = content.discordUrl.trim();
    return {
      ...link,
      url: trimmed || null,
      subtitle: trimmed ? 'Official Discord invite' : 'Official invite link pending',
    };
  });
}
