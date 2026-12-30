const ADMIN_PASSPHRASE_SHA256 =
  'fdaa125fe24f38a3f55630fcc5de684a02ccb17575201c9802dc68785e7b824a';

export const ADMIN_TAP_TARGET = 3;
export const ADMIN_TAP_WINDOW_MS = 2500;

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyAdminPassphrase(candidate: string): Promise<boolean> {
  const normalized = candidate.trim();
  if (!normalized) {
    return false;
  }
  const hash = await sha256Hex(normalized);
  return hash === ADMIN_PASSPHRASE_SHA256;
}

export interface TapState {
  count: number;
  lastTapAt: number;
}

export function advanceTapCounter(
  state: TapState,
  nowMs: number,
  target = ADMIN_TAP_TARGET,
  windowMs = ADMIN_TAP_WINDOW_MS
): { nextState: TapState; triggered: boolean } {
  const isWithinWindow = state.lastTapAt > 0 && nowMs - state.lastTapAt <= windowMs;
  const nextCount = isWithinWindow ? state.count + 1 : 1;

  if (nextCount >= target) {
    return {
      nextState: { count: 0, lastTapAt: 0 },
      triggered: true,
    };
  }

  return {
    nextState: { count: nextCount, lastTapAt: nowMs },
    triggered: false,
  };
}

export function isAdminKeyboardShortcut(event: {
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  code: string;
  key?: string;
}): boolean {
  const mod = event.ctrlKey || event.metaKey;
  const keyLower = event.key?.toLowerCase();
  // Primary combo: Ctrl+Alt+A (or Cmd+Option+A on Mac)
  if (mod && event.altKey && !event.shiftKey && (event.code === 'KeyA' || keyLower === 'a')) {
    return true;
  }
  // Alternate combo: Ctrl+Shift+. (Period)
  if (mod && event.shiftKey && !event.altKey && (event.code === 'Period' || event.key === '.')) {
    return true;
  }
  return false;
}
