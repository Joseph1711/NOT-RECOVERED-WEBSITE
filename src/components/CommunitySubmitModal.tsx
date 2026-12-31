import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { checkClientSubmitCooldown, submitCommunityListing } from '../lib/communityApi';
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_LANGUAGES,
  validateCommunityInput,
  type CommunityCategory,
  type CommunityLanguage,
} from '../utils/communityValidation';
import type { TranslationPack } from '../utils/i18n';
import { AdminImageUploader } from './AdminImageUploader';

interface CommunitySubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  t: TranslationPack['submitModal'];
}

export function CommunitySubmitModal({
  isOpen,
  onClose,
  onSubmitted,
  t,
}: CommunitySubmitModalProps) {
  const openedAtRef = useRef<number>(Date.now());
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CommunityCategory>('Roleplay');
  const [language, setLanguage] = useState<CommunityLanguage>('Español');
  const [ownerName, setOwnerName] = useState('');
  const [description, setDescription] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [discordUrl, setDiscordUrl] = useState('');
  const [robloxUrl, setRobloxUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [websiteConfirm, setWebsiteConfirm] = useState(''); // Honeypot

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      openedAtRef.current = Date.now();
      setFormError('');
      setFieldErrors({});
      setSubmittedMessage('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const resetForm = () => {
    setName('');
    setCategory('Roleplay');
    setLanguage('Español');
    setOwnerName('');
    setDescription('');
    setLogoDataUrl(null);
    setDiscordUrl('');
    setRobloxUrl('');
    setWebsiteUrl('');
    setSocialUrl('');
    setWebsiteConfirm('');
    setFieldErrors({});
    setFormError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (websiteConfirm.trim().length > 0) {
      setFormError('Submission rejected.');
      return;
    }

    if (Date.now() - openedAtRef.current < 1500) {
      setFormError('Please take a moment to review your submission before sending.');
      return;
    }

    const cooldown = checkClientSubmitCooldown();
    if (!cooldown.allowed) {
      setFormError(`Please wait ${cooldown.waitSeconds} seconds before submitting again.`);
      return;
    }

    const validation = validateCommunityInput({
      name,
      category,
      language,
      ownerName,
      description,
      logoDataUrl,
      discordUrl,
      robloxUrl,
      websiteUrl,
      socialUrl,
    });

    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      setFormError(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      await submitCommunityListing(validation.data);
      setSubmittedMessage(t.pendingMessage);
      resetForm();
      onSubmitted();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to submit your community right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-community-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-3 sm:p-6 backdrop-blur-sm animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden border border-[#F1F4F7]/15 bg-[#111418] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#F1F4F7]/10 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.1em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2
              id="submit-community-title"
              className="mt-1 font-display text-2xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-3xl"
            >
              {t.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F1F4F7]/16 text-[#9AA5B1] transition-colors hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {submittedMessage ? (
            <div className="space-y-5 py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#E8561A]/50 bg-[#E8561A]/15 text-[#E8561A]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#F1F4F7]">
                  {t.pendingTitle}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9AA5B1]">
                  {submittedMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center bg-[#E8561A] px-6 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer"
              >
                {t.done}
              </button>
            </div>
          ) : (
            <form id="community-submit-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
              <p className="text-xs leading-relaxed text-[#9AA5B1]">{t.intro}</p>

              {/* Honeypot spam trap */}
              <div aria-hidden="true" className="hidden">
                <label htmlFor="website-confirm-field">Leave blank</label>
                <input
                  id="website-confirm-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteConfirm}
                  onChange={(e) => setWebsiteConfirm(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="community-discord"
                  className="mb-1.5 block text-xs font-medium text-[#F1F4F7]"
                >
                  {t.discordLabel} <span className="text-[#E8561A]">*</span>
                </label>
                <input
                  id="community-discord"
                  type="url"
                  required
                  maxLength={240}
                  value={discordUrl}
                  onChange={(e) => setDiscordUrl(e.target.value)}
                  placeholder="https://discord.gg/..."
                  className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
                {fieldErrors.discordUrl && (
                  <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.discordUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="community-name"
                    className="mb-1.5 block text-xs font-medium text-[#F1F4F7]"
                  >
                    {t.nameLabel} <span className="text-[#E8561A]">*</span>
                  </label>
                  <input
                    id="community-name"
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="community-category"
                    className="mb-1.5 block text-xs font-medium text-[#F1F4F7]"
                  >
                    {t.categoryLabel} <span className="text-[#E8561A]">*</span>
                  </label>
                  <select
                    id="community-category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CommunityCategory)}
                    className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  >
                    {COMMUNITY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.category && (
                    <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.category}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="community-language"
                    className="mb-1.5 block text-xs font-medium text-[#F1F4F7]"
                  >
                    {t.languageLabel} <span className="text-[#E8561A]">*</span>
                  </label>
                  <select
                    id="community-language"
                    required
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as CommunityLanguage)}
                    className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  >
                    {COMMUNITY_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.language && (
                    <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.language}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="community-owner"
                  className="mb-1 block text-xs font-medium text-[#F1F4F7]"
                >
                  {t.ownerLabel} <span className="text-[#E8561A]">*</span>
                </label>
                <p className="mb-1.5 text-[11px] text-[#9AA5B1]">{t.ownerHint}</p>
                <input
                  id="community-owner"
                  type="text"
                  required
                  maxLength={60}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder={t.ownerPlaceholder}
                  className="h-10 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
                {fieldErrors.ownerName && (
                  <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.ownerName}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="community-description"
                    className="text-xs font-medium text-[#F1F4F7]"
                  >
                    {t.descriptionLabel} <span className="text-[#E8561A]">*</span>
                  </label>
                  <span className="font-mono text-[10px] text-[#6C7784] tabular-nums">
                    {description.length} / 500
                  </span>
                </div>
                <textarea
                  id="community-description"
                  rows={3}
                  required
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.descriptionPlaceholder}
                  className="w-full border border-[#F1F4F7]/18 bg-[#0B0D10] p-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.description}</p>
                )}
              </div>

              <div>
                <AdminImageUploader
                  label={`${t.logoLabel} *`}
                  value={logoDataUrl}
                  aspectClass="aspect-[16/9]"
                  onChange={(next) => {
                    setLogoDataUrl(next);
                    if (fieldErrors.logoDataUrl) {
                      setFieldErrors((prev) => ({ ...prev, logoDataUrl: '' }));
                    }
                  }}
                />
                {fieldErrors.logoDataUrl && (
                  <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.logoDataUrl}</p>
                )}
              </div>

              <div className="border-t border-[#F1F4F7]/10 pt-4">
                <p className="mb-4 font-mono text-[10px] tracking-[0.08em] text-[#9AA5B1] uppercase">
                  {t.optionalSection}
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="community-roblox"
                      className="mb-1.5 block text-xs font-medium text-[#CFD6DF]"
                    >
                      {t.robloxLabel}
                    </label>
                    <input
                      id="community-roblox"
                      type="url"
                      maxLength={300}
                      value={robloxUrl}
                      onChange={(e) => setRobloxUrl(e.target.value)}
                      placeholder="https://www.roblox.com/..."
                      className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                    />
                    {fieldErrors.robloxUrl && (
                      <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.robloxUrl}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="community-website"
                      className="mb-1.5 block text-xs font-medium text-[#CFD6DF]"
                    >
                      {t.websiteLabel}
                    </label>
                    <input
                      id="community-website"
                      type="url"
                      maxLength={300}
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                    />
                    {fieldErrors.websiteUrl && (
                      <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.websiteUrl}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="community-social"
                      className="mb-1.5 block text-xs font-medium text-[#CFD6DF]"
                    >
                      {t.socialLabel}
                    </label>
                    <input
                      id="community-social"
                      type="url"
                      maxLength={300}
                      value={socialUrl}
                      onChange={(e) => setSocialUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                    />
                    {fieldErrors.socialUrl && (
                      <p className="mt-1 text-xs text-[#F2672E]">{fieldErrors.socialUrl}</p>
                    )}
                  </div>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="border border-[#F2672E]/40 bg-[#F2672E]/10 px-3 py-2 text-xs text-[#F2672E]"
                >
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {!submittedMessage && (
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#F1F4F7]/10 bg-[#0E1115] px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center border border-[#F1F4F7]/20 px-4 text-xs font-medium text-[#CFD6DF] hover:text-[#F1F4F7] cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="community-submit-form"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.submitting : t.submit}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
