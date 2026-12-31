import { useEffect, useRef, useState } from 'react';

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

const COPY = {
  en: {
    stagLabel: 'Distant mountain stag and fawn crossing through the mist',
    stagTitle: 'Mountain stag spotted',
    stagMsg: 'You spotted a mountain stag and fawn crossing through the misty pines.',
    flareLabel: 'Distant survivor launching an SOS flare on the north ridge',
    flareWhisper: '“Help... over here!”',
    flareMsg: '“Help... over by the north ridge!” — SOS flare and NR-04 patrol spotted.',
    beaconLabel: 'Distant fire watchtower and radio beacon',
    beaconTitle: 'Radio tower found',
    beaconCallsign: '· · · — — — · · ·',
    beaconMsg: '“Base camp, do you copy?” — North ridge radio tower transmitting.',
    toastSuffix: 'Field sighting · {found} / {total} discovered',
  },
  es: {
    stagLabel: 'Ciervo de montaña y cría cruzando entre la niebla',
    stagTitle: 'Ciervo de montaña encontrado',
    stagMsg: 'Avistaste un ciervo de montaña y su cría cruzando entre la niebla.',
    flareLabel: 'Sobreviviente lejano lanzando una bengala SOS en la cresta norte',
    flareWhisper: '“¡Ayuda... por aquí!”',
    flareMsg: '“¡Ayuda... en la cresta norte!” — Bengala SOS y patrulla NR-04 avistadas.',
    beaconLabel: 'Torre de vigilancia y radiofaro lejano',
    beaconTitle: 'Torre de radio encontrada',
    beaconCallsign: '· · · — — — · · ·',
    beaconMsg: '“Campamento base, ¿copian?” — Torre de radio transmitiendo en la cima.',
    toastSuffix: 'Avistamiento · {found} / {total} descubiertos',
  },
} as const;

function usePulseBurst(durationMs = 1500) {
  const [bursting, setBursting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const trigger = () => {
    setBursting(false);
    window.requestAnimationFrame(() => {
      setBursting(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setBursting(false);
        timerRef.current = null;
      }, durationMs);
    });
  };

  return { bursting, trigger };
}

/**
 * Horizon 1: Misty alpine pine valley where an articulated stag and fawn cross
 * beneath drifting fog layers, cold breath puffs, and distant flying birds.
 */
export function DeerCrossingHorizon({
  discovered,
  onDiscover,
  locale = 'en',
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
  locale?: 'en' | 'es';
}) {
  const t = COPY[locale];
  const { bursting, trigger } = usePulseBurst(1700);

  return (
    <div
      aria-label="Misty mountain treeline"
      className="relative h-36 w-full overflow-hidden bg-[#0E1115] select-none sm:h-44"
    >
      {/* Sky & cold valley gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1115] via-[#17212E]/75 to-[#0B0D10]"
      />

      {/* Subtle moonlit cloud glow */}
      <div
        aria-hidden="true"
        className="easter-moon-glow pointer-events-none absolute -top-10 left-[32%] h-36 w-80 rounded-full bg-[#BBD4EC]/10 blur-3xl"
      />

      {/* Far alpine ridge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
      >
        <path
          d="M0,180 L0,104 L110,74 L210,98 L335,54 L465,92 L605,46 L745,88 L880,62 L1015,96 L1155,44 L1300,82 L1440,68 L1440,180 Z"
          fill="#151D27"
          opacity="0.82"
        />
        {/* Subtle snow glint along upper ridge */}
        <path
          d="M335,54 L365,68 L338,63 L316,72 Z M605,46 L638,64 L608,58 L580,69 Z M1155,44 L1190,62 L1158,56 L1128,68 Z"
          fill="#DCE8F5"
          opacity="0.16"
        />
      </svg>

      {/* Distant migrating birds gliding across the misty gap */}
      <div
        aria-hidden="true"
        className="easter-birds pointer-events-none absolute top-[22%] left-0 z-[5] flex items-center gap-5 text-[#9AA5B1]/45"
      >
        <svg width="16" height="8" viewBox="0 0 16 8" fill="none" stroke="currentColor" strokeWidth="1.2" className="easter-wing">
          <path d="M1,6 Q4,1 8,5 Q12,1 15,6" strokeLinecap="round" />
        </svg>
        <svg width="12" height="6" viewBox="0 0 16 8" fill="none" stroke="currentColor" strokeWidth="1.2" className="easter-wing-delay -translate-y-2">
          <path d="M1,6 Q4,1 8,5 Q12,1 15,6" strokeLinecap="round" />
        </svg>
        <svg width="10" height="5" viewBox="0 0 16 8" fill="none" stroke="currentColor" strokeWidth="1.2" className="easter-wing translate-y-1">
          <path d="M1,6 Q4,1 8,5 Q12,1 15,6" strokeLinecap="round" />
        </svg>
      </div>

      {/* Back drifting fog bank */}
      <div
        aria-hidden="true"
        className="easter-fog-slow pointer-events-none absolute inset-x-[-20%] bottom-[26%] z-[6] h-16 bg-[radial-gradient(ellipse_at_25%_50%,rgba(205,220,235,0.14),transparent_60%),radial-gradient(ellipse_at_72%_45%,rgba(190,210,230,0.12),transparent_55%)] blur-xl"
      />

      {/* Midground distant evergreen treeline (multi-tiered spruce silhouettes) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-[72%] w-full"
      >
        <path
          d="M0,160 L0,118 L24,118 L34,98 L28,98 L36,80 L31,80 L38,62 L45,80 L40,80 L48,98 L42,98 L52,118 L72,118 L82,94 L76,94 L85,72 L79,72 L87,52 L95,72 L89,72 L98,94 L92,94 L102,118 L180,118 L190,96 L184,96 L193,74 L187,74 L195,56 L203,74 L197,74 L206,96 L200,96 L210,118 L256,118 L266,92 L260,92 L269,70 L263,70 L272,50 L281,70 L275,70 L284,92 L278,92 L288,118 L404,118 L414,98 L408,98 L416,78 L411,78 L419,60 L427,78 L422,78 L430,98 L424,98 L434,118 L540,118 L552,92 L546,92 L555,70 L549,70 L558,48 L567,70 L561,70 L570,92 L564,92 L576,118 L688,118 L698,94 L692,94 L701,72 L695,72 L704,50 L713,72 L707,72 L716,94 L710,94 L720,118 L842,118 L854,96 L848,96 L857,74 L851,74 L860,54 L869,74 L863,74 L872,96 L866,96 L878,118 L1004,118 L1015,94 L1009,94 L1018,72 L1012,72 L1021,52 L1030,72 L1024,72 L1033,94 L1027,94 L1038,118 L1164,118 L1176,92 L1170,92 L1179,70 L1173,70 L1182,48 L1191,70 L1185,70 L1194,92 L1188,92 L1200,118 L1320,118 L1331,94 L1325,94 L1334,72 L1328,72 L1337,52 L1346,72 L1340,72 L1349,94 L1343,94 L1354,118 L1440,118 L1440,160 Z"
          fill="#10151C"
        />
      </svg>

      {/* Crossing Stag + Fawn interactive assembly */}
      <button
        type="button"
        onClick={() => {
          trigger();
          onDiscover({ id: 'stag', message: t.stagMsg });
        }}
        aria-label={t.stagLabel}
        title={discovered ? t.stagTitle : undefined}
        className="easter-stag group absolute bottom-6 left-0 z-10 flex items-end gap-5 cursor-pointer px-4 py-3 text-[#708094] transition-colors duration-300 hover:text-[#E6EEF7] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
      >
        {/* Discovery sonar ring */}
        {bursting && (
          <span
            aria-hidden="true"
            className="easter-ping pointer-events-none absolute top-1/2 left-1/2 h-16 w-16 rounded-full border border-[#DCEBFF]/75"
          />
        )}

        {/* Smaller trailing fawn */}
        <svg
          width="46"
          height="38"
          viewBox="0 0 60 50"
          className="easter-fawn-stride overflow-visible opacity-80 drop-shadow-[0_0_8px_rgba(220,235,255,0.16)]"
          fill="currentColor"
        >
          {/* Back legs */}
          <g className="easter-leg-a" style={{ transformOrigin: '20px 30px' }}>
            <path d="M21,29 L17,41 L19,48" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <g className="easter-leg-b" style={{ transformOrigin: '24px 30px' }}>
            <path d="M24,29 L26,40 L24,48" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Front legs */}
          <g className="easter-leg-b" style={{ transformOrigin: '36px 30px' }}>
            <path d="M36,29 L39,40 L37,48" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <g className="easter-leg-a" style={{ transformOrigin: '39px 30px' }}>
            <path d="M39,29 L35,40 L36,48" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Torso & tail */}
          <path d="M16,25 C19,21 34,20 40,23 C43,25 42,30 37,31 L20,31 C16,31 15,28 16,25 Z" />
          <path d="M16,24 L11,22 L15,27 Z" />
          {/* Neck & head */}
          <path d="M37,23 L43,14 L50,15 L52,18 L48,19 L43,18 L41,26 Z" />
          <ellipse cx="43" cy="12.5" rx="1.6" ry="3.2" transform="rotate(-18 43 12.5)" />
        </svg>

        {/* Main articulated mountain stag */}
        <div className="relative">
          {/* Cold breath mist puff from muzzle */}
          <span
            aria-hidden="true"
            className="easter-breath pointer-events-none absolute -top-1 right-0 h-2.5 w-3.5 rounded-full bg-[#DCEBF8]/45 blur-[2px]"
          />
          <span
            aria-hidden="true"
            className="easter-breath-delay pointer-events-none absolute -top-2 -right-2 h-3 w-4 rounded-full bg-[#DCEBF8]/30 blur-[3px]"
          />

          <svg
            width="82"
            height="66"
            viewBox="0 0 96 76"
            className={`easter-stag-stride overflow-visible drop-shadow-[0_0_14px_rgba(220,235,255,0.22)] transition-transform duration-500 ${
              bursting ? 'scale-105 text-[#F1F4F7]' : ''
            }`}
            fill="currentColor"
          >
            {/* Articulated back legs */}
            <g className="easter-leg-a" style={{ transformOrigin: '29px 44px' }}>
              <path
                d="M30,42 L23,58 L26,72"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
            <g className="easter-leg-b" style={{ transformOrigin: '35px 44px' }}>
              <path
                d="M35,42 L39,58 L35,72"
                stroke="currentColor"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>

            {/* Articulated front legs */}
            <g className="easter-leg-b" style={{ transformOrigin: '55px 44px' }}>
              <path
                d="M55,42 L59,57 L57,72"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
            <g className="easter-leg-a" style={{ transformOrigin: '60px 44px' }}>
              <path
                d="M60,42 L54,58 L56,72"
                stroke="currentColor"
                strokeWidth="3.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>

            {/* Muscular torso & tail */}
            <path d="M22,36 C26,29 49,28 62,33 C66,35 66,44 58,46 L30,46 C22,46 19,41 22,36 Z" />
            <path d="M22,34 L14,32 L21,39 Z" />

            {/* Subtle moonlight rim line across the back */}
            <path
              d="M27,32 C38,29 52,30 61,34"
              fill="none"
              stroke="#E6F1FC"
              strokeWidth="1.2"
              opacity={discovered || bursting ? 0.85 : 0.45}
            />

            {/* Neck, head & branching crown antlers */}
            <g className="easter-stag-head" style={{ transformOrigin: '58px 34px' }}>
              <path d="M55,34 L63,18 L73,16 L82,21 L80,25 L71,24 L65,30 L64,41 Z" />
              {/* Ear */}
              <path d="M66,18 L63,12 L68,16 Z" />
              {/* Branched antlers catching moonlight */}
              <path
                d="M68,16 L71,7 L69,2 M71,7 L78,4 M71,10 L76,9 M65,16 L60,7 L57,3 M60,7 L53,8 M62,11 L57,12"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Tiny eye glint when discovered or hovered */}
              <circle
                cx="74"
                cy="19.5"
                r="1"
                fill="#E8561A"
                className={`transition-opacity duration-300 ${
                  discovered || bursting ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              />
            </g>
          </svg>
        </div>
      </button>

      {/* Foreground drifting mist over the pine ridge */}
      <div
        aria-hidden="true"
        className="easter-fog-fast pointer-events-none absolute inset-x-[-25%] bottom-2 z-[15] h-14 bg-[radial-gradient(ellipse_at_40%_65%,rgba(220,234,248,0.16),transparent_58%),radial-gradient(ellipse_at_80%_60%,rgba(200,218,236,0.14),transparent_52%)] blur-lg"
      />

      {/* Foreground dark evergreen ridge silhouette (tiered pine silhouettes) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[46%] w-full"
      >
        <path
          d="M0,120 L0,88 L26,88 L35,72 L30,72 L38,54 L33,54 L41,36 L49,54 L44,54 L52,72 L47,72 L56,88 L156,88 L166,70 L160,70 L170,50 L164,50 L174,30 L184,50 L178,50 L188,70 L182,70 L192,88 L428,88 L438,72 L432,72 L442,54 L436,54 L445,36 L454,54 L448,54 L458,72 L452,72 L462,88 L678,88 L690,68 L684,68 L695,48 L688,48 L698,28 L708,48 L701,48 L712,68 L706,68 L718,88 L1012,88 L1022,70 L1016,70 L1026,52 L1020,52 L1030,34 L1040,52 L1034,52 L1044,70 L1038,70 L1048,88 L1278,88 L1289,68 L1283,68 L1294,48 L1288,48 L1298,28 L1308,48 L1302,48 L1313,68 L1307,68 L1318,88 L1440,88 L1440,120 Z"
          fill="#0B0D10"
        />
      </svg>
    </div>
  );
}

/**
 * Horizon 2: Stormy north ridge with a waving rescue survivor, launching SOS parachute flare,
 * smoke plume, wind-driven snow streaks, and a distant circling NR-04 helicopter flyby.
 */
export function DistantDistressHorizon({
  discovered,
  onDiscover,
  locale = 'en',
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
  locale?: 'en' | 'es';
}) {
  const t = COPY[locale];
  const [whisperVisible, setWhisperVisible] = useState(false);
  const { bursting, trigger } = usePulseBurst(1900);

  return (
    <div
      aria-label="Distant alpine ridge"
      className="relative h-40 w-full overflow-hidden bg-[#0E1115] select-none sm:h-48"
    >
      {/* Stormy dusk atmospheric sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1115] via-[#171B24]/80 to-[#0B0D10]"
      />

      {/* Ambient orange glow radiating across the ridge whenever the flare peaks */}
      <div
        aria-hidden="true"
        className={`easter-flare-sky-glow pointer-events-none absolute right-[20%] bottom-[26%] h-44 w-72 rounded-full bg-[radial-gradient(circle,rgba(232,86,26,0.34)_0%,rgba(232,86,26,0.08)_50%,transparent_75%)] blur-2xl sm:right-[24%] ${
          bursting ? '!opacity-100 !scale-125' : ''
        }`}
      />

      {/* Far storm ridge silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
      >
        <path
          d="M0,180 L0,118 L120,86 L255,112 L410,56 L545,98 L690,66 L830,96 L985,48 L1120,88 L1275,66 L1440,104 L1440,180 Z"
          fill="#141A24"
        />
      </svg>

      {/* Distant circling rescue helicopter (NR-04) with sweeping searchlight cone */}
      <div
        aria-hidden="true"
        className="easter-heli pointer-events-none absolute top-[18%] left-0 z-[8] flex items-center"
      >
        <div className="relative">
          {/* Downward searchlight cone aligned cleanly under cockpit nose */}
          <div
            className="easter-heli-beam absolute top-[11px] -left-7 h-24 w-28 origin-top bg-gradient-to-b from-[#EBF4FF]/24 via-[#DCEBFF]/7 to-transparent"
            style={{ clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)' }}
          />
          {/* Tiny spinning rotor blur + fuselage silhouette */}
          <svg width="46" height="18" viewBox="0 0 46 18" className="text-[#8898AA]/85" fill="currentColor">
            <rect x="6" y="1" width="32" height="1.5" rx="0.75" className="easter-rotor" style={{ transformOrigin: '22px 1.75px' }} />
            <path d="M21,2 L23,2 L23,6 L21,6 Z" />
            <path d="M6,8 L18,8 C20,6 28,6 32,9 C34,10.5 34,12.5 30,13 L18,13 L8,10 L4,11 L3,6 L5,6 L6,8 Z" />
            <path d="M18,15 L31,15" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="29" cy="10" r="1.4" fill="#E8561A" className="easter-heli-strobe" />
            <circle cx="4.5" cy="7" r="1.1" fill="#F1F4F7" className="easter-heli-strobe-delay" />
          </svg>
        </div>
      </div>

      {/* Subtle diagonal wind-driven snow / sleet streaks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[9] overflow-hidden opacity-40">
        {[
          { left: '8%', delay: '0s', dur: '3.2s' },
          { left: '22%', delay: '1.1s', dur: '2.7s' },
          { left: '37%', delay: '0.4s', dur: '3.5s' },
          { left: '54%', delay: '1.8s', dur: '2.9s' },
          { left: '68%', delay: '0.7s', dur: '3.1s' },
          { left: '82%', delay: '1.4s', dur: '2.6s' },
          { left: '93%', delay: '0.2s', dur: '3.4s' },
        ].map((streak, idx) => (
          <span
            key={idx}
            className="easter-wind-streak absolute -top-8 h-10 w-[1px] rotate-[22deg] bg-gradient-to-b from-transparent via-[#DCE8F5]/65 to-transparent"
            style={{ left: streak.left, animationDelay: streak.delay, animationDuration: streak.dur }}
          />
        ))}
      </div>

      {/* Survivor grounded on the north ridge + launching SOS parachute flare + smoke plume */}
      <div className="absolute right-[22%] bottom-[22%] z-10 flex flex-col items-center sm:right-[26%]">
        {/* Rising flare projectile, glowing smoke plume & descending parachute flare */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 ${
            bursting ? 'easter-flare-burst' : 'easter-flare-cycle'
          }`}
        >
          {/* Smoke trail behind flare */}
          <span className="easter-smoke-puff absolute top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#C97B59]/35 blur-[3px]" />
          <span className="easter-smoke-puff-delay absolute top-5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[#8D7D78]/25 blur-[4px]" />
          {/* Tiny parachute canopy */}
          <svg
            width="18"
            height="10"
            viewBox="0 0 18 10"
            className="absolute -top-3 left-1/2 -translate-x-1/2 text-[#F5C9A8]/70"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <path d="M2,7 Q9,-1 16,7" fill="rgba(245,201,168,0.22)" />
            <path d="M3,7 L9,10 M15,7 L9,10" opacity="0.65" />
          </svg>
          {/* Intense glowing flare star */}
          <span className="relative block h-2.5 w-2.5 rounded-full bg-[#FFF0DB] shadow-[0_0_12px_4px_rgba(232,86,26,0.95),0_0_32px_14px_rgba(232,86,26,0.55)]" />
        </div>

        {/* Discovery ripple */}
        {bursting && (
          <span
            aria-hidden="true"
            className="easter-ping pointer-events-none absolute top-1/2 left-1/2 h-16 w-16 rounded-full border border-[#E8561A]/80"
          />
        )}

        <button
          type="button"
          onMouseEnter={() => setWhisperVisible(true)}
          onMouseLeave={() => setWhisperVisible(false)}
          onFocus={() => setWhisperVisible(true)}
          onBlur={() => setWhisperVisible(false)}
          onClick={() => {
            setWhisperVisible(true);
            trigger();
            onDiscover({ id: 'flare', message: t.flareMsg });
          }}
          aria-label={t.flareLabel}
          className="relative flex items-end gap-2 p-2.5 cursor-pointer text-[#7E8A98] transition-colors duration-300 hover:text-[#F1F4F7] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
        >
          {/* Floating distress whisper */}
          <span
            className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.06em] text-[#F5C9A8]/90 transition-all duration-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
              whisperVisible || discovered || bursting
                ? 'translate-y-0 opacity-100'
                : 'translate-y-1 opacity-0'
            }`}
          >
            {t.flareWhisper}
          </span>

          {/* Tiny flickering emergency campfire on the rock ledge */}
          <span aria-hidden="true" className="relative mb-0.5 flex items-end justify-center">
            <span className="easter-ember h-2 w-2 rounded-full bg-[#E8561A] shadow-[0_0_12px_4px_rgba(232,86,26,0.7)]" />
          </span>

          {/* Detailed rescued survivor silhouette (parka, pack, sweeping headlamp) */}
          <div className="relative">
            <span
              aria-hidden="true"
              className="easter-headlamp pointer-events-none absolute top-[6px] left-[13px] h-6 w-20 origin-left bg-gradient-to-r from-[#FFF5DF]/40 via-[#DCEBFF]/12 to-transparent"
              style={{ clipPath: 'polygon(0% 42%, 100% 0%, 100% 100%, 0% 58%)' }}
            />
            <svg width="28" height="32" viewBox="0 0 28 32" fill="currentColor" className="drop-shadow-[0_0_6px_rgba(232,86,26,0.3)]">
              {/* Backpack */}
              <rect x="6" y="10" width="5" height="10" rx="1.5" opacity="0.85" />
              {/* Parka torso */}
              <path d="M10,11 C10,9 18,9 18,11 L19,21 L9,21 Z" />
              {/* Legs */}
              <path d="M11.5,21 L10,30 M16.5,21 L18,30" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              {/* Head & hood */}
              <circle cx="14" cy="6.2" r="3.2" />
              {/* Dynamic waving rescue arms */}
              <g className="easter-arm-left" style={{ transformOrigin: '10px 12px' }}>
                <path d="M10,12 L4,4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <g className="easter-arm-right" style={{ transformOrigin: '18px 12px' }}>
                <path d="M18,12 L24,3.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="24" cy="3.5" r="1.6" fill="#FFCE9E" className="easter-flare-hand" />
              </g>
            </svg>
          </div>
        </button>
      </div>

      {/* Closer ridge masking base */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[44%] w-full"
      >
        <path
          d="M0,160 L0,90 L175,60 L355,94 L545,66 L760,104 L960,68 L1175,92 L1315,72 L1440,86 L1440,160 Z"
          fill="#0B0D10"
        />
      </svg>
    </div>
  );
}

/**
 * Horizon 3: Cliffside fire watchtower and radio mast with Morse-code signal rings,
 * sweeping volumetric searchlight, warm cabin window glow, and drifting night mist.
 */
export function RidgeBeaconHorizon({
  discovered,
  onDiscover,
  locale = 'en',
}: {
  discovered: boolean;
  onDiscover: (discovery: EasterEggDiscovery) => void;
  locale?: 'en' | 'es';
}) {
  const t = COPY[locale];
  const { bursting, trigger } = usePulseBurst(1700);

  return (
    <div
      aria-label="Dark mountain horizon"
      className="relative h-32 w-full overflow-hidden bg-[#0E1115] select-none sm:h-40"
    >
      {/* Night sky gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1115] via-[#111927]/85 to-[#080A0C]"
      />

      {/* Faint cold alpine aurora shimmer */}
      <div
        aria-hidden="true"
        className="easter-aurora pointer-events-none absolute -top-10 left-[10%] h-28 w-[65%] rounded-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(120,175,220,0.12),transparent_68%)] blur-2xl"
      />

      {/* Twinkling stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[
          { left: '8%', top: '18%', delay: '0s' },
          { left: '24%', top: '12%', delay: '1.1s' },
          { left: '42%', top: '22%', delay: '0.5s' },
          { left: '58%', top: '14%', delay: '1.9s' },
          { left: '72%', top: '20%', delay: '0.8s' },
          { left: '86%', top: '13%', delay: '2.4s' },
          { left: '94%', top: '28%', delay: '1.4s' },
        ].map((star, idx) => (
          <span
            key={idx}
            className="ny-star absolute h-[2px] w-[2px] rounded-full bg-[#DCE8F5]"
            style={{ left: star.left, top: star.top, animationDelay: star.delay }}
          />
        ))}
      </div>

      {/* Detailed fire watchtower & radio mast assembly (with cabin-anchored searchlights & concentric rings) */}
      <button
        type="button"
        onClick={() => {
          trigger();
          onDiscover({ id: 'beacon', message: t.beaconMsg });
        }}
        aria-label={t.beaconLabel}
        title={discovered ? t.beaconTitle : undefined}
        className="group absolute bottom-[22%] left-[15.5%] z-10 flex flex-col items-center p-2 cursor-pointer text-[#4C596A] transition-colors duration-300 hover:text-[#CBD6E2] focus-visible:outline-1 focus-visible:outline-[#E8561A]"
      >
        {/* Subtle Morse callsign caption on hover/discovered */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.2em] text-[#E8561A]/90 transition-opacity duration-300 ${
            discovered || bursting ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {t.beaconCallsign}
        </span>

        {/* Blinking mast beacon light with concentric expanding radio rings */}
        <span className="relative mb-0.5 flex h-2 w-2 items-center justify-center">
          <span
            aria-hidden="true"
            className={`easter-radio-ring pointer-events-none absolute top-1/2 left-1/2 h-11 w-11 rounded-full border border-[#E8561A]/70 ${
              bursting ? '!border-[#FFF0DB]' : ''
            }`}
          />
          <span
            aria-hidden="true"
            className="easter-radio-ring-delay pointer-events-none absolute top-1/2 left-1/2 h-11 w-11 rounded-full border border-[#E8561A]/45"
          />
          <span
            aria-hidden="true"
            className={`easter-beacon h-2 w-2 rounded-full bg-[#E8561A] shadow-[0_0_12px_4px_rgba(232,86,26,0.9),0_0_24px_8px_rgba(232,86,26,0.45)] ${
              bursting ? 'scale-150 !opacity-100' : ''
            }`}
          />
        </span>

        {/* Watchtower SVG + cabin-anchored volumetric searchlights */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="easter-beam-main pointer-events-none absolute top-[-34px] left-[22px] -z-10 h-14 w-64 origin-bottom-left bg-gradient-to-tr from-[#F5E7CE]/26 via-[#DCEBFF]/8 to-transparent"
            style={{ clipPath: 'polygon(0% 100%, 100% 0%, 100% 62%)' }}
          />
          <div
            aria-hidden="true"
            className="easter-beam-secondary pointer-events-none absolute top-[-30px] left-[22px] -z-10 h-12 w-56 origin-bottom-left bg-gradient-to-r from-[#DCEBFF]/16 via-transparent to-transparent"
            style={{ clipPath: 'polygon(0% 92%, 100% 0%, 100% 100%)' }}
          />

          <svg width="42" height="54" viewBox="0 0 42 54" fill="none" stroke="currentColor" strokeWidth="1.4">
            {/* Antenna mast */}
            <path d="M21,0 L21,12 M17,5 L25,5 M18.5,8.5 L23.5,8.5" strokeWidth="1.2" />
            {/* Cabin roof */}
            <path d="M11,13 L31,13 L28,10 L14,10 Z" fill="currentColor" />
            {/* Cabin body */}
            <rect x="13" y="13" width="16" height="9" fill="#0B0E14" stroke="currentColor" strokeWidth="1.3" />
            {/* Warm amber lit watchtower windows */}
            <rect
              x="15"
              y="15"
              width="4.5"
              height="4"
              fill="#F5A65B"
              stroke="none"
              className={`transition-opacity duration-300 ${
                discovered || bursting ? 'opacity-100' : 'easter-cabin-glow'
              }`}
            />
            <rect
              x="22.5"
              y="15"
              width="4.5"
              height="4"
              fill="#F5A65B"
              stroke="none"
              className={`transition-opacity duration-300 ${
                discovered || bursting ? 'opacity-100' : 'easter-cabin-glow'
              }`}
            />
            {/* Catwalk balcony */}
            <path d="M9,22 L33,22 M9,19 L9,22 M33,19 L33,22 M9,19.5 L33,19.5" strokeWidth="1.2" />
            {/* Lattice steel support legs & X-bracing */}
            <path d="M14,22 L9,54 M28,22 L33,54" strokeWidth="1.6" />
            <path d="M12.5,32 L29.5,32 M11,43 L31,43" strokeWidth="1.2" />
            <path d="M14,22 L29.5,32 M28,22 L12.5,32 M12.5,32 L31,43 M29.5,32 L11,43 M11,43 L33,54 M31,43 L9,54" strokeWidth="1" opacity="0.85" />
          </svg>
        </div>
      </button>

      {/* Low ground mist drifting above the footer ridge */}
      <div
        aria-hidden="true"
        className="easter-fog-slow pointer-events-none absolute inset-x-[-20%] bottom-2 z-[15] h-10 bg-[radial-gradient(ellipse_at_25%_55%,rgba(200,218,236,0.12),transparent_58%),radial-gradient(ellipse_at_70%_50%,rgba(190,210,230,0.1),transparent_55%)] blur-md"
      />

      {/* Foreground mountain silhouette blending into footer */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[44%] w-full"
      >
        <path
          d="M0,120 L0,68 L115,48 L245,70 L395,44 L560,72 L735,50 L915,68 L1095,44 L1265,64 L1440,50 L1440,120 Z"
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
  locale = 'en',
}: {
  message: string | null;
  foundCount: number;
  totalCount?: number;
  locale?: 'en' | 'es';
}) {
  if (!message) {
    return null;
  }

  const subtitle = COPY[locale].toastSuffix
    .replace('{found}', String(foundCount))
    .replace('{total}', String(totalCount));

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 border border-[#E8561A]/40 bg-[#111418]/96 px-4 py-3 text-center backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.55)] animate-modal-enter"
    >
      <p className="text-xs leading-relaxed text-[#F1F4F7] sm:text-sm">{message}</p>
      <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-[#E8561A] uppercase tabular-nums">
        {subtitle}
      </p>
    </div>
  );
}
