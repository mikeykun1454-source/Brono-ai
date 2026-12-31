import React from 'react';
import { Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { BornoState, PrivacySettings } from '../../types/borno';
import { DEFAULT_BORNO_STATE } from '../../data/bornoDefaults';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface PrivacyAiScreenProps {
  state: BornoState;
  aiAvailable: boolean;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PrivacyAiScreen: React.FC<PrivacyAiScreenProps> = ({
  state,
  aiAvailable,
  onUpdateState,
  onNotify,
}) => {
  const p = state.privacy;
  const setPriv = (patch: Partial<PrivacySettings>) => {
    onUpdateState((prev) => ({ ...prev, privacy: { ...prev.privacy, ...patch } }));
  };

  const downloadBackup = () => {
    const safe = {
      app: 'BORNO AI',
      language: state.language,
      activeThemeId: state.activeThemeId,
      customThemes: state.customThemes,
      customization: state.customization,
      dictionary: state.dictionary,
      shortcuts: state.shortcuts,
    };
    const blob = new Blob([JSON.stringify(safe, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'borno-ai-safe-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded safe backup JSON (excludes clipboard & sensitive data).', 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Privacy, Security & Gemini AI Consent"
        description="Zero keystroke logging, zero trackers, and automatic shields for passwords, PINs, OTPs, and sensitive fields."
      />

      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.07] p-4 text-sm text-emerald-800 dark:text-emerald-200">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4" />
          Local-First Guarantee
        </div>
        <p className="mt-1 text-xs leading-relaxed opacity-90">
          Normal Banglish typing runs 100% locally in your browser or Android IME without needing internet. Only the minimum phrase you explicitly submit for AI assistance is sent to the server-side Gemini endpoint.
        </p>
      </div>

      <SettingCard title="Sensitive Field Protection">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
          <ToggleRow
            label="Incognito Typing Mode"
            description="Pause predictions learning, clipboard, and AI everywhere"
            checked={p.incognitoMode}
            onChange={(incognitoMode) => setPriv({ incognitoMode })}
          />
          <ToggleRow
            label="Password Field Shield"
            description="Respect Android password / PIN / OTP editor flags"
            checked={p.passwordProtection}
            onChange={(passwordProtection) => setPriv({ passwordProtection })}
          />
          <ToggleRow
            label="Disable Learning in Sensitive Fields"
            checked={p.disableLearningInSensitive}
            onChange={(disableLearningInSensitive) => setPriv({ disableLearningInSensitive })}
          />
          <ToggleRow
            label="Disable Clipboard in Sensitive Fields"
            checked={p.disableClipboardInSensitive}
            onChange={(disableClipboardInSensitive) => setPriv({ disableClipboardInSensitive })}
          />
          <ToggleRow
            label="Disable AI Requests in Sensitive Fields"
            checked={p.disableAiInSensitive}
            onChange={(disableAiInSensitive) => setPriv({ disableAiInSensitive })}
          />
        </div>
      </SettingCard>

      <SettingCard title="Optional Gemini AI Controls">
        <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
          Server AI endpoint: {aiAvailable ? 'Connected' : 'Configure GEMINI_API_KEY in Settings > Secrets'}
        </p>
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
          <ToggleRow
            label="Enable Gemini AI Features"
            description="Contextual Banglish disambiguation & 12-mode Writing Assistant"
            checked={p.aiEnabled}
            onChange={(aiEnabled) => setPriv({ aiEnabled })}
          />
          <ToggleRow
            label="I Consent to On-Demand AI Processing"
            description="AI is only called when you tap AI or Generate Revision, never on every keystroke"
            checked={p.aiConsentAccepted}
            onChange={(aiConsentAccepted) => setPriv({ aiConsentAccepted })}
          />
        </div>
      </SettingCard>

      <SettingCard title="Backup & Reset">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadBackup}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-900 dark:border-white/15 dark:text-zinc-100 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export Safe Backup (.json)
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdateState(() => DEFAULT_BORNO_STATE);
              onNotify('Reset all local BORNO AI data and learning history.', 'info');
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-500/35 px-4 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Clear Learning &amp; Reset All Data
          </button>
        </div>
      </SettingCard>
    </div>
  );
};
