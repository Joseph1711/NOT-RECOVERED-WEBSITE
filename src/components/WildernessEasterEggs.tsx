import { useEffect, useState } from 'react';

export type EasterEggId = 'stag' | 'flare' | 'beacon';

export interface EasterEggDiscovery {
  id: EasterEggId;
  message: string;
}

const EASTER_EGG_STORAGE_KEY = 'not-recovered-discoveries-v1';

export function loadDiscoveredEggs(): EasterEggId[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(EASTER_EGG_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is EasterEggId => id === 'stag' || id === 'flare' || id === 'beacon')
      : [];
  } catch {
    return [];
  }
}

export function saveDiscoveredEggs(ids: EasterEggId[]): void {
  try {
    window.localStorage.setItem(EASTER_EGG_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Horizon 1: Misty treeline where a distant stag slowly crosses.
 */
export function DeerCrossingHorizon({
  discovered,
  onDiscover,
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
}) {
  return (
    <div
      aria-label="Misty mountain treeline"
      className="relative h-24 w-full overflow-hidden bg-[#0E1115] select-none sm:h-28"
    >
      {/* Distant fog wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#1C232D]/35 to-[#0B0D10]"
      />

      {/* Far mountain haze silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
      >
        <path
          d="M0,120 L0,76 L110,58 L220,72 L340,48 L470,69 L600,44 L735,66 L870,52 L1020,71 L1160,42 L1305,64 L1440,54 L1440,120 Z"
          fill="#151A22"
          opacity="0.7"
        />
      </svg>

      {/* Crossing stag silhouette (interactive easter egg) */}
      <button
        type="button"
        onClick={() =>
          onDiscover({
            id: 'stag',
            message: 'You spotted a mountain stag crossing through the mist.',
          })
        }
        aria-label="Distant stag in the mist"
        title={discovered ? 'Mountain stag spotted' : undefined}
        className="easter-stag group absolute bottom-6 left-0 z-10 cursor-pointer p-2 text-[#46515E]/85 transition-colors hover:text-[#CFD6DF] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
      >
        <svg
          width="54"
          height="42"
          viewBox="0 0 54 42"
          fill="currentColor"
          className="easter-stag-stride drop-shadow-[0_0_8px_rgba(241,244,247,0.12)]"
        >
          {/* Antlers */}
          <path
            d="M41,9 L44,2 M42,6 L47,5 M39,8 L38,1 M38,4 L34,3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Head & neck */}
          <path d="M36,15 L40,9 L46,11 L45,14 L40,14 L36,20 Z" />
          {/* Body */}
          <ellipse cx="26" cy="22" rx="12" ry="5.5" />
          {/* Tail */}
          <path d="M14,20 L10,22 L14,24 Z" />
          {/* Legs */}
          <path
            d="M34,26 L36,39 M30,26 L28,39 M21,26 L23,39 M17,26 L14,39"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Foreground dark pine ridge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[62%] w-full"
      >
        <path
          d="M0,120 L0,96 L35,96 L48,58 L61,96 L90,96 L100,72 L110,96 L180,96 L192,62 L204,96 L280,96 L310,90 L380,96 L435,96 L446,66 L457,96 L520,96 L650,94 L720,96 L732,54 L744,96 L760,96 L770,74 L780,96 L890,96 L970,92 L1060,96 L1072,62 L1084,96 L1180,96 L1240,90 L1330,96 L1342,58 L1354,96 L1440,96 L1440,120 Z"
          fill="#0B0D10"
        />
      </svg>
    </div>
  );
}

/**
 * Horizon 2: Cold alpine ridge with a tiny distant hiker waving beside an intermittent SOS flare.
 */
export function DistantDistressHorizon({
  discovered,
  onDiscover,
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
}) {
  const [whisperVisible, setWhisperVisible] = useState(false);

  return (
    <div
      aria-label="Distant alpine ridge"
      className="relative h-28 w-full overflow-hidden bg-[#0E1115] select-none sm:h-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#1B1D24]/40 to-[#0B0D10]"
      />

      {/* Far mountain ridge silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
      >
        <path
          d="M0,140 L0,96 L140,70 L280,92 L430,52 L560,84 L710,60 L850,82 L995,44 L1120,76 L1265,58 L1440,86 L1440,140 Z"
          fill="#141820"
        />
      </svg>

      {/* Distant person calling for help + faint flare glow on the ridge */}
      <div className="absolute bottom-[46%] right-[24%] z-10 flex flex-col items-center sm:right-[28%]">
        {/* Intermittent distant flare arc */}
        <span
          aria-hidden="true"
          className="easter-flare pointer-events-none mb-1 h-2 w-2 rounded-full bg-[#E8561A] shadow-[0_0_16px_6px_rgba(232,86,26,0.65)]"
        />

        <button
          type="button"
          onMouseEnter={() => setWhisperVisible(true)}
          onMouseLeave={() => setWhisperVisible(false)}
          onFocus={() => setWhisperVisible(true)}
          onBlur={() => setWhisperVisible(false)}
          onClick={() => {
            setWhisperVisible(true);
            onDiscover({
              id: 'flare',
              message: '“Help... over by the north ridge!” — Distress signal spotted.',
            });
          }}
          aria-label="Distant figure signaling for help"
          className="relative flex flex-col items-center p-2 cursor-pointer text-[#6C7784]/65 transition-colors hover:text-[#F1F4F7] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
        >
          {/* Faint floating voice whisper on hover / click */}
          <span
            className={`pointer-events-none absolute -top-6 whitespace-nowrap font-mono text-[10px] tracking-[0.06em] text-[#CFD6DF]/80 transition-opacity duration-300 ${
              whisperVisible || discovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            &ldquo;Help... over here.&rdquo;
          </span>

          <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor">
            <circle cx="10" cy="4.5" r="2.2" />
            <path
              d="M10,7 L10,14 M10,14 L7.5,20 M10,14 L12.5,20"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            {/* Waving arms */}
            <path
              className="easter-wave"
              d="M10,9 L4.5,4.5 M10,9 L15.5,4.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Closer ridge masking base */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[48%] w-full"
      >
        <path
          d="M0,140 L0,78 L180,54 L360,82 L540,62 L760,92 L950,64 L1180,84 L1320,66 L1440,80 L1440,140 Z"
          fill="#0B0D10"
        />
      </svg>
    </div>
  );
}

/**
 * Horizon 3: Watchtower ridge above the footer with a distant blinking amber beacon.
 */
export function RidgeBeaconHorizon({
  discovered,
  onDiscover,
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
}) {
  return (
    <div
      aria-label="Dark mountain horizon"
      className="relative h-20 w-full overflow-hidden bg-[#0E1115] select-none sm:h-24"
    >
      {/* Faint sweeping searchlight beam */}
      <div
        aria-hidden="true"
        className="easter-beam pointer-events-none absolute bottom-6 left-[18%] h-24 w-48 origin-bottom-left bg-gradient-to-tr from-[#F1F4F7]/12 via-[#F1F4F7]/4 to-transparent"
      />

      {/* Tiny distant watchtower / radio mast */}
      <button
        type="button"
        onClick={() =>
          onDiscover({
            id: 'beacon',
            message: '“Base camp, do you copy?” — Distant radio tower located.',
          })
        }
        aria-label="Distant radio tower beacon"
        title={discovered ? 'Radio tower found' : undefined}
        className="absolute bottom-5 left-[17%] z-10 flex flex-col items-center p-2 cursor-pointer text-[#1F2630] transition-colors hover:text-[#9AA5B1] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
      >
        <span
          aria-hidden="true"
          className="easter-beacon mb-0.5 h-1.5 w-1.5 rounded-full bg-[#E8561A] shadow-[0_0_10px_3px_rgba(232,86,26,0.75)]"
        />
        <svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M7,0 L7,6 M3,6 L11,6 M4,6 L2,22 M10,6 L12,22 M3.2,13 L10.8,13" />
        </svg>
      </button>

      {/* Foreground silhouette into footer */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[60%] w-full"
      >
        <path
          d="M0,100 L0,62 L120,48 L260,64 L420,44 L590,68 L760,52 L930,66 L1110,46 L1270,62 L1440,50 L1440,100 Z"
          fill="#080A0C"
        />
      </svg>
    </div>
  );
}

/**
 * Quiet auto-dismissing discovery toast shown only when a user finds a hidden easter egg.
 */
export function DiscoveryToast({
  message,
  foundCount,
  totalCount = 3,
}: {
  message: string | null;
  foundCount: number;
  totalCount?: number;
}) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 border border-[#F1F4F7]/18 bg-[#111418]/96 px-4 py-3 text-center backdrop-blur-md animate-modal-enter"
    >
      <p className="text-xs leading-relaxed text-[#F1F4F7] sm:text-sm">{message}</p>
      <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-[#E8561A] uppercase tabular-nums">
        Field sighting · {foundCount} / {totalCount} discovered
      </p>
    </div>
  );
}
