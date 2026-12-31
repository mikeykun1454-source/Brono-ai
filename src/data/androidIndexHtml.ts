export const ANDROID_SINGLE_FILE_HTML = `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>KEYNOVA — Smart · Beautiful · Personal</title>
<style>
  :root {
    --bg: #09090B;
    --surface: #131318;
    --surface-2: #1C1C24;
    --border: rgba(255,255,255,0.09);
    --text: #F4F4F5;
    --muted: #A1A1AA;
    --accent: #8B5CF6;
    --accent-2: #C4B5FD;
    --accent-text: #FFFFFF;
    --ok: #34D399;
    --warn: #FBBF24;
    --danger: #F87171;
    --radius: 16px;
  }
  html.light {
    --bg: #F4F4F7;
    --surface: #FFFFFF;
    --surface-2: #ECECF2;
    --border: rgba(24,24,27,0.1);
    --text: #18181B;
    --muted: #52525B;
    --accent: #7C3AED;
    --accent-2: #5B21B6;
    --accent-text: #FFFFFF;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: "Noto Sans Bengali", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    min-height: 100vh;
    padding-bottom: 72px;
    line-height: 1.45;
    overflow-x: hidden;
  }
  /* Header */
  .topbar {
    position: sticky; top: 0; z-index: 30;
    height: 54px;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 12px;
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border);
  }
  .icon-btn {
    width: 40px; height: 40px; border-radius: 12px;
    border: 0; background: transparent; color: var(--text);
    font-size: 20px; display: inline-flex; align-items: center; justify-content: center;
    cursor: pointer;
  }
  .icon-btn:active { background: var(--surface-2); }
  .top-title { font-size: 15px; font-weight: 700; letter-spacing: -0.01em; }
  /* Drawer */
  .backdrop {
    position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,0.6);
    display: none; backdrop-filter: blur(3px);
  }
  .backdrop.open { display: block; }
  .drawer {
    position: fixed; top: 0; bottom: 0; left: 0; width: 272px; max-width: 84vw; z-index: 51;
    background: var(--surface); border-right: 1px solid var(--border);
    transform: translateX(-100%); transition: transform 0.2s ease;
    display: flex; flex-direction: column;
  }
  .drawer.open { transform: translateX(0); }
  .drawer-head { padding: 18px 16px; border-bottom: 1px solid var(--border); }
  .drawer-head h2 { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; }
  .drawer-head p { font-size: 10px; letter-spacing: 0.14em; color: var(--accent-2); text-transform: uppercase; margin-top: 2px; }
  .drawer-list { flex: 1; overflow-y: auto; padding: 10px; display: grid; gap: 3px; align-content: start; }
  .nav-item {
    display: flex; align-items: center; gap: 12px;
    padding: 11px 12px; border-radius: 12px; border: 0;
    background: transparent; color: var(--muted);
    font-size: 14px; font-weight: 500; text-align: left; width: 100%; cursor: pointer;
  }
  .nav-item.active { background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text); font-weight: 600; }
  .nav-item .ico { width: 22px; text-align: center; font-size: 16px; }
  /* Bottom Nav */
  .bottom-nav {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 30;
    height: 60px; display: grid; grid-template-columns: repeat(5, 1fr);
    background: color-mix(in srgb, var(--surface) 94%, transparent);
    backdrop-filter: blur(16px); border-top: 1px solid var(--border);
  }
  .b-tab {
    border: 0; background: transparent; color: var(--muted);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    font-size: 10px; font-weight: 600; cursor: pointer;
  }
  .b-tab span.i { font-size: 17px; line-height: 1; }
  .b-tab.active { color: var(--accent); }
  /* Main Container */
  main { max-width: 720px; margin: 0 auto; padding: 14px; display: grid; gap: 12px; }
  .screen { display: none; gap: 12px; }
  .screen.active { display: grid; }
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 15px;
  }
  .kicker { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; color: var(--accent-2); text-transform: uppercase; }
  h1 { font-size: 21px; font-weight: 700; letter-spacing: -0.02em; margin-top: 4px; }
  h3 { font-size: 14px; font-weight: 700; margin-bottom: 6px; }
  p.muted { font-size: 12.5px; color: var(--muted); margin-top: 4px; }
  .btn {
    min-height: 42px; padding: 0 14px; border-radius: 12px;
    border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
    font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }
  .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-text); }
  .btn.danger { background: rgba(248,113,113,0.12); border-color: rgba(248,113,113,0.35); color: var(--danger); }
  .btn.sm { min-height: 34px; padding: 0 10px; font-size: 12px; border-radius: 10px; }
  .btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
  .status-line { font-family: monospace; font-size: 12px; color: var(--ok); margin-top: 8px; }
  /* Stats Grid */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .stat-tile { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px; text-align: left; color: var(--text); cursor: pointer; }
  .stat-tile .lbl { font-size: 11px; color: var(--muted); }
  .stat-tile .val { font-size: 18px; font-weight: 700; margin-top: 4px; }
  .stat-tile .sub { font-size: 11px; color: var(--accent-2); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* Rows & Switches */
  .row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 11px 0; border-bottom: 1px solid var(--border);
  }
  .row:last-child { border-bottom: 0; padding-bottom: 0; }
  .row-info .t { font-size: 13.5px; font-weight: 600; }
  .row-info .d { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
  .switch {
    position: relative; width: 46px; height: 26px; flex-shrink: 0;
    border-radius: 99px; background: var(--surface-2); border: 1px solid var(--border);
    cursor: pointer; transition: background 0.18s;
  }
  .switch::after {
    content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px;
    border-radius: 50%; background: #fff; transition: transform 0.18s;
  }
  .switch.on { background: var(--accent); border-color: var(--accent); }
  .switch.on::after { transform: translateX(20px); }
  /* Inputs */
  input[type="text"], input[type="password"], textarea, select {
    width: 100%; background: var(--bg); color: var(--text);
    border: 1px solid var(--border); border-radius: 12px; padding: 10px 12px;
    font-size: 13.5px; font-family: inherit; outline: none;
  }
  input[type="text"]:focus, textarea:focus, select:focus { border-color: var(--accent); }
  input[type="range"] { width: 100%; accent-color: var(--accent); margin-top: 6px; }
  input[type="color"] { width: 38px; height: 28px; border: 0; background: transparent; cursor: pointer; }
  .color-row { display: flex; align-items: center; justify-content: space-between; background: var(--surface-2); border-radius: 10px; padding: 7px 10px; font-size: 12px; }
  .seg { display: flex; gap: 4px; background: var(--surface-2); padding: 4px; border-radius: 12px; overflow-x: auto; }
  .seg button {
    flex: 1; min-height: 32px; border: 0; border-radius: 9px; background: transparent;
    color: var(--muted); font-size: 12px; font-weight: 600; white-space: nowrap; padding: 0 10px; cursor: pointer;
  }
  .seg button.active { background: var(--accent); color: #fff; }
  /* Themes */
  .theme-card { background: var(--surface); border: 1px solid var(--border); border-radius: 15px; overflow: hidden; display: flex; flex-direction: column; }
  .theme-card.active { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .theme-mini { height: 78px; padding: 8px; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; position: relative; }
  .theme-mini .mrow { display: flex; gap: 3px; }
  .theme-mini .mkey { height: 15px; flex: 1; border-radius: 4px; }
  .theme-body { padding: 10px 12px; display: grid; gap: 8px; }
  .theme-body .tn { font-size: 13px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
  .theme-body .td { font-size: 11px; color: var(--muted); }
  /* Interactive Keyboard */
  .kb-shell {
    border-radius: 16px; border: 1px solid var(--border); overflow: hidden;
    padding: 4px; display: grid; gap: 5px; user-select: none;
  }
  .kb-bar {
    display: flex; align-items: center; justify-content: space-between; gap: 6px;
    padding: 5px 6px; border-radius: 10px; min-height: 36px; overflow-x: auto;
  }
  .kb-sug { border: 0; background: transparent; font-size: 12.5px; font-weight: 600; padding: 4px 9px; border-radius: 7px; white-space: nowrap; cursor: pointer; }
  .kb-row { display: flex; width: 100%; }
  .kb-key {
    flex: 1; min-width: 0; border: 1px solid rgba(255,255,255,0.1);
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 600; cursor: pointer;
    transition: transform 0.06s; font-family: inherit;
  }
  .kb-key:active { transform: scale(0.93); }
  /* Emoji & Lists */
  .emoji-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .emoji-btn {
    height: 40px; border-radius: 10px; border: 1px solid var(--border);
    background: var(--surface-2); font-size: 20px; display: flex; align-items: center; justify-content: center; cursor: pointer;
  }
  .chip-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip {
    background: var(--surface-2); border: 1px solid var(--border);
    color: var(--text); border-radius: 9px; padding: 6px 10px; font-size: 12px; cursor: pointer;
  }
  .list-item {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
    padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 13px;
  }
  .list-item:last-child { border-bottom: 0; }
  .list-actions { display: flex; gap: 6px; flex-shrink: 0; }
  /* Toast */
  .toast {
    position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%); z-index: 60;
    background: #18181B; color: #F4F4F5; border: 1px solid rgba(139,92,246,0.45);
    padding: 9px 15px; border-radius: 12px; font-size: 12px; font-weight: 600;
    max-width: 90vw; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    display: none;
  }
  .toast.show { display: block; }
  .note-box {
    border-radius: 12px; padding: 10px 12px; font-size: 12px;
    background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.3); color: var(--ok);
  }
  .warn-box {
    border-radius: 12px; padding: 10px 12px; font-size: 12px;
    background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.3); color: var(--warn);
  }
  .sticker {
    border-radius: 14px; padding: 16px 10px; text-align: center; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;
  }
  .sticker strong { display: block; font-size: 18px; }
  .sticker span { font-size: 11px; opacity: 0.78; }
  pre.art { background: var(--bg); border: 1px solid var(--border); padding: 10px; border-radius: 10px; font-size: 11.5px; overflow-x: auto; }
  .rgb-ring { box-shadow: 0 0 0 2px #8B5CF6, inset 0 0 12px rgba(139,92,246,0.35); }
</style>
</head>
<body>

<header class="topbar">
  <button class="icon-btn" onclick="toggleDrawer(true)" aria-label="Menu">☰</button>
  <div class="top-title" id="topTitle">KEYNOVA</div>
  <button class="icon-btn" onclick="toggleAppTheme()" id="themeBtn" aria-label="Light/Dark">☀</button>
</header>

<div class="backdrop" id="backdrop" onclick="toggleDrawer(false)"></div>
<aside class="drawer" id="drawer">
  <div class="drawer-head">
    <h2>KEYNOVA</h2>
    <p>Smart • Beautiful • Personal</p>
  </div>
  <div class="drawer-list" id="drawerList"></div>
</aside>

<main>
  <!-- 1. HOME -->
  <section class="screen active" id="screen-home">
    <div class="card">
      <div class="kicker">Smart • Beautiful • Personal</div>
      <h1>KEYNOVA Studio</h1>
      <p class="muted">Offline-first Bengali &amp; English Android System Keyboard synced directly to your native keyboard service.</p>
      <div class="status-line" id="imeStatus">Checking Android IME status…</div>
      <div class="btn-row">
        <button class="btn" onclick="openImeSettings()">Enable Keyboard</button>
        <button class="btn primary" onclick="openPicker()">Select KEYNOVA</button>
      </div>
    </div>

    <div class="grid-2">
      <button class="stat-tile" onclick="go('themes')">
        <div class="lbl">Active Theme</div>
        <div class="val" id="homeThemeCount">10</div>
        <div class="sub" id="homeThemeName">Premium Purple</div>
      </button>
      <button class="stat-tile" onclick="go('languages')">
        <div class="lbl">Active Language</div>
        <div class="val" id="homeLangShort">EN/BN</div>
        <div class="sub" id="homeLangName">Mixed EN + BN</div>
      </button>
      <button class="stat-tile" onclick="go('dictionary')">
        <div class="lbl">Dictionary &amp; Shortcuts</div>
        <div class="val" id="homeDictCount">0</div>
        <div class="sub" id="homeDictSub">Offline local storage</div>
      </button>
      <button class="stat-tile" onclick="go('privacy')">
        <div class="lbl">Privacy Mode</div>
        <div class="val" id="homePrivStatus">Offline</div>
        <div class="sub">Zero keystroke upload</div>
      </button>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;">Live Preview</h3>
        <button class="btn sm" onclick="go('preview')">Full Test Pad</button>
      </div>
      <input type="text" id="homePreviewInput" value="Hello বাংলা!" style="margin-bottom:8px;" />
      <div id="homeKeyboardMount"></div>
    </div>

    <div class="card">
      <h3>Quick Settings</h3>
      <div id="homeQuickToggles"></div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;">Theme Shortcuts</h3>
        <button class="btn sm" onclick="go('themes')">View All</button>
      </div>
      <div class="grid-2" id="homeThemeShortcuts"></div>
    </div>
  </section>

  <!-- 2. KEYBOARD PREVIEW -->
  <section class="screen" id="screen-preview">
    <div class="card">
      <h3>Keyboard Test Pad</h3>
      <div class="seg" style="margin:8px 0;" id="editorModeSeg">
        <button class="active" onclick="setEditorMode('text', this)">Notes</button>
        <button onclick="setEditorMode('search', this)">Search</button>
        <button onclick="setEditorMode('password', this)">Password</button>
      </div>
      <div id="pwdNotice" class="note-box" style="display:none;margin-bottom:8px;">
        Password protection active — suggestions, learning &amp; clipboard paused.
      </div>
      <input type="text" id="previewInput" placeholder="Tap keys below to test EN / বাংলা typing…" oninput="updatePreviewStats();renderAllKeyboards();" />
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11.5px;color:var(--muted);">
        <span id="previewStats">0 chars · 0 words</span>
        <button class="btn sm" onclick="clearPreviewInput()">Clear</button>
      </div>
    </div>
    <div id="fullKeyboardMount"></div>
    <div class="card">
      <h3>Try Bengali Phonetic</h3>
      <p class="muted" style="margin-bottom:8px;">Tap any word to test instant English → বাংলা transliteration:</p>
      <div class="chip-list">
        <button class="chip" onclick="tryPhonetic('ami')">ami</button>
        <button class="chip" onclick="tryPhonetic('bangla')">bangla</button>
        <button class="chip" onclick="tryPhonetic('dhonnobad')">dhonnobad</button>
        <button class="chip" onclick="tryPhonetic('bhalobashi')">bhalobashi</button>
        <button class="chip" onclick="tryPhonetic('shagotom')">shagotom</button>
      </div>
    </div>
  </section>

  <!-- 3. THEME STORE -->
  <section class="screen" id="screen-themes">
    <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <h3 style="margin:0;">Theme Store</h3>
        <p class="muted">Changes apply immediately to your real Android keyboard too.</p>
      </div>
      <button class="btn primary sm" onclick="go('customizer')">+ Custom</button>
    </div>
    <div class="seg" id="themeFilterSeg">
      <button class="active" onclick="setThemeFilter('all', this)">All</button>
      <button onclick="setThemeFilter('dark', this)">Dark</button>
      <button onclick="setThemeFilter('glass', this)">Glass</button>
      <button onclick="setThemeFilter('light', this)">Light</button>
      <button onclick="setThemeFilter('vibrant', this)">Vibrant</button>
      <button onclick="setThemeFilter('custom', this)">Custom</button>
    </div>
    <div class="grid-2" id="themeGrid"></div>
  </section>

  <!-- 4. THEME CUSTOMIZER -->
  <section class="screen" id="screen-customizer">
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;">Theme Studio</h3>
        <button class="btn primary sm" onclick="saveCustomTheme()">Save &amp; Apply</button>
      </div>
      <input type="text" id="custName" placeholder="Theme Name" style="margin-bottom:10px;" />
      <div id="customizerKeyboardMount"></div>
    </div>
    <div class="card">
      <h3>Colors</h3>
      <div class="grid-2" style="gap:8px;">
        <label class="color-row"><span>Keyboard Bg</span><input type="color" id="cKbBg" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Key Bg</span><input type="color" id="cKeyBg" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Special Key</span><input type="color" id="cSpecBg" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Key Text</span><input type="color" id="cKeyText" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Accent</span><input type="color" id="cAccent" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Accent Text</span><input type="color" id="cAccentText" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Toolbar Bg</span><input type="color" id="cBarBg" oninput="updateDraft()" /></label>
        <label class="color-row"><span>Toolbar Text</span><input type="color" id="cBarText" oninput="updateDraft()" /></label>
      </div>
    </div>
    <div class="card">
      <h3>Geometry &amp; Style</h3>
      <label class="muted">Key Radius: <b id="lblRadius">10</b> px
        <input type="range" id="cRadius" min="0" max="20" oninput="updateDraft()" />
      </label>
      <label class="muted" style="display:block;margin-top:8px;">Key Spacing: <b id="lblSpacing">5</b> px
        <input type="range" id="cSpacing" min="2" max="10" oninput="updateDraft()" />
      </label>
      <label class="muted" style="display:block;margin-top:8px;">Keyboard Height: <b id="lblCustHeight">264</b> dp
        <input type="range" id="cHeight" min="210" max="340" step="4" oninput="setHeight(this.value)" />
      </label>
      <div class="row" style="margin-top:6px;">
        <div class="row-info"><div class="t">RGB Glow Border</div></div>
        <button class="switch" id="swRgb" onclick="toggleDraftRgb()"></button>
      </div>
    </div>
  </section>

  <!-- 5. LANGUAGE MANAGER -->
  <section class="screen" id="screen-languages">
    <div class="card">
      <h3>Active Keyboard Language</h3>
      <div id="langCards" style="display:grid;gap:8px;margin-top:8px;"></div>
    </div>
    <div class="card">
      <h3>Numerals &amp; Punctuation</h3>
      <div class="row">
        <div class="row-info"><div class="t">Bengali Numerals (০–৯)</div><div class="d">Switch number row &amp; phonetic digits to বাংলা</div></div>
        <button class="switch" id="swNumBn" onclick="toggleProp('numeralSystem')"></button>
      </div>
      <div class="row">
        <div class="row-info"><div class="t">Bengali Dari (।)</div><div class="d">Use traditional dari instead of period</div></div>
        <button class="switch" id="swDari" onclick="toggleBool('bengaliPunctuation')"></button>
      </div>
    </div>
    <div class="card">
      <h3>Offline Bengali Phonetic Sandbox</h3>
      <input type="text" id="phSandbox" value="ami bangla valobashi 2026." oninput="renderSandbox()" style="margin-top:6px;" />
      <div id="phOut" style="margin-top:8px;padding:12px;border-radius:12px;background:var(--bg);border:1px solid var(--border);font-size:18px;min-height:48px;"></div>
    </div>
  </section>

  <!-- 6. EMOJI CENTER -->
  <section class="screen" id="screen-emoji">
    <div class="seg" id="emojiTabSeg">
      <button class="active" onclick="setEmojiTab('emoji', this)">Emoji</button>
      <button onclick="setEmojiTab('kaomoji', this)">Kaomoji</button>
      <button onclick="setEmojiTab('symbols', this)">Symbols</button>
      <button onclick="setEmojiTab('art', this)">Text Art</button>
      <button onclick="setEmojiTab('stickers', this)">Stickers</button>
      <button onclick="setEmojiTab('shortcuts', this)">Shortcuts</button>
    </div>
    <div class="card" id="emojiBody"></div>
  </section>

  <!-- 7. CLIPBOARD & PRODUCTIVITY -->
  <section class="screen" id="screen-clipboard">
    <div class="seg" id="clipTabSeg">
      <button class="active" onclick="setClipTab('history', this)">Clipboard</button>
      <button onclick="setClipTab('shortcuts', this)">Text Shortcuts</button>
      <button onclick="setClipTab('replies', this)">Quick Replies</button>
    </div>
    <div class="card" id="clipBody"></div>
  </section>

  <!-- 8. PERSONAL DICTIONARY -->
  <section class="screen" id="screen-dictionary">
    <div class="card">
      <h3>Add Custom Word</h3>
      <p class="muted" style="margin-bottom:8px;">Words added here sync directly to the native Android keyboard SQLite database.</p>
      <div style="display:flex;gap:8px;">
        <input type="text" id="dictInput" placeholder="English or বাংলা word…" />
        <button class="btn primary" onclick="addDictWord()">Add</button>
      </div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;">Saved Words (<span id="dictTotal">0</span>)</h3>
        <button class="btn danger sm" onclick="clearDict()">Clear All</button>
      </div>
      <div id="dictList"></div>
    </div>
  </section>

  <!-- 9. TYPING SETTINGS -->
  <section class="screen" id="screen-settings">
    <div class="card">
      <h3>Smart Typing Engine</h3>
      <div id="settingsSmartList"></div>
    </div>
    <div class="card">
      <h3>Layout, Sound &amp; Haptics</h3>
      <label class="muted">Keyboard Height: <b id="lblSetHeight">264</b> dp
        <input type="range" id="sHeight" min="210" max="340" step="4" oninput="setHeight(this.value)" />
      </label>
      <div style="margin-top:10px;font-size:12.5px;font-weight:600;">One-Handed Mode</div>
      <div class="seg" style="margin:6px 0;" id="oneHandSeg">
        <button onclick="setOneHand('off')">Off</button>
        <button onclick="setOneHand('left')">Left</button>
        <button onclick="setOneHand('right')">Right</button>
      </div>
      <label class="muted" style="display:block;margin-top:8px;">Vibration Strength: <b id="lblVibMs">15</b> ms
        <input type="range" id="sVibMs" min="5" max="45" oninput="setVibMs(this.value)" />
      </label>
      <div id="settingsLayoutList" style="margin-top:6px;"></div>
    </div>
    <div class="card">
      <button class="btn danger" style="width:100%;" onclick="resetTypingDefaults()">Reset Typing Defaults</button>
    </div>
  </section>

  <!-- 10. PRIVACY CENTER -->
  <section class="screen" id="screen-privacy">
    <div class="note-box">
      Offline-First Guarantee: No INTERNET permission is declared in KEYNOVA's manifest. Zero keystrokes or passwords ever leave your phone.
    </div>
    <div class="card">
      <h3>Sensitive Field Protection</h3>
      <div id="privacyList"></div>
    </div>
    <div class="card">
      <h3>Voice Typing Microphone</h3>
      <p class="muted" style="margin-bottom:10px;">Requested only when you explicitly grant permission or tap the microphone button on the keyboard.</p>
      <button class="btn primary" style="width:100%;" onclick="requestMic()">Grant Microphone Access</button>
    </div>
    <div class="card">
      <h3>Backup &amp; Data</h3>
      <div style="display:grid;gap:8px;margin-top:6px;">
        <button class="btn" onclick="exportBackup()">Export Safe Settings Backup (.json)</button>
        <button class="btn danger" onclick="clearClipboard()">Clear Clipboard History</button>
        <button class="btn danger" onclick="wipeAllData()">Reset &amp; Clear All Local Data</button>
      </div>
    </div>
  </section>

  <!-- 11. ABOUT -->
  <section class="screen" id="screen-about">
    <div class="card">
      <div class="kicker">Smart • Beautiful • Personal</div>
      <h1>KEYNOVA v2.0</h1>
      <p class="muted">Real native Android InputMethodService keyboard with Canvas rendering, offline Bengali phonetic engine, Room SQLite database, DataStore preferences, and full theme customization.</p>
      <div style="margin-top:12px;display:grid;gap:6px;font-size:12.5px;">
        <div class="row"><span>Engine</span><b>Kotlin IME + Canvas View</b></div>
        <div class="row"><span>Languages</span><b>EN · BN Phonetic · BN Direct · Mixed</b></div>
        <div class="row"><span>Storage</span><b>DataStore + Room SQLite</b></div>
        <div class="row"><span>Network</span><b>Offline-first (no INTERNET permission)</b></div>
      </div>
    </div>
  </section>
</main>

<nav class="bottom-nav">
  <button class="b-tab active" data-tab="home" onclick="go('home')"><span class="i">⌂</span>Home</button>
  <button class="b-tab" data-tab="preview" onclick="go('preview')"><span class="i">⌨</span>Type</button>
  <button class="b-tab" data-tab="themes" onclick="go('themes')"><span class="i">🎨</span>Themes</button>
  <button class="b-tab" data-tab="emoji" onclick="go('emoji')"><span class="i">😊</span>Emoji</button>
  <button class="b-tab" data-tab="settings" onclick="go('settings')"><span class="i">⚙</span>Settings</button>
</nav>

<div class="toast" id="toast"></div>

<script>
const BUILT_IN_THEMES = [
  { id:'amoled-black', name:'AMOLED Black', desc:'Pure pitch-black OLED deck', cat:'dark', keyboardBg:'#000000', keyBg:'#141418', keySpecialBg:'#0B0B0E', keyText:'#F4F4F5', accentColor:'#8B5CF6', accentText:'#FFFFFF', toolbarBg:'#060608', toolbarText:'#D4D4D8', keyRadius:10, keySpacing:5, rgbBorder:false },
  { id:'premium-purple', name:'Premium Purple', desc:'Deep obsidian & violet glass', cat:'glass', keyboardBg:'#0B0812', keyBg:'#1D172B', keySpecialBg:'#130E1D', keyText:'#F5F3FF', accentColor:'#8B5CF6', accentText:'#FFFFFF', toolbarBg:'#09060F', toolbarText:'#DDD6FE', keyRadius:11, keySpacing:5, rgbBorder:false },
  { id:'lavender-glass', name:'Lavender Glass', desc:'Soft frosted lilac surface', cat:'glass', keyboardBg:'#D8D3EB', keyBg:'#FFFFFF', keySpecialBg:'#C7C0E0', keyText:'#1E1B2E', accentColor:'#7C3AED', accentText:'#FFFFFF', toolbarBg:'#E6E2F4', toolbarText:'#2E2942', keyRadius:12, keySpacing:5, rgbBorder:false },
  { id:'midnight-blue', name:'Midnight Blue', desc:'Cool navy & sapphire accents', cat:'dark', keyboardBg:'#09101C', keyBg:'#162236', keySpecialBg:'#0E1624', keyText:'#EFF6FF', accentColor:'#3B82F6', accentText:'#FFFFFF', toolbarBg:'#070C15', toolbarText:'#BFDBFE', keyRadius:10, keySpacing:5, rgbBorder:false },
  { id:'minimal-dark', name:'Minimal Dark', desc:'Matte graphite mechanical feel', cat:'dark', keyboardBg:'#141417', keyBg:'#232328', keySpecialBg:'#1B1B20', keyText:'#ECECEE', accentColor:'#A78BFA', accentText:'#111113', toolbarBg:'#101013', toolbarText:'#D4D4D8', keyRadius:8, keySpacing:5, rgbBorder:false },
  { id:'pure-white', name:'Pure White', desc:'Daylight porcelain studio', cat:'light', keyboardBg:'#E8EBF0', keyBg:'#FFFFFF', keySpecialBg:'#D6DBE3', keyText:'#111827', accentColor:'#6D28D9', accentText:'#FFFFFF', toolbarBg:'#F3F4F6', toolbarText:'#1F2937', keyRadius:10, keySpacing:5, rgbBorder:false },
  { id:'pastel-pink', name:'Pastel Pink', desc:'Warm blush rose rounded keys', cat:'light', keyboardBg:'#F6E4EA', keyBg:'#FFF8FA', keySpecialBg:'#E8CCD5', keyText:'#3A232B', accentColor:'#BE185D', accentText:'#FFFFFF', toolbarBg:'#FAF0F3', toolbarText:'#4D2D38', keyRadius:14, keySpacing:5, rgbBorder:false },
  { id:'rgb-neon', name:'RGB Neon', desc:'Carbon deck with glowing edge', cat:'vibrant', keyboardBg:'#09090D', keyBg:'#161620', keySpecialBg:'#101018', keyText:'#F8FAFC', accentColor:'#8B5CF6', accentText:'#FFFFFF', toolbarBg:'#06060A', toolbarText:'#E2E8F0', keyRadius:9, keySpacing:5, rgbBorder:true },
  { id:'custom-gradient', name:'Custom Gradient', desc:'Deep indigo to steel dusk', cat:'vibrant', keyboardBg:'#181430', keyBg:'#29234A', keySpecialBg:'#1D1838', keyText:'#F8FAFC', accentColor:'#60A5FA', accentText:'#09101C', toolbarBg:'#120F24', toolbarText:'#E2E8F0', keyRadius:11, keySpacing:5, rgbBorder:false },
  { id:'custom-wallpaper', name:'Violet Dusk', desc:'High-contrast evening matte', cat:'custom', keyboardBg:'#120F1D', keyBg:'#241E38', keySpecialBg:'#181427', keyText:'#FAFAFA', accentColor:'#C4B5FD', accentText:'#120F1D', toolbarBg:'#0D0A14', toolbarText:'#E4E4E7', keyRadius:10, keySpacing:5, rgbBorder:false },
];

const NAV_ITEMS = [
  ['home','⌂','Home'],
  ['preview','⌨','Keyboard Preview'],
  ['themes','🎨','Theme Store'],
  ['customizer','🎛','Theme Customizer'],
  ['languages','🌐','Language Manager'],
  ['emoji','😊','Emoji Center'],
  ['clipboard','📋','Clipboard & Shortcuts'],
  ['dictionary','📖','Personal Dictionary'],
  ['settings','⚙','Typing Settings'],
  ['privacy','🛡','Privacy Center'],
  ['about','ℹ','About KEYNOVA'],
];

const LANGS = {
  'mixed': { name:'Mixed EN + BN', short:'EN/BN', desc:'Type English and get live Bengali phonetic suggestions.' },
  'en': { name:'English (US)', short:'EN', desc:'Standard QWERTY layout with offline prediction & auto-correct.' },
  'bn-phonetic': { name:'Bengali Phonetic', short:'অ→ক', desc:'Type English letters to convert seamlessly to বাংলা.' },
  'bn-direct': { name:'Bengali Direct', short:'বাংলা', desc:'Direct বাংলা keyboard with vowel signs, hasanta & dari.' },
};

const EMOJIS = ['😀','😄','😁','😂','🥹','😊','🥰','😍','🤩','😎','🤔','🤗','😌','🥳','🔥','✨','💯','👍','👏','🙌','🙏','🤝','✌️','🫶','👋','💪','❤️','💜','💙','🤍','🖤','🩷','💖','🌙','☀️','🌧️','🌸','🌹','☕','🎧','💡','🔒','📌','🎵','✅','⚡','🚀','🛡️'];
const KAOMOJI = ['(づ｡◕‿‿◕｡)づ','(◕‿◕✿)','¯\\\\_(ツ)_/¯','(•̀ᴗ•́)و ̑̑','ʕ•ᴥ•ʔ','(¬‿¬)','(づ￣ ³￣)づ','(っ˘ω˘ς )'];
const SYMBOLS = ['—','–','…','·','•','°','±','×','÷','≈','≠','∞','€','£','¥','₹','৳','$','©','®','™','←','↑','→','↓','★','☆','✓','✕','।','॥','♪','♫'];
const TEXT_ART = ['╔══════════════╗\\n║   KEYNOVA    ║\\n╚══════════════╝','───── ✦ ─────','✿ শুভ সকাল ✿\\nসবাইকে আন্তরিক শুভেচ্ছা','┌── ♡ ──┐\\n│ Hello │\\n└── ♡ ──┘'];
const STICKERS = [
  { l:'ধন্যবাদ', s:'Thank you', bg:'#2E1065' },
  { l:'শুভ সকাল', s:'Good morning', bg:'#172554' },
  { l:'ভালো থেকো', s:'Take care', bg:'#4C0519' },
  { l:'On My Way', s:'Quick reply', bg:'#18181B' },
  { l:'All Good', s:'Confirmed', bg:'#064E3B' },
  { l:'KEYNOVA', s:'Smart typing', bg:'#3B0764' },
];

const BN_MAP = {
  ami:'আমি', tumi:'তুমি', apni:'আপনি', amra:'আমরা', bangla:'বাংলা', bangladesh:'বাংলাদেশ',
  dhaka:'ঢাকা', bhalo:'ভালো', valo:'ভালো', kemon:'কেমন', acho:'আছো', achen:'আছেন',
  achi:'আছি', dhonnobad:'ধন্যবাদ', shagotom:'স্বাগতম', bhalobashi:'ভালোবাসি', valobashi:'ভালোবাসি',
  bondhu:'বন্ধু', shokal:'সকাল', shondha:'সন্ধ্যা', raat:'রাত', sundor:'সুন্দর', brishti:'বৃষ্টি',
  kotha:'কথা', ekhon:'এখন', aaj:'আজ', khabar:'খাবার', pani:'পানি', keynova:'কীনোভা',
  shuvo:'শুভ', assalamu:'আসসালামু', alaikum:'আলাইকুম', nomoshkar:'নমস্কার',
};

function translitWord(w, convNum, convPunct) {
  if (!w) return '';
  const low = w.toLowerCase();
  if (BN_MAP[low] && w === low) return BN_MAP[low];
  const iv = { rri:'ঋ', ri:'ঋ', ee:'ঈ', oo:'ঊ', oi:'ঐ', ou:'ঔ', o:'অ', a:'আ', i:'ই', I:'ঈ', u:'উ', U:'ঊ', e:'এ', O:'ও' };
  const vs = { rri:'ৃ', ri:'ৃ', ee:'ী', oo:'ূ', oi:'ৈ', ou:'ৌ', o:'', a:'া', i:'ি', I:'ী', u:'ু', U:'ূ', e:'ে', O:'ো' };
  const cs = { chh:'ছ', ksh:'ক্ষ', kSh:'ক্ষ', kh:'খ', gh:'ঘ', ch:'চ', jh:'ঝ', Th:'ঠ', Dh:'ঢ', th:'থ', dh:'ধ', ph:'ফ', bh:'ভ', sh:'শ', Sh:'ষ', ng:'ং', k:'ক', g:'গ', c:'চ', j:'জ', T:'ট', D:'ড', N:'ণ', t:'ত', d:'দ', n:'ন', p:'প', f:'ফ', b:'ব', v:'ভ', m:'ম', y:'য়', z:'য', r:'র', l:'ল', s:'স', h:'হ', R:'ড়', w:'ও' };
  const digits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  const cKeys = Object.keys(cs).sort((a,b)=>b.length-a.length);
  const vKeys = Object.keys(iv).sort((a,b)=>b.length-a.length);
  let out = '', i = 0, afterC = false;
  while (i < w.length) {
    if (convNum && w[i] >= '0' && w[i] <= '9') { out += digits[+w[i]]; afterC = false; i++; continue; }
    if (convPunct && w[i] === '.') { out += '।'; afterC = false; i++; continue; }
    const ck = cKeys.find(k => w.startsWith(k, i));
    if (ck) {
      if (afterC && out && !'ংঃঁৎ্'.includes(out[out.length-1]) && cs[ck] !== 'ং' && ['র','ল','ব','ম','ন','ত','দ','ধ','থ','ক','প'].includes(cs[ck])) {
        if ('নমরলশষসকতদপব'.includes(out[out.length-1])) out += '্';
      }
      out += cs[ck]; afterC = cs[ck] !== 'ং'; i += ck.length; continue;
    }
    const vk = vKeys.find(k => w.startsWith(k, i));
    if (vk) { out += afterC ? vs[vk] : iv[vk]; afterC = false; i += vk.length; continue; }
    out += w[i]; afterC = false; i++;
  }
  return out;
}

const DEFAULT_STATE = {
  appTheme: 'dark',
  activeThemeId: 'premium-purple',
  customThemes: [],
  language: 'mixed',
  numeralSystem: 'en',
  bengaliPunctuation: true,
  typing: {
    keyboardHeight: 264,
    showNumberRow: true,
    showEmojiKey: true,
    showLanguageKey: true,
    showVoiceKey: true,
    wordPrediction: true,
    nextWordSuggestions: true,
    autoCorrection: true,
    autoCapitalization: true,
    doubleSpacePeriod: true,
    keyPopupPreview: true,
    keySoundEnabled: true,
    vibrationEnabled: true,
    vibrationStrength: 15,
    oneHandedMode: 'off',
    personalizedLearning: true,
  },
  privacy: {
    incognitoMode: false,
    passwordProtection: true,
    disableLearningInSensitive: true,
    disableClipboardInSensitive: true,
    clipboardCollectionEnabled: true,
  },
  dictionary: [
    { word:'KEYNOVA', lang:'en', frequency:12 },
    { word:'কীনোভা', lang:'bn', frequency:12 },
    { word:'বাংলাদেশ', lang:'bn', frequency:16 },
    { word:'ধন্যবাদ', lang:'bn', frequency:15 },
  ],
  shortcuts: [
    { trigger:'omw', expansion:'On my way!' },
    { trigger:'ty', expansion:'Thank you!' },
    { trigger:'slm', expansion:'আসসালামু আলাইকুম' },
  ],
  replies: [
    { label:'Running Late', text:'Running about 10 minutes late!' },
    { label:'ভালো আছি', text:'ধন্যবাদ, আমি ভালো আছি। তুমি কেমন আছো?' },
  ],
  emojiShortcuts: [
    { trigger:':heart', emoji:'💜' },
    { trigger:':ok', emoji:'👍' },
    { trigger:':fire', emoji:'🔥' },
  ],
  clipboard: [
    { id:'c1', text:'আসসালামু আলাইকুম! কেমন আছেন?', pinned:true },
    { id:'c2', text:'I will reply shortly.', pinned:false },
  ],
  recentEmojis: ['💜','😊','👍','🔥','🙏'],
  favEmojis: ['💜','✨','🔒'],
};

let state = loadState();
let editorMode = 'text';
let themeFilter = 'all';
let emojiTab = 'emoji';
let clipTab = 'history';
let kbLayer = 'alpha';
let kbShift = false;
let draftTheme = null;

function loadState() {
  try {
    const raw = localStorage.getItem('keynova_v2_state');
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const p = JSON.parse(raw);
    return {
      ...DEFAULT_STATE, ...p,
      typing: { ...DEFAULT_STATE.typing, ...(p.typing||{}) },
      privacy: { ...DEFAULT_STATE.privacy, ...(p.privacy||{}) },
    };
  } catch { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}

function allThemes() { return [...BUILT_IN_THEMES, ...state.customThemes]; }
function activeTheme() { return allThemes().find(t => t.id === state.activeThemeId) || BUILT_IN_THEMES[1]; }

function saveAndSync() {
  try { localStorage.setItem('keynova_v2_state', JSON.stringify(state)); } catch {}
  if (window.KeynovaBridge && window.KeynovaBridge.syncPreferences) {
    try {
      const th = activeTheme();
      const payload = {
        activeThemeId: th.id,
        theme: th,
        language: state.language,
        numeralSystem: state.numeralSystem,
        bengaliPunctuation: state.bengaliPunctuation,
        typing: state.typing,
        privacy: state.privacy,
        dictionary: state.dictionary,
        shortcuts: state.shortcuts,
        clipboard: state.privacy.clipboardCollectionEnabled ? state.clipboard : [],
      };
      window.KeynovaBridge.syncPreferences(JSON.stringify(payload));
    } catch {}
  }
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => el.classList.remove('show'), 2600);
}

function applyAppTheme() {
  document.documentElement.classList.toggle('light', state.appTheme === 'light');
  document.getElementById('themeBtn').textContent = state.appTheme === 'light' ? '☾' : '☀';
}
function toggleAppTheme() {
  state.appTheme = state.appTheme === 'light' ? 'dark' : 'light';
  applyAppTheme(); saveAndSync();
}

function toggleDrawer(open) {
  document.getElementById('drawer').classList.toggle('open', open);
  document.getElementById('backdrop').classList.toggle('open', open);
}

function go(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + screen).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.id === screen));
  document.querySelectorAll('.b-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === screen));
  const item = NAV_ITEMS.find(n => n[0] === screen);
  document.getElementById('topTitle').textContent = screen === 'home' ? 'KEYNOVA' : (item ? item[2] : 'KEYNOVA');
  toggleDrawer(false);
  if (screen === 'customizer') initCustomizer();
  renderAll();
  window.scrollTo(0, 0);
}

function openImeSettings() {
  if (window.KeynovaBridge?.openImeSettings) window.KeynovaBridge.openImeSettings();
  else toast('Open inside KEYNOVA Android APK to launch system settings.');
}
function openPicker() {
  if (window.KeynovaBridge?.openInputMethodPicker) window.KeynovaBridge.openInputMethodPicker();
  else toast('Open inside KEYNOVA Android APK to pick keyboard.');
}
function requestMic() {
  if (window.KeynovaBridge?.requestMicrophonePermission) {
    window.KeynovaBridge.requestMicrophonePermission();
    toast('Microphone permission dialog opened.');
  } else toast('Native mic prompt runs inside Android APK.');
}

function refreshImeStatus() {
  const el = document.getElementById('imeStatus');
  if (window.KeynovaBridge?.getImeStatus) {
    try {
      const s = JSON.parse(window.KeynovaBridge.getImeStatus());
      el.textContent = 'Enabled: ' + (s.enabled ? 'YES' : 'NO') + ' · Default: ' + (s.selected ? 'YES' : 'NO');
      return;
    } catch {}
  }
  el.textContent = 'Ready · Synced locally';
}

function makeSwitchRow(title, desc, checked, onClickExpr) {
  return \`<div class="row">
    <div class="row-info"><div class="t">\${title}</div>\${desc ? '<div class="d">'+desc+'</div>' : ''}</div>
    <button class="switch \${checked ? 'on' : ''}" onclick="\${onClickExpr}"></button>
  </div>\`;
}

function toggleTyping(key) { state.typing[key] = !state.typing[key]; saveAndSync(); renderAll(); }
function togglePrivacy(key) { state.privacy[key] = !state.privacy[key]; saveAndSync(); renderAll(); }
function toggleBool(key) { state[key] = !state[key]; saveAndSync(); renderAll(); }
function toggleProp(key) { state[key] = state[key] === 'bn' ? 'en' : 'bn'; saveAndSync(); renderAll(); }
function setHeight(v) {
  state.typing.keyboardHeight = Number(v);
  const ch = document.getElementById('cHeight');
  const lc = document.getElementById('lblCustHeight');
  if (ch) ch.value = state.typing.keyboardHeight;
  if (lc) lc.textContent = state.typing.keyboardHeight;
  saveAndSync(); renderAll();
}
function setVibMs(v) { state.typing.vibrationStrength = Number(v); saveAndSync(); renderAll(); }
function setOneHand(m) { state.typing.oneHandedMode = m; saveAndSync(); renderAll(); }

function renderInteractiveKeyboard(mountId, inputId, theme, isPassword) {
  const mount = document.getElementById(mountId);
  const input = document.getElementById(inputId);
  if (!mount || !input) return;
  const val = input.value || '';
  const gap = (theme.keySpacing || 5) + 'px';
  const rad = (theme.keyRadius || 10) + 'px';
  const sensitive = isPassword || state.privacy.incognitoMode;

  let barHtml = '';
  if (sensitive) {
    barHtml = \`<span style="font-size:11.5px;color:\${theme.accentColor};margin:auto;">🛡 \${isPassword ? 'Password protection active' : 'Incognito mode active'}</span>\`;
  } else {
    const tokens = val.trim().split(/\\s+/).filter(Boolean);
    const cur = /\\s$/.test(val) ? '' : (tokens[tokens.length-1] || '');
    const sugs = [];
    if (cur) {
      const sc = state.shortcuts.find(x => x.trigger.toLowerCase() === cur.toLowerCase());
      if (sc) sugs.push({ label: sc.expansion, rep: sc.expansion });
      const ec = state.emojiShortcuts.find(x => x.trigger.toLowerCase() === cur.toLowerCase());
      if (ec) sugs.push({ label: ec.emoji, rep: ec.emoji });
      if (state.language === 'bn-phonetic' || state.language === 'mixed') {
        sugs.push({ label: translitWord(cur, state.numeralSystem==='bn', state.bengaliPunctuation), rep: translitWord(cur, state.numeralSystem==='bn', state.bengaliPunctuation) });
      }
      state.dictionary.filter(d => d.word.toLowerCase().startsWith(cur.toLowerCase())).slice(0,2).forEach(d => sugs.push({ label: d.word, rep: d.word }));
    } else {
      (state.language.startsWith('bn') ? ['আমি','ধন্যবাদ','ভালো'] : ['Hello','Thanks','Good']).forEach(w => sugs.push({ label: w, rep: w, next:true }));
    }
    barHtml = sugs.slice(0,4).map(s => \`<button class="kb-sug" style="color:\${theme.toolbarText}" onclick="kbPickSug('\${inputId}',\${jsArg(s.rep)},\${!!s.next})">\${escHtml(s.label)}</button>\`).join('');
  }

  let rows = [];
  if (kbLayer === 'sym') {
    rows = [
      state.numeralSystem === 'bn' ? ['১','২','৩','৪','৫','৬','৭','৮','৯','০'] : ['1','2','3','4','5','6','7','8','9','0'],
      ['@','#','$','_','&','-','+','(',')','/'],
      ['*','"',"'",':',';','!','?'],
    ];
  } else if (state.language === 'bn-direct') {
    rows = kbShift
      ? [['ধ','ঊ','ঈ','ড়','ঠ','ঐ','উ','ই','ঔ','ফ'],['অ','ষ','ঢ','থ','ঘ','ঃ','ঝ','খ','ং'],['য','ৃ','ছ','ঋ','ভ','ণ','ঞ']]
      : [['দ','ূ','ী','র','ট','এ','ু','ি','ও','প'],['া','স','ড','ত','গ','হ','জ','ক','ল'],['য়','শ','চ','আ','ব','ন','ম']];
  } else {
    const low = [['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l'],['z','x','c','v','b','n','m']];
    rows = kbShift ? low.map(r => r.map(c => c.toUpperCase())) : low;
  }

  const numRow = state.typing.showNumberRow && kbLayer === 'alpha'
    ? (state.numeralSystem === 'bn' || state.language === 'bn-direct' ? ['১','২','৩','৪','৫','৬','৭','৮','৯','০'] : ['1','2','3','4','5','6','7','8','9','0'])
    : null;

  const h = Math.round(Math.max(34, (Math.min(state.typing.keyboardHeight, 270) - 80) / (numRow ? 5 : 4)));
  const mkKey = (label, flex, bg, color, fn) => \`<button class="kb-key" style="flex:\${flex};height:\${h}px;background:\${bg};color:\${color};border-radius:\${rad};" onclick="\${fn}">\${escHtml(label)}</button>\`;
  const dotChar = (state.language.startsWith('bn') && state.bengaliPunctuation) ? '।' : '.';

  mount.innerHTML = \`<div class="kb-shell \${theme.rgbBorder ? 'rgb-ring' : ''}" style="background:\${theme.keyboardBg};gap:\${gap};">
    <div class="kb-bar" style="background:\${theme.toolbarBg};color:\${theme.toolbarText};">\${barHtml}</div>
    \${numRow ? \`<div class="kb-row" style="gap:\${gap}">\${numRow.map(k => mkKey(k,1,theme.keyBg,theme.keyText,\`kbType('\${inputId}',\${jsArg(k)})\`)).join('')}</div>\` : ''}
    \${rows.slice(0,2).map((r,ri) => \`<div class="kb-row" style="gap:\${gap};\${ri===1?'padding:0 12px;':''}">\${r.map(k => mkKey(k,1,theme.keyBg,theme.keyText,\`kbType('\${inputId}',\${jsArg(k)})\`)).join('')}</div>\`).join('')}
    <div class="kb-row" style="gap:\${gap}">
      \${mkKey(kbShift?'⬆':'⇧',1.4,kbShift?theme.accentColor:theme.keySpecialBg,kbShift?theme.accentText:theme.keyText,'kbToggleShift()')}
      \${rows[2].map(k => mkKey(k,1,theme.keyBg,theme.keyText,\`kbType('\${inputId}',\${jsArg(k)})\`)).join('')}
      \${mkKey('⌫',1.4,theme.keySpecialBg,theme.keyText,\`kbBack('\${inputId}')\`)}
    </div>
    <div class="kb-row" style="gap:\${gap}">
      \${mkKey(kbLayer==='alpha'?'?123':'ABC',1.3,theme.keySpecialBg,theme.keyText,'kbToggleLayer()')}
      \${mkKey('🌐',1,theme.keySpecialBg,theme.accentColor,'kbCycleLang()')}
      \${mkKey(LANGS[state.language].name,3.8,theme.keyBg,theme.keyText,\`kbSpace('\${inputId}')\`)}
      \${mkKey(dotChar,0.9,theme.keySpecialBg,theme.keyText,\`kbType('\${inputId}',\${jsArg(dotChar)})\`)}
      \${mkKey('↵',1.4,theme.accentColor,theme.accentText,\`kbEnter('\${inputId}')\`)}
    </div>
  </div>\`;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function jsArg(s) {
  return escHtml(JSON.stringify(String(s)));
}
function esc(s) { return String(s).replace(/\\\\/g,'\\\\\\\\').replace(/'/g,"\\\\'"); }
function kbType(id, ch) {
  const el = document.getElementById(id);
  el.value += ch;
  if (kbShift) kbShift = false;
  updatePreviewStats();
  renderAllKeyboards();
}
function kbBack(id) {
  const el = document.getElementById(id);
  const arr = Array.from(el.value); arr.pop(); el.value = arr.join('');
  updatePreviewStats();
  renderAllKeyboards();
}
function kbSpace(id) {
  const el = document.getElementById(id);
  if (state.language === 'bn-phonetic') {
    const m = el.value.match(/(\\S+)$/);
    if (m) {
      el.value = el.value.slice(0, el.value.length - m[1].length) + translitWord(m[1], state.numeralSystem==='bn', state.bengaliPunctuation) + ' ';
      updatePreviewStats(); renderAllKeyboards(); return;
    }
  }
  el.value += ' ';
  updatePreviewStats(); renderAllKeyboards();
}
function kbEnter(id) { toast('Enter pressed'); }
function kbToggleShift() { kbShift = !kbShift; renderAllKeyboards(); }
function kbToggleLayer() { kbLayer = kbLayer === 'alpha' ? 'sym' : 'alpha'; renderAllKeyboards(); }
function kbCycleLang() {
  const ord = ['en','bn-phonetic','bn-direct','mixed'];
  state.language = ord[(ord.indexOf(state.language)+1)%ord.length];
  kbLayer = 'alpha'; saveAndSync(); renderAll(); toast('Language: ' + LANGS[state.language].name);
}
function kbPickSug(id, word, isNext) {
  const el = document.getElementById(id);
  if (isNext) el.value += (el.value && !el.value.endsWith(' ') ? ' ' : '') + word + ' ';
  else {
    const m = el.value.match(/(\\S+)$/);
    el.value = (m ? el.value.slice(0, el.value.length - m[1].length) : el.value) + word + ' ';
  }
  updatePreviewStats(); renderAllKeyboards();
}
function renderAllKeyboards() {
  renderInteractiveKeyboard('homeKeyboardMount','homePreviewInput',activeTheme(),false);
  renderInteractiveKeyboard('fullKeyboardMount','previewInput',activeTheme(),editorMode==='password');
  if (draftTheme) renderInteractiveKeyboard('customizerKeyboardMount','homePreviewInput',draftTheme,false);
}
function setEditorMode(mode, btn) {
  editorMode = mode;
  document.querySelectorAll('#editorModeSeg button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const inp = document.getElementById('previewInput');
  inp.type = mode === 'password' ? 'password' : 'text';
  document.getElementById('pwdNotice').style.display = mode === 'password' ? 'block' : 'none';
  renderAllKeyboards();
}
function clearPreviewInput() { document.getElementById('previewInput').value = ''; updatePreviewStats(); renderAllKeyboards(); }
function updatePreviewStats() {
  const v = document.getElementById('previewInput').value || '';
  const w = v.trim() ? v.trim().split(/\\s+/).length : 0;
  document.getElementById('previewStats').textContent = Array.from(v).length + ' chars · ' + w + ' words';
}
function tryPhonetic(w) {
  state.language = 'bn-phonetic';
  const el = document.getElementById('previewInput');
  el.value += (el.value && !el.value.endsWith(' ') ? ' ' : '') + w;
  saveAndSync(); renderAll();
}

/* Themes */
function setThemeFilter(f, btn) {
  themeFilter = f;
  document.querySelectorAll('#themeFilterSeg button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderThemes();
}
function selectTheme(id) { state.activeThemeId = id; saveAndSync(); renderAll(); toast('Applied: ' + activeTheme().name); }
function deleteCustomTheme(id) {
  state.customThemes = state.customThemes.filter(t => t.id !== id);
  if (state.activeThemeId === id) state.activeThemeId = 'premium-purple';
  saveAndSync(); renderAll(); toast('Theme deleted');
}
function renderThemeCard(t) {
  const act = t.id === state.activeThemeId;
  return \`<div class="theme-card \${act ? 'active' : ''}">
    <div class="theme-mini \${t.rgbBorder?'rgb-ring':''}" style="background:\${t.keyboardBg}">
      <div class="mrow"><span class="mkey" style="background:\${t.keyBg}"></span><span class="mkey" style="background:\${t.keyBg}"></span><span class="mkey" style="background:\${t.keyBg}"></span><span class="mkey" style="background:\${t.keyBg}"></span></div>
      <div class="mrow"><span class="mkey" style="background:\${t.keyBg};flex:3"></span><span class="mkey" style="background:\${t.accentColor};flex:1"></span></div>
    </div>
    <div class="theme-body">
      <div class="tn"><span>\${t.name}</span>\${act?'<span style="color:var(--accent);font-size:10px;">Active</span>':''}</div>
      <div class="td">\${t.desc||'Custom theme'}</div>
      <div style="display:flex;gap:6px;">
        <button class="btn \${act?'primary':''} sm" style="flex:1" onclick="selectTheme('\${t.id}')">\${act?'Active':'Apply'}</button>
        \${t.isCustom ? \`<button class="btn danger sm" onclick="deleteCustomTheme('\${t.id}')">✕</button>\` : ''}
      </div>
    </div>
  </div>\`;
}
function renderThemes() {
  const list = themeFilter === 'all' ? allThemes() : allThemes().filter(t => t.cat === themeFilter);
  document.getElementById('themeGrid').innerHTML = list.map(renderThemeCard).join('') || '<p class="muted">No custom themes yet. Tap + Custom to build one.</p>';
}

/* Customizer */
function initCustomizer() {
  draftTheme = { ...activeTheme() };
  document.getElementById('custName').value = draftTheme.name + (draftTheme.isCustom ? '' : ' Custom');
  document.getElementById('cKbBg').value = draftTheme.keyboardBg;
  document.getElementById('cKeyBg').value = draftTheme.keyBg;
  document.getElementById('cSpecBg').value = draftTheme.keySpecialBg;
  document.getElementById('cKeyText').value = draftTheme.keyText;
  document.getElementById('cAccent').value = draftTheme.accentColor;
  document.getElementById('cAccentText').value = draftTheme.accentText;
  document.getElementById('cBarBg').value = draftTheme.toolbarBg;
  document.getElementById('cBarText').value = draftTheme.toolbarText;
  document.getElementById('cRadius').value = draftTheme.keyRadius;
  document.getElementById('cSpacing').value = draftTheme.keySpacing;
  document.getElementById('cHeight').value = state.typing.keyboardHeight;
  document.getElementById('lblRadius').textContent = draftTheme.keyRadius;
  document.getElementById('lblSpacing').textContent = draftTheme.keySpacing;
  document.getElementById('lblCustHeight').textContent = state.typing.keyboardHeight;
  document.getElementById('swRgb').classList.toggle('on', !!draftTheme.rgbBorder);
  renderInteractiveKeyboard('customizerKeyboardMount','homePreviewInput',draftTheme,false);
}
function updateDraft() {
  if (!draftTheme) return;
  draftTheme.keyboardBg = document.getElementById('cKbBg').value;
  draftTheme.keyBg = document.getElementById('cKeyBg').value;
  draftTheme.keySpecialBg = document.getElementById('cSpecBg').value;
  draftTheme.keyText = document.getElementById('cKeyText').value;
  draftTheme.accentColor = document.getElementById('cAccent').value;
  draftTheme.accentText = document.getElementById('cAccentText').value;
  draftTheme.toolbarBg = document.getElementById('cBarBg').value;
  draftTheme.toolbarText = document.getElementById('cBarText').value;
  draftTheme.keyRadius = Number(document.getElementById('cRadius').value);
  draftTheme.keySpacing = Number(document.getElementById('cSpacing').value);
  document.getElementById('lblRadius').textContent = draftTheme.keyRadius;
  document.getElementById('lblSpacing').textContent = draftTheme.keySpacing;
  renderInteractiveKeyboard('customizerKeyboardMount','homePreviewInput',draftTheme,false);
}
function toggleDraftRgb() {
  if (!draftTheme) return;
  draftTheme.rgbBorder = !draftTheme.rgbBorder;
  document.getElementById('swRgb').classList.toggle('on', draftTheme.rgbBorder);
  renderInteractiveKeyboard('customizerKeyboardMount','homePreviewInput',draftTheme,false);
}
function saveCustomTheme() {
  updateDraft();
  const name = (document.getElementById('custName').value || '').trim() || 'My Theme';
  const saved = { ...draftTheme, id: 'custom-' + Date.now(), name, desc:'Saved custom theme', cat:'custom', isCustom:true };
  state.customThemes.push(saved);
  state.activeThemeId = saved.id;
  saveAndSync(); renderAll(); toast('Saved & applied "' + name + '"');
}

/* Languages */
function setLang(l) { state.language = l; saveAndSync(); renderAll(); toast('Active language: ' + LANGS[l].name); }
function renderSandbox() {
  const v = document.getElementById('phSandbox').value || '';
  document.getElementById('phOut').textContent = v.split(/(\\s+)/).map(p => /\\s+/.test(p) ? p : translitWord(p, state.numeralSystem==='bn', state.bengaliPunctuation)).join('');
}

/* Emoji Center */
function setEmojiTab(tab, btn) {
  emojiTab = tab;
  document.querySelectorAll('#emojiTabSeg button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active'); renderEmoji();
}
function copyVal(v) {
  const str = String(v);
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = str;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {}
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(str).catch(fallback);
  } else fallback();
  if (!state.recentEmojis.includes(str) && str.length <= 4) state.recentEmojis = [str, ...state.recentEmojis].slice(0,12);
  saveAndSync(); toast('Copied: ' + (str.length > 26 ? str.slice(0,24) + '…' : str));
}
function addEmojiSc() {
  const t = document.getElementById('esTrig').value.trim();
  const e = document.getElementById('esVal').value.trim();
  if (!t || !e) return;
  state.emojiShortcuts.unshift({ trigger: t, emoji: e });
  saveAndSync(); renderEmoji(); toast('Shortcut added');
}
function delEmojiSc(i) { state.emojiShortcuts.splice(i,1); saveAndSync(); renderEmoji(); }
function renderEmoji() {
  const el = document.getElementById('emojiBody');
  if (emojiTab === 'emoji') {
    el.innerHTML = '<h3>Tap to Copy</h3><div class="emoji-grid">' + EMOJIS.map(e => \`<button class="emoji-btn" onclick="copyVal(\${jsArg(e)})">\${e}</button>\`).join('') + '</div>';
  } else if (emojiTab === 'kaomoji') {
    el.innerHTML = '<h3>Kaomoji</h3><div class="grid-2">' + KAOMOJI.map(k => \`<button class="btn sm" onclick="copyVal(\${jsArg(k)})">\${escHtml(k)}</button>\`).join('') + '</div>';
  } else if (emojiTab === 'symbols') {
    el.innerHTML = '<h3>Symbols &amp; Currency</h3><div class="emoji-grid">' + SYMBOLS.map(s => \`<button class="emoji-btn" style="font-size:16px;" onclick="copyVal(\${jsArg(s)})">\${escHtml(s)}</button>\`).join('') + '</div>';
  } else if (emojiTab === 'art') {
    el.innerHTML = '<h3>Text Art</h3><div style="display:grid;gap:8px;">' + TEXT_ART.map(a => \`<div><pre class="art">\${escHtml(a)}</pre><button class="btn sm" style="margin-top:4px;" onclick="copyVal(\${jsArg(a)})">Copy</button></div>\`).join('') + '</div>';
  } else if (emojiTab === 'stickers') {
    el.innerHTML = '<h3>Typographic Stickers</h3><div class="grid-2">' + STICKERS.map(st => \`<div class="sticker" style="background:\${st.bg};color:#fff" onclick="copyVal(\${jsArg(st.l)})"><strong>\${escHtml(st.l)}</strong><span>\${escHtml(st.s)}</span></div>\`).join('') + '</div>';
  } else {
    el.innerHTML = \`<h3>Emoji Shortcuts</h3>
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <input type="text" id="esTrig" placeholder=":star" style="flex:1" />
        <input type="text" id="esVal" placeholder="⭐" style="width:70px;text-align:center;" />
        <button class="btn primary sm" onclick="addEmojiSc()">Add</button>
      </div>
      \${state.emojiShortcuts.map((s,i) => \`<div class="list-item"><span><b style="color:var(--accent-2)">\${escHtml(s.trigger)}</b> → \${escHtml(s.emoji)}</span><button class="btn danger sm" onclick="delEmojiSc(\${i})">✕</button></div>\`).join('')}\`;
  }
}

/* Clipboard & Shortcuts */
function setClipTab(tab, btn) {
  clipTab = tab;
  document.querySelectorAll('#clipTabSeg button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active'); renderClip();
}
function addClip() {
  const v = document.getElementById('clipNew').value.trim();
  if (!v) return;
  state.clipboard.unshift({ id:'c'+Date.now(), text:v, pinned:false });
  saveAndSync(); renderClip(); toast('Saved to clipboard');
}
function togglePinClip(id) {
  const c = state.clipboard.find(x => x.id === id);
  if (c) c.pinned = !c.pinned;
  saveAndSync(); renderClip();
}
function delClip(id) { state.clipboard = state.clipboard.filter(x => x.id !== id); saveAndSync(); renderClip(); }
function clearClipboard() { state.clipboard = []; saveAndSync(); renderClip(); toast('Clipboard cleared'); }
function addShortcut() {
  const t = document.getElementById('scT').value.trim();
  const e = document.getElementById('scE').value.trim();
  if (!t || !e) return;
  state.shortcuts.unshift({ trigger:t, expansion:e });
  saveAndSync(); renderAll(); toast('Shortcut saved');
}
function delShortcut(i) { state.shortcuts.splice(i,1); saveAndSync(); renderAll(); }
function addReply() {
  const l = document.getElementById('qrL').value.trim();
  const t = document.getElementById('qrT').value.trim();
  if (!l || !t) return;
  state.replies.unshift({ label:l, text:t });
  saveAndSync(); renderClip(); toast('Quick reply saved');
}
function delReply(i) { state.replies.splice(i,1); saveAndSync(); renderClip(); }
function renderClip() {
  const el = document.getElementById('clipBody');
  if (clipTab === 'history') {
    const sorted = [...state.clipboard].sort((a,b)=>Number(b.pinned)-Number(a.pinned));
    el.innerHTML = \`<div style="display:flex;gap:6px;margin-bottom:10px;">
        <input type="text" id="clipNew" placeholder="Save a clipboard snippet…" />
        <button class="btn primary sm" onclick="addClip()">Save</button>
      </div>
      \${sorted.length ? sorted.map(c => \`<div class="list-item"><span style="flex:1">\${c.pinned?'📌 ':''}\${escHtml(c.text)}</span><div class="list-actions">
        <button class="btn sm" onclick="copyVal(\${jsArg(c.text)})">Copy</button>
        <button class="btn sm" onclick="togglePinClip(\${jsArg(c.id)})">Pin</button>
        <button class="btn danger sm" onclick="delClip(\${jsArg(c.id)})">✕</button>
      </div></div>\`).join('') : '<p class="muted">Clipboard history is empty.</p>'}\`;
  } else if (clipTab === 'shortcuts') {
    el.innerHTML = \`<div style="display:grid;gap:6px;margin-bottom:10px;">
        <div style="display:flex;gap:6px;"><input type="text" id="scT" placeholder="Trigger (e.g. addr)" style="width:110px;" /><input type="text" id="scE" placeholder="Expanded phrase" /></div>
        <button class="btn primary sm" onclick="addShortcut()">Add Text Shortcut</button>
      </div>
      \${state.shortcuts.map((s,i) => \`<div class="list-item"><span><b style="color:var(--accent-2)">\${escHtml(s.trigger)}</b> → \${escHtml(s.expansion)}</span><button class="btn danger sm" onclick="delShortcut(\${i})">✕</button></div>\`).join('')}\`;
  } else {
    el.innerHTML = \`<div style="display:grid;gap:6px;margin-bottom:10px;">
        <input type="text" id="qrL" placeholder="Reply label" />
        <input type="text" id="qrT" placeholder="Reply message text" />
        <button class="btn primary sm" onclick="addReply()">Save Quick Reply</button>
      </div>
      \${state.replies.map((r,i) => \`<div class="list-item"><div><b>\${escHtml(r.label)}</b><div class="muted">\${escHtml(r.text)}</div></div><div class="list-actions"><button class="btn sm" onclick="copyVal(\${jsArg(r.text)})">Copy</button><button class="btn danger sm" onclick="delReply(\${i})">✕</button></div></div>\`).join('')}\`;
  }
}

/* Dictionary */
function addDictWord() {
  const inp = document.getElementById('dictInput');
  const w = inp.value.trim();
  if (!w) return;
  const lang = /[\\u0980-\\u09FF]/.test(w) ? 'bn' : 'en';
  state.dictionary.unshift({ word:w, lang, frequency:1 });
  inp.value = '';
  saveAndSync(); renderAll(); toast('Added "' + w + '"');
}
function delDictWord(i) { state.dictionary.splice(i,1); saveAndSync(); renderAll(); }
function clearDict() { state.dictionary = []; saveAndSync(); renderAll(); toast('Dictionary cleared'); }

/* Reset & Backup */
function resetTypingDefaults() {
  state.typing = JSON.parse(JSON.stringify(DEFAULT_STATE.typing));
  saveAndSync(); renderAll(); toast('Typing settings reset');
}
function exportBackup() {
  const safe = { app:'KEYNOVA', theme:state.activeThemeId, language:state.language, typing:state.typing, dictionary:state.dictionary, shortcuts:state.shortcuts };
  copyVal(JSON.stringify(safe, null, 2));
  toast('Settings backup JSON copied (no sensitive data)');
}
function wipeAllData() {
  localStorage.removeItem('keynova_v2_state');
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  applyAppTheme(); saveAndSync(); renderAll(); toast('All local data reset');
}

function renderAll() {
  applyAppTheme();
  refreshImeStatus();
  const th = activeTheme();
  document.getElementById('homeThemeCount').textContent = allThemes().length;
  document.getElementById('homeThemeName').textContent = th.name;
  document.getElementById('homeLangShort').textContent = LANGS[state.language].short;
  document.getElementById('homeLangName').textContent = LANGS[state.language].name;
  document.getElementById('homeDictCount').textContent = state.dictionary.length + state.shortcuts.length;
  document.getElementById('homePrivStatus').textContent = state.privacy.incognitoMode ? 'Incognito' : 'Offline';

  document.getElementById('homeQuickToggles').innerHTML =
    makeSwitchRow('Word Prediction', 'Live prefix & next-word strip', state.typing.wordPrediction, "toggleTyping('wordPrediction')") +
    makeSwitchRow('Number Row', 'Pin 1–0 / ১–০ above letters', state.typing.showNumberRow, "toggleTyping('showNumberRow')") +
    makeSwitchRow('Key Vibration', 'Haptic tap response', state.typing.vibrationEnabled, "toggleTyping('vibrationEnabled')") +
    makeSwitchRow('Incognito Mode', 'Pause learning & clipboard', state.privacy.incognitoMode, "togglePrivacy('incognitoMode')");

  document.getElementById('homeThemeShortcuts').innerHTML = BUILT_IN_THEMES.slice(0,4).map(renderThemeCard).join('');

  document.getElementById('langCards').innerHTML = Object.entries(LANGS).map(([k,m]) =>
    \`<button class="stat-tile" style="border-color:\${state.language===k?'var(--accent)':'var(--border)'}" onclick="setLang('\${k}')">
      <div style="display:flex;justify-content:space-between;"><b>\${m.name}</b><span style="color:var(--accent-2);font-size:12px;">\${state.language===k?'Active':m.short}</span></div>
      <div class="lbl" style="margin-top:4px;">\${m.desc}</div>
    </button>\`
  ).join('');
  document.getElementById('swNumBn').classList.toggle('on', state.numeralSystem === 'bn');
  document.getElementById('swDari').classList.toggle('on', !!state.bengaliPunctuation);
  renderSandbox();

  renderThemes();
  renderEmoji();
  renderClip();

  document.getElementById('dictTotal').textContent = state.dictionary.length;
  document.getElementById('dictList').innerHTML = state.dictionary.length
    ? state.dictionary.map((d,i) => \`<div class="list-item"><span><b>\${escHtml(d.word)}</b> <span class="muted">(\${d.lang.toUpperCase()})</span></span><button class="btn danger sm" onclick="delDictWord(\${i})">✕</button></div>\`).join('')
    : '<p class="muted">No custom words yet.</p>';

  document.getElementById('settingsSmartList').innerHTML =
    makeSwitchRow('Word Prediction', '', state.typing.wordPrediction, "toggleTyping('wordPrediction')") +
    makeSwitchRow('Next-Word Suggestions', '', state.typing.nextWordSuggestions, "toggleTyping('nextWordSuggestions')") +
    makeSwitchRow('Auto-Correction', 'Undo with Backspace', state.typing.autoCorrection, "toggleTyping('autoCorrection')") +
    makeSwitchRow('Auto-Capitalization', '', state.typing.autoCapitalization, "toggleTyping('autoCapitalization')") +
    makeSwitchRow('Double-Space Full Stop', 'Period or Bengali dari', state.typing.doubleSpacePeriod, "toggleTyping('doubleSpacePeriod')") +
    makeSwitchRow('Personalized Learning', 'Always paused in passwords', state.typing.personalizedLearning, "toggleTyping('personalizedLearning')");

  document.getElementById('sHeight').value = state.typing.keyboardHeight;
  document.getElementById('lblSetHeight').textContent = state.typing.keyboardHeight;
  document.getElementById('sVibMs').value = state.typing.vibrationStrength;
  document.getElementById('lblVibMs').textContent = state.typing.vibrationStrength;
  document.querySelectorAll('#oneHandSeg button').forEach(b => b.classList.toggle('active', b.textContent.toLowerCase() === state.typing.oneHandedMode));
  document.getElementById('settingsLayoutList').innerHTML =
    makeSwitchRow('Show Number Row', '', state.typing.showNumberRow, "toggleTyping('showNumberRow')") +
    makeSwitchRow('Key Popup Preview', '', state.typing.keyPopupPreview, "toggleTyping('keyPopupPreview')") +
    makeSwitchRow('Key Click Sound', '', state.typing.keySoundEnabled, "toggleTyping('keySoundEnabled')") +
    makeSwitchRow('Key Vibration', '', state.typing.vibrationEnabled, "toggleTyping('vibrationEnabled')") +
    makeSwitchRow('Dashboard Light Mode', '', state.appTheme === 'light', "toggleAppTheme()");

  document.getElementById('privacyList').innerHTML =
    makeSwitchRow('Incognito Typing Mode', 'Pause learning & clipboard everywhere', state.privacy.incognitoMode, "togglePrivacy('incognitoMode')") +
    makeSwitchRow('Password Field Shield', 'Respect Android password flags', state.privacy.passwordProtection, "togglePrivacy('passwordProtection')") +
    makeSwitchRow('No Learning in Sensitive Fields', '', state.privacy.disableLearningInSensitive, "togglePrivacy('disableLearningInSensitive')") +
    makeSwitchRow('No Clipboard in Sensitive Fields', '', state.privacy.disableClipboardInSensitive, "togglePrivacy('disableClipboardInSensitive')") +
    makeSwitchRow('Collect Clipboard History', '', state.privacy.clipboardCollectionEnabled, "togglePrivacy('clipboardCollectionEnabled')");

  renderAllKeyboards();
}

// Init Drawer
document.getElementById('drawerList').innerHTML = NAV_ITEMS.map(n =>
  \`<button class="nav-item \${n[0]==='home'?'active':''}" data-id="\${n[0]}" onclick="go('\${n[0]}')"><span class="ico">\${n[1]}</span>\${n[2]}</button>\`
).join('');

saveAndSync();
renderAll();
</script>
</body>
</html>
`;
