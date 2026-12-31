import { AIAssistResult, AIContextResult, WritingAssistMode } from '../types/borno';

export async function checkAiHealth(): Promise<{ ok: boolean; aiAvailable: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, aiAvailable: false };
    return (await res.json()) as { ok: boolean; aiAvailable: boolean };
  } catch {
    return { ok: false, aiAvailable: false };
  }
}

export async function requestContextualAi(
  text: string,
  tone = 'natural',
  signal?: AbortSignal
): Promise<AIContextResult> {
  const res = await fetch('/api/ai/context', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, tone }),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Unable to reach Gemini AI right now.');
  }
  return data as AIContextResult;
}

export async function requestWritingAssist(
  text: string,
  mode: WritingAssistMode,
  signal?: AbortSignal
): Promise<AIAssistResult> {
  const res = await fetch('/api/ai/assist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode }),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Unable to reach Writing Assistant right now.');
  }
  return data as AIAssistResult;
}
