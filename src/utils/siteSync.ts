import type { EditableContentState, HeroVideoItem } from './contentStore';
import { isIndexedDbVideoSrc } from './videoValidation';

export function isSafeMediaOrLinkUrl(raw: string | null | undefined): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeExternalHref(raw: string | null | undefined): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Strips browser-local IndexedDB video references (`idb://...`) before saving
 * to Supabase so other visitors never receive broken local pointers.
 */
export function prepareContentForCloudSave(content: EditableContentState): {
  cloudContent: EditableContentState;
  skippedLocalVideoCount: number;
} {
  const syncedVideos: HeroVideoItem[] = [];
  let skippedLocalVideoCount = 0;

  for (const video of content.heroVideos) {
    if (isIndexedDbVideoSrc(video.src)) {
      skippedLocalVideoCount += 1;
      continue;
    }
    syncedVideos.push({
      ...video,
      posterSrc: isSafeMediaOrLinkUrl(video.posterSrc) ? video.posterSrc : undefined,
    });
  }

  const cloudContent: EditableContentState = {
    siteTitle: content.siteTitle.trim() || 'NOT RECOVERED',
    subtitle: content.subtitle.trim(),
    tagline: content.tagline.trim(),
    approvalNotice: content.approvalNotice.trim(),
    robloxUrl: isSafeExternalHref(content.robloxUrl) ? content.robloxUrl.trim() : '',
    discordUrl: isSafeExternalHref(content.discordUrl) ? content.discordUrl.trim() : '',
    heroVideos: syncedVideos,
    gallery: content.gallery.map((item) => ({
      ...item,
      src: isSafeMediaOrLinkUrl(item.src) ? item.src : '',
    })),
    equipment: content.equipment.map((item) => ({
      ...item,
      details: Array.isArray(item.details) ? [...item.details] : [],
      imageSrc: isSafeMediaOrLinkUrl(item.imageSrc) ? item.imageSrc : null,
    })),
    news: content.news.map((entry) => ({
      ...entry,
      body: Array.isArray(entry.body) ? [...entry.body] : [],
      imageSrc: isSafeMediaOrLinkUrl(entry.imageSrc) ? entry.imageSrc : null,
    })),
  };

  return { cloudContent, skippedLocalVideoCount };
}

/**
 * Returns true if an incoming remote timestamp is strictly newer than
 * the currently applied content timestamp, preventing out-of-order overwrites
 * and redundant self-echo re-renders.
 */
export function shouldApplyRemoteTimestamp(
  currentUpdatedAt: string | null,
  incomingUpdatedAt: string | null
): boolean {
  if (!incomingUpdatedAt) return false;
  if (!currentUpdatedAt) return true;
  const currentMs = Date.parse(currentUpdatedAt);
  const incomingMs = Date.parse(incomingUpdatedAt);
  if (Number.isNaN(incomingMs)) return false;
  if (Number.isNaN(currentMs)) return true;
  return incomingMs > currentMs;
}

const SITE_MEDIA_MARKER = '/storage/v1/object/public/site-media/';

export function isSiteMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.includes(SITE_MEDIA_MARKER);
}

export function extractSiteMediaPath(url: string | null | undefined): string | null {
  if (!url) return null;
  const idx = url.indexOf(SITE_MEDIA_MARKER);
  if (idx === -1) return null;
  const rawPath = url.slice(idx + SITE_MEDIA_MARKER.length).split('?')[0] ?? '';
  if (!/^(videos|images)\/[a-f0-9]{32}\.[a-z0-9]{2,4}$/.test(rawPath)) {
    return null;
  }
  return rawPath;
}

export function normalizeMediaExtension(fileName: string, kind: 'video' | 'image'): string {
  const dotIdx = fileName.lastIndexOf('.');
  const raw = dotIdx >= 0 ? fileName.slice(dotIdx + 1).toLowerCase() : '';
  if (kind === 'video') {
    const allowed = ['mp4', 'mov', 'webm', 'm4v', 'mkv', 'avi', 'ogv', 'ogg', '3gp', 'wmv', 'flv'];
    return allowed.includes(raw) ? raw : 'mp4';
  }
  const allowed = ['png', 'jpg', 'jpeg', 'webp', 'gif'];
  return allowed.includes(raw) ? raw : 'webp';
}

