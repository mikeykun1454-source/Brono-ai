package com.bornoai.keyboard.ime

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
