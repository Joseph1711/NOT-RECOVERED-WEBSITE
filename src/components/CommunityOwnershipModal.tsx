import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { checkClientSubmitCooldown, submitOwnershipRequest } from '../lib/communityApi';
import {
  validateOwnershipRequestInput,
  type PublicCommunity,
} from '../utils/communityValidation';

interface CommunityOwnershipModalProps {
  community: PublicCommunity | null;
  onClose: () => void;
}

export function CommunityOwnershipModal({
  community,
  onClose,
}: CommunityOwnershipModalProps) {
  const openedAtRef = useRef<number>(Date.now());
  const [requesterName, setRequesterName] = useState('');
  const [proofNote, setProofNote] = useState('');
  const [websiteConfirm, setWebsiteConfirm] = useState(''); // Honeypot
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (community) {
      openedAtRef.current = Date.now();
      setRequesterName('');
      setProofNote('');
      setWebsiteConfirm('');
      setError('');
      setSuccessMsg('');
    }
  }, [community]);

  useEffect(() => {
    if (!community) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [community, onClose]);

  if (!community) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (websiteConfirm.trim().length > 0) {
      setError('Request rejected.');
      return;
    }
    if (Date.now() - openedAtRef.current < 1500) {
      setError('Please take a moment before sending your request.');
      return;
    }
    const cooldown = checkClientSubmitCooldown();
    if (!cooldown.allowed) {
      setError(`Please wait ${cooldown.waitSeconds} seconds before sending another request.`);
      return;
    }

    const validation = validateOwnershipRequestInput({ requesterName, proofNote });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      await submitOwnershipRequest({
        communityId: community.id,
        requesterName: validation.data.requesterName,
        proofNote: validation.data.proofNote,
      });
      setSuccessMsg('Request received. The NOT RECOVERED team will review it soon.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-ownership-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-4 backdrop-blur-sm animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden border border-[#F1F4F7]/15 bg-[#111418] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F1F4F7]/10 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.1em] text-[#E8561A] uppercase">
              Ownership / Update Request
            </p>
            <h2
              id="claim-ownership-title"
              className="mt-1 font-display text-2xl font-bold text-[#F1F4F7]"
            >
              {community.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close request modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F1F4F7]/16 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {successMsg ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#E8561A]/50 bg-[#E8561A]/15 text-[#E8561A]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm leading-relaxed text-[#CFD6DF]">{successMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center bg-[#E8561A] px-6 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <p className="text-xs leading-relaxed text-[#9AA5B1]">
                Share your full Discord username (not display name or Roblox name), how staff can
                confirm you own <strong className="text-[#F1F4F7]">{community.name}</strong>, and
                any updates you would like made to the listing.
              </p>

              {/* Honeypot */}
              <div aria-hidden="true" className="hidden">
                <label htmlFor="ownership-website-confirm">Leave blank</label>
                <input
                  id="ownership-website-confirm"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteConfirm}
                  onChange={(e) => setWebsiteConfirm(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="ownership-name"
                  className="mb-1.5 block text-xs font-medium text-[#CFD6DF]"
                >
                  Full Discord Username *
                </label>
                <input
                  id="ownership-name"
                  type="text"
                  maxLength={37}
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. commander_alex"
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ownership-proof"
                  className="mb-1.5 block text-xs font-medium text-[#CFD6DF]"
                >
                  Verification &amp; Requested Changes *
                </label>
                <textarea
                  id="ownership-proof"
                  rows={4}
                  maxLength={600}
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="Describe how staff can verify you own this group and what links or details you want updated..."
                  className="w-full border border-[#F1F4F7]/15 bg-[#0B0D10] p-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#F2672E]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 border border-[#F1F4F7]/20 px-4 text-xs font-medium text-[#CFD6DF] hover:text-[#F1F4F7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
