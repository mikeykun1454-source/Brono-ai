package com.bornoai.keyboard.engine

class ContextEngine(private val phonetic: PhoneticEngine) {

    private val phrasePatterns = listOf(
        Regex("^ami\\s+(vlo|valo|vhalo|bhalo)\\s+(asi|aci|achi)$", RegexOption.IGNORE_CASE) to "আমি ভালো আছি।",
        Regex("^(tmi|tumi)\\s+(kmn|kemon)\\s+(aco|aso|acho)$", RegexOption.IGNORE_CASE) to "তুমি কেমন আছো?",
        Regex("^ami\\s+(tmk|tomake)\\s+(onk|onek|khub)\\s+(vlobasi|valobasi|bhalobasi)$", RegexOption.IGNORE_CASE) to "আমি তোমাকে অনেক ভালোবাসি।",
        Regex("^(ajk|ajke|aj)\\s+(amr|amar)\\s+mon\\s+(vlo|valo|bhalo)\\s+(nei|nai)$", RegexOption.IGNORE_CASE) to "আজকে আমার মন ভালো নেই।",
        Regex("^(vlo|valo|bhalo)\\s+(amk|amake)\\s+(tmr|tomar)\\s+(onk|onek)\\s+mone\\s+pore$", RegexOption.IGNORE_CASE) to "ভালো, আমাকে তোমার অনেক মনে পড়ে।"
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
