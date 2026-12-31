import React, { useRef } from 'react';
import { Download, Lock, Mic, ShieldCheck, Trash2, Upload, WifiOff } from 'lucide-react';
import { KeynovaBackupPayload, KeynovaState } from '../../types/keynova';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface PrivacyScreenProps {
  state: KeynovaState;
  onUpdatePrivacy: (patch: Partial<KeynovaState['privacy']>) => void;
  onClearClipboard: () => void;
  onClearAllData: () => void;
  onImportBackup: (payload: KeynovaBackupPayload) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PrivacyScreen: React.FC<PrivacyScreenProps> = ({
  state,
  onUpdatePrivacy,
  onClearClipboard,
  onClearAllData,
  onImportBackup,
  onNotify,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    const payload: KeynovaBackupPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      appName: 'KEYNOVA',
      includesSensitiveData: false, // Clipboard, passwords & keystrokes are explicitly excluded
      activeThemeId: state.activeThemeId,
      customThemes: state.customThemes,
      language: state.language,
      numeralSystem: state.numeralSystem,
      typing: state.typing,
      dictionary: state.dictionary,
      shortcuts: state.shortcuts,
      quickReplies: state.quickReplies,
      emojiShortcuts: state.emojiShortcuts,
      favoriteEmojis: state.favoriteEmojis,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keynova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported privacy-safe settings backup (clipboard & sensitive text excluded).', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as KeynovaBackupPayload;
        if (parsed.appName !== 'KEYNOVA' || parsed.schemaVersion !== 1) {
          onNotify('Invalid KEYNOVA backup file.', 'error');
          return;
        }
        onImportBackup(parsed);
        onNotify('Backup restored successfully.', 'success');
      } catch {
        onNotify('Could not read backup JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Privacy Center"
        description="KEYNOVA is built offline-first. No keystroke uploading, no password collection, no hidden analytics, and zero background network requests."
      />

      {/* Core Guarantees Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: WifiOff,
            title: 'Offline-First Core',
            desc: 'Typing, Bengali transliteration, prediction, and themes run 100% locally with zero telemetry.',
          },
          {
            icon: Lock,
            title: 'Password Shield',
            desc: 'Automatically pauses learning, suggestions, and clipboard in Android password & PIN fields.',
          },
          {
            icon: ShieldCheck,
            title: 'Strict JS Bridge',
            desc: 'Native Android bridge exposes only allow-listed preference sync methods loaded from local assets.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]"
            >
              <Icon className="h-5 w-5 text-emerald-500" />
              <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SettingCard title="Sensitive Field Protection">
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Private / Incognito Typing Mode"
              description="Temporarily disable predictions, personalized learning, and clipboard history across all editors."
              checked={state.privacy.incognitoMode}
              onChange={(v) => onUpdatePrivacy({ incognitoMode: v })}
            />
            <ToggleRow
              label="Password Field Protection"
              description="Respects Android TYPE_TEXT_VARIATION_PASSWORD and NUMBER_VARIATION_PASSWORD flags."
              checked={state.privacy.passwordProtection}
              onChange={(v) => onUpdatePrivacy({ passwordProtection: v })}
            />
            <ToggleRow
              label="Disable Learning in Sensitive Fields"
              description="Respects IME_FLAG_NO_PERSONALIZED_LEARNING automatically."
              checked={state.privacy.disableLearningInSensitive}
              onChange={(v) => onUpdatePrivacy({ disableLearningInSensitive: v })}
            />
            <ToggleRow
              label="Disable Clipboard in Sensitive Fields"
              description="Hides clipboard drawer and prevents accidental pastes in password boxes."
              checked={state.privacy.disableClipboardInSensitive}
              onChange={(v) => onUpdatePrivacy({ disableClipboardInSensitive: v })}
            />
          </div>
        </SettingCard>

        <SettingCard title="Optional Online Services & Permissions">
          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            <ToggleRow
              label="Optional GIF Search (Network)"
              description="Disabled by default. Requires explicit API key in Android build configuration."
              checked={state.privacy.onlineGifEnabled}
              onChange={(v) => onUpdatePrivacy({ onlineGifEnabled: v })}
            />
            <ToggleRow
              label="Optional Translation Service (Network)"
              description="Disabled by default. Local offline Bengali transliteration never uses the network."
              checked={state.privacy.onlineTranslationEnabled}
              onChange={(v) => onUpdatePrivacy({ onlineTranslationEnabled: v })}
            />
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex items-start gap-2.5">
                <Mic className="mt-0.5 h-4 w-4 text-zinc-400 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Voice Typing Microphone</div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Requested only when you tap the mic button. Never records silently in background.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {state.privacy.microphoneConsented ? 'Consented' : 'Not Requested'}
              </span>
            </div>
          </div>
        </SettingCard>
      </div>

      {/* Local Backup & Data Controls */}
      <SettingCard title="Local Backup, Restore & Data Removal">
        <p className="mb-4 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Backups include only your themes, language preferences, typing settings, dictionary, and shortcuts. Clipboard history, passwords, and typed messages are never included in backups.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Download className="h-4 w-4" />
            Export Settings Backup (.json)
          </button>

          <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/[0.06]"
          >
            <Upload className="h-4 w-4" />
            Restore Backup
          </button>

          <button
            type="button"
            onClick={() => {
              onClearClipboard();
              onNotify('Clipboard history cleared.', 'info');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
          >
            Clear Clipboard History
          </button>

          <button
            type="button"
            onClick={onClearAllData}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-rose-500/35 px-4 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Local Data
          </button>
        </div>
      </SettingCard>
    </div>
  );
};
