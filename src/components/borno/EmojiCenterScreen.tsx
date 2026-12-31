import React, { useState } from 'react';
import { BornoState } from '../../types/borno';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface EmojiCenterScreenProps {
  state: BornoState;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const MOOD_PACKS = [
  { label: 'Happy · "ami khub khusi"', emojis: ['😊', '❤️', '🥰', '😄', '🥳', '✨'] },
  { label: 'Sad · "mon valo nei"', emojis: ['😔', '🥺', '💔', '😢', '😞', '🥀'] },
  { label: 'Missing You · "onek miss kori"', emojis: ['🥹', '❤️', '🫶', '💌', '🤍', '✨'] },
  { label: 'Good Night · "good night"', emojis: ['🌙', '😴', '✨', '🌌', '💫', '🛌'] },
  { label: 'Respect & Gratitude · "dhonnobad"', emojis: ['🙏', '🤝', '💜', '🌸', '👏', '😊'] },
];

const ALL_EMOJIS = [
  '😀', '😄', '😁', '😂', '🤣', '🥹', '😊', '🥰', '😍', '🤩', '😎', '🤔',
  '🤗', '😌', '🥳', '😔', '🥺', '😢', '💔', '😤', '😴', '🔥', '✨', '💯',
  '👍', '👏', '🙌', '🙏', '🤝', '✌️', '🫶', '👋', '💪', '❤️', '💜', '💙',
  '🤍', '🖤', '🌙', '☀️', '🌧️', '🌸', '🌹', '☕', '🎧', '💡', '🔒', '📌',
];

const KAOMOJI = [
  '(づ｡◕‿‿◕｡)づ', '(◕‿◕✿)', '¯\\_(ツ)_/¯', '(•̀ᴗ•́)و ̑̑',
  'ʕ•ᴥ•ʔ', '(¬‿¬)', '(づ￣ ³￣)づ', '(っ˘ω˘ς )',
];

const SYMBOLS = ['—', '–', '…', '·', '•', '°', '±', '×', '÷', '≈', '≠', '∞', '৳', '₹', '€', '£', '$', '¥', '©', '®', '™', '←', '↑', '→', '↓', '★', '✓', '✕', '।', '॥', '♪', '♫'];

export const EmojiCenterScreen: React.FC<EmojiCenterScreenProps> = ({
  state,
  onUpdateState,
  onNotify,
}) => {
  const [tab, setTab] = useState<'moods' | 'all' | 'kaomoji' | 'symbols'>('moods');

  const copy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => undefined);
    if (val.length <= 4) {
      onUpdateState((p) => ({
        ...p,
        recentEmojis: [val, ...p.recentEmojis.filter((x) => x !== val)].slice(0, 12),
      }));
    }
    onNotify(`Copied ${val}`, 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Emoji & Expression Intelligence"
        description="Context-aware emoji packs matched automatically to Banglish moods, plus kaomoji and currency/Bengali symbols."
      />

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
        {(['moods', 'all', 'kaomoji', 'symbols'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-xs font-medium capitalize cursor-pointer whitespace-nowrap ${
              tab === t
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'moods' && (
        <div className="grid gap-3 md:grid-cols-2">
          {MOOD_PACKS.map((pack) => (
            <SettingCard key={pack.label} title={pack.label}>
              <div className="flex flex-wrap gap-2">
                {pack.emojis.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => copy(em)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-2xl transition-transform active:scale-90 dark:border-white/10 dark:bg-white/[0.04] cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </SettingCard>
          ))}
        </div>
      )}

      {tab === 'all' && (
        <SettingCard title="Tap to Copy">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
            {ALL_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => copy(em)}
                className="flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-2xl transition-transform active:scale-90 dark:border-white/10 dark:bg-white/[0.04] cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'kaomoji' && (
        <SettingCard title="Kaomoji Expressions">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {KAOMOJI.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => copy(k)}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 cursor-pointer"
              >
                {k}
              </button>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'symbols' && (
        <SettingCard title="Symbols & Currency">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
            {SYMBOLS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => copy(s)}
                className="flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-lg text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </SettingCard>
      )}
    </div>
  );
};
