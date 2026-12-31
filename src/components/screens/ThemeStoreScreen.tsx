import React, { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import { KeyboardTheme, NavScreen } from '../../types/keynova';
import { SectionHeader } from '../ui/Controls';

interface ThemeStoreScreenProps {
  themes: KeyboardTheme[];
  activeThemeId: string;
  customWallpaperUrl: string | null;
  onSelectTheme: (id: string) => void;
  onDuplicateToCustom: (theme: KeyboardTheme) => void;
  onDeleteCustomTheme: (id: string) => void;
  onNavigate: (screen: NavScreen) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ThemeStoreScreen: React.FC<ThemeStoreScreenProps> = ({
  themes,
  activeThemeId,
  customWallpaperUrl,
  onSelectTheme,
  onDuplicateToCustom,
  onDeleteCustomTheme,
  onNavigate,
  onNotify,
}) => {
  const [filter, setFilter] = useState<'all' | KeyboardTheme['category']>('all');

  const filtered = filter === 'all' ? themes : themes.filter((t) => t.category === filter);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Theme Store"
        description="Ten handcrafted keyboard decks plus your own saved themes. Every theme adapts cleanly across English and Bengali layouts."
        action={
          <button
            type="button"
            onClick={() => onNavigate('customizer')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Create Custom Theme
          </button>
        }
      />

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 w-fit dark:bg-white/[0.06]">
        {([
          { id: 'all', label: 'All' },
          { id: 'dark', label: 'Dark' },
          { id: 'glass', label: 'Glass' },
          { id: 'light', label: 'Light' },
          { id: 'vibrant', label: 'Vibrant' },
          { id: 'custom', label: 'Custom' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Theme Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const isActive = t.id === activeThemeId;
          const wall = t.id === 'custom-wallpaper' && customWallpaperUrl ? customWallpaperUrl : t.wallpaperUrl;
          return (
            <div
              key={t.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white/85 transition-colors dark:bg-[#131318] ${
                isActive
                  ? 'border-violet-500 ring-1 ring-violet-500/35'
                  : 'border-zinc-200/80 dark:border-white/[0.08]'
              }`}
            >
              {/* Mini Keyboard Deck Visual Preview */}
              <div
                className="relative h-36 w-full overflow-hidden border-b p-3"
                style={{ background: t.keyboardBg, borderColor: t.keyBorder }}
              >
                {wall && (
                  <>
                    <img
                      src={wall}
                      alt={`${t.name} wallpaper`}
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{ backgroundColor: t.wallpaperOverlay || 'rgba(10, 10, 16, 0.45)' }}
                    />
                  </>
                )}
                {t.rgbBorder && (
                  <div
                    className="rgb-accent-flow pointer-events-none absolute inset-0 border-2"
                    style={{ borderColor: '#8B5CF6' }}
                  />
                )}
                <div className="relative z-10 flex h-full flex-col justify-end gap-1.5">
                  <div className="flex gap-1">
                    {['Q', 'W', 'E', 'R', 'T', 'Y', 'U'].map((k) => (
                      <span
                        key={k}
                        className="flex h-6 flex-1 items-center justify-center border text-[10px] font-medium"
                        style={{
                          backgroundColor: t.keyBg,
                          color: t.keyText,
                          borderColor: t.keyBorder,
                          borderRadius: Math.min(t.keyRadius, 8),
                        }}
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-1 px-2">
                    {['অ', 'আ', 'ই', 'ক', 'খ', 'গ'].map((k) => (
                      <span
                        key={k}
                        className="flex h-6 flex-1 items-center justify-center border font-bengali text-[10px] font-medium"
                        style={{
                          backgroundColor: t.keyBg,
                          color: t.keyText,
                          borderColor: t.keyBorder,
                          borderRadius: Math.min(t.keyRadius, 8),
                        }}
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <span
                      className="flex h-6 flex-[1.2] items-center justify-center border text-[9px]"
                      style={{
                        backgroundColor: t.keySpecialBg,
                        color: t.keySubText,
                        borderColor: t.keyBorder,
                        borderRadius: Math.min(t.keyRadius, 8),
                      }}
                    >
                      ?123
                    </span>
                    <span
                      className="flex h-6 flex-[3.5] items-center justify-center border text-[9px]"
                      style={{
                        backgroundColor: t.keyBg,
                        color: t.keySubText,
                        borderColor: t.keyBorder,
                        borderRadius: Math.min(t.keyRadius, 8),
                      }}
                    >
                      KEYNOVA
                    </span>
                    <span
                      className="flex h-6 flex-[1.3] items-center justify-center text-[9px] font-semibold"
                      style={{
                        backgroundColor: t.accentColor,
                        color: t.accentText,
                        borderRadius: Math.min(t.keyRadius, 8),
                      }}
                    >
                      ↵
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.name}</h3>
                    <span className="text-[11px] capitalize text-zinc-500 dark:text-zinc-400">
                      {t.isCustom ? 'Saved custom' : t.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{t.description}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTheme(t.id);
                      onNotify(`Applied ${t.name}`, 'success');
                    }}
                    className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-violet-600 text-white'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white/[0.08] dark:text-zinc-100 dark:hover:bg-white/[0.14]'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Active
                      </>
                    ) : (
                      'Apply Theme'
                    )}
                  </button>
                  <button
                    type="button"
                    title="Customize copy"
                    onClick={() => onDuplicateToCustom(t)}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.08]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {t.isCustom && (
                    <button
                      type="button"
                      title="Delete custom theme"
                      onClick={() => onDeleteCustomTheme(t.id)}
                      className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
