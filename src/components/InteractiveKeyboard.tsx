import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clipboard,
  Delete,
  EyeOff,
  Globe,
  CornerDownLeft,
  Mic,
  Palette,
  Pin,
  Search,
  Send,
  Shield,
  Smile,
  ArrowBigUp,
  ArrowBigUpDash,
  PanelLeftClose,
  PanelRightClose,
  ChevronLeft,
  ChevronRight,
  MicOff,
  X,
} from 'lucide-react';
import {
  ClipboardItem,
  DictionaryWord,
  EditorMode,
  EmojiShortcut,
  KeyboardLanguage,
  KeyboardTheme,
  NumeralSystem,
  TextShortcut,
  TypingSettings,
} from '../types/keynova';
import {
  BN_DIRECT_LOWER,
  BN_DIRECT_MODIFIERS,
  BN_DIRECT_SHIFT,
  EN_ROWS_LOWER,
  EN_ROWS_UPPER,
  LANGUAGE_META,
  LONG_PRESS_MAP,
  SYMBOL_ROWS_1_BN,
  SYMBOL_ROWS_1_EN,
  SYMBOL_ROWS_2,
  getNumberRow,
} from '../data/layouts';
import { EMOJI_CATALOG, KAOMOJI_LIST, SYMBOLS_LIST } from '../data/emojiCatalog';
import { getSuggestions, getAutoCorrection, SuggestionItem } from '../engine/smartTyping';
import { transliterateWord } from '../engine/bengaliPhonetic';
import { playKeyFeedback } from '../engine/soundHaptics';

interface InteractiveKeyboardProps {
  value: string;
  onChange: (nextValue: string) => void;
  theme: KeyboardTheme;
  customWallpaperUrl?: string | null;
  language: KeyboardLanguage;
  onLanguageChange: (lang: KeyboardLanguage) => void;
  numeralSystem: NumeralSystem;
  bengaliPunctuation: boolean;
  typing: TypingSettings;
  onUpdateTyping?: (patch: Partial<TypingSettings>) => void;
  incognitoMode: boolean;
  onToggleIncognito?: () => void;
  passwordProtection: boolean;
  disableLearningInSensitive: boolean;
  disableClipboardInSensitive: boolean;
  editorMode?: EditorMode;
  dictionary: DictionaryWord[];
  shortcuts: TextShortcut[];
  emojiShortcuts: EmojiShortcut[];
  clipboard: ClipboardItem[];
  recentEmojis: string[];
  onRecordEmoji?: (emoji: string) => void;
  onLearnWord?: (word: string, lang: 'en' | 'bn') => void;
  onOpenThemes?: () => void;
  onSubmit?: () => void;
  onRequestVoiceConsent?: () => void;
  microphoneConsented: boolean;
  compact?: boolean;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

type LayerMode = 'alpha' | 'symbols1' | 'symbols2';
type DrawerMode = 'none' | 'emoji' | 'clipboard';

export const InteractiveKeyboard: React.FC<InteractiveKeyboardProps> = ({
  value,
  onChange,
  theme,
  customWallpaperUrl,
  language,
  onLanguageChange,
  numeralSystem,
  bengaliPunctuation,
  typing,
  onUpdateTyping,
  incognitoMode,
  onToggleIncognito,
  passwordProtection,
  disableLearningInSensitive,
  disableClipboardInSensitive,
  editorMode = 'text',
  dictionary,
  shortcuts,
  emojiShortcuts,
  clipboard,
  recentEmojis,
  onRecordEmoji,
  onLearnWord,
  onOpenThemes,
  onSubmit,
  onRequestVoiceConsent,
  microphoneConsented,
  compact = false,
  onNotify,
}) => {
  const [layer, setLayer] = useState<LayerMode>('alpha');
  const [shiftMode, setShiftMode] = useState<'off' | 'once' | 'caps'>('once');
  const [drawer, setDrawer] = useState<DrawerMode>('none');
  const [emojiTab, setEmojiTab] = useState<'emoji' | 'kaomoji' | 'symbols'>('emoji');
  const [popupKey, setPopupKey] = useState<{ label: string; alts?: string[]; rowIdx: number; colIdx: number } | null>(null);
  const [longPressAlts, setLongPressAlts] = useState<{ base: string; alts: string[]; rowIdx: number; colIdx: number } | null>(null);
  const [lastShiftTap, setLastShiftTap] = useState<number>(0);
  const [lastSpaceTap, setLastSpaceTap] = useState<number>(0);
  const [isListening, setIsListening] = useState(false);
  const [lastCorrection, setLastCorrection] = useState<{ original: string; corrected: string } | null>(null);

  const longPressTimer = useRef<number | null>(null);
  const backspaceTimer = useRef<number | null>(null);
  const backspaceInterval = useRef<number | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const isPasswordField = editorMode === 'password' && passwordProtection;
  const isSensitive = isPasswordField || incognitoMode;
  const learningBlocked = isSensitive && disableLearningInSensitive;
  const clipboardBlocked = isSensitive && disableClipboardInSensitive;

  useEffect(() => {
    if (typing.autoCapitalization && !isPasswordField && value.length === 0 && language !== 'bn-direct') {
      setShiftMode((prev) => (prev === 'caps' ? 'caps' : 'once'));
    }
  }, [value, typing.autoCapitalization, isPasswordField, language]);

  useEffect(() => {
    if (clipboardBlocked && drawer === 'clipboard') {
      setDrawer('none');
    }
  }, [clipboardBlocked, drawer]);

  useEffect(() => {
    return () => {
      if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
      if (backspaceTimer.current) window.clearTimeout(backspaceTimer.current);
      if (backspaceInterval.current) window.clearInterval(backspaceInterval.current);
      recognitionRef.current?.stop();
    };
  }, []);

  const suggestions: SuggestionItem[] = useMemo(() => {
    return getSuggestions({
      textBeforeCursor: value,
      language,
      dictionary,
      shortcuts,
      emojiShortcuts,
      enablePrediction: typing.wordPrediction,
      enableNextWord: typing.nextWordSuggestions,
      enableAutoCorrect: typing.autoCorrection,
      convertNumerals: numeralSystem === 'bn',
      bengaliPunctuation,
      isSensitive,
    });
  }, [
    value,
    language,
    dictionary,
    shortcuts,
    emojiShortcuts,
    typing.wordPrediction,
    typing.nextWordSuggestions,
    typing.autoCorrection,
    numeralSystem,
    bengaliPunctuation,
    isSensitive,
  ]);

  const fireFeedback = (isSpecial = false) => {
    playKeyFeedback({
      soundEnabled: typing.keySoundEnabled,
      soundProfile: typing.soundProfile,
      soundVolume: typing.soundVolume,
      vibrationEnabled: typing.vibrationEnabled,
      vibrationStrength: typing.vibrationStrength,
      isSpecial,
    });
  };

  const replaceCurrentWord = (replacement: string, appendSpace = true) => {
    const current = valueRef.current;
    const match = current.match(/(\S+)$/);
    const prefix = match ? current.slice(0, current.length - match[0].length) : current;
    const next = prefix + replacement + (appendSpace ? ' ' : '');
    onChange(next);
    if (!learningBlocked && typing.personalizedLearning && replacement.length >= 2) {
      const lang: 'en' | 'bn' = /[\u0980-\u09FF]/.test(replacement) ? 'bn' : 'en';
      onLearnWord?.(replacement, lang);
    }
  };

  const commitCharacter = (char: string) => {
    fireFeedback(false);
    setLastCorrection(null);
    const next = valueRef.current + char;
    onChange(next);

    if (shiftMode === 'once') {
      setShiftMode('off');
    }

    if (typing.autoCapitalization && /[.!?।]\s*$/.test(next) && language !== 'bn-direct') {
      // wait for space before capitalizing
    }
  };

  const handleSpace = () => {
    fireFeedback(true);
    const now = Date.now();
    const current = valueRef.current;

    // Double-space period / dari
    if (typing.doubleSpacePeriod && now - lastSpaceTap < 360 && current.endsWith(' ') && current.trim().length > 0) {
      const prevChar = current[current.length - 2];
      if (!/[.!?।,]/.test(prevChar || '')) {
        const punct = (language === 'bn-direct' || language === 'bn-phonetic') && bengaliPunctuation ? '। ' : '. ';
        onChange(current.slice(0, -1) + punct);
        if (typing.autoCapitalization && !isPasswordField && language !== 'bn-direct') {
          setShiftMode((prev) => (prev === 'caps' ? 'caps' : 'once'));
        }
        setLastSpaceTap(0);
        return;
      }
    }
    setLastSpaceTap(now);

    // Check current trailing token for phonetic commit, shortcut expansion, or auto-correction
    const match = current.match(/(\S+)$/);
    if (match && !isSensitive) {
      const token = match[1];
      const lower = token.toLowerCase();

      // Exact shortcut expansion
      const sc = shortcuts.find(
        (s) => s.trigger.toLowerCase() === lower && (s.lang === 'any' || s.lang === (language === 'en' ? 'en' : 'bn'))
      );
      if (sc) {
        replaceCurrentWord(sc.expansion, true);
        setLastCorrection({ original: token, corrected: sc.expansion });
        return;
      }

      // Exact emoji shortcut expansion
      const es = emojiShortcuts.find((e) => e.trigger.toLowerCase() === lower);
      if (es) {
        replaceCurrentWord(es.emoji, true);
        return;
      }

      // Auto-commit Bengali phonetic word on space
      if (language === 'bn-phonetic' && /[a-zA-Z0-9]/.test(token)) {
        const bn = transliterateWord(token, {
          convertNumerals: numeralSystem === 'bn',
          convertPunctuation: bengaliPunctuation,
        });
        if (bn && bn !== token) {
          replaceCurrentWord(bn, true);
          return;
        }
      }

      // Auto-correction on space (English)
      if (typing.autoCorrection && language === 'en') {
        const corr = getAutoCorrection(token, dictionary);
        if (corr && corr !== token) {
          replaceCurrentWord(corr, true);
          setLastCorrection({ original: token, corrected: corr });
          return;
        }
      }

      if (!learningBlocked && typing.personalizedLearning && token.length >= 3) {
        const lang: 'en' | 'bn' = /[\u0980-\u09FF]/.test(token) ? 'bn' : 'en';
        onLearnWord?.(token, lang);
      }
    }

    onChange(current + ' ');

    if (typing.autoCapitalization && !isPasswordField && /[.!?]\s$/.test(current + ' ') && language !== 'bn-direct') {
      setShiftMode((prev) => (prev === 'caps' ? 'caps' : 'once'));
    }
  };

  const handleBackspaceSingle = () => {
    fireFeedback(true);
    if (lastCorrection) {
      // Quick undo auto-correction on backspace
      const current = valueRef.current;
      const expected = lastCorrection.corrected + ' ';
      if (current.endsWith(expected)) {
        onChange(current.slice(0, -expected.length) + lastCorrection.original);
        setLastCorrection(null);
        return;
      }
      setLastCorrection(null);
    }
    const chars = Array.from(valueRef.current); // Handles emoji surrogate pairs & Bengali code points cleanly
    chars.pop();
    onChange(chars.join(''));
  };

  const startBackspaceRepeat = () => {
    handleBackspaceSingle();
    backspaceTimer.current = window.setTimeout(() => {
      backspaceInterval.current = window.setInterval(() => {
        const chars = Array.from(valueRef.current);
        if (chars.length === 0) return;
        chars.pop();
        onChange(chars.join(''));
      }, 65);
    }, 380);
  };

  const stopBackspaceRepeat = () => {
    if (backspaceTimer.current) {
      window.clearTimeout(backspaceTimer.current);
      backspaceTimer.current = null;
    }
    if (backspaceInterval.current) {
      window.clearInterval(backspaceInterval.current);
      backspaceInterval.current = null;
    }
  };

  const handleShiftPress = () => {
    fireFeedback(true);
    const now = Date.now();
    if (now - lastShiftTap < 340) {
      setShiftMode((prev) => (prev === 'caps' ? 'off' : 'caps'));
      setLastShiftTap(0);
      return;
    }
    setLastShiftTap(now);
    setShiftMode((prev) => (prev === 'off' ? 'once' : 'off'));
  };

  const handleEnter = () => {
    fireFeedback(true);
    if (editorMode === 'search' || editorMode === 'password') {
      onSubmit?.();
      return;
    }
    // Commit pending phonetic word before newline or message send
    if (language === 'bn-phonetic' && !isSensitive) {
      const match = valueRef.current.match(/(\S+)$/);
      if (match && /[a-zA-Z0-9]/.test(match[1])) {
        const bn = transliterateWord(match[1], {
          convertNumerals: numeralSystem === 'bn',
          convertPunctuation: bengaliPunctuation,
        });
        if (!learningBlocked && typing.personalizedLearning && bn.length >= 2) {
          onLearnWord?.(bn, 'bn');
        }
        const committed = valueRef.current.slice(0, valueRef.current.length - match[1].length) + bn;
        if (editorMode === 'message' && onSubmit) {
          onChange(committed);
          onSubmit();
          return;
        }
        onChange(committed + '\n');
        return;
      }
    }
    if (editorMode === 'message' && onSubmit) {
      onSubmit();
      return;
    }
    onChange(valueRef.current + '\n');
  };

  const cycleLanguage = () => {
    fireFeedback(true);
    const order: KeyboardLanguage[] = ['en', 'bn-phonetic', 'bn-direct', 'mixed'];
    const nextIdx = (order.indexOf(language) + 1) % order.length;
    onLanguageChange(order[nextIdx]);
    setLayer('alpha');
    onNotify?.(`Switched to ${LANGUAGE_META[order[nextIdx]].label}`, 'info');
  };

  const toggleVoiceTyping = () => {
    fireFeedback(true);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!microphoneConsented) {
      onRequestVoiceConsent?.();
      return;
    }

    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onNotify?.('Voice recognition is not supported by this browser. On Android, KEYNOVA uses native SpeechRecognizer.', 'error');
      return;
    }

    interface SpeechRecognitionLike {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: (event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onerror: (event: { error: string }) => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'bn-direct' || language === 'bn-phonetic' ? 'bn-BD' : 'en-US';
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        const transcript = last?.[0]?.transcript || '';
        if (transcript) {
          const spacer = valueRef.current && !valueRef.current.endsWith(' ') ? ' ' : '';
          onChange(valueRef.current + spacer + transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        onNotify?.('Microphone permission denied or voice service unavailable.', 'error');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      onNotify?.('Could not start voice recognition.', 'error');
    }
  };

  const handleKeyPointerDown = (keyLabel: string, rowIdx: number, colIdx: number) => {
    const alts = LONG_PRESS_MAP[keyLabel] || LONG_PRESS_MAP[keyLabel.toLowerCase()];
    if (typing.keyPopupPreview) {
      setPopupKey({ label: keyLabel, alts, rowIdx, colIdx });
    }
    if (alts && alts.length > 0) {
      longPressTimer.current = window.setTimeout(() => {
        setLongPressAlts({ base: keyLabel, alts, rowIdx, colIdx });
        setPopupKey(null);
      }, typing.longPressDelay);
    }
  };

  const handleKeyPointerUp = (keyLabel: string) => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setPopupKey(null);
    if (longPressAlts) {
      // keep popup open so user can pick an alternative
      return;
    }
    commitCharacter(keyLabel);
  };

  const handleKeyPointerCancel = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setPopupKey(null);
  };

  const activeRows = useMemo(() => {
    if (layer === 'symbols1') {
      return language === 'bn-direct' || language === 'bn-phonetic' ? SYMBOL_ROWS_1_BN : SYMBOL_ROWS_1_EN;
    }
    if (layer === 'symbols2') return SYMBOL_ROWS_2;
    if (language === 'bn-direct') {
      return shiftMode === 'off' ? BN_DIRECT_LOWER : BN_DIRECT_SHIFT;
    }
    return shiftMode === 'off' ? EN_ROWS_LOWER : EN_ROWS_UPPER;
  }, [layer, language, shiftMode]);

  const numberRow = getNumberRow(numeralSystem, language);

  const fontClass =
    theme.fontFamily === 'mono'
      ? 'font-mono'
      : theme.fontFamily === 'bengali' || language === 'bn-direct'
      ? 'font-bengali'
      : 'font-sans';

  const resolvedWallpaper = theme.id === 'custom-wallpaper' && customWallpaperUrl ? customWallpaperUrl : theme.wallpaperUrl;

  const baseHeight = compact ? 210 : typing.keyboardHeight;
  const rowCount =
    (typing.showNumberRow && layer === 'alpha' ? 1 : 0) +
    (language === 'bn-direct' && layer === 'alpha' ? 1 : 0) +
    4;
  const keyHeight = Math.max(30, Math.floor((baseHeight - (rowCount + 1) * theme.keySpacing - 12) / rowCount));

  const wrapperWidthClass =
    typing.oneHandedMode === 'left'
      ? 'w-[82%] mr-auto'
      : typing.oneHandedMode === 'right'
      ? 'w-[82%] ml-auto'
      : 'w-full';

  return (
    <div className={`w-full ${typing.floatingMode && !compact ? 'mx-auto max-w-md rounded-2xl shadow-2xl ring-1 ring-white/15' : ''}`}>
      <div
        className={`relative overflow-hidden rounded-2xl border ${
          theme.rgbBorder ? 'ring-1 ring-violet-500/60' : ''
        }`}
        style={{
          background: theme.keyboardBg,
          borderColor: theme.keyBorder,
          opacity: theme.keyboardOpacity,
        }}
      >
        {/* Subtle animated border ring for RGB Neon theme */}
        {theme.rgbBorder && (
          <div
            aria-hidden="true"
            className="rgb-accent-flow pointer-events-none absolute inset-0 rounded-2xl border-2"
            style={{
              borderColor: '#8B5CF6',
              boxShadow: 'inset 0 0 18px rgba(139, 92, 246, 0.25)',
            }}
          />
        )}

        {/* Wallpaper Backdrop Layer */}
        {resolvedWallpaper && (
          <>
            <img
              src={resolvedWallpaper}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ backgroundColor: theme.wallpaperOverlay || 'rgba(10, 10, 16, 0.5)' }}
            />
          </>
        )}

        <div className="relative z-10">
          {/* Quick Toolbar & Suggestion Strip */}
          <div
            className="flex min-h-[42px] items-center justify-between gap-2 border-b px-2 py-1"
            style={{
              backgroundColor: theme.toolbarBg,
              borderColor: theme.keyBorder,
              color: theme.toolbarText,
            }}
          >
            {/* Left Quick Tools */}
            <div className="flex items-center gap-0.5 shrink-0">
              {typing.toolbarItems.emoji && (
                <button
                  type="button"
                  title="Emoji Center"
                  onClick={() => setDrawer((d) => (d === 'emoji' ? 'none' : 'emoji'))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                  style={drawer === 'emoji' ? { backgroundColor: theme.accentColor, color: theme.accentText } : undefined}
                >
                  <Smile className="h-4 w-4" />
                </button>
              )}
              {typing.toolbarItems.clipboard && (
                <button
                  type="button"
                  title={clipboardBlocked ? 'Clipboard paused in private/password field' : 'Clipboard'}
                  disabled={clipboardBlocked}
                  onClick={() => setDrawer((d) => (d === 'clipboard' ? 'none' : 'clipboard'))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10 disabled:opacity-35"
                  style={drawer === 'clipboard' ? { backgroundColor: theme.accentColor, color: theme.accentText } : undefined}
                >
                  <Clipboard className="h-4 w-4" />
                </button>
              )}
              {typing.toolbarItems.theme && onOpenThemes && (
                <button
                  type="button"
                  title="Themes"
                  onClick={onOpenThemes}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                >
                  <Palette className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Center: Privacy Shield Notice OR Smart Suggestions */}
            <div className="flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-1">
              {isSensitive ? (
                <div className="flex items-center gap-1.5 text-xs font-medium opacity-85 whitespace-nowrap">
                  <Shield className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accentColor }} />
                  <span>
                    {isPasswordField ? 'Password protection active — learning paused' : 'Incognito mode — history paused'}
                  </span>
                </div>
              ) : isListening ? (
                <div className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
                  <Mic className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
                  <span>Listening ({language === 'bn-direct' || language === 'bn-phonetic' ? 'বাংলা' : 'English'})…</span>
                </div>
              ) : suggestions.length > 0 ? (
                suggestions.map((s, idx) => (
                  <button
                    key={`${s.text}-${idx}`}
                    type="button"
                    onClick={() => {
                      fireFeedback(true);
                      if (s.type === 'next-word') {
                        const spacer = valueRef.current && !valueRef.current.endsWith(' ') ? ' ' : '';
                        onChange(valueRef.current + spacer + s.text + ' ');
                      } else {
                        replaceCurrentWord(s.replacement || s.text, true);
                      }
                    }}
                    className={`truncate rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 hover:bg-white/15 ${
                      /[\u0980-\u09FF]/.test(s.text) ? 'font-bengali text-[13px]' : ''
                    }`}
                    style={
                      idx === 0 && (s.type === 'correction' || s.type === 'phonetic' || s.type === 'shortcut')
                        ? { color: theme.accentColor }
                        : undefined
                    }
                  >
                    {s.text}
                  </button>
                ))
              ) : (
                <span className="text-[11px] opacity-55 whitespace-nowrap">
                  {LANGUAGE_META[language].label}
                </span>
              )}
            </div>

            {/* Right Quick Tools */}
            <div className="flex items-center gap-0.5 shrink-0">
              {typing.toolbarItems.incognito && onToggleIncognito && (
                <button
                  type="button"
                  title="Toggle Incognito Mode"
                  onClick={onToggleIncognito}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                  style={incognitoMode ? { backgroundColor: theme.accentColor, color: theme.accentText } : undefined}
                >
                  <EyeOff className="h-4 w-4" />
                </button>
              )}
              {typing.toolbarItems.oneHanded && onUpdateTyping && !compact && (
                <button
                  type="button"
                  title="One-handed mode"
                  onClick={() => {
                    const next =
                      typing.oneHandedMode === 'off' ? 'right' : typing.oneHandedMode === 'right' ? 'left' : 'off';
                    onUpdateTyping({ oneHandedMode: next });
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                  style={
                    typing.oneHandedMode !== 'off'
                      ? { backgroundColor: theme.accentColor, color: theme.accentText }
                      : undefined
                  }
                >
                  {typing.oneHandedMode === 'left' ? (
                    <PanelLeftClose className="h-4 w-4" />
                  ) : (
                    <PanelRightClose className="h-4 w-4" />
                  )}
                </button>
              )}
              {typing.showVoiceKey && typing.toolbarItems.voice && (
                <button
                  type="button"
                  title={isListening ? 'Stop voice typing' : 'Voice typing'}
                  onClick={toggleVoiceTyping}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                  style={isListening ? { backgroundColor: theme.accentColor, color: theme.accentText } : undefined}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Inline Emoji or Clipboard Drawer */}
          {drawer !== 'none' ? (
            <div className="p-2" style={{ height: baseHeight }}>
              <div className="mb-2 flex items-center justify-between gap-2">
                {drawer === 'emoji' ? (
                  <div className="flex items-center gap-1">
                    {(['emoji', 'kaomoji', 'symbols'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setEmojiTab(tab)}
                        className="rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors"
                        style={
                          emojiTab === tab
                            ? { backgroundColor: theme.accentColor, color: theme.accentText }
                            : { color: theme.keyText, opacity: 0.72 }
                        }
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs font-medium" style={{ color: theme.keyText }}>
                    Recent Clipboard ({clipboard.length})
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10"
                  style={{ color: theme.keyText }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {drawer === 'emoji' ? (
                <div className="h-[calc(100%-36px)] overflow-y-auto pr-1">
                  {emojiTab === 'emoji' && (
                    <div className="space-y-2">
                      {recentEmojis.length > 0 && (
                        <div>
                          <div className="mb-1 text-[10px] font-medium opacity-60" style={{ color: theme.keyText }}>
                            Recent
                          </div>
                          <div className="grid grid-cols-8 gap-1">
                            {recentEmojis.slice(0, 8).map((e) => (
                              <button
                                key={`rec-${e}`}
                                type="button"
                                onClick={() => {
                                  commitCharacter(e);
                                  onRecordEmoji?.(e);
                                }}
                                className="flex h-9 items-center justify-center rounded-lg text-xl hover:bg-white/10"
                              >
                                {e}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-8 gap-1">
                        {EMOJI_CATALOG.map((e) => (
                          <button
                            key={e.char}
                            type="button"
                            title={e.name}
                            onClick={() => {
                              commitCharacter(e.char);
                              onRecordEmoji?.(e.char);
                            }}
                            className="flex h-9 items-center justify-center rounded-lg text-xl hover:bg-white/10"
                          >
                            {e.char}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {emojiTab === 'kaomoji' && (
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {KAOMOJI_LIST.map((k) => (
                        <button
                          key={k.text}
                          type="button"
                          onClick={() => commitCharacter(k.text)}
                          className="rounded-lg border px-2 py-2 text-xs hover:bg-white/10"
                          style={{ borderColor: theme.keyBorder, color: theme.keyText, backgroundColor: theme.keyBg }}
                        >
                          {k.text}
                        </button>
                      ))}
                    </div>
                  )}
                  {emojiTab === 'symbols' && (
                    <div className="grid grid-cols-9 gap-1">
                      {SYMBOLS_LIST.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => commitCharacter(sym)}
                          className="flex h-9 items-center justify-center rounded-lg text-sm font-medium hover:bg-white/10"
                          style={{ color: theme.keyText, backgroundColor: theme.keyBg }}
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[calc(100%-36px)] space-y-1.5 overflow-y-auto pr-1">
                  {clipboard.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-xs opacity-60" style={{ color: theme.keyText }}>
                      Clipboard history is empty
                    </div>
                  ) : (
                    clipboard.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          commitCharacter(item.text);
                          setDrawer('none');
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors hover:bg-white/10"
                        style={{ borderColor: theme.keyBorder, backgroundColor: theme.keyBg, color: theme.keyText }}
                      >
                        <span className="line-clamp-2 flex-1">{item.text}</span>
                        {item.pinned && <Pin className="h-3.5 w-3.5 shrink-0 opacity-70" />}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Main Native-Style Key Grid */
            <div className="relative flex items-center p-1.5">
              {/* Side expand handle for One-Handed Mode */}
              {typing.oneHandedMode === 'right' && !compact && (
                <button
                  type="button"
                  title="Expand keyboard"
                  onClick={() => onUpdateTyping?.({ oneHandedMode: 'off' })}
                  className="mr-1.5 flex h-24 w-8 shrink-0 items-center justify-center rounded-xl border hover:bg-white/10"
                  style={{ borderColor: theme.keyBorder, color: theme.keySubText }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}

              <div className={`${wrapperWidthClass} ${fontClass}`} style={{ display: 'flex', flexDirection: 'column', gap: theme.keySpacing }}>
                {/* Long-press Character Alternatives Popup */}
                {longPressAlts && (
                  <div
                    className="absolute inset-x-3 top-2 z-30 flex flex-wrap items-center justify-center gap-1 rounded-xl border p-1.5 shadow-2xl backdrop-blur-xl"
                    style={{
                      backgroundColor: theme.toolbarBg,
                      borderColor: theme.accentColor,
                    }}
                  >
                    {longPressAlts.alts.map((alt) => (
                      <button
                        key={alt}
                        type="button"
                        onClick={() => {
                          commitCharacter(alt);
                          setLongPressAlts(null);
                        }}
                        className="flex h-10 min-w-[36px] items-center justify-center rounded-lg px-2 text-base font-medium transition-colors hover:brightness-110"
                        style={{ backgroundColor: theme.keyBg, color: theme.keyText }}
                      >
                        {alt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setLongPressAlts(null)}
                      className="flex h-10 w-9 items-center justify-center rounded-lg opacity-70 hover:opacity-100"
                      style={{ color: theme.keyText }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Number Row */}
                {typing.showNumberRow && layer === 'alpha' && (
                  <div className="flex w-full" style={{ gap: theme.keySpacing }}>
                    {numberRow.map((num, idx) => (
                      <button
                        key={num}
                        type="button"
                        onPointerDown={() => handleKeyPointerDown(num, -1, idx)}
                        onPointerUp={() => handleKeyPointerUp(num)}
                        onPointerLeave={handleKeyPointerCancel}
                        onPointerCancel={handleKeyPointerCancel}
                        className="key-surface relative flex flex-1 items-center justify-center border text-sm font-medium"
                        style={{
                          height: Math.max(28, keyHeight - 4),
                          backgroundColor: theme.keyBg,
                          color: theme.keyText,
                          borderColor: theme.keyBorder,
                          borderRadius: theme.keyRadius,
                        }}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                )}

                {/* Bengali Direct Modifier Bar (Kar, Fola, Hasanta, Dari) */}
                {language === 'bn-direct' && layer === 'alpha' && (
                  <div className="flex w-full" style={{ gap: theme.keySpacing }}>
                    {BN_DIRECT_MODIFIERS.map((mod) => (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => commitCharacter(mod)}
                        className="key-surface flex flex-1 items-center justify-center border font-bengali text-sm font-semibold"
                        style={{
                          height: Math.max(28, keyHeight - 6),
                          backgroundColor: theme.keySpecialBg,
                          color: theme.accentColor,
                          borderColor: theme.keyBorder,
                          borderRadius: theme.keyRadius,
                        }}
                      >
                        {mod}
                      </button>
                    ))}
                  </div>
                )}

                {/* Primary Row 1 & Row 2 */}
                {activeRows.slice(0, 2).map((row, rowIdx) => (
                  <div
                    key={`row-${rowIdx}`}
                    className={`flex w-full ${rowIdx === 1 && row.length === 9 ? 'px-[4%]' : ''}`}
                    style={{ gap: theme.keySpacing }}
                  >
                    {row.map((keyLabel, colIdx) => {
                      const hasAlts = Boolean(LONG_PRESS_MAP[keyLabel] || LONG_PRESS_MAP[keyLabel.toLowerCase()]);
                      const isPopped = popupKey && popupKey.rowIdx === rowIdx && popupKey.colIdx === colIdx;
                      return (
                        <button
                          key={`${rowIdx}-${keyLabel}`}
                          type="button"
                          onPointerDown={() => handleKeyPointerDown(keyLabel, rowIdx, colIdx)}
                          onPointerUp={() => handleKeyPointerUp(keyLabel)}
                          onPointerLeave={handleKeyPointerCancel}
                          onPointerCancel={handleKeyPointerCancel}
                          className="key-surface relative flex flex-1 items-center justify-center border font-medium"
                          style={{
                            height: keyHeight,
                            backgroundColor: theme.keyBg,
                            color: theme.keyText,
                            borderColor: theme.keyBorder,
                            borderRadius: theme.keyRadius,
                            fontSize: compact ? '0.92rem' : '1.05rem',
                          }}
                        >
                          {isPopped && (
                            <span
                              className="pointer-events-none absolute -top-11 left-1/2 z-20 flex h-10 min-w-[38px] -translate-x-1/2 items-center justify-center rounded-lg border px-2 text-lg font-semibold shadow-xl"
                              style={{
                                backgroundColor: theme.keyBg,
                                color: theme.keyText,
                                borderColor: theme.accentColor,
                              }}
                            >
                              {keyLabel}
                            </span>
                          )}
                          {keyLabel}
                          {hasAlts && !compact && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute right-1 top-0.5 text-[8px] opacity-40"
                              style={{ color: theme.keySubText }}
                            >
                              •
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}

                {/* Row 3: Shift / Layer Switch + Keys + Backspace */}
                <div className="flex w-full" style={{ gap: theme.keySpacing }}>
                  {layer === 'alpha' ? (
                    <button
                      type="button"
                      aria-label="Shift"
                      onClick={handleShiftPress}
                      className="key-surface flex flex-[1.45] items-center justify-center border font-medium"
                      style={{
                        height: keyHeight,
                        backgroundColor: shiftMode !== 'off' ? theme.accentColor : theme.keySpecialBg,
                        color: shiftMode !== 'off' ? theme.accentText : theme.keyText,
                        borderColor: theme.keyBorder,
                        borderRadius: theme.keyRadius,
                      }}
                    >
                      {shiftMode === 'caps' ? (
                        <ArrowBigUpDash className="h-5 w-5" />
                      ) : (
                        <ArrowBigUp className={`h-5 w-5 ${shiftMode === 'once' ? 'fill-current' : ''}`} />
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        fireFeedback(true);
                        setLayer(layer === 'symbols1' ? 'symbols2' : 'symbols1');
                      }}
                      className="key-surface flex flex-[1.45] items-center justify-center border text-xs font-semibold"
                      style={{
                        height: keyHeight,
                        backgroundColor: theme.keySpecialBg,
                        color: theme.keyText,
                        borderColor: theme.keyBorder,
                        borderRadius: theme.keyRadius,
                      }}
                    >
                      {layer === 'symbols1' ? '=\\<' : '?123'}
                    </button>
                  )}

                  {activeRows[2].map((keyLabel, colIdx) => {
                    const isPopped = popupKey && popupKey.rowIdx === 2 && popupKey.colIdx === colIdx;
                    return (
                      <button
                        key={`row2-${keyLabel}`}
                        type="button"
                        onPointerDown={() => handleKeyPointerDown(keyLabel, 2, colIdx)}
                        onPointerUp={() => handleKeyPointerUp(keyLabel)}
                        onPointerLeave={handleKeyPointerCancel}
                        onPointerCancel={handleKeyPointerCancel}
                        className="key-surface relative flex flex-1 items-center justify-center border font-medium"
                        style={{
                          height: keyHeight,
                          backgroundColor: theme.keyBg,
                          color: theme.keyText,
                          borderColor: theme.keyBorder,
                          borderRadius: theme.keyRadius,
                          fontSize: compact ? '0.92rem' : '1.05rem',
                        }}
                      >
                        {isPopped && (
                          <span
                            className="pointer-events-none absolute -top-11 left-1/2 z-20 flex h-10 min-w-[38px] -translate-x-1/2 items-center justify-center rounded-lg border px-2 text-lg font-semibold shadow-xl"
                            style={{
                              backgroundColor: theme.keyBg,
                              color: theme.keyText,
                              borderColor: theme.accentColor,
                            }}
                          >
                            {keyLabel}
                          </span>
                        )}
                        {keyLabel}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    aria-label="Backspace"
                    onPointerDown={startBackspaceRepeat}
                    onPointerUp={stopBackspaceRepeat}
                    onPointerLeave={stopBackspaceRepeat}
                    onPointerCancel={stopBackspaceRepeat}
                    className="key-surface flex flex-[1.45] items-center justify-center border"
                    style={{
                      height: keyHeight,
                      backgroundColor: theme.keySpecialBg,
                      color: theme.keyText,
                      borderColor: theme.keyBorder,
                      borderRadius: theme.keyRadius,
                    }}
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                </div>

                {/* Row 4: Symbols, Comma, Language Globe, Space, Period/Dari, Enter */}
                <div className="flex w-full" style={{ gap: theme.keySpacing }}>
                  <button
                    type="button"
                    onClick={() => {
                      fireFeedback(true);
                      setLayer((prev) => (prev === 'alpha' ? 'symbols1' : 'alpha'));
                    }}
                    className="key-surface flex flex-[1.3] items-center justify-center border text-xs font-semibold"
                    style={{
                      height: keyHeight,
                      backgroundColor: theme.keySpecialBg,
                      color: theme.keyText,
                      borderColor: theme.keyBorder,
                      borderRadius: theme.keyRadius,
                    }}
                  >
                    {layer === 'alpha' ? (language === 'bn-direct' ? '?১২৩' : '?123') : 'ABC'}
                  </button>

                  {typing.showEmojiKey && (
                    <button
                      type="button"
                      aria-label="Emoji"
                      onClick={() => setDrawer('emoji')}
                      className="key-surface flex flex-[0.9] items-center justify-center border"
                      style={{
                        height: keyHeight,
                        backgroundColor: theme.keySpecialBg,
                        color: theme.keyText,
                        borderColor: theme.keyBorder,
                        borderRadius: theme.keyRadius,
                      }}
                    >
                      <Smile className="h-4 w-4" />
                    </button>
                  )}

                  {typing.showLanguageKey && (
                    <button
                      type="button"
                      title="Switch Language"
                      onClick={cycleLanguage}
                      className="key-surface flex flex-[0.95] items-center justify-center border"
                      style={{
                        height: keyHeight,
                        backgroundColor: theme.keySpecialBg,
                        color: theme.accentColor,
                        borderColor: theme.keyBorder,
                        borderRadius: theme.keyRadius,
                      }}
                    >
                      <Globe className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSpace}
                    className="key-surface flex flex-[4] items-center justify-center border text-xs font-medium tracking-wide"
                    style={{
                      height: keyHeight,
                      backgroundColor: theme.keyBg,
                      color: theme.keySubText,
                      borderColor: theme.keyBorder,
                      borderRadius: theme.keyRadius,
                    }}
                  >
                    {LANGUAGE_META[language].nativeLabel}
                  </button>

                  <button
                    type="button"
                    onPointerDown={() =>
                      handleKeyPointerDown(
                        (language === 'bn-direct' || language === 'bn-phonetic') && bengaliPunctuation ? '।' : '.',
                        3,
                        4
                      )
                    }
                    onPointerUp={() =>
                      handleKeyPointerUp(
                        (language === 'bn-direct' || language === 'bn-phonetic') && bengaliPunctuation ? '।' : '.'
                      )
                    }
                    onPointerLeave={handleKeyPointerCancel}
                    onPointerCancel={handleKeyPointerCancel}
                    className="key-surface flex flex-[0.85] items-center justify-center border text-lg font-medium"
                    style={{
                      height: keyHeight,
                      backgroundColor: theme.keySpecialBg,
                      color: theme.keyText,
                      borderColor: theme.keyBorder,
                      borderRadius: theme.keyRadius,
                    }}
                  >
                    {(language === 'bn-direct' || language === 'bn-phonetic') && bengaliPunctuation ? '।' : '.'}
                  </button>

                  <button
                    type="button"
                    aria-label="Enter"
                    onClick={handleEnter}
                    className="key-surface flex flex-[1.45] items-center justify-center border"
                    style={{
                      height: keyHeight,
                      backgroundColor: theme.accentColor,
                      color: theme.accentText,
                      borderColor: theme.accentColor,
                      borderRadius: theme.keyRadius,
                    }}
                  >
                    {editorMode === 'search' ? (
                      <Search className="h-4 w-4" />
                    ) : editorMode === 'message' ? (
                      <Send className="h-4 w-4" />
                    ) : (
                      <CornerDownLeft className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {typing.oneHandedMode === 'left' && !compact && (
                <button
                  type="button"
                  title="Expand keyboard"
                  onClick={() => onUpdateTyping?.({ oneHandedMode: 'off' })}
                  className="ml-1.5 flex h-24 w-8 shrink-0 items-center justify-center rounded-xl border hover:bg-white/10"
                  style={{ borderColor: theme.keyBorder, color: theme.keySubText }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
