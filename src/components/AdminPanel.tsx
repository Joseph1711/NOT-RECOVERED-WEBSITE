import { useEffect, useState } from 'react';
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
  type NewsEntry,
} from '../data/siteContent';
import { verifyAdminPassphrase } from '../utils/adminAuth';
import type { EditableContentState } from '../utils/contentStore';

interface AdminPanelProps {
  isOpen: boolean;
  isUnlocked: boolean;
  content: EditableContentState;
  onClose: () => void;
  onUnlock: () => void;
  onLock: () => void;
  onSave: (next: EditableContentState) => void;
  onReset: () => void;
}

type AdminTab = 'general' | 'equipment' | 'news';

export function AdminPanel({
  isOpen,
  isUnlocked,
  content,
  onClose,
  onUnlock,
  onLock,
  onSave,
  onReset,
}: AdminPanelProps) {
  const [passphrase, setPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>('general');
  const [draft, setDraft] = useState<EditableContentState>(content);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(content);
      setAuthError('');
      setConfirmReset(false);
    }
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
        setPassphrase('');
        onUnlock();
      } else {
        setAuthError('Incorrect passphrase. Access denied.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleSave = () => {
    onSave(draft);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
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

  const updateEquipment = (index: number, patch: Partial<EquipmentItem>) => {
    setDraft((prev) => ({
      ...prev,
      equipment: prev.equipment.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addEquipmentSlot = () => {
    const nextNum = draft.equipment.length + 1;
    const newItem: EquipmentItem = {
      id: `eq-${Date.now()}`,
      slotCode: `CAT-${String(nextNum).padStart(2, '0')}`,
      title: `New Equipment Slot ${String(nextNum).padStart(2, '0')}`,
      category: 'Rescue Gear',
      priceLabel: 'Price: TBD',
      statusLabel: 'Image Needed',
      description: 'Editable description for this equipment item.',
      details: ['Official item name: Pending', 'Cost: TBD'],
      imageSrc: null,
      imageAlt: 'New equipment slot placeholder',
      imageNote: 'Image needed: Item screenshot (4:3 recommended)',
    };
    setDraft((prev) => ({ ...prev, equipment: [newItem, ...prev.equipment] }));
  };

  const deleteEquipmentSlot = (index: number) => {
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
      summary: 'Short summary for the new announcement.',
      body: ['Full announcement content goes here.'],
      imageSrc: null,
      imageAlt: 'New announcement placeholder',
      imageNeededLabel: 'Image needed: Banner (16:9 recommended)',
    };
    setDraft((prev) => ({ ...prev, news: [newEntry, ...prev.news] }));
  };

  const deleteNewsEntry = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      news: prev.news.filter((_, i) => i !== index),
    }));
  };

  // Password gate view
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
                  className="h-10 w-10 border border-[#F1F4F7]/15 object-cover"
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
              Client-side editor lock. Changes save in this browser and can be exported as JSON for
              deployment updates.
            </p>
          </form>
        </div>
      </div>
    );
  }

  const editableEquipmentCategories = EQUIPMENT_CATEGORIES.filter((c) => c !== 'All');
  const editableNewsCategories = NEWS_CATEGORIES.filter((c) => c !== 'All');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-3 sm:p-6 backdrop-blur-sm animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#F1F4F7]/15 bg-[#111418] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F4F7]/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {SITE_CONFIG.logoAsset && (
              <img
                src={SITE_CONFIG.logoAsset}
                alt="NOT RECOVERED logo"
                className="h-9 w-9 border border-[#F1F4F7]/15 object-cover"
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
                Saved locally in this browser · Export JSON to publish changes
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
              onClick={onLock}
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
        <div className="flex items-center gap-1 border-b border-[#F1F4F7]/10 bg-[#0E1115] px-5 sm:px-6">
          {(
            [
              { id: 'general', label: 'General & Links' },
              { id: 'equipment', label: `Equipment (${draft.equipment.length})` },
              { id: 'news', label: `News (${draft.news.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border-b-2 px-4 py-3 text-xs font-semibold tracking-[0.04em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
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
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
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
                  Authorization / Footer Notice
                </label>
                <input
                  type="text"
                  value={draft.approvalNotice}
                  onChange={(e) => setDraft({ ...draft, approvalNotice: e.target.value })}
                  className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {tab === 'equipment' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#9AA5B1]">
                  Edit equipment names, categories, prices, or image paths.
                </p>
                <button
                  type="button"
                  onClick={addEquipmentSlot}
                  className="inline-flex h-9 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold text-[#F1F4F7] hover:bg-[#F2672E] cursor-pointer"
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
                      onClick={() => deleteEquipmentSlot(idx)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex items-center gap-1 text-xs text-[#9AA5B1] hover:text-[#F2672E] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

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
                      {editableEquipmentCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={item.priceLabel}
                      onChange={(e) => updateEquipment(idx, { priceLabel: e.target.value })}
                      aria-label="Equipment price"
                      placeholder="Price (e.g. 250 Credits or TBD)"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={item.imageSrc ?? ''}
                      onChange={(e) =>
                        updateEquipment(idx, { imageSrc: e.target.value.trim() || null })
                      }
                      aria-label="Equipment image path"
                      placeholder="/assets/aistudio/..."
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 font-mono text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                  </div>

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
                  Publish announcements, update logs, or community events.
                </p>
                <button
                  type="button"
                  onClick={addNewsEntry}
                  className="inline-flex h-9 items-center gap-1.5 bg-[#E8561A] px-3.5 text-xs font-semibold text-[#F1F4F7] hover:bg-[#F2672E] cursor-pointer"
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
                      {editableNewsCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={entry.dateLabel}
                      onChange={(e) => updateNews(idx, { dateLabel: e.target.value })}
                      aria-label="News date"
                      placeholder="Date"
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={entry.imageSrc ?? ''}
                      onChange={(e) =>
                        updateNews(idx, { imageSrc: e.target.value.trim() || null })
                      }
                      aria-label="News image path"
                      placeholder="/assets/aistudio/..."
                      className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 font-mono text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                  </div>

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
        </div>

        {/* Footer action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F4F7]/10 bg-[#0E1115] px-5 py-3.5 sm:px-6">
          <div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#CFD6DF]">Restore default site data?</span>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="bg-[#F2672E] px-3 py-1.5 text-xs font-semibold text-[#F1F4F7] cursor-pointer"
                >
                  Confirm Reset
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

          <div className="flex items-center gap-3">
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F1F4F7]">
                <Check className="h-3.5 w-3.5 text-[#E8561A]" aria-hidden="true" />
                Saved locally
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-10 items-center justify-center bg-[#E8561A] px-5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:bg-[#F2672E] cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
