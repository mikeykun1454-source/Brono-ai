package com.bornoai.keyboard.privacy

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
