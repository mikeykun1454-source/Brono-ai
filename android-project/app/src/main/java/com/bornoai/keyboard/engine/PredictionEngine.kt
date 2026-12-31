package com.bornoai.keyboard.engine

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
