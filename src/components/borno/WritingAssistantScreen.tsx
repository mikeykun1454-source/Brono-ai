import React, { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { AIAssistResult, BornoState, WritingAssistMode } from '../../types/borno';
import { requestWritingAssist } from '../../engine/aiClient';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface WritingAssistantScreenProps {
  state: BornoState;
  initialText: string;
  onApplyText: (text: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const MODES: Array<{ id: WritingAssistMode; label: string; desc: string }> = [
  { id: 'natural', label: 'Natural Bengali', desc: 'Convert Banglish to smooth everyday Bengali' },
  { id: 'spelling', label: 'Fix Spelling', desc: 'Clean spelling mistakes cleanly' },
  { id: 'grammar', label: 'Fix Grammar', desc: 'Natural verb agreement & punctuation' },
  { id: 'polite', label: 'Polite', desc: 'Respectful tone using আপনি' },
  { id: 'romantic', label: 'Romantic', desc: 'Warm, heartfelt expression' },
  { id: 'casual', label: 'Casual', desc: 'Relaxed friendly conversation' },
  { id: 'formal', label: 'Formal', desc: 'Clear professional Bengali' },
  { id: 'shorten', label: 'Shorten', desc: 'Make message brief & clear' },
  { id: 'expand', label: 'Expand', desc: 'Add gentle warmth & detail' },
  { id: 'friendly_reply', label: 'Friendly Reply', desc: 'Draft a thoughtful reply' },
  { id: 'continue', label: 'Continue', desc: 'Complete the sentence naturally' },
  { id: 'improve', label: 'Improve', desc: 'Polish overall flow & clarity' },
];

export const WritingAssistantScreen: React.FC<WritingAssistantScreenProps> = ({
  state,
  initialText,
  onApplyText,
  onNotify,
}) => {
  const [text, setText] = useState(initialText || 'vlo amk tmr onk mone pore');
  const [mode, setMode] = useState<WritingAssistMode>('natural');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAssistResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAssist = async () => {
    if (!state.privacy.aiEnabled || !state.privacy.aiConsentAccepted) {
      onNotify('Please enable Gemini AI consent in Privacy & AI settings first.', 'info');
      return;
    }
    if (!text.trim()) {
      onNotify('Enter some Banglish, Bengali, or English text first.', 'info');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await requestWritingAssist(text.trim(), mode);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => undefined);
    onNotify('Copied suggestion to clipboard.', 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Smart Writing Assistant"
        description="Powered by server-side Gemini AI. Your message is never replaced automatically—always preview and approve before inserting."
      />

      <SettingCard>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          placeholder="Type Banglish, Bengali, or English message…"
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm font-bengali text-zinc-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
        />

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                mode === m.id
                  ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                  : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-zinc-200'
              }`}
            >
              <div className="text-xs font-semibold">{m.label}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{m.desc}</div>
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void runAssist()}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Rewriting with Gemini AI…' : 'Generate Revision Preview'}
        </button>

        {error && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            {error}
          </div>
        )}
      </SettingCard>

      {result && (
        <SettingCard title="Suggested Revision (Approval Required)">
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/[0.05] p-4">
            <div className="text-lg font-medium font-bengali text-zinc-900 dark:text-zinc-50">
              {result.revised_text}
            </div>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              {result.note} · Detected {result.detected_language}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyText(result.revised_text);
                  onNotify('Inserted approved revision into test pad.', 'success');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" /> Approve &amp; Insert
              </button>
              <button
                type="button"
                onClick={() => copyText(result.revised_text)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-800 dark:border-white/15 dark:text-zinc-200 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
          </div>

          {result.alternatives.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Alternative Phrasings
              </div>
              {result.alternatives.map((alt, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200/80 px-3.5 py-2.5 dark:border-white/[0.08]"
                >
                  <span className="text-sm font-bengali text-zinc-900 dark:text-zinc-100">{alt}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onApplyText(alt)}
                      className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(alt)}
                      className="text-xs font-medium text-zinc-500 hover:underline cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SettingCard>
      )}
    </div>
  );
};
