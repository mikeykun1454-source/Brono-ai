import { BornoLanguage, DictionaryEntry, LearnedPreference } from '../types/borno';

export interface BanglishSuggestion {
  text: string;
  source: 'learned' | 'dictionary' | 'context' | 'phonetic' | 'fuzzy' | 'shortcut' | 'english';
  score: number;
  isSentence?: boolean;
}

// Broad scalable Banglish lexicon supporting informal spellings, abbreviations, and variants
const RAW_BANGLISH_ENTRIES: Array<[string[], string[], number]> = [
  [['ami', 'amii', 'aamii', 'am1'], ['আমি'], 100],
  [['amk', 'amke', 'amake', 'amakee', 'amakey'], ['আমাকে'], 96],
  [['amr', 'amar', 'amaar', 'amarr'], ['আমার'], 98],
  [['amra', 'amraa', 'aamra'], ['আমরা'], 90],
  [['amdr', 'amader', 'amder'], ['আমাদের'], 86],
  [['tmi', 'tumi', 'tumii', 'tuumi'], ['তুমি'], 99],
  [['tmk', 'tmke', 'tomake', 'tomakey'], ['তোমাকে'], 97],
  [['tmr', 'tmar', 'tomar', 'tomaar'], ['তোমার', 'তোমরা'], 97],
  [['tomra', 'tmra'], ['তোমরা'], 84],
  [['apni', 'apnii', 'apne'], ['আপনি'], 92],
  [['apnr', 'apnar', 'apnaer'], ['আপনার'], 88],
  [['apnk', 'apnake'], ['আপনাকে'], 85],
  [['se', 'she', 'shey'], ['সে'], 88],
  [['tr', 'tar', 'taar'], ['তার'], 86],
  [['tke', 'take', 'taake'], ['তাকে'], 83],
  [['tara', 'taara'], ['তারা'], 82],
  [['tader', 'tdr'], ['তাদের'], 80],
  [['vlo', 'valo', 'vhalo', 'bhalo', 'valoo', 'blho', 'vloo'], ['ভালো'], 100],
  [['vlobasi', 'valobasi', 'bhalobasi', 'vlobashi', 'valobashi', 'bhalobashi', 'vhalobashi'], ['ভালোবাসি'], 98],
  [['vlobasa', 'valobasa', 'bhalobasa', 'vlobasha', 'valobasha', 'bhalobasha'], ['ভালোবাসা'], 93],
  [['onk', 'onek', 'onekk', 'onekta'], ['অনেক'], 96],
  [['khub', 'khubb', 'kub', 'khuv'], ['খুব'], 94],
  [['kmn', 'kemon', 'kemun', 'kmnn'], ['কেমন'], 98],
  [['aci', 'asi', 'achi', 'achhi', 'achii', 'acii'], ['আছি'], 96],
  [['aco', 'aso', 'acho', 'achho', 'achoo'], ['আছো'], 95],
  [['acen', 'asen', 'achen', 'achhen'], ['আছেন'], 91],
  [['ache', 'ase', 'asee', 'acche'], ['আছে'], 93],
  [['bujci', 'bujhci', 'bujchi', 'bujhchi', 'bujhsi', 'bujsi'], ['বুঝছি'], 92],
  [['bujhteci', 'bujhtesi', 'bujhtechi', 'bujtesi', 'bujtechhi', 'bujhte'], ['বুঝতেছি', 'বুঝতে'], 91],
  [['bujhi', 'bujhina', 'bujina'], ['বুঝি', 'বুঝি না'], 86],
  [['bujhso', 'bujso', 'bujhcho', 'bujcho'], ['বুঝছো'], 86],
  [['krbo', 'korbo', 'korboo', 'krboo'], ['করবো'], 95],
  [['krtaci', 'kortasi', 'kortaci', 'kortechi', 'kortesi', 'krtesi'], ['করতেছি'], 93],
  [['krci', 'korchi', 'korsi', 'krchi', 'krsi'], ['করছি'], 93],
  [['kro', 'koro', 'koroo'], ['করো'], 92],
  [['kren', 'koren'], ['করেন'], 85],
  [['kre', 'kore', 'koree'], ['করে'], 90],
  [['korte', 'krte'], ['করতে'], 91],
  [['korar', 'krar'], ['করার'], 84],
  [['jani', 'janii', 'jaani'], ['জানি'], 95],
  [['janina', 'jninna', 'janna'], ['জানি না'], 92],
  [['jano', 'janoo'], ['জানো'], 88],
  [['jnte', 'jante'], ['জানতে'], 86],
  [['kno', 'keno', 'kenoo'], ['কেন'], 95],
  [['ki', 'kii'], ['কি', 'কী'], 97],
  [['kotha', 'ktha', 'kothaa'], ['কথা'], 94],
  [['kothay', 'kthay', 'kothai', 'koi'], ['কোথায়'], 92],
  [['ajk', 'ajke', 'aajk', 'aajke', 'aj', 'aaj'], ['আজকে', 'আজ'], 96],
  [['kalke', 'klke', 'kal', 'kaal'], ['কালকে', 'কাল'], 93],
  [['ekhn', 'ekhon', 'akhn', 'akhon', 'ekhnii'], ['এখন'], 95],
  [['tkn', 'tokhn', 'tokhon'], ['তখন'], 86],
  [['shomoy', 'somoy', 'smy'], ['সময়'], 88],
  [['mon', 'monn'], ['মন'], 95],
  [['mone', 'mney'], ['মনে'], 94],
  [['pore', 'porse', 'porche'], ['পড়ে', 'পড়ছে'], 90],
  [['nei', 'nai', 'naai', 'ni'], ['নেই', 'নাই'], 95],
  [['na', 'naa'], ['না'], 96],
  [['hae', 'ha', 'hy', 'haa', 'humm', 'hmm', 'hm'], ['হ্যাঁ', 'হুম'], 93],
  [['tai', 'taai'], ['তাই'], 90],
  [['kintu', 'kntu'], ['কিন্তু'], 91],
  [['ar', 'aar', 'aro'], ['আর', 'আরো'], 92],
  [['o', 'ebong', 'r'], ['এবং', 'আর'], 84],
  [['ekta', 'akta', 'ekti'], ['একটা', 'একটি'], 92],
  [['onekta', 'onkt'], ['অনেকটা'], 82],
  [['khusi', 'khushi', 'khushii'], ['খুশি'], 93],
  [['kharap', 'khrap', 'khrp', 'krap'], ['খারাপ'], 92],
  [['kosto', 'koshto', 'ksto'], ['কষ্ট'], 92],
  [['dukho', 'dukkho', 'dukhu'], ['দুঃখ'], 88],
  [['miss', 'mis'], ['মিস'], 92],
  [['kori', 'krii'], ['করি'], 93],
  [['kortei', 'krtai'], ['করতেই'], 80],
  [['bolte', 'blte'], ['বলতে'], 91],
  [['bolchi', 'blci', 'bolsi', 'blsi'], ['বলছি'], 91],
  [['bolbo', 'blbo'], ['বলবো'], 90],
  [['bolo', 'blo', 'bll'], ['বলো'], 92],
  [['boli', 'bli'], ['বলি'], 88],
  [['chai', 'cai', 'chaai'], ['চাই'], 94],
  [['chao', 'cao'], ['চাও'], 89],
  [['dekhte', 'dkhte', 'dhte'], ['দেখতে'], 92],
  [['dekhbo', 'dkhbo'], ['দেখবো'], 88],
  [['dekhci', 'dkhci', 'dekhsi', 'dekhi'], ['দেখছি', 'দেখি'], 89],
  [['deko', 'dekho', 'dkho'], ['দেখো'], 90],
  [['jabo', 'jbo', 'jaabo'], ['যাবো'], 93],
  [['jacci', 'jachi', 'jassi', 'jaitesi', 'jataci'], ['যাচ্ছি', 'যাইতেছি'], 90],
  [['aso', 'asho', 'eso'], ['আসো', 'এসো'], 90],
  [['asbo', 'ashbo'], ['আসবো'], 90],
  [['aschi', 'ashchi', 'astesi', 'asteci'], ['আসছি', 'আসতেছি'], 89],
  [['thako', 'thko'], ['থাকো'], 88],
  [['thakbo', 'thkbo'], ['থাকবো'], 87],
  [['theko', 'thko'], ['থেকো'], 90],
  [['kaj', 'kaaj'], ['কাজ'], 92],
  [['bari', 'baari', 'basa', 'basha'], ['বাড়ি', 'বাসা'], 90],
  [['ranna', 'khabar', 'khabr'], ['রান্না', 'খাবার'], 85],
  [['khaicho', 'kheyeso', 'kheyeco', 'khaico'], ['খেয়েছো'], 92],
  [['khai', 'kheyesi', 'khaici', 'khaci'], ['খাই', 'খেয়েছি'], 88],
  [['pani', 'jol'], ['পানি', 'জল'], 89],
  [['cha', 'caa', 'coffee'], ['চা', 'কফি'], 86],
  [['ghum', 'ghumm'], ['ঘুম'], 92],
  [['ghuma', 'ghumao', 'ghumate'], ['ঘুমাও', 'ঘুমাতে'], 89],
  [['ghumaci', 'ghumacci', 'ghumaitesi'], ['ঘুমাচ্ছি'], 88],
  [['rat', 'raat', 'raate'], ['রাত', 'রাতে'], 90],
  [['sokal', 'shokal', 'shokale'], ['সকাল', 'সকালে'], 90],
  [['dupur', 'dupure'], ['দুপুর'], 84],
  [['bikal', 'bikel', 'sondha', 'shondha'], ['বিকেল', 'সন্ধ্যা'], 84],
  [['shuvo', 'suvo', 'shubho'], ['শুভ'], 92],
  [['dhonnobad', 'dhonnbad', 'tnx', 'thanks', 'thnx'], ['ধন্যবাদ'], 95],
  [['shagotom', 'swagotom', 'welcome'], ['স্বাগতম'], 90],
  [['sorry', 'sry', 'dukkhito'], ['দুঃখিত', 'সরি'], 92],
  [['bondhu', 'bndhu', 'dost', 'dosto'], ['বন্ধু', 'দোস্ত'], 91],
  [['bhai', 'vai', 'bhaiya', 'vaiya'], ['ভাই', 'ভাইয়া'], 93],
  [['apu', 'apuu', 'didi'], ['আপু', 'দিদি'], 91],
  [['ma', 'ammu', 'ammijaan'], ['মা', 'আম্মু'], 91],
  [['baba', 'abbu'], ['বাবা', 'আব্বু'], 91],
  [['bangla', 'bngla'], ['বাংলা'], 98],
  [['bangladesh', 'bd', 'bngldsh'], ['বাংলাদেশ'], 96],
  [['dhaka', 'dhk'], ['ঢাকা'], 94],
  [['chittagong', 'ctg', 'chattagram'], ['চট্টগ্রাম'], 85],
  [['sylhet', 'syl'], ['সিলেট'], 84],
  [['sundor', 'shundor', 'sndr'], ['সুন্দর'], 93],
  [['lagche', 'lagse', 'lgse', 'lgche', 'lage'], ['লাগছে', 'লাগে'], 93],
  [['lagbe', 'lgbe'], ['লাগবে'], 90],
  [['dorkar', 'drkr'], ['দরকার'], 90],
  [['thik', 'thk'], ['ঠিক'], 92],
  [['sotti', 'sotti-i', 'shotti'], ['সত্যি'], 92],
  [['mittha', 'mitha'], ['মিথ্যা'], 84],
  [['hobe', 'hbe', 'hb'], ['হবে'], 92],
  [['hoiche', 'hoise', 'hyche', 'hoese'], ['হয়েছে'], 91],
  [['hoy', 'hy'], ['হয়'], 88],
  [['holo', 'hlo'], ['হলো'], 88],
  [['parbo', 'prbo'], ['পারবো'], 91],
  [['parina', 'prina', 'parci'], ['পারি না', 'পারছি'], 89],
  [['shuno', 'suno', 'shun'], ['শোনো'], 90],
  [['de', 'dao', 'daw'], ['দাও'], 90],
  [['ne', 'nao', 'naw'], ['নাও'], 89],
  [['dibo', 'diboo'], ['দিবো'], 89],
  [['nibo', 'niboo'], ['নিবো'], 88],
  [['pathao', 'patha'], ['পাঠাও'], 88],
  [['pathaci', 'pathachi', 'pathai'], ['পাঠাচ্ছি', 'পাঠাই'], 85],
  [['phone', 'call', 'kl'], ['ফোন', 'কল'], 88],
  [['msg', 'message', 'massage'], ['মেসেজ'], 88],
  [['photo', 'pic', 'chobi'], ['ছবি'], 89],
  [['gaan', 'gan', 'song'], ['গান'], 87],
  [['boi', 'book'], ['বই'], 85],
  [['porashona', 'pora'], ['পড়াশোনা', 'পড়া'], 85],
  [['office', 'ofc'], ['অফিস'], 88],
  [['taka', 'tk', 'poysha'], ['টাকা'], 90],
  [['brishti', 'bristi', 'brst'], ['বৃষ্টি'], 92],
  [['hawa', 'batash'], ['হাওয়া', 'বাতাস'], 84],
  [['borno', 'bornoai'], ['বর্ণ'], 92],
  [['assalamu', 'salam', 'slm'], ['আসসালামু আলাইকুম', 'সালাম'], 94],
  [['alaikum', 'walikum'], ['আলাইকুম', 'ওয়ালাইকুম'], 90],
  [['allah', 'khoda'], ['আল্লাহ'], 92],
  [['hafez', 'hafiz'], ['হাফেজ'], 88],
  [['inshallah', 'inshaallah'], ['ইনশাআল্লাহ'], 91],
  [['alhamdulillah', 'alham'], ['আলহামদুলিল্লাহ'], 90],
  [['mashallah', 'mashaallah'], ['মাশাআল্লাহ'], 90],
  [['namaj', 'namaz'], ['নামাজ'], 90],
  [['dua', 'doa'], ['দোয়া'], 90],
  [['nomoshkar', 'nmoskar'], ['নমস্কার'], 88],
  [['biday', 'bye', 'tata'], ['বিদায়', 'বাই'], 86],
  [['kirokom', 'kirkom'], ['কিরকম'], 85],
  [['ekdom', 'ekdm'], ['একদম'], 89],
  [['oboshshoi', 'obossoi', 'obssy'], ['অবশ্যই'], 89],
  [['hoyto', 'hyto'], ['হয়তো'], 86],
  [['proti', 'protidin'], ['প্রতিদিন'], 85],
  [['shob', 'sob', 'sobai', 'shobai'], ['সব', 'সবাই'], 91],
  [['kisu', 'kichu', 'kcu'], ['কিছু'], 92],
  [['kono', 'kn'], ['কোনো'], 90],
  [['ja', 'jaa', 'jeta'], ['যা', 'যেটা'], 86],
  [['ebar', 'ebr'], ['এবার'], 85],
  [['arekta', 'arkta'], ['আরেকটা'], 86],
  [['aro', 'aroo'], ['আরো'], 88],
  [['beshi', 'besi', 'bshi'], ['বেশি'], 92],
  [['kom', 'komm'], ['কম'], 88],
  [['boro', 'bro'], ['বড়'], 88],
  [['choto', 'chto', 'soto'], ['ছোট'], 88],
  [['notun', 'ntn'], ['নতুন'], 89],
  [['purono', 'purano'], ['পুরোনো'], 85],
  [['shohoj', 'sohoj'], ['সহজ'], 86],
  [['kothin', 'kthin'], ['কঠিন'], 86],
  [['joldi', 'taratari', 'fast'], ['তাড়াতাড়ি', 'জলদি'], 90],
  [['aste', 'aaste'], ['আস্তে'], 86],
  [['kache', 'kase'], ['কাছে'], 89],
  [['dure', 'duree'], ['দূরে'], 86],
  [['sathe', 'shathe', 'sate'], ['সাথে'], 92],
  [['chara', 'sara'], ['ছাড়া'], 88],
  [['jonno', 'jnno', 'jonyo'], ['জন্য'], 92],
  [['karon', 'krn'], ['কারণ'], 89],
  [['mane', 'mne'], ['মানে'], 89],
  [['shesh', 'sesh', 'ses'], ['শেষ'], 89],
  [['shuru', 'suru'], ['শুরু'], 89],
  [['khobor', 'khbr'], ['খবর'], 91],
  [['bepar', 'byapar'], ['ব্যাপার'], 86],
  [['somossa', 'shomossa', 'smsa'], ['সমস্যা'], 89],
  [['chinta', 'cinta'], ['চিন্তা'], 88],
  [['bissash', 'bishash'], ['বিশ্বাস'], 87],
  [['asha', 'aasha'], ['আশা'], 87],
  [['shopno', 'sopno'], ['স্বপ্ন'], 87],
  [['golpo', 'glpo'], ['গল্প'], 86],
  [['chithi', 'cithi'], ['চিঠি'], 84],
  [['hashi', 'hasi'], ['হাসি'], 89],
  [['kanna', 'kna'], ['কান্না'], 86],
  [['rag', 'raag'], ['রাগ'], 89],
  [['ovi', 'oviman', 'obhiman'], ['অভিমান'], 88],
  [['ador', 'adrr'], ['আদর'], 86],
  [['jibon', 'jbn'], ['জীবন'], 89],
  [['prithibi', 'prthibi'], ['পৃথিবী'], 84],
  [['desh', 'des'], ['দেশ'], 89],
  [['manush', 'manus'], ['মানুষ'], 90],
  [['meye', 'mey'], ['মেয়ে'], 87],
  [['chele', 'cele'], ['ছেলে'], 87],
  [['choto', 'baccha', 'baby'], ['বাচ্চা'], 85],
  [['thikana', 'address', 'addr'], ['ঠিকানা'], 86],
  [['bazar', 'bajar'], ['বাজার'], 85],
  [['doctor', 'daktar'], ['ডাক্তার'], 85],
  [['school', 'iskul'], ['স্কুল'], 84],
  [['college', 'clg'], ['কলেজ'], 84],
  [['varsity', 'university'], ['ভার্সিটি'], 84],
  [['exam', 'porikkha'], ['পরীক্ষা'], 87],
  [['chuti', 'cuti'], ['ছুটি'], 86],
  [['din', 'dinn'], ['দিন'], 89],
  [['bochor', 'bocr'], ['বছর'], 87],
  [['mash', 'mas'], ['মাস'], 86],
  [['soptaho', 'sopta'], ['সপ্তাহ'], 84],
  [['biday', 'shuvo ratri'], ['শুভ রাত্রি'], 88],
];

// Trie node for fast O(L) prefix matching
interface TrieNode {
  children: Map<string, TrieNode>;
  outputs: Array<{ word: string; score: number }>;
}

const trieRoot: TrieNode = { children: new Map(), outputs: [] };
const variantMap = new Map<string, Array<{ word: string; score: number }>>();
const allKeys: string[] = [];

function insertTrie(key: string, word: string, score: number) {
  let node = trieRoot;
  for (const ch of key) {
    let next = node.children.get(ch);
    if (!next) {
      next = { children: new Map(), outputs: [] };
      node.children.set(ch, next);
    }
    node = next;
  }
  if (!node.outputs.some((o) => o.word === word)) {
    node.outputs.push({ word, score });
  }
}

for (const [keys, words, baseScore] of RAW_BANGLISH_ENTRIES) {
  for (const k of keys) {
    const lk = k.toLowerCase();
    if (!variantMap.has(lk)) {
      variantMap.set(lk, []);
      allKeys.push(lk);
    }
    const bucket = variantMap.get(lk)!;
    words.forEach((w, idx) => {
      const s = baseScore - idx * 4;
      if (!bucket.some((b) => b.word === w)) bucket.push({ word: w, score: s });
      insertTrie(lk, w, s);
    });
  }
}

// Contextual phrase rules & next-word bigrams
const PHRASE_RULES: Array<{ pattern: RegExp; result: string; alternates?: string[]; emoji?: string[] }> = [
  { pattern: /^ami\s+(vlo|valo|vhalo|bhalo)\s+(asi|aci|achi)$/i, result: 'আমি ভালো আছি।', emoji: ['😊', '👍', '✨'] },
  { pattern: /^(tmi|tumi)\s+(kmn|kemon)\s+(aco|aso|acho)$/i, result: 'তুমি কেমন আছো?', emoji: ['😊', '💬'] },
  { pattern: /^ami\s+(tmk|tomake)\s+(onk|onek|khub)\s+(vlobasi|valobasi|bhalobasi|vlobashi|valobashi)$/i, result: 'আমি তোমাকে অনেক ভালোবাসি।', emoji: ['❤️', '🥰', '🫶'] },
  { pattern: /^(ajk|ajke|aj)\s+(amr|amar)\s+mon\s+(vlo|valo|bhalo)\s+(nei|nai)$/i, result: 'আজকে আমার মন ভালো নেই।', emoji: ['😔', '🥺', '💔'] },
  { pattern: /^(vlo|valo|bhalo)\s+(amk|amake)\s+(tmr|tomar)\s+(onk|onek)\s+mone\s+pore$/i, result: 'ভালো, আমাকে তোমার অনেক মনে পড়ে।', emoji: ['🥹', '❤️', '🫶'] },
  { pattern: /^ami\s+(khub|onk|onek)\s+(khusi|khushi)$/i, result: 'আমি খুব খুশি!', emoji: ['😊', '❤️', '🥰'] },
  { pattern: /^good\s+night$/i, result: 'শুভ রাত্রি', emoji: ['🌙', '😴', '✨'] },
  { pattern: /^good\s+morning$/i, result: 'শুভ সকাল', emoji: ['☀️', '🌸', '☕'] },
];

const NEXT_WORD_MAP = new Map<string, string[]>([
  ['আমি', ['ভালো আছি', 'তোমাকে', 'এখন', 'করবো', 'জানি']],
  ['ami', ['ভালো আছি', 'তোমাকে', 'এখন', 'বুঝছি']],
  ['তুমি', ['কেমন আছো', 'কোথায়', 'এখন', 'বলো']],
  ['tumi', ['কেমন আছো', 'কোথায়', 'কি করছো']],
  ['tmi', ['কেমন আছো', 'কোথায়', 'কি করছো']],
  ['তোমাকে', ['ভালোবাসি', 'বলতে চাই', 'মিস করি', 'দেখতে চাই']],
  ['tomake', ['ভালোবাসি', 'বলতে চাই', 'মিস করি', 'দেখতে চাই']],
  ['tmk', ['ভালোবাসি', 'বলতে চাই', 'মিস করি', 'দেখতে চাই']],
  ['আমার', ['মন ভালো নেই', 'অনেক কাজ আছে', 'খুব ভালো লাগছে', 'কথা']],
  ['amar', ['মন ভালো নেই', 'অনেক কাজ আছে', 'খুব ভালো লাগছে']],
  ['amr', ['মন ভালো নেই', 'অনেক কাজ আছে', 'খুব ভালো লাগছে']],
  ['আজকে', ['আমার মন ভালো নেই', 'অনেক কাজ', 'বৃষ্টি হচ্ছে', 'দেখা হবে']],
  ['ajk', ['আমার মন ভালো নেই', 'অনেক কাজ', 'বৃষ্টি হচ্ছে']],
  ['ভালো', ['আছি', 'থেকো', 'লাগছে', 'বাসি']],
  ['অনেক', ['ভালোবাসি', 'মনে পড়ে', 'ধন্যবাদ', 'সুন্দর']],
  ['মন', ['ভালো নেই', 'খারাপ', 'চাইছে', 'বলছে']],
  ['ধন্যবাদ', ['ভাই', 'বন্ধু', 'আপনাকে', 'তোমাকে']],
]);

const EMOTION_EMOJI_RULES: Array<{ test: RegExp; emojis: string[] }> = [
  { test: /(khusi|khushi|খুশি|happy|great|awesome|darun|দারুন)/i, emojis: ['😊', '❤️', '🥰'] },
  { test: /(mon.*(nei|nai|kharap|খারাপ|নেই)|sad|kosto|কষ্ট|dukho|দুঃখ)/i, emojis: ['😔', '🥺', '💔'] },
  { test: /(miss|মিস|mone\s*pore|মনে\s*পড়ে)/i, emojis: ['🥹', '❤️', '🫶'] },
  { test: /(vlobas|valobas|bhalobas|ভালোবাস|love|ador|আদর)/i, emojis: ['❤️', '🥰', '💜'] },
  { test: /(good\s*night|shuvo\s*rat|শুভ\s*রাত্রি|ghum|ঘুম)/i, emojis: ['🌙', '😴', '✨'] },
  { test: /(good\s*morning|shuvo\s*sokal|শুভ\s*সকাল|sokal|সকাল)/i, emojis: ['☀️', '🌸', '☕'] },
  { test: /(dhonnobad|thanks|thnx|tnx|ধন্যবাদ)/i, emojis: ['🙏', '😊', '💜'] },
  { test: /(brishti|bristi|বৃষ্টি|rain)/i, emojis: ['🌧️', '☕', '🎧'] },
  { test: /(hashi|hasi|haha|lol|হাসি)/i, emojis: ['😂', '😄', '🤣'] },
  { test: /(rag|raag|রাগ|angry)/i, emojis: ['😤', '😠', '😒'] },
  { test: /(salam|assalamu|আসসালামু|dua|দোয়া)/i, emojis: ['🤲', '🌙', '✨'] },
  { test: /(fire|lit|দারুণ|সেরা)/i, emojis: ['🔥', '💯', '✨'] },
];

const ENGLISH_COMMON = [
  'the', 'and', 'hello', 'thanks', 'thank', 'you', 'good', 'morning', 'night', 'please',
  'sorry', 'welcome', 'keyboard', 'android', 'today', 'tomorrow', 'always', 'happy',
  'message', 'working', 'meeting', 'friend', 'family', 'beautiful', 'natural', 'smart',
];

const ENGLISH_TYPO_MAP: Record<string, string> = {
  teh: 'the', adn: 'and', waht: 'what', thier: 'their', recieve: 'receive',
  becuase: 'because', keybaord: 'keyboard', thnaks: 'thanks', wiht: 'with',
  tommorow: 'tomorrow', freind: 'friend', langauge: 'language', mesage: 'message',
};

// Collapse repeated letters beyond 2 (e.g. "onkkkk" -> "onk", "valoooo" -> "valoo")
function normalizeRepeated(word: string): string {
  return word.toLowerCase().replace(/(.)\1{2,}/g, '$1$1').replace(/(.)\1$/g, '$1');
}

// Fast Levenshtein edit distance for fuzzy Banglish lookup
export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

// Rule-based phonetic transliteration engine (handles unfamiliar Banglish naturally)
const IV_MAP: Array<[string, string]> = [
  ['rri', 'ঋ'], ['ri', 'ঋ'], ['ee', 'ঈ'], ['oo', 'ঊ'], ['oi', 'ঐ'], ['OI', 'ঐ'],
  ['ou', 'ঔ'], ['OU', 'ঔ'], ['o', 'অ'], ['a', 'আ'], ['i', 'ই'], ['I', 'ঈ'],
  ['u', 'উ'], ['U', 'ঊ'], ['e', 'এ'], ['O', 'ও'],
];
const VS_MAP: Record<string, string> = {
  rri: 'ৃ', ri: 'ৃ', ee: 'ী', oo: 'ূ', oi: 'ৈ', OI: 'ৈ', ou: 'ৌ', OU: 'ৌ',
  o: '', a: 'া', i: 'ি', I: 'ী', u: 'ু', U: 'ূ', e: 'ে', O: 'ো',
};
const C_MAP: Array<[string, string]> = [
  ['chh', 'ছ'], ['kSh', 'ক্ষ'], ['ksh', 'ক্ষ'], ['kkh', 'ক্ষ'],
  ['jng', 'জ্ঞ'], ['jny', 'জ্ঞ'], ['Ng', 'ঙ'], ['ng', 'ং'],
  ['kh', 'খ'], ['gh', 'ঘ'], ['ch', 'চ'], ['jh', 'ঝ'],
  ['Th', 'ঠ'], ['Dh', 'ঢ'], ['th', 'থ'], ['dh', 'ধ'],
  ['ph', 'ফ'], ['bh', 'ভ'], ['vh', 'ভ'], ['sh', 'শ'], ['Sh', 'ষ'],
  ['Rh', 'ঢ়'], ['rh', 'ড়'],
  ['k', 'ক'], ['g', 'গ'], ['c', 'চ'], ['j', 'জ'], ['J', 'য'],
  ['T', 'ট'], ['D', 'ড'], ['N', 'ণ'], ['t', 'ত'], ['d', 'দ'],
  ['n', 'ন'], ['p', 'প'], ['f', 'ফ'], ['b', 'ব'], ['v', 'ভ'],
  ['m', 'ম'], ['z', 'য'], ['y', 'য়'], ['Y', 'য়'], ['r', 'র'],
  ['l', 'ল'], ['S', 'শ'], ['s', 'স'], ['h', 'হ'], ['R', 'ড়'], ['w', 'ও'],
];
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function transliterateRuleBased(
  input: string,
  convertNumerals = false,
  convertPunctuation = true
): string {
  if (!input) return '';
  let out = '';
  let i = 0;
  let afterConsonant = false;
  let hasantaPending = false;

  while (i < input.length) {
    const ch = input[i];
    if (input.startsWith('t``', i)) {
      out += 'ৎ'; i += 3; afterConsonant = false; hasantaPending = false; continue;
    }
    if (input.startsWith('``', i) || ch === '\\') {
      out += '্'; i += ch === '\\' ? 1 : 2; afterConsonant = true; hasantaPending = true; continue;
    }
    if (ch === '^') {
      out += 'ঁ'; i += input.startsWith('^^', i) ? 2 : 1; afterConsonant = false; continue;
    }
    if (ch === ':') {
      out += 'ঃ'; i++; afterConsonant = false; continue;
    }
    if (convertNumerals && ch >= '0' && ch <= '9') {
      out += BN_DIGITS[Number(ch)]; i++; afterConsonant = false; continue;
    }
    if (convertPunctuation && ch === '.') {
      out += '।'; i++; afterConsonant = false; continue;
    }

    if (input.startsWith('rr', i) && !afterConsonant) {
      const nextC = C_MAP.find(([k]) => input.startsWith(k, i + 2));
      if (nextC && nextC[0] !== 'r') {
        out += 'র্'; i += 2; afterConsonant = false; hasantaPending = true; continue;
      }
    }

    const cHit = C_MAP.find(([k]) => input.startsWith(k, i));
    if (cHit) {
      const bn = cHit[1];
      if (afterConsonant && !hasantaPending && out && !'ংঃঁৎ্'.includes(out[out.length - 1]) && bn !== 'ং') {
        out += '্';
      }
      out += bn;
      i += cHit[0].length;
      afterConsonant = bn !== 'ং';
      hasantaPending = false;
      continue;
    }

    const vHit = IV_MAP.find(([k]) => input.startsWith(k, i));
    if (vHit) {
      out += afterConsonant && !hasantaPending ? (VS_MAP[vHit[0]] ?? '') : vHit[1];
      i += vHit[0].length;
      afterConsonant = false;
      hasantaPending = false;
      continue;
    }

    out += ch;
    afterConsonant = false;
    hasantaPending = false;
    i++;
  }
  return out;
}

export function lookupTriePrefix(prefix: string, limit = 5): Array<{ word: string; score: number }> {
  let node = trieRoot;
  for (const ch of prefix.toLowerCase()) {
    const next = node.children.get(ch);
    if (!next) return [];
    node = next;
  }
  const results: Array<{ word: string; score: number }> = [];
  const stack: TrieNode[] = [node];
  while (stack.length > 0 && results.length < 40) {
    const curr = stack.pop()!;
    for (const o of curr.outputs) {
      if (!results.some((r) => r.word === o.word)) results.push(o);
    }
    curr.children.forEach((child) => stack.push(child));
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function convertBanglishWord(
  word: string,
  learned: LearnedPreference[] = [],
  convertNumerals = false,
  convertPunctuation = true
): string {
  if (!word) return '';
  const lower = word.toLowerCase();
  const learnedHit = learned.find((l) => l.trigger.toLowerCase() === lower);
  if (learnedHit) return learnedHit.chosen;

  const direct = variantMap.get(lower);
  if (direct && direct.length > 0) return direct[0].word;

  const norm = normalizeRepeated(lower);
  const normHit = variantMap.get(norm);
  if (normHit && normHit.length > 0) return normHit[0].word;

  return transliterateRuleBased(word, convertNumerals, convertPunctuation);
}

export function convertBanglishSentence(
  text: string,
  learned: LearnedPreference[] = [],
  convertNumerals = false,
  convertPunctuation = true
): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  for (const rule of PHRASE_RULES) {
    if (rule.pattern.test(trimmed)) return rule.result;
  }

  return text
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part)) return part;
      const m = part.match(/^([A-Za-z0-9`'\\]+)(.*)$/);
      if (!m) return part;
      const [, core, punct] = m;
      const conv = convertBanglishWord(core, learned, convertNumerals, convertPunctuation);
      const outPunct = convertPunctuation && punct === '.' ? '।' : punct;
      return conv + outPunct;
    })
    .join('');
}

export function detectEmotionEmojis(text: string): string[] {
  const matches: string[] = [];
  for (const rule of EMOTION_EMOJI_RULES) {
    if (rule.test.test(text)) {
      for (const e of rule.emojis) {
        if (!matches.includes(e)) matches.push(e);
      }
    }
  }
  return matches.slice(0, 3);
}

export function getSmartSuggestions(params: {
  fullText: string;
  language: BornoLanguage;
  isSensitive: boolean;
  maxCount: number;
  nextWordPrediction: boolean;
  personalDictPriority: boolean;
  numeralSystem: 'en' | 'bn';
  bengaliPunctuation: boolean;
  dictionary: DictionaryEntry[];
  learned: LearnedPreference[];
  shortcuts: Array<{ trigger: string; expansion: string }>;
}): BanglishSuggestion[] {
  const {
    fullText,
    language,
    isSensitive,
    maxCount,
    nextWordPrediction,
    personalDictPriority,
    numeralSystem,
    bengaliPunctuation,
    dictionary,
    learned,
    shortcuts,
  } = params;

  if (isSensitive) return [];

  const convNum = numeralSystem === 'bn';
  const trailingSpace = /\s$/.test(fullText);
  const tokens = fullText.trim().split(/\s+/).filter(Boolean);
  const currentWord = trailingSpace ? '' : tokens[tokens.length - 1] || '';
  const prevWord = trailingSpace ? tokens[tokens.length - 1] || '' : tokens[tokens.length - 2] || '';
  const lower = currentWord.toLowerCase();

  const out: BanglishSuggestion[] = [];
  const push = (item: BanglishSuggestion) => {
    if (!item.text || out.some((x) => x.text === item.text)) return;
    out.push(item);
  };

  // Sentence-level contextual suggestion when phrase matches cleanly
  const trimmed = fullText.trim();
  if (trimmed.includes(' ') && (language === 'banglish-hybrid' || language === 'bn-phonetic')) {
    for (const rule of PHRASE_RULES) {
      if (rule.pattern.test(trimmed)) {
        push({ text: rule.result, source: 'context', score: 200, isSentence: true });
      }
    }
  }

  // Next-word prediction when cursor follows whitespace
  if (!currentWord) {
    if (!nextWordPrediction) return [];
    const ctxHits = NEXT_WORD_MAP.get(prevWord.toLowerCase()) || NEXT_WORD_MAP.get(prevWord);
    if (ctxHits) {
      ctxHits.forEach((w, idx) => push({ text: w, source: 'context', score: 120 - idx }));
    } else if (language === 'en') {
      ['Hello', 'Thanks', 'Good', 'Sure'].forEach((w, idx) =>
        push({ text: w, source: 'english', score: 80 - idx })
      );
    } else {
      ['আমি', 'তুমি', 'ধন্যবাদ', 'ভালো আছি'].forEach((w, idx) =>
        push({ text: w, source: 'context', score: 90 - idx })
      );
    }
    return out.slice(0, maxCount);
  }

  // 1. Shortcuts
  shortcuts
    .filter((s) => s.trigger.toLowerCase() === lower)
    .forEach((s) => push({ text: s.expansion, source: 'shortcut', score: 190 }));

  // 2. Personal Learned Preference
  if (personalDictPriority) {
    learned
      .filter((l) => l.trigger.toLowerCase() === lower)
      .sort((a, b) => b.count - a.count)
      .forEach((l) => push({ text: l.chosen, source: 'learned', score: 175 + Math.min(20, l.count) }));
  }

  // 3. Personal Dictionary
  dictionary
    .filter((d) => d.word.toLowerCase().startsWith(lower) || d.trigger?.toLowerCase() === lower)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 3)
    .forEach((d) =>
      push({ text: d.word, source: 'dictionary', score: (personalDictPriority ? 160 : 120) + d.frequency })
    );

  // 4. Universal Banglish lexicon + Trie + Phonetic engine
  if (language !== 'en') {
    const exact = variantMap.get(lower);
    if (exact) {
      exact.forEach((e) => push({ text: e.word, source: 'context', score: 140 + e.score * 0.2 }));
    }

    const norm = normalizeRepeated(lower);
    if (norm !== lower) {
      const normHits = variantMap.get(norm);
      if (normHits) {
        normHits.forEach((e) => push({ text: e.word, source: 'fuzzy', score: 130 + e.score * 0.2 }));
      }
    }

    // Rule-based fallback handles ANY unfamiliar Banglish word seamlessly
    const ruleOut = transliterateRuleBased(currentWord, convNum, bengaliPunctuation);
    if (ruleOut && ruleOut !== currentWord) {
      push({ text: ruleOut, source: 'phonetic', score: 118 });
    }

    // Trie prefix suggestions
    lookupTriePrefix(lower, 3).forEach((t) =>
      push({ text: t.word, source: 'context', score: 105 + t.score * 0.1 })
    );

    // Fuzzy edit-distance matching if few strong matches
    if (out.length < maxCount && lower.length >= 3) {
      for (const candidate of allKeys) {
        if (Math.abs(candidate.length - lower.length) > 1) continue;
        const dist = editDistance(lower, candidate);
        if (dist === 1) {
          const hit = variantMap.get(candidate)?.[0];
          if (hit) push({ text: hit.word, source: 'fuzzy', score: 96 });
        }
        if (out.length >= maxCount + 2) break;
      }
    }
  }

  // 5. English predictions & typo correction
  if (language === 'en' || language === 'banglish-hybrid') {
    const typo = ENGLISH_TYPO_MAP[lower];
    if (typo) push({ text: typo, source: 'english', score: 132 });
    ENGLISH_COMMON.filter((w) => w.startsWith(lower) && w !== lower)
      .slice(0, 2)
      .forEach((w) => push({ text: w, source: 'english', score: language === 'en' ? 125 : 85 }));
  }

  return out.sort((a, b) => b.score - a.score).slice(0, maxCount);
}

export function getAutoCorrection(word: string, language: BornoLanguage): string | null {
  const lower = word.toLowerCase();
  if (language === 'en') {
    return ENGLISH_TYPO_MAP[lower] || null;
  }
  return null;
}

export function getVocabularyStats() {
  return {
    variants: allKeys.length,
    concepts: RAW_BANGLISH_ENTRIES.length,
  };
}
