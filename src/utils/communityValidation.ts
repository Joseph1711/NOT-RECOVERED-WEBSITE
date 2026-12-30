export const COMMUNITY_CATEGORIES = [
  'Roleplay',
  'Military',
  'Rescue',
  'Survival',
  'Events',
  'Content',
  'Other',
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number];
export type CommunityStatus = 'pending' | 'approved' | 'rejected';

export interface PublicCommunity {
  id: number;
  name: string;
  description: string;
  category: CommunityCategory;
  logoDataUrl: string | null;
  discordUrl: string;
  robloxUrl: string | null;
  websiteUrl: string | null;
  socialUrl: string | null;
  ownerName: string;
  hasVerifiedOwner: boolean;
  isOwnedByCurrentUser?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityInput {
  name: string;
  description: string;
  category: string;
  logoDataUrl?: string | null;
  discordUrl: string;
  robloxUrl?: string | null;
  websiteUrl?: string | null;
  socialUrl?: string | null;
  ownerName: string;
}

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  error: string;
  fieldErrors: Record<string, string>;
}

const MAX_LOGO_BYTES = 450_000;
const ALLOWED_DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const DISCORD_HOSTS = new Set(['discord.gg', 'www.discord.gg', 'discord.com', 'www.discord.com', 'discordapp.com', 'www.discordapp.com']);

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeOptionalHttpsUrl(raw: string | null | undefined): {
  valid: boolean;
  value: string | null;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, value: null };
    }
    if (trimmed.length > 300) {
      return { valid: false, value: null };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: null };
  }
}

export function validateDiscordInviteUrl(raw: string | null | undefined): {
  valid: boolean;
  value: string;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { valid: false, value: '' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, value: '' };
    }
    const host = parsed.hostname.toLowerCase();
    if (!DISCORD_HOSTS.has(host)) {
      return { valid: false, value: '' };
    }
    const path = parsed.pathname;
    if (host.includes('discord.gg')) {
      if (path.length < 3 || path === '/') {
        return { valid: false, value: '' };
      }
    } else if (!path.toLowerCase().startsWith('/invite/') || path.length <= '/invite/'.length + 1) {
      return { valid: false, value: '' };
    }
    if (trimmed.length > 240) {
      return { valid: false, value: '' };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: '' };
  }
}

export function validateLogoSource(raw: string | null | undefined): {
  valid: boolean;
  value: string | null;
  error?: string;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  if (trimmed.startsWith('data:')) {
    if (!ALLOWED_DATA_IMAGE_RE.test(trimmed)) {
      return { valid: false, value: null, error: 'Unsupported image format. Use PNG, JPG, WebP, or GIF.' };
    }
    const approxBytes = Math.ceil(((trimmed.split(',')[1]?.length ?? 0) * 3) / 4);
    if (approxBytes > MAX_LOGO_BYTES) {
      return { valid: false, value: null, error: 'Image is too large. Please upload a smaller image (under 450 KB).' };
    }
    return { valid: true, value: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || trimmed.length > 400) {
      return { valid: false, value: null, error: 'Logo URL must start with https://.' };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: null, error: 'Please upload an image or enter a valid https:// URL.' };
  }
}

export function isValidCommunityCategory(raw: string): raw is CommunityCategory {
  return (COMMUNITY_CATEGORIES as readonly string[]).includes(raw);
}

export interface SanitizedCommunityData {
  name: string;
  description: string;
  category: CommunityCategory;
  logoDataUrl: string | null;
  discordUrl: string;
  robloxUrl: string | null;
  websiteUrl: string | null;
  socialUrl: string | null;
  ownerName: string;
}

export function validateCommunityInput(
  input: Partial<CommunityInput>
): ValidationResult<SanitizedCommunityData> | ValidationError {
  const fieldErrors: Record<string, string> = {};

  const name = (input.name ?? '').trim();
  if (name.length < 3 || name.length > 80) {
    fieldErrors.name = 'Community name must be between 3 and 80 characters.';
  }

  const description = (input.description ?? '').trim();
  if (description.length < 15 || description.length > 500) {
    fieldErrors.description = 'Description must be between 15 and 500 characters.';
  }

  const category = (input.category ?? '').trim();
  if (!isValidCommunityCategory(category)) {
    fieldErrors.category = 'Please choose a valid category.';
  }

  const ownerName = (input.ownerName ?? '').trim();
  if (ownerName.length < 2 || ownerName.length > 60) {
    fieldErrors.ownerName = 'Owner name must be between 2 and 60 characters.';
  }

  const discord = validateDiscordInviteUrl(input.discordUrl);
  if (!discord.valid) {
    fieldErrors.discordUrl = 'Enter a valid https://discord.gg/... or https://discord.com/invite/... link.';
  }

  const roblox = normalizeOptionalHttpsUrl(input.robloxUrl);
  if (!roblox.valid) {
    fieldErrors.robloxUrl = 'Roblox link must start with https://.';
  }

  const website = normalizeOptionalHttpsUrl(input.websiteUrl);
  if (!website.valid) {
    fieldErrors.websiteUrl = 'Website link must start with https://.';
  }

  const social = normalizeOptionalHttpsUrl(input.socialUrl);
  if (!social.valid) {
    fieldErrors.socialUrl = 'Social link must start with https://.';
  }

  const logo = validateLogoSource(input.logoDataUrl);
  if (!logo.valid) {
    fieldErrors.logoDataUrl = logo.error ?? 'Invalid logo image.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0] ?? 'Please check the highlighted fields.',
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      name,
      description,
      category: category as CommunityCategory,
      logoDataUrl: logo.value,
      discordUrl: discord.value,
      robloxUrl: roblox.value,
      websiteUrl: website.value,
      socialUrl: social.value,
      ownerName,
    },
  };
}

export function validateOwnershipRequestInput(input: {
  requesterName?: string;
  proofNote?: string;
}): ValidationResult<{ requesterName: string; proofNote: string }> | ValidationError {
  const fieldErrors: Record<string, string> = {};
  const requesterName = (input.requesterName ?? '').trim();
  const proofNote = (input.proofNote ?? '').trim();

  if (requesterName.length < 2 || requesterName.length > 60) {
    fieldErrors.requesterName = 'Your name or handle must be between 2 and 60 characters.';
  }
  if (proofNote.length < 15 || proofNote.length > 600) {
    fieldErrors.proofNote = 'Please provide at least 15 characters explaining how we can verify your ownership.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0] ?? 'Please check the highlighted fields.',
      fieldErrors,
    };
  }
  return { ok: true, data: { requesterName, proofNote } };
}
