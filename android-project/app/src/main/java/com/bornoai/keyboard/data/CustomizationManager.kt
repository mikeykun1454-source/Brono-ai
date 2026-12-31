package com.bornoai.keyboard.data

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
