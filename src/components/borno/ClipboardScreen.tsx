import React, { useState } from 'react';
import { Copy, Pin, Plus, Trash2 } from 'lucide-react';
import { BornoState } from '../../types/borno';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface ClipboardScreenProps {
  state: BornoState;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const ClipboardScreen: React.FC<ClipboardScreenProps> = ({
  state,
  onUpdateState,
  onNotify,
}) => {
  const [tab, setTab] = useState<'clips' | 'shortcuts' | 'replies'>('clips');
  const [clipText, setClipText] = useState('');
  const [scTrigger, setScTrigger] = useState('');
  const [scExpand, setScExpand] = useState('');
  const [qrLabel, setQrLabel] = useState('');
  const [qrText, setQrText] = useState('');

  const copy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => undefined);
    onNotify('Copied to clipboard.', 'success');
  };

  const sortedClips = [...state.clipboard].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Clipboard & Quick Tools"
        description="Save pinned snippets, Banglish text shortcuts, and one-tap replies. BORNO AI never collects clipboard data silently."
      />

      <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
        {([
          ['clips', 'Clipboard'],
          ['shortcuts', 'Text Shortcuts'],
          ['replies', 'Quick Replies'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
              tab === id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'clips' && (
        <SettingCard>
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              value={clipText}
              onChange={(e) => setClipText(e.target.value)}
              placeholder="Save a snippet manually…"
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-bengali text-zinc-900 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={() => {
                if (!clipText.trim()) return;
                onUpdateState((p) => ({
                  ...p,
                  clipboard: [
                    { id: `c-${Date.now()}`, text: clipText.trim(), pinned: false, timestamp: Date.now() },
                    ...p.clipboard,
                  ],
                }));
                setClipText('');
                onNotify('Saved clipboard item.', 'success');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Save
            </button>
          </div>
          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {sortedClips.map((c) => (
              <div key={c.id} className="flex items-start justify-between gap-3 py-3">
                <p className="text-sm font-bengali text-zinc-900 dark:text-zinc-100">
                  {c.pinned ? '📌 ' : ''}
                  {c.text}
                </p>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => copy(c.text)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        clipboard: p.clipboard.map((x) =>
                          x.id === c.id ? { ...x, pinned: !x.pinned } : x
                        ),
                      }))
                    }
                    className={`rounded-lg p-1.5 cursor-pointer ${
                      c.pinned ? 'text-blue-500' : 'text-zinc-500'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        clipboard: p.clipboard.filter((x) => x.id !== c.id),
                      }))
                    }
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {sortedClips.length === 0 && (
              <p className="py-5 text-center text-xs text-zinc-500">Clipboard is empty.</p>
            )}
          </div>
        </SettingCard>
      )}

      {tab === 'shortcuts' && (
        <SettingCard>
          <div className="mb-4 grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              value={scTrigger}
              onChange={(e) => setScTrigger(e.target.value)}
              placeholder="Trigger (e.g. addr)"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm font-mono dark:border-white/10 dark:bg-[#0B0B0F]"
            />
            <input
              type="text"
              value={scExpand}
              onChange={(e) => setScExpand(e.target.value)}
              placeholder="Expanded Bengali/English text"
              className="sm:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm font-bengali dark:border-white/10 dark:bg-[#0B0B0F]"
            />
            <button
              type="button"
              onClick={() => {
                if (!scTrigger.trim() || !scExpand.trim()) return;
                onUpdateState((p) => ({
                  ...p,
                  shortcuts: [
                    { id: `s-${Date.now()}`, trigger: scTrigger.trim(), expansion: scExpand.trim() },
                    ...p.shortcuts,
                  ],
                }));
                setScTrigger('');
                setScExpand('');
                onNotify('Shortcut added.', 'success');
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Add Shortcut
            </button>
          </div>
          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {state.shortcuts.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <span>
                  <span className="font-mono text-xs text-blue-600 dark:text-blue-400">{s.trigger}</span>
                  <span className="mx-2 text-zinc-400">→</span>
                  <span className="font-bengali text-zinc-900 dark:text-zinc-100">{s.expansion}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((p) => ({
                      ...p,
                      shortcuts: p.shortcuts.filter((x) => x.id !== s.id),
                    }))
                  }
                  className="rounded-lg p-1.5 text-zinc-500 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </SettingCard>
      )}

      {tab === 'replies' && (
        <SettingCard>
          <div className="mb-4 grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              value={qrLabel}
              onChange={(e) => setQrLabel(e.target.value)}
              placeholder="Label"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-[#0B0B0F]"
            />
            <input
              type="text"
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder="Reply text"
              className="sm:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm font-bengali dark:border-white/10 dark:bg-[#0B0B0F]"
            />
            <button
              type="button"
              onClick={() => {
                if (!qrLabel.trim() || !qrText.trim()) return;
                onUpdateState((p) => ({
                  ...p,
                  quickReplies: [
                    { id: `q-${Date.now()}`, label: qrLabel.trim(), text: qrText.trim() },
                    ...p.quickReplies,
                  ],
                }));
                setQrLabel('');
                setQrText('');
                onNotify('Quick reply saved.', 'success');
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Add Reply
            </button>
          </div>
          <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {state.quickReplies.map((q) => (
              <div key={q.id} className="flex items-start justify-between gap-2 py-3">
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{q.label}</div>
                  <div className="text-xs font-bengali text-zinc-500 dark:text-zinc-400">{q.text}</div>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => copy(q.text)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        quickReplies: p.quickReplies.filter((x) => x.id !== q.id),
                      }))
                    }
                    className="rounded-lg p-1.5 text-zinc-500 hover:text-red-500 cursor-pointer"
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
