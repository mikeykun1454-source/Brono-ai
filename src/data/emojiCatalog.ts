export interface EmojiEntry {
  char: string;
  name: string;
  category: 'Smileys' | 'Gestures' | 'Hearts' | 'Nature' | 'Objects' | 'Symbols';
  keywords: string[];
}

export const EMOJI_CATEGORIES: EmojiEntry['category'][] = [
  'Smileys',
  'Gestures',
  'Hearts',
  'Nature',
  'Objects',
  'Symbols',
];

export const EMOJI_CATALOG: EmojiEntry[] = [
  // Smileys
  { char: '😀', name: 'grinning face', category: 'Smileys', keywords: ['happy', 'smile'] },
  { char: '😄', name: 'smiling eyes', category: 'Smileys', keywords: ['joy', 'laugh'] },
  { char: '😁', name: 'beaming face', category: 'Smileys', keywords: ['grin', 'happy'] },
  { char: '😂', name: 'joy tears', category: 'Smileys', keywords: ['laugh', 'funny', 'lol'] },
  { char: '🥹', name: 'holding back tears', category: 'Smileys', keywords: ['touched', 'cute'] },
  { char: '😊', name: 'warm smile', category: 'Smileys', keywords: ['blush', 'kind'] },
  { char: '😇', name: 'halo smile', category: 'Smileys', keywords: ['angel', 'innocent'] },
  { char: '🥰', name: 'smiling with hearts', category: 'Smileys', keywords: ['love', 'adore'] },
  { char: '😍', name: 'heart eyes', category: 'Smileys', keywords: ['love', 'crush'] },
  { char: '🤩', name: 'star struck', category: 'Smileys', keywords: ['wow', 'amazed'] },
  { char: '😎', name: 'sunglasses', category: 'Smileys', keywords: ['cool', 'chill'] },
  { char: '🤔', name: 'thinking face', category: 'Smileys', keywords: ['hmm', 'wonder'] },
  { char: '🤗', name: 'hugging face', category: 'Smileys', keywords: ['hug', 'warm'] },
  { char: '😌', name: 'relieved face', category: 'Smileys', keywords: ['calm', 'peace'] },
  { char: '😴', name: 'sleeping face', category: 'Smileys', keywords: ['sleep', 'night'] },
  { char: '🥳', name: 'partying face', category: 'Smileys', keywords: ['celebrate', 'birthday'] },
  { char: '😢', name: 'crying face', category: 'Smileys', keywords: ['sad', 'tear'] },
  { char: '🔥', name: 'fire', category: 'Smileys', keywords: ['lit', 'hot', 'awesome'] },
  { char: '✨', name: 'sparkles', category: 'Smileys', keywords: ['shine', 'clean'] },
  { char: '💯', name: 'hundred', category: 'Smileys', keywords: ['perfect', '100'] },
  // Gestures
  { char: '👍', name: 'thumbs up', category: 'Gestures', keywords: ['ok', 'yes', 'good'] },
  { char: '👎', name: 'thumbs down', category: 'Gestures', keywords: ['no', 'bad'] },
  { char: '👏', name: 'clapping hands', category: 'Gestures', keywords: ['bravo', 'applause'] },
  { char: '🙌', name: 'raising hands', category: 'Gestures', keywords: ['yay', 'celebrate'] },
  { char: '🙏', name: 'folded hands', category: 'Gestures', keywords: ['please', 'thanks', 'namaste'] },
  { char: '🤝', name: 'handshake', category: 'Gestures', keywords: ['deal', 'agree'] },
  { char: '✌️', name: 'peace hand', category: 'Gestures', keywords: ['victory', 'peace'] },
  { char: '🤞', name: 'crossed fingers', category: 'Gestures', keywords: ['luck', 'hope'] },
  { char: '🫶', name: 'heart hands', category: 'Gestures', keywords: ['love', 'care'] },
  { char: '👋', name: 'waving hand', category: 'Gestures', keywords: ['hi', 'bye', 'hello'] },
  { char: '💪', name: 'flexed bicep', category: 'Gestures', keywords: ['strong', 'power'] },
  { char: '👌', name: 'ok hand', category: 'Gestures', keywords: ['nice', 'perfect'] },
  // Hearts
  { char: '❤️', name: 'red heart', category: 'Hearts', keywords: ['love'] },
  { char: '💜', name: 'purple heart', category: 'Hearts', keywords: ['love', 'violet', 'keynova'] },
  { char: '💙', name: 'blue heart', category: 'Hearts', keywords: ['trust', 'calm'] },
  { char: '🤍', name: 'white heart', category: 'Hearts', keywords: ['pure', 'clean'] },
  { char: '🖤', name: 'black heart', category: 'Hearts', keywords: ['dark', 'amoled'] },
  { char: '🩷', name: 'pink heart', category: 'Hearts', keywords: ['cute', 'pastel'] },
  { char: '💖', name: 'sparkling heart', category: 'Hearts', keywords: ['love', 'bright'] },
  { char: '💞', name: 'revolving hearts', category: 'Hearts', keywords: ['love'] },
  // Nature
  { char: '🌙', name: 'crescent moon', category: 'Nature', keywords: ['night', 'dark'] },
  { char: '☀️', name: 'sun', category: 'Nature', keywords: ['day', 'morning'] },
  { char: '🌧️', name: 'rain cloud', category: 'Nature', keywords: ['rain', 'brishti'] },
  { char: '🌸', name: 'cherry blossom', category: 'Nature', keywords: ['flower', 'spring'] },
  { char: '🌹', name: 'rose', category: 'Nature', keywords: ['flower', 'love'] },
  { char: '🌿', name: 'herb leaf', category: 'Nature', keywords: ['nature', 'fresh'] },
  { char: '🌊', name: 'water wave', category: 'Nature', keywords: ['ocean', 'calm'] },
  { char: '⭐', name: 'star', category: 'Nature', keywords: ['favorite', 'night'] },
  // Objects
  { char: '⌨️', name: 'keyboard', category: 'Objects', keywords: ['type', 'keynova'] },
  { char: '📱', name: 'smartphone', category: 'Objects', keywords: ['android', 'phone'] },
  { char: '☕', name: 'coffee', category: 'Objects', keywords: ['tea', 'cha', 'morning'] },
  { char: '🎧', name: 'headphones', category: 'Objects', keywords: ['music', 'audio'] },
  { char: '📷', name: 'camera', category: 'Objects', keywords: ['photo'] },
  { char: '💡', name: 'light bulb', category: 'Objects', keywords: ['idea', 'smart'] },
  { char: '🔒', name: 'lock', category: 'Objects', keywords: ['privacy', 'secure'] },
  { char: '📌', name: 'pushpin', category: 'Objects', keywords: ['pin', 'clipboard'] },
  { char: '🎵', name: 'music note', category: 'Objects', keywords: ['song', 'gaan'] },
  { char: '📝', name: 'memo', category: 'Objects', keywords: ['note', 'write'] },
  // Symbols
  { char: '✅', name: 'check mark', category: 'Symbols', keywords: ['done', 'yes'] },
  { char: '⚡', name: 'lightning', category: 'Symbols', keywords: ['fast', 'speed'] },
  { char: '🎯', name: 'target', category: 'Symbols', keywords: ['goal', 'focus'] },
  { char: '🚀', name: 'rocket', category: 'Symbols', keywords: ['launch', 'fast'] },
  { char: '🛡️', name: 'shield', category: 'Symbols', keywords: ['privacy', 'safe'] },
  { char: '∞', name: 'infinity', category: 'Symbols', keywords: ['math', 'endless'] },
];

export const KAOMOJI_LIST = [
  { text: '(づ｡◕‿‿◕｡)づ', label: 'Warm Hug' },
  { text: '(◕‿◕✿)', label: 'Gentle Smile' },
  { text: '¯\\_(ツ)_/¯', label: 'Shrug' },
  { text: '(╯°□°)╯︵ ┻━┻', label: 'Table Flip' },
  { text: '(ノ´∀`)ノ', label: 'Wave' },
  { text: '(•̀ᴗ•́)و ̑̑', label: 'Motivated' },
  { text: '(｡•́︿•̀｡)', label: 'Sad' },
  { text: 'ʕ•ᴥ•ʔ', label: 'Bear' },
  { text: '(¬‿¬)', label: 'Smirk' },
  { text: '(づ￣ ³￣)づ', label: 'Sending Love' },
  { text: '(☞ﾟヮﾟ)☞', label: 'Finger Guns' },
  { text: '(っ˘ω˘ς )', label: 'Peaceful' },
];

export const SYMBOLS_LIST = [
  '—', '–', '…', '·', '•', '°', '±', '×', '÷', '≈', '≠', '≤', '≥', '∞', '√', 'π',
  '∑', '∆', '€', '£', '¥', '₹', '৳', '$', '¢', '©', '®', '™', '§', '¶', '†', '‡',
  '←', '↑', '→', '↓', '↔', '↗', '↘', '↩', '★', '☆', '◆', '◇', '■', '□', '▲', '△',
  '✓', '✕', '♪', '♫', '।', '॥',
];

export const TEXT_ART_LIST = [
  {
    name: 'Keynova Banner',
    art: '╔══════════════╗\n║   KEYNOVA    ║\n╚══════════════╝',
  },
  {
    name: 'Quiet Divider',
    art: '───── ✦ ─────',
  },
  {
    name: 'Bengali Greeting',
    art: '✿ শুভ সকাল ✿\nসবাইকে আন্তরিক শুভেচ্ছা',
  },
  {
    name: 'Minimal Heart Frame',
    art: '┌── ♡ ──┐\n│ Hello │\n└── ♡ ──┘',
  },
];

export const STICKER_PACK = [
  { id: 'st-1', label: 'ধন্যবাদ', sub: 'Thank you', bg: '#2E1065', fg: '#F5F3FF' },
  { id: 'st-2', label: 'শুভ সকাল', sub: 'Good morning', bg: '#172554', fg: '#EFF6FF' },
  { id: 'st-3', label: 'ভালো থেকো', sub: 'Take care', bg: '#4C0519', fg: '#FFF1F2' },
  { id: 'st-4', label: 'On My Way', sub: 'Quick status', bg: '#18181B', fg: '#E4E4E7' },
  { id: 'st-5', label: 'All Good', sub: 'Confirmed', bg: '#064E3B', fg: '#ECFDF5' },
  { id: 'st-6', label: 'KEYNOVA', sub: 'Smart typing', bg: '#3B0764', fg: '#E9D5FF' },
];
