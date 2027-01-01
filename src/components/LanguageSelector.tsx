import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { SITE_LOCALES, type SiteLocale } from '../utils/i18n';

interface LanguageSelectorProps {
  locale: SiteLocale;
  onChange: (next: SiteLocale) => void;
  variant?: 'compact' | 'full';
  openUpward?: boolean;
}

export function LanguageSelector({
  locale,
  onChange,
  variant = 'compact',
  openUpward = false,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = SITE_LOCALES.find((item) => item.code === locale) ?? SITE_LOCALES[0];

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.nativeName}`}
        className={`inline-flex h-8 items-center justify-center gap-1.5 border bg-[#111418]/80 px-2.5 text-[#CFD6DF] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8561A] ${
          open
            ? 'border-[#E8561A] text-[#F1F4F7]'
            : 'border-[#F1F4F7]/18 hover:border-[#E8561A] hover:text-[#F1F4F7]'
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#E8561A]" aria-hidden="true" />
        {variant === 'compact' ? (
          <span className="font-mono text-[11px] font-semibold tracking-[0.06em]">
            {current.label}
          </span>
        ) : (
          <span className="text-xs font-medium">{current.nativeName}</span>
        )}
        <ChevronDown
          className={`h-3 w-3 shrink-0 text-[#9AA5B1] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select website language"
          className={`absolute right-0 z-50 w-48 max-h-[300px] overflow-y-auto border border-[#F1F4F7]/18 bg-[#0B0D10]/98 py-1 shadow-2xl backdrop-blur-md ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {SITE_LOCALES.map((entry) => {
            const isActive = entry.code === locale;
            return (
              <button
                key={entry.code}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(entry.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E8561A]/18 text-[#F1F4F7]'
                    : 'text-[#CFD6DF] hover:bg-[#F1F4F7]/8 hover:text-[#F1F4F7]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[10px] font-semibold tracking-[0.06em] shrink-0 w-6 ${
                      isActive ? 'text-[#E8561A]' : 'text-[#6C7784]'
                    }`}
                  >
                    {entry.label}
                  </span>
                  <span className="truncate font-medium">{entry.nativeName}</span>
                </span>
                {isActive && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#E8561A]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
