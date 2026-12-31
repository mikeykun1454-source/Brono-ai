export type NavScreen =
  | 'home'
  | 'preview'
  | 'themes'
  | 'customizer'
  | 'languages'
  | 'emoji'
  | 'clipboard'
  | 'dictionary'
  | 'settings'
  | 'privacy'
  | 'about';

export type KeyboardLanguage = 'en' | 'bn-direct' | 'bn-phonetic' | 'mixed';
export type NumeralSystem = 'en' | 'bn';
export type OneHandedMode = 'off' | 'left' | 'right';
export type EditorMode = 'text' | 'password' | 'search' | 'message';
export type KeyboardFontOption = 'sans' | 'bengali' | 'mono' | 'rounded';
export type SoundProfile = 'soft' | 'mechanical' | 'glass' | 'muted';

export interface KeyboardTheme {
  id: string;
  name: string;
  description: string;
  category: 'dark' | 'glass' | 'light' | 'vibrant' | 'custom';
  isCustom?: boolean;
  isBuiltIn?: boolean;
  keyboardBg: string;
  wallpaperUrl?: string;
  wallpaperOverlay?: string;
  keyBg: string;
  keySpecialBg: string;
  keyText: string;
  keySubText: string;
  accentColor: string;
  accentText: string;
  keyBorder: string;
  keyRadius: number; // px
  keySpacing: number; // px
  keyboardOpacity: number; // 0.5 - 1.0
  toolbarBg: string;
  toolbarText: string;
  rgbBorder?: boolean;
  fontFamily: KeyboardFontOption;
}

export interface TypingSettings {
  wordPrediction: boolean;
  nextWordSuggestions: boolean;
  autoCorrection: boolean;
  autoCapitalization: boolean;
  smartPunctuation: boolean;
  doubleSpacePeriod: boolean;
  personalizedLearning: boolean;
  swipeTypingEnabled: boolean;
  showNumberRow: boolean;
  showEmojiKey: boolean;
  showLanguageKey: boolean;
  showVoiceKey: boolean;
  keyPopupPreview: boolean;
  keySoundEnabled: boolean;
  soundProfile: SoundProfile;
  soundVolume: number; // 0 - 100
  vibrationEnabled: boolean;
  vibrationStrength: number; // 5 - 50 ms
  keyboardHeight: number; // 210 - 340 px
  longPressDelay: number; // 250 - 700 ms
  oneHandedMode: OneHandedMode;
  floatingMode: boolean;
  toolbarItems: {
    emoji: boolean;
    clipboard: boolean;
    voice: boolean;
    theme: boolean;
    oneHanded: boolean;
    incognito: boolean;
    translate: boolean;
  };
}

export interface PrivacySettings {
  incognitoMode: boolean;
  passwordProtection: boolean;
  disableLearningInSensitive: boolean;
  disableClipboardInSensitive: boolean;
  clipboardCollectionEnabled: boolean;
  onlineGifEnabled: boolean;
  onlineTranslationEnabled: boolean;
  microphoneConsented: boolean;
}

export interface ClipboardItem {
  id: string;
  text: string;
  timestamp: number;
  pinned: boolean;
  category: 'text' | 'snippet' | 'link';
}

export interface DictionaryWord {
  id: string;
  word: string;
  lang: 'en' | 'bn';
  frequency: number;
  isUserAdded: boolean;
}

export interface TextShortcut {
  id: string;
  trigger: string;
  expansion: string;
  lang: 'en' | 'bn' | 'any';
}

export interface QuickReply {
  id: string;
  label: string;
  text: string;
  lang: 'en' | 'bn';
}

export interface EmojiShortcut {
  id: string;
  trigger: string;
  emoji: string;
}

export interface KeynovaState {
  appTheme: 'dark' | 'light';
  activeThemeId: string;
  customThemes: KeyboardTheme[];
  language: KeyboardLanguage;
  numeralSystem: NumeralSystem;
  bengaliPunctuation: boolean;
  secondaryLanguage: KeyboardLanguage;
  typing: TypingSettings;
  privacy: PrivacySettings;
  clipboard: ClipboardItem[];
  dictionary: DictionaryWord[];
  shortcuts: TextShortcut[];
  quickReplies: QuickReply[];
  emojiShortcuts: EmojiShortcut[];
  recentEmojis: string[];
  favoriteEmojis: string[];
  androidBridgeState: {
    isNativeWebView: boolean;
    imeEnabled: boolean;
    imeSelected: boolean;
  };
}

export interface KeynovaBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  appName: 'KEYNOVA';
  includesSensitiveData: false;
  activeThemeId: string;
  customThemes: KeyboardTheme[];
  language: KeyboardLanguage;
  numeralSystem: NumeralSystem;
  typing: TypingSettings;
  dictionary: DictionaryWord[];
  shortcuts: TextShortcut[];
  quickReplies: QuickReply[];
  emojiShortcuts: EmojiShortcut[];
  favoriteEmojis: string[];
}
