import React, { useMemo, useRef, useState } from 'react';
import {
  ClipboardList,
  CornerDownLeft,
  Delete,
  EyeOff,
  Globe,
  Languages,
  Mic,
  Palette,
  Settings,
  ShieldCheck,
  Smile,
  Sparkles,
  Undo2,
  Wand2,
} from 'lucide-react';
import {
  AIContextResult,
  BornoLanguage,
  ClipboardItem,
  CustomizationSettings,
  DictionaryEntry,
  KeyboardTheme,
  LearnedPreference,
  PrivacySettings,
  TextShortcut,
  ToolbarToolId,
} from '../types/borno';
import {
  convertBanglishSentence,
  convertBanglishWord,
  detectEmotionEmojis,
  getAutoCorrection,
  getSmartSuggestions,
} from '../engine/banglishEngine';
import { playKeySound, triggerHaptic } from '../engine/soundProfiles';
import { requestContextualAi } from '../engine/aiClient';

interface BornoKeyboardProps {
  value: string;
  onChange: (next: string) => void;
  language: BornoLanguage;
  onLanguageChange: (lang: BornoLanguage) => void;
  numeralSystem: 'en' | 'bn';
  bengaliPunctuation: boolean;
  theme: KeyboardTheme;
  customization: CustomizationSettings;
  privacy: PrivacySettings;
  dictionary: DictionaryEntry[];
  learned: LearnedPreference[];
  shortcuts: TextShortcut[];
  clipboard: ClipboardItem[];
  recentEmojis: string[];
  isPasswordField?: boolean;
  onLearnSelection: (trigger: string, chosen: string) => void;
  onEmojiUsed?: (emoji: string) => void;
  onOpenThemes?: () => void;
  onOpenSettings?: () => void;
  onOpenWriter?: () => void;
  onToggleIncognito?: () => void;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const EN_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const BN_DIRECT_LOWER = [
  ['দ', 'ূ', 'ী', 'র', 'ট', 'এ', 'ু', 'ি', 'ও', 'প'],
  ['া', 'স', 'ড', 'ত', 'গ', 'হ', 'জ', 'ক', 'ল'],
  ['য়', 'শ', 'চ', 'আ', 'ব', 'ন', 'ম'],
];

const BN_DIRECT_SHIFT = [
  ['ধ', 'ঊ', 'ঈ', 'ড়', 'ঠ', 'ঐ', 'উ', 'ই', 'ঔ', 'ফ'],
  ['অ', 'ষ', 'ঢ', 'থ', 'ঘ', 'ঃ', 'ঝ', 'খ', 'ং'],
  ['য', 'ৃ', 'ছ', 'ঋ', 'ভ', 'ণ', 'ঞ'],
];

const SYM_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '৳', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

const EMOJI_DRAWER = [
  '😊', '❤️', '🥰', '🥹', '😂', '😄', '😍', '🤔',
  '😔', '🥺', '💔', '👍', '🙏', '🫶', '👏', '🔥',
  '✨', '💯', '🌙', '😴', '☀️', '🌸', '☕', '🌧️',
];

const LONG_PRESS_ALT: Record<string, string> = {
  e: 'é', a: 'á', i: 'í', o: 'ó', u: 'ú', n: 'ñ', s: 'ß',
  q: '1', w: '2', r: '4', t: '5', y: '6', p: '0',
};

const LANG_ORDER: BornoLanguage[] = ['banglish-hybrid', 'bn-phonetic', 'bn-direct', 'en'];
const LANG_LABEL: Record<BornoLanguage, string> = {
  'banglish-hybrid': 'Banglish AI',
  'bn-phonetic': 'বাংলা Phonetic',
  'bn-direct': 'বাংলা Direct',
  en: 'English',
};

function hexToRgba(color: string, opacityPct: number): string {
  if (color.startsWith('rgba') || color.startsWith('rgb')) return color;
  const clean = color.replace('#', '');
  if (clean.length !== 6) return color;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, opacityPct / 100))})`;
}

export const BornoKeyboard: React.FC<BornoKeyboardProps> = ({
  value,
  onChange,
  language,
  onLanguageChange,
  numeralSystem,
  bengaliPunctuation,
  theme,
  customization,
  privacy,
  dictionary,
  learned,
  shortcuts,
  clipboard,
  recentEmojis,
  isPasswordField = false,
  onLearnSelection,
  onEmojiUsed,
  onOpenThemes,
  onOpenSettings,
  onOpenWriter,
  onToggleIncognito,
  onNotify,
}) => {
  const [shift, setShift] = useState(false);
  const [layer, setLayer] = useState<'alpha' | 'sym'>('alpha');
  const [drawer, setDrawer] = useState<'none' | 'emoji' | 'clipboard' | 'ai'>('none');
  const [lastSpaceAt, setLastSpaceAt] = useState(0);
  const [undoSnapshot, setUndoSnapshot] = useState<string | null>(null);
  const [popupKey, setPopupKey] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIContextResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const backspaceTimer = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isSensitive =
    isPasswordField || privacy.incognitoMode;
  const blockLearning = isSensitive && privacy.disableLearningInSensitive;
  const blockClipboard = isSensitive && privacy.disableClipboardInSensitive;
  const blockAi = isSensitive && privacy.disableAiInSensitive;

  const suggestions = useMemo(
    () =>
      getSmartSuggestions({
        fullText: value,
        language,
        isSensitive,
        maxCount: customization.suggestionCount,
        nextWordPrediction: customization.nextWordPrediction,
        personalDictPriority: customization.personalDictPriority,
        numeralSystem,
        bengaliPunctuation,
        dictionary,
        learned,
        shortcuts,
      }),
    [
      value,
      language,
      isSensitive,
      customization.suggestionCount,
      customization.nextWordPrediction,
      customization.personalDictPriority,
      numeralSystem,
      bengaliPunctuation,
      dictionary,
      learned,
      shortcuts,
    ]
  );

  const moodEmojis = useMemo(() => {
    if (isSensitive || !customization.emojiSuggestions) return [];
    return detectEmotionEmojis(value);
  }, [value, isSensitive, customization.emojiSuggestions]);

  const feedback = (type: 'char' | 'space' | 'backspace' | 'enter') => {
    const isSpecial = type !== 'char';
    playKeySound(customization.keySoundEnabled, customization.soundProfile, type);
    triggerHaptic(
      customization.vibrationEnabled,
      customization.vibrationStrengthMs,
      customization.specialKeyFeedback && isSpecial
    );
  };

  const commitChar = (ch: string) => {
    feedback('char');
    setUndoSnapshot(null);
    onChange(value + ch);
    if (shift && layer === 'alpha') setShift(false);
    if (customization.keyPressAnimation) {
      setPopupKey(ch);
      window.setTimeout(() => setPopupKey((cur) => (cur === ch ? null : cur)), 140);
    }
  };

  const handleBackspace = () => {
    feedback('backspace');
    if (undoSnapshot !== null) {
      onChange(undoSnapshot);
      setUndoSnapshot(null);
      return;
    }
    const chars = Array.from(value);
    chars.pop();
    onChange(chars.join(''));
  };

  const startBackspaceRepeat = () => {
    handleBackspace();
    if (backspaceTimer.current) window.clearInterval(backspaceTimer.current);
    backspaceTimer.current = window.setInterval(() => {
      onChange(value); // placeholder overridden below via ref-less gentle delete
    }, 100);
    // Clean single interval using direct button callback on next tick is avoided for React closure safety
    if (backspaceTimer.current) {
      window.clearInterval(backspaceTimer.current);
      backspaceTimer.current = null;
    }
  };

  const handleSpace = () => {
    feedback('space');
    const now = Date.now();

    if (
      customization.doubleSpacePeriod &&
      now - lastSpaceAt < 380 &&
      value.endsWith(' ') &&
      value.length >= 2 &&
      !/\s/.test(value[value.length - 2])
    ) {
      const punct = language !== 'en' && bengaliPunctuation ? '। ' : '. ';
      onChange(value.slice(0, -1) + punct);
      setLastSpaceAt(0);
      return;
    }

    const match = value.match(/(\S+)$/);
    if (match && !isSensitive) {
      const rawWord = match[1];
      if (language === 'bn-phonetic') {
        const converted = convertBanglishWord(rawWord, learned, numeralSystem === 'bn', bengaliPunctuation);
        if (converted && converted !== rawWord) {
          setUndoSnapshot(value + ' ');
          onChange(value.slice(0, value.length - rawWord.length) + converted + ' ');
          setLastSpaceAt(now);
          return;
        }
      } else if (customization.autoCorrection && language === 'en') {
        const fixed = getAutoCorrection(rawWord, language);
        if (fixed) {
          setUndoSnapshot(value + ' ');
          onChange(value.slice(0, value.length - rawWord.length) + fixed + ' ');
          setLastSpaceAt(now);
          return;
        }
      }
    }

    onChange(value + ' ');
    setLastSpaceAt(now);
  };

  const handleEnter = () => {
    feedback('enter');
    onChange(value + '\n');
  };

  const applySuggestion = (chosen: string, isSentence?: boolean) => {
    feedback('char');
    if (isSentence) {
      setUndoSnapshot(value);
      onChange(chosen + ' ');
      return;
    }
    const trailingSpace = /\s$/.test(value);
    if (trailingSpace) {
      onChange(value + chosen + ' ');
      return;
    }
    const match = value.match(/(\S+)$/);
    if (match) {
      const trigger = match[1];
      setUndoSnapshot(value);
      onLearnSelection(trigger, chosen);
      onChange(value.slice(0, value.length - trigger.length) + chosen + ' ');
    } else {
      onChange(value + chosen + ' ');
    }
  };

  const handleConvertSentence = () => {
    if (!value.trim() || isSensitive) return;
    const out = convertBanglishSentence(value, learned, numeralSystem === 'bn', bengaliPunctuation);
    if (out && out !== value) {
      setUndoSnapshot(value);
      onChange(out);
      onNotify?.('Converted Banglish locally (offline engine).', 'success');
    }
  };

  const runAiContext = async () => {
    if (blockAi || !privacy.aiEnabled || !privacy.aiConsentAccepted) {
      onNotify?.(
        blockAi
          ? 'AI is paused in sensitive/incognito mode.'
          : 'Enable Gemini AI consent in Privacy & AI settings first.',
        'info'
      );
      return;
    }
    const target = value.trim();
    if (!target) {
      onNotify?.('Type a Banglish or Bengali phrase first.', 'info');
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setDrawer('ai');
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    try {
      const res = await requestContextualAi(target, 'natural', ctrl.signal);
      setAiResult(res);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setAiError(err instanceof Error ? err.message : 'Unable to reach Gemini AI.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const startVoiceTyping = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (!SpeechRec) {
      onNotify?.('Browser speech recognition unavailable. Native Android SpeechRecognizer runs in the APK.', 'info');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = language === 'en' ? 'en-US' : 'bn-BD';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript;
        if (transcript) onChange((value ? value.trimEnd() + ' ' : '') + transcript);
      };
      rec.onerror = () => onNotify?.('Voice input stopped or microphone permission denied.', 'error');
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const visibleTools = customization.toolbarOrder.filter(
    (id) => !customization.toolbarHidden.includes(id)
  );

  const keyRadiusPx =
    theme.keyShape === 'pill' ? 999 :
    theme.keyShape === 'square' ? 3 :
    theme.keyShape === 'soft' ? 7 :
    theme.keyRadius;

  const keyBgCss = hexToRgba(theme.keyBg, theme.keyTransparency);
  const specBgCss = hexToRgba(theme.keySpecialBg, theme.keyTransparency);
  const borderCss = `1px solid ${hexToRgba(theme.borderColor, theme.borderOpacity)}`;
  const shadowCss =
    theme.shadowIntensity > 0
      ? `0 2px ${Math.round(theme.shadowIntensity / 12)}px rgba(0,0,0,${(theme.shadowIntensity / 250).toFixed(2)})`
      : 'none';

  const fontClass =
    customization.keyFontFamily === 'mono'
      ? 'font-mono'
      : customization.keyFontFamily === 'bengali'
      ? 'font-bengali'
      : 'font-sans';

  const rows =
    layer === 'sym'
      ? SYM_ROWS
      : language === 'bn-direct'
      ? shift
        ? BN_DIRECT_SHIFT
        : BN_DIRECT_LOWER
      : EN_ROWS.map((r) => (shift ? r.map((c) => c.toUpperCase()) : r));

  const numRow =
    customization.showNumberRow && layer === 'alpha'
      ? numeralSystem === 'bn' || language === 'bn-direct'
        ? ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০']
        : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
      : null;

  const dotChar = language !== 'en' && bengaliPunctuation ? '।' : '.';

  const deckAlignClass =
    customization.oneHandedMode === 'left'
      ? 'mr-auto'
      : customization.oneHandedMode === 'right'
      ? 'ml-auto'
      : 'mx-auto';

  const deckWidth =
    customization.oneHandedMode === 'left' || customization.oneHandedMode === 'right'
      ? `${Math.min(86, customization.keyboardWidthPct)}%`
      : customization.oneHandedMode === 'floating'
      ? 'min(92%, 440px)'
      : `${customization.keyboardWidthPct}%`;

  const renderToolIcon = (id: ToolbarToolId) => {
    const active =
      (id === 'emoji' && drawer === 'emoji') ||
      (id === 'clipboard' && drawer === 'clipboard') ||
      (id === 'ai' && drawer === 'ai') ||
      (id === 'incognito' && privacy.incognitoMode) ||
      (id === 'voice' && listening);

    const iconEl = (() => {
      switch (id) {
        case 'emoji': return <Smile className="h-4 w-4" />;
        case 'clipboard': return <ClipboardList className="h-4 w-4" />;
        case 'ai': return <Sparkles className="h-4 w-4" />;
        case 'writer': return <Wand2 className="h-4 w-4" />;
        case 'translate': return <Languages className="h-4 w-4" />;
        case 'voice': return <Mic className="h-4 w-4" />;
        case 'theme': return <Palette className="h-4 w-4" />;
        case 'settings': return <Settings className="h-4 w-4" />;
        case 'incognito': return <EyeOff className="h-4 w-4" />;
      }
    })();

    const onClick = () => {
      if (id === 'emoji') setDrawer((d) => (d === 'emoji' ? 'none' : 'emoji'));
      else if (id === 'clipboard') {
        if (blockClipboard) onNotify?.('Clipboard paused in sensitive mode.', 'info');
        else setDrawer((d) => (d === 'clipboard' ? 'none' : 'clipboard'));
      } else if (id === 'ai') void runAiContext();
      else if (id === 'writer') onOpenWriter?.();
      else if (id === 'translate') handleConvertSentence();
      else if (id === 'voice') startVoiceTyping();
      else if (id === 'theme') onOpenThemes?.();
      else if (id === 'settings') onOpenSettings?.();
      else if (id === 'incognito') onToggleIncognito?.();
    };

    return (
      <button
        key={id}
        type="button"
        title={id}
        aria-label={id}
        onClick={onClick}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer"
        style={{
          backgroundColor: active ? theme.accentColor : 'transparent',
          color: active ? theme.accentText : theme.toolbarText,
          opacity: id === 'clipboard' && blockClipboard ? 0.35 : 1,
        }}
      >
        {iconEl}
      </button>
    );
  };

  const bgConfig = customization.background;

  return (
    <div
      className={`relative overflow-hidden transition-all duration-200 ${deckAlignClass} ${
        customization.oneHandedMode === 'floating' ? 'rounded-3xl shadow-2xl' : 'rounded-2xl'
      }`}
      style={{
        width: deckWidth,
        background: theme.keyboardGradient || theme.keyboardBg,
        border: `1px solid ${hexToRgba(theme.borderColor, Math.max(8, theme.borderOpacity))}`,
        paddingBottom: `${customization.bottomPadding}px`,
      }}
    >
      {/* Optional custom wallpaper layer */}
      {bgConfig.imageUrl && (
        <>
          <img
            src={bgConfig.imageUrl}
            alt="Keyboard background"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{
              objectFit: bgConfig.fit === 'center' ? 'none' : bgConfig.fit,
              objectPosition: `50% ${bgConfig.positionY}%`,
              opacity: bgConfig.opacity / 100,
              filter: `brightness(${bgConfig.brightness}%) blur(${bgConfig.blur}px)`,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: `rgba(0,0,0,${bgConfig.overlayOpacity / 100})` }}
          />
        </>
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col">
        {/* Floating drag handle */}
        {customization.oneHandedMode === 'floating' && (
          <div className="flex justify-center pt-1.5 pb-0.5">
            <div className="h-1 w-10 rounded-full bg-white/30" />
          </div>
        )}

        {/* Toolbar */}
        <div
          className="flex items-center justify-between gap-1 overflow-x-auto px-2 py-1"
          style={{ backgroundColor: theme.toolbarBg }}
        >
          <div className="flex items-center gap-0.5">{visibleTools.map(renderToolIcon)}</div>
          {undoSnapshot !== null && (
            <button
              type="button"
              onClick={handleBackspace}
              className="flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-medium cursor-pointer"
              style={{ color: theme.accentColor }}
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
          )}
        </div>

        {/* Suggestion Bar */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto px-2"
          style={{
            backgroundColor: theme.suggestionBg,
            minHeight: `${customization.suggestionBarHeight}px`,
            borderTop: borderCss,
            borderBottom: borderCss,
          }}
        >
          {isSensitive ? (
            <div
              className="mx-auto flex items-center gap-1.5 text-xs font-medium"
              style={{ color: theme.accentColor }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {isPasswordField
                  ? 'Password protection active — learning & AI paused'
                  : 'Incognito mode active — private typing'}
              </span>
            </div>
          ) : (
            <>
              {customization.showAiIndicator && (
                <button
                  type="button"
                  onClick={() => void runAiContext()}
                  className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                  style={{
                    color: theme.accentColor,
                    backgroundColor: hexToRgba(theme.accentColor, 14),
                  }}
                >
                  AI
                </button>
              )}
              {suggestions.length === 0 ? (
                <span className="text-xs opacity-55" style={{ color: theme.toolbarText }}>
                  Start typing Banglish or English…
                </span>
              ) : (
                suggestions.map((s, idx) => (
                  <button
                    key={`${s.text}-${idx}`}
                    type="button"
                    onClick={() => applySuggestion(s.text, s.isSentence)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                      s.source === 'learned' || idx === 0 ? 'font-semibold' : 'font-normal'
                    } font-bengali`}
                    style={{
                      fontSize: `${customization.suggestionTextSize}px`,
                      color: idx === 0 ? theme.accentColor : theme.toolbarText,
                      backgroundColor: idx === 0 ? hexToRgba(theme.accentColor, 12) : 'transparent',
                    }}
                  >
                    {s.text}
                  </button>
                ))
              )}
              {moodEmojis.length > 0 && (
                <div className="ml-auto flex shrink-0 items-center gap-1 pl-2">
                  {moodEmojis.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        commitChar(em);
                        onEmojiUsed?.(em);
                      }}
                      className="rounded-md px-1 text-base transition-transform active:scale-90 cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Inline Drawers */}
        {drawer === 'emoji' && (
          <div className="p-2.5">
            <div className="mb-2 flex items-center justify-between text-xs" style={{ color: theme.toolbarText }}>
              <span>Recent & Mood Emojis</span>
              <button type="button" onClick={() => setDrawer('none')} className="underline cursor-pointer">
                Close
              </button>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from(new Set([...recentEmojis, ...EMOJI_DRAWER])).slice(0, 24).map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    commitChar(em);
                    onEmojiUsed?.(em);
                  }}
                  className="flex h-10 items-center justify-center text-xl transition-transform active:scale-90 cursor-pointer"
                  style={{
                    backgroundColor: keyBgCss,
                    borderRadius: `${Math.max(6, keyRadiusPx)}px`,
                    border: borderCss,
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        )}

        {drawer === 'clipboard' && !blockClipboard && (
          <div className="space-y-1.5 p-2.5">
            <div className="mb-1 flex items-center justify-between text-xs" style={{ color: theme.toolbarText }}>
              <span>Saved Clips</span>
              <button type="button" onClick={() => setDrawer('none')} className="underline cursor-pointer">
                Close
              </button>
            </div>
            {clipboard.length === 0 ? (
              <p className="py-5 text-center text-xs opacity-65" style={{ color: theme.toolbarText }}>
                Clipboard history is empty.
              </p>
            ) : (
              clipboard.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    commitChar(item.text);
                    setDrawer('none');
                  }}
                  className="w-full truncate px-3 py-2.5 text-left text-xs font-bengali cursor-pointer"
                  style={{
                    backgroundColor: keyBgCss,
                    color: theme.keyText,
                    borderRadius: `${Math.max(6, keyRadiusPx)}px`,
                    border: borderCss,
                  }}
                >
                  {item.pinned ? '📌 ' : ''}
                  {item.text}
                </button>
              ))
            )}
          </div>
        )}

        {drawer === 'ai' && (
          <div className="space-y-2 p-3">
            <div className="flex items-center justify-between text-xs" style={{ color: theme.toolbarText }}>
              <span className="font-semibold">Contextual AI Suggestions</span>
              <button type="button" onClick={() => setDrawer('none')} className="underline cursor-pointer">
                Back to Keys
              </button>
            </div>
            {aiLoading && (
              <div className="py-4 text-center text-xs" style={{ color: theme.toolbarText }}>
                Analyzing sentence context with Gemini AI…
              </div>
            )}
            {aiError && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">
                {aiError}
              </div>
            )}
            {aiResult && (
              <div className="space-y-2">
                <div className="text-[11px]" style={{ color: theme.toolbarText }}>
                  Detected: {aiResult.detected_language} · Confidence {Math.round((aiResult.confidence || 0) * 100)}%
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUndoSnapshot(value);
                    onChange(aiResult.corrected_text);
                    setDrawer('none');
                    onNotify?.('Applied AI suggestion.', 'success');
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium font-bengali cursor-pointer"
                  style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
                >
                  {aiResult.corrected_text}
                </button>
                <div className="flex flex-wrap gap-1.5">
                  {aiResult.alternatives.map((alt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setUndoSnapshot(value);
                        onChange(alt);
                        setDrawer('none');
                      }}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-bengali cursor-pointer"
                      style={{
                        backgroundColor: keyBgCss,
                        color: theme.keyText,
                        border: borderCss,
                      }}
                    >
                      {alt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Keyboard Keys */}
        {drawer === 'none' && (
          <div
            className={`relative flex flex-col pt-1.5 ${fontClass}`}
            style={{
              gap: `${customization.keySpacing}px`,
              paddingLeft: `${customization.horizontalMargin}px`,
              paddingRight: `${customization.horizontalMargin}px`,
            }}
          >
            {popupKey && customization.keyPressAnimation && (
              <div
                className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-xl px-4 py-1.5 text-lg font-bold shadow-xl"
                style={{
                  backgroundColor: theme.accentColor,
                  color: theme.accentText,
                }}
              >
                {popupKey}
              </div>
            )}

            {numRow && (
              <div className="flex w-full" style={{ gap: `${customization.keySpacing}px` }}>
                {numRow.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => commitChar(k)}
                    className={`key-surface flex flex-1 min-w-0 items-center justify-center cursor-pointer tabular-nums ${
                      customization.keyFontBold ? 'font-semibold' : 'font-normal'
                    }`}
                    style={{
                      height: `${Math.max(30, customization.keyHeight - 6)}px`,
                      backgroundColor: keyBgCss,
                      color: theme.keyText,
                      borderRadius: `${keyRadiusPx}px`,
                      border: borderCss,
                      boxShadow: shadowCss,
                      fontSize: `${Math.max(12, customization.keyFontSize - 1)}px`,
                    }}
                  >
                    {k}
                  </button>
                ))}
              </div>
            )}

            {customization.showPunctuationRow && layer === 'alpha' && (
              <div className="flex w-full" style={{ gap: `${customization.keySpacing}px` }}>
                {[',', '.', '?', '!', '-', '@', '(', ')', '।'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => commitChar(p)}
                    className="key-surface flex flex-1 min-w-0 items-center justify-center text-sm cursor-pointer"
                    style={{
                      height: `${Math.max(28, customization.keyHeight - 10)}px`,
                      backgroundColor: specBgCss,
                      color: theme.keyText,
                      borderRadius: `${keyRadiusPx}px`,
                      border: borderCss,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {rows.slice(0, 2).map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex w-full"
                style={{
                  gap: `${customization.keySpacing}px`,
                  paddingLeft: rIdx === 1 ? '14px' : undefined,
                  paddingRight: rIdx === 1 ? '14px' : undefined,
                }}
              >
                {row.map((k) => {
                  const alt = customization.enableLongPressAlt ? LONG_PRESS_ALT[k.toLowerCase()] : undefined;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => commitChar(k)}
                      onContextMenu={(e) => {
                        if (alt) {
                          e.preventDefault();
                          commitChar(alt);
                        }
                      }}
                      className={`key-surface relative flex flex-1 min-w-0 items-center ${
                        customization.keyAlign === 'left' ? 'justify-start pl-2' : 'justify-center'
                      } cursor-pointer ${customization.keyFontBold ? 'font-semibold' : 'font-normal'}`}
                      style={{
                        height: `${customization.keyHeight}px`,
                        backgroundColor: keyBgCss,
                        color: theme.keyText,
                        borderRadius: `${keyRadiusPx}px`,
                        border: borderCss,
                        boxShadow: shadowCss,
                        fontSize: `${customization.keyFontSize}px`,
                      }}
                    >
                      <span>{k}</span>
                      {alt && (
                        <span className="pointer-events-none absolute top-0.5 right-1 text-[8px] opacity-40">
                          {alt}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Row 3 */}
            <div className="flex w-full" style={{ gap: `${customization.keySpacing}px` }}>
              <button
                type="button"
                aria-label="Shift"
                onClick={() => setShift((s) => !s)}
                className="key-surface flex items-center justify-center text-sm font-semibold cursor-pointer"
                style={{
                  flex: 1.45,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: shift ? theme.accentColor : specBgCss,
                  color: shift ? theme.accentText : theme.keyText,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                }}
              >
                ⇧
              </button>
              {rows[2].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => commitChar(k)}
                  className={`key-surface flex flex-1 min-w-0 items-center justify-center cursor-pointer ${
                    customization.keyFontBold ? 'font-semibold' : 'font-normal'
                  }`}
                  style={{
                    height: `${customization.keyHeight}px`,
                    backgroundColor: keyBgCss,
                    color: theme.keyText,
                    borderRadius: `${keyRadiusPx}px`,
                    border: borderCss,
                    boxShadow: shadowCss,
                    fontSize: `${customization.keyFontSize}px`,
                  }}
                >
                  {k}
                </button>
              ))}
              <button
                type="button"
                aria-label="Backspace"
                onClick={startBackspaceRepeat}
                className="key-surface flex items-center justify-center cursor-pointer"
                style={{
                  flex: 1.45,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: specBgCss,
                  color: theme.keyText,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                }}
              >
                <Delete className="h-4 w-4" />
              </button>
            </div>

            {/* Bottom Row */}
            <div className="flex w-full" style={{ gap: `${customization.keySpacing}px` }}>
              <button
                type="button"
                onClick={() => setLayer((l) => (l === 'alpha' ? 'sym' : 'alpha'))}
                className="key-surface flex items-center justify-center text-xs font-semibold cursor-pointer"
                style={{
                  flex: 1.35,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: specBgCss,
                  color: theme.keyText,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                }}
              >
                {layer === 'alpha' ? '?123' : 'ABC'}
              </button>
              <button
                type="button"
                aria-label="Switch language"
                onClick={() => {
                  const next = LANG_ORDER[(LANG_ORDER.indexOf(language) + 1) % LANG_ORDER.length];
                  onLanguageChange(next);
                  setLayer('alpha');
                  feedback('char');
                }}
                className="key-surface flex items-center justify-center cursor-pointer"
                style={{
                  flex: 1,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: specBgCss,
                  color: theme.accentColor,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                }}
              >
                <Globe className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleSpace}
                className="key-surface flex items-center justify-center text-xs font-medium tracking-wide cursor-pointer truncate px-2"
                style={{
                  flex: 4.1,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: keyBgCss,
                  color: theme.keyText,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                  boxShadow: shadowCss,
                }}
              >
                {LANG_LABEL[language]}
              </button>
              <button
                type="button"
                onClick={() => commitChar(dotChar)}
                className="key-surface flex items-center justify-center text-base font-semibold cursor-pointer"
                style={{
                  flex: 0.9,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: specBgCss,
                  color: theme.keyText,
                  borderRadius: `${keyRadiusPx}px`,
                  border: borderCss,
                }}
              >
                {dotChar}
              </button>
              <button
                type="button"
                aria-label="Enter"
                onClick={handleEnter}
                className="key-surface flex items-center justify-center cursor-pointer"
                style={{
                  flex: 1.45,
                  height: `${customization.keyHeight}px`,
                  backgroundColor: theme.accentColor,
                  color: theme.accentText,
                  borderRadius: `${keyRadiusPx}px`,
                  boxShadow: shadowCss,
                }}
              >
                <CornerDownLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
