const DB_NAME = 'not-recovered-videos-db';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open video storage.'));
  });
}

export async function saveVideoBlob(id: string, blob: Blob): Promise<void> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Unable to save video in browser storage.'));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error ?? new Error('Saving video was aborted.'));
    };
  });
}

export async function getVideoBlob(id: string): Promise<Blob | null> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const result = req.result;
      resolve(result instanceof Blob ? result : null);
    };
    req.onerror = () => reject(req.error ?? new Error('Unable to read saved video.'));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
  });
}

export async function deleteVideoBlob(id: string): Promise<void> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Unable to delete video.'));
    };
  });
}

export async function clearAllVideoBlobs(): Promise<void> {
  try {
    const db = await openVideoDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Unable to clear saved videos.'));
      };
    });
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function pruneUnusedVideoBlobs(keepIds: Set<string>): Promise<void> {
  try {
    const db = await openVideoDb();
    const keys = await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => {
        resolve((req.result ?? []).map((k) => String(k)));
      };
      req.onerror = () => reject(req.error ?? new Error('Unable to list stored videos.'));
      tx.oncomplete = () => db.close();
    });

    const stale = keys.filter((k) => !keepIds.has(k));
    await Promise.all(stale.map((id) => deleteVideoBlob(id).catch(() => undefined)));
  } catch {
    // Ignore storage cleanup errors
  }
}
