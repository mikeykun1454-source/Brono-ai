import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.use(express.json({ limit: '32kb' }));

// Simple in-memory rate limiter (per IP, sliding 60s window)
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_MAX = 30;
const RATE_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(ip, prev);
  if (rateBuckets.size > 500) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }
  return true;
}

// Small bounded LRU response cache for repeated Banglish queries
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60_000;
const CACHE_MAX = 200;

function getCached(key: string): unknown | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key: string, data: unknown): void {
  if (responseCache.size >= CACHE_MAX) {
    const firstKey = responseCache.keys().next().value;
    if (firstKey) responseCache.delete(firstKey);
  }
  responseCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

const VALID_ASSIST_MODES = new Set([
  'spelling',
  'grammar',
  'natural',
  'shorten',
  'expand',
  'polite',
  'romantic',
  'casual',
  'formal',
  'friendly_reply',
  'continue',
  'improve',
]);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiAvailable: Boolean(ai) });
});

app.post('/api/ai/context', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please pause briefly before trying again.' });
      return;
    }

    const rawInput = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim().slice(0, 32) : 'natural';
    if (!rawInput) {
      res.status(400).json({ error: 'Text input is required.' });
      return;
    }
    if (rawInput.length > 600) {
      res.status(400).json({ error: 'Please keep context input under 600 characters.' });
      return;
    }
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured on this server. Set GEMINI_API_KEY in Settings > Secrets to enable contextual AI.',
      });
      return;
    }

    const cacheKey = `ctx:${tone}:${rawInput.toLowerCase()}`;
    const hit = getCached(cacheKey);
    if (hit) {
      res.json(hit);
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      generation_config: { thinking_level: 'minimal' },
      system_instruction:
        'You are BORNO AI, a computational linguist specializing in Bangladeshi and West Bengal colloquial Banglish (English letters typed phonetically for Bengali), informal abbreviations (vlo, amk, tmk, tmr, kmn, asi, bujci, krbo, krtaci, ajk, onk), misspellings, missing vowels, and mixed English-Bengali sentences. Convert or refine the user text into natural, human-like Bengali while preserving the exact meaning and tone. Do NOT invent extra facts. Return strictly valid JSON matching the schema.',
      input: `Tone preference: ${tone}\nUser text: ${rawInput}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detected_language: {
              type: 'string',
              description: 'Detected language such as Banglish, Bangla, English, or Mixed.',
            },
            input: { type: 'string', description: 'Original user input string.' },
            corrected_text: {
              type: 'string',
              description: 'Most natural, contextually accurate Bengali output preserving exact meaning.',
            },
            alternatives: {
              type: 'array',
              items: { type: 'string' },
              description: 'Two to three concise natural Bengali phrasing alternatives.',
            },
            next_words: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to four likely Bengali next-word suggestions if continuing the sentence.',
            },
            emoji_suggestions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to three fitting emojis matching the emotional mood of the text.',
            },
            confidence: {
              type: 'number',
              description: 'Confidence score between 0 and 1.',
            },
          },
          required: [
            'detected_language',
            'input',
            'corrected_text',
            'alternatives',
            'next_words',
            'emoji_suggestions',
            'confidence',
          ],
        },
      },
    });

    const textOut = interaction.output_text?.trim();
    if (!textOut) {
      res.status(502).json({ error: 'Gemini AI returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(textOut);
    setCached(cacheKey, parsed);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Gemini AI.';
    console.error('[BORNO AI /api/ai/context]', message);
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/assist', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please pause briefly before trying again.' });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim() : 'natural';
    if (!rawText) {
      res.status(400).json({ error: 'Please enter text to improve.' });
      return;
    }
    if (rawText.length > 1500) {
      res.status(400).json({ error: 'Please keep text under 1,500 characters.' });
      return;
    }
    if (!VALID_ASSIST_MODES.has(mode)) {
      res.status(400).json({ error: 'Unsupported writing assistant mode.' });
      return;
    }
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured on this server. Set GEMINI_API_KEY in Settings > Secrets to use the Writing Assistant.',
      });
      return;
    }

    const modeInstructions = {
      spelling: 'Fix Banglish/Bengali/English spelling errors cleanly and output natural Bengali.',
      grammar: 'Correct Bengali grammar, verb agreement, and punctuation naturally.',
      natural: 'Rewrite any Banglish or stiff Bengali into warm, natural, everyday Bengali.',
      shorten: 'Make the Bengali message concise and punchy while keeping its core meaning.',
      expand: 'Gently expand the thought into a fuller, natural Bengali message.',
      polite: 'Rewrite in polite, respectful Bengali using আপনি where appropriate.',
      romantic: 'Rewrite warmly and romantically in tasteful, heartfelt Bengali.',
      casual: 'Rewrite in relaxed, friendly conversational Bengali (তুমি/তুই-friendly matching input).',
      formal: 'Rewrite in clear, professional, formal Bengali suitable for work or email.',
      friendly_reply: 'Draft a warm, natural Bengali reply to this incoming message.',
      continue: 'Continue the user sentence naturally with one short matching Bengali clause.',
      improve: 'Polish clarity, word choice, and flow while keeping the user intent unchanged.',
    };

    const instruction = modeInstructions[mode as keyof typeof modeInstructions];
    const cacheKey = `assist:${mode}:${rawText.toLowerCase()}`;
    const hit = getCached(cacheKey);
    if (hit) {
      res.json(hit);
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      generation_config: { thinking_level: 'low' },
      system_instruction: `You are BORNO AI Writing Assistant. ${instruction} Always preserve the user's real intent. Respond strictly in JSON matching the schema.`,
      input: rawText,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            revised_text: { type: 'string', description: 'Primary suggested revision in Bengali.' },
            alternatives: {
              type: 'array',
              items: { type: 'string' },
              description: 'Two alternative phrasings in Bengali.',
            },
            note: {
              type: 'string',
              description: 'Very brief 1-sentence note explaining what changed.',
            },
            detected_language: { type: 'string' },
          },
          required: ['revised_text', 'alternatives', 'note', 'detected_language'],
        },
      },
    });

    const textOut = interaction.output_text?.trim();
    if (!textOut) {
      res.status(502).json({ error: 'Gemini AI returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(textOut);
    setCached(cacheKey, parsed);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Gemini AI.';
    console.error('[BORNO AI /api/ai/assist]', message);
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BORNO AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BORNO AI server:', err);
  process.exit(1);
});
