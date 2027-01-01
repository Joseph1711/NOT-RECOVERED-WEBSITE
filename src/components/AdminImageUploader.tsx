import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { formatFileSize, processImageFile } from '../utils/imageUpload';
import { isSupabaseConfigured } from '../lib/supabase';
import { uploadSiteMedia } from '../lib/mediaStorageApi';

interface AdminImageUploaderProps {
  value: string | null;
  label: string;
  aspectClass?: string;
  staffPassphrase?: string;
  onChange: (dataUrl: string | null) => void;
}

async function dataUrlToBlob(dataUrl: string): Promise<{ blob: Blob; contentType: string; ext: string }> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const contentType = blob.type || 'image/webp';
  const ext = contentType.includes('jpeg')
    ? 'jpg'
    : contentType.includes('png')
      ? 'png'
      : contentType.includes('gif')
        ? 'gif'
        : 'webp';
  return { blob, contentType, ext };
}

export function AdminImageUploader({
  value,
  label,
  aspectClass = 'aspect-[16/10]',
  staffPassphrase,
  onChange,
}: AdminImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [lastSize, setLastSize] = useState<number | null>(null);
  const [uploadedToCloud, setUploadedToCloud] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setError('');
    setUploadedToCloud(false);
    setProcessing(true);

    try {
      const result = await processImageFile(file);
      let finalSrc = result.dataUrl;

      if (isSupabaseConfigured && staffPassphrase?.trim()) {
        try {
          const { blob, contentType, ext } = await dataUrlToBlob(result.dataUrl);
          const uploaded = await uploadSiteMedia({
            file: blob,
            fileName: `image.${ext}`,
            kind: 'image',
            contentType,
            passphrase: staffPassphrase,
          });
          finalSrc = uploaded.publicUrl;
          setUploadedToCloud(true);
        } catch {
          // Graceful fallback: compressed WebP data URL still syncs live inside site_content
        }
      }

      onChange(finalSrc);
      setLastSize(result.sizeBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-[0.04em] text-[#9AA5B1] uppercase">
          {label}
        </span>
        {lastSize !== null && (
          <span className="font-mono text-[10px] text-[#6C7784] tabular-nums">
            {uploadedToCloud ? 'Cloud · ' : 'Optimized · '}
            {formatFileSize(lastSize)}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
        }}
      />

      {value ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center border border-[#F1F4F7]/14 bg-[#0B0D10] p-2.5">
          <div className={`w-full sm:w-32 shrink-0 overflow-hidden bg-[#14181F] ${aspectClass}`}>
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 border border-[#F1F4F7]/20 bg-[#14181F] px-3 text-xs font-medium text-[#F1F4F7] transition-colors hover:border-[#E8561A] hover:text-[#E8561A] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{processing ? 'Uploading...' : 'Change Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChange(null);
                setLastSize(null);
                setError('');
              }}
              className="inline-flex h-8 items-center gap-1.5 border border-[#F1F4F7]/12 px-3 text-xs font-medium text-[#9AA5B1] transition-colors hover:border-[#F2672E]/60 hover:text-[#F2672E] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={processing}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center gap-2 border border-dashed px-4 py-5 text-center transition-colors cursor-pointer disabled:opacity-60 ${
            dragging
              ? 'border-[#E8561A] bg-[#E8561A]/10 text-[#F1F4F7]'
              : 'border-[#F1F4F7]/20 bg-[#0B0D10] text-[#9AA5B1] hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7]'
          }`}
        >
          <Upload className="h-4 w-4 text-[#E8561A]" aria-hidden="true" />
          <span className="text-xs font-medium">
            {processing ? 'Optimizing image...' : 'Upload photo from computer (or drag & drop)'}
          </span>
          <span className="text-[11px] text-[#6C7784]">PNG, JPG, WebP, or GIF</span>
        </button>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-[#F2672E]">
          {error}
        </p>
      )}
    </div>
  );
}
