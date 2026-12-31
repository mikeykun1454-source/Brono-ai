import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, RotateCcw, Save } from 'lucide-react';
import {
  BornoState,
  CustomizationSettings,
  KeyboardTheme,
  KeyShape,
  ToolbarToolId,
} from '../../types/borno';
import { BUILT_IN_WALLPAPERS } from '../../data/bornoThemes';
import { DEFAULT_CUSTOMIZATION, TOOLBAR_META } from '../../data/bornoDefaults';
import { BornoKeyboard } from '../BornoKeyboard';
import { SectionHeader, SettingCard, SliderRow, ToggleRow } from '../ui/Controls';

interface CustomizerStudioScreenProps {
  state: BornoState;
  activeTheme: KeyboardTheme;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onLearnSelection: (trigger: string, chosen: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const CustomizerStudioScreen: React.FC<CustomizerStudioScreenProps> = ({
  state,
  activeTheme,
  onUpdateState,
  onLearnSelection,
  onNotify,
}) => {
  const [tab, setTab] = useState<'colors' | 'background' | 'keys' | 'layout' | 'toolbar' | 'suggestions'>('colors');
  const [previewVal, setPreviewVal] = useState('ami vlo asi');
  const [presetName, setPresetName] = useState(`${activeTheme.name} Studio`);

  const setOverride = (patch: Partial<KeyboardTheme>) => {
    onUpdateState((p) => ({
      ...p,
      themeOverrides: { ...p.themeOverrides, ...patch },
    }));
  };

  const setCustom = (patch: Partial<CustomizationSettings>) => {
    onUpdateState((p) => ({
      ...p,
      customization: { ...p.customization, ...patch },
    }));
  };

  const setBg = (patch: Partial<CustomizationSettings['background']>) => {
    onUpdateState((p) => ({
      ...p,
      customization: {
        ...p.customization,
        background: { ...p.customization.background, ...patch },
      },
    }));
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4_000_000) {
      onNotify('Please pick an image under 4 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBg({ imageUrl: reader.result });
        onNotify('Applied custom background image.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const moveTool = (id: ToolbarToolId, dir: -1 | 1) => {
    const order = [...state.customization.toolbarOrder];
    const idx = order.indexOf(id);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
    [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
    setCustom({ toolbarOrder: order });
  };

  const toggleToolVisibility = (id: ToolbarToolId) => {
    const hidden = state.customization.toolbarHidden.includes(id)
      ? state.customization.toolbarHidden.filter((x) => x !== id)
      : [...state.customization.toolbarHidden, id];
    setCustom({ toolbarHidden: hidden });
  };

  const saveAsPreset = () => {
    const clean = presetName.trim() || 'My BORNO Theme';
    const savedTheme: KeyboardTheme = {
      ...activeTheme,
      id: `custom-${Date.now()}`,
      name: clean,
      category: 'custom',
      description: 'Saved from Customization Studio',
      isCustom: true,
    };
    onUpdateState((p) => ({
      ...p,
      customThemes: [...p.customThemes, savedTheme],
      presets: [
        ...p.presets,
        {
          id: `preset-${Date.now()}`,
          name: clean,
          theme: savedTheme,
          customization: { ...p.customization },
          createdAt: Date.now(),
        },
      ],
      activeThemeId: savedTheme.id,
      themeOverrides: {},
    }));
    onNotify(`Saved preset "${clean}".`, 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Customize Keyboard Studio"
        description="Gboard-level customization. Every slider and color changes the real interactive keyboard immediately and persists across restarts."
        action={
          <button
            type="button"
            onClick={() => {
              onUpdateState((p) => ({
                ...p,
                themeOverrides: {},
                customization: DEFAULT_CUSTOMIZATION,
              }));
              onNotify('Reset customization to defaults.', 'info');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-white/15 dark:text-zinc-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        }
      />

      {/* Sticky-feel live preview */}
      <SettingCard>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name"
            className="flex-1 min-w-[160px] rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={saveAsPreset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 cursor-pointer whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" /> Save Preset
          </button>
        </div>

        <BornoKeyboard
          value={previewVal}
          onChange={setPreviewVal}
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
          onNotify={onNotify}
        />
      </SettingCard>

      {/* Category tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
        {([
          ['colors', 'Colors'],
          ['background', 'Background'],
          ['keys', 'Keys & Font'],
          ['layout', 'Size & Layout'],
          ['toolbar', 'Toolbar'],
          ['suggestions', 'Suggestions'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'colors' && (
        <SettingCard title="Theme Colors">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ['keyboardBg', 'Keyboard Background'],
              ['keyBg', 'Key Background'],
              ['keySpecialBg', 'Special Keys'],
              ['keyText', 'Key Text'],
              ['accentColor', 'Accent Color'],
              ['accentText', 'Accent Text'],
              ['toolbarBg', 'Toolbar Surface'],
              ['suggestionBg', 'Suggestion Bar'],
              ['borderColor', 'Border Color'],
            ] as Array<[keyof KeyboardTheme, string]>).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-medium text-zinc-800 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-200"
              >
                <span>{label}</span>
                <input
                  type="color"
                  value={String(activeTheme[key]).startsWith('#') ? String(activeTheme[key]) : '#18181B'}
                  onChange={(e) => setOverride({ [key]: e.target.value, keyboardGradient: undefined })}
                  className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                />
              </label>
            ))}
          </div>
          <div className="mt-4 grid gap-x-6 sm:grid-cols-3">
            <SliderRow
              label="Key Transparency"
              value={activeTheme.keyTransparency}
              min={20}
              max={100}
              unit="%"
              onChange={(keyTransparency) => setOverride({ keyTransparency })}
            />
            <SliderRow
              label="Border Opacity"
              value={activeTheme.borderOpacity}
              min={0}
              max={80}
              unit="%"
              onChange={(borderOpacity) => setOverride({ borderOpacity })}
            />
            <SliderRow
              label="Shadow Intensity"
              value={activeTheme.shadowIntensity}
              min={0}
              max={100}
              unit="%"
              onChange={(shadowIntensity) => setOverride({ shadowIntensity })}
            />
          </div>
        </SettingCard>
      )}

      {tab === 'background' && (
        <SettingCard title="Custom Background Image">
          <div className="mb-4 flex flex-wrap gap-2">
            <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 cursor-pointer">
              <ImagePlus className="h-4 w-4" />
              Upload from Gallery
              <input type="file" accept="image/*" onChange={handleGalleryUpload} className="hidden" />
            </label>
            {BUILT_IN_WALLPAPERS.map((wp) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => setBg({ imageUrl: wp.url })}
                className={`rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                  state.customization.background.imageUrl === wp.url
                    ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    : 'border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-300'
                }`}
              >
                {wp.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setBg({ imageUrl: null })}
              className="rounded-xl border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-600 dark:border-white/15 dark:text-zinc-400 cursor-pointer"
            >
              Remove Image
            </button>
          </div>
          <div className="grid gap-x-6 sm:grid-cols-2">
            <SliderRow
              label="Image Brightness"
              value={state.customization.background.brightness}
              min={30}
              max={140}
              unit="%"
              onChange={(brightness) => setBg({ brightness })}
            />
            <SliderRow
              label="Image Opacity"
              value={state.customization.background.opacity}
              min={10}
              max={100}
              unit="%"
              onChange={(opacity) => setBg({ opacity })}
            />
            <SliderRow
              label="Blur"
              value={state.customization.background.blur}
              min={0}
              max={20}
              unit=" px"
              onChange={(blur) => setBg({ blur })}
            />
            <SliderRow
              label="Dark Overlay"
              value={state.customization.background.overlayOpacity}
              min={0}
              max={85}
              unit="%"
              onChange={(overlayOpacity) => setBg({ overlayOpacity })}
            />
            <SliderRow
              label="Vertical Position"
              value={state.customization.background.positionY}
              min={0}
              max={100}
              unit="%"
              onChange={(positionY) => setBg({ positionY })}
            />
            <div className="py-3">
              <div className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">Fit Mode</div>
              <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
                {(['cover', 'contain', 'center'] as const).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setBg({ fit })}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium capitalize cursor-pointer ${
                      state.customization.background.fit === fit
                        ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {fit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SettingCard>
      )}

      {tab === 'keys' && (
        <SettingCard title="Key Appearance & Typography">
          <div className="mb-3">
            <div className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">Key Shape</div>
            <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
              {(['rounded', 'soft', 'pill', 'square'] as KeyShape[]).map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setOverride({ keyShape: shape })}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize cursor-pointer ${
                    activeTheme.keyShape === shape
                      ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-x-6 sm:grid-cols-2">
            <SliderRow
              label="Corner Radius"
              value={activeTheme.keyRadius}
              min={0}
              max={22}
              unit=" px"
              onChange={(keyRadius) => setOverride({ keyRadius })}
            />
            <SliderRow
              label="Key Font Size"
              value={state.customization.keyFontSize}
              min={12}
              max={22}
              unit=" px"
              onChange={(keyFontSize) => setCustom({ keyFontSize })}
            />
            <SliderRow
              label="Key Height"
              value={state.customization.keyHeight}
              min={34}
              max={56}
              unit=" px"
              onChange={(keyHeight) => setCustom({ keyHeight })}
            />
            <SliderRow
              label="Key Spacing"
              value={state.customization.keySpacing}
              min={2}
              max={12}
              unit=" px"
              onChange={(keySpacing) => setCustom({ keySpacing })}
            />
          </div>

          <div className="mt-2 divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Font Style</span>
              <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-white/[0.06]">
                {(['sans', 'bengali', 'mono'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCustom({ keyFontFamily: f })}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                      state.customization.keyFontFamily === f
                        ? 'bg-white text-zinc-900 dark:bg-blue-600 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <ToggleRow
              label="Bold Key Labels"
              checked={state.customization.keyFontBold}
              onChange={(keyFontBold) => setCustom({ keyFontBold })}
            />
            <ToggleRow
              label="Key Press Popup Animation"
              checked={state.customization.keyPressAnimation}
              onChange={(keyPressAnimation) => setCustom({ keyPressAnimation })}
            />
            <ToggleRow
              label="Long-Press Alternate Characters"
              checked={state.customization.enableLongPressAlt}
              onChange={(enableLongPressAlt) => setCustom({ enableLongPressAlt })}
            />
          </div>
        </SettingCard>
      )}

      {tab === 'layout' && (
        <SettingCard title="Keyboard Size, Margins & Position">
          <div className="grid gap-x-6 sm:grid-cols-2">
            <SliderRow
              label="Keyboard Height (Android dp)"
              value={state.customization.keyboardHeight}
              min={210}
              max={360}
              step={4}
              unit=" dp"
              onChange={(keyboardHeight) => setCustom({ keyboardHeight })}
            />
            <SliderRow
              label="Keyboard Width"
              value={state.customization.keyboardWidthPct}
              min={78}
              max={100}
              unit="%"
              onChange={(keyboardWidthPct) => setCustom({ keyboardWidthPct })}
            />
            <SliderRow
              label="Horizontal Margins"
              value={state.customization.horizontalMargin}
              min={0}
              max={24}
              unit=" px"
              onChange={(horizontalMargin) => setCustom({ horizontalMargin })}
            />
            <SliderRow
              label="Bottom Padding"
              value={state.customization.bottomPadding}
              min={0}
              max={28}
              unit=" px"
              onChange={(bottomPadding) => setCustom({ bottomPadding })}
            />
          </div>

          <div className="my-3">
            <div className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Handedness / Floating Mode
            </div>
            <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
              {(['off', 'left', 'right', 'floating'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCustom({ oneHandedMode: mode })}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize cursor-pointer ${
                    state.customization.oneHandedMode === mode
                      ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            <ToggleRow
              label="Dedicated Number Row"
              description="Show 1–0 / ১–০ above top letters"
              checked={state.customization.showNumberRow}
              onChange={(showNumberRow) => setCustom({ showNumberRow })}
            />
            <ToggleRow
              label="Dedicated Punctuation Row"
              description="Pin comma, period, question, and dari keys"
              checked={state.customization.showPunctuationRow}
              onChange={(showPunctuationRow) => setCustom({ showPunctuationRow })}
            />
          </div>
        </SettingCard>
      )}

      {tab === 'toolbar' && (
        <SettingCard title="Toolbar Shortcuts (Reorder & Hide)">
          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {state.customization.toolbarOrder.map((id, idx) => {
              const hidden = state.customization.toolbarHidden.includes(id);
              return (
                <div key={id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {TOOLBAR_META[id].label}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTool(id, -1)}
                      className="rounded-lg border border-zinc-200 p-1.5 disabled:opacity-30 dark:border-white/10 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === state.customization.toolbarOrder.length - 1}
                      onClick={() => moveTool(id, 1)}
                      className="rounded-lg border border-zinc-200 p-1.5 disabled:opacity-30 dark:border-white/10 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleToolVisibility(id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                        hidden
                          ? 'bg-zinc-200 text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {hidden ? 'Hidden' : 'Shown'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </SettingCard>
      )}

      {tab === 'suggestions' && (
        <SettingCard title="Suggestion Bar Customization">
          <div className="grid gap-x-6 sm:grid-cols-3">
            <SliderRow
              label="Suggestion Count"
              value={state.customization.suggestionCount}
              min={2}
              max={5}
              onChange={(suggestionCount) => setCustom({ suggestionCount })}
            />
            <SliderRow
              label="Text Size"
              value={state.customization.suggestionTextSize}
              min={11}
              max={17}
              unit=" px"
              onChange={(suggestionTextSize) => setCustom({ suggestionTextSize })}
            />
            <SliderRow
              label="Bar Height"
              value={state.customization.suggestionBarHeight}
              min={36}
              max={56}
              unit=" px"
              onChange={(suggestionBarHeight) => setCustom({ suggestionBarHeight })}
            />
          </div>
          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            <ToggleRow
              label="Show AI Button"
              checked={state.customization.showAiIndicator}
              onChange={(showAiIndicator) => setCustom({ showAiIndicator })}
            />
            <ToggleRow
              label="Next-Word Prediction"
              checked={state.customization.nextWordPrediction}
              onChange={(nextWordPrediction) => setCustom({ nextWordPrediction })}
            />
            <ToggleRow
              label="Contextual Emoji Suggestions"
              description="Suggest mood emojis automatically for phrases like 'ami khub khusi'"
              checked={state.customization.emojiSuggestions}
              onChange={(emojiSuggestions) => setCustom({ emojiSuggestions })}
            />
            <ToggleRow
              label="Prioritize Personal Dictionary"
              checked={state.customization.personalDictPriority}
              onChange={(personalDictPriority) => setCustom({ personalDictPriority })}
            />
          </div>
        </SettingCard>
      )}
    </div>
  );
};
