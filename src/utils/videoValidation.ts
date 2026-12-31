export const IDB_VIDEO_PREFIX = 'idb://';
export const MAX_VIDEO_FILE_BYTES = 250 * 1024 * 1024; // 250 MB local browser limit

export const ALLOWED_VIDEO_EXTENSIONS = [
  '.mp4',
  '.mov',
  '.m4v',
  '.webm',
  '.ogv',
  '.ogg',
  '.mkv',
  '.avi',
  '.wmv',
  '.flv',
  '.3gp',
] as const;

export const VIDEO_FILE_ACCEPT = `video/*,${ALLOWED_VIDEO_EXTENSIONS.join(',')}`;

export function isIndexedDbVideoSrc(src: string | undefined | null): boolean {
  return typeof src === 'string' && src.startsWith(IDB_VIDEO_PREFIX);
}

export function makeIndexedDbVideoSrc(id: string): string {
  return `${IDB_VIDEO_PREFIX}${id}`;
}

export function extractVideoBlobId(src: string): string | null {
  if (!isIndexedDbVideoSrc(src)) {
    return null;
  }
  const id = src.slice(IDB_VIDEO_PREFIX.length).trim();
  return id.length > 0 ? id : null;
}

export function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) return '';
  return fileName.slice(idx).toLowerCase();
}

export function stripFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  const base = idx > 0 ? fileName.slice(0, idx) : fileName;
  return base.replace(/[_-]+/g, ' ').trim();
}

export function inferVideoMimeType(fileName: string, reportedType = ''): string {
  const trimmedType = reportedType.trim().toLowerCase();
  if (trimmedType.startsWith('video/')) {
    return trimmedType;
  }
  switch (getFileExtension(fileName)) {
    case '.mp4':
    case '.m4v':
      return 'video/mp4';
    case '.mov':
      return 'video/quicktime';
    case '.webm':
      return 'video/webm';
    case '.ogv':
    case '.ogg':
      return 'video/ogg';
    case '.mkv':
      return 'video/x-matroska';
    case '.avi':
      return 'video/x-msvideo';
    case '.wmv':
      return 'video/x-ms-wmv';
    case '.3gp':
      return 'video/3gpp';
    default:
      return 'video/mp4';
  }
}

export interface VideoFileLike {
  name: string;
  size: number;
  type: string;
}

export type VideoValidationResult =
  | { ok: true; mimeType: string; suggestedTitle: string; formatNote?: string }
  | { ok: false; error: string };

export function validateVideoFile(
  file: VideoFileLike,
  maxBytes: number = MAX_VIDEO_FILE_BYTES
): VideoValidationResult {
  const ext = getFileExtension(file.name);
  const typeLower = (file.type || '').trim().toLowerCase();
  const isVideoMime = typeLower.startsWith('video/');
  const isAllowedExt = (ALLOWED_VIDEO_EXTENSIONS as readonly string[]).includes(ext);

  if (!isVideoMime && !isAllowedExt) {
    return {
      ok: false,
      error:
        'Please select a video file (.mp4, .mov, .webm, .m4v, .mkv, .avi, or another video format).',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: 'This video file appears to be empty.',
    };
  }

  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `Video is too large (${formatVideoSize(file.size)}). Maximum allowed size is ${formatVideoSize(maxBytes)}.`,
    };
  }

  const mimeType = inferVideoMimeType(file.name, file.type);
  const suggestedTitle = stripFileExtension(file.name) || 'Uploaded Video';

  let formatNote: string | undefined;
  if (ext === '.mkv' || ext === '.avi' || ext === '.wmv' || ext === '.flv') {
    formatNote =
      'Note: Some browsers cannot play this format directly. MP4 (H.264) or WebM works best everywhere.';
  } else if (ext === '.mov') {
    formatNote =
      'MOV uploaded! Plays smoothly in Safari and H.264-compatible Chrome. If a browser shows a black frame, export it as MP4 (H.264).';
  }

  return { ok: true, mimeType, suggestedTitle, formatNote };
}

export function formatVideoSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 MB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

export function isValidRemoteOrLocalVideoUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (isIndexedDbVideoSrc(trimmed)) return extractVideoBlobId(trimmed) !== null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
