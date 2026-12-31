import React, { useState } from 'react';
import { BornoLanguage, BornoState } from '../../types/borno';
import {
  convertBanglishSentence,
  detectEmotionEmojis,
  getSmartSuggestions,
  getVocabularyStats,
} from '../../engine/banglishEngine';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface LanguageEngineScreenProps {
  state: BornoState;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
}

const LANG_OPTIONS: Array<{ id: BornoLanguage; name: string; tag: string; desc: string }> = [
  {
    id: 'banglish-hybrid',
    name: 'Banglish AI Hybrid',
    tag: 'Recommended',
    desc: 'Instant Trie + fuzzy Banglish + Bengali suggestions with optional Gemini AI context ranking.',
  },
  {
    id: 'bn-phonetic',
    name: 'বাংলা Phonetic',
    tag: 'অ→ক',
    desc: 'Converts each English-typed word directly to Bengali on spacebar or suggestion tap.',
  },
  {
    id: 'bn-direct',
    name: 'বাংলা Direct',
    tag: 'বাংলা',
    desc: 'Direct Bengali character layout with vowel signs (kar), hasanta, and dari.',
  },
  {
    id: 'en',
    name: 'English (US)',
    tag: 'EN',
    desc: 'Clean QWERTY typing with local typo correction and next-word predictions.',
  },
];

export const LanguageEngineScreen: React.FC<LanguageEngineScreenProps> = ({
  state,
  onUpdateState,
}) => {
  const [sandbox, setSandbox] = useState('vlo amk tmr onk mone pore');
  const vocab = getVocabularyStats();

  const converted = convertBanglishSentence(
    sandbox,
    state.learned,
    state.numeralSystem === 'bn',
    state.bengaliPunctuation
  );
  const suggestions = getSmartSuggestions({
    fullText: sandbox,
    language: 'banglish-hybrid',
    isSensitive: false,
    maxCount: 5,
    nextWordPrediction: true,
    personalDictPriority: true,
    numeralSystem: state.numeralSystem,
    bengaliPunctuation: state.bengaliPunctuation,
    dictionary: state.dictionary,
    learned: state.learned,
    shortcuts: state.shortcuts,
  });
  const emojis = detectEmotionEmojis(sandbox);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Languages & Universal Banglish Engine"
        description={`Indexed ${vocab.concepts} core Banglish concepts and ${vocab.variants} spelling variants using Trie prefix lookup, fuzzy edit-distance correction, and rule-based transliteration.`}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {LANG_OPTIONS.map((opt) => {
          const active = state.language === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateState((p) => ({ ...p, language: opt.id }))}
              className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-blue-500 bg-blue-500/[0.06] dark:bg-blue-500/[0.12]'
                  : 'border-zinc-200/80 bg-white dark:border-white/[0.08] dark:bg-[#131318]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{opt.name}</h3>
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {active ? 'Active' : opt.tag}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{opt.desc}</p>
            </button>
          );
        })}
      </div>

      <SettingCard title="Script & Punctuation Preferences">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
          <ToggleRow
            label="Bengali Numerals (০–৯)"
            description="Show Bengali digits on the number row and convert numeric output"
            checked={state.numeralSystem === 'bn'}
            onChange={(checked) =>
              onUpdateState((p) => ({ ...p, numeralSystem: checked ? 'bn' : 'en' }))
            }
          />
          <ToggleRow
            label="Bengali Dari (।)"
            description="Use traditional dari instead of ASCII period when typing Bengali"
            checked={state.bengaliPunctuation}
            onChange={(bengaliPunctuation) => onUpdateState((p) => ({ ...p, bengaliPunctuation }))}
          />
        </div>
      </SettingCard>

      <SettingCard title="Offline Banglish Test Lab">
        <input
          type="text"
          value={sandbox}
          onChange={(e) => setSandbox(e.target.value)}
          placeholder="Try: ami vlo asi, tmi kmn acho, ajk amr mon valo nei…"
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-mono text-zinc-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
        />
        <div className="mt-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-white/[0.08] dark:bg-[#0B0B0F]">
          <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Natural Bengali Output
          </div>
          <div className="mt-1 text-xl font-medium font-bengali text-zinc-900 dark:text-zinc-50">
            {converted || '—'}
          </div>
          {emojis.length > 0 && (
            <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Mood emojis: {emojis.join(' ')}
            </div>
          )}
        </div>
        {suggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s, idx) => (
              <span
                key={idx}
                className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-bengali text-zinc-800 dark:bg-white/[0.06] dark:text-zinc-200"
              >
                {s.text} <span className="ml-1 text-[10px] text-zinc-500">· {s.source}</span>
              </span>
            ))}
          </div>
        )}
      </SettingCard>
    </div>
  );
};
