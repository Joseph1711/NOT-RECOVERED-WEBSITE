import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  fetchStaffFactions,
  staffDeleteFaction,
  staffReviewRequest,
  staffUpdateFactionStatus,
  type StaffCommunityRow,
  type StaffOwnershipRequestRow,
} from '../lib/communityApi';
import { isSafeHttpUrl, type CommunityStatus } from '../utils/communityValidation';

interface AdminFactionsTabProps {
  staffPassphrase: string;
  onPassphraseVerified: (passphrase: string) => void;
  onFactionsChanged?: () => void;
}

type QueueView = 'pending' | 'approved' | 'rejected' | 'requests';

function formatDateLabel(value: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'NR';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
}

export function AdminFactionsTab({
  staffPassphrase,
  onPassphraseVerified,
  onFactionsChanged,
}: AdminFactionsTabProps) {
  const [passInput, setPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [view, setView] = useState<QueueView>('pending');
  const [communities, setCommunities] = useState<StaffCommunityRow[]>([]);
  const [requests, setRequests] = useState<StaffOwnershipRequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const loadQueue = useCallback(
    async (passphrase: string) => {
      if (!isSupabaseConfigured || !passphrase) return;
      setLoading(true);
      setError('');
      try {
        const data = await fetchStaffFactions(passphrase);
        setCommunities(data.communities);
        setRequests(data.ownershipRequests);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load factions from Supabase right now.'
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isSupabaseConfigured && staffPassphrase) {
      void loadQueue(staffPassphrase);
    }
  }, [staffPassphrase, loadQueue]);

  const counts = useMemo(() => {
    return {
      pending: communities.filter((c) => c.status === 'pending').length,
      approved: communities.filter((c) => c.status === 'approved').length,
      rejected: communities.filter((c) => c.status === 'rejected').length,
      requests: requests.filter((r) => r.status === 'pending').length,
    };
  }, [communities, requests]);

  const visibleCommunities = useMemo(
    () => communities.filter((c) => c.status === view),
    [communities, view]
  );

  const flashNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const handlePassSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = passInput.trim();
    if (!trimmed) {
      setError('Enter your staff passphrase to load the faction queue.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchStaffFactions(trimmed);
      setCommunities(data.communities);
      setRequests(data.ownershipRequests);
      setPassInput('');
      onPassphraseVerified(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify passphrase.');
    } finally {
      setLoading(false);
    }
  };

  const handleFactionDecision = async (id: number, status: CommunityStatus) => {
    const key = `c-${id}`;
    setBusyKey(key);
    setError('');
    try {
      const reviewNote = notes[key] ?? '';
      await staffUpdateFactionStatus(staffPassphrase, id, status, reviewNote);
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status, reviewNote: reviewNote.trim() || null } : c
        )
      );
      setConfirmDeleteId(null);
      flashNotice(status === 'approved' ? 'Faction approved and now live.' : 'Faction rejected.');
      onFactionsChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update faction status.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteFaction = async (id: number) => {
    const key = `c-${id}`;
    setBusyKey(key);
    setError('');
    try {
      await staffDeleteFaction(staffPassphrase, id);
      setCommunities((prev) => prev.filter((c) => c.id !== id));
      setRequests((prev) => prev.filter((r) => r.communityId !== id));
      setConfirmDeleteId(null);
      flashNotice('Faction deleted.');
      onFactionsChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete faction.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleRequestDecision = async (id: number, status: CommunityStatus) => {
    const key = `r-${id}`;
    setBusyKey(key);
    setError('');
    try {
      const reviewNote = notes[key] ?? '';
      await staffReviewRequest(staffPassphrase, id, status, reviewNote);
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, reviewNote: reviewNote.trim() || null } : r
        )
      );
      flashNotice(status === 'approved' ? 'Request marked approved.' : 'Request rejected.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update request.');
    } finally {
      setBusyKey(null);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="border border-dashed border-[#F1F4F7]/18 bg-[#0E1115] p-8 text-center">
        <p className="font-display text-xl font-bold text-[#F1F4F7]">Supabase Not Connected</p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#9AA5B1]">
          Add <code className="text-[#CFD6DF]">VITE_SUPABASE_URL</code> and{' '}
          <code className="text-[#CFD6DF]">VITE_SUPABASE_ANON_KEY</code> to review and approve
          player factions here.
        </p>
      </div>
    );
  }

  if (!staffPassphrase) {
    return (
      <div className="mx-auto max-w-md border border-[#F1F4F7]/14 bg-[#0E1115] p-6">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#E8561A] uppercase">
          Faction Moderation
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold text-[#F1F4F7]">
          Verify Staff Passphrase
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#9AA5B1]">
          Re-enter your staff passphrase for this session to load pending factions from Supabase.
          It stays in memory only and is cleared when you lock or reload.
        </p>

        <form onSubmit={handlePassSubmit} className="mt-4 space-y-3">
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              value={passInput}
              onChange={(e) => {
                setPassInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter staff passphrase"
              autoComplete="off"
              className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] pl-3 pr-10 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((prev) => !prev)}
              aria-label={showPass ? 'Hide passphrase' : 'Show passphrase'}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#F2672E]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-full items-center justify-center gap-2 bg-[#E8561A] px-4 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? 'Loading...' : 'Verify Passphrase'}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Faction moderation views"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'approved', label: `Approved (${counts.approved})` },
              { id: 'rejected', label: `Rejected (${counts.rejected})` },
              { id: 'requests', label: `Requests (${counts.requests})` },
            ] as const
          ).map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(item.id)}
                className={`h-8 border px-3 text-[11px] font-semibold tracking-[0.05em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E8561A] bg-[#E8561A] text-[#F1F4F7]'
                    : 'border-[#F1F4F7]/14 bg-[#0E1115] text-[#9AA5B1] hover:border-[#F1F4F7]/35 hover:text-[#F1F4F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void loadQueue(staffPassphrase)}
          disabled={loading}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-[#F1F4F7]/16 px-3 text-xs font-medium text-[#CFD6DF] hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 border border-[#E8561A]/40 bg-[#E8561A]/10 px-3 py-2 text-xs text-[#F1F4F7]"
        >
          <Check className="h-3.5 w-3.5 text-[#E8561A]" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border border-[#F2672E]/45 bg-[#F2672E]/10 px-3 py-2 text-xs text-[#F2672E]"
        >
          {error}
        </div>
      )}

      {loading && communities.length === 0 && requests.length === 0 ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 animate-pulse border border-[#F1F4F7]/10 bg-[#0E1115]" />
          ))}
        </div>
      ) : view === 'requests' ? (
        requests.length === 0 ? (
          <div className="border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-5 py-12 text-center text-xs text-[#9AA5B1]">
            No ownership or update requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => {
              const key = `r-${req.id}`;
              const isBusy = busyKey === key;
              return (
                <div
                  key={req.id}
                  className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.08em] text-[#E8561A] uppercase">
                        {req.status} {formatDateLabel(req.createdAt) ? `· ${formatDateLabel(req.createdAt)}` : ''}
                      </p>
                      <h4 className="mt-0.5 font-display text-lg font-bold text-[#F1F4F7]">
                        {req.communityName}
                      </h4>
                      <p className="text-xs text-[#9AA5B1]">Requested by {req.requesterName}</p>
                    </div>
                  </div>

                  <p className="border-l-2 border-[#F1F4F7]/15 pl-3 text-xs leading-relaxed text-[#CFD6DF]">
                    {req.proofNote}
                  </p>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={notes[key] ?? req.reviewNote ?? ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder="Optional staff note..."
                      className="h-9 flex-1 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      {req.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRequestDecision(req.id, 'approved')}
                          className="inline-flex h-9 items-center gap-1 bg-[#E8561A] px-3 text-xs font-semibold text-[#F1F4F7] hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                      )}
                      {req.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRequestDecision(req.id, 'rejected')}
                          className="inline-flex h-9 items-center gap-1 border border-[#F1F4F7]/20 px-3 text-xs font-medium text-[#CFD6DF] hover:border-[#F2672E] hover:text-[#F2672E] disabled:opacity-60 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : visibleCommunities.length === 0 ? (
        <div className="border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-5 py-12 text-center text-xs text-[#9AA5B1]">
          No {view} factions right now.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleCommunities.map((faction) => {
            const key = `c-${faction.id}`;
            const isBusy = busyKey === key;
            const confirmingDelete = confirmDeleteId === faction.id;
            const links = [
              isSafeHttpUrl(faction.discordUrl) ? { label: 'Discord', url: faction.discordUrl } : null,
              faction.robloxUrl && isSafeHttpUrl(faction.robloxUrl)
                ? { label: 'Roblox', url: faction.robloxUrl }
                : null,
              faction.websiteUrl && isSafeHttpUrl(faction.websiteUrl)
                ? { label: 'Website', url: faction.websiteUrl }
                : null,
              faction.socialUrl && isSafeHttpUrl(faction.socialUrl)
                ? { label: 'Social', url: faction.socialUrl }
                : null,
            ].filter((item): item is { label: string; url: string } => item !== null);

            return (
              <article
                key={faction.id}
                className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="aspect-[16/9] w-full shrink-0 overflow-hidden border border-[#F1F4F7]/12 bg-[#0B0D10] sm:w-40">
                    {faction.logoDataUrl ? (
                      <img
                        src={faction.logoDataUrl}
                        alt={`${faction.name} banner`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-[#F1F4F7]/25">
                        {getInitials(faction.name)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.08em] text-[#E8561A] uppercase">
                        {faction.category} · {faction.language}
                        {formatDateLabel(faction.createdAt)
                          ? ` · ${formatDateLabel(faction.createdAt)}`
                          : ''}
                      </span>
                      <span className="font-mono text-[10px] text-[#9AA5B1] uppercase">
                        {faction.status}
                      </span>
                    </div>

                    <h4 className="font-display text-xl font-bold text-[#F1F4F7]">
                      {faction.name}
                    </h4>

                    {faction.ownerName.trim() && (
                      <p className="font-mono text-[11px] text-[#9AA5B1]">
                        Led by {faction.ownerName}
                      </p>
                    )}

                    {faction.description.trim() && (
                      <p className="text-xs leading-relaxed text-[#CFD6DF]">{faction.description}</p>
                    )}

                    {links.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {links.map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex h-7 items-center gap-1 px-2.5 text-[11px] font-medium transition-colors ${
                              link.label === 'Discord'
                                ? 'border border-[#E8561A]/50 bg-[#E8561A]/15 text-[#F1F4F7] hover:bg-[#E8561A]/30'
                                : 'border border-[#F1F4F7]/15 text-[#CFD6DF] hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7]'
                            }`}
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-[#F1F4F7]/8 pt-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={notes[key] ?? faction.reviewNote ?? ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder="Optional review note..."
                    className="h-9 flex-1 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    {faction.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleFactionDecision(faction.id, 'approved')}
                        className="inline-flex h-9 items-center gap-1 bg-[#E8561A] px-3 text-xs font-semibold text-[#F1F4F7] hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                    )}

                    {faction.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleFactionDecision(faction.id, 'rejected')}
                        className="inline-flex h-9 items-center gap-1 border border-[#F1F4F7]/20 px-3 text-xs font-medium text-[#CFD6DF] hover:border-[#F2672E] hover:text-[#F2672E] disabled:opacity-60 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    )}

                    {confirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteFaction(faction.id)}
                          className="h-9 bg-[#F2672E] px-3 text-xs font-semibold text-[#F1F4F7] disabled:opacity-60 cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 border border-[#F1F4F7]/20 px-2.5 text-xs text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(faction.id)}
                        aria-label={`Delete ${faction.name}`}
                        className="inline-flex h-9 items-center gap-1 border border-[#F1F4F7]/15 px-2.5 text-xs text-[#9AA5B1] hover:border-[#F2672E] hover:text-[#F2672E] disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
