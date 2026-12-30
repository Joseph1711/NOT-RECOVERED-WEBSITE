import { Image as ImageIcon } from 'lucide-react';

interface ImagePlaceholderProps {
  label: string;
  sublabel?: string;
  aspectClass?: string;
}

export function ImagePlaceholder({
  label,
  sublabel = 'Provide owner asset to populate this slot',
  aspectClass = 'aspect-[4/3]',
}: ImagePlaceholderProps) {
  return (
    <div
      className={`placeholder-surface relative flex ${aspectClass} w-full flex-col items-center justify-center gap-2.5 border border-dashed border-[#F1F4F7]/18 px-6 text-center`}
    >
      <div className="flex h-10 w-10 items-center justify-center border border-[#F1F4F7]/14 bg-[#0B0D10]/70 text-[#9AA5B1]">
        <ImageIcon className="h-4 w-4" aria-hidden="true" />
      </div>
      <p className="text-xs font-medium tracking-[0.03em] text-[#CFD6DF]">{label}</p>
      <p className="text-[11px] leading-relaxed text-[#6C7784]">{sublabel}</p>
    </div>
  );
}
