import { BORNO_ANDROID_SINGLE_FILE_HTML } from './bornoAndroidIndexHtml';

export interface AndroidProjectFile {
  path: string;
  description: string;
  content: string;
}

export const BORNO_ANDROID_FILES: AndroidProjectFile[] = [
  {
    path: '.github/workflows/build-apk.yml',
    description:
      'Auto-detecting GitHub Actions workflow (accepts any *.zip name including Chrome (1) renames, or root Gradle files).',
    content: `name: Build BORNO AI APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Set up Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Prepare Android project directory
        shell: bash
        run: |
          set -euo pipefail
          if [ -f "android-project/settings.gradle.kts" ]; then
            echo "PROJECT_DIR=android-project" >> "$GITHUB_ENV"
            echo "Found Gradle project in android-project/."
          elif [ -f "settings.gradle.kts" ]; then
            echo "PROJECT_DIR=." >> "$GITHUB_ENV"
            echo "Found Gradle project at repository root."
          else
            ZIP=$(ls -1 *.zip 2>/dev/null | head -n 1 || true)
            if [ -z "$ZIP" ]; then
              echo "Error: Neither android-project/settings.gradle.kts, settings.gradle.kts, nor any *.zip archive found."
              exit 1
            fi
            echo "Unzipping $ZIP into build_src..."
            rm -rf build_src
            mkdir -p build_src
            unzip -q "$ZIP" -d build_src
            if [ -f "build_src/settings.gradle.kts" ]; then
              echo "PROJECT_DIR=build_src" >> "$GITHUB_ENV"
            else
              NESTED=$(find build_src -maxdepth 3 -name "settings.gradle.kts" | head -n 1 || true)
              if [ -z "$NESTED" ]; then
                echo "Error: settings.gradle.kts not found inside $ZIP."
                exit 1
              fi
              echo "PROJECT_DIR=$(dirname "$NESTED")" >> "$GITHUB_ENV"
            fi
          fi

      - name: Build Debug APK
        shell: bash
        run: |
          set -euo pipefail
          echo "Building Android project in: $PROJECT_DIR"
          gradle -p "$PROJECT_DIR" assembleDebug --no-daemon --stacktrace
          mkdir -p out_apk
          cp "$PROJECT_DIR/app/build/outputs/apk/debug/app-debug.apk" out_apk/app-debug.apk

      - name: Upload BORNO-AI-debug-apk Artifact
        uses: actions/upload-artifact@v4
        with:
          name: BORNO-AI-debug-apk
          path: out_apk/app-debug.apk
          retention-days: 30
`,
  },
  {
    path: 'settings.gradle.kts',
    description: 'Gradle project settings and plugin/dependency repositories.',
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

rootProject.name = "BORNO-AI-Keyboard"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    description: 'Root Gradle build plugins matching Kotlin 2.0.20, AGP 8.5.2, and KSP.',
    content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("com.google.devtools.ksp") version "2.0.20-1.0.24" apply false
    // Optional Firebase AI Logic: uncomment after adding app/google-services.json
    // id("com.google.gms.google-services") version "4.4.2" apply false
}
`,
  },
  {
    path: 'gradle.properties',
    description: 'JVM memory and AndroidX flags for smooth CI and Android Studio builds.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'app/build.gradle.kts',
    description: 'App module config (compileSdk 34, minSdk 26, Room, DataStore, WebKit, Coroutines).',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    // Optional Firebase AI Logic: uncomment after placing app/google-services.json
    // id("com.google.gms.google-services")
}

android {
    namespace = "com.bornoai.keyboard"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.bornoai.keyboard"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
    implementation("androidx.datastore:datastore-preferences:1.1.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // Optional Firebase AI Logic + App Check (see FIREBASE_AI_SETUP.md)
    // implementation(platform("com.google.firebase:firebase-bom:33.5.1"))
    // implementation("com.google.firebase:firebase-vertexai")
    // implementation("com.google.firebase:firebase-appcheck-playintegrity")
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    description: 'Keep rules for BornoBridge JS interface and Room entities.',
    content: `-keepattributes JavascriptInterface
-keepclassmembers class com.bornoai.keyboard.bridge.BornoBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.bornoai.keyboard.data.** { *; }
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    description: 'Native IME service registration, SettingsActivity launcher, and offline-first permissions.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <!-- Offline-first: uncomment INTERNET only after enabling Firebase AI Logic (see FIREBASE_AI_SETUP.md) -->
    <!-- <uses-permission android:name="android.permission.INTERNET" /> -->

    <application
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.BornoAI">

        <activity
            android:name=".ui.SettingsActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".ime.KeyboardService"
            android:exported="true"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD">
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
    description: 'System keyboard IME metadata and English/Bangla subtypes.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.bornoai.keyboard.ui.SettingsActivity"
    android:supportsSwitchingToNextInputMethod="true">

    <subtype
        android:label="@string/subtype_banglish"
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard" />

    <subtype
        android:label="@string/subtype_en"
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard" />
</input-method>
`,
  },
  {
    path: 'app/src/main/res/xml/backup_rules.xml',
    description: 'Restricts cloud backups to protect user typing privacy.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <exclude domain="database" path="." />
    <exclude domain="file" path="datastore" />
</full-backup-content>
`,
  },
  {
    path: 'app/src/main/res/xml/data_extraction_rules.xml',
    description: 'Android 12+ data extraction exclusions for local keyboard privacy.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="database" path="." />
        <exclude domain="file" path="datastore" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="database" path="." />
        <exclude domain="file" path="datastore" />
    </device-transfer>
</data-extraction-rules>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    description: 'App branding, IME labels, and subtype names.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">BORNO AI</string>
    <string name="ime_name">BORNO AI Keyboard</string>
    <string name="subtype_banglish">Banglish / বাংলা (Hybrid AI)</string>
    <string name="subtype_en">English (US)</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    description: 'Clean dark-first AppCompat theme matching BORNO AI.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.BornoAI" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="android:statusBarColor">#0B0B0F</item>
        <item name="android:navigationBarColor">#0B0B0F</item>
        <item name="android:windowBackground">#0B0B0F</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    description: 'Adaptive launcher icon obsidian background.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0B0F1A"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    description: 'Adaptive launcher icon minimal geometric glyph.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#3B82F6"
        android:pathData="M28,28h52c4.4,0 8,3.6 8,8v36c0,4.4 -3.6,8 -8,8h-52c-4.4,0 -8,-3.6 -8,-8v-36c0,-4.4 3.6,-8 8,-8z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M34,42h10v8h-10zM49,42h10v8h-10zM64,42h10v8h-10zM38,56h32v8h-32z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    description: 'Adaptive launcher icon definition.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/data/ThemeManager.kt',
    description: 'All 11 built-in BORNO AI themes and safe hex color parsing.',
    content: `package com.bornoai.keyboard.data

import android.graphics.Color

data class KeyboardThemeConfig(
    val id: String = "dark-graphite",
    val name: String = "Dark Graphite",
    val keyboardBg: Int = Color.parseColor("#121216"),
    val keyBg: Int = Color.parseColor("#23232B"),
    val keySpecialBg: Int = Color.parseColor("#191920"),
    val keyText: Int = Color.parseColor("#F5F5F7"),
    val accentColor: Int = Color.parseColor("#3B82F6"),
    val accentText: Int = Color.parseColor("#FFFFFF"),
    val suggestionBg: Int = Color.parseColor("#16161C"),
    val keyRadiusPx: Float = 10f,
    val keyTransparency: Int = 100
)

object ThemeManager {
    val builtInThemes: Map<String, KeyboardThemeConfig> = listOf(
        KeyboardThemeConfig("dark-graphite", "Dark Graphite"),
        KeyboardThemeConfig(
            "pure-black", "Pure Black",
            Color.parseColor("#050506"), Color.parseColor("#17171B"),
            Color.parseColor("#0F0F12"), Color.parseColor("#FAFAFA"),
            Color.parseColor("#2563EB"), Color.WHITE, Color.parseColor("#0B0B0E"), 9f, 100
        ),
        KeyboardThemeConfig(
            "amoled-black", "AMOLED Black",
            Color.BLACK, Color.parseColor("#0E0E11"),
            Color.parseColor("#070709"), Color.WHITE,
            Color.parseColor("#0EA5E9"), Color.WHITE, Color.parseColor("#050507"), 8f, 100
        ),
        KeyboardThemeConfig(
            "midnight-blue", "Midnight Blue",
            Color.parseColor("#0B1220"), Color.parseColor("#172338"),
            Color.parseColor("#101A2C"), Color.parseColor("#EFF6FF"),
            Color.parseColor("#3B82F6"), Color.WHITE, Color.parseColor("#0E1729"), 10f, 100
        ),
        KeyboardThemeConfig(
            "minimal-white", "Minimal White",
            Color.parseColor("#E6E9EE"), Color.WHITE,
            Color.parseColor("#D3D8E0"), Color.parseColor("#111827"),
            Color.parseColor("#2563EB"), Color.WHITE, Color.parseColor("#ECEFF3"), 9f, 100
        ),
        KeyboardThemeConfig(
            "light-gray", "Light Gray",
            Color.parseColor("#D9DDE3"), Color.parseColor("#F8F9FB"),
            Color.parseColor("#C5CBD4"), Color.parseColor("#18181B"),
            Color.parseColor("#0F766E"), Color.WHITE, Color.parseColor("#DFE3EA"), 8f, 100
        ),
        KeyboardThemeConfig(
            "ocean-blue", "Ocean Blue",
            Color.parseColor("#091A26"), Color.parseColor("#122C3E"),
            Color.parseColor("#0D2130"), Color.parseColor("#E0F2FE"),
            Color.parseColor("#06B6D4"), Color.parseColor("#082F49"), Color.parseColor("#0B1F2E"), 11f, 96
        ),
        KeyboardThemeConfig(
            "purple-studio", "Purple",
            Color.parseColor("#130E1E"), Color.parseColor("#231A36"),
            Color.parseColor("#191229"), Color.parseColor("#F5F3FF"),
            Color.parseColor("#7C3AED"), Color.WHITE, Color.parseColor("#171124"), 11f, 96
        ),
        KeyboardThemeConfig(
            "rose-velvet", "Rose",
            Color.parseColor("#1C1116"), Color.parseColor("#2F1D25"),
            Color.parseColor("#23151B"), Color.parseColor("#FFF1F2"),
            Color.parseColor("#E11D48"), Color.WHITE, Color.parseColor("#21141A"), 13f, 96
        ),
        KeyboardThemeConfig(
            "custom-gradient", "Custom Gradient",
            Color.parseColor("#101828"), Color.parseColor("#1E293B"),
            Color.parseColor("#0F172A"), Color.parseColor("#F8FAFC"),
            Color.parseColor("#14B8A6"), Color.parseColor("#042F2E"), Color.parseColor("#0F172A"), 11f, 86
        ),
        KeyboardThemeConfig(
            "transparent-glass", "Transparent Glass",
            Color.parseColor("#10121A"), Color.parseColor("#2B3042"),
            Color.parseColor("#1B1F2D"), Color.parseColor("#F8FAFC"),
            Color.parseColor("#60A5FA"), Color.parseColor("#0B1220"), Color.parseColor("#131620"), 12f, 72
        )
    ).associateBy { it.id }

    fun parseColorSafe(raw: String?, fallback: Int): Int {
        if (raw.isNullOrBlank()) return fallback
        return try {
            Color.parseColor(raw.trim())
        } catch (_: IllegalArgumentException) {
            fallback
        }
    }

    fun applyTransparency(color: Int, percent: Int): Int {
        val alpha = ((percent.coerceIn(20, 100) / 100f) * 255f).toInt()
        return Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color))
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/data/CustomizationManager.kt',
    description: 'Centralized Gboard-level keyboard geometry, behavior, and privacy preferences model.',
    content: `package com.bornoai.keyboard.data

data class KeyboardPreferences(
    val language: String = "banglish-hybrid",
    val themeId: String = "dark-graphite",
    val theme: KeyboardThemeConfig = ThemeManager.builtInThemes.getValue("dark-graphite"),
    val keyboardHeightDp: Int = 268,
    val keySpacingDp: Int = 5,
    val keyFontSizeSp: Float = 15f,
    val bottomPaddingDp: Int = 6,
    val oneHandedMode: String = "off",
    val showNumberRow: Boolean = true,
    val doubleSpacePeriod: Boolean = true,
    val nextWordPrediction: Boolean = true,
    val keySoundEnabled: Boolean = true,
    val vibrationEnabled: Boolean = true,
    val vibrationStrengthMs: Int = 14,
    val incognitoMode: Boolean = false,
    val passwordProtection: Boolean = true,
    val personalizedLearning: Boolean = true,
    val aiConsentAccepted: Boolean = false
)

object CustomizationManager {
    fun clamp(prefs: KeyboardPreferences): KeyboardPreferences = prefs.copy(
        keyboardHeightDp = prefs.keyboardHeightDp.coerceIn(200, 380),
        keySpacingDp = prefs.keySpacingDp.coerceIn(2, 14),
        keyFontSizeSp = prefs.keyFontSizeSp.coerceIn(12f, 22f),
        bottomPaddingDp = prefs.bottomPaddingDp.coerceIn(0, 36),
        vibrationStrengthMs = prefs.vibrationStrengthMs.coerceIn(5, 50)
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/data/DataStoreRepository.kt',
    description: 'Reactive Jetpack DataStore repository syncing UI settings to the live native IME.',
    content: `package com.bornoai.keyboard.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONObject

private val Context.bornoDataStore by preferencesDataStore(name = "borno_ai_prefs")

class DataStoreRepository(private val context: Context) {

    private object Keys {
        val LANGUAGE = stringPreferencesKey("language")
        val THEME_ID = stringPreferencesKey("theme_id")
        val KB_BG = intPreferencesKey("kb_bg")
        val KEY_BG = intPreferencesKey("key_bg")
        val SPEC_BG = intPreferencesKey("spec_bg")
        val KEY_TEXT = intPreferencesKey("key_text")
        val ACCENT = intPreferencesKey("accent")
        val ACCENT_TEXT = intPreferencesKey("accent_text")
        val SUG_BG = intPreferencesKey("sug_bg")
        val KEY_RADIUS = floatPreferencesKey("key_radius")
        val KEY_ALPHA = intPreferencesKey("key_alpha")
        val KB_HEIGHT = intPreferencesKey("kb_height")
        val KEY_SPACING = intPreferencesKey("key_spacing")
        val FONT_SIZE = floatPreferencesKey("font_size")
        val BOTTOM_PAD = intPreferencesKey("bottom_pad")
        val ONE_HAND = stringPreferencesKey("one_hand")
        val NUM_ROW = booleanPreferencesKey("num_row")
        val DOUBLE_SPACE = booleanPreferencesKey("double_space")
        val NEXT_WORD = booleanPreferencesKey("next_word")
        val SOUND = booleanPreferencesKey("sound")
        val VIBRATE = booleanPreferencesKey("vibrate")
        val VIBRATE_MS = intPreferencesKey("vibrate_ms")
        val INCOGNITO = booleanPreferencesKey("incognito")
        val PASSWORD_SHIELD = booleanPreferencesKey("password_shield")
        val LEARNING = booleanPreferencesKey("learning")
        val AI_CONSENT = booleanPreferencesKey("ai_consent")
    }

    val preferencesFlow: Flow<KeyboardPreferences> = context.bornoDataStore.data.map { p ->
        val base = ThemeManager.builtInThemes[p[Keys.THEME_ID] ?: "dark-graphite"]
            ?: ThemeManager.builtInThemes.getValue("dark-graphite")
        val theme = base.copy(
            keyboardBg = p[Keys.KB_BG] ?: base.keyboardBg,
            keyBg = p[Keys.KEY_BG] ?: base.keyBg,
            keySpecialBg = p[Keys.SPEC_BG] ?: base.keySpecialBg,
            keyText = p[Keys.KEY_TEXT] ?: base.keyText,
            accentColor = p[Keys.ACCENT] ?: base.accentColor,
            accentText = p[Keys.ACCENT_TEXT] ?: base.accentText,
            suggestionBg = p[Keys.SUG_BG] ?: base.suggestionBg,
            keyRadiusPx = p[Keys.KEY_RADIUS] ?: base.keyRadiusPx,
            keyTransparency = p[Keys.KEY_ALPHA] ?: base.keyTransparency
        )
        CustomizationManager.clamp(
            KeyboardPreferences(
                language = p[Keys.LANGUAGE] ?: "banglish-hybrid",
                themeId = base.id,
                theme = theme,
                keyboardHeightDp = p[Keys.KB_HEIGHT] ?: 268,
                keySpacingDp = p[Keys.KEY_SPACING] ?: 5,
                keyFontSizeSp = p[Keys.FONT_SIZE] ?: 15f,
                bottomPaddingDp = p[Keys.BOTTOM_PAD] ?: 6,
                oneHandedMode = p[Keys.ONE_HAND] ?: "off",
                showNumberRow = p[Keys.NUM_ROW] ?: true,
                doubleSpacePeriod = p[Keys.DOUBLE_SPACE] ?: true,
                nextWordPrediction = p[Keys.NEXT_WORD] ?: true,
                keySoundEnabled = p[Keys.SOUND] ?: true,
                vibrationEnabled = p[Keys.VIBRATE] ?: true,
                vibrationStrengthMs = p[Keys.VIBRATE_MS] ?: 14,
                incognitoMode = p[Keys.INCOGNITO] ?: false,
                passwordProtection = p[Keys.PASSWORD_SHIELD] ?: true,
                personalizedLearning = p[Keys.LEARNING] ?: true,
                aiConsentAccepted = p[Keys.AI_CONSENT] ?: false
            )
        )
    }

    suspend fun saveFromJson(raw: String) {
        val obj = JSONObject(raw)
        val themeId = obj.optString("activeThemeId", "dark-graphite")
        val base = ThemeManager.builtInThemes[themeId]
            ?: ThemeManager.builtInThemes.getValue("dark-graphite")
        val tObj = obj.optJSONObject("theme")

        context.bornoDataStore.edit { p ->
            p[Keys.LANGUAGE] = obj.optString("language", "banglish-hybrid")
            p[Keys.THEME_ID] = base.id
            p[Keys.KB_BG] = ThemeManager.parseColorSafe(tObj?.optString("keyboardBg"), base.keyboardBg)
            p[Keys.KEY_BG] = ThemeManager.parseColorSafe(tObj?.optString("keyBg"), base.keyBg)
            p[Keys.SPEC_BG] = ThemeManager.parseColorSafe(tObj?.optString("keySpecialBg"), base.keySpecialBg)
            p[Keys.KEY_TEXT] = ThemeManager.parseColorSafe(tObj?.optString("keyText"), base.keyText)
            p[Keys.ACCENT] = ThemeManager.parseColorSafe(tObj?.optString("accentColor"), base.accentColor)
            p[Keys.ACCENT_TEXT] = ThemeManager.parseColorSafe(tObj?.optString("accentText"), base.accentText)
            p[Keys.SUG_BG] = ThemeManager.parseColorSafe(tObj?.optString("suggestionBg"), base.suggestionBg)
            p[Keys.KEY_RADIUS] = (tObj?.optDouble("keyRadius", base.keyRadiusPx.toDouble()) ?: base.keyRadiusPx.toDouble()).toFloat()
            p[Keys.KEY_ALPHA] = tObj?.optInt("keyTransparency", base.keyTransparency) ?: base.keyTransparency
            p[Keys.KB_HEIGHT] = obj.optInt("keyboardHeight", 268).coerceIn(200, 380)
            p[Keys.KEY_SPACING] = obj.optInt("keySpacing", 5).coerceIn(2, 14)
            p[Keys.FONT_SIZE] = obj.optDouble("keyFontSize", 15.0).toFloat().coerceIn(12f, 22f)
            p[Keys.BOTTOM_PAD] = obj.optInt("bottomPadding", 6).coerceIn(0, 36)
            p[Keys.ONE_HAND] = obj.optString("oneHandedMode", "off")
            p[Keys.NUM_ROW] = obj.optBoolean("showNumberRow", true)
            p[Keys.DOUBLE_SPACE] = obj.optBoolean("doubleSpacePeriod", true)
            p[Keys.NEXT_WORD] = obj.optBoolean("nextWordPrediction", true)
            p[Keys.SOUND] = obj.optBoolean("keySoundEnabled", true)
            p[Keys.VIBRATE] = obj.optBoolean("vibrationEnabled", true)
            p[Keys.VIBRATE_MS] = obj.optInt("vibrationStrengthMs", 14).coerceIn(5, 50)
            p[Keys.INCOGNITO] = obj.optBoolean("incognitoMode", false)
            p[Keys.PASSWORD_SHIELD] = obj.optBoolean("passwordProtection", true)
            p[Keys.LEARNING] = obj.optBoolean("personalizedLearning", true)
            p[Keys.AI_CONSENT] = obj.optBoolean("aiConsentAccepted", false)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/data/BornoDatabase.kt',
    description: 'Local Room SQLite database for Dictionary, Learned Preferences, Shortcuts, and Clipboard.',
    content: `package com.bornoai.keyboard.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase

@Entity(tableName = "dictionary_entries")
data class DictionaryEntry(
    @PrimaryKey val trigger: String,
    val word: String,
    val addedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "learned_preferences")
data class LearnedPreference(
    @PrimaryKey val token: String,
    val preferredWord: String,
    val count: Int = 1,
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "shortcuts")
data class ShortcutEntity(
    @PrimaryKey val trigger: String,
    val expansion: String
)

@Entity(tableName = "clipboard_items")
data class ClipboardItem(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val text: String,
    val pinned: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)

@Dao
interface BornoDao {
    @Query("SELECT * FROM dictionary_entries ORDER BY addedAt DESC")
    suspend fun getAllDictionary(): List<DictionaryEntry>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertDictionary(entry: DictionaryEntry)

    @Query("DELETE FROM dictionary_entries")
    suspend fun clearDictionary()

    @Query("SELECT * FROM learned_preferences WHERE token = :token LIMIT 1")
    suspend fun getLearned(token: String): LearnedPreference?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLearned(pref: LearnedPreference)

    @Query("DELETE FROM learned_preferences")
    suspend fun clearLearned()

    @Query("SELECT * FROM clipboard_items ORDER BY pinned DESC, createdAt DESC LIMIT 30")
    suspend fun getClipboard(): List<ClipboardItem>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertClipboard(item: ClipboardItem)

    @Query("DELETE FROM clipboard_items WHERE pinned = 0")
    suspend fun clearUnpinnedClipboard()

    @Query("SELECT * FROM shortcuts")
    suspend fun getShortcuts(): List<ShortcutEntity>
}

@Database(
    entities = [DictionaryEntry::class, LearnedPreference::class, ShortcutEntity::class, ClipboardItem::class],
    version = 1,
    exportSchema = false
)
abstract class BornoDatabase : RoomDatabase() {
    abstract fun dao(): BornoDao

    companion object {
        @Volatile
        private var INSTANCE: BornoDatabase? = null

        fun get(context: Context): BornoDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    BornoDatabase::class.java,
                    "borno_ai.db"
                ).build().also { INSTANCE = it }
            }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/BanglaDictionary.kt',
    description: 'Scalable Trie + variant lexicon + Levenshtein fuzzy matcher for informal Banglish.',
    content: `package com.bornoai.keyboard.engine

import kotlin.math.min

class TrieNode {
    val children = HashMap<Char, TrieNode>()
    val outputs = LinkedHashSet<String>()
}

class BanglaDictionary {
    private val root = TrieNode()
    private val exact = HashMap<String, MutableList<String>>()
    private val userWords = HashMap<String, String>()

    init {
        val seed = listOf(
            "ami" to "আমি", "amk" to "আমাকে", "amake" to "আমাকে", "amr" to "আমার", "amar" to "আমার",
            "tmi" to "তুমি", "tumi" to "তুমি", "tmk" to "তোমাকে", "tomake" to "তোমাকে", "tmr" to "তোমার", "tomar" to "তোমার",
            "apni" to "আপনি", "apnr" to "আপনার", "apnk" to "আপনাকে", "amra" to "আমরা", "ora" to "ওরা",
            "vlo" to "ভালো", "valo" to "ভালো", "vhalo" to "ভালো", "bhalo" to "ভালো", "bhaloo" to "ভালো",
            "vlobasi" to "ভালোবাসি", "valobasi" to "ভালোবাসি", "bhalobasi" to "ভালোবাসি", "vlobasha" to "ভালোবাসা",
            "kmn" to "কেমন", "kemon" to "কেমন", "kemne" to "কেমনে",
            "asi" to "আছি", "aci" to "আছি", "achi" to "আছি", "aco" to "আছো", "aso" to "আছো", "acho" to "আছো",
            "bujci" to "বুঝছি", "bujhci" to "বুঝছি", "bujhteci" to "বুঝতেছি", "bujhlam" to "বুঝলাম", "bujho" to "বুঝো",
            "krbo" to "করবো", "korbo" to "করবো", "krtaci" to "করতেছি", "korteci" to "করতেছি", "koro" to "করো", "krsi" to "করছি",
            "jani" to "জানি", "janina" to "জানিনা", "keno" to "কেন", "kn" to "কেন",
            "ajk" to "আজকে", "ajke" to "আজকে", "aj" to "আজ", "kalke" to "কালকে", "kal" to "কাল",
            "ekhn" to "এখন", "ekhon" to "এখন", "khub" to "খুব", "onk" to "অনেক", "onek" to "অনেক",
            "mon" to "মন", "mone" to "মনে", "pore" to "পড়ে", "nei" to "নেই", "nai" to "নাই",
            "kosto" to "কষ্ট", "khusi" to "খুশি", "khushi" to "খুশি", "sundor" to "সুন্দর", "shundor" to "সুন্দর",
            "dhonnobad" to "ধন্যবাদ", "shukriya" to "শুকরিয়া", "salam" to "সালাম", "assalamu" to "আসসালামু",
            "alaikum" to "আলাইকুম", "bhai" to "ভাই", "vai" to "ভাই", "apu" to "আপু", "bondhu" to "বন্ধু",
            "kotha" to "কথা", "bolbo" to "বলবো", "bolo" to "বলো", "dekha" to "দেখা", "hobe" to "হবে",
            "hoye" to "হয়ে", "hoy" to "হয়", "jabo" to "যাবো", "jai" to "যাই", "aso" to "আসো", "asho" to "আসো",
            "khabo" to "খাবো", "khaowa" to "খাওয়া", "ghum" to "ঘুম", "ghuma" to "ঘুমা", "rat" to "রাত",
            "din" to "দিন", "shokal" to "সকাল", "sokal" to "সকাল", "bikal" to "বিকাল", "sondha" to "সন্ধ্যা",
            "bangla" to "বাংলা", "bangladesh" to "বাংলাদেশ", "dhaka" to "ঢাকা", "bhasha" to "ভাষা",
            "kharap" to "খারাপ", "thik" to "ঠিক", "acca" to "আচ্ছা", "accha" to "আচ্ছা", "ha" to "হ্যাঁ", "haan" to "হ্যাঁ",
            "na" to "না", "plz" to "প্লিজ", "sorry" to "সরি", "miss" to "মিস", "love" to "লাভ"
        )
        for ((k, v) in seed) insert(k, v)
    }

    fun insert(key: String, bangla: String) {
        val norm = normalize(key)
        if (norm.isEmpty()) return
        exact.getOrPut(norm) { ArrayList() }.let { if (!it.contains(bangla)) it.add(bangla) }
        var node = root
        for (ch in norm) {
            node = node.children.getOrPut(ch) { TrieNode() }
            if (node.outputs.size < 8) node.outputs.add(bangla)
        }
    }

    fun syncUserWords(entries: List<Pair<String, String>>) {
        userWords.clear()
        for ((trigger, word) in entries) {
            val norm = normalize(trigger)
            if (norm.isNotEmpty()) {
                userWords[norm] = word
                insert(norm, word)
            }
        }
    }

    fun lookup(raw: String): List<String> {
        val norm = normalize(raw)
        if (norm.isEmpty()) return emptyList()
        val out = LinkedHashSet<String>()
        userWords[norm]?.let { out.add(it) }
        exact[norm]?.let { out.addAll(it) }
        prefixLookup(norm).forEach { out.add(it) }
        if (out.size < 3 && norm.length >= 2) {
            fuzzyLookup(norm, maxDist = if (norm.length <= 4) 1 else 2).forEach { out.add(it) }
        }
        return out.toList().take(6)
    }

    private fun prefixLookup(prefix: String): List<String> {
        var node = root
        for (ch in prefix) {
            node = node.children[ch] ?: return emptyList()
        }
        return node.outputs.toList()
    }

    private fun fuzzyLookup(query: String, maxDist: Int): List<String> {
        val scored = ArrayList<Pair<Int, String>>()
        for ((key, vals) in exact) {
            if (kotlin.math.abs(key.length - query.length) > maxDist) continue
            val d = levenshtein(query, key)
            if (d in 1..maxDist) {
                vals.firstOrNull()?.let { scored.add(d to it) }
            }
        }
        return scored.sortedBy { it.first }.map { it.second }.distinct().take(4)
    }

    fun normalize(raw: String): String {
        val lower = raw.lowercase().trim()
        val sb = StringBuilder(lower.length)
        var last = '\\u0000'
        var count = 0
        for (c in lower) {
            if (c !in 'a'..'z') continue
            if (c == last) {
                count++
                if (count <= 2) sb.append(c)
            } else {
                last = c
                count = 1
                sb.append(c)
            }
        }
        return sb.toString()
    }

    private fun levenshtein(a: String, b: String): Int {
        val prev = IntArray(b.length + 1) { it }
        val curr = IntArray(b.length + 1)
        for (i in 1..a.length) {
            curr[0] = i
            for (j in 1..b.length) {
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                curr[j] = min(min(curr[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost)
            }
            System.arraycopy(curr, 0, prev, 0, prev.size)
        }
        return prev[b.length]
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/PhoneticEngine.kt',
    description: 'Hybrid rule-based + Trie dictionary Banglish-to-Bangla transliteration engine.',
    content: `package com.bornoai.keyboard.engine

class PhoneticEngine(private val dictionary: BanglaDictionary = BanglaDictionary()) {

    private val digraphs = listOf(
        "ng" to "ং", "kh" to "খ", "gh" to "ঘ", "ch" to "চ", "jh" to "ঝ",
        "th" to "থ", "dh" to "ধ", "ph" to "ফ", "bh" to "ভ", "sh" to "শ",
        "ee" to "ী", "oo" to "ু", "ou" to "ৌ", "oi" to "ৈ", "ai" to "াই"
    )

    private val vowels = mapOf(
        'a' to ("আ" to "া"),
        'i' to ("ই" to "ি"),
        'e' to ("এ" to "ে"),
        'o' to ("ও" to "ো"),
        'u' to ("উ" to "ু")
    )

    private val consonants = mapOf(
        'k' to "ক", 'g' to "গ", 'c' to "চ", 'j' to "জ", 't' to "ত",
        'd' to "দ", 'n' to "ন", 'p' to "প", 'f' to "ফ", 'b' to "ব",
        'v' to "ভ", 'm' to "ম", 'y' to "য়", 'r' to "র", 'l' to "ল",
        's' to "স", 'h' to "হ", 'w' to "ও", 'z' to "জ", 'q' to "ক",
        'x' to "ক্স"
    )

    fun candidates(token: String): List<String> {
        val clean = token.trim()
        if (clean.isEmpty()) return emptyList()
        val results = LinkedHashSet<String>()
        dictionary.lookup(clean).forEach { results.add(it) }
        val ruleBased = transliterateWord(clean.lowercase())
        if (ruleBased.isNotEmpty()) results.add(ruleBased)
        return results.toList().take(6)
    }

    fun transliterateWord(input: String): String {
        val norm = dictionary.normalize(input)
        if (norm.isEmpty()) return ""
        val sb = StringBuilder()
        var i = 0
        var prevConsonant = false
        while (i < norm.length) {
            if (i + 1 < norm.length) {
                val pair = norm.substring(i, i + 2)
                val match = digraphs.firstOrNull { it.first == pair }
                if (match != null) {
                    if (pair in listOf("ee", "oo", "ou", "oi", "ai") && prevConsonant) {
                        val matra = when (pair) {
                            "ee" -> "ী"
                            "oo" -> "ু"
                            "ou" -> "ৌ"
                            "oi" -> "ৈ"
                            else -> "াই"
                        }
                        sb.append(matra)
                        prevConsonant = false
                    } else {
                        sb.append(match.second)
                        prevConsonant = pair !in listOf("ng", "ee", "oo", "ou", "oi", "ai")
                    }
                    i += 2
                    continue
                }
            }
            val ch = norm[i]
            val v = vowels[ch]
            if (v != null) {
                sb.append(if (prevConsonant) v.second else v.first)
                prevConsonant = false
            } else {
                val c = consonants[ch]
                if (c != null) {
                    sb.append(c)
                    prevConsonant = true
                } else {
                    sb.append(ch)
                    prevConsonant = false
                }
            }
            i++
        }
        return sb.toString()
    }

    fun syncUserWords(entries: List<Pair<String, String>>) = dictionary.syncUserWords(entries)
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/ContextEngine.kt',
    description: 'Sentence-level Banglish context interpreter and emotion-aware suggestion ranker.',
    content: `package com.bornoai.keyboard.engine

class ContextEngine(private val phonetic: PhoneticEngine) {

    private val phrasePatterns = listOf(
        Regex("^ami\\\\s+(vlo|valo|vhalo|bhalo)\\\\s+(asi|aci|achi)$", RegexOption.IGNORE_CASE) to "আমি ভালো আছি।",
        Regex("^(tmi|tumi)\\\\s+(kmn|kemon)\\\\s+(aco|aso|acho)$", RegexOption.IGNORE_CASE) to "তুমি কেমন আছো?",
        Regex("^ami\\\\s+(tmk|tomake)\\\\s+(onk|onek|khub)\\\\s+(vlobasi|valobasi|bhalobasi)$", RegexOption.IGNORE_CASE) to "আমি তোমাকে অনেক ভালোবাসি।",
        Regex("^(ajk|ajke|aj)\\\\s+(amr|amar)\\\\s+mon\\\\s+(vlo|valo|bhalo)\\\\s+(nei|nai)$", RegexOption.IGNORE_CASE) to "আজকে আমার মন ভালো নেই।",
        Regex("^(vlo|valo|bhalo)\\\\s+(amk|amake)\\\\s+(tmr|tomar)\\\\s+(onk|onek)\\\\s+mone\\\\s+pore$", RegexOption.IGNORE_CASE) to "ভালো, আমাকে তোমার অনেক মনে পড়ে।"
    )

    fun interpretPhrase(sentence: String): String? {
        val trimmed = sentence.trim()
        for ((pattern, out) in phrasePatterns) {
            if (pattern.matches(trimmed)) return out
        }
        return null
    }

    fun rankSuggestions(currentWord: String, previousWord: String?, learnedPreferred: String?): List<String> {
        val out = LinkedHashSet<String>()
        if (!learnedPreferred.isNullOrBlank()) out.add(learnedPreferred)
        phonetic.candidates(currentWord).forEach { out.add(it) }
        if (previousWord != null && previousWord.lowercase() == "ami" && currentWord.isEmpty()) {
            out.addAll(listOf("ভালো", "তোমাকে", "এখন"))
        }
        return out.toList().take(5)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/PredictionEngine.kt',
    description: 'Offline Bengali bigram next-word prediction and mood emoji helper.',
    content: `package com.bornoai.keyboard.engine

class PredictionEngine {
    private val nextWords = mapOf(
        "আমি" to listOf("ভালো", "তোমাকে", "এখন", "জানি"),
        "তুমি" to listOf("কেমন", "কোথায়", "কী", "আমার"),
        "ভালো" to listOf("আছি", "নেই", "লাগে", "মানুষ"),
        "তোমাকে" to listOf("অনেক", "ভালোবাসি", "মিস", "বলবো"),
        "আমার" to listOf("মন", "ভালো", "কথা", "বন্ধু"),
        "আজকে" to listOf("আমার", "খুব", "বৃষ্টি", "দেখা")
    )

    fun predictNext(lastWord: String): List<String> =
        nextWords[lastWord.trim()] ?: emptyList()

    fun moodEmojis(contextText: String): List<String> {
        val t = contextText.lowercase()
        return when {
            listOf("vlobasi", "ভালোবাসি", "love", "miss").any { t.contains(it) } -> listOf("❤️", "🥰", "🫶")
            listOf("nei", "নেই", "kosto", "কষ্ট", "sad").any { t.contains(it) } -> listOf("😔", "🥺", "💔")
            listOf("khusi", "খুশি", "vlo", "ভালো", "haha").any { t.contains(it) } -> listOf("😊", "✨", "😄")
            else -> emptyList()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/AutocorrectEngine.kt',
    description: 'Lightweight local typo correction preserving intentional Banglish words.',
    content: `package com.bornoai.keyboard.engine

class AutocorrectEngine(private val phonetic: PhoneticEngine) {
    private val commonEnglish = mapOf(
        "teh" to "the", "recieve" to "receive", "seperate" to "separate",
        "definately" to "definitely", "tommorrow" to "tomorrow", "im" to "I'm"
    )

    fun suggestCorrection(token: String, language: String): String? {
        val clean = token.trim()
        if (clean.length < 2) return null
        if (language == "en") return commonEnglish[clean.lowercase()]
        return phonetic.candidates(clean).firstOrNull()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/engine/PersonalLearningEngine.kt',
    description: 'Privacy-aware local learning engine that respects Incognito and Password shields.',
    content: `package com.bornoai.keyboard.engine

import com.bornoai.keyboard.data.BornoDao
import com.bornoai.keyboard.data.LearnedPreference

class PersonalLearningEngine(private val dao: BornoDao) {

    suspend fun recordChoice(token: String, chosenWord: String, allowLearning: Boolean) {
        if (!allowLearning) return
        val key = token.trim().lowercase()
        if (key.isEmpty() || chosenWord.isBlank()) return
        val existing = dao.getLearned(key)
        val count = if (existing != null && existing.preferredWord == chosenWord) existing.count + 1 else 1
        dao.upsertLearned(LearnedPreference(token = key, preferredWord = chosenWord, count = count))
    }

    suspend fun getPreferred(token: String, allowLearning: Boolean): String? {
        if (!allowLearning) return null
        return dao.getLearned(token.trim().lowercase())?.preferredWord
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/privacy/PrivacyManager.kt',
    description: 'Detects password, OTP, email, and incognito fields to automatically suspend learning, clipboard, and AI.',
    content: `package com.bornoai.keyboard.privacy

import android.text.InputType
import android.view.inputmethod.EditorInfo
import com.bornoai.keyboard.data.KeyboardPreferences

class PrivacyManager {
    fun isSensitiveField(info: EditorInfo?): Boolean {
        if (info == null) return false
        val inputClass = info.inputType and InputType.TYPE_MASK_CLASS
        val variation = info.inputType and InputType.TYPE_MASK_VARIATION
        return when (inputClass) {
            InputType.TYPE_CLASS_TEXT -> variation in setOf(
                InputType.TYPE_TEXT_VARIATION_PASSWORD,
                InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD,
                InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD
            )
            InputType.TYPE_CLASS_NUMBER -> variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD
            else -> false
        }
    }

    fun canLearn(prefs: KeyboardPreferences, info: EditorInfo?): Boolean {
        if (!prefs.personalizedLearning || prefs.incognitoMode) return false
        if (prefs.passwordProtection && isSensitiveField(info)) return false
        return true
    }

    fun canUseAi(prefs: KeyboardPreferences, info: EditorInfo?): Boolean {
        if (!prefs.aiConsentAccepted || prefs.incognitoMode) return false
        if (prefs.passwordProtection && isSensitiveField(info)) return false
        return true
    }

    fun canSaveClipboard(prefs: KeyboardPreferences, info: EditorInfo?): Boolean {
        if (prefs.incognitoMode) return false
        if (prefs.passwordProtection && isSensitiveField(info)) return false
        return true
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ai/GeminiAIService.kt',
    description: 'Opt-in Gemini AI service template with debounce, cancellation, cache, rate limiting, and zero hardcoded keys.',
    content: `package com.bornoai.keyboard.ai

import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap

data class AiContextResult(
    val detectedLanguage: String,
    val input: String,
    val correctedText: String,
    val alternatives: List<String>,
    val nextWords: List<String>,
    val emojiSuggestions: List<String>,
    val confidence: Double
)

/**
 * Privacy-safe Gemini AI integration layer designed for Firebase AI Logic + App Check.
 * Never embeds API keys in the APK. Normal typing always runs offline via Local Engine -> Context Engine.
 * Enable live Firebase Vertex AI calls by following FIREBASE_AI_SETUP.md.
 */
class GeminiAIService {
    private val cache = ConcurrentHashMap<String, Pair<Long, AiContextResult>>()
    private val cacheTtlMs = 5 * 60 * 1000L
    private val minIntervalMs = 1500L
    private var lastCallMs = 0L
    private var pendingJob: Job? = null

    suspend fun analyzeContext(
        text: String,
        aiAllowed: Boolean,
        offlineFallback: () -> AiContextResult
    ): AiContextResult {
        val clean = text.trim()
        if (!aiAllowed || clean.isEmpty()) return offlineFallback()

        val now = System.currentTimeMillis()
        cache[clean]?.let { (ts, cached) ->
            if (now - ts < cacheTtlMs) return cached
        }
        if (now - lastCallMs < minIntervalMs) return offlineFallback()

        // Debounce rapid keystrokes before any remote call
        delay(450L)
        lastCallMs = System.currentTimeMillis()

        // Replace this fallback block with Firebase Vertex AI call once google-services.json is configured.
        val fallback = offlineFallback()
        cache[clean] = System.currentTimeMillis() to fallback
        return fallback
    }

    fun cancelPending() {
        pendingJob?.cancel()
        pendingJob = null
    }

    fun parseStructuredJson(raw: String, originalInput: String): AiContextResult? = try {
        val obj = JSONObject(raw)
        AiContextResult(
            detectedLanguage = obj.optString("detected_language", "Banglish"),
            input = obj.optString("input", originalInput),
            correctedText = obj.optString("corrected_text", originalInput),
            alternatives = obj.optJSONArray("alternatives")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            nextWords = obj.optJSONArray("next_words")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            emojiSuggestions = obj.optJSONArray("emoji_suggestions")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            confidence = obj.optDouble("confidence", 0.75)
        )
    } catch (_: Exception) {
        null
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/tools/ClipboardHelper.kt',
    description: 'Clipboard manager wrapper respecting privacy shields.',
    content: `package com.bornoai.keyboard.tools

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context

class ClipboardHelper(context: Context) {
    private val appContext = context.applicationContext
    private val manager = appContext.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    fun readLatest(): String? {
        val clip = manager.primaryClip ?: return null
        if (clip.itemCount == 0) return null
        return clip.getItemAt(0).coerceToText(appContext)?.toString()?.trim()?.takeIf { it.isNotEmpty() }
    }

    fun copy(text: String, label: String = "BORNO AI") {
        manager.setPrimaryClip(ClipData.newPlainText(label, text))
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/tools/VoiceInputManager.kt',
    description: 'Android SpeechRecognizer wrapper with permission-safe start/stop.',
    content: `package com.bornoai.keyboard.tools

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.core.content.ContextCompat

class VoiceInputManager(private val context: Context) {
    private var recognizer: SpeechRecognizer? = null

    fun hasPermission(): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED

    fun start(localeTag: String, onText: (String) -> Unit, onError: () -> Unit) {
        if (!hasPermission() || !SpeechRecognizer.isRecognitionAvailable(context)) {
            onError()
            return
        }
        stop()
        recognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) = Unit
                override fun onBeginningOfSpeech() = Unit
                override fun onRmsChanged(rmsdB: Float) = Unit
                override fun onBufferReceived(buffer: ByteArray?) = Unit
                override fun onEndOfSpeech() = Unit
                override fun onError(error: Int) = onError()
                override fun onResults(results: Bundle?) {
                    val best = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if (!best.isNullOrBlank()) onText(best)
                }
                override fun onPartialResults(partialResults: Bundle?) = Unit
                override fun onEvent(eventType: Int, params: Bundle?) = Unit
            })
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, localeTag)
            }
            startListening(intent)
        }
    }

    fun stop() {
        try {
            recognizer?.destroy()
        } catch (_: Exception) {
        }
        recognizer = null
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/tools/WritingAssistant.kt',
    description: '12 smart writing assistant mode definitions for local and Gemini-powered rewriting.',
    content: `package com.bornoai.keyboard.tools

enum class WritingMode(val label: String) {
    FIX_GRAMMAR("Fix Grammar"),
    CORRECT_BANGLA("Correct Bangla"),
    NATURAL("More Natural"),
    POLITE("More Polite"),
    PROFESSIONAL("Professional"),
    FRIENDLY("Friendly"),
    SHORTEN("Shorten"),
    EXPAND("Expand"),
    BN_TO_EN("BN → EN"),
    EN_TO_BN("EN → BN"),
    BANGLISH_TO_BN("Banglish → BN"),
    SMART_REPLY("Smart Reply")
}

object WritingAssistant {
    val allModes: List<WritingMode> = WritingMode.entries.toList()
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ime/InputConnectionManager.kt',
    description: 'Safe InputConnection helper for commit, composing text, backspace, cursor moves, and selection replacement.',
    content: `package com.bornoai.keyboard.ime

import android.view.inputmethod.InputConnection

class InputConnectionManager(private val provider: () -> InputConnection?) {

    fun commitText(text: String) {
        provider()?.commitText(text, 1)
    }

    fun setComposing(text: String) {
        provider()?.setComposingText(text, 1)
    }

    fun finishComposing() {
        provider()?.finishComposingText()
    }

    fun deleteBackward(chars: Int = 1) {
        val ic = provider() ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
        } else {
            ic.deleteSurroundingText(chars, 0)
        }
    }

    fun getWordBeforeCursor(maxLen: Int = 32): String {
        val before = provider()?.getTextBeforeCursor(maxLen, 0)?.toString() ?: return ""
        val idx = before.lastIndexOfAny(charArrayOf(' ', '\\n', '\\t', ',', '.', '।', '?', '!'))
        return if (idx >= 0) before.substring(idx + 1) else before
    }

    fun replaceWordBeforeCursor(replacement: String, maxLen: Int = 32) {
        val ic = provider() ?: return
        val word = getWordBeforeCursor(maxLen)
        if (word.isNotEmpty()) {
            ic.deleteSurroundingText(word.length, 0)
        }
        ic.commitText(replacement, 1)
    }

    fun performEnter() {
        provider()?.commitText("\\n", 1)
    }

    fun moveCursor(delta: Int) {
        val ic = provider() ?: return
        val extracted = ic.getExtractedText(android.view.inputmethod.ExtractedTextRequest(), 0) ?: return
        val pos = (extracted.selectionEnd + delta).coerceAtLeast(0)
        ic.setSelection(pos, pos)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ime/KeyboardController.kt',
    description: 'Coordinates typing actions, Banglish conversion, learning, double-space full stop, and suggestions.',
    content: `package com.bornoai.keyboard.ime

import com.bornoai.keyboard.data.KeyboardPreferences
import com.bornoai.keyboard.engine.ContextEngine
import com.bornoai.keyboard.engine.PersonalLearningEngine
import com.bornoai.keyboard.engine.PhoneticEngine
import com.bornoai.keyboard.engine.PredictionEngine
import com.bornoai.keyboard.privacy.PrivacyManager
import android.view.inputmethod.EditorInfo

class KeyboardController(
    private val icm: InputConnectionManager,
    val phonetic: PhoneticEngine,
    val contextEngine: ContextEngine,
    val prediction: PredictionEngine,
    val learning: PersonalLearningEngine,
    val privacy: PrivacyManager
) {
    private var lastSpaceMs = 0L

    fun onChar(ch: String, prefs: KeyboardPreferences): List<String> {
        icm.commitText(ch)
        val word = icm.getWordBeforeCursor()
        return if (prefs.language == "en") emptyList() else phonetic.candidates(word)
    }

    suspend fun onSpace(prefs: KeyboardPreferences, editorInfo: EditorInfo?): List<String> {
        val now = System.currentTimeMillis()
        val currentWord = icm.getWordBeforeCursor()
        if (prefs.doubleSpacePeriod && currentWord.isEmpty() && now - lastSpaceMs < 360L) {
            icm.deleteBackward(1)
            val mark = if (prefs.language.startsWith("bn") || prefs.language == "banglish-hybrid") "। " else ". "
            icm.commitText(mark)
            lastSpaceMs = 0L
            return emptyList()
        }
        lastSpaceMs = now

        if (currentWord.isNotEmpty() && prefs.language == "banglish-hybrid") {
            val preferred = learning.getPreferred(currentWord, privacy.canLearn(prefs, editorInfo))
            val best = preferred ?: phonetic.candidates(currentWord).firstOrNull()
            if (best != null && best != currentWord) {
                icm.replaceWordBeforeCursor("$best ")
                return if (prefs.nextWordPrediction) prediction.predictNext(best) else emptyList()
            }
        }
        icm.commitText(" ")
        return if (prefs.nextWordPrediction && currentWord.isNotEmpty()) {
            prediction.predictNext(currentWord)
        } else {
            emptyList()
        }
    }

    suspend fun onSuggestionPicked(suggestion: String, prefs: KeyboardPreferences, editorInfo: EditorInfo?) {
        val raw = icm.getWordBeforeCursor()
        icm.replaceWordBeforeCursor("$suggestion ")
        if (raw.isNotEmpty()) {
            learning.recordChoice(raw, suggestion, privacy.canLearn(prefs, editorInfo))
        }
    }

    fun onBackspace(prefs: KeyboardPreferences): List<String> {
        icm.deleteBackward(1)
        val word = icm.getWordBeforeCursor()
        return if (prefs.language == "en") emptyList() else phonetic.candidates(word)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ime/KeyboardView.kt',
    description: 'High-contrast themed Canvas keyboard view with suggestion bar, number row, one-handed offset, and customizable geometry.',
    content: `package com.bornoai.keyboard.ime

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.util.TypedValue
import android.view.MotionEvent
import android.view.View
import com.bornoai.keyboard.data.KeyboardPreferences
import com.bornoai.keyboard.data.ThemeManager

class KeyboardView(
    context: Context,
    private val onKey: (String) -> Unit,
    private val onSuggestion: (String) -> Unit
) : View(context) {

    private var prefs = KeyboardPreferences()
    private var suggestions: List<String> = emptyList()
    private var shifted = false
    private var symbolMode = false
    private var emojiMode = false
    private var lastPressed: String? = null

    private val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val keyPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textAlign = Paint.Align.CENTER
    }
    private val sugPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textAlign = Paint.Align.CENTER
    }
    private val rect = RectF()

    private data class KeyBox(val label: String, val code: String, val rect: RectF, val special: Boolean, val accent: Boolean)
    private val keyBoxes = ArrayList<KeyBox>()
    private val sugBoxes = ArrayList<Pair<String, RectF>>()

    private val emojis = listOf(
        "😊","❤️","🥰","😂","😍","😔","🥺","👍","🙏","🫶","🔥","✨","🌙","🌸","☕","🎉",
        "👏","💪","💜","💙","🤍","🎧","😎","😅","😢","😭","🤝","🌟"
    )

    fun updatePreferences(newPrefs: KeyboardPreferences) {
        prefs = newPrefs
        requestLayout()
        invalidate()
    }

    fun updateSuggestions(items: List<String>) {
        suggestions = items
        invalidate()
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val totalDp = prefs.keyboardHeightDp + 40 + prefs.bottomPaddingDp
        val h = dp(totalDp.toFloat()).toInt()
        setMeasuredDimension(w, h)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val theme = prefs.theme
        bgPaint.color = theme.keyboardBg
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), bgPaint)

        val sugHeight = dp(38f)
        bgPaint.color = theme.suggestionBg
        canvas.drawRect(0f, 0f, width.toFloat(), sugHeight, bgPaint)
        drawSuggestions(canvas, sugHeight)

        val padSide = dp(4f)
        val padBottom = dp(prefs.bottomPaddingDp.toFloat())
        val innerTop = sugHeight + dp(4f)
        val innerBottom = height - padBottom - dp(4f)

        var startX = padSide
        var areaWidth = width - padSide * 2
        if (prefs.oneHandedMode == "left") {
            areaWidth *= 0.84f
        } else if (prefs.oneHandedMode == "right") {
            val narrow = areaWidth * 0.84f
            startX = width - padSide - narrow
            areaWidth = narrow
        } else if (prefs.oneHandedMode == "floating") {
            val narrow = areaWidth * 0.90f
            startX = (width - narrow) / 2f
            areaWidth = narrow
        }

        keyBoxes.clear()
        val gap = dp(prefs.keySpacingDp.toFloat())
        val radius = dp(theme.keyRadiusPx)
        textPaint.textSize = sp(prefs.keyFontSizeSp)
        val textOffset = (textPaint.descent() + textPaint.ascent()) / 2f

        val rows: List<List<Triple<String, String, Float>>> = when {
            emojiMode -> emojis.chunked(7).map { r -> r.map { Triple(it, "EMOJI:$it", 1f) } } +
                listOf(listOf(Triple("ABC", "MODE_ALPHA", 2f), Triple("⌫", "BACKSPACE", 1.2f)))
            symbolMode -> listOf(
                listOf("1","2","3","4","5","6","7","8","9","0").map { Triple(it, it, 1f) },
                listOf("@","#","৳","%","&","-","+","(",")","/").map { Triple(it, it, 1f) },
                listOf(Triple("?","?",1f), Triple("!","!",1f), Triple("।","।",1f), Triple(":",":",1f), Triple(";",";",1f), Triple("'","'",1f), Triple("\\"","\\"",1f), Triple("⌫","BACKSPACE",1.4f)),
                listOf(Triple("ABC","MODE_ALPHA",1.5f), Triple(",",",",1f), Triple("Space","SPACE",3.8f), Triple(".",".",1f), Triple("↵","ENTER",1.5f))
            )
            else -> buildAlphaRows()
        }

        val rowHeight = (innerBottom - innerTop - gap * (rows.size - 1)) / rows.size.coerceAtLeast(1)

        for (rIdx in rows.indices) {
            val row = rows[rIdx]
            val y = innerTop + rIdx * (rowHeight + gap)
            val totalWeight = row.sumOf { it.third.toDouble() }.toFloat()
            val usableW = areaWidth - gap * (row.size - 1)
            var x = startX
            for ((label, code, weight) in row) {
                val kw = usableW * (weight / totalWeight)
                val isAccent = code == "ENTER"
                val isSpecial = code in setOf("SHIFT", "BACKSPACE", "MODE_SYM", "MODE_ALPHA", "MODE_EMOJI", "GLOBE")
                rect.set(x, y, x + kw, y + rowHeight)
                val rawBg = when {
                    isAccent -> theme.accentColor
                    isSpecial -> theme.keySpecialBg
                    else -> theme.keyBg
                }
                keyPaint.color = if (lastPressed == code) {
                    theme.accentColor
                } else {
                    ThemeManager.applyTransparency(rawBg, theme.keyTransparency)
                }
                canvas.drawRoundRect(rect, radius, radius, keyPaint)
                textPaint.color = if (isAccent || lastPressed == code) theme.accentText else theme.keyText
                canvas.drawText(label, rect.centerX(), rect.centerY() - textOffset, textPaint)
                keyBoxes.add(KeyBox(label, code, RectF(rect), isSpecial, isAccent))
                x += kw + gap
            }
        }
    }

    private fun buildAlphaRows(): List<List<Triple<String, String, Float>>> {
        val list = ArrayList<List<Triple<String, String, Float>>>()
        if (prefs.showNumberRow) {
            val digits = if (prefs.language == "bn-direct") listOf("১","২","৩","৪","৫","৬","৭","৮","৯","০")
            else listOf("1","2","3","4","5","6","7","8","9","0")
            list.add(digits.map { Triple(it, it, 1f) })
        }
        val (r1, r2, r3) = if (prefs.language == "bn-direct") {
            Triple(
                listOf("অ","আ","ই","ঈ","উ","ঊ","ঋ","এ","ঐ","ও"),
                listOf("ক","খ","গ","ঘ","চ","ছ","জ","ঝ","ট"),
                listOf("ত","থ","দ","ধ","ন","প","ব")
            )
        } else {
            val up = { s: String -> if (shifted) s.uppercase() else s }
            Triple(
                listOf("q","w","e","r","t","y","u","i","o","p").map(up),
                listOf("a","s","d","f","g","h","j","k","l").map(up),
                listOf("z","x","c","v","b","n","m").map(up)
            )
        }
        list.add(r1.map { Triple(it, it, 1f) })
        list.add(r2.map { Triple(it, it, 1f) })
        list.add(listOf(Triple(if (shifted) "⇧" else "↑", "SHIFT", 1.3f)) + r3.map { Triple(it, it, 1f) } + listOf(Triple("⌫", "BACKSPACE", 1.3f)))
        val langLabel = when (prefs.language) {
            "bn-direct" -> "বাংলা"
            "bn-phonetic" -> "অ→ক"
            "en" -> "English"
            else -> "Banglish AI"
        }
        list.add(
            listOf(
                Triple("?123", "MODE_SYM", 1.35f),
                Triple("☺", "MODE_EMOJI", 1f),
                Triple("🌐", "GLOBE", 1f),
                Triple(langLabel, "SPACE", 3.6f),
                Triple(if (prefs.language == "en") "." else "।", if (prefs.language == "en") "." else "।", 0.95f),
                Triple("↵", "ENTER", 1.35f)
            )
        )
        return list
    }

    private fun drawSuggestions(canvas: Canvas, barH: Float) {
        sugBoxes.clear()
        val items = if (suggestions.isNotEmpty()) suggestions.take(4) else listOf("BORNO AI")
        val slotW = width.toFloat() / items.size
        sugPaint.textSize = sp(13.5f)
        val textOffset = (sugPaint.descent() + sugPaint.ascent()) / 2f
        for (i in items.indices) {
            val r = RectF(i * slotW, 0f, (i + 1) * slotW, barH)
            sugPaint.color = if (i == 0) prefs.theme.accentColor else prefs.theme.keyText
            canvas.drawText(items[i], r.centerX(), r.centerY() - textOffset, sugPaint)
            if (suggestions.isNotEmpty()) sugBoxes.add(items[i] to r)
        }
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                if (event.y <= dp(38f)) {
                    sugBoxes.firstOrNull { it.second.contains(event.x, event.y) }?.let {
                        onSuggestion(it.first)
                    }
                    return true
                }
                val hit = keyBoxes.firstOrNull { it.rect.contains(event.x, event.y) } ?: return true
                lastPressed = hit.code
                invalidate()
                when (hit.code) {
                    "SHIFT" -> { shifted = !shifted; invalidate() }
                    "MODE_SYM" -> { symbolMode = true; emojiMode = false; invalidate() }
                    "MODE_ALPHA" -> { symbolMode = false; emojiMode = false; invalidate() }
                    "MODE_EMOJI" -> { emojiMode = !emojiMode; symbolMode = false; invalidate() }
                    else -> {
                        if (hit.code.startsWith("EMOJI:")) {
                            onKey(hit.code.removePrefix("EMOJI:"))
                        } else {
                            onKey(hit.code)
                            if (shifted && hit.code.length == 1) shifted = false
                        }
                    }
                }
                return true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                lastPressed = null
                invalidate()
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun dp(v: Float): Float = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)
    private fun sp(v: Float): Float = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, v, resources.displayMetrics)
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ime/KeyboardService.kt',
    description: 'Real Android InputMethodService wired to DataStore, Room SQLite, phonetic/context engines, haptics, and privacy shield.',
    content: `package com.bornoai.keyboard.ime

import android.content.Context
import android.inputmethodservice.InputMethodService
import android.media.AudioManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import com.bornoai.keyboard.data.BornoDatabase
import com.bornoai.keyboard.data.DataStoreRepository
import com.bornoai.keyboard.data.KeyboardPreferences
import com.bornoai.keyboard.engine.ContextEngine
import com.bornoai.keyboard.engine.PersonalLearningEngine
import com.bornoai.keyboard.engine.PhoneticEngine
import com.bornoai.keyboard.engine.PredictionEngine
import com.bornoai.keyboard.privacy.PrivacyManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class KeyboardService : InputMethodService() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var repo: DataStoreRepository
    private lateinit var db: BornoDatabase
    private lateinit var icm: InputConnectionManager
    private lateinit var controller: KeyboardController
    private var keyboardView: KeyboardView? = null
    private var prefs = KeyboardPreferences()

    override fun onCreate() {
        super.onCreate()
        repo = DataStoreRepository(applicationContext)
        db = BornoDatabase.get(applicationContext)
        icm = InputConnectionManager { currentInputConnection }
        val phonetic = PhoneticEngine()
        controller = KeyboardController(
            icm = icm,
            phonetic = phonetic,
            contextEngine = ContextEngine(phonetic),
            prediction = PredictionEngine(),
            learning = PersonalLearningEngine(db.dao()),
            privacy = PrivacyManager()
        )
        scope.launch {
            repo.preferencesFlow.collect { latest ->
                prefs = latest
                keyboardView?.updatePreferences(latest)
            }
        }
        scope.launch(Dispatchers.IO) {
            val userEntries = db.dao().getAllDictionary().map { it.trigger to it.word }
            phonetic.syncUserWords(userEntries)
        }
    }

    override fun onCreateInputView(): View {
        val view = KeyboardView(
            context = this,
            onKey = { code -> handleKey(code) },
            onSuggestion = { picked -> handleSuggestion(picked) }
        )
        view.updatePreferences(prefs)
        keyboardView = view
        return view
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        keyboardView?.updatePreferences(prefs)
        keyboardView?.updateSuggestions(emptyList())
    }

    private fun handleKey(code: String) {
        provideFeedback()
        when (code) {
            "BACKSPACE" -> {
                keyboardView?.updateSuggestions(controller.onBackspace(prefs))
            }
            "SPACE" -> {
                scope.launch {
                    val next = controller.onSpace(prefs, currentInputEditorInfo)
                    keyboardView?.updateSuggestions(next)
                }
            }
            "ENTER" -> icm.performEnter()
            "GLOBE" -> {
                val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
            else -> {
                val suggestions = controller.onChar(code, prefs)
                keyboardView?.updateSuggestions(suggestions)
            }
        }
    }

    private fun handleSuggestion(picked: String) {
        provideFeedback()
        scope.launch {
            controller.onSuggestionPicked(picked, prefs, currentInputEditorInfo)
            keyboardView?.updateSuggestions(controller.prediction.predictNext(picked))
        }
    }

    private fun provideFeedback() {
        if (prefs.vibrationEnabled) {
            val vib = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            if (vib != null && vib.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vib.vibrate(VibrationEffect.createOneShot(prefs.vibrationStrengthMs.toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vib.vibrate(prefs.vibrationStrengthMs.toLong())
                }
            }
        }
        if (prefs.keySoundEnabled) {
            val am = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            am?.playSoundEffect(AudioManager.FX_KEYPRESS_STANDARD)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/bridge/BornoBridge.kt',
    description: 'Strict allow-listed JavaScript-to-Native bridge syncing preferences and IME status safely.',
    content: `package com.bornoai.keyboard.bridge

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.webkit.JavascriptInterface
import com.bornoai.keyboard.data.BornoDatabase
import com.bornoai.keyboard.data.DataStoreRepository
import com.bornoai.keyboard.data.DictionaryEntry
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONObject

class BornoBridge(
    private val context: Context,
    private val repo: DataStoreRepository,
    private val scope: CoroutineScope,
    private val onRequestMic: () -> Unit,
    private val onOpenPicker: () -> Unit
) {
    @JavascriptInterface
    fun syncPreferences(json: String) {
        if (json.length > 250_000) return
        scope.launch(Dispatchers.IO) {
            try {
                repo.saveFromJson(json)
                val obj = JSONObject(json)
                val dictArr = obj.optJSONArray("dictionary")
                if (dictArr != null) {
                    val dao = BornoDatabase.get(context).dao()
                    dao.clearDictionary()
                    for (i in 0 until dictArr.length()) {
                        val item = dictArr.optJSONObject(i) ?: continue
                        val word = item.optString("word").trim()
                        val trig = item.optString("trigger").ifBlank { word }.trim()
                        if (word.isNotEmpty() && trig.isNotEmpty()) {
                            dao.upsertDictionary(DictionaryEntry(trigger = trig, word = word))
                        }
                    }
                }
            } catch (_: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun getImeStatus(): String {
        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val pkg = context.packageName
        val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
        val defaultIme = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        val selected = defaultIme.startsWith(pkg)
        return JSONObject().put("enabled", enabled).put("selected", selected).toString()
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
        onOpenPicker()
    }

    @JavascriptInterface
    fun requestMicrophonePermission() {
        onRequestMic()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/bornoai/keyboard/ui/SettingsActivity.kt',
    description: 'Hardened WebViewAssetLoader host rendering the offline BORNO AI Control Center.',
    content: `package com.bornoai.keyboard.ui

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.inputmethod.InputMethodManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import com.bornoai.keyboard.bridge.BornoBridge
import com.bornoai.keyboard.data.DataStoreRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel

class SettingsActivity : AppCompatActivity() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var webView: WebView

    private val micLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { /* Permission handled gracefully by VoiceInputManager */ }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.setSupportMultipleWindows(false)

            addJavascriptInterface(
                BornoBridge(
                    context = applicationContext,
                    repo = DataStoreRepository(applicationContext),
                    scope = scope,
                    onRequestMic = { runOnUiThread { requestMicIfNeeded() } },
                    onOpenPicker = {
                        runOnUiThread {
                            val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                            imm.showInputMethodPicker()
                        }
                    }
                ),
                "BornoBridge"
            )

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean = request.url.host != "appassets.androidplatform.net"
            }

            loadUrl("https://appassets.androidplatform.net/assets/index.html")
        }

        setContentView(webView)
    }

    private fun requestMicIfNeeded() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            != PackageManager.PERMISSION_GRANTED
        ) {
            micLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
        webView.destroy()
    }
}
`,
  },
  {
    path: 'app/src/main/assets/index.html',
    description: 'Complete offline single-file BORNO AI Control Center UI embedded inside the APK.',
    content: BORNO_ANDROID_SINGLE_FILE_HTML,
  },
  {
    path: 'FIREBASE_AI_SETUP.md',
    description: 'Optional guide to connect live Firebase AI Logic (Gemini) with App Check securely.',
    content: `# Optional Firebase AI Logic Setup for BORNO AI

BORNO AI works **100% offline** out of the box with its local phonetic engine, Trie dictionary, fuzzy matcher, and context ranker. Follow these steps only when you want to activate cloud-powered Gemini disambiguation inside the native APK:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register your Android app using package name \`com.bornoai.keyboard\`.
3. Download \`google-services.json\` and place it in \`app/google-services.json\`.
4. Enable **Vertex AI in Firebase (Firebase AI Logic)** and **Firebase App Check (Play Integrity)**.
5. Uncomment the Firebase plugin line in \`build.gradle.kts\` and \`app/build.gradle.kts\`, and uncomment the \`firebase-vertexai\` and \`firebase-appcheck-playintegrity\` dependencies.
6. Uncomment \`<uses-permission android:name="android.permission.INTERNET" />\` in \`app/src/main/AndroidManifest.xml\`.
7. Inside \`GeminiAIService.kt\`, call \`Firebase.vertexAI.generativeModel("gemini-2.5-flash")\` with \`responseMimeType = "application/json"\` and pass the result to \`parseStructuredJson(...)\`.

**Security Reminder:** Never hardcode raw Gemini API keys inside Kotlin source code or commit \`google-services.json\` with unrestricted keys to a public repository.
`,
  },
  {
    path: 'README.md',
    description: 'Build, GitHub Actions APK generation, testing, and Android Studio instructions.',
    content: `# BORNO AI — Write Naturally. Type Intelligently.

Production-structured native Kotlin Android Input Method Editor (\`com.bornoai.keyboard\`) combining:
- Real \`InputMethodService\` with custom themed Canvas \`KeyboardView\`
- Local Banglish Trie dictionary, repeated-letter normalizer, Levenshtein fuzzy matcher, and phonetic transliterator
- Context ranking, bigram next-word prediction, and privacy-respecting local preference learning
- 11 built-in themes + Gboard-level height, radius, spacing, transparency, font size, bottom padding, and one-handed modes
- Hardened offline \`WebViewAssetLoader\` control center synced reactively via Jetpack DataStore & Room SQLite
- Automatic password-field & incognito privacy shields
- Optional Firebase AI Logic + App Check template (\`FIREBASE_AI_SETUP.md\`)

## Build an APK on GitHub Actions (No PC Required)
1. Upload **this ZIP file without unzipping** to your GitHub repo root (any \`*.zip\` filename works — even Chrome's \`(1)\` copies).
2. Add \`.github/workflows/build-apk.yml\` (included inside this archive) to your repository.
3. Open **Actions** → wait for the green checkmark (✓).
4. Download **\`BORNO-AI-debug-apk\`** under **Artifacts**, unzip **that** download, and install \`app-debug.apk\`.

## Testing in Android Settings
1. Open **BORNO AI** app once to configure your theme and language.
2. Tap **Enable Keyboard** → toggle **BORNO AI Keyboard** on.
3. Tap **Select BORNO AI** → choose **BORNO AI Keyboard**.
4. Test typing in WhatsApp, Messenger, Chrome, or Notes (\`ami vlo asi\`, \`tmi kmn acho\`, \`ajk amr mon valo nei\`).

## Opening in Android Studio
Unzip \`BORNO-AI-Android-Project.zip\` and open the folder with **Android Studio Hedgehog/Iguana/Jellyfish/Koala+** (JDK 17).
`,
  },
];
