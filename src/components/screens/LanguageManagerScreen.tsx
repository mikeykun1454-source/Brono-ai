import React, { useState } from 'react';
import { Check, ArrowRightLeft } from 'lucide-react';
import { KeyboardLanguage, KeynovaState } from '../../types/keynova';
import { LANGUAGE_META } from '../../data/layouts';
import { BENGALI_TRANSLITERATION_EXAMPLES, convertDigits, transliterateWord } from '../../engine/bengaliPhonetic';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface LanguageManagerScreenProps {
  state: KeynovaState;
  onLanguageChange: (lang: KeyboardLanguage) => void;
  onUpdateState: (patch: Partial<KeynovaState>) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const LanguageManagerScreen: React.FC<LanguageManagerScreenProps> = ({
  state,
  onLanguageChange,
  onUpdateState,
  onNotify,
}) => {
  const [sandboxInput, setSandboxInput] = useState('ami bangla valobashi 2026.');

  const sandboxOutput = sandboxInput
    .split(/(\s+)/)
    .map((part) =>
      /\s+/.test(part)
        ? part
        : transliterateWord(part, {
            convertNumerals: state.numeralSystem === 'bn',
            convertPunctuation: state.bengaliPunctuation,
          })
    )
    .join('');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Language Manager"
        description="Configure English, Bengali Direct, offline Bengali Phonetic transliteration, mixed typing, numeral scripts, and language-specific punctuation."
      />

      {/* Primary Language Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {(['en', 'bn-phonetic', 'bn-direct', 'mixed'] as KeyboardLanguage[]).map((lang) => {
          const meta = LANGUAGE_META[lang];
          const active = state.language === lang;
          return (
            <button
              key={lang}
              type="button"
              onClick={() => {
                onLanguageChange(lang);
                onNotify(`Primary keyboard language set to ${meta.label}`, 'success');
              }}
              className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors ${
                active
                  ? 'border-violet-500 bg-violet-500/[0.06] ring-1 ring-violet-500/30 dark:bg-violet-500/[0.1]'
                  : 'border-zinc-200/80 bg-white/85 hover:border-zinc-400 dark:border-white/[0.08] dark:bg-[#131318] dark:hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{meta.label}</span>
                  <span className="font-bengali text-sm font-medium text-violet-600 dark:text-violet-400">
                    {meta.nativeLabel}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{meta.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-medium">
                <span className="font-mono text-zinc-500 dark:text-zinc-400">{meta.shortLabel}</span>
                {active ? (
                  <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400">
                    <Check className="h-3.5 w-3.5" /> Active
                  </span>
                ) : (
                  <span className="text-zinc-400">Select</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Numerals & Punctuation Controls */}
      <SettingCard title="Script & Punctuation Preferences">
        <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Numeral System</div>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Choose English (0–9) or Bengali (০–৯) digits for number row and phonetic transliteration.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
              <button
                type="button"
                onClick={() => onUpdateState({ numeralSystem: 'en' })}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  state.numeralSystem === 'en'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-violet-600 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                0–9 English
              </button>
              <button
                type="button"
                onClick={() => onUpdateState({ numeralSystem: 'bn' })}
                className={`rounded-lg px-3.5 py-1.5 font-bengali text-xs font-medium transition-colors ${
                  state.numeralSystem === 'bn'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-violet-600 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                ০–৯ বাংলা
              </button>
            </div>
          </div>
          <ToggleRow
            label="Bengali Punctuation (Dari ।)"
            description="Use traditional Bengali dari (।) instead of ASCII full stop in Bengali modes."
            checked={state.bengaliPunctuation}
            onChange={(v) => onUpdateState({ bengaliPunctuation: v })}
          />
          <ToggleRow
            label="Show Language Switch Key"
            description="Keep the globe button on the bottom row to cycle between English and Bengali instantly."
            checked={state.typing.showLanguageKey}
            onChange={(v) => onUpdateState({ typing: { ...state.typing, showLanguageKey: v } })}
          />
        </div>
      </SettingCard>

      {/* Live Phonetic Transliteration Sandbox */}
      <SettingCard title="Live Offline Transliteration Sandbox">
        <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          Runs 100% locally in memory with kar (া ি ী ু ূ ৃ ে ৈ ো ৌ), fola (্য ্র ্ল), ref (র্), conjuncts, chandrabindu (ঁ), and numerals.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Phonetic Input (English letters)
            </label>
            <textarea
              rows={3}
              value={sandboxInput}
              onChange={(e) => setSandboxInput(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm text-zinc-900 focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-100"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Bengali Output ({state.numeralSystem === 'bn' ? 'বাংলা সংখ্যা' : 'English digits'})
            </div>
            <div className="min-h-[88px] rounded-xl border border-zinc-200 bg-zinc-100/70 p-3 font-bengali text-lg leading-relaxed text-zinc-900 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100">
              {sandboxOutput || '—'}
            </div>
          </div>
        </div>

        {/* Example Reference Table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Output</th>
                <th className="py-2 font-medium">Linguistic Feature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-white/[0.05]">
              {BENGALI_TRANSLITERATION_EXAMPLES.map((ex) => (
                <tr key={ex.latin} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                  <td className="py-2 pr-4 font-mono text-violet-600 dark:text-violet-400">{ex.latin}</td>
                  <td className="py-2 pr-4 font-bengali text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {ex.latin === '12345' ? convertDigits(ex.latin, 'bn') : ex.bengali}
                  </td>
                  <td className="py-2 text-zinc-500 dark:text-zinc-400">{ex.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingCard>
    </div>
  );
};
