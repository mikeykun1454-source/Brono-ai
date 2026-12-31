import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Keyboard,
  Palette,
  Shield,
  Sliders,
} from 'lucide-react';
import { KeynovaState, KeyboardTheme, NavScreen } from '../../types/keynova';
import { LANGUAGE_META } from '../../data/layouts';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { ToggleRow, SettingCard } from '../ui/Controls';
import { openNativeImeSettings, openNativeInputMethodPicker } from '../../engine/storage';

interface HomeScreenProps {
  state: KeynovaState;
  allThemes: KeyboardTheme[];
  activeTheme: KeyboardTheme;
  customWallpaperUrl: string | null;
  onNavigate: (screen: NavScreen) => void;
  onSelectTheme: (id: string) => void;
  onUpdateTyping: (patch: Partial<KeynovaState['typing']>) => void;
  onUpdatePrivacy: (patch: Partial<KeynovaState['privacy']>) => void;
  onLanguageChange: (lang: KeynovaState['language']) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  onRequestVoiceConsent: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  allThemes,
  activeTheme,
  customWallpaperUrl,
  onNavigate,
  onSelectTheme,
  onUpdateTyping,
  onUpdatePrivacy,
  onLanguageChange,
  onNotify,
  onRequestVoiceConsent,
}) => {
  const [previewText, setPreviewText] = useState('Smart typing in বাংলা & English');
  const { isNativeWebView, imeEnabled, imeSelected } = state.androidBridgeState;

  const handleEnableIme = () => {
    const opened = openNativeImeSettings();
    if (!opened) {
      onNotify('Running in browser preview. Export the Android project to register KEYNOVA as a real system keyboard.', 'info');
    }
  };

  const handleSelectIme = () => {
    const opened = openNativeInputMethodPicker();
    if (!opened) {
      onNotify('System input method picker opens automatically inside the installed Android APK.', 'info');
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Header Split */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/85 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#131318]/90 lg:col-span-7 sm:p-8">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-violet-600 dark:text-violet-400 uppercase">
              Smart · Beautiful · Personal
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl [text-wrap:balance]">
              Your private Bengali &amp; English system keyboard studio
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-[15px]">
              Test real-time phonetic transliteration, customize themes and key feel, manage clipboard and dictionaries, and export the complete Kotlin InputMethodService Android Studio project.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap"
            >
              Open Live Keyboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:bg-white/[0.08] whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Export Android Project
            </button>
          </div>
        </div>

        {/* Keyboard Activation & Status Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/85 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#131318]/90 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">System Keyboard Setup</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {isNativeWebView
                ? 'Connected to native Android KeynovaBridge.'
                : 'Browser preview mode — native IME activation runs inside the Android APK.'}
            </p>

            <div className="mt-4 divide-y divide-zinc-200/80 dark:divide-white/[0.07]">
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Keyboard Enabled</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                  {imeEnabled ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Enabled
                    </>
                  ) : (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {isNativeWebView ? 'Not Enabled' : 'Pending APK install'}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Default Input Method</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {imeSelected ? 'KEYNOVA Active' : isNativeWebView ? 'Not Selected' : 'Preview Mode'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Active Language</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {LANGUAGE_META[state.language].label}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Active Theme</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{activeTheme.name}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleEnableIme}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-100 dark:hover:bg-white/10 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Enable in Settings
            </button>
            <button
              type="button"
              onClick={handleSelectIme}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 whitespace-nowrap"
            >
              <Keyboard className="h-3.5 w-3.5" />
              Select KEYNOVA
            </button>
          </div>
        </div>
      </section>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('themes')}
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 text-left transition-colors hover:border-violet-400/60 dark:border-white/[0.08] dark:bg-[#131318]/85"
        >
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium">Themes</span>
            <Palette className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
            {allThemes.length}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
            Current: {activeTheme.name}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('languages')}
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 text-left transition-colors hover:border-violet-400/60 dark:border-white/[0.08] dark:bg-[#131318]/85"
        >
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium">Languages</span>
            <Globe className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
            4
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
            EN · BN Phonetic · Direct · Mixed
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dictionary')}
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 text-left transition-colors hover:border-violet-400/60 dark:border-white/[0.08] dark:bg-[#131318]/85"
        >
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium">Dictionary &amp; Shortcuts</span>
            <Sliders className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
            {state.dictionary.length + state.shortcuts.length}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {state.dictionary.length} words · {state.shortcuts.length} shortcuts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 text-left transition-colors hover:border-violet-400/60 dark:border-white/[0.08] dark:bg-[#131318]/85"
        >
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium">Privacy Posture</span>
            <Shield className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {state.privacy.incognitoMode ? 'Incognito On' : 'Offline-First'}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
            0 keystrokes uploaded
          </div>
        </button>
      </section>

      {/* Live Preview + Quick Settings */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Live Keyboard Preview</h2>
            <button
              type="button"
              onClick={() => onNavigate('customizer')}
              className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Customize Theme
            </button>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-3 dark:border-white/[0.08] dark:bg-[#131318]">
            <input
              type="text"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Tap keys below to test typing…"
              className="w-full bg-transparent px-2 py-1.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none dark:text-zinc-100 font-bengali"
            />
          </div>
          <InteractiveKeyboard
            value={previewText}
            onChange={setPreviewText}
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
            dictionary={state.dictionary}
            shortcuts={state.shortcuts}
            emojiShortcuts={state.emojiShortcuts}
            clipboard={state.clipboard}
            recentEmojis={state.recentEmojis}
            onOpenThemes={() => onNavigate('themes')}
            onRequestVoiceConsent={onRequestVoiceConsent}
            microphoneConsented={state.privacy.microphoneConsented}
            onNotify={onNotify}
            compact
          />
        </div>

        <SettingCard title="Quick Settings" className="lg:col-span-4">
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Word Prediction"
              description="Show next-word and prefix suggestions."
              checked={state.typing.wordPrediction}
              onChange={(v) => onUpdateTyping({ wordPrediction: v })}
            />
            <ToggleRow
              label="Number Row"
              description="Pin 1–0 / ১–০ above letters."
              checked={state.typing.showNumberRow}
              onChange={(v) => onUpdateTyping({ showNumberRow: v })}
            />
            <ToggleRow
              label="Key Sound"
              description="Subtle synthesized tap feedback."
              checked={state.typing.keySoundEnabled}
              onChange={(v) => onUpdateTyping({ keySoundEnabled: v })}
            />
            <ToggleRow
              label="Vibration Feedback"
              description="Haptic pulse on supported devices."
              checked={state.typing.vibrationEnabled}
              onChange={(v) => onUpdateTyping({ vibrationEnabled: v })}
            />
            <ToggleRow
              label="Incognito Mode"
              description="Pause learning and clipboard history."
              checked={state.privacy.incognitoMode}
              onChange={(v) => onUpdatePrivacy({ incognitoMode: v })}
            />
          </div>
        </SettingCard>
      </section>

      {/* Theme Shortcuts Row */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Theme Shortcuts</h2>
          <button
            type="button"
            onClick={() => onNavigate('themes')}
            className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
          >
            View all {allThemes.length} themes
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {allThemes.slice(0, 5).map((t) => {
            const isActive = t.id === activeTheme.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onSelectTheme(t.id);
                  onNotify(`Applied ${t.name} theme`, 'success');
                }}
                className={`group overflow-hidden rounded-2xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-violet-500 ring-1 ring-violet-500/40'
                    : 'border-zinc-200/80 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25'
                } bg-white/80 dark:bg-[#131318]`}
              >
                <div
                  className="relative h-16 w-full overflow-hidden rounded-xl border p-1.5"
                  style={{ background: t.keyboardBg, borderColor: t.keyBorder }}
                >
                  {t.wallpaperUrl && (
                    <img
                      src={t.wallpaperUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <div className="relative z-10 flex h-full flex-col justify-end gap-1">
                    <div className="flex gap-1">
                      <span className="h-3.5 flex-1 rounded" style={{ backgroundColor: t.keyBg }} />
                      <span className="h-3.5 flex-1 rounded" style={{ backgroundColor: t.keyBg }} />
                      <span className="h-3.5 flex-1 rounded" style={{ backgroundColor: t.keyBg }} />
                      <span className="h-3.5 flex-1 rounded" style={{ backgroundColor: t.keyBg }} />
                    </div>
                    <div className="flex gap-1">
                      <span className="h-3.5 flex-[3] rounded" style={{ backgroundColor: t.keyBg }} />
                      <span className="h-3.5 flex-1 rounded" style={{ backgroundColor: t.accentColor }} />
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">{t.name}</span>
                  {isActive && <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400">Active</span>}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
