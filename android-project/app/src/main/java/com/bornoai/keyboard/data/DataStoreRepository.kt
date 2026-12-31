package com.bornoai.keyboard.data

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
