import { supabase } from './supabase';
import type {
  CommunityCategory,
  CommunityLanguage,
  CommunityStatus,
  PublicCommunity,
  SanitizedCommunityData,
} from '../utils/communityValidation';

export interface StaffCommunityRow {
  id: number;
  name: string;
  description: string;
  category: string;
  language: string;
  logoDataUrl: string | null;
  discordUrl: string;
  robloxUrl: string | null;
  websiteUrl: string | null;
  socialUrl: string | null;
  ownerName: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
}

export interface StaffOwnershipRequestRow {
  id: number;
  communityId: number;
  communityName: string;
  requesterName: string;
  proofNote: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
}

export interface StaffHubData {
  communities: StaffCommunityRow[];
  ownershipRequests: StaffOwnershipRequestRow[];
}

function getClient() {
  if (!supabase) {
    throw new Error('Community Hub is not connected to Supabase yet.');
  }
  return supabase;
}

const LAST_SUBMIT_KEY = 'nr-community-last-submit-at';
const SUBMIT_COOLDOWN_MS = 20_000;

export function checkClientSubmitCooldown(): { allowed: boolean; waitSeconds: number } {
  try {
    const raw = window.localStorage.getItem(LAST_SUBMIT_KEY);
    if (!raw) return { allowed: true, waitSeconds: 0 };
    const elapsed = Date.now() - Number(raw);
    if (elapsed >= SUBMIT_COOLDOWN_MS) return { allowed: true, waitSeconds: 0 };
    return { allowed: false, waitSeconds: Math.ceil((SUBMIT_COOLDOWN_MS - elapsed) / 1000) };
  } catch {
    return { allowed: true, waitSeconds: 0 };
  }
}

export function markClientSubmitTime(): void {
  try {
    window.localStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
  } catch {
    // Ignore storage restrictions
  }
}

function mapPublicCommunity(row: Record<string, unknown>): PublicCommunity {
  return {
    id: Number(row.id),
    name: String(row.name ?? 'Community Faction'),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'Other') as CommunityCategory,
    language: String(row.language ?? 'English') as CommunityLanguage,
    logoDataUrl: (row.logo_data_url as string | null) ?? null,
    discordUrl: String(row.discord_url ?? ''),
    robloxUrl: (row.roblox_url as string | null) ?? null,
    websiteUrl: (row.website_url as string | null) ?? null,
    socialUrl: (row.social_url as string | null) ?? null,
    ownerName: String(row.owner_name ?? ''),
    hasVerifiedOwner: false,
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function fetchApprovedCommunities(options: {
  category?: 'All' | CommunityCategory;
  language?: 'All' | CommunityLanguage;
  query?: string;
}): Promise<PublicCommunity[]> {
  const client = getClient();
  let req = client
    .from('communities')
    .select(
      'id, name, description, category, language, logo_data_url, discord_url, roblox_url, website_url, social_url, owner_name, created_at, updated_at'
    )
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(100);

  if (options.category && options.category !== 'All') {
    req = req.eq('category', options.category);
  }
  if (options.language && options.language !== 'All') {
    req = req.eq('language', options.language);
  }

  const { data, error } = await req;
  if (error) {
    if (error.code === '42501') {
      throw new Error('Database permissions are not enabled yet. Run the GRANT SQL in Supabase SQL Editor.');
    }
    throw new Error('Could not load approved communities. Please try again.');
  }

  const rows = ((data ?? []) as Array<Record<string, unknown>>).map(mapPublicCommunity);

  const q = (options.query ?? '').trim().toLowerCase();
  if (!q) {
    return rows;
  }
  return rows.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.ownerName.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.language.toLowerCase().includes(q)
  );
}

export async function submitCommunityListing(data: SanitizedCommunityData): Promise<void> {
  const client = getClient();
  const { error } = await client.from('communities').insert({
    name: data.name,
    description: data.description,
    category: data.category,
    language: data.language,
    logo_data_url: data.logoDataUrl,
    discord_url: data.discordUrl,
    roblox_url: data.robloxUrl,
    website_url: data.websiteUrl,
    social_url: data.socialUrl,
    owner_name: data.ownerName,
    status: 'pending',
    review_note: null,
  });

  if (error) {
    if (error.code === '42501') {
      throw new Error(
        'Database permission denied (42501). Run the GRANT SQL command in Supabase SQL Editor and try again.'
      );
    }
    if (error.code === '23514') {
      throw new Error('Please check your Discord invite link and optional fields, then try again.');
    }
    throw new Error('Could not submit your faction right now. Please try again in a moment.');
  }
  markClientSubmitTime();
}

export async function submitOwnershipRequest(input: {
  communityId: number;
  requesterName: string;
  proofNote: string;
}): Promise<void> {
  const client = getClient();
  const { error } = await client.from('ownership_requests').insert({
    community_id: input.communityId,
    requester_name: input.requesterName,
    proof_note: input.proofNote,
    status: 'pending',
  });
  if (error) {
    if (error.code === '42501') {
      throw new Error(
        'Database permission denied (42501). Run the GRANT SQL command in Supabase SQL Editor and try again.'
      );
    }
    throw new Error('Could not submit your request. Please try again.');
  }
  markClientSubmitTime();
}

function formatRpcError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid staff passphrase')) {
    return 'Incorrect database staff passphrase. Make sure it matches what you set in supabase/schema.sql.';
  }
  if (lower.includes('could not find the function') || lower.includes('404')) {
    return 'Moderation functions are not installed yet. Run the updated supabase/schema.sql in Supabase SQL Editor.';
  }
  return 'Could not reach the moderation queue right now.';
}

export async function fetchStaffFactions(passphrase: string): Promise<StaffHubData> {
  const client = getClient();
  const { data, error } = await client.rpc('staff_list_community_hub', {
    p_passphrase: passphrase,
  });
  if (error) {
    throw new Error(formatRpcError(error.message));
  }
  const payload = (data ?? {}) as {
    communities?: Array<Record<string, unknown>>;
    ownership_requests?: Array<Record<string, unknown>>;
  };

  return {
    communities: (payload.communities ?? []).map((row) => ({
      id: Number(row.id),
      name: String(row.name ?? 'Community Faction'),
      description: String(row.description ?? ''),
      category: String(row.category ?? 'Other'),
      language: String(row.language ?? 'English'),
      logoDataUrl: (row.logo_data_url as string | null) ?? null,
      discordUrl: String(row.discord_url ?? ''),
      robloxUrl: (row.roblox_url as string | null) ?? null,
      websiteUrl: (row.website_url as string | null) ?? null,
      socialUrl: (row.social_url as string | null) ?? null,
      ownerName: String(row.owner_name ?? ''),
      status: String(row.status ?? 'pending'),
      reviewNote: (row.review_note as string | null) ?? null,
      createdAt: String(row.created_at ?? ''),
    })),
    ownershipRequests: (payload.ownership_requests ?? []).map((row) => ({
      id: Number(row.id),
      communityId: Number(row.community_id),
      communityName: String(row.community_name ?? 'Community Faction'),
      requesterName: String(row.requester_name ?? ''),
      proofNote: String(row.proof_note ?? ''),
      status: String(row.status ?? 'pending'),
      reviewNote: (row.review_note as string | null) ?? null,
      createdAt: String(row.created_at ?? ''),
    })),
  };
}

export async function staffUpdateFactionStatus(
  passphrase: string,
  id: number,
  status: CommunityStatus,
  reviewNote?: string
): Promise<void> {
  const client = getClient();
  const { error } = await client.rpc('staff_update_community_status', {
    p_passphrase: passphrase,
    p_id: id,
    p_status: status,
    p_review_note: (reviewNote ?? '').trim() || null,
  });
  if (error) {
    throw new Error(formatRpcError(error.message));
  }
}

export async function staffDeleteFaction(passphrase: string, id: number): Promise<void> {
  const client = getClient();
  const { error } = await client.rpc('staff_delete_community', {
    p_passphrase: passphrase,
    p_id: id,
  });
  if (error) {
    throw new Error(formatRpcError(error.message));
  }
}

export async function staffReviewRequest(
  passphrase: string,
  id: number,
  status: CommunityStatus,
  reviewNote?: string
): Promise<void> {
  const client = getClient();
  const { error } = await client.rpc('staff_review_ownership_request', {
    p_passphrase: passphrase,
    p_id: id,
    p_status: status,
    p_review_note: (reviewNote ?? '').trim() || null,
  });
  if (error) {
    throw new Error(formatRpcError(error.message));
  }
}
