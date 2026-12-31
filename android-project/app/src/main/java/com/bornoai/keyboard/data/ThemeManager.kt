package com.bornoai.keyboard.data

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
