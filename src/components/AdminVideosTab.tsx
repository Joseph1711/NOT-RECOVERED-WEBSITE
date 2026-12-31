import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { getDefaultHeroVideos, type HeroVideoItem } from '../utils/contentStore';
import { AdminImageUploader } from './AdminImageUploader';

interface AdminVideosTabProps {
  videos: HeroVideoItem[];
  onChange: (next: HeroVideoItem[]) => void;
}

export function AdminVideosTab({ videos, onChange }: AdminVideosTabProps) {
  const [newLabel, setNewLabel] = useState('');
  const [newSrc, setNewSrc] = useState('');
  const [newPoster, setNewPoster] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const handleAdd = () => {
    const trimmedSrc = newSrc.trim();
    const trimmedLabel = newLabel.trim() || `Featured Video ${videos.length + 1}`;
    if (!trimmedSrc) {
      setFormError('Enter a direct https:// video URL (.mp4, .webm, or .mov) or a local /assets/... path.');
      return;
    }
    const isValidLocal = trimmedSrc.startsWith('/');
    let isValidHttps = false;
    try {
      const parsed = new URL(trimmedSrc);
      isValidHttps = parsed.protocol === 'https:';
    } catch {
      isValidHttps = false;
    }
    if (!isValidLocal && !isValidHttps) {
      setFormError('Video URL must start with https:// or /assets/.');
      return;
    }

    const nextItem: HeroVideoItem = {
      id: `vid-${Date.now()}`,
      label: trimmedLabel,
      src: trimmedSrc,
      posterSrc: newPoster ?? undefined,
    };
    onChange([...videos, nextItem]);
    setNewLabel('');
    setNewSrc('');
    setNewPoster(null);
    setFormError('');
  };

  const handleRemove = (index: number) => {
    onChange(videos.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= videos.length) return;
    const next = [...videos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved!);
    onChange(next);
  };

  const updateItem = (index: number, patch: Partial<HeroVideoItem>) => {
    onChange(videos.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-relaxed text-[#9AA5B1]">
          Add multiple hero videos (MP4, WebM, or MOV URLs), reorder them, or remove videos. When
          you save changes, visitors can switch between them using Previous / Next in the hero
          player.
        </p>
        <button
          type="button"
          onClick={() => onChange(getDefaultHeroVideos())}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-[#F1F4F7]/18 px-3 text-xs font-medium text-[#CFD6DF] hover:border-[#F1F4F7]/45 hover:text-[#F1F4F7] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restore Default Video</span>
        </button>
      </div>

      {/* Add new video */}
      <div className="space-y-3 border border-[#F1F4F7]/14 bg-[#0E1115] p-4">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#E8561A] uppercase">
          Add Hero Video
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Video title (e.g. Winter Rescue Trailer)"
            className="h-10 border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
          />
          <input
            type="url"
            value={newSrc}
            onChange={(e) => {
              setNewSrc(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="https://.../video.mp4"
            className="h-10 border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
          />
        </div>

        <AdminImageUploader
          label="Poster Thumbnail (Optional)"
          value={newPoster}
          aspectClass="aspect-[16/9]"
          onChange={setNewPoster}
        />

        {formError && (
          <p role="alert" className="text-xs font-medium text-[#F2672E]">
            {formError}
          </p>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex h-9 items-center gap-1.5 bg-[#E8561A] px-4 text-xs font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase hover:bg-[#F2672E] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Video</span>
        </button>
      </div>

      {/* Existing playlist */}
      {videos.length === 0 ? (
        <div className="border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-5 py-10 text-center text-xs text-[#9AA5B1]">
          No hero videos configured. The hero will show the default mountain backdrop until you add
          one or restore the default video.
        </div>
      ) : (
        <div className="space-y-3">
          {videos.map((video, idx) => (
            <div
              key={video.id}
              className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#E8561A]">
                  Video {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={`Move ${video.label} up`}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#F1F4F7]/15 text-[#9AA5B1] hover:text-[#F1F4F7] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === videos.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={`Move ${video.label} down`}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#F1F4F7]/15 text-[#9AA5B1] hover:text-[#F1F4F7] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    aria-label={`Remove ${video.label}`}
                    className="inline-flex h-8 items-center gap-1 border border-[#F1F4F7]/15 px-2.5 text-xs text-[#9AA5B1] hover:border-[#F2672E] hover:text-[#F2672E] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={video.label}
                  onChange={(e) => updateItem(idx, { label: e.target.value })}
                  aria-label="Video title"
                  className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
                <input
                  type="text"
                  value={video.src}
                  onChange={(e) => updateItem(idx, { src: e.target.value })}
                  aria-label="Video source URL"
                  className="h-9 border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
