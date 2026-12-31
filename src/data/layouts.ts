import { KeyboardLanguage, NumeralSystem } from '../types/keynova';

export const NUMBER_ROW_EN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
export const NUMBER_ROW_BN = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'];

export const EN_ROWS_LOWER: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const EN_ROWS_UPPER: string[][] = EN_ROWS_LOWER.map((row) => row.map((k) => k.toUpperCase()));

// Direct Bengali Layout (National / Probhat ergonomic 3-row layout)
export const BN_DIRECT_LOWER: string[][] = [
  ['দ', 'ূ', 'ী', 'র', 'ট', 'এ', 'ু', 'ি', 'ও', 'প'],
  ['া', 'স', 'ড', 'ত', 'গ', 'হ', 'জ', 'ক', 'ল'],
  ['য়', 'শ', 'চ', 'আ', 'ব', 'ন', 'ম'],
];

export const BN_DIRECT_SHIFT: string[][] = [
  ['ধ', 'ঊ', 'ঈ', 'ড়', 'ঠ', 'ঐ', 'উ', 'ই', 'ঔ', 'ফ'],
  ['অ', 'ষ', 'ঢ', 'থ', 'ঘ', 'ঃ', 'ঝ', 'খ', 'ং'],
  ['য', 'ৃ', 'ছ', 'ঋ', 'ভ', 'ণ', 'ঞ'],
];

// Secondary quick vowel/sign row for Direct Bengali
export const BN_DIRECT_MODIFIERS = ['ে', 'ৈ', 'ো', 'ৌ', '্', 'ঁ', 'ৎ', '।', '্র', '্য'];

export const SYMBOL_ROWS_1_EN: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

export const SYMBOL_ROWS_1_BN: string[][] = [
  ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'],
  ['@', '#', '৳', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '।'],
];

export const SYMBOL_ROWS_2: string[][] = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '§', '△'],
  ['£', '¢', '€', '¥', '^', '°', '=', '{', '}', '\\'],
  ['%', '©', '®', '™', '✓', '[', ']'],
];

// Long-press character alternatives popup
export const LONG_PRESS_MAP: Record<string, string[]> = {
  a: ['à', 'á', 'â', 'ä', 'æ', 'ã', 'å', 'ā'],
  c: ['ç', 'ć', 'č'],
  d: ['ď', 'đ'],
  e: ['è', 'é', 'ê', 'ë', 'ē', 'ė', 'ę'],
  i: ['î', 'ï', 'í', 'ī', 'į', 'ì'],
  l: ['ł'],
  n: ['ñ', 'ń'],
  o: ['ô', 'ö', 'ò', 'ó', 'œ', 'ø', 'ō', 'õ'],
  s: ['ß', 'ś', 'š'],
  u: ['û', 'ü', 'ù', 'ú', 'ū'],
  y: ['ÿ'],
  z: ['ž', 'ź', 'ż'],
  '.': [',', '!', '?', ':', ';', '-', '…', '।'],
  '?': ['¿', '!'],
  '!': ['¡', '?'],
  '$': ['৳', '€', '£', '¥', '₹', '¢'],
  '-': ['–', '—', '_', '·'],
  '0': ['০', '°', '⁰'],
  '1': ['১', '¹', '½', '⅓'],
  '2': ['২', '²', '⅔'],
  '3': ['৩', '³', '¾'],
  '4': ['৪', '⁴'],
  '5': ['৫', '⁵'],
  '6': ['৬', '⁶'],
  '7': ['৭', '⁷'],
  '8': ['৮', '⁸'],
  '9': ['৯', '⁹'],
  // Bengali conjuncts & related glyphs on long press
  ক: ['ক্ষ', 'ক্ত', 'ক্র', 'ক্ল', 'ক্ব'],
  গ: ['জ্ঞ', 'গ্র', 'গ্ধ', 'গ্ন'],
  ত: ['ৎ', 'ত্ত', 'ত্র', 'ত্ন', 'ত্ব'],
  দ: ['দ্দ', 'দ্ধ', 'দ্র', 'দ্ব', 'দ্ম'],
  ন: ['ণ', 'ন্ত', 'ন্দ', 'ন্ধ', 'ন্ন', 'ন্য'],
  প: ['প্র', 'প্ল', 'প্ত', 'প্প'],
  ব: ['ব্র', 'ব্ল', 'ব্দ', 'ব্ধ', 'ব্য'],
  ম: ['ম্প', 'ম্ব', 'ম্ম', 'ম্র', 'ম্ল'],
  র: ['র্', '্র', 'ড়', 'ঢ়'],
  স: ['শ', 'ষ', 'স্ত', 'স্থ', 'স্প', 'স্ক', 'স্ব', 'স্ম'],
  হ: ['হ্ন', 'হ্ম', 'হ্র', 'হ্ল'],
  ল: ['ল্প', 'ল্ক', 'ল্ল', 'ল্ট'],
  'া': ['অ', 'আ', 'ঁ'],
  'ি': ['ই', 'ঈ', 'ী'],
  'ু': ['উ', 'ঊ', 'ূ', 'ৃ'],
  '।': ['.', '?', '!', ',', ';', ':'],
};

export const LANGUAGE_META: Record<
  KeyboardLanguage,
  { label: string; shortLabel: string; nativeLabel: string; description: string }
> = {
  en: {
    label: 'English (US)',
    shortLabel: 'EN',
    nativeLabel: 'English',
    description: 'Standard QWERTY layout with offline prediction, auto-correction, and next-word engine.',
  },
  'bn-phonetic': {
    label: 'Bengali Phonetic',
    shortLabel: 'অ→ক',
    nativeLabel: 'বাংলা ফনেটিক',
    description: 'Type English letters to transliterate seamlessly into Bengali with conjunct, kar, and fola support.',
  },
  'bn-direct': {
    label: 'Bengali Direct',
    shortLabel: 'বাংলা',
    nativeLabel: 'বাংলা ডিরেক্ট',
    description: 'Dedicated Bengali script keyboard with shift layer, vowel signs, hasanta, and conjunct long-press.',
  },
  mixed: {
    label: 'Mixed EN + BN',
    shortLabel: 'EN/BN',
    nativeLabel: 'বাংলা + EN',
    description: 'Type English directly while receiving live Bengali phonetic transliteration options in the suggestion bar.',
  },
};

export function getNumberRow(numerals: NumeralSystem, language: KeyboardLanguage): string[] {
  if (numerals === 'bn' || language === 'bn-direct') return NUMBER_ROW_BN;
  return NUMBER_ROW_EN;
}
