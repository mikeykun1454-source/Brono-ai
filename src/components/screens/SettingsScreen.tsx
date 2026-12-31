import React from 'react';
import { RotateCcw } from 'lucide-react';
import { KeynovaState, SoundProfile } from '../../types/keynova';
import { SectionHeader, SettingCard, SliderRow, ToggleRow } from '../ui/Controls';

interface SettingsScreenProps {
  state: KeynovaState;
  onUpdateTyping: (patch: Partial<KeynovaState['typing']>) => void;
  onUpdateToolbarItem: (key: keyof KeynovaState['typing']['toolbarItems'], value: boolean) => void;
  onToggleAppTheme: () => void;
  onResetTypingSettings: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  state,
  onUpdateTyping,
  onUpdateToolbarItem,
  onToggleAppTheme,
  onResetTypingSettings,
}) => {
  const t = state.typing;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Typing Settings"
        description="Fine-tune prediction, auto-correction, sound synthesis, haptics, layout geometry, and toolbar icons. Changes persist locally and sync to the native Android IME."
        action={
          <button
            type="button"
            onClick={onResetTypingSettings}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Typing Defaults
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <SettingCard title="Smart Typing Engine">
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Word Prediction"
              description="Suggest completions as you type in English and Bengali."
              checked={t.wordPrediction}
              onChange={(v) => onUpdateTyping({ wordPrediction: v })}
            />
            <ToggleRow
              label="Next-Word Suggestions"
              description="Predict the next likely word after pressing space."
              checked={t.nextWordSuggestions}
              onChange={(v) => onUpdateTyping({ nextWordSuggestions: v })}
            />
            <ToggleRow
              label="Auto-Correction"
              description="Fix common English typos on space. Press backspace to undo."
              checked={t.autoCorrection}
              onChange={(v) => onUpdateTyping({ autoCorrection: v })}
            />
            <ToggleRow
              label="Auto-Capitalization"
              description="Capitalize the first letter of new sentences."
              checked={t.autoCapitalization}
              onChange={(v) => onUpdateTyping({ autoCapitalization: v })}
            />
            <ToggleRow
              label="Smart Punctuation"
              description="Adapts full stop vs dari (।) based on active script."
              checked={t.smartPunctuation}
              onChange={(v) => onUpdateTyping({ smartPunctuation: v })}
            />
            <ToggleRow
              label="Double-Space Full Stop"
              description="Tap space twice to insert a period (or dari in Bengali)."
              checked={t.doubleSpacePeriod}
              onChange={(v) => onUpdateTyping({ doubleSpacePeriod: v })}
            />
            <ToggleRow
              label="Swipe / Gesture Typing"
              description="Enables gesture-path decoding inside the native Android Canvas keyboard engine."
              checked={t.swipeTypingEnabled}
              onChange={(v) => onUpdateTyping({ swipeTypingEnabled: v })}
            />
          </div>
        </SettingCard>

        <SettingCard title="Sound & Haptics">
          <div className="mb-3">
            <div className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">Key Click Profile</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['soft', 'mechanical', 'glass', 'muted'] as SoundProfile[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onUpdateTyping({ soundProfile: p, keySoundEnabled: p !== 'muted' })}
                  className={`rounded-lg border py-2 text-xs font-medium capitalize transition-colors ${
                    t.soundProfile === p
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <SliderRow
            label="Sound Volume"
            value={t.soundVolume}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => onUpdateTyping({ soundVolume: v })}
          />
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Vibration Feedback"
              description="Tactile haptic response on supported Android phones."
              checked={t.vibrationEnabled}
              onChange={(v) => onUpdateTyping({ vibrationEnabled: v })}
            />
          </div>
          <SliderRow
            label="Vibration Duration"
            value={t.vibrationStrength}
            min={5}
            max={50}
            unit=" ms"
            onChange={(v) => onUpdateTyping({ vibrationStrength: v })}
          />
          <SliderRow
            label="Long-Press Delay"
            value={t.longPressDelay}
            min={250}
            max={700}
            step={10}
            unit=" ms"
            onChange={(v) => onUpdateTyping({ longPressDelay: v })}
          />
        </SettingCard>

        <SettingCard title="Layout & Appearance">
          <SliderRow
            label="Keyboard Height"
            value={t.keyboardHeight}
            min={210}
            max={340}
            step={4}
            unit=" px"
            onChange={(v) => onUpdateTyping({ keyboardHeight: v })}
          />
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Show Number Row"
              checked={t.showNumberRow}
              onChange={(v) => onUpdateTyping({ showNumberRow: v })}
            />
            <ToggleRow
              label="Show Key Popup Preview"
              checked={t.keyPopupPreview}
              onChange={(v) => onUpdateTyping({ keyPopupPreview: v })}
            />
            <ToggleRow
              label="Show Emoji Key"
              checked={t.showEmojiKey}
              onChange={(v) => onUpdateTyping({ showEmojiKey: v })}
            />
            <ToggleRow
              label="Show Voice Key"
              checked={t.showVoiceKey}
              onChange={(v) => onUpdateTyping({ showVoiceKey: v })}
            />
            <ToggleRow
              label="Floating Keyboard Mode"
              checked={t.floatingMode}
              onChange={(v) => onUpdateTyping({ floatingMode: v })}
            />
            <ToggleRow
              label="Dashboard Light Mode"
              description="Toggle KEYNOVA studio between Premium Dark and Light Mode."
              checked={state.appTheme === 'light'}
              onChange={() => onToggleAppTheme()}
            />
          </div>
        </SettingCard>

        <SettingCard title="Quick Toolbar Items">
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            {([
              { key: 'emoji', label: 'Emoji Picker Button' },
              { key: 'clipboard', label: 'Clipboard Manager Button' },
              { key: 'theme', label: 'Theme Studio Shortcut' },
              { key: 'incognito', label: 'Incognito Mode Toggle' },
              { key: 'oneHanded', label: 'One-Handed Toggle' },
              { key: 'voice', label: 'Voice Typing Microphone' },
            ] as const).map((item) => (
              <ToggleRow
                key={item.key}
                label={item.label}
                checked={t.toolbarItems[item.key]}
                onChange={(v) => onUpdateToolbarItem(item.key, v)}
              />
            ))}
          </div>
        </SettingCard>
      </div>
    </div>
  );
};
