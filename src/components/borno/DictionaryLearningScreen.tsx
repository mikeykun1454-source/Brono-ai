import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BornoState } from '../../types/borno';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface DictionaryLearningScreenProps {
  state: BornoState;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const DictionaryLearningScreen: React.FC<DictionaryLearningScreenProps> = ({
  state,
  onUpdateState,
  onNotify,
}) => {
  const [word, setWord] = useState('');
  const [trigger, setTrigger] = useState('');

  const addWord = () => {
    const clean = word.trim();
    if (!clean) return;
    const isBn = /[\u0980-\u09FF]/.test(clean);
    onUpdateState((p) => ({
      ...p,
      dictionary: [
        {
          id: `d-${Date.now()}`,
          word: clean,
          trigger: trigger.trim() || undefined,
          lang: isBn ? 'bn' : 'en',
          frequency: 1,
        },
        ...p.dictionary,
      ],
    }));
    setWord('');
    setTrigger('');
    onNotify(`Added "${clean}" to personal dictionary.`, 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Personal Dictionary & Learning Engine"
        description="BORNO AI adapts locally to your preferred Bengali spellings and abbreviations. Learning is strictly paused inside password and sensitive fields."
      />

      <SettingCard>
        <ToggleRow
          label="Enable Personal Learning"
          description="Automatically rank words you select more frequently"
          checked={state.customization.personalizedLearning}
          onChange={(personalizedLearning) =>
            onUpdateState((p) => ({
              ...p,
              customization: { ...p.customization, personalizedLearning },
            }))
          }
        />
      </SettingCard>

      <SettingCard title="Add Custom Word">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Word (e.g. করতেছি)"
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-bengali text-zinc-900 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
          />
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="Banglish trigger (optional)"
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-mono text-zinc-900 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={addWord}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Word
          </button>
        </div>
      </SettingCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SettingCard
          title={`Learned Banglish Preferences (${state.learned.length})`}
        >
          {state.learned.length === 0 ? (
            <p className="py-4 text-xs text-zinc-500 dark:text-zinc-400">
              No learned preferences yet. Tap suggestions while typing to teach BORNO AI your style.
            </p>
          ) : (
            <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
              {state.learned.map((item) => (
                <div
                  key={`${item.trigger}-${item.chosen}`}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                      {item.trigger}
                    </span>
                    <span className="mx-2 text-zinc-400">→</span>
                    <span className="font-medium font-bengali text-zinc-900 dark:text-zinc-100">
                      {item.chosen}
                    </span>
                    <span className="ml-2 text-[11px] tabular-nums text-zinc-500">
                      · {item.count}×
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        learned: p.learned.filter(
                          (x) => !(x.trigger === item.trigger && x.chosen === item.chosen)
                        ),
                      }))
                    }
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {state.learned.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onUpdateState((p) => ({ ...p, learned: [] }));
                onNotify('Cleared personal learning history.', 'info');
              }}
              className="mt-3 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10 cursor-pointer"
            >
              Clear Learning History
            </button>
          )}
        </SettingCard>

        <SettingCard title={`Personal Dictionary (${state.dictionary.length})`}>
          {state.dictionary.length === 0 ? (
            <p className="py-4 text-xs text-zinc-500 dark:text-zinc-400">
              Your personal dictionary is empty.
            </p>
          ) : (
            <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
              {state.dictionary.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <span className="font-medium font-bengali text-zinc-900 dark:text-zinc-100">
                      {entry.word}
                    </span>
                    {entry.trigger && (
                      <span className="ml-2 font-mono text-xs text-zinc-500">
                        ({entry.trigger})
                      </span>
                    )}
                    <span className="ml-2 text-[11px] uppercase text-zinc-500">
                      · {entry.lang}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        dictionary: p.dictionary.filter((d) => d.id !== entry.id),
                      }))
                    }
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SettingCard>
      </div>
    </div>
  );
};
