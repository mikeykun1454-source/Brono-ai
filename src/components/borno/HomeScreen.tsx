import React from 'react';
import { ArrowRight, Download, Keyboard, Palette, ShieldCheck, Wand2 } from 'lucide-react';
import {
  BornoScreen,
  BornoState,
  KeyboardTheme,
} from '../../types/borno';
import { getVocabularyStats } from '../../engine/banglishEngine';
import { BornoKeyboard } from '../BornoKeyboard';
import { SettingCard } from '../ui/Controls';

interface HomeScreenProps {
  state: BornoState;
  activeTheme: KeyboardTheme;
  testText: string;
  onTestTextChange: (val: string) => void;
  onNavigate: (screen: BornoScreen) => void;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onLearnSelection: (trigger: string, chosen: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  activeTheme,
  testText,
  onTestTextChange,
  onNavigate,
  onUpdateState,
  onLearnSelection,
  onNotify,
}) => {
  const vocab = getVocabularyStats();

  return (
    <div className="space-y-6">
      {/* Hero section */}
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/85 p-6 dark:border-white/[0.08] dark:bg-[#131318] lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
              Write Naturally. Type Intelligently.
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl [text-wrap:balance]">
              BORNO AI English-to-Bangla Android Keyboard
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Hybrid offline Banglish phonetic engine paired with optional contextual Gemini AI,
              Gboard-level customization, personal learning, and a complete native Kotlin{' '}
              <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                InputMethodService
              </span>{' '}
              ready for Android Studio or GitHub Actions APK builds.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 cursor-pointer whitespace-nowrap"
            >
              <Keyboard className="h-4 w-4" />
              Try Live Keyboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('android')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-100 dark:hover:bg-white/[0.1] cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Download Android APK Project
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('themes')}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white/85 p-4 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#131318] cursor-pointer"
          >
            <Palette className="h-5 w-5 text-blue-500" />
            <div className="mt-5">
              <div className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {11 + state.customThemes.length}
              </div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Themes · {activeTheme.name}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('languages')}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white/85 p-4 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#131318] cursor-pointer"
          >
            <Keyboard className="h-5 w-5 text-blue-500" />
            <div className="mt-5">
              <div className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {vocab.variants}+
              </div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Banglish variants indexed
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('writer')}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white/85 p-4 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#131318] cursor-pointer"
          >
            <Wand2 className="h-5 w-5 text-blue-500" />
            <div className="mt-5">
              <div className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                12
              </div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                AI writing assistant tools
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white/85 p-4 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#131318] cursor-pointer"
          >
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <div className="mt-5">
              <div className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {state.privacy.incognitoMode ? 'Incognito' : 'Protected'}
              </div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Offline-first · password shield
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Live interactive deck */}
      <SettingCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Live Keyboard Sandbox
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Type Banglish like <span className="font-mono">vlo amk tmr onk mone pore</span> and tap suggestions or the AI button.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('customizer')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer whitespace-nowrap"
          >
            Customize deck <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          type="text"
          value={testText}
          onChange={(e) => onTestTextChange(e.target.value)}
          placeholder="Type Banglish, English, or বাংলা…"
          className="mb-3 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-bengali text-zinc-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
        />

        <BornoKeyboard
          value={testText}
          onChange={onTestTextChange}
          language={state.language}
          onLanguageChange={(language) => onUpdateState((p) => ({ ...p, language }))}
          numeralSystem={state.numeralSystem}
          bengaliPunctuation={state.bengaliPunctuation}
          theme={activeTheme}
          customization={state.customization}
          privacy={state.privacy}
          dictionary={state.dictionary}
          learned={state.learned}
          shortcuts={state.shortcuts}
          clipboard={state.clipboard}
          recentEmojis={state.recentEmojis}
          onLearnSelection={onLearnSelection}
          onEmojiUsed={(em) =>
            onUpdateState((p) => ({
              ...p,
              recentEmojis: [em, ...p.recentEmojis.filter((x) => x !== em)].slice(0, 12),
            }))
          }
          onOpenThemes={() => onNavigate('themes')}
          onOpenSettings={() => onNavigate('settings')}
          onOpenWriter={() => onNavigate('writer')}
          onToggleIncognito={() =>
            onUpdateState((p) => ({
              ...p,
              privacy: { ...p.privacy, incognitoMode: !p.privacy.incognitoMode },
            }))
          }
          onNotify={onNotify}
        />
      </SettingCard>

      {/* Setup steps for real Android IME */}
      <SettingCard title="Android System Keyboard Setup (3 Steps)">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
            <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Step 01</div>
            <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Export Kotlin Project
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Download <span className="font-mono">BORNO-AI-Android-Project.zip</span> and build via GitHub Actions or Android Studio.
            </p>
          </div>
          <div className="border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
            <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Step 02</div>
            <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Enable On-Screen Keyboard
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Open Android Settings → Languages &amp; Input → On-screen Keyboard → toggle BORNO AI on.
            </p>
          </div>
          <div className="border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
            <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">Step 03</div>
            <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Type Anywhere Offline
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Select BORNO AI in WhatsApp, Messenger, Instagram, or Chrome. Local typing works without internet.
            </p>
          </div>
        </div>
      </SettingCard>
    </div>
  );
};
