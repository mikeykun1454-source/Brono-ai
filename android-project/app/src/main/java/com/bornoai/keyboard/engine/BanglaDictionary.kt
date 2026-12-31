package com.bornoai.keyboard.engine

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
        var last = '\u0000'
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
