import React from 'react';
import { Volume2 } from 'lucide-react';
import { BornoState, CustomizationSettings, SoundProfile } from '../../types/borno';
import { playKeySound, triggerHaptic } from '../../engine/soundProfiles';
import { SectionHeader, SettingCard, SliderRow, ToggleRow } from '../ui/Controls';

interface TypingSettingsScreenProps {
  state: BornoState;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
}

const SOUND_PROFILES: Array<{ id: SoundProfile; label: string }> = [
  { id: 'soft', label: 'iOS Soft' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'bubble', label: 'Bubble' },
  { id: 'classic', label: 'Classic' },
];

export const TypingSettingsScreen: React.FC<TypingSettingsScreenProps> = ({
  state,
  onUpdateState,
}) => {
  const c = state.customization;
  const setCustom = (patch: Partial<CustomizationSettings>) => {
    onUpdateState((p) => ({ ...p, customization: { ...p.customization, ...patch } }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Typing, Sound & Haptics"
        description="Tune autocorrect conservatism, double-space dari/period, keypress audio profiles, vibration intensity, and app appearance."
      />

      <SettingCard title="Smart Typing Preferences">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
          <ToggleRow
            label="Context-Aware Autocorrect"
            description="Conservative corrections with one-tap Undo via backspace"
            checked={c.autoCorrection}
            onChange={(autoCorrection) => setCustom({ autoCorrection })}
          />
          <ToggleRow
            label="Auto-Capitalization"
            checked={c.autoCapitalization}
            onChange={(autoCapitalization) => setCustom({ autoCapitalization })}
          />
          <ToggleRow
            label="Double-Space Full Stop"
            description="Inserts Bengali dari (।) in Bengali mode or period (.) in English"
            checked={c.doubleSpacePeriod}
            onChange={(doubleSpacePeriod) => setCustom({ doubleSpacePeriod })}
          />
          <ToggleRow
            label="Next-Word Prediction"
            checked={c.nextWordPrediction}
            onChange={(nextWordPrediction) => setCustom({ nextWordPrediction })}
          />
          <ToggleRow
            label="Light Dashboard Appearance"
            description="Toggle between Dark Graphite and Crisp Light mode"
            checked={state.appTheme === 'light'}
            onChange={(light) => onUpdateState((p) => ({ ...p, appTheme: light ? 'light' : 'dark' }))}
          />
        </div>
      </SettingCard>

      <SettingCard title="Sound Profiles & Vibration">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
          <ToggleRow
            label="Keypress Sound"
            checked={c.keySoundEnabled}
            onChange={(keySoundEnabled) => setCustom({ keySoundEnabled })}
          />
          <div className="py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Sound Profile
              </span>
              <button
                type="button"
                onClick={() => {
                  playKeySound(true, c.soundProfile, 'char');
                  triggerHaptic(c.vibrationEnabled, c.vibrationStrengthMs, false);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" /> Test Tap
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SOUND_PROFILES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setCustom({ soundProfile: p.id });
                    playKeySound(true, p.id, 'char');
                  }}
                  className={`rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                    c.soundProfile === p.id
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <ToggleRow
            label="Keypress Vibration"
            checked={c.vibrationEnabled}
            onChange={(vibrationEnabled) => setCustom({ vibrationEnabled })}
          />
          <SliderRow
            label="Vibration Duration"
            value={c.vibrationStrengthMs}
            min={5}
            max={45}
            unit=" ms"
            onChange={(vibrationStrengthMs) => setCustom({ vibrationStrengthMs })}
          />
          <ToggleRow
            label="Special Feedback (Space / Enter / Backspace)"
            checked={c.specialKeyFeedback}
            onChange={(specialKeyFeedback) => setCustom({ specialKeyFeedback })}
          />
        </div>
      </SettingCard>
    </div>
  );
};
