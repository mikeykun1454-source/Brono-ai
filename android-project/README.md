# BORNO AI — Write Naturally. Type Intelligently.

Production-structured native Kotlin Android Input Method Editor (`com.bornoai.keyboard`) combining:
- Real `InputMethodService` with custom themed Canvas `KeyboardView`
- Local Banglish Trie dictionary, repeated-letter normalizer, Levenshtein fuzzy matcher, and phonetic transliterator
- Context ranking, bigram next-word prediction, and privacy-respecting local preference learning
- 11 built-in themes + Gboard-level height, radius, spacing, transparency, font size, bottom padding, and one-handed modes
- Hardened offline `WebViewAssetLoader` control center synced reactively via Jetpack DataStore & Room SQLite
- Automatic password-field & incognito privacy shields
- Optional Firebase AI Logic + App Check template (`FIREBASE_AI_SETUP.md`)

## Build an APK on GitHub Actions (No PC Required)
1. Upload **this ZIP file without unzipping** to your GitHub repo root (any `*.zip` filename works — even Chrome's `(1)` copies).
2. Add `.github/workflows/build-apk.yml` (included inside this archive) to your repository.
3. Open **Actions** → wait for the green checkmark (✓).
4. Download **`BORNO-AI-debug-apk`** under **Artifacts**, unzip **that** download, and install `app-debug.apk`.

## Testing in Android Settings
1. Open **BORNO AI** app once to configure your theme and language.
2. Tap **Enable Keyboard** → toggle **BORNO AI Keyboard** on.
3. Tap **Select BORNO AI** → choose **BORNO AI Keyboard**.
4. Test typing in WhatsApp, Messenger, Chrome, or Notes (`ami vlo asi`, `tmi kmn acho`, `ajk amr mon valo nei`).

## Opening in Android Studio
Unzip `BORNO-AI-Android-Project.zip` and open the folder with **Android Studio Hedgehog/Iguana/Jellyfish/Koala+** (JDK 17).
