import { ANDROID_SINGLE_FILE_HTML } from './androidIndexHtml';

export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'html' | 'markdown' | 'yaml' | 'properties' | 'text';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    description: 'Root Gradle project settings',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "KEYNOVA"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    description: 'Top-level Gradle plugin versions',
    content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("com.google.devtools.ksp") version "2.0.20-1.0.24" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    description: 'App module build config (Debug + Release signing, DataStore, Room, WebKit, Security)',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.keynova.keyboard"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.keynova.keyboard"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        create("release") {
            // Configure via local.properties or CI environment variables — never commit keys.
            val storeFilePath = System.getenv("KEYNOVA_KEYSTORE_PATH")
            if (!storeFilePath.isNullOrBlank()) {
                storeFile = file(storeFilePath)
                storePassword = System.getenv("KEYNOVA_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KEYNOVA_KEY_ALIAS")
                keyPassword = System.getenv("KEYNOVA_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.webkit:webkit:1.11.0")
    implementation("androidx.datastore:datastore-preferences:1.1.1")
    implementation("androidx.security:security-crypto:1.1.0-alpha06")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // Room local SQLite database
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // JSON serialization
    implementation("org.json:json:20240303")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    description: 'Registers KeynovaInputMethodService, MainActivity, and minimal privacy-safe permissions',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Optional: Requested at runtime ONLY when the user explicitly taps Voice Typing -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <!-- Haptic feedback on key presses -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- INTERNET permission is omitted by default in the offline-first build.
         Uncomment ONLY if you integrate an optional user-consented GIF provider. -->
    <!-- <uses-permission android:name="android.permission.INTERNET" /> -->

    <application
        android:allowBackup="true"
        android:fullBackupContent="@xml/backup_rules"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.Keynova">

        <!-- Dashboard & Customization Studio (Hybrid single-file index.html in WebViewAssetLoader) -->
        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Real Android System Keyboard (IME) -->
        <service
            android:name=".ime.KeynovaInputMethodService"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD"
            android:exported="true">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/xml/method.xml',
    language: 'xml',
    description: 'IME metadata defining English (US) and Bengali (BD/IN) subtypes',
    content: `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.keynova.keyboard.ui.MainActivity"
    android:supportsSwitchingToNextInputMethod="true">

    <subtype
        android:label="@string/subtype_en_us"
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard"
        android:isAsciiCapable="true" />

    <subtype
        android:label="@string/subtype_bn_phonetic"
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard"
        android:isAsciiCapable="true" />

    <subtype
        android:label="@string/subtype_bn_direct"
        android:imeSubtypeLocale="bn_IN"
        android:imeSubtypeMode="keyboard"
        android:isAsciiCapable="false" />
</input-method>
`,
  },
  {
    path: 'app/src/main/res/xml/backup_rules.xml',
    language: 'xml',
    description: 'Excludes sensitive databases, clipboard, and encrypted preferences from cloud backups',
    content: `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <exclude domain="sharedpref" path="keynova_secure_prefs.xml" />
    <exclude domain="database" path="keynova_clipboard.db" />
</full-backup-content>
`,
  },
  {
    path: 'app/src/main/res/xml/data_extraction_rules.xml',
    language: 'xml',
    description: 'Android 12+ cloud/device-transfer exclusion rules for privacy',
    content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="keynova_secure_prefs.xml" />
        <exclude domain="database" path="keynova_clipboard.db" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="keynova_secure_prefs.xml" />
    </device-transfer>
</data-extraction-rules>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    description: 'Localized application & IME subtype strings',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">KEYNOVA</string>
    <string name="ime_name">KEYNOVA Keyboard</string>
    <string name="subtype_en_us">English (US)</string>
    <string name="subtype_bn_phonetic">বাংলা ফনেটিক (Bengali Phonetic)</string>
    <string name="subtype_bn_direct">বাংলা ডিরেক্ট (Bengali Direct)</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    description: 'Dark-first Material theme matching KEYNOVA obsidian visual language',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Keynova" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="android:windowBackground">#09090B</item>
        <item name="android:statusBarColor">#09090B</item>
        <item name="android:navigationBarColor">#09090B</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/engine/BengaliPhoneticEngine.kt',
    language: 'kotlin',
    description: 'Offline rule-based Bengali phonetic transliteration engine with kar, fola, ref, and conjuncts',
    content: `package com.keynova.keyboard.engine

/**
 * Rule-based offline Bengali phonetic transliteration engine (Avro-inspired).
 * Supports independent vowels, vowel signs (kar), conjuncts (juktakkhor),
 * fola, ref, chandrabindu, anusvara, visarga, numerals, and dari (।).
 */
object BengaliPhoneticEngine {

    private val independentVowels = linkedMapOf(
        "rri" to "ঋ", "ri" to "ঋ", "ee" to "ঈ", "oo" to "ঊ", "oi" to "ঐ", "OI" to "ঐ",
        "ou" to "ঔ", "OU" to "ঔ", "o" to "অ", "a" to "আ", "i" to "ই", "I" to "ঈ",
        "u" to "উ", "U" to "ঊ", "e" to "এ", "O" to "ও"
    )

    private val vowelSigns = linkedMapOf(
        "rri" to "ৃ", "ri" to "ৃ", "ee" to "ী", "oo" to "ূ", "oi" to "ৈ", "OI" to "ৈ",
        "ou" to "ৌ", "OU" to "ৌ", "o" to "", "a" to "া", "i" to "ি", "I" to "ী",
        "u" to "ু", "U" to "ূ", "e" to "ে", "O" to "ো"
    )

    private val consonants = linkedMapOf(
        "chh" to "ছ", "kSh" to "ক্ষ", "ksh" to "ক্ষ", "kkh" to "ক্ষ",
        "jng" to "জ্ঞ", "jny" to "জ্ঞ", "Ng" to "ঙ", "ng" to "ং",
        "kh" to "খ", "gh" to "ঘ", "ch" to "চ", "jh" to "ঝ",
        "Th" to "ঠ", "Dh" to "ঢ", "th" to "থ", "dh" to "ধ",
        "ph" to "ফ", "bh" to "ভ", "sh" to "শ", "Sh" to "ষ",
        "Rh" to "ঢ়", "rh" to "ড়",
        "k" to "ক", "g" to "গ", "c" to "চ", "j" to "জ", "J" to "য",
        "T" to "ট", "D" to "ড", "N" to "ণ", "t" to "ত", "d" to "দ",
        "n" to "ন", "p" to "প", "f" to "ফ", "b" to "ব", "v" to "ভ",
        "m" to "ম", "z" to "য", "y" to "য়", "Y" to "য়", "r" to "র",
        "l" to "ল", "S" to "শ", "s" to "স", "h" to "হ", "R" to "ড়", "w" to "ও"
    )

    private val specialTokens = linkedMapOf(
        "t\`\`" to "ৎ", "\`\`" to "্", "\\\\" to "্", "^^" to "ঁ", "^" to "ঁ", ":" to "ঃ",
        "0" to "০", "1" to "১", "2" to "২", "3" to "৩", "4" to "৪",
        "5" to "৫", "6" to "৬", "7" to "৭", "8" to "৮", "9" to "৯", "." to "।"
    )

    private val phraseOverrides = mapOf(
        "ami" to "আমি", "tumi" to "তুমি", "apni" to "আপনি", "amra" to "আমরা",
        "bangla" to "বাংলা", "bangladesh" to "বাংলাদেশ", "dhaka" to "ঢাকা",
        "bhalo" to "ভালো", "valo" to "ভালো", "kemon" to "কেমন", "acho" to "আছো",
        "achen" to "আছেন", "achi" to "আছি", "dhonnobad" to "ধন্যবাদ",
        "shagotom" to "স্বাগতম", "bhalobashi" to "ভালোবাসি", "valobashi" to "ভালোবাসি",
        "bondhu" to "বন্ধু", "shokal" to "সকাল", "shondha" to "সন্ধ্যা",
        "sundor" to "সুন্দর", "brishti" to "বৃষ্টি", "keynova" to "কীনোভা"
    )

    private fun matchPrefix(input: String, index: Int, map: Map<String, String>): String? {
        for (key in map.keys) {
            if (input.startsWith(key, index)) return key
        }
        return null
    }

    fun transliterate(
        input: String,
        convertNumerals: Boolean = true,
        convertPunctuation: Boolean = true
    ): String {
        if (input.isEmpty()) return ""
        val lower = input.lowercase()
        phraseOverrides[lower]?.let { if (input == lower) return it }

        val sb = StringBuilder()
        var i = 0
        var afterConsonant = false
        var hasHasantaPending = false

        while (i < input.length) {
            val spKey = matchPrefix(input, i, specialTokens)
            if (spKey != null) {
                when {
                    spKey.length == 1 && spKey[0].isDigit() && !convertNumerals -> sb.append(spKey)
                    spKey == "." && !convertPunctuation -> sb.append(".")
                    else -> sb.append(specialTokens[spKey])
                }
                hasHasantaPending = spKey == "\`\`" || spKey == "\\\\"
                afterConsonant = hasHasantaPending
                i += spKey.length
                continue
            }

            if (input.startsWith("rr", i) && !afterConsonant) {
                val nextCons = matchPrefix(input, i + 2, consonants)
                if (nextCons != null && nextCons != "r") {
                    sb.append("র্")
                    i += 2
                    afterConsonant = false
                    hasHasantaPending = true
                    continue
                }
            }

            val consKey = matchPrefix(input, i, consonants)
            if (consKey != null) {
                val bnCons = consonants[consKey]!!
                if (afterConsonant && !hasHasantaPending && sb.isNotEmpty()) {
                    val last = sb.last()
                    if (last !in setOf('ং', 'ঃ', 'ঁ', 'ৎ', '্') && bnCons != "ং") {
                        sb.append('্')
                    }
                }
                sb.append(bnCons)
                i += consKey.length
                afterConsonant = bnCons != "ং"
                hasHasantaPending = false
                continue
            }

            val vowelKey = matchPrefix(input, i, independentVowels)
            if (vowelKey != null) {
                sb.append(if (afterConsonant && !hasHasantaPending) vowelSigns[vowelKey] else independentVowels[vowelKey])
                i += vowelKey.length
                afterConsonant = false
                hasHasantaPending = false
                continue
            }

            sb.append(input[i])
            afterConsonant = false
            hasHasantaPending = false
            i++
        }
        return sb.toString()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/engine/SmartTypingEngine.kt',
    language: 'kotlin',
    description: 'Local prefix predictions, auto-correction, next-word engine, and custom shortcut expander',
    content: `package com.keynova.keyboard.engine

import com.keynova.keyboard.data.DictionaryEntity
import com.keynova.keyboard.data.ShortcutEntity

class SmartTypingEngine {
    private val commonEnglish = listOf(
        "the", "and", "hello", "thanks", "thank", "you", "good", "morning", "night",
        "please", "sorry", "welcome", "keyboard", "android", "privacy", "custom", "message"
    )
    private val commonBengali = listOf(
        "আমি", "তুমি", "আপনি", "বাংলা", "বাংলাদেশ", "ভালো", "কেমন", "ধন্যবাদ", "স্বাগতম", "শুভ", "সকাল"
    )
    private val typoMap = mapOf(
        "teh" to "the", "adn" to "and", "waht" to "what", "thier" to "their",
        "recieve" to "receive", "becuase" to "because", "keybaord" to "keyboard",
        "thnaks" to "thanks", "wiht" to "with"
    )

    fun suggest(
        currentWord: String,
        language: String,
        isSensitive: Boolean,
        dictionary: List<DictionaryEntity>,
        shortcuts: List<ShortcutEntity>,
        convertNumerals: Boolean,
        convertPunctuation: Boolean
    ): List<String> {
        if (isSensitive) return emptyList()
        val results = LinkedHashSet<String>()
        if (currentWord.isBlank()) {
            return if (language.startsWith("bn")) listOf("আমি", "ধন্যবাদ", "ভালো") else listOf("Hello", "Thanks", "Good")
        }

        val lower = currentWord.lowercase()
        shortcuts.firstOrNull { it.trigger.equals(lower, ignoreCase = true) }?.let {
            results.add(it.expansion)
        }

        if (language == "bn-phonetic" || language == "mixed") {
            val translit = BengaliPhoneticEngine.transliterate(currentWord, convertNumerals, convertPunctuation)
            if (translit.isNotBlank()) results.add(translit)
        }

        typoMap[lower]?.let { results.add(it) }

        dictionary.filter { it.word.startsWith(currentWord, ignoreCase = true) }
            .sortedByDescending { it.frequency }
            .take(3)
            .forEach { results.add(it.word) }

        val pool = if (language == "bn-direct") commonBengali else commonEnglish
        pool.filter { it.startsWith(currentWord, ignoreCase = true) && !it.equals(currentWord, ignoreCase = true) }
            .take(3)
            .forEach { results.add(it) }

        return results.take(4).toList()
    }

    fun autoCorrect(word: String): String? = typoMap[word.lowercase()]
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/data/KeynovaPreferences.kt',
    language: 'kotlin',
    description: 'Full AndroidX DataStore Preferences storing theme colors, geometry, language, typing, and privacy settings',
    content: `package com.keynova.keyboard.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONObject

private val Context.dataStore by preferencesDataStore(name = "keynova_prefs")

data class KeynovaConfig(
    val activeThemeId: String = "premium-purple",
    val keyboardBg: String = "#0B0812",
    val keyBg: String = "#1D172B",
    val keySpecialBg: String = "#130E1D",
    val keyText: String = "#F5F3FF",
    val accentColor: String = "#8B5CF6",
    val accentText: String = "#FFFFFF",
    val toolbarBg: String = "#09060F",
    val toolbarText: String = "#DDD6FE",
    val keyRadiusDp: Int = 11,
    val keySpacingDp: Int = 5,
    val rgbBorder: Boolean = false,
    val language: String = "mixed",
    val numeralSystem: String = "en",
    val bengaliPunctuation: Boolean = true,
    val keyboardHeightDp: Int = 264,
    val showNumberRow: Boolean = true,
    val wordPrediction: Boolean = true,
    val nextWordSuggestions: Boolean = true,
    val autoCorrection: Boolean = true,
    val doubleSpacePeriod: Boolean = true,
    val vibrationEnabled: Boolean = true,
    val vibrationStrengthMs: Int = 15,
    val keySoundEnabled: Boolean = true,
    val oneHandedMode: String = "off",
    val incognitoMode: Boolean = false,
    val passwordProtection: Boolean = true,
    val clipboardCollectionEnabled: Boolean = true
)

class KeynovaPreferences(private val context: Context) {
    private object Keys {
        val THEME_ID = stringPreferencesKey("active_theme_id")
        val KB_BG = stringPreferencesKey("kb_bg")
        val KEY_BG = stringPreferencesKey("key_bg")
        val KEY_SPEC_BG = stringPreferencesKey("key_spec_bg")
        val KEY_TEXT = stringPreferencesKey("key_text")
        val ACCENT = stringPreferencesKey("accent_color")
        val ACCENT_TEXT = stringPreferencesKey("accent_text")
        val BAR_BG = stringPreferencesKey("toolbar_bg")
        val BAR_TEXT = stringPreferencesKey("toolbar_text")
        val RADIUS_DP = intPreferencesKey("key_radius_dp")
        val SPACING_DP = intPreferencesKey("key_spacing_dp")
        val RGB_BORDER = booleanPreferencesKey("rgb_border")
        val LANGUAGE = stringPreferencesKey("language")
        val NUMERALS = stringPreferencesKey("numeral_system")
        val BN_PUNCT = booleanPreferencesKey("bengali_punctuation")
        val HEIGHT_DP = intPreferencesKey("keyboard_height_dp")
        val NUMBER_ROW = booleanPreferencesKey("show_number_row")
        val PREDICTION = booleanPreferencesKey("word_prediction")
        val NEXT_WORD = booleanPreferencesKey("next_word_suggestions")
        val AUTO_CORRECT = booleanPreferencesKey("auto_correction")
        val DOUBLE_SPACE = booleanPreferencesKey("double_space_period")
        val VIBRATION = booleanPreferencesKey("vibration_enabled")
        val VIBRATION_MS = intPreferencesKey("vibration_strength_ms")
        val SOUND = booleanPreferencesKey("key_sound_enabled")
        val ONE_HAND = stringPreferencesKey("one_handed_mode")
        val INCOGNITO = booleanPreferencesKey("incognito_mode")
        val PWD_PROTECT = booleanPreferencesKey("password_protection")
        val CLIP_COLLECT = booleanPreferencesKey("clipboard_collection")
    }

    val configFlow: Flow<KeynovaConfig> = context.dataStore.data.map { p ->
        KeynovaConfig(
            activeThemeId = p[Keys.THEME_ID] ?: "premium-purple",
            keyboardBg = p[Keys.KB_BG] ?: "#0B0812",
            keyBg = p[Keys.KEY_BG] ?: "#1D172B",
            keySpecialBg = p[Keys.KEY_SPEC_BG] ?: "#130E1D",
            keyText = p[Keys.KEY_TEXT] ?: "#F5F3FF",
            accentColor = p[Keys.ACCENT] ?: "#8B5CF6",
            accentText = p[Keys.ACCENT_TEXT] ?: "#FFFFFF",
            toolbarBg = p[Keys.BAR_BG] ?: "#09060F",
            toolbarText = p[Keys.BAR_TEXT] ?: "#DDD6FE",
            keyRadiusDp = p[Keys.RADIUS_DP] ?: 11,
            keySpacingDp = p[Keys.SPACING_DP] ?: 5,
            rgbBorder = p[Keys.RGB_BORDER] ?: false,
            language = p[Keys.LANGUAGE] ?: "mixed",
            numeralSystem = p[Keys.NUMERALS] ?: "en",
            bengaliPunctuation = p[Keys.BN_PUNCT] ?: true,
            keyboardHeightDp = p[Keys.HEIGHT_DP] ?: 264,
            showNumberRow = p[Keys.NUMBER_ROW] ?: true,
            wordPrediction = p[Keys.PREDICTION] ?: true,
            nextWordSuggestions = p[Keys.NEXT_WORD] ?: true,
            autoCorrection = p[Keys.AUTO_CORRECT] ?: true,
            doubleSpacePeriod = p[Keys.DOUBLE_SPACE] ?: true,
            vibrationEnabled = p[Keys.VIBRATION] ?: true,
            vibrationStrengthMs = p[Keys.VIBRATION_MS] ?: 15,
            keySoundEnabled = p[Keys.SOUND] ?: true,
            oneHandedMode = p[Keys.ONE_HAND] ?: "off",
            incognitoMode = p[Keys.INCOGNITO] ?: false,
            passwordProtection = p[Keys.PWD_PROTECT] ?: true,
            clipboardCollectionEnabled = p[Keys.CLIP_COLLECT] ?: true
        )
    }

    suspend fun applyJsonFromBridge(jsonString: String) {
        val root = JSONObject(jsonString)
        val theme = root.optJSONObject("theme")
        val typing = root.optJSONObject("typing")
        val privacy = root.optJSONObject("privacy")
        context.dataStore.edit { p ->
            p[Keys.THEME_ID] = root.optString("activeThemeId", "premium-purple")
            p[Keys.LANGUAGE] = root.optString("language", "mixed")
            p[Keys.NUMERALS] = root.optString("numeralSystem", "en")
            p[Keys.BN_PUNCT] = root.optBoolean("bengaliPunctuation", true)
            if (theme != null) {
                p[Keys.KB_BG] = theme.optString("keyboardBg", "#0B0812")
                p[Keys.KEY_BG] = theme.optString("keyBg", "#1D172B")
                p[Keys.KEY_SPEC_BG] = theme.optString("keySpecialBg", "#130E1D")
                p[Keys.KEY_TEXT] = theme.optString("keyText", "#F5F3FF")
                p[Keys.ACCENT] = theme.optString("accentColor", "#8B5CF6")
                p[Keys.ACCENT_TEXT] = theme.optString("accentText", "#FFFFFF")
                p[Keys.BAR_BG] = theme.optString("toolbarBg", "#09060F")
                p[Keys.BAR_TEXT] = theme.optString("toolbarText", "#DDD6FE")
                p[Keys.RADIUS_DP] = theme.optInt("keyRadius", 11).coerceIn(0, 22)
                p[Keys.SPACING_DP] = theme.optInt("keySpacing", 5).coerceIn(2, 12)
                p[Keys.RGB_BORDER] = theme.optBoolean("rgbBorder", false)
            }
            if (typing != null) {
                p[Keys.HEIGHT_DP] = typing.optInt("keyboardHeight", 264).coerceIn(210, 340)
                p[Keys.NUMBER_ROW] = typing.optBoolean("showNumberRow", true)
                p[Keys.PREDICTION] = typing.optBoolean("wordPrediction", true)
                p[Keys.NEXT_WORD] = typing.optBoolean("nextWordSuggestions", true)
                p[Keys.AUTO_CORRECT] = typing.optBoolean("autoCorrection", true)
                p[Keys.DOUBLE_SPACE] = typing.optBoolean("doubleSpacePeriod", true)
                p[Keys.VIBRATION] = typing.optBoolean("vibrationEnabled", true)
                p[Keys.VIBRATION_MS] = typing.optInt("vibrationStrength", 15).coerceIn(5, 50)
                p[Keys.SOUND] = typing.optBoolean("keySoundEnabled", true)
                p[Keys.ONE_HAND] = typing.optString("oneHandedMode", "off")
            }
            if (privacy != null) {
                p[Keys.INCOGNITO] = privacy.optBoolean("incognitoMode", false)
                p[Keys.PWD_PROTECT] = privacy.optBoolean("passwordProtection", true)
                p[Keys.CLIP_COLLECT] = privacy.optBoolean("clipboardCollectionEnabled", true)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/data/KeynovaDatabase.kt',
    language: 'kotlin',
    description: 'Room SQLite database for personal dictionary, shortcuts, and non-sensitive clipboard items',
    content: `package com.keynova.keyboard.data

import android.content.Context
import androidx.room.*

@Entity(tableName = "dictionary")
data class DictionaryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val word: String,
    val lang: String,
    val frequency: Int = 1
)

@Entity(tableName = "shortcuts")
data class ShortcutEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val trigger: String,
    val expansion: String,
    val lang: String = "any"
)

@Entity(tableName = "clipboard_items")
data class ClipboardEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val text: String,
    val pinned: Boolean = false,
    val timestamp: Long = System.currentTimeMillis()
)

@Dao
interface DictionaryDao {
    @Query("SELECT * FROM dictionary ORDER BY frequency DESC LIMIT 200")
    suspend fun getAll(): List<DictionaryEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(entries: List<DictionaryEntity>)

    @Query("DELETE FROM dictionary")
    suspend fun clearAll()
}

@Dao
interface ShortcutDao {
    @Query("SELECT * FROM shortcuts")
    suspend fun getAll(): List<ShortcutEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(entries: List<ShortcutEntity>)

    @Query("DELETE FROM shortcuts")
    suspend fun clearAll()
}

@Dao
interface ClipboardDao {
    @Query("SELECT * FROM clipboard_items ORDER BY pinned DESC, timestamp DESC LIMIT 50")
    suspend fun getRecent(): List<ClipboardEntity>

    @Insert
    suspend fun insertAll(entries: List<ClipboardEntity>)

    @Query("DELETE FROM clipboard_items")
    suspend fun clearAll()
}

@Database(
    entities = [DictionaryEntity::class, ShortcutEntity::class, ClipboardEntity::class],
    version = 1,
    exportSchema = false
)
abstract class KeynovaDatabase : RoomDatabase() {
    abstract fun dictionaryDao(): DictionaryDao
    abstract fun shortcutDao(): ShortcutDao
    abstract fun clipboardDao(): ClipboardDao

    companion object {
        @Volatile private var INSTANCE: KeynovaDatabase? = null

        fun get(context: Context): KeynovaDatabase = INSTANCE ?: synchronized(this) {
            INSTANCE ?: Room.databaseBuilder(
                context.applicationContext,
                KeynovaDatabase::class.java,
                "keynova_local.db"
            ).build().also { INSTANCE = it }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/ime/KeynovaInputMethodService.kt',
    language: 'kotlin',
    description: 'Core Android InputMethodService handling real typing, sensitive field protection, Bengali phonetic composing, and voice recognition',
    content: `package com.keynova.keyboard.ime

import android.content.Intent
import android.content.pm.PackageManager
import android.inputmethodservice.InputMethodService
import android.media.AudioManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.text.InputType
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import androidx.core.content.ContextCompat
import com.keynova.keyboard.data.KeynovaConfig
import com.keynova.keyboard.data.KeynovaDatabase
import com.keynova.keyboard.data.KeynovaPreferences
import com.keynova.keyboard.engine.BengaliPhoneticEngine
import com.keynova.keyboard.engine.SmartTypingEngine
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.collectLatest

class KeynovaInputMethodService : InputMethodService() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var preferences: KeynovaPreferences
    private lateinit var database: KeynovaDatabase
    private val typingEngine = SmartTypingEngine()

    private var config = KeynovaConfig()
    private var keyboardView: KeynovaKeyboardView? = null
    private var speechRecognizer: SpeechRecognizer? = null
    private var isSensitiveField = false
    private var lastSpaceMs = 0L
    private val composingBuffer = StringBuilder()

    override fun onCreate() {
        super.onCreate()
        preferences = KeynovaPreferences(this)
        database = KeynovaDatabase.get(this)

        serviceScope.launch {
            preferences.configFlow.collectLatest { latest ->
                config = latest
                isSensitiveField = detectSensitiveEditor(currentInputEditorInfo)
                keyboardView?.applyConfig(latest, isSensitiveField)
                reloadClipboard()
            }
        }
    }

    override fun onCreateInputView(): View {
        val view = KeynovaKeyboardView(this).apply {
            onKeyCommitted = { ch -> handleCharacter(ch) }
            onBackspace = { handleBackspace() }
            onSpace = { handleSpace() }
            onEnter = { handleEnter() }
            onLanguageCycle = { cycleLanguage() }
            onSuggestionClicked = { suggestion -> commitSuggestion(suggestion) }
            onVoiceRequested = { toggleVoiceTyping() }
            onOpenSettings = {
                startActivity(
                    Intent(
                        this@KeynovaInputMethodService,
                        com.keynova.keyboard.ui.MainActivity::class.java
                    ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
                )
            }
            onToggleIncognito = {
                val nextIncognito = !config.incognitoMode
                config = config.copy(incognitoMode = nextIncognito)
                isSensitiveField = detectSensitiveEditor(currentInputEditorInfo)
                if (isSensitiveField) {
                    composingBuffer.clear()
                    keyboardView?.updateSuggestions(emptyList())
                }
                keyboardView?.applyConfig(config, isSensitiveField)
                reloadClipboard()
            }
            onToggleOneHanded = {
                val nextMode = when (config.oneHandedMode) {
                    "off" -> "right"
                    "right" -> "left"
                    else -> "off"
                }
                config = config.copy(oneHandedMode = nextMode)
                keyboardView?.applyConfig(config, isSensitiveField)
            }
            applyConfig(config, isSensitiveField)
        }
        keyboardView = view
        reloadClipboard()
        return view
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        composingBuffer.clear()
        isSensitiveField = detectSensitiveEditor(info)
        keyboardView?.applyConfig(config, isSensitiveField)
        keyboardView?.updateSuggestions(emptyList())
        reloadClipboard()
    }

    private fun reloadClipboard() {
        if (isSensitiveField || !config.clipboardCollectionEnabled) {
            keyboardView?.updateClipboardItems(emptyList())
            return
        }
        serviceScope.launch(Dispatchers.IO) {
            val items = runCatching {
                database.clipboardDao().getRecent().map { it.text }
            }.getOrDefault(emptyList())
            withContext(Dispatchers.Main) {
                keyboardView?.updateClipboardItems(items)
            }
        }
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        super.onFinishInputView(finishingInput)
        composingBuffer.clear()
        speechRecognizer?.stopListening()
    }

    override fun onDestroy() {
        super.onDestroy()
        speechRecognizer?.destroy()
        serviceScope.cancel()
    }

    private fun detectSensitiveEditor(info: EditorInfo?): Boolean {
        if (config.incognitoMode) return true
        if (info == null) return false
        val variation = info.inputType and InputType.TYPE_MASK_VARIATION
        val isPassword = variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD ||
            variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD
        val noLearning = (info.imeOptions and EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING) != 0
        return (isPassword && config.passwordProtection) || noLearning
    }

    private fun handleCharacter(ch: String) {
        val ic = currentInputConnection ?: return
        triggerFeedback(false)

        if (config.language == "bn-phonetic" && !isSensitiveField && ch.length == 1 && ch[0].isLetterOrDigit()) {
            composingBuffer.append(ch)
            val preview = BengaliPhoneticEngine.transliterate(
                composingBuffer.toString(),
                convertNumerals = config.numeralSystem == "bn",
                convertPunctuation = config.bengaliPunctuation
            )
            ic.setComposingText(preview, 1)
            refreshSuggestions(composingBuffer.toString())
        } else {
            if (composingBuffer.isNotEmpty()) {
                ic.finishComposingText()
                composingBuffer.clear()
            }
            ic.commitText(ch, 1)
            refreshSuggestions(getCurrentWordBeforeCursor())
        }
    }

    private fun handleBackspace() {
        val ic = currentInputConnection ?: return
        triggerFeedback(true)
        if (composingBuffer.isNotEmpty()) {
            composingBuffer.deleteCharAt(composingBuffer.length - 1)
            if (composingBuffer.isEmpty()) {
                ic.commitText("", 1)
            } else {
                val preview = BengaliPhoneticEngine.transliterate(
                    composingBuffer.toString(),
                    config.numeralSystem == "bn",
                    config.bengaliPunctuation
                )
                ic.setComposingText(preview, 1)
            }
            refreshSuggestions(composingBuffer.toString())
        } else {
            ic.deleteSurroundingText(1, 0)
            refreshSuggestions(getCurrentWordBeforeCursor())
        }
    }

    private fun handleSpace() {
        val ic = currentInputConnection ?: return
        triggerFeedback(true)
        val now = System.currentTimeMillis()

        if (composingBuffer.isNotEmpty()) {
            val committed = BengaliPhoneticEngine.transliterate(
                composingBuffer.toString(),
                config.numeralSystem == "bn",
                config.bengaliPunctuation
            )
            ic.commitText("$committed ", 1)
            composingBuffer.clear()
            keyboardView?.updateSuggestions(emptyList())
            lastSpaceMs = now
            return
        }

        if (config.doubleSpacePeriod && now - lastSpaceMs < 350) {
            val before = ic.getTextBeforeCursor(2, 0)?.toString() ?: ""
            if (before.endsWith(" ") && before.length == 2 && !before[0].isWhitespace()) {
                ic.deleteSurroundingText(1, 0)
                val punct = if (config.language.startsWith("bn") && config.bengaliPunctuation) "। " else ". "
                ic.commitText(punct, 1)
                lastSpaceMs = 0L
                return
            }
        }

        if (config.autoCorrection && !isSensitiveField && config.language == "en") {
            val word = getCurrentWordBeforeCursor()
            val fixed = typingEngine.autoCorrect(word)
            if (fixed != null) {
                ic.deleteSurroundingText(word.length, 0)
                ic.commitText("$fixed ", 1)
                lastSpaceMs = now
                return
            }
        }

        ic.commitText(" ", 1)
        lastSpaceMs = now
    }

    private fun handleEnter() {
        val ic = currentInputConnection ?: return
        triggerFeedback(true)
        if (composingBuffer.isNotEmpty()) {
            ic.finishComposingText()
            composingBuffer.clear()
        }
        val action = currentInputEditorInfo?.imeOptions?.and(EditorInfo.IME_MASK_ACTION)
            ?: EditorInfo.IME_ACTION_UNSPECIFIED
        if (action == EditorInfo.IME_ACTION_SEARCH || action == EditorInfo.IME_ACTION_SEND ||
            action == EditorInfo.IME_ACTION_GO || action == EditorInfo.IME_ACTION_DONE
        ) {
            ic.performEditorAction(action)
        } else {
            sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER)
        }
    }

    private fun cycleLanguage() {
        val order = listOf("en", "bn-phonetic", "bn-direct", "mixed")
        val next = order[(order.indexOf(config.language) + 1) % order.size]
        config = config.copy(language = next)
        composingBuffer.clear()
        keyboardView?.applyConfig(config, isSensitiveField)
    }

    private fun commitSuggestion(text: String) {
        val ic = currentInputConnection ?: return
        if (composingBuffer.isNotEmpty()) {
            ic.commitText("$text ", 1)
            composingBuffer.clear()
        } else {
            val word = getCurrentWordBeforeCursor()
            if (word.isNotEmpty()) ic.deleteSurroundingText(word.length, 0)
            ic.commitText("$text ", 1)
        }
        keyboardView?.updateSuggestions(emptyList())
    }

    private fun getCurrentWordBeforeCursor(): String {
        val before = currentInputConnection?.getTextBeforeCursor(32, 0)?.toString() ?: return ""
        return before.takeLastWhile { !it.isWhitespace() }
    }

    private fun refreshSuggestions(word: String) {
        if (isSensitiveField || !config.wordPrediction || (word.isBlank() && !config.nextWordSuggestions)) {
            keyboardView?.updateSuggestions(emptyList())
            return
        }
        serviceScope.launch(Dispatchers.IO) {
            val dict = database.dictionaryDao().getAll()
            val sc = database.shortcutDao().getAll()
            val list = typingEngine.suggest(
                word, config.language, isSensitiveField, dict, sc,
                config.numeralSystem == "bn", config.bengaliPunctuation
            )
            withContext(Dispatchers.Main) {
                keyboardView?.updateSuggestions(list)
            }
        }
    }

    private fun toggleVoiceTyping() {
        val granted = ContextCompat.checkSelfPermission(this, android.Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        if (!granted || !SpeechRecognizer.isRecognitionAvailable(this)) return

        if (speechRecognizer == null) {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onResults(results: android.os.Bundle?) {
                        val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                        if (!text.isNullOrBlank()) currentInputConnection?.commitText("$text ", 1)
                    }
                    override fun onReadyForSpeech(p0: android.os.Bundle?) {}
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(p0: Float) {}
                    override fun onBufferReceived(p0: ByteArray?) {}
                    override fun onEndOfSpeech() {}
                    override fun onError(p0: Int) {}
                    override fun onPartialResults(p0: android.os.Bundle?) {}
                    override fun onEvent(p0: Int, p1: android.os.Bundle?) {}
                })
            }
        }
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, if (config.language.startsWith("bn")) "bn-BD" else "en-US")
        }
        speechRecognizer?.startListening(intent)
    }

    private fun triggerFeedback(isSpecial: Boolean) {
        if (config.vibrationEnabled) {
            keyboardView?.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val vib = getSystemService(VIBRATOR_SERVICE) as? Vibrator
                val baseMs = config.vibrationStrengthMs.coerceIn(5, 50).toLong()
                val durationMs = if (isSpecial) (baseMs + 5L).coerceAtMost(60L) else baseMs
                vib?.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
            }
        }
        if (config.keySoundEnabled) {
            val audio = getSystemService(AUDIO_SERVICE) as? AudioManager
            audio?.playSoundEffect(
                if (isSpecial) AudioManager.FX_KEYPRESS_SPACEBAR else AudioManager.FX_KEYPRESS_STANDARD
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/ime/KeynovaKeyboardView.kt',
    language: 'kotlin',
    description: 'Themed native Canvas keyboard with toolbar icons, inline Emoji & Clipboard drawers, number row, Bengali modifiers, and one-handed mode',
    content: `package com.keynova.keyboard.ime

import android.content.Context
import android.graphics.*
import android.view.MotionEvent
import android.view.View
import com.keynova.keyboard.data.KeynovaConfig
import kotlin.math.max

class KeynovaKeyboardView(context: Context) : View(context) {

    var onKeyCommitted: ((String) -> Unit)? = null
    var onBackspace: (() -> Unit)? = null
    var onSpace: (() -> Unit)? = null
    var onEnter: (() -> Unit)? = null
    var onLanguageCycle: (() -> Unit)? = null
    var onSuggestionClicked: ((String) -> Unit)? = null
    var onVoiceRequested: (() -> Unit)? = null
    var onOpenSettings: (() -> Unit)? = null
    var onToggleIncognito: (() -> Unit)? = null
    var onToggleOneHanded: (() -> Unit)? = null

    private var config = KeynovaConfig()
    private var isSensitive = false
    private var isShift = false
    private var isSymbols = false
    private var drawerMode = "none" // none | emoji | clipboard
    private var suggestions: List<String> = emptyList()
    private var clipboardItems: List<String> = emptyList()

    private val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val barPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val keyPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val specPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val accentPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }

    private data class KeyRect(val label: String, val code: String, val rect: RectF)
    private val keyRects = mutableListOf<KeyRect>()

    private val emojiPalette = listOf(
        "😀","😄","😁","😂","🥹","😊","🥰","😍","😎","🤔","🤗","🥳","🔥","✨","💯",
        "👍","👏","🙌","🙏","🤝","✌️","🫶","👋","💪","❤️","💜","💙","🤍","🌙","☕"
    )

    fun applyConfig(newConfig: KeynovaConfig, sensitive: Boolean) {
        config = newConfig
        isSensitive = sensitive
        if (sensitive && drawerMode == "clipboard") drawerMode = "none"
        requestLayout()
        invalidate()
    }

    fun updateSuggestions(items: List<String>) {
        suggestions = items
        invalidate()
    }

    fun updateClipboardItems(items: List<String>) {
        clipboardItems = items
        if (drawerMode == "clipboard") invalidate()
    }

    private fun safeColor(hex: String, fallback: String): Int =
        runCatching { Color.parseColor(hex) }.getOrElse { Color.parseColor(fallback) }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val density = resources.displayMetrics.density
        val toolbarPx = 44f * density
        val totalHeight = (config.keyboardHeightDp * density + toolbarPx).toInt()
        setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), max(totalHeight, 480))
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val density = resources.displayMetrics.density
        val gap = config.keySpacingDp * density
        val radius = config.keyRadiusDp * density
        val toolbarH = 44f * density

        val colBg = safeColor(config.keyboardBg, "#0B0812")
        val colBar = safeColor(config.toolbarBg, "#09060F")
        val colKey = safeColor(config.keyBg, "#1D172B")
        val colSpec = safeColor(config.keySpecialBg, "#130E1D")
        val colText = safeColor(config.keyText, "#F5F3FF")
        val colBarText = safeColor(config.toolbarText, "#DDD6FE")
        val colAccent = safeColor(config.accentColor, "#8B5CF6")
        val colAccentText = safeColor(config.accentText, "#FFFFFF")

        bgPaint.color = colBg
        barPaint.color = colBar
        keyPaint.color = colKey
        specPaint.color = colSpec
        accentPaint.color = colAccent
        borderPaint.color = if (config.rgbBorder) colAccent else Color.argb(26, 255, 255, 255)
        borderPaint.strokeWidth = if (config.rgbBorder) 2.2f * density else 0.8f * density

        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), bgPaint)
        canvas.drawRect(0f, 0f, width.toFloat(), toolbarH, barPaint)

        keyRects.clear()

        // Toolbar left icons: Emoji, Clipboard, Settings
        val iconW = 38f * density
        val leftTools = listOf(
            "TOOL:EMOJI" to "😊",
            "TOOL:CLIP" to "📋",
            "TOOL:SETTINGS" to "⚙"
        )
        leftTools.forEachIndexed { idx, (code, glyph) ->
            val r = RectF(idx * iconW + 2f, 4f * density, (idx + 1) * iconW, toolbarH - 4f * density)
            if ((code == "TOOL:EMOJI" && drawerMode == "emoji") || (code == "TOOL:CLIP" && drawerMode == "clipboard")) {
                canvas.drawRoundRect(r, 8f * density, 8f * density, accentPaint)
                textPaint.color = colAccentText
            } else {
                textPaint.color = if (code == "TOOL:CLIP" && isSensitive) Color.argb(90, 200, 200, 200) else colBarText
            }
            textPaint.textSize = 15f * density
            canvas.drawText(glyph, r.centerX(), r.centerY() + 5f * density, textPaint)
            keyRects.add(KeyRect(glyph, code, r))
        }

        // Toolbar right icons: Incognito, Mic
        val rightTools = listOf(
            "TOOL:MIC" to "🎙",
            "TOOL:INCOG" to "👁"
        )
        rightTools.forEachIndexed { idx, (code, glyph) ->
            val right = width - idx * iconW - 2f
            val r = RectF(right - iconW, 4f * density, right, toolbarH - 4f * density)
            if (code == "TOOL:INCOG" && config.incognitoMode) {
                canvas.drawRoundRect(r, 8f * density, 8f * density, accentPaint)
                textPaint.color = colAccentText
            } else {
                textPaint.color = colBarText
            }
            textPaint.textSize = 14f * density
            canvas.drawText(glyph, r.centerX(), r.centerY() + 5f * density, textPaint)
            keyRects.add(KeyRect(glyph, code, r))
        }

        // Center suggestions OR privacy shield notice
        val centerL = leftTools.size * iconW + 4f * density
        val centerR = width - rightTools.size * iconW - 4f * density
        val centerW = max(centerR - centerL, 40f)
        if (isSensitive) {
            textPaint.color = colAccent
            textPaint.textSize = 11.5f * density
            canvas.drawText("Private mode · paused", (centerL + centerR) / 2f, toolbarH * 0.63f, textPaint)
        } else if (suggestions.isNotEmpty() && drawerMode == "none") {
            val slotW = centerW / suggestions.size
            textPaint.color = colBarText
            textPaint.textSize = 13f * density
            suggestions.forEachIndexed { idx, s ->
                val r = RectF(centerL + idx * slotW, 0f, centerL + (idx + 1) * slotW, toolbarH)
                keyRects.add(KeyRect(s, "SUG:$s", r))
                canvas.drawText(s, r.centerX(), r.centerY() + 5f * density, textPaint)
            }
        }

        // Inline Drawer: Emoji Picker
        if (drawerMode == "emoji") {
            val cols = 6
            val rows = 5
            val cellW = (width - gap * (cols + 1)) / cols
            val cellH = (height - toolbarH - gap * (rows + 1)) / rows
            textPaint.textSize = 21f * density
            emojiPalette.forEachIndexed { i, em ->
                val rIdx = i / cols
                val cIdx = i % cols
                val x = gap + cIdx * (cellW + gap)
                val y = toolbarH + gap + rIdx * (cellH + gap)
                val rect = RectF(x, y, x + cellW, y + cellH)
                canvas.drawRoundRect(rect, radius, radius, keyPaint)
                canvas.drawText(em, rect.centerX(), rect.centerY() + 7f * density, textPaint)
                keyRects.add(KeyRect(em, em, rect))
            }
            return
        }

        // Inline Drawer: Clipboard History
        if (drawerMode == "clipboard") {
            val items = clipboardItems.take(5)
            val pad = 8f * density
            if (items.isEmpty()) {
                textPaint.color = colBarText
                textPaint.textSize = 13f * density
                canvas.drawText("Clipboard empty — add snippets in KEYNOVA", width / 2f, (toolbarH + height) / 2f, textPaint)
            } else {
                val itemH = (height - toolbarH - pad * (items.size + 1)) / items.size
                textPaint.textSize = 13f * density
                textPaint.color = colText
                items.forEachIndexed { idx, txt ->
                    val y = toolbarH + pad + idx * (itemH + pad)
                    val rect = RectF(pad, y, width - pad, y + itemH)
                    canvas.drawRoundRect(rect, radius, radius, keyPaint)
                    canvas.drawRoundRect(rect, radius, radius, borderPaint)
                    val preview = if (txt.length > 42) txt.take(40) + "…" else txt
                    canvas.drawText(preview, rect.centerX(), rect.centerY() + 5f * density, textPaint)
                    keyRects.add(KeyRect(preview, "CLIP:$txt", rect))
                }
            }
            return
        }

        // Main Keyboard Rows
        val rowsList = mutableListOf<List<String>>()
        if (!isSymbols && config.showNumberRow) {
            rowsList.add(
                if (config.numeralSystem == "bn" || config.language == "bn-direct")
                    listOf("১","২","৩","৪","৫","৬","৭","৮","৯","০")
                else
                    listOf("1","2","3","4","5","6","7","8","9","0")
            )
        }
        if (!isSymbols && config.language == "bn-direct") {
            rowsList.add(listOf("ে","ৈ","ো","ৌ","্","ঁ","ৎ","।","্র","্য"))
        }
        if (isSymbols) {
            rowsList.add(listOf("1","2","3","4","5","6","7","8","9","0"))
            rowsList.add(listOf("@","#","$","_","&","-","+","(",")","/"))
            rowsList.add(listOf("ABC","*","\\"","'",":",";","!","?","⌫"))
            rowsList.add(listOf("ABC","🌐","KEYNOVA",".","↵"))
        } else if (config.language == "bn-direct") {
            rowsList.add(listOf("দ","ূ","ী","র","ট","এ","ু","ি","ও","প"))
            rowsList.add(listOf("া","স","ড","ত","গ","হ","জ","ক","ল"))
            rowsList.add(listOf("⇧","য়","শ","চ","আ","ব","ন","ম","⌫"))
            rowsList.add(listOf("?১২৩","🌐","বাংলা","।","↵"))
        } else {
            val l1 = listOf("q","w","e","r","t","y","u","i","o","p")
            val l2 = listOf("a","s","d","f","g","h","j","k","l")
            val l3 = listOf("z","x","c","v","b","n","m")
            rowsList.add(if (isShift) l1.map { it.uppercase() } else l1)
            rowsList.add(if (isShift) l2.map { it.uppercase() } else l2)
            rowsList.add(listOf("⇧") + (if (isShift) l3.map { it.uppercase() } else l3) + listOf("⌫"))
            rowsList.add(listOf("?123","🌐", if (config.language == "bn-phonetic") "অ→ক" else "EN", if (config.language.startsWith("bn") && config.bengaliPunctuation) "।" else ".", "↵"))
        }

        val deckOffset = when (config.oneHandedMode) {
            "left" -> 0f
            "right" -> width * 0.16f
            else -> 0f
        }
        val deckWidth = if (config.oneHandedMode == "off") width.toFloat() else width * 0.84f

        val availH = height - toolbarH - gap * 2
        val rowH = (availH / rowsList.size) - gap
        textPaint.textSize = 16f * density

        rowsList.forEachIndexed { rIdx, row ->
            val y = toolbarH + gap + rIdx * (rowH + gap)
            val totalWeight = row.sumOf { keyWeight(it) }
            var x = deckOffset + gap
            row.forEach { label ->
                val w = ((deckWidth - gap * (row.size + 1)) * (keyWeight(label) / totalWeight)).toFloat()
                val rect = RectF(x, y, x + w, y + rowH)
                val isAccent = label == "↵" || (label == "⇧" && isShift)
                val isSpec = label in setOf("⇧","⌫","?123","?১২৩","ABC","🌐",".","।")
                canvas.drawRoundRect(
                    rect, radius, radius,
                    when {
                        isAccent -> accentPaint
                        isSpec -> specPaint
                        else -> keyPaint
                    }
                )
                if (config.rgbBorder && !isAccent) {
                    canvas.drawRoundRect(rect, radius, radius, borderPaint)
                }
                textPaint.color = if (isAccent) colAccentText else colText
                textPaint.textSize = if (label.length > 2) 12.5f * density else 16f * density
                canvas.drawText(label, rect.centerX(), rect.centerY() + 5.5f * density, textPaint)
                keyRects.add(KeyRect(label, label, rect))
                x += w + gap
            }
        }
    }

    private fun keyWeight(label: String): Double = when (label) {
        "KEYNOVA", "EN", "বাংলা", "অ→ক" -> 4.0
        "⇧", "⌫", "↵", "?123", "?১২৩", "ABC" -> 1.4
        else -> 1.0
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (event.action == MotionEvent.ACTION_UP) {
            val hit = keyRects.firstOrNull { it.rect.contains(event.x, event.y) } ?: return true
            when {
                hit.code == "TOOL:EMOJI" -> { drawerMode = if (drawerMode == "emoji") "none" else "emoji"; invalidate() }
                hit.code == "TOOL:CLIP" -> { if (!isSensitive) { drawerMode = if (drawerMode == "clipboard") "none" else "clipboard"; invalidate() } }
                hit.code == "TOOL:SETTINGS" -> onOpenSettings?.invoke()
                hit.code == "TOOL:MIC" -> onVoiceRequested?.invoke()
                hit.code == "TOOL:INCOG" -> onToggleIncognito?.invoke()
                hit.code.startsWith("CLIP:") -> { onKeyCommitted?.invoke(hit.code.removePrefix("CLIP:")); drawerMode = "none"; invalidate() }
                hit.code.startsWith("SUG:") -> onSuggestionClicked?.invoke(hit.code.removePrefix("SUG:"))
                hit.code == "⌫" -> onBackspace?.invoke()
                hit.code == "↵" -> onEnter?.invoke()
                hit.code == "⇧" -> { isShift = !isShift; invalidate() }
                hit.code == "?123" || hit.code == "?১২৩" || hit.code == "ABC" -> { isSymbols = !isSymbols; invalidate() }
                hit.code == "🌐" -> onLanguageCycle?.invoke()
                hit.code in setOf("KEYNOVA", "EN", "বাংলা", "অ→ক") -> onSpace?.invoke()
                else -> {
                    onKeyCommitted?.invoke(hit.code)
                    if (isShift) { isShift = false; invalidate() }
                }
            }
            return true
        }
        return true
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/bridge/KeynovaBridge.kt',
    language: 'kotlin',
    description: 'Strict allow-listed JavaScript-to-Native bridge syncing preferences, theme colors, dictionary, shortcuts, and clipboard into DataStore + Room DB',
    content: `package com.keynova.keyboard.bridge

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.webkit.JavascriptInterface
import com.keynova.keyboard.data.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONObject

class KeynovaBridge(
    private val context: Context,
    private val preferences: KeynovaPreferences,
    private val onRequestMicPermission: () -> Unit
) {
    private val scope = CoroutineScope(Dispatchers.IO)
    private val database = KeynovaDatabase.get(context)

    @JavascriptInterface
    fun syncPreferences(json: String) {
        if (json.length > 200_000) return
        scope.launch {
            runCatching {
                preferences.applyJsonFromBridge(json)
                val root = JSONObject(json)

                root.optJSONArray("dictionary")?.let { arr ->
                    val list = mutableListOf<DictionaryEntity>()
                    for (i in 0 until arr.length().coerceAtMost(200)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val word = obj.optString("word").trim()
                        if (word.isNotEmpty()) {
                            list.add(DictionaryEntity(word = word, lang = obj.optString("lang", "en"), frequency = obj.optInt("frequency", 1)))
                        }
                    }
                    database.dictionaryDao().clearAll()
                    if (list.isNotEmpty()) database.dictionaryDao().insertAll(list)
                }

                root.optJSONArray("shortcuts")?.let { arr ->
                    val list = mutableListOf<ShortcutEntity>()
                    for (i in 0 until arr.length().coerceAtMost(100)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val t = obj.optString("trigger").trim()
                        val e = obj.optString("expansion").trim()
                        if (t.isNotEmpty() && e.isNotEmpty()) {
                            list.add(ShortcutEntity(trigger = t, expansion = e))
                        }
                    }
                    database.shortcutDao().clearAll()
                    if (list.isNotEmpty()) database.shortcutDao().insertAll(list)
                }

                root.optJSONArray("clipboard")?.let { arr ->
                    val list = mutableListOf<ClipboardEntity>()
                    for (i in 0 until arr.length().coerceAtMost(40)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val txt = obj.optString("text")
                        if (txt.isNotEmpty()) {
                            list.add(ClipboardEntity(text = txt, pinned = obj.optBoolean("pinned", false)))
                        }
                    }
                    database.clipboardDao().clearAll()
                    if (list.isNotEmpty()) database.clipboardDao().insertAll(list)
                }
            }
        }
    }

    @JavascriptInterface
    fun openImeSettings() {
        val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    @JavascriptInterface
    fun openInputMethodPicker() {
        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        imm.showInputMethodPicker()
    }

    @JavascriptInterface
    fun getImeStatus(): String {
        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val pkg = context.packageName
        val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
        val defaultIme = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        val selected = defaultIme.startsWith(pkg)
        return JSONObject().apply {
            put("enabled", enabled)
            put("selected", selected)
        }.toString()
    }

    @JavascriptInterface
    fun requestMicrophonePermission() {
        onRequestMicPermission()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/keynova/keyboard/ui/MainActivity.kt',
    language: 'kotlin',
    description: 'Hardened WebView host loading assets/index.html via WebViewAssetLoader with restricted bridge origin',
    content: `package com.keynova.keyboard.ui

import android.Manifest
import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader
import com.keynova.keyboard.bridge.KeynovaBridge
import com.keynova.keyboard.data.KeynovaPreferences

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    private val micPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { /* Voice typing becomes available inside KeynovaInputMethodService */ }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        val preferences = KeynovaPreferences(this)
        webView = WebView(this).apply {
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = false
                allowContentAccess = false
                allowFileAccessFromFileURLs = false
                allowUniversalAccessFromFileURLs = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                cacheMode = WebSettings.LOAD_DEFAULT
            }

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    // Block arbitrary external navigation to protect the JS bridge
                    return request.url.host != "appassets.androidplatform.net"
                }
            }

            addJavascriptInterface(
                KeynovaBridge(this@MainActivity, preferences) {
                    runOnUiThread {
                        micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                    }
                },
                "KeynovaBridge"
            )
        }

        setContentView(webView)
        webView.loadUrl("https://appassets.androidplatform.net/assets/index.html")
    }
}
`,
  },
  {
    path: 'app/src/main/assets/index.html',
    language: 'html',
    description: 'Complete single-file KEYNOVA dashboard (all 11 screens: Home, Preview, Theme Store, Customizer, Language Manager, Emoji Center, Clipboard, Dictionary, Settings, Privacy, About)',
    content: ANDROID_SINGLE_FILE_HTML,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    description: 'AndroidX, JVM memory, and Kotlin formatting flags required by Gradle',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'text',
    description: 'ProGuard / R8 keep rules preserving the JavaScript bridge and Room entities in release builds',
    content: `# Keep allow-listed JS bridge methods
-keepclassmembers class com.keynova.keyboard.bridge.KeynovaBridge {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Room database classes
-keep class com.keynova.keyboard.data.** { *; }
-dontwarn androidx.room.**
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    language: 'xml',
    description: 'Adaptive launcher icon obsidian background drawable',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0B0812"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#2E1065"
        android:fillAlpha="0.55"
        android:pathData="M0,70 C36,48 72,92 108,58 L108,108 L0,108 Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    description: 'Adaptive launcher icon minimal KEYNOVA keycap vector',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#1D182B"
        android:strokeColor="#8B5CF6"
        android:strokeWidth="3"
        android:pathData="M34,26 L74,26 A10,10 0 0,1 84,36 L84,72 A10,10 0 0,1 74,82 L34,82 A10,10 0 0,1 24,72 L24,36 A10,10 0 0,1 34,26 Z" />
    <path
        android:fillColor="#F5F3FF"
        android:pathData="M43,39 L49,39 L49,53 L62,39 L69,39 L56,53 L70,69 L62,69 L51,56 L49,58 L49,69 L43,69 Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    description: 'Adaptive launcher icon entry referenced by AndroidManifest.xml (API 26+)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    language: 'yaml',
    description: 'Free GitHub Actions workflow to compile and download a real KEYNOVA Debug APK with zero local setup',
    content: `name: Build KEYNOVA Android APK

on:
  push:
    branches: [ "main", "master" ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Set up Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.7"

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload KEYNOVA Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: KEYNOVA-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
          retention-days: 30
`,
  },
  {
    path: 'README_ANDROID.md',
    language: 'markdown',
    description: 'Complete GitHub Actions (no PC needed) and Android Studio APK build guide',
    content: `# KEYNOVA — Native Android Keyboard (Kotlin + Hybrid WebView)

**Tagline:** SMART • BEAUTIFUL • PERSONAL

## Option 1: Build a Real APK for FREE on GitHub Actions (No PC / Android Studio Needed)
1. Create a new free repository on **GitHub.com** (for example: \`keynova-android\`).
2. Extract \`KEYNOVA-Android-Project.zip\` and upload all files/folders (including the hidden \`.github/workflows/build-apk.yml\` file) to the root of your repository.
3. Open the **Actions** tab in your GitHub repository.
4. Click **Build KEYNOVA Android APK** → **Run workflow** (or push to \`main\`).
5. Wait ~2–4 minutes until the green checkmark appears.
6. Scroll down to **Artifacts** and download **KEYNOVA-debug-apk**.
7. Unzip it on your Android phone, tap \`app-debug.apk\`, allow "Install unknown apps", and install **KEYNOVA**.

## Option 2: Build Locally in Android Studio
### Prerequisites
- Android Studio Ladybug (2024.2+) or Hedgehog+
- JDK 17
- Android SDK Platform 34 (minSdk 26 / Android 8.0+)

1. Unzip this project and open the root folder in Android Studio.
2. Allow Gradle to sync dependencies (Room, DataStore, WebKit, Material 3).
3. Build the **Debug APK**:
   \`\`\`bash
   gradle assembleDebug
   \`\`\`
   Output: \`app/build/outputs/apk/debug/app-debug.apk\`
4. Build the **Signed Release APK** (set your keystore env vars first):
   \`\`\`bash
   export KEYNOVA_KEYSTORE_PATH=/path/to/keynova.jks
   export KEYNOVA_KEYSTORE_PASSWORD=your_store_password
   export KEYNOVA_KEY_ALIAS=keynova
   export KEYNOVA_KEY_PASSWORD=your_key_password
   gradle assembleRelease
   \`\`\`
   Output: \`app/build/outputs/apk/release/app-release.apk\`

## Activate KEYNOVA on Device
1. Open the installed **KEYNOVA** app.
2. Tap **Enable Keyboard** and turn on **KEYNOVA Keyboard** inside Android System Settings.
3. Return to KEYNOVA and tap **Select KEYNOVA** to switch the active input method.
`,
  },
];
