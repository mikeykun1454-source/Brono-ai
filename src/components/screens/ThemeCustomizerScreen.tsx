import React, { useRef, useState } from 'react';
import { Save, Trash2, Upload } from 'lucide-react';
import { KeyboardFontOption, KeynovaState, KeyboardTheme, SoundProfile } from '../../types/keynova';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SectionHeader, SliderRow, ToggleRow } from '../ui/Controls';
import { saveCustomWallpaper } from '../../engine/storage';

interface ThemeCustomizerScreenProps {
  activeTheme: KeyboardTheme;
  state: KeynovaState;
  customWallpaperUrl: string | null;
  onUpdateWallpaper: (dataUrl: string | null) => void;
  onSaveCustomTheme: (theme: KeyboardTheme) => void;
  onDeleteCustomTheme: (id: string) => void;
  onUpdateTyping: (patch: Partial<KeynovaState['typing']>) => void;
  onLanguageChange: (lang: KeynovaState['language']) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ThemeCustomizerScreen: React.FC<ThemeCustomizerScreenProps> = ({
  activeTheme,
  state,
  customWallpaperUrl,
  onUpdateWallpaper,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onUpdateTyping,
  onLanguageChange,
  onNotify,
}) => {
  const [draft, setDraft] = useState<KeyboardTheme>({ ...activeTheme });
  const [previewText, setPreviewText] = useState('Previewing custom style');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateDraft = (patch: Partial<KeyboardTheme>) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleUploadWallpaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please choose a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      await saveCustomWallpaper(dataUrl);
      onUpdateWallpaper(dataUrl);
      updateDraft({
        id: draft.isCustom ? draft.id : 'custom-wallpaper',
        wallpaperUrl: dataUrl,
        wallpaperOverlay: 'rgba(10, 10, 16, 0.48)',
      });
      onNotify('Wallpaper saved locally on-device via IndexedDB.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const name = draft.name.trim() || 'My Custom Theme';
    const isExistingCustom = draft.isCustom && state.customThemes.some((t) => t.id === draft.id);
    const saved: KeyboardTheme = {
      ...draft,
      id: isExistingCustom ? draft.id : `custom-${Date.now()}`,
      name,
      category: 'custom',
      isCustom: true,
      isBuiltIn: false,
    };
    onSaveCustomTheme(saved);
    setDraft(saved);
    onNotify(`Saved "${name}" to your Theme Store.`, 'success');
  };

  const toHexSafe = (value: string, fallback: string) => (/^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Theme Customizer"
        description="Tune every surface, color, font, radius, spacing, sound profile, and vibration response with instant live preview."
        action={
          <div className="flex items-center gap-2">
            {draft.isCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustomTheme(draft.id)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              Save &amp; Apply
            </button>
          </div>
        }
      />

      {/* Sticky Live Preview Deck on desktop */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-3 dark:border-white/[0.08] dark:bg-[#131318]">
            <input
              type="text"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              className="w-full bg-transparent px-2 py-1 text-sm text-zinc-900 focus:outline-none dark:text-zinc-100 font-bengali"
            />
          </div>
          <InteractiveKeyboard
            value={previewText}
            onChange={setPreviewText}
            theme={draft}
            customWallpaperUrl={draft.wallpaperUrl || customWallpaperUrl}
            language={state.language}
            onLanguageChange={onLanguageChange}
            numeralSystem={state.numeralSystem}
            bengaliPunctuation={state.bengaliPunctuation}
            typing={state.typing}
            onUpdateTyping={onUpdateTyping}
            incognitoMode={false}
            passwordProtection={true}
            disableLearningInSensitive={true}
            disableClipboardInSensitive={true}
            dictionary={state.dictionary}
            shortcuts={state.shortcuts}
            emojiShortcuts={state.emojiShortcuts}
            clipboard={state.clipboard}
            recentEmojis={state.recentEmojis}
            microphoneConsented={state.privacy.microphoneConsented}
            onNotify={onNotify}
          />

          {/* Wallpaper Upload Card */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Custom Wallpaper</h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Uploaded images stay strictly on your device (IndexedDB). Never uploaded anywhere.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadWallpaper}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white/[0.08] dark:text-zinc-100"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Image
                </button>
                {draft.wallpaperUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      updateDraft({ wallpaperUrl: undefined });
                      onUpdateWallpaper(null);
                    }}
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs text-zinc-600 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customization Controls */}
        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <h3 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Identity &amp; Colors</h3>
            <label className="mb-3 block">
              <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Theme Name</span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => updateDraft({ name: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-100"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Keyboard Bg', key: 'keyboardBg' as const, fallback: '#0B0812' },
                { label: 'Key Bg', key: 'keyBg' as const, fallback: '#1E1A2D' },
                { label: 'Special Key Bg', key: 'keySpecialBg' as const, fallback: '#141120' },
                { label: 'Key Text', key: 'keyText' as const, fallback: '#F5F3FF' },
                { label: 'Accent Color', key: 'accentColor' as const, fallback: '#8B5CF6' },
                { label: 'Accent Text', key: 'accentText' as const, fallback: '#FFFFFF' },
                { label: 'Toolbar Bg', key: 'toolbarBg' as const, fallback: '#0B0812' },
                { label: 'Toolbar Text', key: 'toolbarText' as const, fallback: '#E4E4E7' },
              ].map((field) => (
                <label key={field.key} className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-2.5 py-2 dark:border-white/[0.07] dark:bg-zinc-950/40">
                  <span className="text-xs text-zinc-700 dark:text-zinc-300">{field.label}</span>
                  <input
                    type="color"
                    value={toHexSafe(String(draft[field.key]), field.fallback)}
                    onChange={(e) => updateDraft({ [field.key]: e.target.value })}
                    className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Geometry &amp; Opacity</h3>
            <SliderRow
              label="Key Radius"
              value={draft.keyRadius}
              min={0}
              max={20}
              unit=" px"
              onChange={(v) => updateDraft({ keyRadius: v })}
            />
            <SliderRow
              label="Key Spacing"
              value={draft.keySpacing}
              min={2}
              max={10}
              unit=" px"
              onChange={(v) => updateDraft({ keySpacing: v })}
            />
            <SliderRow
              label="Keyboard Opacity"
              value={Math.round(draft.keyboardOpacity * 100)}
              min={55}
              max={100}
              unit="%"
              onChange={(v) => updateDraft({ keyboardOpacity: v / 100 })}
            />
            <SliderRow
              label="Keyboard Height"
              value={state.typing.keyboardHeight}
              min={210}
              max={340}
              step={4}
              unit=" px"
              onChange={(v) => onUpdateTyping({ keyboardHeight: v })}
            />

            <div className="mt-2">
              <div className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">Keyboard Font</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['sans', 'bengali', 'mono', 'rounded'] as KeyboardFontOption[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => updateDraft({ fontFamily: f })}
                    className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                      draft.fontFamily === f
                        ? 'border-violet-500 bg-violet-600 text-white'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
              <ToggleRow
                label="RGB Spectrum Border"
                description="Subtle animated border hue rotation."
                checked={Boolean(draft.rgbBorder)}
                onChange={(v) => updateDraft({ rgbBorder: v })}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
            <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Sound &amp; Vibration</h3>
            <div className="mb-3 grid grid-cols-4 gap-1.5">
              {(['soft', 'mechanical', 'glass', 'muted'] as SoundProfile[]).map((profile) => (
                <button
                  key={profile}
                  type="button"
                  onClick={() => onUpdateTyping({ soundProfile: profile, keySoundEnabled: profile !== 'muted' })}
                  className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                    state.typing.soundProfile === profile
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300'
                  }`}
                >
                  {profile}
                </button>
              ))}
            </div>
            <ToggleRow
              label="Vibration Feedback"
              checked={state.typing.vibrationEnabled}
              onChange={(v) => onUpdateTyping({ vibrationEnabled: v })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
