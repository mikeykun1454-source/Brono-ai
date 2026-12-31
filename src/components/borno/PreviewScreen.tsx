import React, { useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { AIContextResult, BornoScreen, BornoState, KeyboardTheme } from '../../types/borno';
import { BANGLISH_TEST_PHRASES } from '../../data/bornoDefaults';
import { convertBanglishSentence } from '../../engine/banglishEngine';
import { requestContextualAi } from '../../engine/aiClient';
import { BornoKeyboard } from '../BornoKeyboard';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface PreviewScreenProps {
  state: BornoState;
  activeTheme: KeyboardTheme;
  testText: string;
  onTestTextChange: (val: string) => void;
  onNavigate: (screen: BornoScreen) => void;
  onUpdateState: (updater: (prev: BornoState) => BornoState) => void;
  onLearnSelection: (trigger: string, chosen: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const PreviewScreen: React.FC<PreviewScreenProps> = ({
  state,
  activeTheme,
  testText,
  onTestTextChange,
  onNavigate,
  onUpdateState,
  onLearnSelection,
  onNotify,
}) => {
  const [editorMode, setEditorMode] = useState<'chat' | 'notes' | 'search' | 'password'>('chat');
  const [aiResult, setAiResult] = useState<AIContextResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const isPassword = editorMode === 'password';
  const localOutput = convertBanglishSentence(
    testText,
    state.learned,
    state.numeralSystem === 'bn',
    state.bengaliPunctuation
  );

  const analyzeWithAi = async () => {
    if (isPassword || state.privacy.incognitoMode) {
      onNotify('AI is disabled in password or incognito fields.', 'info');
      return;
    }
    if (!state.privacy.aiEnabled || !state.privacy.aiConsentAccepted) {
      onNotify('Turn on Gemini AI consent in Privacy & AI settings first.', 'info');
      return;
    }
    if (!testText.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    try {
      const res = await requestContextualAi(testText.trim(), 'natural');
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach Gemini AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const wordCount = testText.trim() ? testText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Live Keyboard & AI Preview"
        description="Compare instant offline Banglish conversion with optional contextual Gemini AI disambiguation across chat, notes, search, and password fields."
      />

      <SettingCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-white/[0.06]">
            {(['chat', 'notes', 'search', 'password'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEditorMode(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  editorMode === m
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-blue-600 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            <span>
              {Array.from(testText).length} chars · {wordCount} words
            </span>
            <button
              type="button"
              onClick={() => {
                onTestTextChange('');
                setAiResult(null);
                setAiError(null);
              }}
              className="inline-flex items-center gap-1 text-zinc-500 hover:text-red-500 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
        </div>

        <input
          type={isPassword ? 'password' : 'text'}
          value={testText}
          onChange={(e) => onTestTextChange(e.target.value)}
          placeholder={
            isPassword
              ? 'Password field — AI, learning & clipboard automatically paused'
              : 'Type naturally in Banglish, English, or বাংলা…'
          }
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-bengali text-zinc-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#0B0B0F] dark:text-zinc-100"
        />

        {!isPassword && (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
              <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Instant Offline Engine (Local)
              </div>
              <div className="mt-1 min-h-[28px] text-base font-medium font-bengali text-zinc-900 dark:text-zinc-100">
                {localOutput || '—'}
              </div>
              {localOutput && (
                <button
                  type="button"
                  onClick={() => onTestTextChange(localOutput)}
                  className="mt-2 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                >
                  Apply local output
                </button>
              )}
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                  Gemini Contextual AI
                </span>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void analyzeWithAi()}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3" />
                  {aiLoading ? 'Analyzing…' : 'Analyze'}
                </button>
              </div>
              {aiError && <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">{aiError}</p>}
              {aiResult ? (
                <div className="mt-1.5 space-y-1.5">
                  <div className="text-base font-medium font-bengali text-zinc-900 dark:text-zinc-100">
                    {aiResult.corrected_text}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {aiResult.detected_language} · Confidence {Math.round(aiResult.confidence * 100)}%
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTestTextChange(aiResult.corrected_text)}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white cursor-pointer"
                    >
                      Replace with AI
                    </button>
                    {aiResult.alternatives.slice(0, 2).map((alt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onTestTextChange(alt)}
                        className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bengali text-zinc-700 dark:border-white/15 dark:text-zinc-300 cursor-pointer"
                      >
                        {alt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                !aiError && (
                  <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Tap Analyze for context-aware Bengali phrasing. Text is never replaced without your approval.
                  </p>
                )
              )}
            </div>
          </div>
        )}
      </SettingCard>

      <BornoKeyboard
        value={testText}
        onChange={onTestTextChange}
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
        isPasswordField={isPassword}
        onLearnSelection={onLearnSelection}
        onOpenThemes={() => onNavigate('themes')}
        onOpenSettings={() => onNavigate('settings')}
        onOpenWriter={() => onNavigate('writer')}
        onToggleIncognito={() =>
          onUpdateState((p) => ({
            ...p,
            privacy: { ...p.privacy, incognitoMode: !p.privacy.incognitoMode },
          }))
        }
        onNotify={onNotify}
      />

      <SettingCard title="Quick Banglish Test Phrases">
        <div className="flex flex-wrap gap-2">
          {BANGLISH_TEST_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => {
                onTestTextChange(phrase);
                setAiResult(null);
                setAiError(null);
              }}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-mono text-zinc-800 transition-colors hover:border-blue-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 cursor-pointer"
            >
              {phrase}
            </button>
          ))}
        </div>
      </SettingCard>
    </div>
  );
};
