import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Film,
  Link2,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { getDefaultHeroVideos, type HeroVideoItem } from '../utils/contentStore';
import { useResolvedVideoSrc } from '../hooks/useResolvedVideoSrc';
import { saveVideoBlob } from '../utils/videoStore';
import { isSupabaseConfigured } from '../lib/supabase';
import { MediaUploadError, uploadSiteMedia } from '../lib/mediaStorageApi';
import { isSiteMediaUrl } from '../utils/siteSync';
import {
  VIDEO_FILE_ACCEPT,
  formatVideoSize,
  isIndexedDbVideoSrc,
  isValidRemoteOrLocalVideoUrl,
  makeIndexedDbVideoSrc,
  validateVideoFile,
} from '../utils/videoValidation';
import { AdminImageUploader } from './AdminImageUploader';

interface AdminVideosTabProps {
  videos: HeroVideoItem[];
  staffPassphrase: string;
  onPassphraseVerified: (passphrase: string) => void;
  onChange: (next: HeroVideoItem[]) => void;
}

type AddMode = 'upload' | 'url';

function VideoPlaylistPreview({ video }: { video: HeroVideoItem }) {
  const { url, loading, missing } = useResolvedVideoSrc(video.src);
  const [decodeError, setDecodeError] = useState(false);

  if (loading) {
    return (
      <div className="flex aspect-[16/9] w-full max-w-[260px] items-center justify-center border border-[#F1F4F7]/10 bg-[#0B0D10] text-xs text-[#9AA5B1]">
        Loading preview...
      </div>
    );
  }

  if (missing || !url) {
    return (
      <div className="flex aspect-[16/9] w-full max-w-[260px] items-center justify-center border border-dashed border-[#F2672E]/40 bg-[#0B0D10] px-3 text-center text-[11px] text-[#F2672E]">
        Video file not found in this browser.
      </div>
    );
  }

  if (decodeError) {
    return (
      <div className="flex aspect-[16/9] w-full max-w-[260px] flex-col items-center justify-center gap-1 border border-dashed border-[#F2672E]/40 bg-[#0B0D10] px-3 text-center text-[11px] text-[#CFD6DF]">
        <span>Preview unavailable in this browser codec.</span>
        <span className="text-[10px] text-[#9AA5B1]">Try MP4 (H.264) or WebM if needed.</span>
      </div>
    );
  }

  return (
    <video
      key={url}
      src={url}
      poster={video.posterSrc}
      controls
      muted
      playsInline
      preload="metadata"
      onError={() => setDecodeError(true)}
      className="aspect-[16/9] w-full max-w-[260px] border border-[#F1F4F7]/12 bg-[#0B0D10] object-cover"
    />
  );
}

export function AdminVideosTab({
  videos,
  staffPassphrase,
  onPassphraseVerified,
  onChange,
}: AdminVideosTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<AddMode>('upload');
  const [newLabel, setNewLabel] = useState('');
  const [newSrc, setNewSrc] = useState('');
  const [newPoster, setNewPoster] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formatNotice, setFormatNotice] = useState('');
  const [passPrompt, setPassPrompt] = useState('');
  const [needsPass, setNeedsPass] = useState(false);

  const handleFileUpload = async (file: File | null | undefined, overridePass?: string) => {
    if (!file) return;
    setFormError('');
    setFormatNotice('');

    const validation = validateVideoFile(file);
    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }

    if (isSupabaseConfigured) {
      const activePass = (overridePass ?? passPrompt ?? staffPassphrase).trim() || staffPassphrase.trim();
      if (!activePass) {
        setNeedsPass(true);
        setFormError(
          'Escribe tu contraseña de staff arriba para subir el video a la nube y que todos lo vean.'
        );
        return;
      }

      setUploading(true);
      try {
        const uploaded = await uploadSiteMedia({
          file,
          fileName: file.name,
          kind: 'video',
          contentType: validation.mimeType,
          passphrase: activePass,
        });

        onPassphraseVerified(activePass);
        setPassPrompt('');
        setNeedsPass(false);

        const nextItem: HeroVideoItem = {
          id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: newLabel.trim() || validation.suggestedTitle,
          src: uploaded.publicUrl,
          posterSrc: newPoster ?? undefined,
          mimeType: validation.mimeType,
          fileName: file.name,
          fileSize: file.size,
        };
        onChange([...videos, nextItem]);
        setNewLabel('');
        setNewPoster(null);
        setFormatNotice(
          validation.formatNote
            ? `Video subido para todos (${formatVideoSize(file.size)}). ${validation.formatNote} Haz clic en Publish Live.`
            : `Video "${file.name}" (${formatVideoSize(file.size)}) subido a la nube para todos. Haz clic en Publish Live para activarlo en vivo.`
        );
      } catch (err) {
        if (err instanceof MediaUploadError && err.needsPassphrase) {
          setNeedsPass(true);
        }
        setFormError(
          err instanceof Error
            ? err.message
            : 'No se pudo subir el video a la nube. Inténtalo de nuevo.'
        );
      } finally {
        setUploading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
      return;
    }

    // Fallback when Supabase is not configured at all
    setUploading(true);
    try {
      const id = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveVideoBlob(id, file);

      const nextItem: HeroVideoItem = {
        id,
        label: newLabel.trim() || validation.suggestedTitle,
        src: makeIndexedDbVideoSrc(id),
        posterSrc: newPoster ?? undefined,
        mimeType: validation.mimeType,
        fileName: file.name,
        fileSize: file.size,
      };
      onChange([...videos, nextItem]);
      setNewLabel('');
      setNewPoster(null);
      setFormatNotice(
        validation.formatNote ??
          `Uploaded "${file.name}" (${formatVideoSize(file.size)}). Click Save Changes to keep it.`
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save this video in browser storage. Try a smaller file.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrl = () => {
    const trimmedSrc = newSrc.trim();
    const trimmedLabel = newLabel.trim() || `Featured Video ${videos.length + 1}`;
    if (!trimmedSrc) {
      setFormError('Enter a direct https:// video URL (.mp4, .webm, or .mov) or a local /assets/... path.');
      return;
    }
    if (!isValidRemoteOrLocalVideoUrl(trimmedSrc)) {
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
    setFormatNotice('Video URL added to playlist. Click Save Changes to apply.');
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
        <p className="max-w-2xl text-xs leading-relaxed text-[#9AA5B1]">
          Sube videos <strong className="text-[#CFD6DF]">MP4, MOV, WebM</strong> o cualquier formato
          directamente desde tu computadora — se suben a la nube para que{' '}
          <strong className="text-[#CFD6DF]">todos los visitantes</strong> los vean en tiempo real
          en cualquier dispositivo. También puedes pegar un enlace <code className="text-[#CFD6DF]">https://</code>.
        </p>
        <button
          type="button"
          onClick={() => {
            onChange(getDefaultHeroVideos());
            setFormatNotice('');
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-[#F1F4F7]/18 px-3 text-xs font-medium text-[#CFD6DF] hover:border-[#F1F4F7]/45 hover:text-[#F1F4F7] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restore Default Video</span>
        </button>
      </div>

      {/* Add new video */}
      <div className="space-y-4 border border-[#F1F4F7]/14 bg-[#0E1115] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] tracking-[0.08em] text-[#E8561A] uppercase">
            Add Hero Video
          </p>
          <div className="flex items-center gap-1 border border-[#F1F4F7]/14 bg-[#0B0D10] p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('upload');
                setFormError('');
              }}
              className={`inline-flex h-7 items-center gap-1.5 px-3 text-[11px] font-semibold uppercase whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'upload'
                  ? 'bg-[#E8561A] text-[#F1F4F7]'
                  : 'text-[#9AA5B1] hover:text-[#F1F4F7]'
              }`}
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>From Computer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('url');
                setFormError('');
              }}
              className={`inline-flex h-7 items-center gap-1.5 px-3 text-[11px] font-semibold uppercase whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'url'
                  ? 'bg-[#E8561A] text-[#F1F4F7]'
                  : 'text-[#9AA5B1] hover:text-[#F1F4F7]'
              }`}
            >
              <Link2 className="h-3 w-3" aria-hidden="true" />
              <span>Video URL</span>
            </button>
          </div>
        </div>

        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Video title (optional — uses filename if blank)"
          className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
        />

        {mode === 'upload' && isSupabaseConfigured && (needsPass || !staffPassphrase) && (
          <div className="flex flex-col gap-2 border border-[#E8561A]/35 bg-[#0B0D10] p-3 sm:flex-row sm:items-center">
            <span className="shrink-0 text-xs text-[#CFD6DF]">Staff DB Passphrase:</span>
            <input
              type="password"
              value={passPrompt}
              onChange={(e) => {
                setPassPrompt(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Enter passphrase once to upload to cloud"
              autoComplete="off"
              className="h-9 flex-1 border border-[#F1F4F7]/18 bg-[#111418] px-3 text-xs text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
            />
          </div>
        )}

        {mode === 'upload' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              void handleFileUpload(file);
            }}
            onClick={() => {
              if (!uploading) {
                fileInputRef.current?.click();
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex flex-col items-center justify-center gap-2 border border-dashed px-5 py-8 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#E8561A] bg-[#E8561A]/10'
                : 'border-[#F1F4F7]/20 bg-[#0B0D10] hover:border-[#E8561A]/70'
            } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={VIDEO_FILE_ACCEPT}
              onChange={(e) => void handleFileUpload(e.target.files?.[0])}
              className="hidden"
            />
            <div className="flex h-10 w-10 items-center justify-center border border-[#F1F4F7]/14 bg-[#111418] text-[#E8561A]">
              <Film className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#F1F4F7]">
              {uploading
                ? isSupabaseConfigured
                  ? 'Uploading video for everyone...'
                  : 'Saving video...'
                : 'Upload video from your computer (or drag & drop)'}
            </p>
            <p className="text-[11px] text-[#9AA5B1]">
              {isSupabaseConfigured
                ? 'MP4, MOV, WebM, M4V, MKV · Up to 50 MB (Supabase free plan) · Visible to everyone'
                : 'MP4, MOV, WebM, M4V, MKV, AVI, OGV · Max 250 MB · Saved locally in this browser'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="url"
              value={newSrc}
              onChange={(e) => {
                setNewSrc(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="https://.../video.mp4 or /assets/media/trailer.mp4"
              className="h-10 w-full border border-[#F1F4F7]/15 bg-[#0B0D10] px-3 text-sm text-[#F1F4F7] placeholder:text-[#6C7784] focus:border-[#E8561A] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddUrl}
              className="inline-flex h-9 items-center gap-1.5 bg-[#E8561A] px-4 text-xs font-semibold tracking-[0.06em] text-[#F1F4F7] uppercase hover:bg-[#F2672E] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Video URL</span>
            </button>
          </div>
        )}

        <AdminImageUploader
          label="Poster Thumbnail (Optional)"
          value={newPoster}
          aspectClass="aspect-[16/9]"
          staffPassphrase={passPrompt.trim() || staffPassphrase}
          onChange={setNewPoster}
        />

        {formError && (
          <p role="alert" className="text-xs font-medium text-[#F2672E]">
            {formError}
          </p>
        )}

        {formatNotice && (
          <p role="status" className="border border-[#E8561A]/35 bg-[#E8561A]/10 px-3 py-2 text-xs text-[#F1F4F7]">
            {formatNotice}
          </p>
        )}
      </div>

      {/* Existing playlist */}
      {videos.length === 0 ? (
        <div className="border border-dashed border-[#F1F4F7]/16 bg-[#0E1115] px-5 py-10 text-center text-xs text-[#9AA5B1]">
          No hero videos configured. The hero will show the default mountain backdrop until you
          upload one, add a URL, or restore the default video.
        </div>
      ) : (
        <div className="space-y-3">
          {videos.map((video, idx) => {
            const isUploaded = isIndexedDbVideoSrc(video.src);
            return (
              <div
                key={video.id}
                className="space-y-3 border border-[#F1F4F7]/12 bg-[#0E1115] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#E8561A]">
                      Video {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-mono text-[11px] ${
                        isUploaded ? 'text-[#F2672E]' : 'text-[#9AA5B1]'
                      }`}
                    >
                      {isUploaded
                        ? `This device only${video.fileSize ? ` · ${formatVideoSize(video.fileSize)}` : ''}`
                        : isSiteMediaUrl(video.src)
                          ? `Cloud video · Everyone${video.fileSize ? ` · ${formatVideoSize(video.fileSize)}` : ''}`
                          : isSupabaseConfigured
                            ? 'Synced to all visitors'
                            : 'URL / Built-in'}
                    </span>
                  </div>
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

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <VideoPlaylistPreview video={video} />

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <input
                      type="text"
                      value={video.label}
                      onChange={(e) => updateItem(idx, { label: e.target.value })}
                      aria-label="Video title"
                      className="h-9 w-full border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-sm text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                    />
                    {isUploaded ? (
                      <p className="truncate font-mono text-[11px] text-[#9AA5B1]">
                        File: {video.fileName ?? video.id}
                      </p>
                    ) : (
                      <input
                        type="text"
                        value={video.src}
                        onChange={(e) => updateItem(idx, { src: e.target.value })}
                        aria-label="Video source URL"
                        className="h-9 w-full border border-[#F1F4F7]/14 bg-[#0B0D10] px-2.5 text-xs text-[#F1F4F7] focus:border-[#E8561A] focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
