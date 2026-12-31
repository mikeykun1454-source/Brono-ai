export const BORNO_ANDROID_SINGLE_FILE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>BORNO AI — Write Naturally. Type Intelligently.</title>
<style>
  :root {
    --bg: #0B0B0F;
    --surface: #14141A;
    --surface-2: #1E1E26;
    --border: rgba(255,255,255,0.09);
    --text: #F5F5F7;
    --muted: #A1A1AA;
    --accent: #3B82F6;
    --accent-text: #FFFFFF;
    --ok: #34D399;
    --danger: #F87171;
  }
  html.light {
    --bg: #F4F5F8;
    --surface: #FFFFFF;
    --surface-2: #EAECEF;
    --border: rgba(15,23,42,0.1);
    --text: #111827;
    --muted: #52525B;
    --accent: #2563EB;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { background: var(--bg); color: var(--text); font-family: "Noto Sans Bengali", system-ui, -apple-system, sans-serif; padding-bottom: 68px; line-height: 1.45; overflow-x: hidden; }
  .topbar { position: sticky; top: 0; z-index: 30; height: 54px; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; background: color-mix(in srgb, var(--bg) 90%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border); }
  .icon-btn { width: 40px; height: 40px; border: 0; border-radius: 12px; background: transparent; color: var(--text); font-size: 19px; cursor: pointer; }
  .top-title { font-size: 15px; font-weight: 700; }
  .backdrop { position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,0.6); display: none; }
  .backdrop.open { display: block; }
  .drawer { position: fixed; inset: 0 auto 0 0; width: 272px; max-width: 84vw; z-index: 51; background: var(--surface); border-right: 1px solid var(--border); transform: translateX(-100%); transition: transform 0.2s ease; display: flex; flex-direction: column; }
  .drawer.open { transform: translateX(0); }
  .drawer-head { padding: 18px 16px; border-bottom: 1px solid var(--border); }
  .drawer-head h2 { font-size: 17px; font-weight: 800; }
  .drawer-head p { font-size: 11px; color: var(--accent); margin-top: 2px; }
  .drawer-list { flex: 1; overflow-y: auto; padding: 10px; display: grid; gap: 3px; align-content: start; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 12px; border: 0; background: transparent; color: var(--muted); font-size: 13.5px; text-align: left; cursor: pointer; }
  .nav-item.active { background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text); font-weight: 600; }
  .bottom-nav { position: fixed; inset: auto 0 0 0; z-index: 30; height: 60px; display: grid; grid-template-columns: repeat(5, 1fr); background: color-mix(in srgb, var(--surface) 95%, transparent); backdrop-filter: blur(14px); border-top: 1px solid var(--border); }
  .b-tab { border: 0; background: transparent; color: var(--muted); font-size: 10px; font-weight: 600; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; }
  .b-tab .i { font-size: 17px; line-height: 1; }
  .b-tab.active { color: var(--accent); }
  main { max-width: 720px; margin: 0 auto; padding: 14px; display: grid; gap: 12px; }
  .screen { display: none; gap: 12px; }
  .screen.active { display: grid; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px; }
  h1 { font-size: 20px; font-weight: 700; margin-top: 3px; }
  h3 { font-size: 14px; font-weight: 700; margin-bottom: 6px; }
  .kicker { font-size: 11px; color: var(--accent); font-weight: 600; }
  .muted { font-size: 12px; color: var(--muted); }
  .btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
  .btn { min-height: 40px; padding: 0 13px; border-radius: 11px; border: 1px solid var(--border); background: var(--surface-2); color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer; }
  .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-text); }
  .btn.danger { background: rgba(248,113,113,0.12); border-color: rgba(248,113,113,0.35); color: var(--danger); }
  .btn.sm { min-height: 32px; padding: 0 10px; font-size: 12px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .tile { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px; text-align: left; color: var(--text); cursor: pointer; }
  .tile .lbl { font-size: 11px; color: var(--muted); }
  .tile .val { font-size: 18px; font-weight: 700; margin-top: 3px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 13px; }
  .row:last-child { border-bottom: 0; padding-bottom: 0; }
  .row small { display: block; color: var(--muted); font-size: 11.5px; }
  .switch { position: relative; width: 46px; height: 26px; flex-shrink: 0; border-radius: 99px; background: var(--surface-2); border: 1px solid var(--border); cursor: pointer; }
  .switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.16s; }
  .switch.on { background: var(--accent); border-color: var(--accent); }
  .switch.on::after { transform: translateX(20px); }
  input[type="text"], textarea, select { width: 100%; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 11px; padding: 10px 12px; font-size: 13.5px; font-family: inherit; outline: none; }
  input[type="range"] { width: 100%; accent-color: var(--accent); margin-top: 5px; }
  input[type="color"] { width: 38px; height: 28px; border: 0; background: transparent; cursor: pointer; }
  .color-row { display: flex; align-items: center; justify-content: space-between; background: var(--surface-2); border-radius: 10px; padding: 7px 10px; font-size: 12px; }
  .seg { display: flex; gap: 4px; background: var(--surface-2); padding: 4px; border-radius: 11px; overflow-x: auto; }
  .seg button { flex: 1; min-height: 32px; border: 0; border-radius: 8px; background: transparent; color: var(--muted); font-size: 12px; font-weight: 600; padding: 0 9px; white-space: nowrap; cursor: pointer; }
  .seg button.active { background: var(--accent); color: #fff; }
  .status { font-family: monospace; font-size: 12px; color: var(--ok); margin-top: 8px; }
  .theme-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
  .theme-card.active { border-color: var(--accent); }
  .theme-mini { height: 68px; padding: 7px; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; }
  .theme-mini .r { display: flex; gap: 3px; }
  .theme-mini span { height: 13px; flex: 1; border-radius: 3px; }
  .theme-body { padding: 9px 11px; display: grid; gap: 6px; }
  .kb-shell { border-radius: 15px; border: 1px solid var(--border); overflow: hidden; padding: 5px; display: grid; gap: 5px; user-select: none; }
  .kb-bar { display: flex; align-items: center; gap: 6px; padding: 4px 6px; border-radius: 9px; overflow-x: auto; min-height: 36px; }
  .kb-sug { border: 0; background: transparent; font-size: 12.5px; font-weight: 600; padding: 4px 8px; border-radius: 7px; white-space: nowrap; cursor: pointer; }
  .kb-row { display: flex; width: 100%; }
  .kb-key { flex: 1; min-width: 0; border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-weight: 600; cursor: pointer; font-family: inherit; }
  .kb-key:active { transform: scale(0.94); }
  .note-ok { border-radius: 12px; padding: 10px 12px; font-size: 12px; background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.3); color: var(--ok); }
  .chip { background: var(--surface-2); border: 1px solid var(--border); color: var(--text); border-radius: 9px; padding: 6px 10px; font-size: 12px; cursor: pointer; }
  .toast { position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%); z-index: 60; background: #18181B; color: #FAFAFA; border: 1px solid rgba(59,130,246,0.45); padding: 9px 14px; border-radius: 11px; font-size: 12px; font-weight: 600; display: none; max-width: 90vw; text-align: center; }
  .toast.show { display: block; }
  .emoji-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .emoji-btn { height: 38px; border-radius: 9px; border: 1px solid var(--border); background: var(--surface-2); font-size: 20px; cursor: pointer; }
</style>
</head>
<body>
<header class="topbar">
  <button class="icon-btn" onclick="toggleDrawer(true)">☰</button>
  <div class="top-title" id="topTitle">BORNO AI</div>
  <button class="icon-btn" onclick="toggleAppTheme()" id="themeBtn">☀</button>
</header>

<div class="backdrop" id="backdrop" onclick="toggleDrawer(false)"></div>
<aside class="drawer" id="drawer">
  <div class="drawer-head">
    <h2>BORNO AI</h2>
    <p>Write Naturally. Type Intelligently.</p>
  </div>
  <div class="drawer-list" id="drawerList"></div>
</aside>

<main>
  <section class="screen active" id="screen-home">
    <div class="card">
      <div class="kicker">Write Naturally. Type Intelligently.</div>
      <h1>BORNO AI Keyboard</h1>
      <p class="muted" style="margin-top:4px;">Offline-first Banglish-to-Bangla Android system keyboard with Gboard-level customization synced straight to DataStore.</p>
      <div class="status" id="imeStatus">Checking IME status…</div>
      <div class="btn-row">
        <button class="btn" onclick="openImeSettings()">Enable Keyboard</button>
        <button class="btn primary" onclick="openPicker()">Select BORNO AI</button>
      </div>
    </div>
    <div class="grid-2">
      <button class="tile" onclick="go('themes')"><div class="lbl">Active Theme</div><div class="val" id="hThemeCount">11</div><div class="lbl" id="hThemeName">Dark Graphite</div></button>
      <button class="tile" onclick="go('languages')"><div class="lbl">Language</div><div class="val" id="hLangShort">AI BN</div><div class="lbl" id="hLangName">Banglish Hybrid</div></button>
      <button class="tile" onclick="go('dictionary')"><div class="lbl">Dictionary &amp; Learned</div><div class="val" id="hDictCount">0</div><div class="lbl">Local SQLite</div></button>
      <button class="tile" onclick="go('privacy')"><div class="lbl">Privacy Shield</div><div class="val" id="hPriv">Offline</div><div class="lbl">Password protected</div></button>
    </div>
    <div class="card">
      <h3>Live Preview</h3>
      <input type="text" id="homeInput" value="vlo amk tmr onk mone pore" oninput="renderKeyboards()" style="margin-bottom:8px;" />
      <div id="homeKbMount"></div>
    </div>
  </section>

  <section class="screen" id="screen-themes">
    <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
      <div><h3 style="margin:0;">Theme Gallery</h3><p class="muted">11 themes apply immediately to the real keyboard.</p></div>
      <button class="btn primary sm" onclick="go('customizer')">Customize</button>
    </div>
    <div class="grid-2" id="themeGrid"></div>
  </section>

  <section class="screen" id="screen-customizer">
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;">Customize Studio</h3>
        <button class="btn primary sm" onclick="savePreset()">Save Theme</button>
      </div>
      <input type="text" id="cName" placeholder="Theme Name" style="margin-bottom:8px;" />
      <div id="custKbMount"></div>
    </div>
    <div class="card">
      <h3>Colors &amp; Surface</h3>
      <div class="grid-2">
        <label class="color-row"><span>Keyboard Bg</span><input type="color" id="cKbBg" oninput="syncCust()" /></label>
        <label class="color-row"><span>Key Bg</span><input type="color" id="cKeyBg" oninput="syncCust()" /></label>
        <label class="color-row"><span>Special Key</span><input type="color" id="cSpecBg" oninput="syncCust()" /></label>
        <label class="color-row"><span>Key Text</span><input type="color" id="cKeyText" oninput="syncCust()" /></label>
        <label class="color-row"><span>Accent</span><input type="color" id="cAccent" oninput="syncCust()" /></label>
        <label class="color-row"><span>Suggestion Bg</span><input type="color" id="cSugBg" oninput="syncCust()" /></label>
      </div>
    </div>
    <div class="card">
      <h3>Key Geometry &amp; Position</h3>
      <label class="muted">Keyboard Height: <b id="lH">268</b> dp<input type="range" id="rH" min="210" max="360" step="4" oninput="setNum('keyboardHeight', this.value)" /></label>
      <label class="muted" style="display:block;margin-top:8px;">Key Radius: <b id="lR">10</b> px<input type="range" id="rR" min="0" max="22" oninput="setThemeNum('keyRadius', this.value)" /></label>
      <label class="muted" style="display:block;margin-top:8px;">Key Spacing: <b id="lS">5</b> px<input type="range" id="rS" min="2" max="12" oninput="setNum('keySpacing', this.value)" /></label>
      <label class="muted" style="display:block;margin-top:8px;">Key Transparency: <b id="lT">100</b>%<input type="range" id="rT" min="25" max="100" oninput="setThemeNum('keyTransparency', this.value)" /></label>
      <label class="muted" style="display:block;margin-top:8px;">Font Size: <b id="lF">15</b> px<input type="range" id="rF" min="12" max="21" oninput="setNum('keyFontSize', this.value)" /></label>
      <label class="muted" style="display:block;margin-top:8px;">Bottom Padding: <b id="lB">6</b> px<input type="range" id="rB" min="0" max="28" oninput="setNum('bottomPadding', this.value)" /></label>
      <div class="seg" style="margin-top:10px;" id="oneHandSeg">
        <button onclick="setHand('off')">Off</button>
        <button onclick="setHand('left')">Left</button>
        <button onclick="setHand('right')">Right</button>
        <button onclick="setHand('floating')">Float</button>
      </div>
    </div>
  </section>

  <section class="screen" id="screen-languages">
    <div class="card"><h3>Active Mode</h3><div id="langList" style="display:grid;gap:8px;"></div></div>
    <div class="card">
      <h3>Banglish Lab</h3>
      <input type="text" id="phIn" value="vlo amk tmr onk mone pore" oninput="renderLab()" />
      <div id="phOut" style="margin-top:8px;padding:12px;border-radius:11px;background:var(--bg);border:1px solid var(--border);font-size:18px;"></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
        <button class="chip" onclick="setLab('ami vlo asi')">ami vlo asi</button>
        <button class="chip" onclick="setLab('tmi kmn acho')">tmi kmn acho</button>
        <button class="chip" onclick="setLab('ami tmk onk vlobasi')">ami tmk onk vlobasi</button>
        <button class="chip" onclick="setLab('ajk amr mon valo nei')">ajk amr mon valo nei</button>
      </div>
    </div>
  </section>

  <section class="screen" id="screen-dictionary">
    <div class="card">
      <h3>Add Custom Word</h3>
      <div style="display:flex;gap:6px;margin-bottom:6px;">
        <input type="text" id="dWord" placeholder="বাংলা or English word" />
        <button class="btn primary" onclick="addWord()">Add</button>
      </div>
      <input type="text" id="dTrig" placeholder="Banglish trigger (optional, e.g. tmr)" />
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h3 style="margin:0;">Dictionary &amp; Learned</h3>
        <button class="btn danger sm" onclick="clearDict()">Clear</button>
      </div>
      <div id="dictList"></div>
    </div>
  </section>

  <section class="screen" id="screen-emoji">
    <div class="card"><h3>Mood Emojis</h3><div class="emoji-grid" id="emojiGrid"></div></div>
  </section>

  <section class="screen" id="screen-clipboard">
    <div class="card">
      <h3>Clipboard &amp; Shortcuts</h3>
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <input type="text" id="clipIn" placeholder="Add saved clip…" />
        <button class="btn primary sm" onclick="addClip()">Save</button>
      </div>
      <div id="clipList"></div>
    </div>
  </section>

  <section class="screen" id="screen-settings">
    <div class="card"><h3>Typing, Sound &amp; Haptics</h3><div id="settingsList"></div>
      <label class="muted" style="display:block;margin-top:8px;">Vibration: <b id="lVib">14</b> ms<input type="range" id="rVib" min="5" max="45" oninput="setNum('vibrationStrengthMs', this.value)" /></label>
    </div>
  </section>

  <section class="screen" id="screen-privacy">
    <div class="note-ok">Local-first typing works completely offline. Password fields disable learning, clipboard, and AI automatically.</div>
    <div class="card"><h3>Privacy Controls</h3><div id="privacyList"></div></div>
    <div class="card">
      <h3>Voice Typing Microphone</h3>
      <button class="btn primary" style="width:100%;" onclick="requestMic()">Grant Microphone Access</button>
    </div>
    <div class="card">
      <button class="btn danger" style="width:100%;" onclick="resetAll()">Clear Learning &amp; Reset Data</button>
    </div>
  </section>
</main>

<nav class="bottom-nav">
  <button class="b-tab active" data-t="home" onclick="go('home')"><span class="i">⌂</span>Home</button>
  <button class="b-tab" data-t="themes" onclick="go('themes')"><span class="i">🎨</span>Themes</button>
  <button class="b-tab" data-t="customizer" onclick="go('customizer')"><span class="i">🎛</span>Style</button>
  <button class="b-tab" data-t="languages" onclick="go('languages')"><span class="i">🌐</span>Bangla</button>
  <button class="b-tab" data-t="settings" onclick="go('settings')"><span class="i">⚙</span>Settings</button>
</nav>
<div class="toast" id="toast"></div>

<script>
const THEMES = [
  { id:'dark-graphite', name:'Dark Graphite', keyboardBg:'#121216', keyBg:'#23232B', keySpecialBg:'#191920', keyText:'#F5F5F7', accentColor:'#3B82F6', accentText:'#FFFFFF', suggestionBg:'#16161C', keyRadius:10, keyTransparency:100 },
  { id:'pure-black', name:'Pure Black', keyboardBg:'#050506', keyBg:'#17171B', keySpecialBg:'#0F0F12', keyText:'#FAFAFA', accentColor:'#2563EB', accentText:'#FFFFFF', suggestionBg:'#0B0B0E', keyRadius:9, keyTransparency:100 },
  { id:'amoled-black', name:'AMOLED Black', keyboardBg:'#000000', keyBg:'#0E0E11', keySpecialBg:'#070709', keyText:'#FFFFFF', accentColor:'#0EA5E9', accentText:'#FFFFFF', suggestionBg:'#050507', keyRadius:8, keyTransparency:100 },
  { id:'midnight-blue', name:'Midnight Blue', keyboardBg:'#0B1220', keyBg:'#172338', keySpecialBg:'#101A2C', keyText:'#EFF6FF', accentColor:'#3B82F6', accentText:'#FFFFFF', suggestionBg:'#0E1729', keyRadius:10, keyTransparency:100 },
  { id:'minimal-white', name:'Minimal White', keyboardBg:'#E6E9EE', keyBg:'#FFFFFF', keySpecialBg:'#D3D8E0', keyText:'#111827', accentColor:'#2563EB', accentText:'#FFFFFF', suggestionBg:'#ECEFF3', keyRadius:9, keyTransparency:100 },
  { id:'light-gray', name:'Light Gray', keyboardBg:'#D9DDE3', keyBg:'#F8F9FB', keySpecialBg:'#C5CBD4', keyText:'#18181B', accentColor:'#0F766E', accentText:'#FFFFFF', suggestionBg:'#DFE3EA', keyRadius:8, keyTransparency:100 },
  { id:'ocean-blue', name:'Ocean Blue', keyboardBg:'#091A26', keyBg:'#122C3E', keySpecialBg:'#0D2130', keyText:'#E0F2FE', accentColor:'#06B6D4', accentText:'#082F49', suggestionBg:'#0B1F2E', keyRadius:11, keyTransparency:96 },
  { id:'purple-studio', name:'Purple', keyboardBg:'#130E1E', keyBg:'#231A36', keySpecialBg:'#191229', keyText:'#F5F3FF', accentColor:'#7C3AED', accentText:'#FFFFFF', suggestionBg:'#171124', keyRadius:11, keyTransparency:96 },
  { id:'rose-velvet', name:'Rose', keyboardBg:'#1C1116', keyBg:'#2F1D25', keySpecialBg:'#23151B', keyText:'#FFF1F2', accentColor:'#E11D48', accentText:'#FFFFFF', suggestionBg:'#21141A', keyRadius:13, keyTransparency:96 },
  { id:'custom-gradient', name:'Custom Gradient', keyboardBg:'#101828', keyBg:'#1E293B', keySpecialBg:'#0F172A', keyText:'#F8FAFC', accentColor:'#14B8A6', accentText:'#042F2E', suggestionBg:'#0F172A', keyRadius:11, keyTransparency:86 },
  { id:'transparent-glass', name:'Transparent Glass', keyboardBg:'#10121A', keyBg:'#2B3042', keySpecialBg:'#1B1F2D', keyText:'#F8FAFC', accentColor:'#60A5FA', accentText:'#0B1220', suggestionBg:'#131620', keyRadius:12, keyTransparency:72 },
];
const NAV = [['home','⌂','Home'],['themes','🎨','Themes'],['customizer','🎛','Customize'],['languages','🌐','Languages'],['dictionary','📖','Dictionary'],['emoji','😊','Emoji'],['clipboard','📋','Clipboard'],['settings','⚙','Settings'],['privacy','🛡','Privacy']];
const LANGS = { 'banglish-hybrid':['Banglish AI','AI BN'], 'bn-phonetic':['বাংলা Phonetic','অ→ক'], 'bn-direct':['বাংলা Direct','বাংলা'], 'en':['English','EN'] };
const PHRASES = [
  [/^ami\\s+(vlo|valo|vhalo|bhalo)\\s+(asi|aci|achi)$/i,'আমি ভালো আছি।'],
  [/^(tmi|tumi)\\s+(kmn|kemon)\\s+(aco|aso|acho)$/i,'তুমি কেমন আছো?'],
  [/^ami\\s+(tmk|tomake)\\s+(onk|onek|khub)\\s+(vlobasi|valobasi|bhalobasi)$/i,'আমি তোমাকে অনেক ভালোবাসি।'],
  [/^(ajk|ajke|aj)\\s+(amr|amar)\\s+mon\\s+(vlo|valo|bhalo)\\s+(nei|nai)$/i,'আজকে আমার মন ভালো নেই।'],
  [/^(vlo|valo|bhalo)\\s+(amk|amake)\\s+(tmr|tomar)\\s+(onk|onek)\\s+mone\\s+pore$/i,'ভালো, আমাকে তোমার অনেক মনে পড়ে।'],
];
const WORD_MAP = { ami:'আমি', amk:'আমাকে', amake:'আমাকে', amr:'আমার', amar:'আমার', tmi:'তুমি', tumi:'তুমি', tmk:'তোমাকে', tomake:'তোমাকে', tmr:'তোমার', tomar:'তোমার', vlo:'ভালো', valo:'ভালো', vhalo:'ভালো', bhalo:'ভালো', vlobasi:'ভালোবাসি', valobasi:'ভালোবাসি', onk:'অনেক', onek:'অনেক', khub:'খুব', kmn:'কেমন', kemon:'কেমন', asi:'আছি', aci:'আছি', achi:'আছি', acho:'আছো', bujci:'বুঝছি', bujhteci:'বুঝতেছি', krbo:'করবো', krtaci:'করতেছি', jani:'জানি', keno:'কেন', ajk:'আজকে', kalke:'কালকে', mon:'মন', mone:'মনে', pore:'পড়ে', nei:'নেই', nai:'নাই', dhonnobad:'ধন্যবাদ', khusi:'খুশি', miss:'মিস', bangla:'বাংলা' };
const EMOJIS = ['😊','❤️','🥰','🥹','😂','😍','😔','🥺','💔','👍','🙏','🫶','🔥','✨','💯','🌙','😴','☀️','🌸','☕','🌧️','🎉','👏','💪','💜','💙','🤍','🎧'];

const DEF = {
  appTheme:'dark', language:'banglish-hybrid', activeThemeId:'dark-graphite', customThemes:[], overrides:{},
  keyboardHeight:268, keySpacing:5, keyFontSize:15, bottomPadding:6, oneHandedMode:'off',
  showNumberRow:true, doubleSpacePeriod:true, nextWordPrediction:true, keySoundEnabled:true, vibrationEnabled:true, vibrationStrengthMs:14,
  incognitoMode:false, passwordProtection:true, personalizedLearning:true, aiConsentAccepted:false,
  dictionary:[{word:'বর্ণ AI',trigger:'bornoai'},{word:'বাংলাদেশ',trigger:'bd'},{word:'ধন্যবাদ',trigger:'dhonnobad'}],
  clipboard:[{text:'ভালো, আমাকে তোমার অনেক মনে পড়ে।'},{text:'আজকে আমার মন ভালো নেই।'}],
};
let st = load();
function load() { try { return { ...DEF, ...JSON.parse(localStorage.getItem('borno_android_v1')||'{}') }; } catch { return JSON.parse(JSON.stringify(DEF)); } }
function allThemes() { return [...THEMES, ...st.customThemes]; }
function activeTheme() { const base = allThemes().find(t => t.id === st.activeThemeId) || THEMES[0]; return { ...base, ...st.overrides }; }
function saveSync() {
  try { localStorage.setItem('borno_android_v1', JSON.stringify(st)); } catch {}
  if (window.BornoBridge?.syncPreferences) {
    try {
      window.BornoBridge.syncPreferences(JSON.stringify({ ...st, theme: activeTheme() }));
    } catch {}
  }
}
function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function jsArg(s) { return esc(JSON.stringify(String(s))); }
function toast(m) { const el=document.getElementById('toast'); el.textContent=m; el.classList.add('show'); clearTimeout(window._t); window._t=setTimeout(()=>el.classList.remove('show'),2400); }
function conv(txt) {
  const t = txt.trim();
  for (const [re, out] of PHRASES) if (re.test(t)) return out;
  return txt.split(/(\\s+)/).map(p => /\\s+/.test(p) ? p : (WORD_MAP[p.toLowerCase()] || p)).join('');
}
function openImeSettings() { window.BornoBridge?.openImeSettings?.(); }
function openPicker() { window.BornoBridge?.openInputMethodPicker?.(); }
function requestMic() { window.BornoBridge?.requestMicrophonePermission?.(); }
function toggleDrawer(o) { document.getElementById('drawer').classList.toggle('open', o); document.getElementById('backdrop').classList.toggle('open', o); }
function toggleAppTheme() { st.appTheme = st.appTheme === 'light' ? 'dark' : 'light'; saveSync(); render(); }
function go(s) {
  document.querySelectorAll('.screen').forEach(e=>e.classList.remove('active'));
  document.getElementById('screen-'+s).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.id===s));
  document.querySelectorAll('.b-tab').forEach(b=>b.classList.toggle('active', b.dataset.t===s));
  document.getElementById('topTitle').textContent = s==='home'?'BORNO AI':(NAV.find(n=>n[0]===s)?.[2]||'BORNO AI');
  toggleDrawer(false); render(); window.scrollTo(0,0);
}
function setNum(k,v) { st[k]=Number(v); saveSync(); render(); }
function setThemeNum(k,v) { st.overrides[k]=Number(v); saveSync(); render(); }
function setHand(m) { st.oneHandedMode=m; saveSync(); render(); }
function tog(k) { st[k]=!st[k]; saveSync(); render(); }
function syncCust() {
  st.overrides.keyboardBg = document.getElementById('cKbBg').value;
  st.overrides.keyBg = document.getElementById('cKeyBg').value;
  st.overrides.keySpecialBg = document.getElementById('cSpecBg').value;
  st.overrides.keyText = document.getElementById('cKeyText').value;
  st.overrides.accentColor = document.getElementById('cAccent').value;
  st.overrides.suggestionBg = document.getElementById('cSugBg').value;
  saveSync(); renderKeyboards();
}
function savePreset() {
  const th = { ...activeTheme(), id:'custom-'+Date.now(), name:document.getElementById('cName').value.trim()||'My Theme' };
  st.customThemes.push(th); st.activeThemeId=th.id; st.overrides={}; saveSync(); render(); toast('Saved "'+th.name+'"');
}
function applyTheme(id) { st.activeThemeId=id; st.overrides={}; saveSync(); render(); toast('Theme applied'); }
function setLang(l) { st.language=l; saveSync(); render(); }
function setLab(t) { document.getElementById('phIn').value=t; renderLab(); }
function renderLab() { document.getElementById('phOut').textContent = conv(document.getElementById('phIn').value||''); }
function addWord() {
  const w=document.getElementById('dWord').value.trim(); if(!w) return;
  st.dictionary.unshift({ word:w, trigger:document.getElementById('dTrig').value.trim() });
  document.getElementById('dWord').value=''; document.getElementById('dTrig').value=''; saveSync(); render(); toast('Saved word');
}
function clearDict() { st.dictionary=[]; saveSync(); render(); }
function addClip() {
  const v=document.getElementById('clipIn').value.trim(); if(!v) return;
  st.clipboard.unshift({ text:v }); document.getElementById('clipIn').value=''; saveSync(); render();
}
function copyVal(v) {
  try { const ta=document.createElement('textarea'); ta.value=v; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch {}
  toast('Copied '+v);
}
function resetAll() { localStorage.removeItem('borno_android_v1'); st=JSON.parse(JSON.stringify(DEF)); saveSync(); render(); toast('Reset complete'); }
function sw(title, desc, on, key) { return \`<div class="row"><div><b>\${title}</b>\${desc?'<small>'+desc+'</small>':''}</div><button class="switch \${on?'on':''}" onclick="tog('\${key}')"></button></div>\`; }
function kbHtml(val, th) {
  const out = conv(val||'');
  const g = st.keySpacing+'px', r = (th.keyRadius??10)+'px';
  const rows = [['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l'],['z','x','c','v','b','n','m']];
  return \`<div class="kb-shell" style="background:\${th.keyboardBg};gap:\${g};padding-bottom:\${st.bottomPadding}px;">
    <div class="kb-bar" style="background:\${th.suggestionBg};color:\${th.keyText};"><span class="kb-sug" style="color:\${th.accentColor}">\${esc(out||'Type Banglish…')}</span></div>
    \${rows.map((row,i)=>\`<div class="kb-row" style="gap:\${g};\${i===1?'padding:0 12px;':''}">\${row.map(k=>\`<button class="kb-key" style="height:36px;background:\${th.keyBg};color:\${th.keyText};border-radius:\${r};font-size:\${st.keyFontSize}px;opacity:\${(th.keyTransparency||100)/100}" onclick="document.getElementById('homeInput').value+=\${jsArg(k)};renderKeyboards()">\${k}</button>\`).join('')}</div>\`).join('')}
    <div class="kb-row" style="gap:\${g}"><button class="kb-key" style="flex:1.3;height:36px;background:\${th.keySpecialBg};color:\${th.keyText};border-radius:\${r}">?123</button><button class="kb-key" style="flex:3.8;height:36px;background:\${th.keyBg};color:\${th.keyText};border-radius:\${r}" onclick="document.getElementById('homeInput').value+=' ';renderKeyboards()">\${LANGS[st.language][0]}</button><button class="kb-key" style="flex:1.3;height:36px;background:\${th.accentColor};color:\${th.accentText};border-radius:\${r}">↵</button></div>
  </div>\`;
}
function renderKeyboards() {
  const th = activeTheme(), v = document.getElementById('homeInput')?.value||'';
  const m1 = document.getElementById('homeKbMount'); if(m1) m1.innerHTML = kbHtml(v, th);
  const m2 = document.getElementById('custKbMount'); if(m2) m2.innerHTML = kbHtml(v, th);
}
function render() {
  document.documentElement.classList.toggle('light', st.appTheme==='light');
  document.getElementById('themeBtn').textContent = st.appTheme==='light'?'☾':'☀';
  try {
    if (window.BornoBridge?.getImeStatus) {
      const s = JSON.parse(window.BornoBridge.getImeStatus());
      document.getElementById('imeStatus').textContent = 'Enabled: '+(s.enabled?'YES':'NO')+' · Default: '+(s.selected?'YES':'NO');
    } else document.getElementById('imeStatus').textContent = 'Ready · Local DataStore';
  } catch {}
  const th = activeTheme();
  document.getElementById('hThemeCount').textContent = allThemes().length;
  document.getElementById('hThemeName').textContent = th.name;
  document.getElementById('hLangShort').textContent = LANGS[st.language][1];
  document.getElementById('hLangName').textContent = LANGS[st.language][0];
  document.getElementById('hDictCount').textContent = st.dictionary.length;
  document.getElementById('hPriv').textContent = st.incognitoMode?'Incognito':'Offline';
  document.getElementById('themeGrid').innerHTML = allThemes().map(t => \`<div class="theme-card \${t.id===st.activeThemeId?'active':''}"><div class="theme-mini" style="background:\${t.keyboardBg}"><div class="r"><span style="background:\${t.keyBg}"></span><span style="background:\${t.keyBg}"></span><span style="background:\${t.keyBg}"></span></div><div class="r"><span style="background:\${t.keyBg};flex:3"></span><span style="background:\${t.accentColor}"></span></div></div><div class="theme-body"><b style="font-size:12.5px">\${esc(t.name)}</b><button class="btn \${t.id===st.activeThemeId?'primary':''} sm" onclick="applyTheme(\${jsArg(t.id)})">\${t.id===st.activeThemeId?'Active':'Apply'}</button></div></div>\`).join('');
  document.getElementById('cKbBg').value = th.keyboardBg;
  document.getElementById('cKeyBg').value = th.keyBg;
  document.getElementById('cSpecBg').value = th.keySpecialBg;
  document.getElementById('cKeyText').value = th.keyText;
  document.getElementById('cAccent').value = th.accentColor;
  document.getElementById('cSugBg').value = th.suggestionBg;
  document.getElementById('lH').textContent = st.keyboardHeight; document.getElementById('rH').value = st.keyboardHeight;
  document.getElementById('lR').textContent = th.keyRadius??10; document.getElementById('rR').value = th.keyRadius??10;
  document.getElementById('lS').textContent = st.keySpacing; document.getElementById('rS').value = st.keySpacing;
  document.getElementById('lT').textContent = th.keyTransparency??100; document.getElementById('rT').value = th.keyTransparency??100;
  document.getElementById('lF').textContent = st.keyFontSize; document.getElementById('rF').value = st.keyFontSize;
  document.getElementById('lB').textContent = st.bottomPadding; document.getElementById('rB').value = st.bottomPadding;
  document.querySelectorAll('#oneHandSeg button').forEach(b=>b.classList.toggle('active', b.textContent.toLowerCase()===(st.oneHandedMode==='floating'?'float':st.oneHandedMode)));
  document.getElementById('langList').innerHTML = Object.entries(LANGS).map(([k,v])=>\`<button class="tile" style="border-color:\${st.language===k?'var(--accent)':'var(--border)'}" onclick="setLang('\${k}')"><div style="display:flex;justify-content:space-between"><b>\${v[0]}</b><span style="color:var(--accent);font-size:12px">\${st.language===k?'Active':v[1]}</span></div></button>\`).join('');
  document.getElementById('dictList').innerHTML = st.dictionary.map((d,i)=>\`<div class="row"><span><b>\${esc(d.word)}</b> \${d.trigger?'<small>'+esc(d.trigger)+'</small>':''}</span><button class="btn danger sm" onclick="st.dictionary.splice(\${i},1);saveSync();render()">✕</button></div>\`).join('') || '<p class="muted">No saved words.</p>';
  document.getElementById('emojiGrid').innerHTML = EMOJIS.map(e=>\`<button class="emoji-btn" onclick="copyVal(\${jsArg(e)})">\${e}</button>\`).join('');
  document.getElementById('clipList').innerHTML = st.clipboard.map((c,i)=>\`<div class="row"><span>\${esc(c.text)}</span><div style="display:flex;gap:4px"><button class="btn sm" onclick="copyVal(\${jsArg(c.text)})">Copy</button><button class="btn danger sm" onclick="st.clipboard.splice(\${i},1);saveSync();render()">✕</button></div></div>\`).join('') || '<p class="muted">Empty</p>';
  document.getElementById('settingsList').innerHTML = sw('Number Row','Pin 1–0 / ১–০',st.showNumberRow,'showNumberRow') + sw('Double-Space Full Stop','Bengali dari or period',st.doubleSpacePeriod,'doubleSpacePeriod') + sw('Next-Word Prediction','',st.nextWordPrediction,'nextWordPrediction') + sw('Keypress Sound','',st.keySoundEnabled,'keySoundEnabled') + sw('Keypress Vibration','',st.vibrationEnabled,'vibrationEnabled');
  document.getElementById('lVib').textContent = st.vibrationStrengthMs; document.getElementById('rVib').value = st.vibrationStrengthMs;
  document.getElementById('privacyList').innerHTML = sw('Incognito Mode','Pause learning & clipboard',st.incognitoMode,'incognitoMode') + sw('Password Field Shield','Always pause on passwords',st.passwordProtection,'passwordProtection') + sw('Personal Learning','Adapt to your Banglish choices',st.personalizedLearning,'personalizedLearning') + sw('Optional Gemini AI Consent','Opt-in context assistance only',st.aiConsentAccepted,'aiConsentAccepted');
  renderLab(); renderKeyboards();
}
document.getElementById('drawerList').innerHTML = NAV.map(n=>\`<button class="nav-item \${n[0]==='home'?'active':''}" data-id="\${n[0]}" onclick="go('\${n[0]}')"><span>\${n[1]}</span>\${n[2]}</button>\`).join('');
saveSync(); render();
</script>
</body>
</html>
`;
