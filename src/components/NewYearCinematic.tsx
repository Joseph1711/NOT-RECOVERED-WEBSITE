import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { getNewYearYearLabel } from '../utils/newYear';

interface NewYearCinematicProps {
  isOpen: boolean;
  onClose: () => void;
  kicker: string;
  headline: string;
  subtext: string;
  closeLabel: string;
  editionLabel: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const SPARK_COLORS = ['#F5C472', '#E8561A', '#F1F4F7', '#F29F58'];

export function NewYearCinematic({
  isOpen,
  onClose,
  kicker,
  headline,
  subtext,
  closeLabel,
  editionLabel,
}: NewYearCinematicProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yearLabel = getNewYearYearLabel();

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

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastBurst = 0;
    const sparks: Spark[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = () => {
      const cx = width * (0.14 + Math.random() * 0.72);
      const cy = height * (0.1 + Math.random() * 0.22);
      const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)] ?? '#F5C472';
      const count = 24;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 0.8 + Math.random() * 1.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          life: 0,
          maxLife: 58 + Math.random() * 40,
          color,
          size: 1.2 + Math.random() * 1.4,
        });
      }
    };

    resize();
    spawnBurst();
    window.addEventListener('resize', resize);

    const frame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      if (time - lastBurst > 1550 && sparks.length < 160) {
        spawnBurst();
        lastBurst = time;
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i]!;
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.018;
        s.vx *= 0.985;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-year-cinematic-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#06080B]/92 p-4 sm:p-8 backdrop-blur-md animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-5xl flex-col overflow-hidden border border-[#F1F4F7]/18 bg-[#090D14] shadow-2xl animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute right-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center border border-[#F1F4F7]/25 bg-[#0B0D10]/70 text-[#F1F4F7] backdrop-blur-sm transition-colors hover:border-[#E8561A] hover:text-[#E8561A] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Alpine Mountain + Animated Waterfall Scene */}
        <div className="relative aspect-[16/9] min-h-[420px] w-full overflow-hidden bg-gradient-to-b from-[#060A11] via-[#0F1B2C] to-[#1A293B]">
          {/* Subtle stars in upper sky */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[
              { left: '9%', top: '12%', delay: '0s' },
              { left: '20%', top: '8%', delay: '0.8s' },
              { left: '34%', top: '16%', delay: '1.6s' },
              { left: '49%', top: '7%', delay: '0.4s' },
              { left: '66%', top: '11%', delay: '2.1s' },
              { left: '79%', top: '9%', delay: '1.1s' },
              { left: '90%', top: '20%', delay: '2.8s' },
              { left: '5%', top: '26%', delay: '1.9s' },
              { left: '16%', top: '29%', delay: '0.5s' },
              { left: '84%', top: '28%', delay: '1.4s' },
            ].map((star, idx) => (
              <span
                key={idx}
                className="ny-star absolute h-1 w-1 rounded-full bg-[#F1F4F7]"
                style={{ left: star.left, top: star.top, animationDelay: star.delay }}
              />
            ))}
          </div>

          {/* Moonlight glow above central ridge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[34%] h-44 w-44 -translate-x-1/2 rounded-full bg-[#BBD6F2]/12 blur-3xl"
          />

          {/* Firework sparks canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Layered alpine mountains + animated waterfall SVG */}
          <svg
            viewBox="0 0 1200 675"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-0 h-full w-full"
          >
            <defs>
              <linearGradient id="nySkyMist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A293B" stopOpacity="0" />
                <stop offset="100%" stopColor="#070A0F" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="nyWaterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F0F7FF" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#86B4DD" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#DCEEFF" stopOpacity="0.94" />
              </linearGradient>
              <linearGradient id="nySnowCap" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F1F4F7" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#7C96B3" stopOpacity="0.12" />
              </linearGradient>
              <linearGradient id="nyPeakBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#223247" />
                <stop offset="100%" stopColor="#101824" />
              </linearGradient>
              <linearGradient id="nyCliffLeft" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#192433" />
                <stop offset="100%" stopColor="#0B111A" />
              </linearGradient>
              <linearGradient id="nyCliffRight" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16202F" />
                <stop offset="100%" stopColor="#0A0F18" />
              </linearGradient>
            </defs>

            {/* Distant alpine peaks */}
            <path
              d="M0 490 L125 365 L245 435 L395 295 L540 410 L690 310 L835 395 L985 285 L1120 375 L1200 340 L1200 675 L0 675 Z"
              fill="url(#nyPeakBack)"
            />
            {/* Distant snow highlights */}
            <path d="M395 295 L448 358 L402 340 L370 362 L348 338 Z" fill="url(#nySnowCap)" />
            <path d="M690 310 L735 362 L695 346 L662 368 Z" fill="url(#nySnowCap)" />
            <path d="M985 285 L1035 345 L990 328 L956 352 Z" fill="url(#nySnowCap)" />

            {/* Mid-ground ridge framing the waterfall gorge */}
            <path
              d="M0 505 L165 415 L350 450 L505 408 L544 432 L566 675 L0 675 Z"
              fill="url(#nyCliffLeft)"
            />
            <path
              d="M1200 495 L1035 402 L860 442 L700 404 L656 432 L634 675 L1200 675 Z"
              fill="url(#nyCliffRight)"
            />

            {/* Waterfall rocky gorge backdrop */}
            <rect x="542" y="430" width="116" height="245" fill="#090E16" />

            {/* Waterfall crest foam */}
            <ellipse cx="600" cy="434" rx="48" ry="8" fill="#E9F3FC" opacity="0.82" />

            {/* Cascading waterfall streams */}
            <rect x="556" y="432" width="88" height="205" fill="url(#nyWaterGrad)" opacity="0.74" />
            <g className="ny-waterfall-flow">
              <rect x="564" y="425" width="9" height="72" rx="4" fill="#F1F4F7" opacity="0.75" />
              <rect x="586" y="455" width="12" height="90" rx="6" fill="#FFFFFF" opacity="0.85" />
              <rect x="609" y="420" width="8" height="78" rx="4" fill="#E6F2FF" opacity="0.68" />
              <rect x="626" y="448" width="10" height="74" rx="5" fill="#F1F4F7" opacity="0.72" />
              <rect x="572" y="520" width="11" height="82" rx="5" fill="#FFFFFF" opacity="0.74" />
              <rect x="598" y="512" width="13" height="96" rx="6.5" fill="#E6F2FF" opacity="0.82" />
            </g>
            <g className="ny-waterfall-flow-delay">
              <rect x="560" y="430" width="7" height="65" rx="3.5" fill="#FFFFFF" opacity="0.65" />
              <rect x="592" y="438" width="9" height="80" rx="4.5" fill="#F1F4F7" opacity="0.78" />
              <rect x="617" y="432" width="7" height="72" rx="3.5" fill="#FFFFFF" opacity="0.7" />
            </g>

            {/* Waterfall plunge pool & animated mist */}
            <ellipse
              cx="600"
              cy="632"
              rx="170"
              ry="34"
              fill="#CFE4F7"
              opacity="0.28"
              className="ny-mist-pulse"
            />
            <ellipse
              cx="600"
              cy="638"
              rx="105"
              ry="20"
              fill="#F1F4F7"
              opacity="0.46"
              className="ny-mist-pulse"
            />

            {/* Foreground alpine pine silhouettes */}
            <path
              d="M0 675 L0 555 L42 522 L76 560 L118 502 L158 566 L205 528 L248 584 L335 612 L448 642 L535 648 L665 648 L760 638 L885 604 L952 536 L998 574 L1052 508 L1098 564 L1152 518 L1200 558 L1200 675 Z"
              fill="#06090D"
            />

            {/* Atmospheric fade */}
            <rect x="0" y="510" width="1200" height="165" fill="url(#nySkyMist)" />
          </svg>

          {/* Upper-sky New Year typography (clear separation above the peaks & waterfall) */}
          <div className="relative z-20 flex h-full flex-col items-center justify-start px-6 pt-12 text-center sm:pt-14 md:pt-16">
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#F5C472] uppercase drop-shadow">
              {kicker} · {editionLabel}
            </p>
            <h2
              id="new-year-cinematic-title"
              className="mt-2.5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-none tracking-[0.04em] text-[#F1F4F7] drop-shadow-[0_6px_26px_rgba(0,0,0,0.85)]"
            >
              {headline}
            </h2>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-[0.14em] text-[#E8561A] sm:text-3xl drop-shadow">
              {yearLabel}
            </p>
            <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#E3E9F0] sm:text-sm drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              {subtext}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
