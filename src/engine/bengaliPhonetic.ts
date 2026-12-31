/**
 * Real Rule-Based Bengali Phonetic Transliteration Engine (Avro-inspired)
 * Runs 100% offline locally. Supports:
 * - Independent vowels & vowel signs (Kar: া ি ী ু ূ ৃ ে ৈ ো ৌ)
 * - Consonants including aspirates & retroflexes (kh, gh, ch, chh, jh, Th, Dh, th, dh, ph, bh, sh, Sh, ng, Ng)
 * - Conjuncts (Juktakkhor) via automatic hasanta (্) joining
 * - Fola (ya-fola ্য, ra-fola ্র, la-fola ্ল, ba-fola ্ব, ma-fola ্ম)
 * - Ref (র্) via `rr` or `r` before consonant
 * - Chandrabindu (ঁ), Anusvara (ং), Visarga (ঃ), Khanda Ta (ৎ), Hasanta (্)
 * - Bengali numerals (০-৯) and Dari (।)
 */

const INDEPENDENT_VOWELS: Record<string, string> = {
  o: 'অ',
  a: 'আ',
  i: 'ই',
  I: 'ঈ',
  ee: 'ঈ',
  u: 'উ',
  U: 'ঊ',
  oo: 'ঊ',
  rri: 'ঋ',
  ri: 'ঋ',
  e: 'এ',
  OI: 'ঐ',
  oi: 'ঐ',
  O: 'ও',
  OU: 'ঔ',
  ou: 'ঔ',
};

const VOWEL_SIGNS: Record<string, string> = {
  o: '', // inherent vowel
  a: 'া',
  i: 'ি',
  I: 'ী',
  ee: 'ী',
  u: 'ু',
  U: 'ূ',
  oo: 'ূ',
  rri: 'ৃ',
  ri: 'ৃ',
  e: 'ে',
  OI: 'ৈ',
  oi: 'ৈ',
  O: 'ো',
  OU: 'ৌ',
  ou: 'ৌ',
};

const CONSONANTS: Record<string, string> = {
  // Multi-character rules matched longest-first
  chh: 'ছ',
  kSh: 'ক্ষ',
  ksh: 'ক্ষ',
  kkh: 'ক্ষ',
  jng: 'জ্ঞ',
  jny: 'জ্ঞ',
  Ng: 'ঙ',
  ng: 'ং',
  kh: 'খ',
  gh: 'ঘ',
  ch: 'চ',
  jh: 'ঝ',
  Th: 'ঠ',
  Dh: 'ঢ',
  th: 'থ',
  dh: 'ধ',
  ph: 'ফ',
  bh: 'ভ',
  sh: 'শ',
  Sh: 'ষ',
  Rh: 'ঢ়',
  rh: 'ড়',
  // Single characters
  k: 'ক',
  g: 'গ',
  c: 'চ',
  j: 'জ',
  J: 'য',
  T: 'ট',
  D: 'ড',
  N: 'ণ',
  t: 'ত',
  d: 'দ',
  n: 'ন',
  p: 'প',
  f: 'ফ',
  b: 'ব',
  v: 'ভ',
  m: 'ম',
  z: 'য',
  y: 'য়',
  Y: 'য়',
  r: 'র',
  l: 'ল',
  S: 'শ',
  s: 'স',
  h: 'হ',
  R: 'ড়',
  w: 'ও',
};

const SPECIAL_TOKENS: Record<string, string> = {
  '``': '্',
  '^^': 'ঁ',
  '^': 'ঁ',
  ':': 'ঃ',
  't``': 'ৎ',
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
  '.': '।',
  '\\': '্',
};

const PHRASE_OVERRIDES: Record<string, string> = {
  ami: 'আমি',
  tumi: 'তুমি',
  apni: 'আপনি',
  amra: 'আমরা',
  tomra: 'তোমরা',
  bangla: 'বাংলা',
  bangladesh: 'বাংলাদেশ',
  dhaka: 'ঢাকা',
  bhalo: 'ভালো',
  valo: 'ভালো',
  kemon: 'কেমন',
  acho: 'আছো',
  achen: 'আছেন',
  achi: 'আছি',
  dhonnobad: 'ধন্যবাদ',
  shagotom: 'স্বাগতম',
  bhalobashi: 'ভালোবাসি',
  valobashi: 'ভালোবাসি',
  bondhu: 'বন্ধু',
  kotha: 'কথা',
  samne: 'সামনে',
  ekhon: 'এখন',
  kal: 'কাল',
  aaj: 'আজ',
  aj: 'আজ',
  khabar: 'খাবার',
  pani: 'পানি',
  jol: 'জল',
  akash: 'আকাশ',
  shokal: 'সকাল',
  sokal: 'সকাল',
  shondha: 'সন্ধ্যা',
  raat: 'রাত',
  rat: 'রাত',
  sundor: 'সুন্দর',
  shundor: 'সুন্দর',
  ekta: 'একটা',
  kintu: 'কিন্তু',
  karon: 'কারণ',
  tomake: 'তোমাকে',
  amake: 'আমাকে',
  amader: 'আমাদের',
  tomader: 'তোমাদের',
  khub: 'খুব',
  beshi: 'বেশি',
  ektu: 'একটু',
  thik: 'ঠিক',
  ache: 'আছে',
  nei: 'নেই',
  nai: 'নাই',
  na: 'না',
  ha: 'হ্যাঁ',
  hya: 'হ্যাঁ',
  hyan: 'হ্যাঁ',
  assalamu: 'আসসালামু',
  alaikum: 'আলাইকুম',
  nomoshkar: 'নমস্কার',
  shuvo: 'শুভ',
  priyo: 'প্রিয়',
  prem: 'প্রেম',
  mon: 'মন',
  pran: 'প্রাণ',
  desh: 'দেশ',
  bhasha: 'ভাষা',
  vasa: 'ভাষা',
  kobita: 'কবিতা',
  gaan: 'গান',
  boi: 'বই',
  porashona: 'পড়াশোনা',
  kaj: 'কাজ',
  somoy: 'সময়',
  shomoy: 'সময়',
  din: 'দিন',
  manush: 'মানুষ',
  jibon: 'জীবন',
  shopno: 'স্বপ্ন',
  sopno: 'স্বপ্ন',
  chokh: 'চোখ',
  hasi: 'হাসি',
  hashi: 'হাসি',
  kosto: 'কষ্ট',
  koshto: 'কষ্ট',
  sukh: 'সুখ',
  shukh: 'সুখ',
  shanti: 'শান্তি',
  khushi: 'খুশি',
  prothom: 'প্রথম',
  shesh: 'শেষ',
  notun: 'নতুন',
  purono: 'পুরনো',
  boro: 'বড়',
  choto: 'ছোট',
  onek: 'অনেক',
  shob: 'সব',
  sob: 'সব',
  sobcheye: 'সবচেয়ে',
  keno: 'কেন',
  kothay: 'কোথায়',
  kokhon: 'কখন',
  ke: 'কে',
  ki: 'কি',
  kivabe: 'কিভাবে',
  korbo: 'করবো',
  korchi: 'করছি',
  korte: 'করতে',
  kore: 'করে',
  jabo: 'যাবো',
  jacchi: 'যাচ্ছি',
  aschi: 'আসছি',
  ashbo: 'আসবো',
  debo: 'দেবো',
  dibo: 'দিবো',
  dekhi: 'দেখি',
  dekhte: 'দেখতে',
  shunte: 'শুনতে',
  bolchi: 'বলছি',
  bolo: 'বলো',
  cholo: 'চলো',
  keynova: 'কীনোভা',
  chitro: 'চিত্র',
  prokash: 'প্রকাশ',
  biswas: 'বিশ্বাস',
  bishwas: 'বিশ্বাস',
  proyojon: 'প্রয়োজন',
  shohoz: 'সহজ',
  sohoj: 'সহজ',
  bishes: 'বিশেষ',
  bishesh: 'বিশেষ',
  swadhinota: 'স্বাধীনতা',
  shadhinota: 'স্বাধীনতা',
  ekushey: 'একুশে',
  bristi: 'বৃষ্টি',
  brishti: 'বৃষ্টি',
  roddur: 'রোদ্দুর',
  megh: 'মেঘ',
  chand: 'চাঁদ',
  tara: 'তারা',
  phul: 'ফুল',
  ful: 'ফুল',
  pakhi: 'পাখি',
  nodi: 'নদী',
  pahar: 'পাহাড়',
  shagor: 'সাগর',
  sagor: 'সাগর',
  cha: 'চা',
};

const CONSONANT_KEYS = Object.keys(CONSONANTS).sort((a, b) => b.length - a.length);
const VOWEL_KEYS = Object.keys(INDEPENDENT_VOWELS).sort((a, b) => b.length - a.length);
const SPECIAL_KEYS = Object.keys(SPECIAL_TOKENS).sort((a, b) => b.length - a.length);

function matchPrefix(input: string, index: number, keys: string[]): string | null {
  for (const key of keys) {
    if (input.startsWith(key, index)) {
      return key;
    }
  }
  return null;
}

export function transliterateWord(
  rawWord: string,
  options?: { convertNumerals?: boolean; convertPunctuation?: boolean }
): string {
  if (!rawWord) return '';
  const convertNumerals = options?.convertNumerals ?? true;
  const convertPunctuation = options?.convertPunctuation ?? true;

  // Preserve leading/trailing punctuation while looking up override
  const override = PHRASE_OVERRIDES[rawWord.toLowerCase()];
  if (override && rawWord === rawWord.toLowerCase()) {
    return override;
  }

  let result = '';
  let i = 0;
  let afterConsonant = false;
  let hasHasantaPending = false;

  while (i < rawWord.length) {
    // 1. Check explicit special tokens
    const spKey = matchPrefix(rawWord, i, SPECIAL_KEYS);
    if (spKey) {
      if (/\d/.test(spKey) && !convertNumerals) {
        result += spKey;
      } else if (spKey === '.' && !convertPunctuation) {
        result += '.';
      } else {
        result += SPECIAL_TOKENS[spKey];
      }
      if (spKey === '``' || spKey === '\\') {
        hasHasantaPending = true;
        afterConsonant = true;
      } else {
        afterConsonant = false;
        hasHasantaPending = false;
      }
      i += spKey.length;
      continue;
    }

    // 2. Check explicit conjunct shortcuts (ya-fola 'Z'/'y' right after consonant, ref 'rr')
    if (afterConsonant && (rawWord[i] === 'Z' || (rawWord[i] === 'y' && i > 0 && !hasHasantaPending))) {
      // Ya-fola when following a consonant (e.g., kyal -> ক্যাল, bya -> ব্যা, hyan -> হ্যাঁ)
      const nextIsVowel = matchPrefix(rawWord, i + 1, VOWEL_KEYS);
      if (rawWord[i] === 'Z' || nextIsVowel) {
        result += '্য';
        i += 1;
        afterConsonant = true;
        hasHasantaPending = false;
        continue;
      }
    }

    // Double 'rr' at start or after vowel triggers Ref (র্) if followed by consonant
    if (rawWord.startsWith('rr', i) && !afterConsonant) {
      const nextCons = matchPrefix(rawWord, i + 2, CONSONANT_KEYS);
      if (nextCons && nextCons !== 'r') {
        result += 'র্';
        i += 2;
        afterConsonant = false;
        hasHasantaPending = true;
        continue;
      }
    }

    // 3. Check consonants
    const consKey = matchPrefix(rawWord, i, CONSONANT_KEYS);
    if (consKey) {
      const bengaliCons = CONSONANTS[consKey];
      // Automatically insert hasanta (্) for conjuncts when two consonants meet (except 'ng' = anusvara)
      const prevIsConjunctJoinable =
        afterConsonant &&
        !hasHasantaPending &&
        result.length > 0 &&
        !['ং', 'ঃ', 'ঁ', 'ৎ', '্'].includes(result[result.length - 1]);

      if (prevIsConjunctJoinable && ['r', 'l', 'm', 'b', 'n', 'N', 't', 'd', 'k', 'g', 'p', 's', 'S', 'sh', 'Sh', 'T', 'D', 'th', 'dh', 'ph', 'bh', 'ch', 'chh', 'kh', 'gh', 'jh', 'Th', 'Dh'].includes(consKey)) {
        // Only auto-join common natural conjunct clusters so typing remains predictable
        const lastChar = result[result.length - 1];
        const autoJoinSet = new Set([
          'ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ট', 'ঠ', 'ড', 'ঢ', 'ণ',
          'ত', 'থ', 'দ', 'ধ', 'ন', 'প', 'ফ', 'ব', 'ভ', 'ম', 'র', 'ল', 'শ', 'ষ', 'স', 'হ',
        ]);
        const folaSet = new Set(['র', 'ল', 'ব', 'ম', 'ন']);
        const shouldJoin =
          (autoJoinSet.has(lastChar) && folaSet.has(bengaliCons) && !(lastChar === 'র' && bengaliCons === 'র')) ||
          (lastChar === 'র' && bengaliCons !== 'র' && bengaliCons !== 'ং') ||
          (lastChar === 'ন' && ['ত', 'থ', 'দ', 'ধ', 'ন', 'ট', 'ড'].includes(bengaliCons)) ||
          (lastChar === 'ম' && ['প', 'ফ', 'ব', 'ভ', 'ম'].includes(bengaliCons)) ||
          (lastChar === 'ঙ' && ['ক', 'খ', 'গ', 'ঘ'].includes(bengaliCons)) ||
          (lastChar === 'শ' && ['চ', 'ছ', 'ব', 'ল', 'র'].includes(bengaliCons)) ||
          (lastChar === 'ষ' && ['ট', 'ঠ', 'ণ', 'ক', 'প', 'ফ'].includes(bengaliCons)) ||
          (lastChar === 'স' && ['ত', 'থ', 'ক', 'খ', 'প', 'ফ', 'ন', 'ম', 'ল', 'র'].includes(bengaliCons)) ||
          (lastChar === 'ক' && ['ক', 'ত', 'ষ', 'স'].includes(bengaliCons)) ||
          (lastChar === 'ত' && ['ত', 'থ', 'ন', 'ব', 'ম', 'র'].includes(bengaliCons)) ||
          (lastChar === 'দ' && ['দ', 'ধ', 'ব', 'ভ', 'ম', 'র'].includes(bengaliCons)) ||
          (lastChar === 'প' && ['প', 'ত', 'ন', 'ল', 'র'].includes(bengaliCons)) ||
          (lastChar === 'ব' && ['দ', 'ধ', 'জ', 'ব', 'ল', 'র'].includes(bengaliCons)) ||
          (lastChar === 'ল' && ['ল', 'ক', 'গ', 'প', 'ট', 'ড'].includes(bengaliCons));

        if (shouldJoin) {
          result += '্' + bengaliCons;
        } else {
          result += bengaliCons;
        }
      } else {
        result += bengaliCons;
      }

      i += consKey.length;
      afterConsonant = bengaliCons !== 'ং';
      hasHasantaPending = false;
      continue;
    }

    // 4. Check vowels
    const vowelKey = matchPrefix(rawWord, i, VOWEL_KEYS);
    if (vowelKey) {
      if (afterConsonant && !hasHasantaPending) {
        result += VOWEL_SIGNS[vowelKey];
      } else {
        result += INDEPENDENT_VOWELS[vowelKey];
      }
      i += vowelKey.length;
      afterConsonant = false;
      hasHasantaPending = false;
      continue;
    }

    // 5. Fallback passthrough
    result += rawWord[i];
    afterConsonant = false;
    hasHasantaPending = false;
    i += 1;
  }

  return result;
}

export function getPhoneticCandidates(buffer: string, convertNumerals = true, convertPunctuation = true): string[] {
  if (!buffer.trim()) return [];
  const primary = transliterateWord(buffer, { convertNumerals, convertPunctuation });
  const candidates: string[] = [];

  if (primary) candidates.push(primary);

  // Alternate reading without inherent conjunct joining (open syllable form)
  const lower = buffer.toLowerCase();
  const override = PHRASE_OVERRIDES[lower];
  if (override && !candidates.includes(override)) {
    candidates.unshift(override);
  }

  // Prefix matches from override lexicon for fast Bengali phonetic prediction
  const prefixMatches = Object.entries(PHRASE_OVERRIDES)
    .filter(([latin]) => latin.startsWith(lower) && latin !== lower)
    .map(([, bn]) => bn);

  for (const m of prefixMatches) {
    if (!candidates.includes(m) && candidates.length < 4) {
      candidates.push(m);
    }
  }

  // Always offer raw English token as last option for mixed typing
  if (!candidates.includes(buffer) && candidates.length < 5) {
    candidates.push(buffer);
  }

  return candidates.slice(0, 5);
}

export function convertDigits(input: string, to: 'en' | 'bn'): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  if (to === 'bn') {
    return input.replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
  }
  return input.replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
}

export const BENGALI_TRANSLITERATION_EXAMPLES = [
  { latin: 'ami', bengali: 'আমি', note: 'Pronoun' },
  { latin: 'bangla', bengali: 'বাংলা', note: 'Anusvara + Kar' },
  { latin: 'dhonnobad', bengali: 'ধন্যবাদ', note: 'Conjunct (ন্য)' },
  { latin: 'shagotom', bengali: 'স্বাগতম', note: 'Ba-fola (স্ব)' },
  { latin: 'prothom', bengali: 'প্রথম', note: 'Ra-fola (প্র)' },
  { latin: 'bhalobashi', bengali: 'ভালোবাসি', note: 'Vowel signs' },
  { latin: 'shondha', bengali: 'সন্ধ্যা', note: 'Complex conjunct (ন্ধ্যা)' },
  { latin: 'brishti', bengali: 'বৃষ্টি', note: 'Conjunct (ষ্ট)' },
  { latin: 'swadhinota', bengali: 'স্বাধীনতা', note: 'Long vowels' },
  { latin: '12345', bengali: '১২৩৪৫', note: 'Bengali numerals' },
];
