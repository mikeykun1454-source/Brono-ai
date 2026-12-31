package com.bornoai.keyboard.engine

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
