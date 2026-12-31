import React, { useMemo, useState } from 'react';
import { Copy, Heart, Plus, Search, Shield, Trash2 } from 'lucide-react';
import { KeynovaState } from '../../types/keynova';
import {
  EMOJI_CATALOG,
  EMOJI_CATEGORIES,
  KAOMOJI_LIST,
  STICKER_PACK,
  SYMBOLS_LIST,
  TEXT_ART_LIST,
} from '../../data/emojiCatalog';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface EmojiCenterScreenProps {
  state: KeynovaState;
  onToggleFavoriteEmoji: (emoji: string) => void;
  onRecordEmoji: (emoji: string) => void;
  onAddEmojiShortcut: (trigger: string, emoji: string) => void;
  onDeleteEmojiShortcut: (id: string) => void;
  onUpdatePrivacy: (patch: Partial<KeynovaState['privacy']>) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const EmojiCenterScreen: React.FC<EmojiCenterScreenProps> = ({
  state,
  onToggleFavoriteEmoji,
  onRecordEmoji,
  onAddEmojiShortcut,
  onDeleteEmojiShortcut,
  onUpdatePrivacy,
  onNotify,
}) => {
  const [tab, setTab] = useState<'emoji' | 'kaomoji' | 'symbols' | 'art' | 'stickers' | 'shortcuts' | 'gifs'>('emoji');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | 'Favorites' | (typeof EMOJI_CATEGORIES)[number]>('All');
  const [newTrigger, setNewTrigger] = useState(':');
  const [newEmoji, setNewEmoji] = useState('✨');

  const copyValue = async (val: string, label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // clipboard API fallback
    }
    onRecordEmoji(val);
    onNotify(`${label}: ${val.slice(0, 18)}`, 'success');
  };

  const filteredEmojis = useMemo(() => {
    return EMOJI_CATALOG.filter((item) => {
      if (category === 'Favorites' && !state.favoriteEmojis.includes(item.char)) return false;
      if (category !== 'All' && category !== 'Favorites' && item.category !== category) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return item.name.includes(q) || item.keywords.some((k) => k.includes(q)) || item.char === q;
    });
  }, [category, query, state.favoriteEmojis]);

  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    const trig = newTrigger.trim();
    const em = newEmoji.trim();
    if (!trig || !em) return;
    onAddEmojiShortcut(trig, em);
    setNewTrigger(':');
    onNotify(`Shortcut "${trig}" added`, 'success');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Emoji & Creative Center"
        description="Browse emojis, kaomoji, Unicode symbols, text art, typographic stickers, and custom emoji shortcuts. Offline by default."
      />

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
        {([
          { id: 'emoji', label: 'Emojis' },
          { id: 'kaomoji', label: 'Kaomoji' },
          { id: 'symbols', label: 'Symbols' },
          { id: 'art', label: 'Text Art' },
          { id: 'stickers', label: 'Stickers' },
          { id: 'shortcuts', label: 'Shortcuts' },
          { id: 'gifs', label: 'GIF Search' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'emoji' && (
        <SettingCard>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search emojis (smile, love, rain, lock…)"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-100"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(['All', 'Favorites', ...EMOJI_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    category === c
                      ? 'bg-violet-600 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/[0.06] dark:text-zinc-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {state.recentEmojis.length > 0 && !query && category === 'All' && (
            <div className="mb-4 border-b border-zinc-200/80 pb-3 dark:border-white/[0.07]">
              <div className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Recently Used</div>
              <div className="flex flex-wrap gap-1.5">
                {state.recentEmojis.map((em) => (
                  <button
                    key={`recent-${em}`}
                    type="button"
                    onClick={() => copyValue(em)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/80 text-xl transition-transform hover:scale-105 dark:border-white/10"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
            {filteredEmojis.map((entry) => {
              const isFav = state.favoriteEmojis.includes(entry.char);
              return (
                <div
                  key={entry.char}
                  className="group relative flex flex-col items-center justify-center rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-2.5 transition-colors hover:border-violet-400 dark:border-white/[0.07] dark:bg-white/[0.02]"
                >
                  <button
                    type="button"
                    title={entry.name}
                    onClick={() => copyValue(entry.char)}
                    className="text-2xl transition-transform hover:scale-110"
                  >
                    {entry.char}
                  </button>
                  <button
                    type="button"
                    aria-label="Favorite emoji"
                    onClick={() => onToggleFavoriteEmoji(entry.char)}
                    className={`absolute right-1 top-1 rounded p-0.5 transition-opacity ${
                      isFav ? 'text-rose-500 opacity-100' : 'text-zinc-400 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
          {filteredEmojis.length === 0 && (
            <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No emojis matched your filter.
            </div>
          )}
        </SettingCard>
      )}

      {tab === 'kaomoji' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KAOMOJI_LIST.map((k) => (
            <button
              key={k.text}
              type="button"
              onClick={() => copyValue(k.text, 'Copied kaomoji')}
              className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white/85 px-4 py-3.5 text-left transition-colors hover:border-violet-400 dark:border-white/[0.08] dark:bg-[#131318]"
            >
              <div>
                <div className="text-base text-zinc-900 dark:text-zinc-100">{k.text}</div>
                <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{k.label}</div>
              </div>
              <Copy className="h-4 w-4 text-zinc-400" />
            </button>
          ))}
        </div>
      )}

      {tab === 'symbols' && (
        <SettingCard title="Unicode Symbols & Currency">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-12">
            {SYMBOLS_LIST.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => copyValue(sym, 'Copied symbol')}
                className="flex h-11 items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50 text-base font-medium text-zinc-900 transition-colors hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-100"
              >
                {sym}
              </button>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'art' && (
        <div className="grid gap-4 md:grid-cols-2">
          {TEXT_ART_LIST.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-zinc-200/80 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#131318]"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</span>
                <button
                  type="button"
                  onClick={() => copyValue(item.art, 'Copied text art')}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-white/[0.06]"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl bg-zinc-100 p-3 font-mono text-xs text-zinc-900 dark:bg-zinc-950/70 dark:text-zinc-200">
                {item.art}
              </pre>
            </div>
          ))}
        </div>
      )}

      {tab === 'stickers' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STICKER_PACK.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => copyValue(st.label, 'Copied sticker caption')}
              className="flex h-28 flex-col items-center justify-center rounded-2xl border border-white/10 p-4 text-center transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: st.bg, color: st.fg }}
            >
              <span className="font-bengali text-2xl font-bold">{st.label}</span>
              <span className="mt-1 text-xs opacity-75">{st.sub}</span>
            </button>
          ))}
        </div>
      )}

      {tab === 'shortcuts' && (
        <SettingCard title="Custom Emoji Shortcuts">
          <form onSubmit={handleAddShortcut} className="mb-4 flex flex-wrap gap-2">
            <input
              type="text"
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              placeholder=":trigger"
              className="w-36 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60"
            />
            <input
              type="text"
              value={newEmoji}
              onChange={(e) => setNewEmoji(e.target.value)}
              placeholder="Emoji"
              className="w-24 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-center text-lg focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
            >
              <Plus className="h-4 w-4" /> Add Shortcut
            </button>
          </form>

          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {state.emojiShortcuts.map((sc) => (
              <div key={sc.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm text-violet-600 dark:text-violet-400">{sc.trigger}</span>
                  <span className="text-xl">{sc.emoji}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEmojiShortcut(sc.id)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'gifs' && (
        <SettingCard title="Optional Online GIF Provider">
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            <Shield className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Network Disclosure:</strong> KEYNOVA runs 100% offline by default. GIF search requires sending your search query (never your typed messages or passwords) to an optional external GIF provider (e.g., Tenor API configured in your Android build).
            </div>
          </div>
          <ToggleRow
            label="Enable Optional Online GIF Search"
            description="Disabled by default. Requires your own Tenor/Giphy API key inside Android local.properties when compiling the APK."
            checked={state.privacy.onlineGifEnabled}
            onChange={(v) => onUpdatePrivacy({ onlineGifEnabled: v })}
          />
          {state.privacy.onlineGifEnabled ? (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              No external GIF API key is bundled in this offline build, so zero external network requests are made from the browser preview. Add <code className="font-mono">TENOR_API_KEY</code> in your Android Studio <code className="font-mono">local.properties</code> to activate live GIF search natively.
            </p>
          ) : (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              Online GIF search is currently turned off. Zero network traffic is generated.
            </p>
          )}
        </SettingCard>
      )}
    </div>
  );
};
