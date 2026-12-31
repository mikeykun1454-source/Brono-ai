package com.bornoai.keyboard.engine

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
