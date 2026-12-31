import { COMMUNITY_LANGUAGES, type CommunityLanguage } from './i18n';

export { COMMUNITY_LANGUAGES, type CommunityLanguage };

export const COMMUNITY_CATEGORIES = [
  'Roleplay',
  'Casual',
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
  language: CommunityLanguage;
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
  name?: string;
  description?: string;
  category?: string;
  language?: string;
  logoDataUrl?: string | null;
  discordUrl: string;
  robloxUrl?: string | null;
  websiteUrl?: string | null;
  socialUrl?: string | null;
  ownerName?: string;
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
const DISCORD_HOSTS = new Set([
  'discord.gg',
  'www.discord.gg',
  'discord.com',
  'www.discord.com',
  'discordapp.com',
  'www.discordapp.com',
]);

// Matches Discord's official unique username (2-32 lowercase chars, digits, _, .)
// or legacy format username#1234. Optional leading '@'.
const DISCORD_MODERN_USERNAME_RE = /^[a-z0-9_.]{2,32}$/;
const DISCORD_LEGACY_USERNAME_RE = /^[^@#:\s]{2,32}#[0-9]{4}$/;

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateDiscordUsername(raw: string | null | undefined): {
  valid: boolean;
  value: string;
  error?: string;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return {
      valid: false,
      value: '',
      error: 'Enter the owner’s full Discord username (e.g. @alpine_lead).',
    };
  }
  const withoutAt = trimmed.startsWith('@') ? trimmed.slice(1) : trimmed;
  if (/\s/.test(withoutAt)) {
    return {
      valid: false,
      value: '',
      error: 'Use the full Discord username without spaces (not a display name or Roblox name).',
    };
  }
  if (withoutAt.includes('..')) {
    return {
      valid: false,
      value: '',
      error: 'Discord usernames cannot contain consecutive periods (..).',
    };
  }
  if (DISCORD_LEGACY_USERNAME_RE.test(withoutAt)) {
    return { valid: true, value: withoutAt };
  }
  const lowered = withoutAt.toLowerCase();
  if (DISCORD_MODERN_USERNAME_RE.test(lowered)) {
    return { valid: true, value: `@${lowered}` };
  }
  return {
    valid: false,
    value: '',
    error: 'Use a valid full Discord username: 2–32 letters, numbers, underscores, or periods (e.g. @user.name).',
  };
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

export function validateLogoSource(
  raw: string | null | undefined,
  required = true
): {
  valid: boolean;
  value: string | null;
  error?: string;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    if (required) {
      return {
        valid: false,
        value: null,
        error: 'A faction logo or banner image is required.',
      };
    }
    return { valid: true, value: null };
  }
  if (trimmed.startsWith('data:')) {
    if (!ALLOWED_DATA_IMAGE_RE.test(trimmed)) {
      return {
        valid: false,
        value: null,
        error: 'Unsupported image format. Use PNG, JPG, WebP, or GIF.',
      };
    }
    const approxBytes = Math.ceil(((trimmed.split(',')[1]?.length ?? 0) * 3) / 4);
    if (approxBytes > MAX_LOGO_BYTES) {
      return {
        valid: false,
        value: null,
        error: 'Image is too large. Please upload a smaller image (under 450 KB).',
      };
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
    return {
      valid: false,
      value: null,
      error: 'Please upload an image or enter a valid https:// URL.',
    };
  }
}

export function isValidCommunityCategory(raw: string): raw is CommunityCategory {
  return (COMMUNITY_CATEGORIES as readonly string[]).includes(raw);
}

export function isValidCommunityLanguage(raw: string): raw is CommunityLanguage {
  return (COMMUNITY_LANGUAGES as readonly string[]).includes(raw);
}

export interface SanitizedCommunityData {
  name: string;
  description: string;
  category: CommunityCategory;
  language: CommunityLanguage;
  logoDataUrl: string;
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

  const discord = validateDiscordInviteUrl(input.discordUrl);
  if (!discord.valid) {
    fieldErrors.discordUrl =
      'Enter a valid https://discord.gg/... or https://discord.com/invite/... link.';
  }

  const rawName = (input.name ?? '').trim();
  if (rawName.length < 2 || rawName.length > 80) {
    fieldErrors.name = 'Faction name is required (2–80 characters).';
  }

  const description = (input.description ?? '').trim();
  if (description.length < 10 || description.length > 500) {
    fieldErrors.description = 'Description is required (10–500 characters).';
  }

  const rawCategory = (input.category ?? '').trim();
  if (!rawCategory || !isValidCommunityCategory(rawCategory)) {
    fieldErrors.category = 'Please choose a valid category.';
  }

  const rawLanguage = (input.language ?? '').trim();
  if (!rawLanguage || !isValidCommunityLanguage(rawLanguage)) {
    fieldErrors.language = 'Please select your faction’s primary language.';
  }

  const owner = validateDiscordUsername(input.ownerName);
  if (!owner.valid) {
    fieldErrors.ownerName = owner.error ?? 'Enter a valid full Discord username.';
  }

  const logo = validateLogoSource(input.logoDataUrl, true);
  if (!logo.valid || !logo.value) {
    fieldErrors.logoDataUrl = logo.error ?? 'A faction logo or banner image is required.';
  }

  // Optional extra links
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
      name: rawName,
      description,
      category: rawCategory as CommunityCategory,
      language: rawLanguage as CommunityLanguage,
      logoDataUrl: logo.value!,
      discordUrl: discord.value,
      robloxUrl: roblox.value,
      websiteUrl: website.value,
      socialUrl: social.value,
      ownerName: owner.value,
    },
  };
}

export function validateOwnershipRequestInput(input: {
  requesterName?: string;
  proofNote?: string;
}): ValidationResult<{ requesterName: string; proofNote: string }> | ValidationError {
  const fieldErrors: Record<string, string> = {};
  const requester = validateDiscordUsername(input.requesterName);
  const proofNote = (input.proofNote ?? '').trim();

  if (!requester.valid) {
    fieldErrors.requesterName = requester.error ?? 'Enter a valid full Discord username.';
  }
  if (proofNote.length < 15 || proofNote.length > 600) {
    fieldErrors.proofNote =
      'Please provide at least 15 characters explaining how we can verify your ownership.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0] ?? 'Please check the highlighted fields.',
      fieldErrors,
    };
  }
  return { ok: true, data: { requesterName: requester.value, proofNote } };
}
