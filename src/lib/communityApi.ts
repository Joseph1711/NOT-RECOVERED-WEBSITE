import { supabase } from './supabase';
import type {
  CommunityCategory,
  PublicCommunity,
  SanitizedCommunityData,
} from '../utils/communityValidation';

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
    name: String(row.name ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'Other') as CommunityCategory,
    logoDataUrl: (row.logo_data_url as string | null) ?? null,
    discordUrl: String(row.discord_url ?? ''),
    robloxUrl: (row.roblox_url as string | null) ?? null,
    websiteUrl: (row.website_url as string | null) ?? null,
    socialUrl: (row.social_url as string | null) ?? null,
    ownerName: String(row.owner_name ?? ''),
    hasVerifiedOwner: Boolean(row.verified_owner),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function fetchApprovedCommunities(options: {
  category?: 'All' | CommunityCategory;
  query?: string;
}): Promise<PublicCommunity[]> {
  const client = getClient();
  let req = client
    .from('communities')
    .select(
      'id, name, description, category, logo_data_url, discord_url, roblox_url, website_url, social_url, owner_name, created_at, updated_at'
    )
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(100);

  if (options.category && options.category !== 'All') {
    req = req.eq('category', options.category);
  }

  const { data, error } = await req;
  if (error) {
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
      c.category.toLowerCase().includes(q)
  );
}

export async function submitCommunityListing(data: SanitizedCommunityData): Promise<void> {
  const client = getClient();
  const { error } = await client.from('communities').insert({
    name: data.name,
    description: data.description,
    category: data.category,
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
    throw new Error('Could not submit your community. Please check your details and try again.');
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
    throw new Error('Could not submit your request. Please try again.');
  }
  markClientSubmitTime();
}
