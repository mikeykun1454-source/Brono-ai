export type BornoLanguage = 'banglish-hybrid' | 'bn-phonetic' | 'bn-direct' | 'en';

export type KeyShape = 'rounded' | 'soft' | 'pill' | 'square';

export type SoundProfile = 'soft' | 'mechanical' | 'bubble' | 'classic';

export type OneHandedMode = 'off' | 'left' | 'right' | 'floating';

export type ToolbarToolId =
  | 'emoji'
  | 'clipboard'
  | 'ai'
  | 'writer'
  | 'translate'
  | 'voice'
  | 'theme'
  | 'settings'
  | 'incognito';

export type WritingAssistMode =
  | 'spelling'
  | 'grammar'
  | 'natural'
  | 'shorten'
  | 'expand'
  | 'polite'
  | 'romantic'
  | 'casual'
  | 'formal'
  | 'friendly_reply'
  | 'continue'
  | 'improve';

export type BornoScreen =
  | 'home'
  | 'preview'
  | 'themes'
  | 'customizer'
  | 'languages'
  | 'writer'
  | 'dictionary'
  | 'emoji'
  | 'clipboard'
  | 'settings'
  | 'privacy'
  | 'android';

export interface CustomBackgroundConfig {
  imageUrl: string | null;
  brightness: number; // 30..140
  opacity: number; // 0..100
  blur: number; // 0..20 px
  overlayOpacity: number; // 0..85 %
  fit: 'cover' | 'contain' | 'center';
  positionY: number; // 0..100 %
}

export interface KeyboardTheme {
  id: string;
  name: string;
  category: 'dark' | 'light' | 'color' | 'gradient' | 'glass' | 'custom';
  description: string;
  keyboardBg: string;
  keyboardGradient?: string;
  keyBg: string;
  keySpecialBg: string;
  keyText: string;
  accentColor: string;
  accentText: string;
  toolbarBg: string;
  toolbarText: string;
  suggestionBg: string;
  borderColor: string;
  borderOpacity: number; // 0..100
  keyTransparency: number; // 15..100 (% opaque)
  shadowIntensity: number; // 0..100
  keyRadius: number; // 0..22
  keyShape: KeyShape;
  isCustom?: boolean;
}

export interface CustomizationSettings {
  keyboardHeight: number; // 210..360 dp
  keyboardWidthPct: number; // 75..100 %
  keyHeight: number; // 34..56 px
  keySpacing: number; // 2..12 px
  horizontalMargin: number; // 0..24 px
  bottomPadding: number; // 0..28 px
  oneHandedMode: OneHandedMode;
  showNumberRow: boolean;
  showPunctuationRow: boolean;
  enableLongPressAlt: boolean;
  keyPressAnimation: boolean;
  keyFontFamily: 'sans' | 'bengali' | 'mono';
  keyFontSize: number; // 13..22 px
  keyFontBold: boolean;
  keyAlign: 'center' | 'left';
  suggestionCount: number; // 2..5
  suggestionTextSize: number; // 11..17 px
  suggestionBarHeight: number; // 36..56 px
  showAiIndicator: boolean;
  showAutocorrectIndicator: boolean;
  nextWordPrediction: boolean;
  emojiSuggestions: boolean;
  personalDictPriority: boolean;
  keySoundEnabled: boolean;
  soundProfile: SoundProfile;
  vibrationEnabled: boolean;
  vibrationStrengthMs: number; // 5..45
  specialKeyFeedback: boolean;
  autoCorrection: boolean;
  autoCapitalization: boolean;
  doubleSpacePeriod: boolean;
  personalizedLearning: boolean;
  toolbarOrder: ToolbarToolId[];
  toolbarHidden: ToolbarToolId[];
  background: CustomBackgroundConfig;
}

export interface PrivacySettings {
  incognitoMode: boolean;
  passwordProtection: boolean;
  disableLearningInSensitive: boolean;
  disableClipboardInSensitive: boolean;
  disableAiInSensitive: boolean;
  aiEnabled: boolean;
  aiConsentAccepted: boolean;
  clipboardCollectionEnabled: boolean;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  trigger?: string;
  lang: 'bn' | 'en';
  frequency: number;
}

export interface LearnedPreference {
  trigger: string;
  chosen: string;
  count: number;
  updatedAt: number;
}

export interface TextShortcut {
  id: string;
  trigger: string;
  expansion: string;
}

export interface ClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
  timestamp: number;
}

export interface QuickReply {
  id: string;
  label: string;
  text: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  theme: KeyboardTheme;
  customization: Partial<CustomizationSettings>;
  createdAt: number;
}

export interface AIContextResult {
  detected_language: string;
  input: string;
  corrected_text: string;
  alternatives: string[];
  next_words: string[];
  emoji_suggestions: string[];
  confidence: number;
}

export interface AIAssistResult {
  revised_text: string;
  alternatives: string[];
  note: string;
  detected_language: string;
}

export interface BornoState {
  appTheme: 'dark' | 'light';
  onboardingCompleted: boolean;
  language: BornoLanguage;
  numeralSystem: 'en' | 'bn';
  bengaliPunctuation: boolean;
  activeThemeId: string;
  customThemes: KeyboardTheme[];
  themeOverrides: Partial<KeyboardTheme>;
  presets: ThemePreset[];
  customization: CustomizationSettings;
  privacy: PrivacySettings;
  dictionary: DictionaryEntry[];
  learned: LearnedPreference[];
  shortcuts: TextShortcut[];
  clipboard: ClipboardItem[];
  quickReplies: QuickReply[];
  recentEmojis: string[];
}
