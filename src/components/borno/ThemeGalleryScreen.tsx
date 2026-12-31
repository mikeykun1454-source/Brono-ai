import React, { useState } from 'react';
import { Copy, Download, Plus, Trash2, Upload } from 'lucide-react';
import { BornoScreen, BornoState, KeyboardTheme } from '../../types/borno';
import { BORNO_THEMES } from '../../data/bornoThemes';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface ThemeGalleryScreenProps {
  state: BornoState;
  onSelectTheme: (id: string) => void;
  onNavigate: (screen: BornoScreen) => void;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ThemeGalleryScreen: React.FC<ThemeGalleryScreenProps> = ({
  state,
  onSelectTheme,
  onNavigate,
  onUpdateState,
  onNotify,
}) => {
  const [filter, setFilter] = useState<'all' | KeyboardTheme['category']>('all');
  const [importJson, setImportJson] = useState('');
  const [showImport, setShowImport] = useState(false);

  const allThemes = [...BORNO_THEMES, ...state.customThemes];
  const visible = filter === 'all' ? allThemes : allThemes.filter((t) => t.category === filter);

  const exportConfig = () => {
    const payload = {
      app: 'BORNO AI',
      activeThemeId: state.activeThemeId,
      customThemes: state.customThemes,
      presets: state.presets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'borno-ai-themes.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported theme pack JSON.', 'success');
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importJson);
      const themes = Array.isArray(parsed.customThemes) ? parsed.customThemes : [];
      if (themes.length === 0) {
        onNotify('No customThemes array found in JSON.', 'error');
        return;
      }
      onUpdateState((p) => ({
        ...p,
        customThemes: [...p.customThemes, ...themes.map((t: KeyboardTheme) => ({ ...t, id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, isCustom: true }))],
      }));
      setImportJson('');
      setShowImport(false);
      onNotify(`Imported ${themes.length} theme(s).`, 'success');
    } catch {
      onNotify('Invalid JSON format.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Theme Gallery & Presets"
        description="11 crafted built-in themes plus unlimited custom presets. Every selection updates the live keyboard and exports cleanly to Android DataStore."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportConfig}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/15 dark:text-zinc-200 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button
              type="button"
              onClick={() => setShowImport((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/15 dark:text-zinc-200 cursor-pointer whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" /> Import
            </button>
            <button
              type="button"
              onClick={() => onNavigate('customizer')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" /> Customize
            </button>
          </div>
        }
      />

      {showImport && (
        <SettingCard title="Import Theme JSON">
          <textarea
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            rows={4}
            placeholder='Paste exported "borno-ai-themes.json" contents here…'
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={handleImport}
            className="mt-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
          >
            Import Themes
          </button>
        </SettingCard>
      )}

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
        {(['all', 'dark', 'light', 'color', 'gradient', 'glass', 'custom'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filter === cat
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((t) => {
          const active = t.id === state.activeThemeId;
          return (
            <div
              key={t.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white dark:bg-[#131318] transition-colors ${
                active
                  ? 'border-blue-500 ring-1 ring-blue-500/40'
                  : 'border-zinc-200/80 dark:border-white/[0.08]'
              }`}
            >
              {/* Miniature live deck preview */}
              <div
                className="flex h-28 flex-col justify-end gap-1.5 p-3"
                style={{ background: t.keyboardGradient || t.keyboardBg }}
              >
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <span
                      key={i}
                      className="h-5 flex-1 rounded"
                      style={{
                        backgroundColor: t.keyBg,
                        opacity: t.keyTransparency / 100,
                      }}
                    />
                  ))}
                </div>
                <div className="flex gap-1 px-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="h-5 flex-1 rounded"
                      style={{
                        backgroundColor: t.keyBg,
                        opacity: t.keyTransparency / 100,
                      }}
                    />
                  ))}
                </div>
                <div className="flex gap-1">
                  <span className="h-5 w-10 rounded" style={{ backgroundColor: t.keySpecialBg }} />
                  <span className="h-5 flex-1 rounded" style={{ backgroundColor: t.keyBg }} />
                  <span className="h-5 w-12 rounded" style={{ backgroundColor: t.accentColor }} />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.name}</h3>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 capitalize">
                      {active ? 'Active' : t.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t.description}</p>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTheme(t.id);
                      onNotify(`Applied "${t.name}" theme.`, 'success');
                    }}
                    className={`flex-1 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-white/[0.08] dark:text-zinc-100 dark:hover:bg-white/[0.14]'
                    }`}
                  >
                    {active ? 'Applied' : 'Apply'}
                  </button>
                  <button
                    type="button"
                    title="Duplicate as custom theme"
                    onClick={() => {
                      const copy: KeyboardTheme = {
                        ...t,
                        id: `custom-${Date.now()}`,
                        name: `${t.name} Copy`,
                        category: 'custom',
                        isCustom: true,
                      };
                      onUpdateState((p) => ({
                        ...p,
                        customThemes: [...p.customThemes, copy],
                        activeThemeId: copy.id,
                      }));
                      onNotify(`Duplicated "${copy.name}".`, 'success');
                    }}
                    className="rounded-xl border border-zinc-200 p-2 text-zinc-600 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {t.isCustom && (
                    <button
                      type="button"
                      title="Delete custom theme"
                      onClick={() => {
                        onUpdateState((p) => ({
                          ...p,
                          customThemes: p.customThemes.filter((x) => x.id !== t.id),
                          activeThemeId: p.activeThemeId === t.id ? 'dark-graphite' : p.activeThemeId,
                        }));
                        onNotify(`Deleted "${t.name}".`, 'info');
                      }}
                      className="rounded-xl border border-red-500/30 p-2 text-red-500 hover:bg-red-500/10 cursor-pointer"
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

      {visible.length === 0 && (
        <SettingCard>
          <p className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No custom themes saved yet. Open Customize Studio to build and save your first theme preset.
          </p>
        </SettingCard>
      )}
    </div>
  );
};
