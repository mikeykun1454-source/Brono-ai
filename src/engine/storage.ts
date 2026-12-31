import { KeynovaState } from '../types/keynova';
import { DEFAULT_KEYNOVA_STATE } from '../data/defaults';

const STORAGE_KEY = 'keynova_state_v1';
const IDB_NAME = 'keynova_assets_db';
const IDB_STORE = 'wallpapers';

declare global {
  interface Window {
    KeynovaBridge?: {
      syncPreferences?: (json: string) => void;
      openImeSettings?: () => void;
      openInputMethodPicker?: () => void;
      getImeStatus?: () => string;
      requestMicrophonePermission?: () => void;
    };
  }
}

export function detectNativeBridge(): {
  isNativeWebView: boolean;
  imeEnabled: boolean;
  imeSelected: boolean;
} {
  if (typeof window === 'undefined' || !window.KeynovaBridge) {
    return { isNativeWebView: false, imeEnabled: false, imeSelected: false };
  }
  try {
    const raw = window.KeynovaBridge.getImeStatus?.();
    if (raw) {
      const parsed = JSON.parse(raw) as { enabled?: boolean; selected?: boolean };
      return {
        isNativeWebView: true,
        imeEnabled: Boolean(parsed.enabled),
        imeSelected: Boolean(parsed.selected),
      };
    }
  } catch {
    // ignore malformed native status
  }
  return { isNativeWebView: true, imeEnabled: false, imeSelected: false };
}

export function loadKeynovaState(): KeynovaState {
  if (typeof window === 'undefined') return DEFAULT_KEYNOVA_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_KEYNOVA_STATE, androidBridgeState: detectNativeBridge() };
    }
    const parsed = JSON.parse(raw) as Partial<KeynovaState>;
    return {
      ...DEFAULT_KEYNOVA_STATE,
      ...parsed,
      typing: {
        ...DEFAULT_KEYNOVA_STATE.typing,
        ...(parsed.typing || {}),
        toolbarItems: {
          ...DEFAULT_KEYNOVA_STATE.typing.toolbarItems,
          ...(parsed.typing?.toolbarItems || {}),
        },
      },
      privacy: {
        ...DEFAULT_KEYNOVA_STATE.privacy,
        ...(parsed.privacy || {}),
      },
      androidBridgeState: detectNativeBridge(),
    };
  } catch {
    return { ...DEFAULT_KEYNOVA_STATE, androidBridgeState: detectNativeBridge() };
  }
}

export function saveKeynovaState(state: KeynovaState): void {
  if (typeof window === 'undefined') return;
  try {
    // Strip large custom data URLs only if quota exceeded; primary storage is localStorage
    const toPersist: KeynovaState = {
      ...state,
      clipboard: state.privacy.clipboardCollectionEnabled ? state.clipboard : [],
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));

    // Synchronize preferences to native Android Kotlin InputMethodService if embedded
    if (window.KeynovaBridge?.syncPreferences) {
      window.KeynovaBridge.syncPreferences(
        JSON.stringify({
          activeThemeId: state.activeThemeId,
          language: state.language,
          numeralSystem: state.numeralSystem,
          bengaliPunctuation: state.bengaliPunctuation,
          typing: state.typing,
          privacy: state.privacy,
          dictionary: state.dictionary,
          shortcuts: state.shortcuts,
        })
      );
    }
  } catch {
    // Storage quota full
  }
}

export function clearAllKeynovaStorage(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  try {
    window.indexedDB.deleteDatabase(IDB_NAME);
  } catch {
    // ignore
  }
}

// IndexedDB storage for custom uploaded keyboard wallpapers (offline-first, stays on device)
function openWallpaperDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomWallpaper(dataUrl: string): Promise<void> {
  try {
    const db = await openWallpaperDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, 'active_wallpaper');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback ignored
  }
}

export async function loadCustomWallpaper(): Promise<string | null> {
  try {
    const db = await openWallpaperDb();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('active_wallpaper');
      req.onsuccess = () => resolve((req.result as string) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function openNativeImeSettings(): boolean {
  if (typeof window !== 'undefined' && window.KeynovaBridge?.openImeSettings) {
    window.KeynovaBridge.openImeSettings();
    return true;
  }
  return false;
}

export function openNativeInputMethodPicker(): boolean {
  if (typeof window !== 'undefined' && window.KeynovaBridge?.openInputMethodPicker) {
    window.KeynovaBridge.openInputMethodPicker();
    return true;
  }
  return false;
}
