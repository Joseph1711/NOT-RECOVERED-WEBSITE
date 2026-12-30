import { useEffect } from 'react';
import { X } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  title: string;
  kicker?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function InfoModal({ isOpen, title, kicker, onClose, children }: InfoModalProps) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#F1F4F7]/15 bg-[#111418] p-6 sm:p-8 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#F1F4F7]/10 pb-5">
          <div>
            {kicker && (
              <p className="mb-2 font-mono text-xs tracking-[0.08em] text-[#E8561A] uppercase">
                {kicker}
              </p>
            )}
            <h2
              id="info-modal-title"
              className="font-display text-3xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-4xl"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#F1F4F7]/15 text-[#9AA5B1] transition-colors hover:border-[#F1F4F7]/40 hover:text-[#F1F4F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
