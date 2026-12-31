import React, { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Shield, Sparkles, Lock, Search, MessageSquare, FileText } from 'lucide-react';
import { EditorMode, KeynovaState, KeyboardTheme, NavScreen } from '../../types/keynova';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { LANGUAGE_META } from '../../data/layouts';
import { SectionHeader, SliderRow } from '../ui/Controls';

interface PreviewScreenProps {
  state: KeynovaState;
  activeTheme: KeyboardTheme;
  customWallpaperUrl: string | null;
  onLanguageChange: (lang: KeynovaState['language']) => void;
  onUpdateTyping: (patch: Partial<KeynovaState['typing']>) => void;
  onUpdatePrivacy: (patch: Partial<KeynovaState['privacy']>) => void;
  onRecordEmoji: (emoji: string) => void;
  onLearnWord: (word: string, lang: 'en' | 'bn') => void;
  onNavigate: (screen: NavScreen) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  onRequestVoiceConsent: () => void;
}

export const PreviewScreen: React.FC<PreviewScreenProps> = ({
  state,
  activeTheme,
  customWallpaperUrl,
  onLanguageChange,
  onUpdateTyping,
  onUpdatePrivacy,
  onRecordEmoji,
  onLearnWord,
  onNavigate,
  onNotify,
  onRequestVoiceConsent,
}) => {
  const [editorMode, setEditorMode] = useState<EditorMode>('message');
  const [inputText, setInputText] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [messages, setMessages] = useState<Array<{ id: string; text: string; time: string }>>([
    { id: 'm1', text: 'Try switching to Bengali Phonetic and typing: ami bangla valobashi', time: 'Just now' },
  ]);

  const handleSubmit = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    if (editorMode === 'message') {
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          text: trimmed,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setInputText('');
      return;
    }
    if (editorMode === 'search') {
      onNotify(`Search action triggered for "${trimmed}"`, 'info');
      return;
    }
    if (editorMode === 'password') {
      onNotify('Password field tested — zero keystrokes saved to history or learning dictionary.', 'success');
      setInputText('');
    }
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Keyboard Preview"
        description="Test real-time English QWERTY, Bengali Phonetic transliteration, Bengali Direct, long-press alternatives, shortcuts (try 'omw' or 'slm'), and password-field protection."
        action={
          <button
            type="button"
            onClick={() => setInputText('')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Text
          </button>
        }
      />

      {/* Editor Input Type Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
          {[
            { id: 'message' as EditorMode, label: 'Messaging', icon: MessageSquare },
            { id: 'text' as EditorMode, label: 'Notes', icon: FileText },
            { id: 'search' as EditorMode, label: 'Search', icon: Search },
            { id: 'password' as EditorMode, label: 'Password Field', icon: Lock },
          ].map((mode) => {
            const Icon = mode.icon;
            const active = editorMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setEditorMode(mode.id);
                  setInputText('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-violet-600 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Language Quick Switch */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
          {(['en', 'bn-phonetic', 'bn-direct', 'mixed'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                state.language === lang
                  ? 'bg-white text-violet-700 shadow-sm dark:bg-zinc-900 dark:text-violet-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {LANGUAGE_META[lang].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Editor + Keyboard Split */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Interactive Editor Canvas */}
          <div className="rounded-3xl border border-zinc-200/80 bg-white/90 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            {editorMode === 'message' && (
              <div className="mb-4 max-h-40 space-y-2 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div key={m.id} className="flex flex-col items-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-violet-600 px-3.5 py-2 text-sm text-white font-bengali">
                      {m.text}
                    </div>
                    <span className="mt-0.5 text-[10px] text-zinc-400 tabular-nums">{m.time}</span>
                  </div>
                ))}
              </div>
            )}

            {editorMode === 'password' && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                <Shield className="h-4 w-4 shrink-0" />
                <span>
                  Android <code className="font-mono">TYPE_TEXT_VARIATION_PASSWORD</code> simulation active. Word predictions, learning, and clipboard drawer are paused automatically.
                </span>
              </div>
            )}

            <div className="relative">
              {editorMode === 'text' ? (
                <textarea
                  rows={4}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type using the KEYNOVA keyboard below or your physical hardware keyboard…"
                  className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-base leading-relaxed text-zinc-900 placeholder-zinc-400 focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-100 font-bengali"
                />
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 dark:border-white/10 dark:bg-zinc-950/60">
                  {editorMode === 'search' && <Search className="h-4 w-4 text-zinc-400 shrink-0" />}
                  <input
                    type={editorMode === 'password' && !showPassword ? 'password' : 'text'}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (editorMode === 'search' || editorMode === 'message' || editorMode === 'password')) {
                        handleSubmit();
                      }
                    }}
                    placeholder={
                      editorMode === 'password'
                        ? 'Enter sensitive passphrase…'
                        : editorMode === 'search'
                        ? 'Search apps, contacts, or বাংলা words…'
                        : 'Write a message…'
                    }
                    className="w-full bg-transparent text-base text-zinc-900 placeholder-zinc-400 focus:outline-none dark:text-zinc-100 font-bengali"
                  />
                  {editorMode === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              <span>
                {Array.from(inputText).length} chars · {wordCount} words
              </span>
              {editorMode !== 'password' && (
                <span>
                  Shortcuts: <code className="font-mono text-violet-600 dark:text-violet-400">omw</code>,{' '}
                  <code className="font-mono text-violet-600 dark:text-violet-400">slm</code>,{' '}
                  <code className="font-mono text-violet-600 dark:text-violet-400">:heart</code>
                </span>
              )}
            </div>
          </div>

          {/* Interactive Keyboard */}
          <InteractiveKeyboard
            value={inputText}
            onChange={setInputText}
            theme={activeTheme}
            customWallpaperUrl={customWallpaperUrl}
            language={state.language}
            onLanguageChange={onLanguageChange}
            numeralSystem={state.numeralSystem}
            bengaliPunctuation={state.bengaliPunctuation}
            typing={state.typing}
            onUpdateTyping={onUpdateTyping}
            incognitoMode={state.privacy.incognitoMode}
            onToggleIncognito={() => onUpdatePrivacy({ incognitoMode: !state.privacy.incognitoMode })}
            passwordProtection={state.privacy.passwordProtection}
            disableLearningInSensitive={state.privacy.disableLearningInSensitive}
            disableClipboardInSensitive={state.privacy.disableClipboardInSensitive}
            editorMode={editorMode}
            dictionary={state.dictionary}
            shortcuts={state.shortcuts}
            emojiShortcuts={state.emojiShortcuts}
            clipboard={state.clipboard}
            recentEmojis={state.recentEmojis}
            onRecordEmoji={onRecordEmoji}
            onLearnWord={onLearnWord}
            onOpenThemes={() => onNavigate('themes')}
            onSubmit={handleSubmit}
            onRequestVoiceConsent={onRequestVoiceConsent}
            microphoneConsented={state.privacy.microphoneConsented}
            onNotify={onNotify}
          />
        </div>

        {/* Live Layout Controls Sidebar */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <h3 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Live Ergonomics</h3>
            <SliderRow
              label="Keyboard Height"
              value={state.typing.keyboardHeight}
              min={210}
              max={340}
              step={4}
              unit=" px"
              onChange={(val) => onUpdateTyping({ keyboardHeight: val })}
            />

            <div className="mt-3">
              <div className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">One-Handed Mode</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['off', 'left', 'right'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateTyping({ oneHandedMode: m })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium capitalize transition-colors ${
                      state.typing.oneHandedMode === m
                        ? 'border-violet-500 bg-violet-600 text-white'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onUpdateTyping({ floatingMode: !state.typing.floatingMode })}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  state.typing.floatingMode
                    ? 'border-violet-500 bg-violet-600 text-white'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.06]'
                }`}
              >
                Floating Keyboard: {state.typing.floatingMode ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => onUpdateTyping({ showNumberRow: !state.typing.showNumberRow })}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  state.typing.showNumberRow
                    ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.06]'
                }`}
              >
                Number Row: {state.typing.showNumberRow ? 'Shown' : 'Hidden'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Sparkles className="h-4 w-4 text-violet-500" />
              Try Bengali Phonetic
            </div>
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
              Click a sample below to switch to Phonetic mode and insert it:
            </p>
            <div className="flex flex-wrap gap-2">
              {['bangla', 'dhonnobad', 'shagotom', 'bhalobashi', 'shondha'].map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => {
                    onLanguageChange('bn-phonetic');
                    setInputText((prev) => (prev && !prev.endsWith(' ') ? `${prev} ${word}` : `${prev}${word}`));
                  }}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-xs text-zinc-800 transition-colors hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
