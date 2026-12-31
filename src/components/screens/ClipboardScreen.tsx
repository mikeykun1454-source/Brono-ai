import React, { useMemo, useState } from 'react';
import { Copy, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { KeynovaState } from '../../types/keynova';
import { SectionHeader, SettingCard, ToggleRow } from '../ui/Controls';

interface ClipboardScreenProps {
  state: KeynovaState;
  onAddClip: (text: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteClip: (id: string) => void;
  onClearClips: () => void;
  onUpdatePrivacy: (patch: Partial<KeynovaState['privacy']>) => void;
  onAddShortcut: (trigger: string, expansion: string, lang: 'en' | 'bn' | 'any') => void;
  onDeleteShortcut: (id: string) => void;
  onAddQuickReply: (label: string, text: string, lang: 'en' | 'bn') => void;
  onDeleteQuickReply: (id: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ClipboardScreen: React.FC<ClipboardScreenProps> = ({
  state,
  onAddClip,
  onTogglePin,
  onDeleteClip,
  onClearClips,
  onUpdatePrivacy,
  onAddShortcut,
  onDeleteShortcut,
  onAddQuickReply,
  onDeleteQuickReply,
  onNotify,
}) => {
  const [tab, setTab] = useState<'history' | 'shortcuts' | 'replies'>('history');
  const [search, setSearch] = useState('');
  const [newClip, setNewClip] = useState('');
  const [scTrigger, setScTrigger] = useState('');
  const [scExpansion, setScExpansion] = useState('');
  const [scLang, setScLang] = useState<'en' | 'bn' | 'any'>('any');
  const [qrLabel, setQrLabel] = useState('');
  const [qrText, setQrText] = useState('');
  const [qrLang, setQrLang] = useState<'en' | 'bn'>('en');

  const filteredClips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.clipboard]
      .filter((c) => !q || c.text.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.timestamp - a.timestamp);
  }, [state.clipboard, search]);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    onNotify('Copied to clipboard', 'success');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Clipboard & Productivity"
        description="Manage local clipboard snippets, pinned items, text expansion shortcuts, and saved quick replies. Collection is transparent and pauses automatically in sensitive fields."
        action={
          tab === 'history' && state.clipboard.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                onClearClips();
                onNotify('Clipboard history cleared', 'info');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          ) : undefined
        }
      />

      {/* Tabs */}
      <div className="flex w-fit flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-white/[0.06]">
        {([
          { id: 'history', label: `Clipboard (${state.clipboard.length})` },
          { id: 'shortcuts', label: `Text Shortcuts (${state.shortcuts.length})` },
          { id: 'replies', label: `Quick Replies (${state.quickReplies.length})` },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'history' && (
        <div className="space-y-4">
          <SettingCard>
            <ToggleRow
              label="Collect Clipboard History"
              description="Stores non-sensitive copied snippets locally on your device. Always paused inside password fields and incognito mode."
              checked={state.privacy.clipboardCollectionEnabled}
              onChange={(v) => onUpdatePrivacy({ clipboardCollectionEnabled: v })}
            />
          </SettingCard>

          <SettingCard>
            <div className="mb-4 flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search clipboard items…"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60"
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newClip.trim()) return;
                  onAddClip(newClip.trim());
                  setNewClip('');
                  onNotify('Snippet saved to clipboard', 'success');
                }}
                className="flex flex-1 min-w-[240px] gap-2"
              >
                <input
                  type="text"
                  value={newClip}
                  onChange={(e) => setNewClip(e.target.value)}
                  placeholder="Save a new snippet…"
                  className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 font-bengali"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" /> Save
                </button>
              </form>
            </div>

            {filteredClips.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                No clipboard items found. Add a snippet above or copy text while collection is enabled.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
                {filteredClips.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-zinc-900 dark:text-zinc-100 font-bengali break-words">{item.text}</p>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {item.pinned ? 'Pinned · ' : ''}
                        {new Date(item.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        title="Copy"
                        onClick={() => copyText(item.text)}
                        className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title={item.pinned ? 'Unpin' : 'Pin'}
                        onClick={() => onTogglePin(item.id)}
                        className={`rounded-lg p-2 transition-colors ${
                          item.pinned
                            ? 'text-violet-600 dark:text-violet-400'
                            : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        <Pin className={`h-4 w-4 ${item.pinned ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => onDeleteClip(item.id)}
                        className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SettingCard>
        </div>
      )}

      {tab === 'shortcuts' && (
        <SettingCard title="Custom Text Expansion Shortcuts">
          <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
            Type the trigger followed by Space inside the keyboard to expand automatically (e.g. <code className="font-mono">omw</code> → On my way!).
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!scTrigger.trim() || !scExpansion.trim()) return;
              onAddShortcut(scTrigger.trim(), scExpansion.trim(), scLang);
              setScTrigger('');
              setScExpansion('');
              onNotify('Text shortcut created', 'success');
            }}
            className="mb-5 grid gap-2 sm:grid-cols-12"
          >
            <input
              type="text"
              value={scTrigger}
              onChange={(e) => setScTrigger(e.target.value)}
              placeholder="Trigger (e.g. addr)"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 sm:col-span-3"
            />
            <input
              type="text"
              value={scExpansion}
              onChange={(e) => setScExpansion(e.target.value)}
              placeholder="Expanded phrase or বাংলা বাক্য"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/60 font-bengali sm:col-span-5"
            />
            <select
              value={scLang}
              onChange={(e) => setScLang(e.target.value as 'en' | 'bn' | 'any')}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-950/60 sm:col-span-2"
            >
              <option value="any">Any</option>
              <option value="en">English</option>
              <option value="bn">Bengali</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500 sm:col-span-2"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {state.shortcuts.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-sm font-medium text-violet-600 dark:text-violet-400">{s.trigger}</span>
                  <span className="mx-2 text-zinc-400">→</span>
                  <span className="text-sm text-zinc-900 dark:text-zinc-100 font-bengali">{s.expansion}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase text-zinc-400">{s.lang}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteShortcut(s.id)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'replies' && (
        <SettingCard title="Saved Quick Replies">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!qrLabel.trim() || !qrText.trim()) return;
              onAddQuickReply(qrLabel.trim(), qrText.trim(), qrLang);
              setQrLabel('');
              setQrText('');
              onNotify('Quick reply saved', 'success');
            }}
            className="mb-5 grid gap-2 sm:grid-cols-12"
          >
            <input
              type="text"
              value={qrLabel}
              onChange={(e) => setQrLabel(e.target.value)}
              placeholder="Label"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-950/60 font-bengali sm:col-span-3"
            />
            <input
              type="text"
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder="Reply text"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-950/60 font-bengali sm:col-span-5"
            />
            <select
              value={qrLang}
              onChange={(e) => setQrLang(e.target.value as 'en' | 'bn')}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-950/60 sm:col-span-2"
            >
              <option value="en">EN</option>
              <option value="bn">BN</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500 sm:col-span-2"
            >
              <Plus className="h-4 w-4" /> Save
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {state.quickReplies.map((qr) => (
              <div
                key={qr.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-white/[0.07] dark:bg-zinc-950/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-bengali">{qr.label}</span>
                    <span className="text-[11px] uppercase text-zinc-400">{qr.lang}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300 font-bengali">{qr.text}</p>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(qr.text)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-white dark:border-white/10 dark:hover:bg-white/[0.06]"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteQuickReply(qr.id)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SettingCard>
      )}
    </div>
  );
};
