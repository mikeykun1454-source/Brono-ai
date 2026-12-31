import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { KeynovaState } from '../../types/keynova';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface DictionaryScreenProps {
  state: KeynovaState;
  onAddWord: (word: string, lang: 'en' | 'bn') => void;
  onDeleteWord: (id: string) => void;
  onClearLearned: () => void;
  onUpdateTyping: (patch: Partial<KeynovaState['typing']>) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const DictionaryScreen: React.FC<DictionaryScreenProps> = ({
  state,
  onAddWord,
  onDeleteWord,
  onClearLearned,
  onUpdateTyping,
  onNotify,
}) => {
  const [word, setWord] = useState('');
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [query, setQuery] = useState('');
  const [filterLang, setFilterLang] = useState<'all' | 'en' | 'bn'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.dictionary]
      .filter((w) => (filterLang === 'all' ? true : w.lang === filterLang))
      .filter((w) => !q || w.word.toLowerCase().includes(q))
      .sort((a, b) => b.frequency - a.frequency);
  }, [state.dictionary, query, filterLang]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Personal Dictionary"
        description="Manage custom English and Bengali words stored strictly offline on your device. Words added here are prioritized in suggestions and exempt from auto-correction."
        action={
          <button
            type="button"
            onClick={() => {
              onClearLearned();
              onNotify('Cleared learned words', 'info');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All Words
          </button>
        }
      />

      <SettingCard>
        <ToggleRow
          label="Optional Typing Personalization"
          description="Automatically rank frequently used words locally. Always disabled in password fields and incognito mode."
          checked={state.typing.personalizedLearning}
          onChange={(v) => onUpdateTyping({ personalizedLearning: v })}
        />
      </SettingCard>

      <SettingCard title="Add Word">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = word.trim();
            if (!trimmed) return;
            const detected: 'en' | 'bn' = /[\u0980-\u09FF]/.test(trimmed) ? 'bn' : lang;
            onAddWord(trimmed, detected);
            setWord('');
            onNotify(`Added "${trimmed}" to dictionary`, 'success');
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Enter English or বাংলা word…"
            className="flex-1 min-w-[200px] rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 font-bengali"
          />
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as 'en' | 'bn')}
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-950/60"
          >
            <option value="en">English</option>
            <option value="bn">Bengali</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
          >
            <Plus className="h-4 w-4" /> Add Word
          </button>
        </form>
      </SettingCard>

      <SettingCard>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dictionary…"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60"
            />
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
            {(['all', 'en', 'bn'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilterLang(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium uppercase transition-colors ${
                  filterLang === f
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No matching words in your dictionary.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                  <th className="py-2 pr-4 font-medium">Word</th>
                  <th className="py-2 pr-4 font-medium">Language</th>
                  <th className="py-2 pr-4 font-medium text-right">Uses</th>
                  <th className="py-2 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-white/[0.05]">
                {filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-4 font-medium text-zinc-900 dark:text-zinc-100 font-bengali">
                      {entry.word}
                    </td>
                    <td className="py-2.5 pr-4 text-xs uppercase text-zinc-500 dark:text-zinc-400">{entry.lang}</td>
                    <td className="py-2.5 pr-4 text-right font-mono text-xs text-zinc-500 tabular-nums">
                      {entry.frequency}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteWord(entry.id)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SettingCard>
    </div>
  );
};
