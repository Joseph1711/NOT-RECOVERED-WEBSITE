import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  EQUIPMENT_CATEGORIES,
  NEWS_CATEGORIES,
  SITE_CONFIG,
  type EquipmentItem,
  type MediaAsset,
  type NewsEntry,
} from '../data/siteContent';
import { verifyAdminPassphrase } from '../utils/adminAuth';
import type { EditableContentState } from '../utils/contentStore';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  MediaUploadError,
  runSafeDatabaseCleanup,
  type DatabaseCleanupReport,
} from '../lib/mediaStorageApi';
import { formatFileSize } from '../utils/imageUpload';
import { AdminImageUploader } from './AdminImageUploader';
import { AdminFactionsTab } from './AdminFactionsTab';
import { AdminVideosTab } from './AdminVideosTab';

export interface SaveContentResult {
  ok: boolean;
  error?: string;
  needsPassphrase?: boolean;
  syncedToCloud?: boolean;
  skippedLocalVideoCount?: number;
}

interface AdminPanelProps {
  isOpen: boolean;
  isUnlocked: boolean;
  content: EditableContentState;
  onClose: () => void;
  onUnlock: () => void;
  onLock: () => void;
  onSave: (next: EditableContentState, staffPassphrase: string) => Promise<SaveContentResult>;
  onReset: (staffPassphrase: string) => Promise<SaveContentResult>;
  onFactionsChanged?: () => void;
}

type AdminTab = 'general' | 'videos' | 'gallery' | 'equipment' | 'news' | 'factions';

export function AdminPanel({
  isOpen,
  isUnlocked,
  content,
  onClose,
  onUnlock,
  onLock,
  onSave,
  onReset,
  onFactionsChanged,
}: AdminPanelProps) {
  const [passphrase, setPassphrase] = useState('');
  const [sessionPassphrase, setSessionPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>('general');
  const [draft, setDraft] = useState<EditableContentState>(content);
  const [savedToast, setSavedToast] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [needsCloudPass, setNeedsCloudPass] = useState(false);
  const [cloudPassInput, setCloudPassInput] = useState('');
  const [showCloudPass, setShowCloudPass] = useState(false);
  const [cleaningDb, setCleaningDb] = useState(false);
  const [cleanupReport, setCleanupReport] = useState<DatabaseCleanupReport | null>(null);
  const [cleanupError, setCleanupError] = useState('');
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [tab]);

  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setDraft(content);
      setAuthError('');
      setSaveError('');
      setSavedToast('');
      setNeedsCloudPass(false);
      setConfirmReset(false);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, content]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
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

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setAuthError('');

    try {
      const ok = await verifyAdminPassphrase(passphrase);
      if (ok) {
        setSessionPassphrase(passphrase);
        setPassphrase('');
        onUnlock();
      } else {
        setAuthError('Incorrect passphrase. Access denied.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleSave = async (overridePassphrase?: string) => {
    const activePass = (overridePassphrase ?? sessionPassphrase).trim();
    if (isSupabaseConfigured && !activePass) {
      setNeedsCloudPass(true);
      setSaveError('Confirma tu contraseña de staff para publicar los cambios en tiempo real.');
      return;
    }

    setSaving(true);
    setSaveError('');
    setSavedToast('');
    try {
      const result = await onSave(draft, activePass);
      if (result.ok) {
        if (activePass) {
          setSessionPassphrase(activePass);
          setCloudPassInput('');
          setNeedsCloudPass(false);
        }
        const skipped = result.skippedLocalVideoCount ?? 0;
        if (result.syncedToCloud) {
          setSavedToast(
            skipped > 0
              ? `Published live (${skipped} local-only video${skipped === 1 ? '' : 's'} skipped)`
              : 'Published live to all visitors'
          );
        } else {
          setSavedToast('Saved locally');
        }
        window.setTimeout(() => setSavedToast(''), 3600);
      } else {
        if (result.needsPassphrase) {
          setNeedsCloudPass(true);
        }
        setSaveError(result.error ?? 'Could not save changes.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetConfirmed = async () => {
    const activePass = (cloudPassInput.trim() || sessionPassphrase).trim();
    if (isSupabaseConfigured && !activePass) {
      setNeedsCloudPass(true);
      setConfirmReset(false);
      setSaveError('Confirma tu contraseña de staff para restablecer el sitio en todos los dispositivos.');
      return;
    }
    setResetting(true);
    setSaveError('');
    try {
      const result = await onReset(activePass);
      if (result.ok) {
        if (activePass) {
          setSessionPassphrase(activePass);
          setCloudPassInput('');
          setNeedsCloudPass(false);
        }
        setConfirmReset(false);
        setSavedToast(result.syncedToCloud ? 'Defaults restored live' : 'Defaults restored locally');
        window.setTimeout(() => setSavedToast(''), 3000);
      } else {
        if (result.needsPassphrase) {
          setNeedsCloudPass(true);
        }
        setSaveError(result.error ?? 'Could not reset site content.');
      }
    } finally {
      setResetting(false);
    }
  };

  const handleRunCleanup = async () => {
    const activePass = (cloudPassInput.trim() || sessionPassphrase).trim();
    if (isSupabaseConfigured && !activePass) {
      setNeedsCloudPass(true);
      setCleanupError('Confirma tu contraseña de staff para limpiar la caché y archivos huérfanos.');
      return;
    }
    setCleaningDb(true);
    setCleanupError('');
    setCleanupReport(null);
    try {
      const report = await runSafeDatabaseCleanup(activePass);
      setCleanupReport(report);
      if (activePass) {
        setSessionPassphrase(activePass);
        setCloudPassInput('');
        setNeedsCloudPass(false);
      }
    } catch (err) {
      if (err instanceof MediaUploadError && err.needsPassphrase) {
        setNeedsCloudPass(true);
      }
      setCleanupError(
        err instanceof Error ? err.message : 'No se pudo ejecutar la limpieza segura.'
      );
    } finally {
      setCleaningDb(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'not-recovered-content.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const updateGallery = (index: number, patch: Partial<MediaAsset>) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addGalleryPhoto = () => {
    const newPhoto: MediaAsset = {
      id: `media-${Date.now()}`,
      src: '',
      alt: 'NOT RECOVERED screenshot',
      label: 'New Field Screenshot',
      caption: 'Captured in NOT RECOVERED.',
      aspectClass: 'aspect-[16/9]',
      spanClass: 'md:col-span-1',
    };
    setDraft((prev) => ({ ...prev, gallery: [newPhoto, ...prev.gallery] }));
  };

  const deleteGalleryPhoto = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const updateEquipment = (index: number, patch: Partial<EquipmentItem>) => {
    setDraft((prev) => ({
      ...prev,
      equipment: prev.equipment.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addEquipmentItem = () => {
    const nextNum = draft.equipment.length + 1;
    const newItem: EquipmentItem = {
      id: `eq-${Date.now()}`,
      slotCode: `EQ-${String(nextNum).padStart(2, '0')}`,
      title: 'New Equipment Item',
      category: 'Rescue Gear',
      priceLabel: 'TBA',
      statusLabel: 'Active',
      description: 'Description for this equipment item.',
      details: ['Category: Rescue Gear', 'Detailed specs: Coming soon'],
      imageSrc: null,
      imageAlt: 'Equipment photo',
      imageNote: 'Photo coming soon',
    };
    setDraft((prev) => ({ ...prev, equipment: [newItem, ...prev.equipment] }));
  };

  const deleteEquipmentItem = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index),
    }));
  };

  const updateNews = (index: number, patch: Partial<NewsEntry>) => {
    setDraft((prev) => ({
      ...prev,
      news: prev.news.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    }));
  };

  const addNewsEntry = () => {
    const newEntry: NewsEntry = {
      id: `news-${Date.now()}`,
      title: 'New Announcement',
      category: 'Announcements',
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      summary: 'Short summary for this announcement.',
      body: ['Full announcement content goes here.'],
      imageSrc: null,
      imageAlt: 'Announcement image',
      imageNeededLabel: 'Banner coming soon',
    };
    setDraft((prev) => ({ ...prev, news: [newEntry, ...prev.news] }));
  };

  const deleteNewsEntry = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      news: prev.news.filter((_, i) => i !== index),
    }));
  };

  // Password gate
  if (!isUnlocked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-auth-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-4 backdrop-blur-sm animate-backdrop-enter"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md border border-[#F1F4F7]/15 bg-[#111418] p-6 sm:p-8 animate-modal-enter"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#F1F4F7]/10 pb-5">
            <div className="flex items-center gap-3">
              {SITE_CONFIG.logoAsset && (
                <img
                  src={SITE_CONFIG.logoAsset}
                  alt="NOT RECOVERED logo"
                  className="h-10 w-10 border border-[#F1F4F7]/15 object-cover object-top"
                />
              )}
              <div>
                <p className="font-mono text-[11px] tracking-[0.1em] text-[#E8561A] uppercase">
                  Staff Access
                </p>
                <h2
                  id="admin-auth-title"
                  className="font-display text-2xl font-bold tracking-[0.03em] text-[#F1F4F7]"
                >
                  Admin Panel
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin login"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#F1F4F7]/15 text-[#9AA5B1] transition-colors hover:text-[#F1F4F7] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passphrase-input"
                className="mb-2 block text-xs font-medium tracking-[0.04em] text-[#CFD6DF] uppercase"
              >
                Staff Passphrase
              </label>
              <div className="relative">
                <input
                  id="admin-passphrase-input"
                  type={showPassword ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(e) => {
                    setPassphrase(e.target.value);
                    if (authError) {
                      setAuthError('');
                    }
                  }}
                  autoFocus
                  autoComplete="off"
                  placeholder="Enter passphrase"
                  className="h-11 w-full border border-[#F1F4F7]/18 bg-[#0B0D10] pl-3.5 pr-11 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {authError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#F2672E]">
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={checking}
              className="flex h-11 w-full items-center justify-center gap-2 bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{checking ? 'Verifying...' : 'Unlock Panel'}</span>
            </button>

            <p className="text-[11px] leading-relaxed text-[#6C7784]">
              {isSupabaseConfigured
                ? 'Changes publish in real time to every visitor across all devices via Supabase.'
                : 'Supabase is not connected yet — changes save locally in this browser.'}
            </p>
          </form>
        </div>
      </div>
    );
  }

  const equipmentCats = EQUIPMENT_CATEGORIES.filter((c) => c !== 'All');
  const newsCats = NEWS_CATEGORIES.filter((c) => c !== 'All');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-3 sm:p-6 backdrop-blur-sm animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden border border-[#F1F4F7]/15 bg-[#111418] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-[#F1F4F7]/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {SITE_CONFIG.logoAsset && (
              <img
                src={SITE_CONFIG.logoAsset}
                alt="NOT RECOVERED logo"
                className="h-9 w-9 border border-[#F1F4F7]/15 object-cover object-top"
              />
            )}
            <div>
              <h2
                id="admin-panel-title"
                className="font-display text-2xl font-bold tracking-[0.03em] text-[#F1F4F7]"
              >
                Staff Admin Panel
              </h2>
              <p className="text-[11px] text-[#9AA5B1]">
                {isSupabaseConfigured
                  ? 'Live sync enabled · Published changes update all visitors in real time'
                  : 'Local preview mode · Connect Supabase to sync across all devices'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex h-9 items-center gap-1.5 border border-[#F1F4F7]/16 px-3 text-xs font-medium text-[#CFD6DF] transition-colors hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSessionPassphrase('');
                onLock();
              }}
              className="inline-flex h-9 items-center gap-1.5 border border-[#F1F4F7]/16 px-3 text-xs font-medium text-[#CFD6DF] transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#F1F4F7]/16 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-[#F1F4F7]/10 bg-[#0E1115] px-5 sm:px-6"
        >
          {(
            [
              { id: 'general', label: 'General & Links' },
              { id: 'videos', label: `Videos (${draft.heroVideos.length})` },
              { id: 'gallery', label: `Gallery (${draft.gallery.length})` },
              { id: 'equipment', label: `Equipment (${draft.equipment.length})` },
              { id: 'news', label: `News (${draft.news.length})` },
              { id: 'factions', label: 'Factions' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`border-b-2 px-4 py-3 text-xs font-semibold tracking-[0.04em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E8561A] text-[#F1F4F7]'
                    : 'border-transparent text-[#9AA5B1] hover:text-[#F1F4F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {tab === 'general' && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Site Title
                </label>
                <input
                  type="text"
                  value={draft.siteTitle}
                  onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Hero Subtitle
                </label>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Hero Description
                </label>
                <textarea
                  rows={3}
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="w-full border border-[#F1F4F7]/15 bg-[#0B0D10] p-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Official Roblox URL
                </label>
                <input
                  type="url"
                  value={draft.robloxUrl}
                  onChange={(e) => setDraft({ ...draft, robloxUrl: e.target.value })}
                  placeholder="https://www.roblox.com/..."
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Official Discord URL
                </label>
                <input
                  type="url"
                  value={draft.discordUrl}
                  onChange={(e) => setDraft({ ...draft, discordUrl: e.target.value })}
                  placeholder="https://discord.com/invite/..."
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#CFD6DF]">
                  Community Notice
                </label>
                <input
                  type="text"
                  value={draft.approvalNotice}
                  onChange={(e) => setDraft({ ...draft, approvalNotice: e.target.value })}
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>

              {isSupabaseConfigured && (
                <div className="sm:col-span-2 mt-2 border border-[#F1F4F7]/12 bg-[#0E1115] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#F1F4F7]">
                        Database &amp; Storage Cache Cleanup
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#9AA5B1]">
                        Removes only expired temporary upload tickets and unreferenced media files older than 1 hour. Never deletes live content, factions, photos, or videos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRunCleanup()}
                      disabled={cleaningDb}
                      className="inline-flex h-9 shrink-0 items-center justify-center border border-[#F1F4F7]/22 bg-[#161A20] px-4 text-xs font-semibold text-[#F1F4F7] whitespace-nowrap transition-colors hover:border-[#E8561A] hover:text-[#E8561A] disabled:opacity-60 cursor-pointer"
                    >
                      {cleaningDb ? 'Cleaning...' : 'Clean Unused Cache'}
                    </button>
                  </div>

                  {cleanupError && (
                    <p className="mt-3 text-xs text-[#F2672E]" role="alert">
                      {cleanupError}
                    </p>
                  )}

                  {cleanupReport && (
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#F1F4F7]/10 pt-3 font-mono text-[11px] text-[#CFD6DF] sm:grid-cols-4">
                      <div>
                        <span className="block text-[#6C7784]">DB Size</span>
                        <span>{formatFileSize(cleanupReport.databaseBytes)}</span>
                      </div>
                      <div>
                        <span className="block text-[#6C7784]">Storage ({cleanupReport.storageFileCount} files)</span>
                        <span>{formatFileSize(cleanupReport.storageBytes)}</span>
                      </div>
                      <div>
                        <span className="block text-[#6C7784]">Tickets Cleared</span>
                        <span>{cleanupReport.deletedExpiredTickets}</span>
                      </div>
                      <div>
                        <span className="block text-[#6C7784]">Orphans Freed</span>
                        <span>
                          {cleanupReport.deletedOrphanFiles} ({formatFileSize(cleanupReport.freedBytes)})
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'videos' && (
            <AdminVideosTab
              videos={draft.heroVideos}
              staffPassphrase={sessionPassphrase}
              onPassphraseVerified={setSessionPassphrase}
              onChange={(next) => setDraft({ ...draft, heroVideos: next })}
            />
          )}

          {tab === 'gallery' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#9AA5B1]">
                  Upload new screenshots directly from your computer or phone.
                </p>
                <button
                  type="button"
                  onClick={addGalleryPhoto}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F1F4F7] hover:bg-[#F2672E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Photo</span>
                </button>
              </div>

              {draft.gallery.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#E8561A]">
                      Frame {String(idx + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteGalleryPhoto(idx)}
                      aria-label={`Delete ${photo.label}`}
                      className="inline-flex items-center gap-1 text-xs text-[#9AA5B1] hover:text-[#F2672E] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <AdminImageUploader
                    label="Screenshot Image"
                    value={photo.src || null}
                    aspectClass="aspect-[16/9]"
                    staffPassphrase={sessionPassphrase}
                    onChange={(dataUrl) => updateGallery(idx, { src: dataUrl ?? '' })}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={photo.label}
                      onChange={(e) => updateGallery(idx, { label: e.target.value, alt: e.target.value })}
                      aria-label="Screenshot title"
                      placeholder="Title"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) => updateGallery(idx, { caption: e.target.value })}
                      aria-label="Screenshot caption"
                      placeholder="Caption"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'equipment' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#9AA5B1]">
                  Edit equipment details and upload photos directly from your computer.
                </p>
                <button
                  type="button"
                  onClick={addEquipmentItem}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F1F4F7] hover:bg-[#F2672E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Item</span>
                </button>
              </div>

              {draft.equipment.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#E8561A]">{item.slotCode}</span>
                    <button
                      type="button"
                      onClick={() => deleteEquipmentItem(idx)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex items-center gap-1 text-xs text-[#9AA5B1] hover:text-[#F2672E] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <AdminImageUploader
                    label="Item Photo"
                    value={item.imageSrc}
                    aspectClass="aspect-[4/3]"
                    staffPassphrase={sessionPassphrase}
                    onChange={(dataUrl) =>
                      updateEquipment(idx, {
                        imageSrc: dataUrl,
                        statusLabel: dataUrl ? 'Active' : 'Image Coming Soon',
                      })
                    }
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateEquipment(idx, { title: e.target.value })}
                      aria-label="Equipment title"
                      placeholder="Item name"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none sm:col-span-2"
                    />
                    <select
                      value={item.category}
                      onChange={(e) =>
                        updateEquipment(idx, {
                          category: e.target.value as EquipmentItem['category'],
                        })
                      }
                      aria-label="Equipment category"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    >
                      {equipmentCats.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={item.priceLabel}
                    onChange={(e) => updateEquipment(idx, { priceLabel: e.target.value })}
                    aria-label="Equipment price"
                    placeholder="Price or label (e.g. In-Game Asset, TBA)"
                    className="h-9 w-full border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateEquipment(idx, { description: e.target.value })}
                    aria-label="Equipment description"
                    placeholder="Description"
                    className="w-full border border-[#F1F4F7]/14 bg-[#0B0D10] p-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'news' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#9AA5B1]">
                  Publish updates and upload banner photos directly from your device.
                </p>
                <button
                  type="button"
                  onClick={addNewsEntry}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F1F4F7] hover:bg-[#F2672E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Entry</span>
                </button>
              </div>

              {draft.news.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#9AA5B1]">{entry.dateLabel}</span>
                    <button
                      type="button"
                      onClick={() => deleteNewsEntry(idx)}
                      aria-label={`Delete ${entry.title}`}
                      className="inline-flex items-center gap-1 text-xs text-[#9AA5B1] hover:text-[#F2672E] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <AdminImageUploader
                    label="Banner Photo"
                    value={entry.imageSrc}
                    aspectClass="aspect-[16/9]"
                    staffPassphrase={sessionPassphrase}
                    onChange={(dataUrl) => updateNews(idx, { imageSrc: dataUrl })}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={entry.title}
                      onChange={(e) => updateNews(idx, { title: e.target.value })}
                      aria-label="News title"
                      placeholder="Headline"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none sm:col-span-2"
                    />
                    <select
                      value={entry.category}
                      onChange={(e) =>
                        updateNews(idx, { category: e.target.value as NewsEntry['category'] })
                      }
                      aria-label="News category"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    >
                      {newsCats.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={entry.dateLabel}
                    onChange={(e) => updateNews(idx, { dateLabel: e.target.value })}
                    aria-label="News date"
                    placeholder="Date"
                    className="h-9 w-full border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={entry.summary}
                    onChange={(e) => updateNews(idx, { summary: e.target.value })}
                    aria-label="News summary"
                    placeholder="Summary"
                    className="w-full border border-[#F1F4F7]/14 bg-[#0B0D10] p-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    value={entry.body.join('\n\n')}
                    onChange={(e) =>
                      updateNews(idx, {
                        body: e.target.value
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      })
                    }
                    aria-label="News full text"
                    placeholder="Full article (blank line between paragraphs)"
                    className="w-full border border-[#F1F4F7]/14 bg-[#0B0D10] p-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
          {tab === 'factions' && (
            <AdminFactionsTab
              staffPassphrase={sessionPassphrase}
              onPassphraseVerified={setSessionPassphrase}
              onFactionsChanged={onFactionsChanged}
            />
          )}
        </div>

        {/* Footer action bar */}
        {tab !== 'factions' && (
        <div className="shrink-0 space-y-3 border-t border-[#F1F4F7]/10 bg-[#0E1115] px-5 py-3.5 sm:px-6">
          {needsCloudPass && isSupabaseConfigured && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSave(cloudPassInput);
              }}
              className="flex flex-col gap-2 border border-[#E8561A]/40 bg-[#0B0D10] p-3 sm:flex-row sm:items-center"
            >
              <span className="shrink-0 text-xs font-medium text-[#CFD6DF]">
                Staff DB Passphrase:
              </span>
              <div className="relative flex-1">
                <input
                  type={showCloudPass ? 'text' : 'password'}
                  value={cloudPassInput}
                  onChange={(e) => setCloudPassInput(e.target.value)}
                  placeholder="Enter staff passphrase to publish live"
                  autoComplete="off"
                  className="h-9 w-full border border-[#F1F4F7]/18 bg-[#111418] pl-3 pr-9 text-xs text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCloudPass((prev) => !prev)}
                  aria-label={showCloudPass ? 'Hide passphrase' : 'Show passphrase'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
                >
                  {showCloudPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
              <button
                type="submit"
                disabled={saving || !cloudPassInput.trim()}
                className="inline-flex h-9 shrink-0 items-center justify-center bg-[#E8561A] px-4 text-[11px] font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase hover:bg-[#F2672E] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Publishing...' : 'Confirm & Publish'}
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#CFD6DF]">
                    {isSupabaseConfigured
                      ? 'Restore defaults for all visitors?'
                      : 'Restore default site data?'}
                  </span>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={() => void handleResetConfirmed()}
                    className="bg-[#F2672E] px-3 py-1.5 text-xs font-semibold text-[#F1F4F7] disabled:opacity-60 cursor-pointer"
                  >
                    {resetting ? 'Resetting...' : 'Confirm Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="border border-[#F1F4F7]/20 px-3 py-1.5 text-xs text-[#9AA5B1] hover:text-[#F1F4F7] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#9AA5B1] transition-colors hover:text-[#F1F4F7] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {saveError && <span className="text-xs font-medium text-[#F2672E]">{saveError}</span>}
              {savedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F1F4F7]">
                  <Check className="h-3.5 w-3.5 text-[#E8561A]" aria-hidden="true" />
                  {savedToast}
                </span>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex h-10 items-center justify-center bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? isSupabaseConfigured
                    ? 'Publishing...'
                    : 'Saving...'
                  : isSupabaseConfigured
                    ? 'Publish Live'
                    : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
