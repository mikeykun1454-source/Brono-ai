import { BornoState } from '../types/borno';
import { DEFAULT_BORNO_STATE, DEFAULT_CUSTOMIZATION } from '../data/bornoDefaults';

const STORAGE_KEY = 'borno_ai_state_v1';

export function loadBornoState(): BornoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BORNO_STATE;
    const parsed = JSON.parse(raw) as Partial<BornoState>;
    return {
      ...DEFAULT_BORNO_STATE,
      ...parsed,
      customization: {
        ...DEFAULT_CUSTOMIZATION,
        ...(parsed.customization || {}),
        background: {
          ...DEFAULT_CUSTOMIZATION.background,
          ...(parsed.customization?.background || {}),
        },
      },
      privacy: {
        ...DEFAULT_BORNO_STATE.privacy,
        ...(parsed.privacy || {}),
      },
      themeOverrides: parsed.themeOverrides || {},
      customThemes: Array.isArray(parsed.customThemes) ? parsed.customThemes : [],
      presets: Array.isArray(parsed.presets) ? parsed.presets : [],
      dictionary: Array.isArray(parsed.dictionary) ? parsed.dictionary : DEFAULT_BORNO_STATE.dictionary,
      learned: Array.isArray(parsed.learned) ? parsed.learned : DEFAULT_BORNO_STATE.learned,
      shortcuts: Array.isArray(parsed.shortcuts) ? parsed.shortcuts : DEFAULT_BORNO_STATE.shortcuts,
      clipboard: Array.isArray(parsed.clipboard) ? parsed.clipboard : DEFAULT_BORNO_STATE.clipboard,
      quickReplies: Array.isArray(parsed.quickReplies) ? parsed.quickReplies : DEFAULT_BORNO_STATE.quickReplies,
      recentEmojis: Array.isArray(parsed.recentEmojis) ? parsed.recentEmojis : DEFAULT_BORNO_STATE.recentEmojis,
    };
  } catch {
    return DEFAULT_BORNO_STATE;
  }
}

export function saveBornoState(state: BornoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully
  }
}
