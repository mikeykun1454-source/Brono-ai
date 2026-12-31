import { DictionaryWord, EmojiShortcut, KeyboardLanguage, TextShortcut } from '../types/keynova';
import { getPhoneticCandidates } from './bengaliPhonetic';

const COMMON_ENGLISH_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I', 'it', 'for', 'not', 'on', 'with',
  'hello', 'hey', 'hi', 'thanks', 'thank', 'you', 'your', 'good', 'great', 'morning', 'night', 'afternoon',
  'please', 'sorry', 'welcome', 'happy', 'beautiful', 'smart', 'personal', 'keyboard', 'android', 'theme',
  'language', 'bengali', 'english', 'privacy', 'secure', 'offline', 'settings', 'custom', 'message', 'today',
  'tomorrow', 'yesterday', 'awesome', 'amazing', 'perfect', 'working', 'ready', 'quick', 'reply', 'friend',
  'family', 'love', 'home', 'office', 'meeting', 'schedule', 'please', 'check', 'send', 'call', 'later',
  'about', 'because', 'before', 'between', 'could', 'would', 'should', 'really', 'always', 'never',
  'everything', 'something', 'nothing', 'everyone', 'someone', 'anything', 'building', 'design', 'studio',
  'typing', 'prediction', 'correction', 'suggestion', 'clipboard', 'dictionary', 'shortcut', 'emoji',
];

const COMMON_BENGALI_WORDS = [
  'আমি', 'তুমি', 'আপনি', 'আমরা', 'তোমরা', 'বাংলা', 'বাংলাদেশ', 'ঢাকা', 'ভালো', 'কেমন', 'আছো', 'আছেন',
  'আছি', 'ধন্যবাদ', 'স্বাগতম', 'ভালোবাসি', 'বন্ধু', 'কথা', 'এখন', 'কাল', 'আজ', 'খাবার', 'পানি', 'জল',
  'আকাশ', 'সকাল', 'সন্ধ্যা', 'রাত', 'সুন্দর', 'একটা', 'কিন্তু', 'কারণ', 'তোমাকে', 'আমাকে', 'আমাদের',
  'খুব', 'বেশি', 'একটু', 'ঠিক', 'আছে', 'নেই', 'না', 'হ্যাঁ', 'শুভ', 'প্রিয়', 'মন', 'দেশ', 'ভাষা',
  'কবিতা', 'গান', 'বই', 'কাজ', 'সময়', 'দিন', 'মানুষ', 'জীবন', 'স্বপ্ন', 'চোখ', 'হাসি', 'শান্তি', 'খুশি',
  'প্রথম', 'শেষ', 'নতুন', 'বড়', 'ছোট', 'অনেক', 'সব', 'কোথায়', 'কখন', 'কিভাবে', 'করছি', 'করবো', 'যাবো',
  'আসছি', 'বৃষ্টি', 'ফুল', 'পাখি', 'নদী', 'সাগর', 'চা', 'কীনোভা', 'অ্যাপ', 'থিম', 'কীবোর্ড',
];

const NEXT_WORD_MAP_EN: Record<string, string[]> = {
  i: ['am', 'have', 'will', 'love'],
  good: ['morning', 'night', 'afternoon', 'idea'],
  thank: ['you', 'god', 'everyone'],
  how: ['are', 'is', 'do', 'about'],
  are: ['you', 'we', 'they'],
  please: ['send', 'check', 'share', 'wait'],
  see: ['you', 'ya', 'soon'],
  happy: ['birthday', 'new', 'to'],
  on: ['my', 'the', 'time'],
  my: ['way', 'friend', 'keyboard'],
  hello: ['everyone', 'friend', 'there'],
  hey: ['there', 'friend', 'how'],
  smart: ['typing', 'keyboard', 'features'],
  keynova: ['is', 'keyboard', 'theme'],
};

const NEXT_WORD_MAP_BN: Record<string, string[]> = {
  আমি: ['ভালো', 'আছি', 'করছি', 'যাবো'],
  তুমি: ['কেমন', 'কোথায়', 'কি', 'ভালো'],
  আপনি: ['কেমন', 'কোথায়', 'আছেন'],
  কেমন: ['আছো', 'আছেন', 'লাগছে'],
  ভালো: ['আছি', 'থেকো', 'লাগছে', 'হোক'],
  শুভ: ['সকাল', 'রাত্রি', 'সন্ধ্যা', 'জন্মদিন'],
  আমার: ['নাম', 'বন্ধু', 'বাংলা', 'পছন্দ'],
  তোমার: ['নাম', 'সাথে', 'খবর'],
  অনেক: ['ধন্যবাদ', 'সুন্দর', 'ভালো'],
  বাংলা: ['ভাষা', 'কীবোর্ড', 'টাইপিং'],
};

const COMMON_TYPOS: Record<string, string> = {
  teh: 'the',
  adn: 'and',
  waht: 'what',
  thier: 'their',
  recieve: 'receive',
  seperate: 'separate',
  definately: 'definitely',
  untill: 'until',
  becuase: 'because',
  tommorrow: 'tomorrow',
  wiht: 'with',
  fo: 'of',
  yuo: 'you',
  hlep: 'help',
  godo: 'good',
  thnak: 'thank',
  thnaks: 'thanks',
  keybaord: 'keyboard',
  msg: 'message',
  pls: 'please',
  u: 'you',
  r: 'are',
};

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export interface SuggestionItem {
  text: string;
  replacement?: string;
  type: 'prediction' | 'next-word' | 'correction' | 'shortcut' | 'emoji' | 'phonetic';
  rawTrigger?: string;
}

export function getAutoCorrection(word: string, dictionary: DictionaryWord[]): string | null {
  if (!word || word.length < 2) return null;
  const lower = word.toLowerCase();
  if (COMMON_TYPOS[lower]) {
    return COMMON_TYPOS[lower];
  }
  // Do not auto-correct if word is already in personal dictionary or common English/Bengali list
  const known =
    dictionary.some((w) => w.word.toLowerCase() === lower) ||
    COMMON_ENGLISH_WORDS.some((w) => w.toLowerCase() === lower) ||
    COMMON_BENGALI_WORDS.includes(word);
  if (known) return null;

  if (/^[a-zA-Z]{3,}$/.test(word)) {
    let best: string | null = null;
    let bestDist = 2;
    for (const candidate of COMMON_ENGLISH_WORDS) {
      const dist = levenshtein(lower, candidate.toLowerCase());
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
    if (best && word[0] === word[0].toUpperCase()) {
      best = best[0].toUpperCase() + best.slice(1);
    }
    return best;
  }
  return null;
}

export function getSuggestions(params: {
  textBeforeCursor: string;
  language: KeyboardLanguage;
  dictionary: DictionaryWord[];
  shortcuts: TextShortcut[];
  emojiShortcuts: EmojiShortcut[];
  enablePrediction: boolean;
  enableNextWord: boolean;
  enableAutoCorrect: boolean;
  convertNumerals: boolean;
  bengaliPunctuation: boolean;
  isSensitive: boolean;
}): SuggestionItem[] {
  const {
    textBeforeCursor,
    language,
    dictionary,
    shortcuts,
    emojiShortcuts,
    enablePrediction,
    enableNextWord,
    enableAutoCorrect,
    convertNumerals,
    bengaliPunctuation,
    isSensitive,
  } = params;

  if (isSensitive) return [];

  const endsWithSpace = /\s$/.test(textBeforeCursor);
  const tokens = textBeforeCursor.trim().split(/\s+/).filter(Boolean);
  const currentWord = endsWithSpace ? '' : tokens[tokens.length - 1] || '';
  const prevWord = endsWithSpace ? tokens[tokens.length - 1] || '' : tokens[tokens.length - 2] || '';

  const results: SuggestionItem[] = [];
  const seen = new Set<string>();
  const push = (item: SuggestionItem) => {
    const key = item.text;
    if (key && !seen.has(key) && results.length < 4) {
      seen.add(key);
      results.push(item);
    }
  };

  // Next word suggestions when cursor follows whitespace or empty
  if (!currentWord) {
    if (!enableNextWord) return [];
    const lastLower = prevWord.toLowerCase();
    const bnList = NEXT_WORD_MAP_BN[prevWord];
    const enList = NEXT_WORD_MAP_EN[lastLower];

    if (language === 'bn-direct' || language === 'bn-phonetic') {
      const list = bnList || ['আমি', 'ধন্যবাদ', 'কেমন', 'ভালো'];
      list.forEach((w) => push({ text: w, type: 'next-word' }));
    } else if (language === 'mixed' && bnList) {
      bnList.forEach((w) => push({ text: w, type: 'next-word' }));
    } else {
      const list = enList || ['Hello', 'Thanks', 'I', 'Good'];
      list.forEach((w) => push({ text: w, type: 'next-word' }));
    }
    return results;
  }

  const lower = currentWord.toLowerCase();

  // Check exact custom text shortcut match
  const shortcutMatch = shortcuts.find(
    (s) => s.trigger.toLowerCase() === lower && (s.lang === 'any' || s.lang === (language === 'en' ? 'en' : 'bn'))
  );
  if (shortcutMatch) {
    push({
      text: shortcutMatch.expansion,
      replacement: shortcutMatch.expansion,
      type: 'shortcut',
      rawTrigger: currentWord,
    });
  }

  // Check custom emoji shortcut match
  const emojiMatch = emojiShortcuts.find((e) => e.trigger.toLowerCase() === lower);
  if (emojiMatch) {
    push({
      text: emojiMatch.emoji,
      replacement: emojiMatch.emoji,
      type: 'emoji',
      rawTrigger: currentWord,
    });
  }

  // Bengali Phonetic mode real-time transliteration
  if (language === 'bn-phonetic' || (language === 'mixed' && /^[a-zA-Z0-9]+$/.test(currentWord))) {
    if (enablePrediction || language === 'bn-phonetic') {
      const phonetic = getPhoneticCandidates(currentWord, convertNumerals, bengaliPunctuation);
      phonetic.forEach((cand) => {
        push({
          text: cand,
          replacement: cand,
          type: 'phonetic',
          rawTrigger: currentWord,
        });
      });
    }
  }

  if (!enablePrediction) return results;

  // Auto-correction candidate
  if (enableAutoCorrect && language !== 'bn-phonetic') {
    const corr = getAutoCorrection(currentWord, dictionary);
    if (corr) {
      push({ text: corr, replacement: corr, type: 'correction', rawTrigger: currentWord });
    }
  }

  // Personal dictionary prefix matches (sorted by frequency)
  const dictMatches = dictionary
    .filter((w) => w.word.toLowerCase().startsWith(lower) && w.word.toLowerCase() !== lower)
    .sort((a, b) => b.frequency - a.frequency);
  for (const w of dictMatches) {
    push({ text: w.word, replacement: w.word, type: 'prediction', rawTrigger: currentWord });
  }

  // Built-in English & Bengali word completions
  if (language === 'en' || language === 'mixed') {
    for (const w of COMMON_ENGLISH_WORDS) {
      if (w.toLowerCase().startsWith(lower) && w.toLowerCase() !== lower) {
        push({ text: w, replacement: w, type: 'prediction', rawTrigger: currentWord });
      }
    }
  }
  if (language === 'bn-direct' || language === 'mixed') {
    for (const w of COMMON_BENGALI_WORDS) {
      if (w.startsWith(currentWord) && w !== currentWord) {
        push({ text: w, replacement: w, type: 'prediction', rawTrigger: currentWord });
      }
    }
  }

  return results;
}
