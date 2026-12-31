import { useEffect, useState } from 'react';
import { getVideoBlob } from '../utils/videoStore';
import { extractVideoBlobId, isIndexedDbVideoSrc } from '../utils/videoValidation';

export interface ResolvedVideoState {
  url: string | null;
  loading: boolean;
  missing: boolean;
}

/**
 * Resolves a HeroVideoItem source string to a playable URL.
 * Remote/local paths pass through immediately; `idb://<id>` entries are loaded
 * from IndexedDB as a managed object URL and revoked cleanly on change/unmount.
 */
export function useResolvedVideoSrc(src: string | undefined | null): ResolvedVideoState {
  const [state, setState] = useState<ResolvedVideoState>(() => {
    if (!src) return { url: null, loading: false, missing: false };
    if (isIndexedDbVideoSrc(src)) return { url: null, loading: true, missing: false };
    return { url: src, loading: false, missing: false };
  });

  useEffect(() => {
    if (!src) {
      setState({ url: null, loading: false, missing: false });
      return;
    }

    if (!isIndexedDbVideoSrc(src)) {
      setState({ url: src, loading: false, missing: false });
      return;
    }

    const blobId = extractVideoBlobId(src);
    if (!blobId) {
      setState({ url: null, loading: false, missing: true });
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    setState({ url: null, loading: true, missing: false });

    void getVideoBlob(blobId)
      .then((blob) => {
        if (cancelled) return;
        if (!blob) {
          setState({ url: null, loading: false, missing: true });
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setState({ url: objectUrl, loading: false, missing: false });
      })
      .catch(() => {
        if (!cancelled) {
          setState({ url: null, loading: false, missing: true });
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  return state;
}
